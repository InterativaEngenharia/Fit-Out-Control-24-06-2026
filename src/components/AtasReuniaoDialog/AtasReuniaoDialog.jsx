import React, { useState, useEffect } from "react";
import { AtaReuniao } from "@/entities/AtaReuniao";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Plus, 
  FileText, 
  Download, 
  Trash2, 
  ClipboardList,
  Loader2,
  Edit2
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function AtasReuniaoDialog({ open, onOpenChange, empreendimentoId, language = 'pt', theme = 'light' }) {
  const navigate = useNavigate();
  const [atas, setAtas] = useState([]);
  const [loading, setLoading] = useState(false);
  const isDark = theme === 'dark';

  useEffect(() => {
    if (open && empreendimentoId) {
      loadAtas();
    }
  }, [open, empreendimentoId]);

  const loadAtas = async () => {
    setLoading(true);
    try {
      const data = await AtaReuniao.filter({ id_empreendimento: empreendimentoId }, "-created_date");
      setAtas(data);
    } catch (error) {
      console.error("Erro ao carregar atas:", error);
    }
    setLoading(false);
  };

  const handleDelete = async (ataId) => {
    try {
      await AtaReuniao.delete(ataId);
      loadAtas();
    } catch (error) {
      console.error("Erro ao excluir ata:", error);
    }
  };

  const handleNewAta = () => {
    onOpenChange(false);
    navigate(createPageUrl("NovaAtaReuniao") + `?empreendimentoId=${empreendimentoId}`);
  };

  const handleEditAta = (ataId) => {
    onOpenChange(false);
    navigate(createPageUrl("EditarAtaReuniao") + `?id=${ataId}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`sm:max-w-4xl max-h-[90vh] overflow-y-auto ${isDark ? 'bg-gray-800' : ''}`}>
        <DialogHeader>
          <DialogTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : ''}`}>
            <ClipboardList className="w-5 h-5" />
            Atas de Reunião
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Gerencie as atas de reunião do empreendimento
            </p>
            <Button 
              onClick={handleNewAta}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nova Ata
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400" />
              <p className={`mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Carregando atas...</p>
            </div>
          ) : atas.length === 0 ? (
            <div className="text-center py-12">
              <ClipboardList className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
              <h3 className={`text-lg font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-2`}>
                Nenhuma ata encontrada
              </h3>
              <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                Adicione a primeira ata de reunião deste empreendimento
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {atas.map((ata) => (
                <Card key={ata.id} className={`hover:shadow-md transition-shadow ${isDark ? 'bg-gray-700' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className={`w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-lg ${isDark ? 'bg-blue-900/50' : 'bg-blue-50'}`}>
                          <FileText className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            {ata.titulo_reuniao}
                          </h4>
                          {ata.data_reuniao && (
                            <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              {new Date(ata.data_reuniao).toLocaleDateString('pt-BR')}
                            </p>
                          )}
                          {ata.local_reuniao && (
                            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              Local: {ata.local_reuniao}
                            </p>
                          )}
                          <p className={`text-xs mt-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            Adicionado em {(() => {
                              const dateStr = ata.created_date.includes('Z') ? ata.created_date : ata.created_date + 'Z';
                              return new Date(dateStr).toLocaleString('pt-BR', { 
                                day: '2-digit', 
                                month: '2-digit', 
                                year: 'numeric', 
                                hour: '2-digit', 
                                minute: '2-digit',
                                timeZone: 'America/Sao_Paulo'
                              }).replace(',', ' às');
                            })()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleEditAta(ata.id)}
                          title="Editar ata"
                          className={isDark ? 'border-gray-500 hover:bg-gray-600' : ''}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="destructive"
                              size="icon"
                              title="Excluir ata"
                              className="bg-red-500 hover:bg-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tem certeza que deseja excluir esta ata? Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(ata.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}