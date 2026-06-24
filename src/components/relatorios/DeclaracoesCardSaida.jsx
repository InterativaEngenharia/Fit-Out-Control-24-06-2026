import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const BLOCOS_ROW1 = [
  { id: 'locatario', label: 'Representante LOCATÁRIO' },
  { id: 'consultor', label: 'CONSULTOR RESPONSÁVEL' },
];
const BLOCOS_ROW2 = [
  { id: 'proprietario', label: 'Representante PROPRIETÁRIO' },
  { id: 'proprietario_2', label: 'Representante PROPRIETÁRIO' },
];
const BLOCOS_ROW3 = [
  { id: 'condominio', label: 'Representante CONDOMÍNIO' },
  { id: 'condominio_2', label: 'Representante CONDOMÍNIO' },
];

const BlocoAssinatura = ({ bloco, isDark, declaracoes, setDeclaracoes, openSignatureDialog }) => (
  <div className={`p-4 rounded-lg border-2 ${isDark ? 'bg-gray-700/30 border-gray-600' : 'bg-white border-gray-200'}`}>
    <Label className={`block font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>{bloco.label}</Label>
    <div className="space-y-3">
      <div>
        <Label className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Nome</Label>
        <Input value={declaracoes[bloco.id]?.nome || ''} onChange={(e) => setDeclaracoes(prev => ({ ...prev, [bloco.id]: { ...prev[bloco.id], nome: e.target.value } }))} placeholder="Digite o nome..." className={isDark ? 'bg-gray-700 border-gray-600 text-white mt-1' : 'mt-1'} />
      </div>
      <div>
        <Label className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Empresa</Label>
        <Input value={declaracoes[bloco.id]?.empresa || ''} onChange={(e) => setDeclaracoes(prev => ({ ...prev, [bloco.id]: { ...prev[bloco.id], empresa: e.target.value } }))} placeholder="Digite a empresa..." className={isDark ? 'bg-gray-700 border-gray-600 text-white mt-1' : 'mt-1'} />
      </div>
      <div>
        <Label className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Assinatura</Label>
        <div className={`border rounded-md p-2 h-32 mt-1 ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
          {declaracoes[bloco.id]?.assinatura
            ? <img src={declaracoes[bloco.id].assinatura} alt="Assinatura" className="h-full w-full object-contain" />
            : <p className={`text-center flex items-center justify-center h-full ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Assinatura</p>}
        </div>
        <div className="flex gap-2 mt-2">
          <Button type="button" onClick={() => openSignatureDialog('declaracoes', bloco.id)} variant="outline" className="flex-1">
            {declaracoes[bloco.id]?.assinatura ? 'Atualizar' : 'Assinar'}
          </Button>
          {declaracoes[bloco.id]?.assinatura && (
            <Button type="button" onClick={() => setDeclaracoes(prev => ({ ...prev, [bloco.id]: { ...prev[bloco.id], assinatura: '' } }))} variant="outline">Limpar</Button>
          )}
        </div>
      </div>
    </div>
  </div>
);

export default function DeclaracoesCardSaida({ isDark, declaracoes, setDeclaracoes, openSignatureDialog }) {
  return (
    <Card className={isDark ? 'bg-gray-800' : ''}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : ''}`}>
          DECLARAÇÕES (1º VISTORIA)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-700/50' : 'bg-blue-50'}`}>
          <p className={`text-sm mb-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Os representantes abaixo declaram ter participado da 1ª vistoria de devolução de unidade e informam que estão de acordo com as informações apresentadas neste laudo
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BLOCOS_ROW1.map(bloco => <BlocoAssinatura key={bloco.id} bloco={bloco} isDark={isDark} declaracoes={declaracoes} setDeclaracoes={setDeclaracoes} openSignatureDialog={openSignatureDialog} />)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BLOCOS_ROW2.map(bloco => <BlocoAssinatura key={bloco.id} bloco={bloco} isDark={isDark} declaracoes={declaracoes} setDeclaracoes={setDeclaracoes} openSignatureDialog={openSignatureDialog} />)}
        </div>
        <div className="grid grid-cols-1 gap-6">
          {BLOCOS_ROW3.map(bloco => <BlocoAssinatura key={bloco.id} bloco={bloco} isDark={isDark} declaracoes={declaracoes} setDeclaracoes={setDeclaracoes} openSignatureDialog={openSignatureDialog} />)}
        </div>
      </CardContent>
    </Card>
  );
}