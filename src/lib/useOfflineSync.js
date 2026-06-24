import { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';

// ─── Photo sync helpers ───────────────────────────────────────────────────────
const PENDING_PHOTOS_KEY = 'interativa_pending_photos';

const loadPendingPhotos = () => {
  try { return JSON.parse(localStorage.getItem(PENDING_PHOTOS_KEY) || '[]'); } catch { return []; }
};
const savePendingPhotos = (p) => localStorage.setItem(PENDING_PHOTOS_KEY, JSON.stringify(p));

const base64ToFile = (base64, filename, mimeType) => {
  const arr = base64.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return new File([u8arr], filename, { type: mime || mimeType });
};

/**
 * Replace all occurrences of offline_ temp IDs in all draft keys with real URLs.
 */
const patchDraftsWithPhotoUrls = (urlMap) => {
  if (Object.keys(urlMap).length === 0) return;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith('draft_')) continue;
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    let patched = raw;
    for (const [tempId, realUrl] of Object.entries(urlMap)) {
      patched = patched.split(tempId).join(realUrl);
    }
    if (patched !== raw) localStorage.setItem(key, patched);
  }
};

const syncOfflinePhotos = async () => {
  const pending = loadPendingPhotos();
  if (pending.length === 0) return {};
  const urlMap = {};
  const stillPending = [];
  for (const entry of pending) {
    try {
      const file = base64ToFile(entry.base64, entry.filename, entry.mimeType);
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      urlMap[entry.id] = file_url;
    } catch {
      stillPending.push(entry);
    }
  }
  savePendingPhotos(stillPending);
  patchDraftsWithPhotoUrls(urlMap);
  return urlMap;
};
// ─────────────────────────────────────────────────────────────────────────────

const QUEUE_KEY = 'interativa_offline_queue';
const CONFLICT_KEY = 'interativa_conflicts';

// Load queue from localStorage
const loadQueue = () => {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
};

// Save queue to localStorage
const saveQueue = (queue) => {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
};

// Load conflicts
const loadConflicts = () => {
  try {
    return JSON.parse(localStorage.getItem(CONFLICT_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveConflicts = (conflicts) => {
  localStorage.setItem(CONFLICT_KEY, JSON.stringify(conflicts));
};

export function useOfflineSync() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [queue, setQueue] = useState(loadQueue);
  const [conflicts, setConflicts] = useState(loadConflicts);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState(null); // { success, failed, conflicts }

  // Track online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline) {
      // First sync photos, then entity queue
      syncOfflinePhotos().then(() => {
        if (queue.length > 0) syncQueue();
      });
    }
  }, [isOnline]);

  // Listen for SW sync messages
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data?.type === 'SYNC_OFFLINE_QUEUE') {
          syncQueue();
        }
      });
    }
  }, []);

  // Sync queue when queue changes (and online)
  const refreshQueue = useCallback(() => {
    const q = loadQueue();
    setQueue(q);
  }, []);

  // Add operation to queue
  const enqueue = useCallback((operation) => {
    const entry = {
      id: `op_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      timestamp: new Date().toISOString(),
      ...operation,
    };
    const current = loadQueue();
    const updated = [...current, entry];
    saveQueue(updated);
    setQueue(updated);
    return entry.id;
  }, []);

  // Process the sync queue
  const syncQueue = useCallback(async () => {
    const current = loadQueue();
    if (current.length === 0 || isSyncing) return;

    setIsSyncing(true);
    const failed = [];
    const newConflicts = [];
    let success = 0;

    for (const op of current) {
      try {
        if (op.type === 'create') {
          await base44.entities[op.entity].create(op.data);
          success++;
        } else if (op.type === 'update') {
          // Check for conflict: fetch current server version
          const serverRecord = await base44.entities[op.entity].get(op.id);
          const serverUpdated = new Date(serverRecord?.updated_date || 0).getTime();
          const opTimestamp = new Date(op.timestamp).getTime();

          if (serverRecord && serverUpdated > opTimestamp) {
            // Conflict detected
            newConflicts.push({
              id: `conflict_${Date.now()}`,
              op,
              serverRecord,
              localData: op.data,
            });
          } else {
            await base44.entities[op.entity].update(op.id, op.data);
            success++;
          }
        } else if (op.type === 'delete') {
          await base44.entities[op.entity].delete(op.id);
          success++;
        }
      } catch (err) {
        console.error('Sync error for op:', op, err);
        failed.push(op);
      }
    }

    // Keep only failed ops and save conflicts
    saveQueue(failed);
    setQueue(failed);

    const existingConflicts = loadConflicts();
    const allConflicts = [...existingConflicts, ...newConflicts];
    saveConflicts(allConflicts);
    setConflicts(allConflicts);

    setIsSyncing(false);
    setSyncResult({ success, failed: failed.length, conflicts: newConflicts.length });

    // Clear result after 5s
    setTimeout(() => setSyncResult(null), 5000);
  }, [isSyncing]);

  // Resolve a conflict
  const resolveConflict = useCallback(async (conflictId, choice) => {
    const allConflicts = loadConflicts();
    const conflict = allConflicts.find((c) => c.id === conflictId);
    if (!conflict) return;

    if (choice === 'local') {
      // Apply local version to server
      await base44.entities[conflict.op.entity].update(conflict.op.id, conflict.localData);
    }
    // 'server' = keep server version, just discard local

    const remaining = allConflicts.filter((c) => c.id !== conflictId);
    saveConflicts(remaining);
    setConflicts(remaining);
  }, []);

  // Clear all conflicts
  const clearConflicts = useCallback(() => {
    saveConflicts([]);
    setConflicts([]);
  }, []);

  return {
    isOnline,
    queue,
    conflicts,
    isSyncing,
    syncResult,
    enqueue,
    syncQueue,
    resolveConflict,
    clearConflicts,
    pendingCount: queue.length,
    conflictCount: conflicts.length,
  };
}