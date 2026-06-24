import React, { useState, useEffect } from "react";
import { Comissionamento } from "@/entities/Comissionamento";
import { base44 } from "@/api/base44Client";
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
  Loader2,
  AlertCircle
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

export default function ComissionamentoDialog({ open, onOpenChange, empreendimentoId, language = 'pt', theme = 'light' }) {
  const [comissionamentos, setComissionamentos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    nome_comissionamento: "",
    arquivo_comissionamento: "",
    descricao_comissionamento: ""
  });
  const [error, setError] = useState("");

  const isDark = theme === 'dark';

  const translations = {
    pt: {
      title: "Plano de Comissionamento",
      description: "Gerencie os documentos de comissionamento do empreendimento",
      addNew: "Adicionar Documento",
      name: "Nome do Documento",
      file: "Arquivo PDF",
      description_label: "Descrição",
      save: "Salvar",
      cancel: "Cancelar",
      saving: "Salvando...",
      selectFile: "Selecione um arquivo PDF",
      fileRequired: "Arquivo é obrigatório",
      nameRequired: "Nome é obrigatório",
      error: "Erro ao salvar documento",
      noDocuments: "Nenhum documento encontrado",
      noDocumentsDesc: "Adicione o primeiro plano de comissionamento deste empreendimento",
      loading: "Carregando documentos...",
      addedAt: "Adicionado em",
      confirmDelete: "Confirmar Exclusão",
      confirmDeleteDesc: "Tem certeza que deseja excluir este documento? Esta ação não pode ser desfeita.",
      delete: "Excluir",
      downloadFile: "Baixar arquivo",
      deleteFile: "Excluir documento"
    },
    en: {
      title: "Commissioning Plan",
      description: "Manage commissioning documents for the property",
      addNew: "Add Document",
      name: "Document Name",
      file: "PDF File",
      description_label: "Description",
      save: "Save",
      cancel: "Cancel",
      saving: "Saving...",
      selectFile: "Select a PDF file",
      fileRequired: "File is required",
      nameRequired: "Name is required",
      error: "Error saving document",
      noDocuments: "No documents found",
      noDocumentsDesc: "Add the first commissioning plan for this property",
      loading: "Loading documents...",
      addedAt: "Added on",
      confirmDelete: "Confirm Deletion",
      confirmDeleteDesc: "Are you sure you want to delete this document? This action cannot be undone.",
      delete: "Delete",
      downloadFile: "Download file",
      deleteFile: "Delete document"
    }
  };

  const t = translations[language] || translations.pt;

  useEffect(() => {
    if (open && empreendimentoId) {
      loadComissionamentos();
    }
  }, [open, empreendimentoId]);

  const loadComissionamentos = async () => {
    setLoading(true);
    try {
      const data = await Comissionamento.filter({ id_empreendimento: empreendimentoId }, "-created_date");
      setComissionamentos(data);
    } catch (error) {
      console.error("Erro ao carregar comissionamentos:", error);
    }
    setLoading(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData(prev => ({ ...prev, arquivo_comissionamento: file_url }));
    } catch (error) {
      console.error("Erro ao fazer upload:", error);
      setError("Erro ao fazer upload do arquivo");
    }
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.nome_comissionamento.trim()) {
      setError(t.nameRequired);
      return;
    }

    if (!formData.arquivo_comissionamento) {
      setError(t.fileRequired);
      return;
    }

    setSaving(true);
    try {
      const data = {
        nome_comissionamento: formData.nome_comissionamento.trim(),
        arquivo_comissionamento: formData.arquivo_comissionamento,
        descricao_comissionamento: formData.descricao_comissionamento.trim(),
        id_empreendimento: empreendimentoId
      };
      
      await Comissionamento.create(data);
      
      setFormData({
        nome_comissionamento: "",
        arquivo_comissionamento: "",
        descricao_comissionamento: ""
      });
      setShowAddForm(false);
      loadComissionamentos();
    } catch (error) {
      console.error("Erro ao salvar comissionamento:", error);
      setError(t.error);
    }
    setSaving(false);
  };

  const handleDelete = async (docId) => {
    try {
      await Comissionamento.delete(docId);
      loadComissionamentos();
    } catch (error) {
      console.error("Erro ao excluir documento:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`sm:max-w-4xl max-h-[90vh] overflow-y-auto ${isDark ? 'bg-gray-800' : ''}`}>
        <DialogHeader>
          <DialogTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : ''}`}>
            <FileText className="w-5 h-5" />
            {t.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              {t.description}
            </p>
            <Button 
              onClick={() => setShowAddForm(true)}
              className="bg-amber-600 hover:bg-amber-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              {t.addNew}
            </Button>
          </div>

          {showAddForm && (
            <Card className={isDark ? 'bg-gray-700' : ''}>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <AlertCircle className="w-4 h-4 text-red-600" />
                      <p className="text-sm text-red-600">{error}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className={isDark ? 'text-gray-300' : ''}>{t.name}</Label>
                      <Input
                        value={formData.nome_comissionamento}
                        onChange={(e) => setFormData(prev => ({ ...prev, nome_comissionamento: e.target.value }))}
                        placeholder="Ex: Comissionamento 2024"
                        className={isDark ? 'bg-gray-600 border-gray-500 text-white' : ''}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className={isDark ? 'text-gray-300' : ''}>{t.file}</Label>
                      <div className="flex gap-2">
                        <Input
                          type="file"
                          onChange={handleFileUpload}
                          disabled={uploading}
                          className={`flex-1 ${isDark ? 'bg-gray-600 border-gray-500 text-white' : ''}`}
                          accept=".pdf"
                        />
                        {uploading && (
                          <Button disabled size="icon">
                            <Loader2 className="w-4 h-4 animate-spin" />
                          </Button>
                        )}
                        {formData.arquivo_comissionamento && (
                          <div className={`flex items-center px-3 rounded border ${isDark ? 'bg-gray-600 border-gray-500' : 'bg-gray-100 border-gray-300'}`}>
                            <FileText className="w-4 h-4 text-amber-600" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className={isDark ? 'text-gray-300' : ''}>{t.description_label}</Label>
                    <Textarea
                      value={formData.descricao_comissionamento}
                      onChange={(e) => setFormData(prev => ({ ...prev, descricao_comissionamento: e.target.value }))}
                      placeholder="Descrição detalhada do documento..."
                      className={`min-h-[80px] ${isDark ? 'bg-gray-600 border-gray-500 text-white' : ''}`}
                    />
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowAddForm(false);
                        setError("");
                      }}
                      className={isDark ? 'border-gray-500 text-gray-300' : ''}
                    >
                      {t.cancel}
                    </Button>
                    <Button
                      type="submit"
                      disabled={saving || !formData.nome_comissionamento.trim() || !formData.arquivo_comissionamento}
                      className="bg-amber-600 hover:bg-amber-700"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          {t.saving}
                        </>
                      ) : (
                        t.save
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {loading ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400" />
              <p className={`mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{t.loading}</p>
            </div>
          ) : comissionamentos.length === 0 ? (
            <div className="text-center py-12">
              <FileText className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
              <h3 className={`text-lg font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-2`}>
                {t.noDocuments}
              </h3>
              <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                {t.noDocumentsDesc}
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {comissionamentos.map((doc) => (
                <Card key={doc.id} className={`hover:shadow-md transition-shadow ${isDark ? 'bg-gray-700' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className={`w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-lg ${isDark ? 'bg-amber-900/50' : 'bg-amber-50'}`}>
                          <FileText className="w-6 h-6 text-amber-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            {doc.nome_comissionamento}
                          </h4>
                          {doc.descricao_comissionamento && (
                            <p className={`text-sm mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              {doc.descricao_comissionamento}
                            </p>
                          )}
                          <p className={`text-xs mt-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            {t.addedAt} {(() => {
                              const dateStr = doc.created_date.includes('Z') ? doc.created_date : doc.created_date + 'Z';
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
                          onClick={() => window.open(doc.arquivo_comissionamento, '_blank')}
                          title={t.downloadFile}
                          className={isDark ? 'border-gray-500 hover:bg-gray-600' : ''}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="destructive"
                              size="icon"
                              title={t.deleteFile}
                              className="bg-red-500 hover:bg-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{t.confirmDelete}</AlertDialogTitle>
                              <AlertDialogDescription>
                                {t.confirmDeleteDesc}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(doc.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                {t.delete}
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