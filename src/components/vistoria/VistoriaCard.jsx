import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Eye, Edit, Calendar, User, Trash2, Copy, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { RespostaVistoria } from "@/entities/RespostaVistoria";
import { UnidadeEmpreendimento } from "@/entities/UnidadeEmpreendimento";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";

const statusColors = {
  "Em Andamento": "bg-yellow-100 text-yellow-700",
  "Liberado para Ocupação": "bg-green-100 text-green-700",
  "Não Liberado para Ocupação": "bg-red-100 text-red-700"
};

export default function VistoriaCard({ vistoria, unidadeId, empreendimentoId, onUpdate, language, theme }) {
  const isDark = theme === 'dark';
  const navigate = useNavigate();
  const [copying, setCopying] = useState(false);
  const [showCopyDialog, setShowCopyDialog] = useState(false);
  const [unidades, setUnidades] = useState([]);
  const [loadingUnidades, setLoadingUnidades] = useState(false);
  const [selectedUnidadeId, setSelectedUnidadeId] = useState(unidadeId);

  const handleDelete = async () => {
    try {
      await RespostaVistoria.delete(vistoria.id);
      onUpdate();
    } catch (error) {
      console.error("Erro ao excluir vistoria:", error);
    }
  };

  const openCopyDialog = async () => {
    setSelectedUnidadeId(unidadeId);
    setShowCopyDialog(true);
    setLoadingUnidades(true);
    try {
      const data = await UnidadeEmpreendimento.filter({ id_empreendimento: empreendimentoId });
      setUnidades(data);
    } catch {
      setUnidades([]);
    } finally {
      setLoadingUnidades(false);
    }
  };

  const handleCopy = async () => {
    setCopying(true);
    try {
      const vistoriaData = { ...vistoria };
      delete vistoriaData.id;
      delete vistoriaData.created_date;
      delete vistoriaData.updated_date;
      delete vistoriaData.created_by;
      
      vistoriaData.nome_vistoria = `${vistoria.nome_vistoria} (Cópia)`;
      vistoriaData.id_unidade = selectedUnidadeId;
      
      const novaVistoria = await RespostaVistoria.create(vistoriaData);
      toast.success("Vistoria copiada com sucesso!");
      setShowCopyDialog(false);
      onUpdate();
      navigate(createPageUrl(`PreencherVistoria?unidadeId=${selectedUnidadeId}&empreendimentoId=${empreendimentoId}&formularioId=${novaVistoria.id_formulario}&respostaId=${novaVistoria.id}`));
    } catch (error) {
      console.error("Erro ao copiar vistoria:", error);
      toast.error("Erro ao copiar vistoria");
    } finally {
      setCopying(false);
    }
  };

  const linkToEdit = createPageUrl(`PreencherVistoria?unidadeId=${unidadeId}&empreendimentoId=${empreendimentoId}&formularioId=${vistoria.id_formulario}&respostaId=${vistoria.id}`);
  const linkToView = createPageUrl(`VisualizarRelatorioVistoria?respostaId=${vistoria.id}&unidadeId=${unidadeId}&empreendimentoId=${empreendimentoId}`);

  return (
    <Card className={`hover:shadow-md transition-shadow ${isDark ? 'bg-gray-800 border-gray-700' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className={`text-lg flex items-center gap-2 ${isDark ? 'text-white' : ''}`}>
            <FileText className="w-5 h-5" />
            {vistoria.nome_vistoria}
          </CardTitle>
          <Badge className={statusColors[vistoria.status_vistoria] || (isDark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-700")}>
            {vistoria.status_vistoria}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="space-y-2 text-sm">
          <div className={`flex items-center gap-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            <Calendar className="w-4 h-4" />
            <span>Data: {format(new Date(vistoria.data_vistoria), "dd/MM/yyyy")}</span>
          </div>
          <div className={`flex items-center gap-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            <User className="w-4 h-4" />
            <span>Consultor: {vistoria.consultor_responsavel}</span>
          </div>
          {vistoria.participantes && (
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              <strong>Participantes:</strong> {vistoria.participantes}
            </div>
          )}
        </div>
        
        <div className="flex gap-2 pt-2">
          <Link to={linkToView} className="flex-1">
            <Button variant="outline" className="w-full">
              <Eye className="w-4 h-4 mr-2" />
              Visualizar
            </Button>
          </Link>
          <Link to={linkToEdit}>
            <Button variant="outline" size="icon" title="Editar vistoria">
              <Edit className="w-4 h-4" />
            </Button>
          </Link>
          <Button 
            variant="outline" 
            size="icon" 
            title="Copiar vistoria para outra unidade"
            onClick={openCopyDialog}
            disabled={copying}
          >
            {copying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Copy className="w-4 h-4" />}
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="icon" title="Excluir vistoria">
                <Trash2 className="w-4 h-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                <AlertDialogDescription>
                  Tem certeza que deseja excluir esta vistoria? Esta ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                  Excluir
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>

      {/* Dialog de cópia para outra unidade */}
      <Dialog open={showCopyDialog} onOpenChange={setShowCopyDialog}>
        <DialogContent className={`max-w-md ${isDark ? 'bg-gray-800 text-gray-100' : 'bg-white'}`}>
          <DialogHeader>
            <DialogTitle className={isDark ? 'text-white' : ''}>Copiar Vistoria para Unidade</DialogTitle>
            <DialogDescription className={isDark ? 'text-gray-400' : ''}>
              Selecione a unidade de destino para a cópia da vistoria.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-2 max-h-[50vh] overflow-y-auto">
            {loadingUnidades ? (
              <div className="text-center py-4"><Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" /></div>
            ) : unidades.map((unidade) => (
              <div
                key={unidade.id}
                onClick={() => setSelectedUnidadeId(unidade.id)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border transition-colors ${
                  selectedUnidadeId === unidade.id
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : isDark
                      ? 'border-gray-600 bg-gray-700 hover:bg-gray-600'
                      : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${selectedUnidadeId === unidade.id ? 'border-blue-500 bg-blue-500' : isDark ? 'border-gray-400' : 'border-gray-300'}`} />
                <div>
                  <p className={`font-medium text-sm ${isDark && selectedUnidadeId !== unidade.id ? 'text-white' : ''}`}>{unidade.unidade_empreendimento}</p>
                  {unidade.cliente_unidade && <p className={`text-xs ${isDark && selectedUnidadeId !== unidade.id ? 'text-gray-400' : 'text-gray-500'}`}>{unidade.cliente_unidade}</p>}
                </div>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCopyDialog(false)} className={isDark ? 'border-gray-600 text-white hover:bg-gray-700' : ''}>
              Cancelar
            </Button>
            <Button onClick={handleCopy} disabled={!selectedUnidadeId || copying} className="bg-blue-600 hover:bg-blue-700 text-white">
              {copying ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Criar Cópia
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}