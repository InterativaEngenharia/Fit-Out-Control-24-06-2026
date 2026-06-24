import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Trash2, Plus } from 'lucide-react';

export default function TabelaContatos({ contatos, onContatosChange, theme }) {
    const isDark = theme === 'dark';
    const [editingIndex, setEditingIndex] = useState(null);
    const [editData, setEditData] = useState({});
    const isEditable = typeof onContatosChange === 'function';

    const handleAddContato = () => {
        if (!isEditable) return;
        const novoContato = { tipo: '', nome: '', telefone: '', email: '' };
        onContatosChange([...(contatos || []), novoContato]);
        setEditingIndex((contatos || []).length);
    };

    const handleEditStart = (index) => {
        if (!isEditable) return;
        setEditingIndex(index);
        setEditData(contatos[index]);
    };

    const handleEditChange = (field, value) => {
        setEditData({ ...editData, [field]: value });
    };

    const handleEditSave = (index) => {
        if (!isEditable || !onContatosChange) return;
        const novoContatos = [...contatos];
        novoContatos[index] = { ...editData };
        onContatosChange(novoContatos);
        setEditingIndex(null);
        setEditData({});
    };

    const handleRemove = (index) => {
        if (!isEditable || !onContatosChange) return;
        onContatosChange(contatos.filter((_, i) => i !== index));
    };

    if (!contatos || contatos.length === 0) {
        return (
            <div className="space-y-4">
                <p className="text-gray-500">Nenhum contato adicionado</p>
                {isEditable && (
                    <Button type="button" variant="outline" onClick={handleAddContato} className="flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        Adicionar Contato
                    </Button>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow className={`${isDark ? 'hover:bg-gray-700' : ''}`}>
                            <TableHead className={`font-bold text-white text-center p-2 text-xs sm:text-sm ${isDark ? 'bg-gray-700' : 'bg-gray-800'}`} style={{ backgroundColor: isDark ? '#374151' : '#1f2937' }}>
                                PROPRIETÁRIO HIRE
                            </TableHead>
                            <TableHead className={`font-bold text-white text-center p-2 text-xs sm:text-sm ${isDark ? 'bg-gray-700' : 'bg-gray-800'}`} style={{ backgroundColor: isDark ? '#374151' : '#1f2937' }}>
                                NOME
                            </TableHead>
                            <TableHead className={`font-bold text-white text-center p-2 text-xs sm:text-sm ${isDark ? 'bg-gray-700' : 'bg-gray-800'}`} style={{ backgroundColor: isDark ? '#374151' : '#1f2937' }}>
                                TELEFONE
                            </TableHead>
                            <TableHead className={`font-bold text-white text-center p-2 text-xs sm:text-sm ${isDark ? 'bg-gray-700' : 'bg-gray-800'}`} style={{ backgroundColor: isDark ? '#374151' : '#1f2937' }}>
                                EMAIL
                            </TableHead>
                            <TableHead className={`font-bold text-white text-center p-2 text-xs sm:text-sm ${isDark ? 'bg-gray-700' : 'bg-gray-800'}`} style={{ backgroundColor: isDark ? '#374151' : '#1f2937' }}>
                                AÇÕES
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {contatos.map((contato, index) => (
                            <TableRow key={index} className={`${isDark ? 'border-gray-700' : ''}`}>
                                {editingIndex === index ? (
                                    <>
                                        <TableCell className="p-2">
                                            <Input value={editData.tipo || ''} onChange={(e) => handleEditChange('tipo', e.target.value)} placeholder="Tipo" className={isDark ? 'bg-gray-700 text-white' : ''} />
                                        </TableCell>
                                        <TableCell className="p-2">
                                            <Input value={editData.nome || ''} onChange={(e) => handleEditChange('nome', e.target.value)} placeholder="Nome" className={isDark ? 'bg-gray-700 text-white' : ''} />
                                        </TableCell>
                                        <TableCell className="p-2">
                                            <Input value={editData.telefone || ''} onChange={(e) => handleEditChange('telefone', e.target.value)} placeholder="Telefone" className={isDark ? 'bg-gray-700 text-white' : ''} />
                                        </TableCell>
                                        <TableCell className="p-2">
                                            <Input value={editData.email || ''} onChange={(e) => handleEditChange('email', e.target.value)} placeholder="Email" type="email" className={isDark ? 'bg-gray-700 text-white' : ''} />
                                        </TableCell>
                                        <TableCell className="p-2 text-center">
                                            <Button type="button" size="sm" onClick={() => handleEditSave(index)}>Salvar</Button>
                                        </TableCell>
                                    </>
                                ) : (
                                    <>
                                        <TableCell className="font-medium text-center p-2 text-xs sm:text-sm" style={{ backgroundColor: isDark ? '#374151' : '#334155', color: 'white' }}>
                                            {contato.tipo}
                                        </TableCell>
                                        <TableCell className={`text-center p-2 text-xs sm:text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                            {contato.nome}
                                        </TableCell>
                                        <TableCell className={`text-center p-2 text-xs sm:text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                            {contato.telefone}
                                        </TableCell>
                                        <TableCell className={`text-center p-2 text-xs sm:text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                            <a href={`mailto:${contato.email}`} className="text-blue-600 hover:underline break-all">
                                                {contato.email}
                                            </a>
                                        </TableCell>
                                        <TableCell className="text-center p-2">
                                            {isEditable && (
                                                <div className="flex gap-2 justify-center">
                                                    <Button type="button" size="sm" variant="outline" onClick={() => handleEditStart(index)}>Editar</Button>
                                                    <Button type="button" size="icon" variant="destructive" onClick={() => handleRemove(index)}>
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            )}
                                        </TableCell>
                                    </>
                                )}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
            {isEditable && (
                <Button type="button" variant="outline" onClick={handleAddContato} className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Adicionar Contato
                </Button>
            )}
        </div>
    );
}