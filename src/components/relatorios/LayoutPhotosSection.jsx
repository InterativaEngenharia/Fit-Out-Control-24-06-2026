import React from 'react';
import { Camera, Upload, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { base44 } from '@/api/base44Client';
import { toast } from 'react-hot-toast';

const compressImage = (file, maxWidth = 1920, quality = 0.75) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => {
          resolve(new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' }));
        }, 'image/jpeg', quality);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
};

export default function LayoutPhotosSection({ title, borderColor, bgColor, photos, setPhotos, isDark, translations }) {
  const t = translations;

  const handlePhotoUpload = async (files) => {
    if (files.length === 0) return;
    try {
      const novasFotos = [];
      for (const file of files) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        novasFotos.push({ url: file_url, legenda: '' });
      }
      setPhotos(prev => [...prev, ...novasFotos]);
    } catch (error) {
      toast.error(t.photoSaveError);
    }
  };

  return (
    <div className={`p-4 rounded-lg border-2 ${borderColor} ${bgColor}`}>
      <h3 className={`text-lg font-semibold mb-4 flex items-center gap-2 ${isDark ? 'text-white' : ''}`}>
        <Camera className="w-5 h-5" /> {title}
      </h3>
      <div className={`p-3 rounded-lg border ${isDark ? 'border-gray-600 bg-gray-700/30' : 'border-gray-200 bg-gray-50'}`}>
        <div className="flex items-center justify-between mb-2">
          <h5 className={`text-sm font-medium flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <Camera className="w-4 h-4" />
            {t.photographicRecord}
          </h5>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handlePhotoUpload(Array.from(e.target.files || []))}
            className="hidden"
            id={`${title.toLowerCase().replace(/\s+/g, '-')}-upload`}
          />
          <label
            htmlFor={`${title.toLowerCase().replace(/\s+/g, '-')}-upload`}
            className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium rounded cursor-pointer transition-colors bg-blue-500 text-white hover:bg-blue-600"
          >
            <Upload className="w-4 h-4" /> {t.addPhoto}
          </label>
        </div>
        {photos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {photos.map((foto, idx) => (
              <div key={idx} className={`relative group rounded border ${isDark ? 'border-gray-600 bg-gray-700' : 'border-gray-200 bg-white'}`}>
                <div className="aspect-video relative">
                  <img src={foto.url} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover rounded-t" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setPhotos(prev => prev.filter((_, i) => i !== idx));
                    }}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-2">
                  <Input
                    placeholder={t.addLegend}
                    value={foto.legenda || ''}
                    onChange={(e) => {
                      setPhotos(prev => prev.map((f, i) => i === idx ? { ...f, legenda: e.target.value } : f));
                    }}
                    className={`text-sm h-8 ${isDark ? 'bg-gray-600 border-gray-500 text-white' : ''}`}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4">
            <Camera className={`w-8 h-8 mx-auto mb-2 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{t.noPhotosYet}</p>
          </div>
        )}
      </div>
    </div>
  );
}