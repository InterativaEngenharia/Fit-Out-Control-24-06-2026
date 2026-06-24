import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

export default function EditCoverSaidaDialog({ open, onOpenChange, data, onSave }) {
  const [edited, setEdited] = React.useState(data);
  
  React.useEffect(() => {
    if (open) {
      setEdited(data);
    }
  }, [open, data]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar Capa</DialogTitle>
          <DialogDescription>Configure os campos da capa do relatório</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="border rounded-lg p-4 bg-blue-50">
            <h3 className="font-semibold text-sm mb-4 text-blue-900">Informações Gerais</h3>
            <div className="space-y-3">
              <div>
                <Label className="text-xs font-semibold">Subtítulo em Verde (ex: GERENCIAMENTO DE OBRA)</Label>
                <Input value={edited?.subtitulo || ''} onChange={(e) => setEdited({...edited, subtitulo: e.target.value})} className="mt-1" placeholder="GERENCIAMENTO DE OBRA" />
              </div>
              <div>
                <Label className="text-xs font-semibold">Nome (no centro da capa)</Label>
                <Input value={edited?.locatario || ''} onChange={(e) => setEdited({...edited, locatario: e.target.value})} className="mt-1" />
              </div>
              <div>
                <Label className="text-xs font-semibold">Unidade/Pavimento</Label>
                <Input value={edited?.unidade || ''} onChange={(e) => setEdited({...edited, unidade: e.target.value})} className="mt-1" placeholder="Ex: 20º pavimento" />
              </div>
            </div>
          </div>
          <div className="border rounded-lg p-4 bg-red-50 border-red-200">
            <h3 className="font-semibold text-sm mb-4 text-red-900">Rodapé da Capa</h3>
            <div>
              <Label className="text-xs font-semibold">Endereço/Identificação</Label>
              <Input value={edited?.endereco || ''} onChange={(e) => setEdited({...edited, endereco: e.target.value})} placeholder="Ex: Cushman & Wakefield | Torre Almirante" className="mt-1" />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button type="button" onClick={() => {onSave(edited); onOpenChange(false);}} className="bg-blue-600 hover:bg-blue-700">Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}