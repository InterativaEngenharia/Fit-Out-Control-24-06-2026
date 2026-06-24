import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react';
import { format } from 'date-fns';

const DISCIPLINAS = ['ARQUITETURA', 'INSTALAÇÕES ELÉTRICAS', 'INSTALAÇÕES HIDRÁULICAS', 'AR CONDICIONADO', 'BOMBEIRO', 'ESTRUTURA', 'OUTROS'];
const STATUS_ARQUIVO = ['OK', 'PD', 'IM'];

const emptyArquivo = () => ({
  disciplina: '',
  descricao: '',
  arquivo: '',
  ref: '0',
  data_cadastro: format(new Date(), 'yyyy-MM-dd'),
  status: 'PD',
  comentario_tecnico: '',
  resposta_cliente: '',
  status_resposta: 'Pendente',
});

export default function NovoRelatorioAnaliseTecnica({ theme }) {
  const location = useLocation();
  const navigate = useNavigate();
  const empreendimentoId = new URLSearchParams(location.search).get('empreendimentoId');
  const isDark = theme === 'dark';

  const [empreendimento, setEmpreendimento] = useState(null);
  const [unidades, setUnidades] = useState([]);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    id_empreendimento: empreendimentoId,
    numero_os: '',
    metragem: '',
    edificio_pavimento: '',
    nome_arquivo: '',
    data_emissao: format(new Date(), 'yyyy-MM-dd'),
    fase_emissao: '1ª Emissão',
    revisoes: [{ rev: '0', descricao: '', data: format(new Date(), 'yyyy-MM-dd') }],
    lista_arquivos: [emptyArquivo()],
    nota_geral: 'Conforme informado, toda e qualquer dimensionamento indicado em projetos é de inteira responsabilidade da licitante e seu respectivo projetista. A análise técnica da Interativa visa avaliar as interferências que podem fazer causar desconformidades das instalações.',
    status_relatorio: 'Rascunho',
    titulo_capa: 'RELATÓRIO',
    subtitulo_capa: 'Gerenciamento de Obra',
  });

  useEffect(() => {
    if (!empreendimentoId) return;
    base44.entities.Empreendimento.get(empreendimentoId).then(setEmpreendimento);
    base44.entities.UnidadeEmpreendimento.filter({ id_empreendimento: empreendimentoId }).then(setUnidades);
  }, [empreendimentoId]);

  const setField = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const addArquivo = () => setField('lista_arquivos', [...form.lista_arquivos, emptyArquivo()]);
  const removeArquivo = (i) => setField('lista_arquivos', form.lista_arquivos.filter((_, idx) => idx !== i));
  const updateArquivo = (i, key, value) => {
    const updated = [...form.lista_arquivos];
    updated[i] = { ...updated[i], [key]: value };
    setField('lista_arquivos', updated);
  };

  const addRevisao = () => setField('revisoes', [...form.revisoes, { rev: String(form.revisoes.length), descricao: '', data: format(new Date(), 'yyyy-MM-dd') }]);
  const updateRevisao = (i, key, value) => {
    const updated = [...form.revisoes];
    updated[i] = { ...updated[i], [key]: value };
    setField('revisoes', updated);
  };

  const handleSave = async () => {
    setSaving(true);
    const saved = await base44.entities.RelatorioAnaliseTecnica.create(form);
    navigate(`/EditarRelatorioAnaliseTecnica?id=${saved.id}&empreendimentoId=${empreendimentoId}`);
  };

  return (
    <div className={`min-h-screen p-6 ${isDark ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)}><ArrowLeft className="w-4 h-4" /></Button>
          <h1 className="text-2xl font-bold">Novo Relatório de Análise Técnica</h1>
        </div>

        {/* Dados Gerais */}
        <div className={`rounded-xl border p-5 space-y-4 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <h2 className="font-semibold text-lg border-b pb-2">Dados Gerais</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>OS</Label><Input value={form.numero_os} onChange={e => setField('numero_os', e.target.value)} placeholder="Ex: AUTOPEL-12" /></div>
            <div><Label>Metragem (m²)</Label><Input value={form.metragem} onChange={e => setField('metragem', e.target.value)} placeholder="Ex: 795" /></div>
            <div className="col-span-2"><Label>Edifício / Pavimento</Label><Input value={form.edificio_pavimento} onChange={e => setField('edificio_pavimento', e.target.value)} placeholder="Ex: Edifício Citadel - 12° pavimento" /></div>
            <div className="col-span-2"><Label>Nome do Arquivo</Label><Input value={form.nome_arquivo} onChange={e => setField('nome_arquivo', e.target.value)} placeholder="Ex: AUTOPEL_12-RITOR-CONS-001-R00" /></div>
            <div><Label>Data de Emissão</Label><Input type="date" value={form.data_emissao} onChange={e => setField('data_emissao', e.target.value)} /></div>
            <div><Label>Fase de Emissão</Label><Input value={form.fase_emissao} onChange={e => setField('fase_emissao', e.target.value)} placeholder="Ex: 1ª Emissão" /></div>
          </div>
        </div>

        {/* Revisões */}
        <div className={`rounded-xl border p-5 space-y-4 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="flex justify-between items-center border-b pb-2">
            <h2 className="font-semibold text-lg">Revisões</h2>
            <Button size="sm" variant="outline" onClick={addRevisao}><Plus className="w-4 h-4 mr-1" />Adicionar</Button>
          </div>
          {form.revisoes.map((rev, i) => (
            <div key={i} className="grid grid-cols-3 gap-3">
              <div><Label>Rev.</Label><Input value={rev.rev} onChange={e => updateRevisao(i, 'rev', e.target.value)} /></div>
              <div><Label>Descrição</Label><Input value={rev.descricao} onChange={e => updateRevisao(i, 'descricao', e.target.value)} /></div>
              <div><Label>Data</Label><Input type="date" value={rev.data} onChange={e => updateRevisao(i, 'data', e.target.value)} /></div>
            </div>
          ))}
        </div>

        {/* Lista de Arquivos */}
        <div className={`rounded-xl border p-5 space-y-4 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="flex justify-between items-center border-b pb-2">
            <h2 className="font-semibold text-lg">Lista Mestra de Arquivos Analisados</h2>
            <Button size="sm" variant="outline" onClick={addArquivo}><Plus className="w-4 h-4 mr-1" />Adicionar</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className={isDark ? 'bg-gray-700 text-gray-200' : 'bg-gray-100 text-gray-700'}>
                  <th className="border px-2 py-2 text-left w-32">DES</th>
                  <th className="border px-2 py-2 text-left">DESCRIÇÃO</th>
                  <th className="border px-2 py-2 text-left">ARQUIVO</th>
                  <th className="border px-2 py-2 text-left w-20">REV</th>
                  <th className="border px-2 py-2 text-left w-36">DATA DE CADASTRO</th>
                  <th className="border px-2 py-2 text-left w-20">STATUS</th>
                  <th className="border px-2 py-2 text-left">COMENTÁRIO TÉCNICO</th>
                  <th className="border px-2 py-2 w-10"></th>
                </tr>
              </thead>
              <tbody>
                {form.lista_arquivos.map((arq, i) => (
                  <tr key={i} className={isDark ? 'border-gray-600' : 'border-gray-200'}>
                    <td className="border px-1 py-1"><Input className="border-0 bg-transparent h-7 text-xs p-1" value={arq.disciplina} onChange={e => updateArquivo(i, 'disciplina', e.target.value)} /></td>
                    <td className="border px-1 py-1"><Input className="border-0 bg-transparent h-7 text-xs p-1" value={arq.descricao} onChange={e => updateArquivo(i, 'descricao', e.target.value)} /></td>
                    <td className="border px-1 py-1"><Input className="border-0 bg-transparent h-7 text-xs p-1" value={arq.arquivo} onChange={e => updateArquivo(i, 'arquivo', e.target.value)} /></td>
                    <td className="border px-1 py-1"><Input className="border-0 bg-transparent h-7 text-xs p-1" value={arq.ref} onChange={e => updateArquivo(i, 'ref', e.target.value)} /></td>
                    <td className="border px-1 py-1"><Input type="date" className="border-0 bg-transparent h-7 text-xs p-1" value={arq.data_cadastro} onChange={e => updateArquivo(i, 'data_cadastro', e.target.value)} /></td>
                    <td className="border px-1 py-1">
                      <select value={arq.status} onChange={e => updateArquivo(i, 'status', e.target.value)}
                        className={`w-full border-0 rounded px-1 py-1 text-xs ${isDark ? 'bg-gray-700 text-white' : 'bg-transparent'}`}>
                        {STATUS_ARQUIVO.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="border px-1 py-1"><Input className="border-0 bg-transparent h-7 text-xs p-1" value={arq.comentario_tecnico} onChange={e => updateArquivo(i, 'comentario_tecnico', e.target.value)} placeholder="Observação técnica..." /></td>
                    <td className="border px-1 py-1 text-center">
                      <Button size="icon" variant="ghost" className="text-red-500 h-6 w-6" onClick={() => removeArquivo(i)}><Trash2 className="w-3 h-3" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Nota Geral */}
        <div className={`rounded-xl border p-5 space-y-3 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <h2 className="font-semibold text-lg border-b pb-2">Nota Geral</h2>
          <Textarea value={form.nota_geral} onChange={e => setField('nota_geral', e.target.value)} rows={3} />
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => navigate(-1)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Save className="w-4 h-4 mr-2" />{saving ? 'Salvando...' : 'Salvar e Continuar'}
          </Button>
        </div>
      </div>
    </div>
  );
}