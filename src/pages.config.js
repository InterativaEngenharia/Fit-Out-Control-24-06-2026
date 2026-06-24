/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AdicionarVistoriaFromGeral from './pages/AdicionarVistoriaFromGeral';
import AtividadesPadrao from './pages/AtividadesPadrao';
import AtualizarFormularioEmMassa from './pages/AtualizarFormularioEmMassa';
import Dashboard from './pages/Dashboard';
import DashboardCliente from './pages/DashboardCliente';
import EditarAprovacaoAmostra from './pages/EditarAprovacaoAmostra';
import EditarAtaReuniao from './pages/EditarAtaReuniao';
import EditarDiarioObra from './pages/EditarDiarioObra';
import EditarEmpreendimento from './pages/EditarEmpreendimento';
import EditarInspecaoAlarme from './pages/EditarInspecaoAlarme';
import EditarInspecaoArCondicionado from './pages/EditarInspecaoArCondicionado';
import EditarInspecaoCFTV from './pages/EditarInspecaoCFTV';
import EditarInspecaoControleAcesso from './pages/EditarInspecaoControleAcesso';
import EditarInspecaoEletrica from './pages/EditarInspecaoEletrica';
import EditarInspecaoGas from './pages/EditarInspecaoGas';
import EditarInspecaoHidrantes from './pages/EditarInspecaoHidrantes';
import EditarInspecaoHidraulica from './pages/EditarInspecaoHidraulica';
import EditarInspecaoSDAI from './pages/EditarInspecaoSDAI';
import EditarInspecaoSprinklers from './pages/EditarInspecaoSprinklers';
import EditarListaDocumentos from './pages/EditarListaDocumentos';
import EditarListaDocumentosReport from './pages/EditarListaDocumentosReport';
import EditarNaoConformidade from './pages/EditarNaoConformidade';
import EditarRegistro from './pages/EditarRegistro';
import EditarRelatorioPrimeirosServicos from './pages/EditarRelatorioPrimeirosServicos';
import EditarRelatorioSemanal from './pages/EditarRelatorioSemanal';
import EditarVistoriaTerminalidade from './pages/EditarVistoriaTerminalidade';
import EditarRelatorioAnaliseTecnica from './pages/EditarRelatorioAnaliseTecnica';
import EmpreendimentoRelatorioAnaliseTecnica from './pages/EmpreendimentoRelatorioAnaliseTecnica';
import NovoRelatorioAnaliseTecnica from './pages/NovoRelatorioAnaliseTecnica';
import VisualizarRelatorioAnaliseTecnica from './pages/VisualizarRelatorioAnaliseTecnica';
import Empreendimento from './pages/Empreendimento';
import EmpreendimentoAmostras from './pages/EmpreendimentoAmostras';
import EmpreendimentoAtasReuniao from './pages/EmpreendimentoAtasReuniao';
import EmpreendimentoDiariosObra from './pages/EmpreendimentoDiariosObra';
import EmpreendimentoInspecaoAlarme from './pages/EmpreendimentoInspecaoAlarme';
import EmpreendimentoInspecaoArCondicionado from './pages/EmpreendimentoInspecaoArCondicionado';
import EmpreendimentoInspecaoCFTV from './pages/EmpreendimentoInspecaoCFTV';
import EmpreendimentoInspecaoControleAcesso from './pages/EmpreendimentoInspecaoControleAcesso';
import EmpreendimentoInspecaoEletrica from './pages/EmpreendimentoInspecaoEletrica';
import EmpreendimentoInspecaoGas from './pages/EmpreendimentoInspecaoGas';
import EmpreendimentoInspecaoHidrantes from './pages/EmpreendimentoInspecaoHidrantes';
import EmpreendimentoInspecaoHidraulica from './pages/EmpreendimentoInspecaoHidraulica';
import EmpreendimentoInspecaoSDAI from './pages/EmpreendimentoInspecaoSDAI';
import EmpreendimentoInspecaoSprinklers from './pages/EmpreendimentoInspecaoSprinklers';
import EmpreendimentoListaDocumentos from './pages/EmpreendimentoListaDocumentos';
import EmpreendimentoListaDocumentosReport from './pages/EmpreendimentoListaDocumentosReport';
import EmpreendimentoNaoConformidades from './pages/EmpreendimentoNaoConformidades';
import EmpreendimentoPrimeirosServicos from './pages/EmpreendimentoPrimeirosServicos';
import EmpreendimentoRelatoriosEntrada from './pages/EmpreendimentoRelatoriosEntrada';
import EmpreendimentoRelatoriosSaida from './pages/EmpreendimentoRelatoriosSaida';
import EmpreendimentoRelatoriosSemanais from './pages/EmpreendimentoRelatoriosSemanais';
import EmpreendimentoTermosAceite from './pages/EmpreendimentoTermosAceite';
import EmpreendimentoVistoriasTerminalidade from './pages/EmpreendimentoVistoriasTerminalidade';
import Empreendimentos from './pages/Empreendimentos';
import GaleriaRelatorio from './pages/GaleriaRelatorio';
import GaleriaVistoriaTerminalidade from './pages/GaleriaVistoriaTerminalidade';
import GerenciarFormularios from './pages/GerenciarFormularios';
import IniciarVistoria from './pages/IniciarVistoria';
import NovaAprovacaoAmostra from './pages/NovaAprovacaoAmostra';
import NovaAtaReuniao from './pages/NovaAtaReuniao';
import NovaEmissao from './pages/NovaEmissao';
import NovaEmissaoAnalise from './pages/NovaEmissaoAnalise';
import NovaEmissaoVistoria from './pages/NovaEmissaoVistoria';
import NovaInspecaoAlarme from './pages/NovaInspecaoAlarme';
import NovaInspecaoArCondicionado from './pages/NovaInspecaoArCondicionado';
import NovaInspecaoCFTV from './pages/NovaInspecaoCFTV';
import NovaInspecaoControleAcesso from './pages/NovaInspecaoControleAcesso';
import NovaInspecaoEletrica from './pages/NovaInspecaoEletrica';
import NovaInspecaoGas from './pages/NovaInspecaoGas';
import NovaInspecaoHidrantes from './pages/NovaInspecaoHidrantes';
import NovaInspecaoHidraulica from './pages/NovaInspecaoHidraulica';
import NovaInspecaoSDAI from './pages/NovaInspecaoSDAI';
import NovaInspecaoSprinklers from './pages/NovaInspecaoSprinklers';
import NovaNaoConformidade from './pages/NovaNaoConformidade';
import NovaVistoriaFormulario from './pages/NovaVistoriaFormulario';
import NovaVistoriaTerminalidade from './pages/NovaVistoriaTerminalidade';
import NovoDiarioObra from './pages/NovoDiarioObra';
import NovoListaDocumentos from './pages/NovoListaDocumentos';
import NovoListaDocumentosReport from './pages/NovoListaDocumentosReport';
import NovoRelatorioPrimeirosServicos from './pages/NovoRelatorioPrimeirosServicos';
import NovoRelatorioSemanal from './pages/NovoRelatorioSemanal';
import Planejamento from './pages/Planejamento';
import PreencherRelatorioEntrada from './pages/PreencherRelatorioEntrada';
import PreencherRelatorioSaida from './pages/PreencherRelatorioSaida';
import PreencherTermoDeAceite from './pages/PreencherTermoDeAceite';
import PreencherVistoria from './pages/PreencherVistoria';
import RelatorioAnalise from './pages/RelatorioAnalise';
import RelatorioKickOff from './pages/RelatorioKickOff';
import RelatorioUnidade from './pages/RelatorioUnidade';
import RelatorioVistoria from './pages/RelatorioVistoria';
import RelatorioVistoriaObras from './pages/RelatorioVistoriaObras';
import RelatoriosCliente from './pages/RelatoriosCliente';
import Unidade from './pages/Unidade';
import UnidadeAnalises from './pages/UnidadeAnalises';
import UnidadeDocumentos from './pages/UnidadeDocumentos';
import UnidadeKickOff from './pages/UnidadeKickOff';
import UnidadeRegistros from './pages/UnidadeRegistros';
import UnidadeVistoria from './pages/UnidadeVistoria';
import Usuarios from './pages/Usuarios';
import VisualizarAprovacaoAmostra from './pages/VisualizarAprovacaoAmostra';
import VisualizarAtaReuniao from './pages/VisualizarAtaReuniao';
import VisualizarDiarioObra from './pages/VisualizarDiarioObra';
import VisualizarInspecaoAlarme from './pages/VisualizarInspecaoAlarme';
import VisualizarInspecaoArCondicionado from './pages/VisualizarInspecaoArCondicionado';
import VisualizarInspecaoCFTV from './pages/VisualizarInspecaoCFTV';
import VisualizarInspecaoControleAcesso from './pages/VisualizarInspecaoControleAcesso';
import VisualizarInspecaoEletrica from './pages/VisualizarInspecaoEletrica';
import VisualizarInspecaoGas from './pages/VisualizarInspecaoGas';
import VisualizarInspecaoHidrantes from './pages/VisualizarInspecaoHidrantes';
import VisualizarInspecaoHidraulica from './pages/VisualizarInspecaoHidraulica';
import VisualizarInspecaoSDAI from './pages/VisualizarInspecaoSDAI';
import VisualizarInspecaoSprinklers from './pages/VisualizarInspecaoSprinklers';
import VisualizarListaDocumentos from './pages/VisualizarListaDocumentos';
import VisualizarListaDocumentosReport from './pages/VisualizarListaDocumentosReport';
import VisualizarNaoConformidade from './pages/VisualizarNaoConformidade';
import VisualizarRelatorio from './pages/VisualizarRelatorio';
import VisualizarRelatorioAnalise from './pages/VisualizarRelatorioAnalise';
import VisualizarRelatorioKickOff from './pages/VisualizarRelatorioKickOff';
import VisualizarRelatorioPrimeirosServicos from './pages/VisualizarRelatorioPrimeirosServicos';
import VisualizarRelatorioSemanal from './pages/VisualizarRelatorioSemanal';
import VisualizarRelatorioVistoria from './pages/VisualizarRelatorioVistoria';
import VisualizarTermoAceite from './pages/VisualizarTermoAceite';
import VisualizarVistoriaTerminalidade from './pages/VisualizarVistoriaTerminalidade';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdicionarVistoriaFromGeral": AdicionarVistoriaFromGeral,
    "AtividadesPadrao": AtividadesPadrao,
    "AtualizarFormularioEmMassa": AtualizarFormularioEmMassa,
    "Dashboard": Dashboard,
    "DashboardCliente": DashboardCliente,
    "EditarAprovacaoAmostra": EditarAprovacaoAmostra,
    "EditarAtaReuniao": EditarAtaReuniao,
    "EditarDiarioObra": EditarDiarioObra,
    "EditarEmpreendimento": EditarEmpreendimento,
    "EditarInspecaoAlarme": EditarInspecaoAlarme,
    "EditarInspecaoArCondicionado": EditarInspecaoArCondicionado,
    "EditarInspecaoCFTV": EditarInspecaoCFTV,
    "EditarInspecaoControleAcesso": EditarInspecaoControleAcesso,
    "EditarInspecaoEletrica": EditarInspecaoEletrica,
    "EditarInspecaoGas": EditarInspecaoGas,
    "EditarInspecaoHidrantes": EditarInspecaoHidrantes,
    "EditarInspecaoHidraulica": EditarInspecaoHidraulica,
    "EditarInspecaoSDAI": EditarInspecaoSDAI,
    "EditarInspecaoSprinklers": EditarInspecaoSprinklers,
    "EditarListaDocumentos": EditarListaDocumentos,
    "EditarListaDocumentosReport": EditarListaDocumentosReport,
    "EditarNaoConformidade": EditarNaoConformidade,
    "EditarRegistro": EditarRegistro,
    "EditarRelatorioPrimeirosServicos": EditarRelatorioPrimeirosServicos,
    "EditarRelatorioSemanal": EditarRelatorioSemanal,
    "EditarVistoriaTerminalidade": EditarVistoriaTerminalidade,
    "EditarRelatorioAnaliseTecnica": EditarRelatorioAnaliseTecnica,
    "EmpreendimentoRelatorioAnaliseTecnica": EmpreendimentoRelatorioAnaliseTecnica,
    "NovoRelatorioAnaliseTecnica": NovoRelatorioAnaliseTecnica,
    "VisualizarRelatorioAnaliseTecnica": VisualizarRelatorioAnaliseTecnica,
    "Empreendimento": Empreendimento,
    "EmpreendimentoAmostras": EmpreendimentoAmostras,
    "EmpreendimentoAtasReuniao": EmpreendimentoAtasReuniao,
    "EmpreendimentoDiariosObra": EmpreendimentoDiariosObra,
    "EmpreendimentoInspecaoAlarme": EmpreendimentoInspecaoAlarme,
    "EmpreendimentoInspecaoArCondicionado": EmpreendimentoInspecaoArCondicionado,
    "EmpreendimentoInspecaoCFTV": EmpreendimentoInspecaoCFTV,
    "EmpreendimentoInspecaoControleAcesso": EmpreendimentoInspecaoControleAcesso,
    "EmpreendimentoInspecaoEletrica": EmpreendimentoInspecaoEletrica,
    "EmpreendimentoInspecaoGas": EmpreendimentoInspecaoGas,
    "EmpreendimentoInspecaoHidrantes": EmpreendimentoInspecaoHidrantes,
    "EmpreendimentoInspecaoHidraulica": EmpreendimentoInspecaoHidraulica,
    "EmpreendimentoInspecaoSDAI": EmpreendimentoInspecaoSDAI,
    "EmpreendimentoInspecaoSprinklers": EmpreendimentoInspecaoSprinklers,
    "EmpreendimentoListaDocumentos": EmpreendimentoListaDocumentos,
    "EmpreendimentoListaDocumentosReport": EmpreendimentoListaDocumentosReport,
    "EmpreendimentoNaoConformidades": EmpreendimentoNaoConformidades,
    "EmpreendimentoPrimeirosServicos": EmpreendimentoPrimeirosServicos,
    "EmpreendimentoRelatoriosEntrada": EmpreendimentoRelatoriosEntrada,
    "EmpreendimentoRelatoriosSaida": EmpreendimentoRelatoriosSaida,
    "EmpreendimentoRelatoriosSemanais": EmpreendimentoRelatoriosSemanais,
    "EmpreendimentoTermosAceite": EmpreendimentoTermosAceite,
    "EmpreendimentoVistoriasTerminalidade": EmpreendimentoVistoriasTerminalidade,
    "Empreendimentos": Empreendimentos,
    "GaleriaRelatorio": GaleriaRelatorio,
    "GaleriaVistoriaTerminalidade": GaleriaVistoriaTerminalidade,
    "GerenciarFormularios": GerenciarFormularios,
    "IniciarVistoria": IniciarVistoria,
    "NovaAprovacaoAmostra": NovaAprovacaoAmostra,
    "NovaAtaReuniao": NovaAtaReuniao,
    "NovaEmissao": NovaEmissao,
    "NovaEmissaoAnalise": NovaEmissaoAnalise,
    "NovaEmissaoVistoria": NovaEmissaoVistoria,
    "NovaInspecaoAlarme": NovaInspecaoAlarme,
    "NovaInspecaoArCondicionado": NovaInspecaoArCondicionado,
    "NovaInspecaoCFTV": NovaInspecaoCFTV,
    "NovaInspecaoControleAcesso": NovaInspecaoControleAcesso,
    "NovaInspecaoEletrica": NovaInspecaoEletrica,
    "NovaInspecaoGas": NovaInspecaoGas,
    "NovaInspecaoHidrantes": NovaInspecaoHidrantes,
    "NovaInspecaoHidraulica": NovaInspecaoHidraulica,
    "NovaInspecaoSDAI": NovaInspecaoSDAI,
    "NovaInspecaoSprinklers": NovaInspecaoSprinklers,
    "NovaNaoConformidade": NovaNaoConformidade,
    "NovaVistoriaFormulario": NovaVistoriaFormulario,
    "NovaVistoriaTerminalidade": NovaVistoriaTerminalidade,
    "NovoDiarioObra": NovoDiarioObra,
    "NovoListaDocumentos": NovoListaDocumentos,
    "NovoListaDocumentosReport": NovoListaDocumentosReport,
    "NovoRelatorioPrimeirosServicos": NovoRelatorioPrimeirosServicos,
    "NovoRelatorioSemanal": NovoRelatorioSemanal,
    "Planejamento": Planejamento,
    "PreencherRelatorioEntrada": PreencherRelatorioEntrada,
    "PreencherRelatorioSaida": PreencherRelatorioSaida,
    "PreencherTermoDeAceite": PreencherTermoDeAceite,
    "PreencherVistoria": PreencherVistoria,
    "RelatorioAnalise": RelatorioAnalise,
    "RelatorioKickOff": RelatorioKickOff,
    "RelatorioUnidade": RelatorioUnidade,
    "RelatorioVistoria": RelatorioVistoria,
    "RelatorioVistoriaObras": RelatorioVistoriaObras,
    "RelatoriosCliente": RelatoriosCliente,
    "Unidade": Unidade,
    "UnidadeAnalises": UnidadeAnalises,
    "UnidadeDocumentos": UnidadeDocumentos,
    "UnidadeKickOff": UnidadeKickOff,
    "UnidadeRegistros": UnidadeRegistros,
    "UnidadeVistoria": UnidadeVistoria,
    "Usuarios": Usuarios,
    "VisualizarAprovacaoAmostra": VisualizarAprovacaoAmostra,
    "VisualizarAtaReuniao": VisualizarAtaReuniao,
    "VisualizarDiarioObra": VisualizarDiarioObra,
    "VisualizarInspecaoAlarme": VisualizarInspecaoAlarme,
    "VisualizarInspecaoArCondicionado": VisualizarInspecaoArCondicionado,
    "VisualizarInspecaoCFTV": VisualizarInspecaoCFTV,
    "VisualizarInspecaoControleAcesso": VisualizarInspecaoControleAcesso,
    "VisualizarInspecaoEletrica": VisualizarInspecaoEletrica,
    "VisualizarInspecaoGas": VisualizarInspecaoGas,
    "VisualizarInspecaoHidrantes": VisualizarInspecaoHidrantes,
    "VisualizarInspecaoHidraulica": VisualizarInspecaoHidraulica,
    "VisualizarInspecaoSDAI": VisualizarInspecaoSDAI,
    "VisualizarInspecaoSprinklers": VisualizarInspecaoSprinklers,
    "VisualizarListaDocumentos": VisualizarListaDocumentos,
    "VisualizarListaDocumentosReport": VisualizarListaDocumentosReport,
    "VisualizarNaoConformidade": VisualizarNaoConformidade,
    "VisualizarRelatorio": VisualizarRelatorio,
    "VisualizarRelatorioAnalise": VisualizarRelatorioAnalise,
    "VisualizarRelatorioKickOff": VisualizarRelatorioKickOff,
    "VisualizarRelatorioPrimeirosServicos": VisualizarRelatorioPrimeirosServicos,
    "VisualizarRelatorioSemanal": VisualizarRelatorioSemanal,
    "VisualizarRelatorioVistoria": VisualizarRelatorioVistoria,
    "VisualizarTermoAceite": VisualizarTermoAceite,
    "VisualizarVistoriaTerminalidade": VisualizarVistoriaTerminalidade,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};