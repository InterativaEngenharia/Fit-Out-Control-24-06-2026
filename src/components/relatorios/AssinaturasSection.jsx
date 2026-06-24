import React from 'react';

export const AssinaturasPage = ({ assinaturas }) => {
    console.log('AssinaturasPage recebeu:', assinaturas);
    
    if (!assinaturas || assinaturas.length === 0) {
        console.log('Nenhuma assinatura para renderizar');
        return null;
    }
    
    return (
        <div className="p-4">
            <h2 className="text-xl font-bold text-center mb-4 bg-blue-900 text-white p-2">Assinaturas</h2>
            <div className="space-y-8 mt-8">
            {assinaturas.map((assinatura, index) => {
                console.log(`Renderizando assinatura ${index}:`, assinatura);
                return (
                    <div key={index} className="flex flex-col items-center">
                        <div className="mb-2 border-b-2 border-black w-56 h-20 flex items-end justify-center pb-2">
                            {assinatura.assinatura_imagem && assinatura.assinatura_imagem.trim() !== '' ? (
                                <img 
                                    src={assinatura.assinatura_imagem} 
                                    alt="Assinatura" 
                                    className="max-h-28 max-w-full object-contain"
                                    style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact', colorAdjust: 'exact' }}
                                />
                            ) : (
                                <div className="text-gray-400 text-sm">Sem assinatura</div>
                            )}
                        </div>
                        <div className="text-center mt-2">
                            <p className="font-bold text-sm">{assinatura.nome || 'Nome não informado'}</p>
                            {assinatura.parte && (
                                <p className="text-gray-600 text-xs mt-1">{assinatura.parte}</p>
                            )}
                        </div>
                    </div>
                );
            })}
            </div>
        </div>
    );
};