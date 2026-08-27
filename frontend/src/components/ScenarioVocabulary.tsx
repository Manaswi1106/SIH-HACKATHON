import React, { useState } from 'react';
import { 
  HeartPulse, 
  GraduationCap, 
  MessageCircle, 
  MapPin, 
  AlertTriangle, 
  Search, 
  Volume2, 
  ArrowRight,
  BookOpen,
  Layers,
  Sparkles
} from 'lucide-react';
import { AccessibilitySettings, ISLSign, ScenarioCategory } from '../types';
import { ISL_SIGNS, SCENARIO_LIST } from '../data/islDictionary';
import { speakText, translateSign } from '../services/translations';
import { HandVisualGuide } from './HandVisualGuide';

interface ScenarioVocabularyProps {
  settings: AccessibilitySettings;
  onSelectSignForPractice: (sign: ISLSign) => void;
}

export const ScenarioVocabulary: React.FC<ScenarioVocabularyProps> = ({
  settings,
  onSelectSignForPractice
}) => {
  const lang = settings.language;
  const [activeCategory, setActiveCategory] = useState<ScenarioCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredSigns = ISL_SIGNS.filter(sign => {
    const matchesCategory = activeCategory === 'all' || sign.category === activeCategory;
    const matchesSearch = 
      sign.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sign.hindi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sign.telugu.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sign.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getCategoryIcon = (cat: ScenarioCategory) => {
    switch (cat) {
      case 'emergency': return AlertTriangle;
      case 'healthcare': return HeartPulse;
      case 'education': return GraduationCap;
      case 'daily': return MessageCircle;
      case 'travel': return MapPin;
      default: return Layers;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Scenario-Based ISL Vocabulary
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Curated Indian Sign Language lexicons optimized for rapid field communication across healthcare, education, transit, and emergencies.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="scenario-search-input"
            type="text"
            placeholder="Search sign, Hindi, Telugu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {SCENARIO_LIST.map(sc => {
          const Icon = getCategoryIcon(sc.id);
          const isSelected = activeCategory === sc.id;
          return (
            <button
              key={sc.id}
              id={`scenario-tab-${sc.id}`}
              onClick={() => setActiveCategory(sc.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{lang === 'hi' ? sc.hindi : lang === 'te' ? sc.telugu : sc.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                {ISL_SIGNS.filter(s => sc.id === 'all' || s.category === sc.id).length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Gesture Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredSigns.map(sign => {
          return (
            <div
              key={sign.id}
              id={`sign-card-${sign.id}`}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-blue-300 dark:hover:border-blue-700 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-black text-slate-900 dark:text-white">
                        {sign.label}
                      </h3>
                      {sign.severity === 'critical' && (
                        <span className="bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 text-[10px] font-extrabold px-1.5 py-0.5 rounded">
                          SOS
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                      {lang === 'hi' ? sign.hindi : lang === 'te' ? sign.telugu : `${sign.hindi} / ${sign.telugu}`}
                    </p>
                  </div>
                  <HandVisualGuide signKey={sign.label} size={48} />
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {sign.description}
                </p>

                <div className="bg-slate-50 dark:bg-slate-950/60 rounded-xl p-2.5 border border-slate-100 dark:border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Finger Posture:
                  </span>
                  <p className="text-xs text-slate-700 dark:text-slate-300 font-mono">
                    {sign.fingerPattern}
                  </p>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  id={`speak-card-${sign.id}`}
                  onClick={() => speakText(lang === 'hi' ? sign.hindi : lang === 'te' ? sign.telugu : sign.label, lang)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                  title="Speak sign pronunciation"
                >
                  <Volume2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </button>

                <button
                  id={`practice-btn-${sign.id}`}
                  onClick={() => onSelectSignForPractice(sign)}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-transform active:scale-95 shadow-xs"
                >
                  <span>Practice in Camera</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredSigns.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <p className="text-sm text-slate-500">No ISL signs matching "{searchQuery}" in this scenario.</p>
        </div>
      )}

    </div>
  );
};
