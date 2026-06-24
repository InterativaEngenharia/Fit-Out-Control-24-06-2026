import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Plus, Eye, Trash2, ArrowLeft, Calendar, MapPin, Users, Edit2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';

export default function EmpreendimentoAtasReuniao() {
    const navigate = useNavigate();
    const location = useLocation();
    const empreendimentoId = new URLSearchParams(location.search).get('empreendimentoId');

    const [empreendimento, setEmpreendimento] = useState(null);
    const [atas, setAtas] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (empreendimentoId) {
                    const emp = await base44.entities.Empreendimento.get(empreendimentoId);
                    setEmpreendimento(emp);

                    const atasData = await base44.entities.AtaReuniao.filter({ id_empreendimento: empreendimentoId });
                    setAtas(atasData || []);
                }
            } catch (error) {
                console.error("Erro ao buscar atas:", error);
                toast.error("Erro ao carregar atas");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [empreendimentoId]);

    const handleDelete = async (ataId) => {
        if (!window.confirm("Tem certeza que deseja deletar esta ata?")) return;

        try {
            await base44.entities.AtaReuniao.delete(ataId);
            setAtas(atas.filter(ata => ata.id !== ataId));
            toast.success("Ata deletada com sucesso");
        } catch (error) {
            console.error("Erro ao deletar ata:", error);
            toast.error("Erro ao deletar ata");
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="animate-spin w-8 h-8" />
            </div>
        );
    }

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Atas de Reunião</h1>
                    {empreendimento && (
                        <p className="text-gray-600 mt-1">{empreendimento.nome_empreendimento}</p>
                    )}
                </div>
                <div className="flex gap-2">
                    <Button 
                        onClick={() => navigate(createPageUrl(`NovaAtaReuniao?empreendimentoId=${empreendimentoId}`))}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Nova Ata
                    </Button>
                    <Button variant="outline" onClick={() => navigate(-1)}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Voltar
                    </Button>
                </div>
            </div>

            {atas.length === 0 ? (
                <Card>
                    <CardContent className="p-12 text-center">
                        <p className="text-gray-500">Nenhuma ata de reunião encontrada</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {atas.map(ata => (
                        <Card key={ata.id} className="hover:shadow-lg transition-shadow">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-gray-900 mb-3">{ata.titulo_reuniao}</h3>
                                        <div className="space-y-2 text-sm text-gray-600">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4" />
                                                {ata.data_reuniao ? format(new Date(ata.data_reuniao.includes('T') ? ata.data_reuniao : ata.data_reuniao + 'T12:00:00'), 'dd/MM/yyyy', { locale: ptBR }) : ''}
                                                {ata.hora_inicio && ` às ${ata.hora_inicio}`}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-4 h-4" />
                                                {ata.local_reuniao}
                                            </div>
                                            {ata.participantes && ata.participantes.length > 0 && (
                                                <div className="flex items-center gap-2">
                                                    <Users className="w-4 h-4" />
                                                    {ata.participantes.length} participante(s)
                                                </div>
                                            )}
                                            {ata.tipo_reuniao && (
                                                <div className="inline-block mt-2">
                                                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                                                        {ata.tipo_reuniao}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex gap-2 ml-4">
                                        <Button
                                            onClick={() => navigate(createPageUrl(`VisualizarAtaReuniao?ataId=${ata.id}`))}
                                            variant="outline"
                                            size="sm"
                                        >
                                            <Eye className="w-4 h-4 mr-1" />
                                            Visualizar
                                        </Button>
                                        <Button
                                            onClick={() => navigate(createPageUrl(`EditarAtaReuniao?ataId=${ata.id}`))}
                                            variant="outline"
                                            size="sm"
                                        >
                                            <Edit2 className="w-4 h-4 mr-1" />
                                            Editar
                                        </Button>
                                        <Button
                                            onClick={() => handleDelete(ata.id)}
                                            variant="ghost"
                                            size="sm"
                                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                        >
                                            <Trash2 className="w-4 h-4 mr-1" />
                                            Deletar
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}