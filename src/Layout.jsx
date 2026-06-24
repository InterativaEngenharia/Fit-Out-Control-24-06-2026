import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import {
  Building2,
  Home,
  Users,
  LogOut,
  Menu,
  Globe,
  Sun,
  Moon,
  FileText,
  Calendar,
  ListChecks,
  Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const translations = {
  pt: {
    dashboard: "Dashboard",
    dashboardCliente: "Meus Relatórios",
    projects: "Empreendimentos",
    users: "Usuários",
    forms: "Formulários",
    planning: "Planejamento",
    standardActivities: "Atividades Padrão",
    logout: "Sair",
    language: "Idioma",
    theme: "Tema",
    welcome: "Bem-vindo",
    fitOut: "Gerenciamento",
    assetManagement: "Gestão de Ativos",
    light: "Claro",
    dark: "Escuro"
  },
  en: {
    dashboard: "Dashboard",
    dashboardCliente: "My Reports",
    projects: "Projects",
    users: "Users",
    forms: "Forms",
    planning: "Planning",
    standardActivities: "Standard Activities",
    logout: "Logout",
    language: "Language",
    theme: "Theme",
    welcome: "Welcome",
    fitOut: "Fit Out",
    assetManagement: "Asset Management",
    light: "Light",
    dark: "Dark"
  }
};

export default function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [language, setLanguage] = useState("pt");
  const [theme, setTheme] = useState("light");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isLoadingAuth } = useAuth();

  const reportPagePaths = [
    '/VisualizarRelatorioVistoria',
    '/VisualizarRelatorioAnalise',
    '/VisualizarRelatorioKickOff',
    '/GaleriaRelatorio',
    '/VisualizarDiarioObra',
    '/VisualizarAprovacaoAmostra',
    '/VisualizarVistoriaTerminalidade',
    '/VisualizarVistoriaTecnica',
    '/GaleriaVistoriaTerminalidade',
    '/VisualizarRelatorioSemanal',
    '/VisualizarRelatorioPrimeirosServicos',
    '/VisualizarInspecaoArCondicionado',
    '/VisualizarRelatorioAnaliseTecnica',
    '/VisualizarRelatorioSaida'
  ];
  const isReportPage = reportPagePaths.some(path => location.pathname.startsWith(path));

  useEffect(() => {
    const storedLang = localStorage.getItem('language');
    const storedTheme = localStorage.getItem('theme');
    if (storedLang) setLanguage(storedLang);
    if (storedTheme) setTheme(storedTheme);

    let metaColorScheme = document.querySelector('meta[name="color-scheme"]');
    if (!metaColorScheme) {
      metaColorScheme = document.createElement('meta');
      metaColorScheme.name = 'color-scheme';
      document.head.appendChild(metaColorScheme);
    }
    const currentTheme = storedTheme || 'light';
    metaColorScheme.content = currentTheme === 'dark' ? 'dark' : 'light';
    document.documentElement.style.colorScheme = currentTheme === 'dark' ? 'dark' : 'light';
  }, []);

  useEffect(() => {
    if (!isLoadingAuth && user?.perfil_cliente === true) {
      const allowedClientPages = ['/DashboardCliente', '/RelatoriosCliente', '/VisualizarInspecaoHidrantes', '/VisualizarInspecaoArCondicionado', '/VisualizarInspecaoSprinklers', '/VisualizarInspecaoAlarme', '/VisualizarInspecaoSDAI', '/VisualizarInspecaoCFTV', '/VisualizarInspecaoControleAcesso'];
      const isAllowed = allowedClientPages.some(page => location.pathname.startsWith(page));
      if (!isAllowed && !isReportPage) {
        navigate(createPageUrl('DashboardCliente'));
      }
    }
  }, [user, isLoadingAuth, location.pathname]);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
    window.dispatchEvent(new Event('language-change'));
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
    if (metaColorScheme) metaColorScheme.content = newTheme === 'dark' ? 'dark' : 'light';
    document.documentElement.style.colorScheme = newTheme === 'dark' ? 'dark' : 'light';
    window.dispatchEvent(new Event('theme-change'));
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  const t = translations[language];
  const isDark = theme === 'dark';

  const getNavigationItems = (currentUser) => {
    if (currentUser?.perfil_cliente) {
      return [{ title: t.dashboardCliente, url: createPageUrl("DashboardCliente"), icon: Eye }];
    }
    return [
      { title: t.dashboard, url: createPageUrl("Dashboard"), icon: Home },
      { title: t.projects, url: createPageUrl("Empreendimentos"), icon: Building2 },

      { title: t.users, url: createPageUrl("Usuarios"), icon: Users, adminOnly: true },
      { title: t.forms, url: createPageUrl("GerenciarFormularios"), icon: FileText, adminOnly: true },

    ];
  };

  if (isReportPage) {
    return (
      <main className="min-h-screen bg-gray-50">
        {children}
      </main>
    );
  }

  const logoUrl = isDark
    ? "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/1a0999f3c_logo_Interativa_letra_branca_sem_fundo_gg.png"
    : "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/f1e898ee3_logo_Interativa_versao_final_sem_fundo_0002.png";

  const NavItems = ({ mobile = false, user }) => {
    const location = useLocation();
    return (
      <div className={`${mobile ? 'space-y-1' : 'space-y-2'}`}>
        {getNavigationItems(user)
          .filter(item => !item.adminOnly || (user?.role === "admin"))
          .map((item) => (
            <Link
              key={item.title}
              to={item.url}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                location.pathname === item.url
                  ? 'bg-blue-600 text-white shadow-lg'
                  : isDark
                    ? 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
              onClick={() => mobile && setIsMobileMenuOpen(false)}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.title}</span>
            </Link>
          ))}
      </div>
    );
  };

  return (
    <div className={`min-h-screen flex ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Sidebar Desktop */}
      <aside className={`hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 lg:z-50 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} lg:border-r print:!hidden`}>
        <div className="flex flex-col flex-1 min-h-0">
          <div className={`flex flex-col items-center justify-center px-4 py-6 ${isDark ? 'border-gray-700' : 'border-gray-200'} border-b`}>
            <img src={logoUrl} alt="Logo Interativa Engenharia" className="h-20 mb-2" />
            <h1 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{t.fitOut}</h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{t.assetManagement}</p>
          </div>

          <div className="flex-1 px-4 py-6">
            <NavItems user={user} />
          </div>

          <div className={`px-4 py-6 ${isDark ? 'border-gray-700' : 'border-gray-200'} border-t`}>
            <div className="mb-4">
              <Select value={theme} onValueChange={handleThemeChange}>
                <SelectTrigger className={`w-full ${isDark ? 'bg-gray-700 border-gray-600 text-white' : ''}`}>
                  <div className="flex items-center gap-2">
                    {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    <SelectValue />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">{t.light}</SelectItem>
                  <SelectItem value="dark">{t.dark}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="mb-4">
              <Select value={language} onValueChange={handleLanguageChange}>
                <SelectTrigger className={`w-full ${isDark ? 'bg-gray-700 border-gray-600 text-white' : ''}`}>
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    <SelectValue />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pt">Português</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {user && (
              <div className="space-y-3">
                <div className={`p-3 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`font-medium text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{user.full_name}</p>
                  <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{user.email}</p>
                  <p className="text-xs text-blue-600 font-medium capitalize">{user.role}</p>
                </div>
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className={`w-full flex items-center gap-2 ${isDark ? 'bg-gray-700 border-gray-600 text-white hover:bg-gray-600' : ''}`}
                >
                  <LogOut className="w-4 h-4" />
                  {t.logout}
                </Button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-72 print:!pl-0 flex flex-col flex-1 min-h-screen">
        {/* Mobile Header */}
        <header className={`lg:hidden print:!hidden ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b px-4 py-3`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className={`w-6 h-6 ${isDark ? 'text-white' : ''}`} />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className={`w-72 p-0 ${isDark ? 'bg-gray-800' : ''}`}>
                  <div className="flex flex-col h-full">
                    <div className={`flex flex-col items-center justify-center px-4 py-6 ${isDark ? 'border-gray-700' : 'border-gray-200'} border-b`}>
                      <img src={logoUrl} alt="Logo Interativa Engenharia" className="h-20 mb-2" />
                      <h1 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{t.fitOut}</h1>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{t.assetManagement}</p>
                    </div>
                    <div className="flex-1 px-4 py-6">
                      <NavItems mobile user={user} />
                    </div>
                    <div className={`px-4 py-6 ${isDark ? 'border-gray-700' : 'border-gray-200'} border-t`}>
                      {user && (
                        <Button
                          variant="outline"
                          onClick={handleLogout}
                          className={`w-full flex items-center gap-2 ${isDark ? 'bg-gray-700 border-gray-600 text-white hover:bg-gray-600' : ''}`}
                        >
                          <LogOut className="w-4 h-4" />
                          {t.logout}
                        </Button>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
              <img src={logoUrl} alt="Logo Interativa Engenharia" className="h-10" />
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleThemeChange(theme === 'dark' ? 'light' : 'dark')}
                className={isDark ? 'text-white hover:bg-gray-700' : ''}
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>
              <Select value={language} onValueChange={handleLanguageChange}>
                <SelectTrigger className={`w-24 ${isDark ? 'bg-gray-700 border-gray-600 text-white' : ''}`}>
                  <Globe className="w-4 h-4" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pt">PT</SelectItem>
                  <SelectItem value="en">EN</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1">
          {React.Children.map(children, child =>
            React.cloneElement(child, { language, theme })
          )}
        </main>
      </div>
    </div>
  );
}