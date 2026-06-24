import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, Camera, Loader2, X, Plus, Trash2 } from 'lucide-react';

const getStatusColorClass = (color) => {
  switch (color) {
    case 'green': return 'bg-green-500';
    case 'red': return 'bg-red-500';
    case 'yellow': return 'bg-yellow-500';
    case 'blue': return 'bg-blue-500';
    case 'purple': return 'bg-purple-500';
    case 'gray': return 'bg-gray-500';
    default: return 'bg-gray-500';
  }
};

const answerOptions = [
  { value: 'Finalizado', labelKey: 'statusFinished', colorClass: 'bg-green-500' },
  { value: 'Em Andamento', labelKey: 'statusInProgress', colorClass: 'bg-blue-500' },
  { value: 'Pendente', labelKey: 'answerPending', colorClass: 'bg-yellow-500' },
  { value: 'Informativo', labelKey: 'informative', colorClass: 'bg-purple-500' },
  { value: 'Não se Aplica', labelKey: 'answerNotApplicable', colorClass: 'bg-gray-400' },
];

const colorOptions = [
  { value: 'green', label: 'Verde' },
  { value: 'red', label: 'Vermelho' },
  { value: 'yellow', label: 'Amarelo' },
  { value: 'blue', label: 'Azul' },
  { value: 'purple', label: 'Roxo' },
  { value: 'gray', label: 'Cinza' },
];

const OfflinePhotoItem = ({ foto, index, chaveImagem, isDark, t, handleRemoveImage, handleLegendChange }) => {
  const [displayUrl, setDisplayUrl] = useState(null);

  React.useEffect(() => {
    if (!foto?.url) return;
    if (!foto.url.startsWith('offline_')) {
      setDisplayUrl(foto.url);
      return;
    }
    // Tenta carregar base64 do IndexedDB via localforage
    import('localforage').then(async ({ default: localforage }) => {
      const store = localforage.createInstance({ name: 'interativa_offline_photos' });
      const base64 = await store.getItem(`photo_${foto.url}`);
      if (base64) setDisplayUrl(base64);
    }).catch(() => {});
  }, [foto?.url]);

  return (
    <div className={`relative group rounded border ${isDark ? 'border-gray-600 bg-gray-700' : 'border-gray-200 bg-white'}`}>
      <div className="aspect-video relative">
        {displayUrl ? (
          <img src={displayUrl} alt={`${t.photo} ${index + 1}`} className="w-full h-full object-cover rounded-t" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-t">
            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
          </div>
        )}
        <button
          type="button"
          onClick={(e) => handleRemoveImage(e, chaveImagem, index)}
          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
          title={t.removePhoto}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-3">
        <Input
          placeholder={t.addLegend}
          value={foto.legenda || ''}
          onChange={(e) => handleLegendChange(chaveImagem, index, e.target.value)}
          className={`text-sm h-8 ${isDark ? 'bg-gray-600 border-gray-500 text-white' : ''}`}
        />
      </div>
    </div>
  );
};

