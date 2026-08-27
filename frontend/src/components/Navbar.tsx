import React from 'react';
import { 
  Camera, 
  AlertTriangle, 
  BookOpen, 
  Layers, 
  Cpu, 
  History as HistoryIcon, 
  BarChart3, 
  Settings as SettingsIcon,
  Languages,
  Sparkles,
  Zap
} from 'lucide-react';
import { AccessibilitySettings, LanguageCode } from '../types';
import { getUIText } from '../services/translations';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  settings: AccessibilitySettings;
  updateSettings: (newSettings: Partial<AccessibilitySettings>) => void;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  settings,
  updateSettings,
  onOpenSettings
}) => {
  const lang = settings.language;

  const navItems = [
    { id: 'interpreter', label: getUIText('live_interpreter', lang), icon: Camera, symbol: '◈' },
    { id: 'scenarios', label: getUIText('scenarios', lang), icon: Layers, symbol: '▤' },
    { id: 'learn', label: getUIText('learn_isl', lang), icon: BookOpen, symbol: '🎓' },
    { id: 'trainer', label: getUIText('custom_trainer', lang), icon: Cpu, symbol: '⚙' },
    { id: 'emergency', label: getUIText('emergency_mode', lang), icon: AlertTriangle, isAlert: true, symbol: '!' },
    { id: 'history', label: getUIText('history', lang), icon: HistoryIcon, symbol: '📋' },
    { id: 'analytics', label: getUIText('analytics', lang), icon: BarChart3, symbol: '📊' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-900 text-slate-300 shadow-md">
      {/* Top micro banner for SIH compliance and AI Mode telemetry */}
      <div className="bg-slate-950/90 text-slate-400 text-xs py-1.5 px-4 sm:px-6 lg:px-8 flex items-center justify-between border-b border-slate-800/80 font-medium">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
          <span className="text-slate-300 text-[11px] font-semibold tracking-wide">
            {getUIText('sih_badge', lang)}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden md:inline-block text-[11px] text-slate-400 font-mono">
            ISL National Standards Compliant
          </span>
          <span className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 text-slate-300 px-2 py-0.5 rounded text-[11px] font-mono">
            <span>v2.1.0-SIH</span>
          </span>
          <span className="flex items-center gap-1.5 bg-green-950/70 border border-green-800/80 text-green-400 px-2 py-0.5 rounded text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
            <span>{settings.activeModelProvider === 'demo' ? 'DEMO CV FILTER' : 'AI REAL MODE'}</span>
          </span>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Title */}
          <div 
            id="brand-logo-btn"
            onClick={() => setActiveTab('interpreter')}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-lg shadow-sm group-hover:bg-blue-500 transition-colors">
              S
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-lg tracking-tight">
                  SIGNBRIDGE <span className="text-blue-400">AI</span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider bg-slate-800 text-blue-300 px-1.5 py-0.5 rounded border border-slate-700">
                  ISL Pro
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                {getUIText('app_tagline', lang)}
              </p>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                    isActive
                      ? item.isAlert
                        ? 'bg-red-600 text-white shadow-sm'
                        : 'bg-slate-800 text-white shadow-sm ring-1 ring-slate-700'
                      : item.isAlert
                      ? 'text-red-400 hover:bg-red-950/30 hover:text-red-300'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className={isActive ? 'text-blue-400' : item.isAlert ? 'text-red-400' : 'text-slate-400'}>
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span>{item.label}</span>
                  {item.isAlert && (
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping ml-0.5"></span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Language Selector & Accessibility */}
          <div className="flex items-center gap-2.5">
            
            {/* Language Selector */}
            <div className="flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700">
              <Languages className="w-3.5 h-3.5 ml-1.5 text-slate-400 hidden sm:inline" />
              <select
                id="language-select-dropdown"
                value={settings.language}
                onChange={(e) => updateSettings({ language: e.target.value as LanguageCode })}
                className="bg-transparent text-xs font-medium text-slate-200 py-1 px-2 focus:outline-none cursor-pointer"
                aria-label="Select Language"
              >
                <option value="en" className="bg-slate-900 text-slate-200">English</option>
                <option value="hi" className="bg-slate-900 text-slate-200">Hindi (हिंदी)</option>
                <option value="te" className="bg-slate-900 text-slate-200">Telugu (తెలుగు)</option>
              </select>
            </div>

            {/* Settings Button */}
            <button
              id="open-settings-modal-btn"
              onClick={onOpenSettings}
              aria-label="Open Settings"
              className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700 transition-colors"
              title="Accessibility & AI Settings"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Mobile Sub-Nav Scrollable Bar */}
        <div className="lg:hidden flex items-center space-x-1 pb-2.5 overflow-x-auto scrollbar-none border-t border-slate-800 pt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={`mobile-${item.id}`}
                id={`mobile-nav-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? item.isAlert
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'bg-slate-800 text-white shadow-sm ring-1 ring-slate-700'
                    : item.isAlert
                    ? 'text-red-400 bg-red-950/30'
                    : 'text-slate-300 bg-slate-800/60 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
};

