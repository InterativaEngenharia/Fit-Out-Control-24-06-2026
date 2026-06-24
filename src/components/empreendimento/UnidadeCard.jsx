import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Eye } from "lucide-react";
import StatusChart from "./StatusChart";
import EditarUnidadeDialog from "./EditarUnidadeDialog";

const translations = {
  pt: {
    area: "Área",
    access: "Acessar",
    client: "Cliente"
  },
  en: {
    area: "Area", 
    access: "Access",
    client: "Client"
  }
};

export default function UnidadeCard({ unidade, stats, empreendimentoId, language, theme }) {
  const t = translations[language];
  const isDark = theme === 'dark';

  const isValidId = (id) => {
    if (!id) return false;
    const cleanId = String(id).trim();
    // Verifica se não é vazio, não é "-", não é "null", não é "undefined" e tem um comprimento razoável
    return cleanId !== '' &&
           cleanId !== '-' &&
           cleanId !== 'null' &&
           cleanId !== 'undefined' &&
           cleanId.length > 5;
  };

  const isLinkValid = isValidId(unidade?.id) && isValidId(empreendimentoId);

  if (!isLinkValid) {
    console.error("CRITICAL: UnidadeCard renderizado com IDs inválidos.", {
      unidadeId: unidade?.id,
      empreendimentoId: empreendimentoId,
      unidade: unidade,
    });
  }

  const linkToUnidade = isLinkValid
    ? createPageUrl(`Unidade?unidadeId=${unidade.id}&empreendimentoId=${empreendimentoId}`)
    : '#';
  
  const handleAccessClick = (e) => {
    if (!isLinkValid) {
      e.preventDefault();
      console.error("Tentativa de navegar com IDs inválidos bloqueada:", {
        unidadeId: unidade?.id,
        empreendimentoId: empreendimentoId
      });
      alert("Erro: Não foi possível carregar os detalhes desta unidade devido a dados incompletos. Por favor, recarregue a página.");
    }
  };

  return (
    <Card className={`flex flex-col h-full ${isDark ? 'bg-gray-800 border-gray-700' : ''}`}>
      <CardHeader>
        <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : ''}`}>
          <Building2 className="w-5 h-5" />
          {unidade?.unidade_empreendimento || 'Unidade'}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-grow space-y-4">
        <div className="space-y-2">
          <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            <strong>{t.client}:</strong> {unidade?.cliente_unidade || 'N/A'}
          </p>
          {unidade?.metragem_unidade && (
            <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              <strong>{t.area}:</strong> {unidade.metragem_unidade}m²
            </p>
          )}
        </div>
        
        {stats && <StatusChart stats={stats} theme={theme} />}
      </CardContent>
      
      <CardFooter className="flex gap-2">
        <Link to={linkToUnidade} className="flex-1" onClick={handleAccessClick}>
          <Button 
            className="w-full bg-blue-600 hover:bg-blue-700" 
            disabled={!isLinkValid}
          >
            <Eye className="w-4 h-4 mr-2" />
            {t.access}
          </Button>
        </Link>
        
        <EditarUnidadeDialog 
          unidade={unidade} 
          empreendimentoId={empreendimentoId}
          onSuccess={() => window.location.reload()}
          language={language}
          theme={theme}
          isDataValid={isLinkValid}
        />
      </CardFooter>
    </Card>
  );
}