const PerguntaItem = React.memo(({
  secaoIndex,
  perguntaIndex,
  pergunta,
  isAvulsa,
  theme,
  language,
  handlePerguntaChange,
  handleRemovePergunta,
  handleAddOpcao,
  handleRemoveOpcao,
  handleOpcaoChange,
  respostas,
  fotos,
  uploadingPhotos,
  handleAnswerChange,
  handleImageUpload,
  handleMultipleImageUpload,
  handleRemoveImage,
  handleLegendChange,
  openCamera,
  openSignatureDialog,
}) => {
  const isDark = theme === 'dark';

  const translations = {
    pt: {
      comment: 'Comentário', chooseOption: 'Escolha uma opção...', fillField: 'Preencha este campo',
      signature: 'Assinatura', clear: 'Limpar', sign: 'Assinar', updateAnswers: 'Atualizar',
      photographicRecord: 'Registro Fotográfico', uploading: 'Enviando...', addPhoto: 'Adicionar Foto',
      takePhoto: 'Tirar Foto', noPhotosYet: 'Nenhuma foto. Clique em Adicionar Foto.', addLegend: 'Legenda',
      removePhoto: 'Remover', photo: 'Foto', questionTextPlaceholder: 'Digite a pergunta...', questionType: 'Tipo',
      optionsForSelect: 'Opções', optionPlaceholder: 'Opção', addOption: 'Adicionar Opção',
      statusFinished: 'Finalizado', statusInProgress: 'Em Andamento', answerPending: 'Pendente',
      informative: 'Informativo', answerNotApplicable: 'Não se Aplica', save: 'Salvar',
    },
    en: {
      comment: 'Comment', chooseOption: 'Choose an option...', fillField: 'Fill this field',
      signature: 'Signature', clear: 'Clear', sign: 'Sign', updateAnswers: 'Update',
      photographicRecord: 'Photographic Record', uploading: 'Uploading...', addPhoto: 'Add Photo',
      takePhoto: 'Take Photo', noPhotosYet: 'No photos yet. Click Add Photo.', addLegend: 'Caption',
      removePhoto: 'Remove', photo: 'Photo', questionTextPlaceholder: 'Enter question text...', questionType: 'Type',
      optionsForSelect: 'Options', optionPlaceholder: 'Option', addOption: 'Add Option',
      statusFinished: 'Finished', statusInProgress: 'In Progress', answerPending: 'Pending',
      informative: 'Informative', answerNotApplicable: 'Not Applicable', save: 'Save',
    },
  };
  const t = translations[language] || translations.pt;

  const chave = `secao_${secaoIndex}_pergunta_${perguntaIndex}`;
  const respostaAtual = respostas[chave] || { resposta: '', comentario: '' };
  const chaveImagem = `${chave}_imagem`;
  const fotosAtuais = fotos[chaveImagem] || [];
  const isUploading = uploadingPhotos[chaveImagem];

  return (
    <div className={`space-y-4 ${isAvulsa ? `border rounded-md p-3 relative ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50'}` : ''}`}>
      {isAvulsa && (
        <div className="flex flex-col sm:flex-row gap-2 items-start">
          <Input
            placeholder={t.questionTextPlaceholder}
            value={pergunta.pergunta}
            onChange={(e) => handlePerguntaChange(secaoIndex, perguntaIndex, 'pergunta', e.target.value)}
            className={`flex-grow ${isDark ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white'}`}
          />
          <Select value={pergunta.tipo} onValueChange={(value) => handlePerguntaChange(secaoIndex, perguntaIndex, 'tipo', value)}>
            <SelectTrigger className={`w-full sm:w-[180px] ${isDark ? 'bg-gray-800 border-gray-600 text-white' : ''}`}>
              <SelectValue placeholder={t.questionType} />
            </SelectTrigger>
            <SelectContent className={isDark ? 'bg-gray-800 text-white' : ''}>
              <SelectItem value="select">Seleção</SelectItem>
              <SelectItem value="select_with_photo">Seleção + Foto</SelectItem>
              <SelectItem value="text">Texto Curto</SelectItem>
              <SelectItem value="textarea">Texto Longo</SelectItem>
              <SelectItem value="checkbox">Checkbox</SelectItem>
              <SelectItem value="date">Data</SelectItem>
              <SelectItem value="signature">Assinatura</SelectItem>
              <SelectItem value="file">Foto</SelectItem>
              <SelectItem value="foto_principal">Foto Principal (Destaque)</SelectItem>
              <SelectItem value="name_company">Nome / Empresa</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="destructive" size="icon" onClick={() => handleRemovePergunta(secaoIndex, perguntaIndex)} type="button">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )}

      {isAvulsa && (pergunta.tipo === 'select' || pergunta.tipo === 'select_with_photo' || pergunta.tipo === 'checkbox') && (
        <div className="space-y-2 pl-4 border-l-2 border-gray-200">
          <Label className={isDark ? 'text-gray-300' : ''}>{t.optionsForSelect}</Label>
          {(pergunta.opcoes || []).map((opcao, opcaoIndex) => (
            <div key={opcaoIndex} className="flex items-center gap-2">
              <Input
                placeholder={t.optionPlaceholder}
                value={opcao.texto}
                onChange={(e) => handleOpcaoChange(secaoIndex, perguntaIndex, opcaoIndex, 'texto', e.target.value)}
                className={isDark ? 'bg-gray-700 border-gray-600' : ''}
              />
              <Select value={opcao.cor} onValueChange={(value) => handleOpcaoChange(secaoIndex, perguntaIndex, opcaoIndex, 'cor', value)}>
                <SelectTrigger className={`w-[100px] ${isDark ? 'bg-gray-800 border-gray-600 text-white' : ''}`}>
                  <SelectValue>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${getStatusColorClass(opcao.cor)}`}></div>
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className={isDark ? 'bg-gray-800 text-white' : ''}>
                  {colorOptions.map(colorOpt => (
                    <SelectItem key={colorOpt.value} value={colorOpt.value}>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${getStatusColorClass(colorOpt.value)}`}></div>
                        <span>{colorOpt.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="ghost" size="icon" onClick={() => handleRemoveOpcao(secaoIndex, perguntaIndex, opcaoIndex)} type="button">
                <X className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => handleAddOpcao(secaoIndex, perguntaIndex)} className="w-full" type="button">
            <Plus className="w-4 h-4 mr-2" /> {t.addOption}
          </Button>
        </div>
      )}

      <div>
        {!isAvulsa && <Label className={isDark ? 'text-gray-300' : ''}>{pergunta.pergunta}</Label>}

        {(pergunta.tipo === 'select' || pergunta.tipo === 'select_with_photo') ? (
          <div className="space-y-3">
            <Select onValueChange={(value) => handleAnswerChange(secaoIndex, perguntaIndex, 'resposta', value)} value={respostaAtual.resposta || ''}>
              <SelectTrigger className={isDark ? 'bg-gray-700 border-gray-600 text-white' : ''}>
                <SelectValue placeholder={t.chooseOption} />
              </SelectTrigger>
              <SelectContent className={isDark ? 'bg-gray-800 text-white' : ''}>
                {(pergunta.opcoes && pergunta.opcoes.length > 0) ? (
                  pergunta.opcoes.map((opcao, idx) => (
                    <SelectItem key={idx} value={opcao.texto}>
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${getStatusColorClass(opcao.cor)}`} />
                        <span>{opcao.texto}</span>
                      </div>
                    </SelectItem>
                  ))
                ) : !isAvulsa ? (
                  answerOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${option.colorClass}`} />
                        <span>{t[option.labelKey]}</span>
                      </div>
                    </SelectItem>
                  ))
                ) : null}
              </SelectContent>
            </Select>
            <Input
              placeholder={t.comment}
              value={respostaAtual.comentario}
              onChange={(e) => handleAnswerChange(secaoIndex, perguntaIndex, 'comentario', e.target.value)}
              className={isDark ? 'bg-gray-700 border-gray-600 text-white' : ''}
            />
          </div>
        ) : pergunta.tipo === 'textarea' ? (
          <Textarea
            value={respostaAtual.resposta}
            onChange={(e) => handleAnswerChange(secaoIndex, perguntaIndex, 'resposta', e.target.value)}
            placeholder={t.fillField}
            className={isDark ? 'bg-gray-700 border-gray-600 text-white' : ''}
            rows={3}
          />
        ) : pergunta.tipo === 'checkbox' ? (
          <div className="space-y-3">
            <Input
              value={respostaAtual.resposta}
              onChange={(e) => handleAnswerChange(secaoIndex, perguntaIndex, 'resposta', e.target.value)}
              placeholder={t.fillField}
              className={isDark ? 'bg-gray-700 border-gray-600 text-white' : ''}
            />
            <div className="space-y-2">
              {(pergunta.opcoes || []).map((opcao, idx) => (
                <label key={idx} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(respostaAtual.comentario || '').includes(opcao.texto)}
                    onChange={(e) => {
                      const current = respostaAtual.comentario || '';
                      const items = current.split(',').map(s => s.trim()).filter(Boolean);
                      const newValue = e.target.checked
                        ? [...items, opcao.texto].join(', ')
                        : items.filter(item => item !== opcao.texto).join(', ');
                      handleAnswerChange(secaoIndex, perguntaIndex, 'comentario', newValue);
                    }}
                    className="w-4 h-4"
                  />
                  <span className={`flex items-center gap-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    <span className={`h-2 w-2 rounded-full ${getStatusColorClass(opcao.cor)}`} />
                    {opcao.texto}
                  </span>
                </label>
              ))}
            </div>
          </div>
        ) : pergunta.tipo === 'date' ? (
          <Input
            type="date"
            value={respostaAtual.resposta}
            onChange={(e) => handleAnswerChange(secaoIndex, perguntaIndex, 'resposta', e.target.value)}
            className={isDark ? 'bg-gray-700 border-gray-600 text-white' : ''}
          />
        ) : pergunta.tipo === 'signature' ? (
          <div>
            <div className={`border rounded-md p-2 h-40 ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50'}`}>
              {respostaAtual.resposta ? (
                <img src={respostaAtual.resposta} alt={t.signature} className="h-full w-full object-contain" />
              ) : (
                <p className={`text-center flex items-center justify-center h-full ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{t.signature}</p>
              )}
            </div>
            <div className="flex gap-2 mt-2">
              <Button type="button" onClick={() => openSignatureDialog(secaoIndex, perguntaIndex)} variant="outline">
                {respostaAtual.resposta ? t.updateAnswers : t.sign}
              </Button>
              {respostaAtual.resposta && (
                <Button type="button" onClick={() => handleAnswerChange(secaoIndex, perguntaIndex, 'resposta', '')} variant="outline">
                  {t.clear}
                </Button>
              )}
            </div>
          </div>
        ) : pergunta.tipo === 'name_company' ? (
          <div className="space-y-3">
            <div>
              <Label className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Nome</Label>
              <Input value={respostaAtual.resposta} onChange={(e) => handleAnswerChange(secaoIndex, perguntaIndex, 'resposta', e.target.value)} placeholder="Digite o nome..." className={isDark ? 'bg-gray-700 border-gray-600 text-white' : ''} />
            </div>
            <div>
              <Label className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Empresa</Label>
              <Input value={respostaAtual.comentario} onChange={(e) => handleAnswerChange(secaoIndex, perguntaIndex, 'comentario', e.target.value)} placeholder="Digite a empresa..." className={isDark ? 'bg-gray-700 border-gray-600 text-white' : ''} />
            </div>
          </div>
        ) : (
          <Input
            value={respostaAtual.resposta}
            onChange={(e) => handleAnswerChange(secaoIndex, perguntaIndex, 'resposta', e.target.value)}
            placeholder={t.fillField}
            className={isDark ? 'bg-gray-700 border-gray-600 text-white' : ''}
          />
        )}

        {(pergunta.tipo === 'select_with_photo' || pergunta.tipo === 'file' || pergunta.tipo === 'foto_principal') && (
          <div className={`mt-4 p-4 rounded-lg border ${isDark ? 'border-gray-600 bg-gray-700/30' : 'border-gray-200 bg-gray-50'}`}>
            <div className="flex items-center justify-between mb-3">
              <h5 className={`text-sm font-medium flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                <Camera className="w-4 h-4" />
                {t.photographicRecord}
              </h5>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    if (files.length > 0) handleMultipleImageUpload(secaoIndex, perguntaIndex, files);
                    e.target.value = '';
                  }}
                  className="hidden"
                  id={`image-upload-${chaveImagem}`}
                  disabled={isUploading}
                />
                <label
                  htmlFor={`image-upload-${chaveImagem}`}
                  className={`inline-flex items-center gap-1 px-3 py-2 text-sm font-medium rounded cursor-pointer transition-colors ${
                    isUploading ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-500 text-white hover:bg-blue-600'
                  }`}
                >
                  {isUploading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t.uploading}</> : <><Upload className="w-4 h-4" /> {t.addPhoto}</>}
                </label>
                <Button
                  type="button"
                  onClick={() => openCamera(chaveImagem)}
                  className={`inline-flex items-center gap-1 px-3 py-2 text-sm font-medium rounded cursor-pointer transition-colors ${isDark ? 'bg-indigo-700 text-white hover:bg-indigo-600' : 'bg-indigo-500 text-white hover:bg-indigo-600'}`}
                >
                  <Camera className="w-4 h-4" /> {t.takePhoto}
                </Button>
              </div>
            </div>

            {fotosAtuais.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {fotosAtuais.map((foto, imageIndex) => (
                  <OfflinePhotoItem
                    key={imageIndex}
                    foto={foto}
                    index={imageIndex}
                    chaveImagem={chaveImagem}
                    isDark={isDark}
                    t={t}
                    handleRemoveImage={handleRemoveImage}
                    handleLegendChange={handleLegendChange}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Camera className={`w-12 h-12 mx-auto mb-3 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{t.noPhotosYet}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default PerguntaItem;