import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Pen } from 'lucide-react';
import SignatureDialog from '@/components/signature/SignatureDialog';

export default function AssinaturasEditSection({ assinaturas = [], onChange }) {
  const [signatureDialogOpen, setSignatureDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);

  const handleAddAssinatura = () => {
    const novas = [...assinaturas, { parte: '', nome: '', assinatura_imagem: '' }];
    onChange(novas);
  };

  const handleRemoveAssinatura = (index) => {
    const novas = assinaturas.filter((_, i) => i !== index);
    onChange(novas);
  };

  const handleChange = (index, field, value) => {
    const novas = [...assinaturas];
    novas[index] = { ...novas[index], [field]: value };
    onChange(novas);
  };

  const handleSignatureComplete = (imageData) => {
    if (editingIndex !== null) {
      handleChange(editingIndex, 'assinatura_imagem', imageData);
      setEditingIndex(null);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Assinaturas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {assinaturas.map((assinatura, index) => (
            <div key={index} className="border rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium block mb-1">Parte/Responsável</label>
                  <Input
                    value={assinatura.parte || ''}
                    onChange={(e) => handleChange(index, 'parte', e.target.value)}
                    placeholder="Ex: Engenheiro, Gerente"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Nome</label>
                  <Input
                    value={assinatura.nome || ''}
                    onChange={(e) => handleChange(index, 'nome', e.target.value)}
                    placeholder="Nome completo"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium block mb-1">Assinatura</label>
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Input
                      value={assinatura.assinatura_imagem || ''}
                      onChange={(e) => handleChange(index, 'assinatura_imagem', e.target.value)}
                      placeholder="URL da imagem ou desenhe a assinatura"
                    />
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingIndex(index);
                      setSignatureDialogOpen(true);
                    }}
                  >
                    <Pen className="w-4 h-4" />
                  </Button>
                </div>
                {assinatura.assinatura_imagem && (
                  <img 
                    src={assinatura.assinatura_imagem} 
                    alt="Assinatura" 
                    className="mt-2 max-h-16 border rounded"
                  />
                )}
              </div>

              <div className="flex justify-end">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleRemoveAssinatura(index)}
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Remover
                </Button>
              </div>
            </div>
          ))}

          <Button onClick={handleAddAssinatura} variant="outline" className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Assinatura
          </Button>
        </CardContent>
      </Card>

      <SignatureDialog
        open={signatureDialogOpen}
        onOpenChange={setSignatureDialogOpen}
        onSignatureComplete={handleSignatureComplete}
      />
    </>
  );
}