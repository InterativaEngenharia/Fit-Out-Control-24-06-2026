import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, Image as ImageIcon, X, Check } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function TabelaProjetos({ projetos, isCliente, onResponder, saving, onResponderComentario }) {
  const [localProjetos, setLocalProjetos] = useState(projetos || []);
  const [comentarios, setComentarios] = useState({});
  const [imagePreview, setImagePreview] = useState({});
  const [respostas, setRespostas] = useState({});
  const [savingResposta, setSavingResposta] = useState({});

  // Sincroniza quando projetos são atualizados (ex: ao recarregar a página)
  React.useEffect(() => {
    console.log('TabelaProjetos recebeu projetos atualizados:', projetos);
    setLocalProjetos(projetos || []);
  }, [projetos]);

  const handleSalvarResposta = async (projIdx, comIdx, resposta) => {
    if (!resposta.trim()) return;
    setSavingResposta(prev => ({ ...prev, [`${projIdx}-${comIdx}`]: true }));
    try {
      if (onResponderComentario) {
        await onResponderComentario(projIdx, comIdx, resposta);
        setRespostas(prev => ({ ...prev, [`${projIdx}-${comIdx}`]: '' }));
      }
    } catch (error) {
      console.error('Erro ao salvar resposta:', error);
    } finally {
      setSavingResposta(prev => ({ ...prev, [`${projIdx}-${comIdx}`]: false }));
    }
  };

  const handleAdicionarResposta = async (projIdx, comIdx, resposta) => {
    if (!resposta.trim()) return;
    setSavingResposta(prev => ({ ...prev, [`${projIdx}-${comIdx}`]: true }));
    try {
      const novaResposta = { texto: resposta, data: new Date().toISOString() };
      const updated = localProjetos.map((proj, pIdx) => {
        if (pIdx !== projIdx) return proj;
        return {
          ...proj,
          situacao: 'OK',
          comentarios: (proj.comentarios || []).map((com, cIdx) => {
            if (cIdx !== comIdx) return com;
            return {
              ...com,
              respostas: [...(com.respostas || []), novaResposta]
            };
          })
        };
      });
      
      // Atualizar estado local imediatamente para refletir em tempo real
      setLocalProjetos(updated);
      setRespostas(prev => ({ ...prev, [`${projIdx}-${comIdx}`]: '' }));
      
      if (onResponderComentario) {
        await onResponderComentario(projIdx, comIdx, resposta, updated[projIdx].comentarios[comIdx].respostas);
      }
    } catch (error) {
      console.error('Erro ao salvar resposta:', error);
    } finally {
      setSavingResposta(prev => ({ ...prev, [`${projIdx}-${comIdx}`]: false }));
    }
  };

  const contarRespostas = (comentarios) => {
    if (!comentarios) return 0;
    return comentarios.reduce((total, com) => total + (com.respostas?.length || 0), 0);
  };

  const handleAddComentario = async (idx) => {
    const comentario = comentarios[idx]?.texto;
    const imagem = comentarios[idx]?.imagem;
    
    if (!comentario && !imagem) return;

    const novoComentario = {
      texto: comentario || '',
      imagens: imagem ? [imagem] : [],
      respostas: []
    };

    const updated = [...localProjetos];
    updated[idx] = {
      ...updated[idx],
      comentarios: [...(updated[idx].comentarios || []), novoComentario],
    };

    setLocalProjetos(updated);
    
    if (onResponder) {
      await onResponder(idx, 'comentarios', updated[idx].comentarios);
    }

    setComentarios(prev => ({
      ...prev,
      [idx]: { texto: '', imagem: '' }
    }));
    setImagePreview(prev => ({
      ...prev,
      [idx]: null
    }));
  };

  const handleImageUpload = async (idx, file) => {
    if (!file) return;
    
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setComentarios(prev => ({
        ...prev,
        [idx]: { ...prev[idx], imagem: file_url }
      }));
      setImagePreview(prev => ({
        ...prev,
        [idx]: file_url
      }));
    } catch (error) {
      console.error('Erro ao fazer upload da imagem:', error);
    }
  };

  const handleRemoveComentario = async (idx, comentarioIdx) => {
    const updated = [...projetos];
    const novasComentarios = updated[idx].comentarios.filter((_, i) => i !== comentarioIdx);
    updated[idx] = { ...updated[idx], comentarios: novasComentarios };
    await onResponder(idx, 'comentarios', novasComentarios);
  };

  const handleDeleteResposta = async (projIdx, comIdx, respIdx) => {
    const updated = [...localProjetos];
    const novasRespostas = updated[projIdx].comentarios[comIdx].respostas.filter((_, i) => i !== respIdx);
    updated[projIdx].comentarios[comIdx] = {
      ...updated[projIdx].comentarios[comIdx],
      respostas: novasRespostas
    };
    setLocalProjetos(updated);
    if (onResponderComentario) {
      await onResponderComentario(projIdx, comIdx, '', novasRespostas);
    }
  };

  return (
    <div style={{ border: '1px solid #d1d5db', borderRadius: '10px', overflow: 'hidden' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9px' }}>
        <thead>
          <tr style={{ backgroundColor: '#0c2461', color: '#fff' }}>
            <th style={{ padding: '8px', textAlign: 'left', borderRight: '1px solid #1e3a8a' }}>ITEM</th>
            <th style={{ padding: '8px', textAlign: 'left', borderRight: '1px solid #1e3a8a' }}>AÇÃO</th>
            <th style={{ padding: '8px', textAlign: 'left', borderRight: '1px solid #1e3a8a' }}>DESCRIÇÃO</th>
            <th style={{ padding: '8px', textAlign: 'center', width: '80px' }}>SIT</th>
          </tr>
        </thead>
        <tbody>
          {localProjetos.map((proj, idx) => (
            <React.Fragment key={idx}>
              <tr style={{ backgroundColor: idx % 2 === 0 ? '#fff' : '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                <td style={{ padding: '8px', borderRight: '1px solid #e5e7eb', fontWeight: 'bold' }}>
                  {proj.item || `Item ${idx + 1}`}
                </td>
                <td style={{ padding: '8px', borderRight: '1px solid #e5e7eb' }}>
                  {proj.acao || ''}
                </td>
                <td style={{ padding: '8px', borderRight: '1px solid #e5e7eb' }}>
                  <div>{proj.descricao || ''}</div>
                </td>
                <td style={{ padding: '8px', textAlign: 'center' }}>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '8px',
                    fontWeight: 'bold',
                    backgroundColor: proj.situacao === 'OK' ? '#dcfce7' : proj.situacao === 'PD' ? '#fef3c7' : '#dbeafe',
                    color: proj.situacao === 'OK' ? '#166534' : proj.situacao === 'PD' ? '#92400e' : '#1e40af'
                  }}>
                    {proj.situacao || 'PD'}
                  </span>
                </td>
              </tr>

              {(proj.comentario || proj.imagem) && (
                <tr style={{ backgroundColor: '#fffde7', borderBottom: '1px solid #e5e7eb' }}>
                  <td colSpan={4} style={{ padding: '8px' }}>
                    {proj.comentario && (
                      <div style={{ marginBottom: proj.imagem ? '8px' : '0', fontSize: '9px', whiteSpace: 'pre-wrap', color: '#333' }}>
                        <strong>Comentário:</strong> {proj.comentario}
                      </div>
                    )}
                    {proj.imagem && (
                      <div style={{ marginTop: '4px' }}>
                        <img src={proj.imagem} alt="Imagem do projeto" style={{ maxWidth: '200px', maxHeight: '150px', borderRadius: '4px', border: '1px solid #d1d5db' }} />
                      </div>
                    )}
                  </td>
                </tr>
              )}

              <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                <td colSpan={4} style={{ padding: '12px' }}>
                  {/* Comentários existentes */}
                  {proj.comentarios && proj.comentarios.length > 0 && (
                    <div style={{ marginBottom: '12px', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
                      <label style={{ display: 'block', fontWeight: 'bold', fontSize: '9px', marginBottom: '8px' }}>
                        Comentários ({proj.comentarios.length})
                      </label>
                      {proj.comentarios.map((com, comIdx) => (
                        <div key={comIdx} style={{
                          backgroundColor: '#fff',
                          border: '1px solid #e5e7eb',
                          borderRadius: '6px',
                          padding: '8px',
                          marginBottom: '8px'
                        }}>
                          {com.texto && (
                            <div style={{ fontSize: '9px', color: '#374151', marginBottom: '6px', whiteSpace: 'pre-wrap' }}>
                              {com.texto}
                            </div>
                          )}
                          {com.imagens && com.imagens.length > 0 && (
                            <div style={{ marginTop: '6px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                              {com.imagens.map((img, imgIdx) => (
                                <img key={imgIdx} src={img} alt={`Imagem ${imgIdx + 1}`} style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '4px', border: '1px solid #d1d5db' }} />
                              ))}
                            </div>
                          )}
                          {com.respostas && com.respostas.length > 0 && (
                            <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e5e7eb' }}>
                              <div style={{ fontSize: '8px', color: '#166534', fontWeight: 'bold', marginBottom: '4px' }}>✓ Respostas ({com.respostas.length}):</div>
                              {com.respostas.map((resp, respIdx) => (
                                <div key={respIdx} style={{ backgroundColor: '#f0fdf4', padding: '6px', borderRadius: '4px', marginBottom: '6px', fontSize: '9px', color: '#166534', whiteSpace: 'pre-wrap', position: 'relative' }}>
                                  {resp.texto}
                                  {resp.data && <div style={{ fontSize: '8px', color: '#999', marginTop: '4px' }}>{new Date(resp.data).toLocaleDateString('pt-BR', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</div>}
                                  {isCliente && (
                                    <button
                                      onClick={() => handleDeleteResposta(idx, comIdx, respIdx)}
                                      style={{
                                        position: 'absolute',
                                        top: '2px',
                                        right: '2px',
                                        background: 'rgba(239, 68, 68, 0.8)',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '3px',
                                        cursor: 'pointer',
                                        padding: '1px 4px',
                                        fontSize: '8px',
                                        fontWeight: 'bold'
                                      }}
                                      title="Excluir resposta"
                                    >
                                      ✕
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                          {com.resposta && (
                            <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e5e7eb', backgroundColor: '#f0fdf4', padding: '6px', borderRadius: '4px' }}>
                              <div style={{ fontSize: '8px', color: '#166534', fontWeight: 'bold', marginBottom: '4px' }}>✓ Sua Resposta:</div>
                              <div style={{ fontSize: '9px', color: '#166534', whiteSpace: 'pre-wrap' }}>{com.resposta}</div>
                            </div>
                          )}
                          {isCliente && (
                            <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e5e7eb' }}>
                              <Textarea
                                placeholder="Digite sua resposta..."
                                value={respostas[`${idx}-${comIdx}`] || ''}
                                onChange={e => setRespostas(prev => ({ ...prev, [`${idx}-${comIdx}`]: e.target.value }))}
                                rows={2}
                                className="text-xs mb-2"
                              />
                              <Button
                                size="sm"
                                className="bg-green-600 hover:bg-green-700 text-white"
                                onClick={() => handleAdicionarResposta(idx, comIdx, respostas[`${idx}-${comIdx}`])}
                                disabled={savingResposta[`${idx}-${comIdx}`] || !respostas[`${idx}-${comIdx}`]?.trim()}
                              >
                                <Check className="w-3 h-3 mr-1" />
                                {savingResposta[`${idx}-${comIdx}`] ? 'Salvando...' : 'Adicionar Resposta'}
                              </Button>
                            </div>
                          )}
                          {savingResposta[`${idx}-${comIdx}`] && (
                            <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e5e7eb', backgroundColor: '#fef3c7', padding: '6px', borderRadius: '4px' }}>
                              <div style={{ fontSize: '8px', color: '#92400e', fontWeight: 'bold' }}>⏳ Salvando resposta...</div>
                            </div>
                          )}
                          </div>
                          ))}
                    </div>
                  )}

                  {/* Novo comentário */}
                  {isCliente && (
                    <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '8px' }}>
                      <label style={{ display: 'block', fontWeight: 'bold', fontSize: '9px', marginBottom: '4px' }}>
                        Adicionar Comentário
                      </label>
                      <Textarea
                        placeholder="Digite seu comentário..."
                        value={comentarios[idx]?.texto || ''}
                        onChange={e => setComentarios(prev => ({
                          ...prev,
                          [idx]: { ...prev[idx], texto: e.target.value }
                        }))}
                        rows={2}
                        className="text-xs mb-2"
                      />
                      
                      {/* Upload de imagem */}
                      <div style={{ marginBottom: '8px' }}>
                        <label htmlFor={`img-${idx}`} style={{
                          display: 'inline-block',
                          padding: '4px 8px',
                          backgroundColor: '#eff6ff',
                          border: '1px solid #bfdbfe',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '8px',
                          color: '#1e40af'
                        }}>
                          <ImageIcon className="w-3 h-3 inline mr-1" />
                          Adicionar Imagem
                        </label>
                        <input
                          id={`img-${idx}`}
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={e => handleImageUpload(idx, e.target.files?.[0])}
                        />
                      </div>

                      {/* Preview da imagem */}
                      {imagePreview[idx] && (
                        <div style={{ marginBottom: '8px', position: 'relative', display: 'inline-block' }}>
                          <img src={imagePreview[idx]} alt="Preview" style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '4px' }} />
                          <button
                            onClick={() => {
                              setImagePreview(prev => ({ ...prev, [idx]: null }));
                              setComentarios(prev => ({ ...prev, [idx]: { ...prev[idx], imagem: '' } }));
                            }}
                            style={{
                              position: 'absolute',
                              top: '2px',
                              right: '2px',
                              background: 'rgba(0,0,0,0.5)',
                              color: 'white',
                              border: 'none',
                              borderRadius: '2px',
                              cursor: 'pointer',
                              padding: '2px 4px',
                              fontSize: '8px'
                            }}
                          >
                            X
                          </button>
                        </div>
                      )}

                      <Button
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                        onClick={() => handleAddComentario(idx)}
                        disabled={saving || (!comentarios[idx]?.texto && !comentarios[idx]?.imagem)}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Adicionar
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}