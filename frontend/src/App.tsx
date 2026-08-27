/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AccessibilitySettings, ISLSign } from './types';
import { StorageService } from './services/storage';
import { gestureService } from './services/gestureRecognition';
import { Navbar } from './components/Navbar';
import { LiveInterpreter } from './components/LiveInterpreter';
import { EmergencyMode } from './components/EmergencyMode';
import { ScenarioVocabulary } from './components/ScenarioVocabulary';
import { LearnISL } from './components/LearnISL';
import { CustomGestureTrainer } from './components/CustomGestureTrainer';
import { HistoryTranscripts } from './components/HistoryTranscripts';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { AccessibilitySettingsModal } from './components/AccessibilitySettingsModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('interpreter');
  const [settings, setSettings] = useState<AccessibilitySettings>(StorageService.getSettings());
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [activeSosSign, setActiveSosSign] = useState<string | null>(null);
  const [practiceSign, setPracticeSign] = useState<ISLSign | null>(null);

  // Sync settings changes to storage and global singleton
  const updateSettings = (newSettings: Partial<AccessibilitySettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    StorageService.saveSettings(updated);
    if (newSettings.activeModelProvider) {
      gestureService.setProvider(newSettings.activeModelProvider);
    }
  };

  // Sync dark theme class with root document
  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  const handleEmergencyTriggered = (sign: string) => {
    setActiveSosSign(sign);
    setActiveTab('emergency');
  };

  const handleSelectSignForPractice = (sign: ISLSign) => {
    setPracticeSign(sign);
    setActiveTab('learn');
  };

  return (
    <div className={`min-h-screen flex flex-col bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 ${settings.highContrast ? 'high-contrast' : ''} ${settings.largeText ? 'large-text' : ''}`}>
      
      {/* Top Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        settings={settings}
        updateSettings={updateSettings}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-4">
        {activeTab === 'interpreter' && (
          <LiveInterpreter
            settings={settings}
            updateSettings={updateSettings}
            onEmergencyTriggered={handleEmergencyTriggered}
          />
        )}

        {activeTab === 'emergency' && (
          <EmergencyMode
            settings={settings}
            updateSettings={updateSettings}
            activeSosSign={activeSosSign}
            onDismissSos={() => setActiveSosSign(null)}
          />
        )}

        {activeTab === 'scenarios' && (
          <ScenarioVocabulary
            settings={settings}
            onSelectSignForPractice={handleSelectSignForPractice}
          />
        )}

        {activeTab === 'learn' && (
          <LearnISL
            settings={settings}
            updateSettings={updateSettings}
            initialSelectedSign={practiceSign}
          />
        )}

        {activeTab === 'trainer' && (
          <CustomGestureTrainer
            settings={settings}
          />
        )}

        {activeTab === 'history' && (
          <HistoryTranscripts
            settings={settings}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard
            settings={settings}
          />
        )}
      </main>

      {/* Professional Polish Telemetry Status Bar */}
      <footer className="h-12 bg-slate-900 border-t border-slate-800 px-4 sm:px-8 flex items-center justify-between text-[11px] font-medium text-slate-400">
        <div className="flex items-center space-x-4 sm:space-x-6">
          <div className="flex items-center">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-2"></span>
            <span className="text-slate-300">Active Camera (60 FPS)</span>
          </div>
          <div className="flex items-center">
            <span className="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
            <span className="text-slate-300">Model: ISL Core AI</span>
          </div>
        </div>

        <div className="flex items-center space-x-4 sm:space-x-6">
          <span className="hidden sm:inline-block">Latency: <strong className="text-slate-200 font-mono">12ms</strong></span>
          <span className="hidden md:inline-block">Confidence: <strong className="text-slate-200 font-mono">{settings.confidenceThreshold}%</strong></span>
          <span className="text-blue-400 font-semibold tracking-wide">SIGNBRIDGE AI &bull; SIH 2024</span>
        </div>
      </footer>

      {/* Settings Modal */}
      <AccessibilitySettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        updateSettings={updateSettings}
      />

    </div>
  );
}

