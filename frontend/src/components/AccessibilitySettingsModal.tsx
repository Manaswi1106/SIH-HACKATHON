import React from 'react';
import { 
  X, 
  Moon, 
  Sun, 
  Eye, 
  Type, 
  Volume2, 
  RefreshCw, 
  Cpu, 
  Languages, 
  Sliders,
  Check
} from 'lucide-react';
import { AccessibilitySettings, LanguageCode } from '../types';
import { gestureService } from '../services/gestureRecognition';

interface AccessibilitySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AccessibilitySettings;
  updateSettings: (newSettings: Partial<AccessibilitySettings>) => void;
}

export const AccessibilitySettingsModal: React.FC<AccessibilitySettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  updateSettings
}) => {
  if (!isOpen) return null;

  const handleProviderChange = (provider: 'demo' | 'mediapipe_tfjs') => {
    updateSettings({ activeModelProvider: provider });
    gestureService.setProvider(provider);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Accessibility & AI Settings
              </h2>
              <p className="text-xs text-slate-500">Customize display, voice output, and gesture parameters</p>
            </div>
          </div>

          <button
            id="close-settings-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            aria-label="Close Settings Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-800 dark:text-slate-200">
          
          {/* Visual Display Toggles */}
          <div className="space-y-3">
            <h3 className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
              Visual Accessibility
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              
              {/* Dark Mode */}
              <button
                id="toggle-dark-mode-btn"
                onClick={() => updateSettings({ darkMode: !settings.darkMode })}
                className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                  settings.darkMode
                    ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-bold'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Moon className="w-4 h-4 text-blue-600" />
                  <span>Dark Theme</span>
                </div>
                {settings.darkMode && <Check className="w-4 h-4 text-blue-600" />}
              </button>

              {/* High Contrast Mode */}
              <button
                id="toggle-high-contrast-btn"
                onClick={() => updateSettings({ highContrast: !settings.highContrast })}
                className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                  settings.highContrast
                    ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-bold'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-blue-600" />
                  <span>High Contrast</span>
                </div>
                {settings.highContrast && <Check className="w-4 h-4 text-blue-600" />}
              </button>

              {/* Large Text */}
              <button
                id="toggle-large-text-btn"
                onClick={() => updateSettings({ largeText: !settings.largeText })}
                className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                  settings.largeText
                    ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-bold'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Type className="w-4 h-4 text-blue-600" />
                  <span>Large Text Mode</span>
                </div>
                {settings.largeText && <Check className="w-4 h-4 text-blue-600" />}
              </button>

              {/* Camera Flip */}
              <button
                id="toggle-camera-flip-btn"
                onClick={() => updateSettings({ cameraFlipped: !settings.cameraFlipped })}
                className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                  settings.cameraFlipped
                    ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-bold'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-blue-600" />
                  <span>Mirror Camera</span>
                </div>
                {settings.cameraFlipped && <Check className="w-4 h-4 text-blue-600" />}
              </button>
            </div>
          </div>

          {/* Voice & TTS Speed Pitch */}
          <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
              Text-to-Speech Parameters
            </h3>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span>Speech Rate (Speed):</span>
                  <span>{settings.speechRate.toFixed(1)}x</span>
                </div>
                <input
                  id="speech-rate-slider"
                  type="range"
                  min="0.5"
                  max="1.8"
                  step="0.1"
                  value={settings.speechRate}
                  onChange={(e) => updateSettings({ speechRate: parseFloat(e.target.value) })}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span>Speech Pitch:</span>
                  <span>{settings.speechPitch.toFixed(1)}</span>
                </div>
                <input
                  id="speech-pitch-slider"
                  type="range"
                  min="0.6"
                  max="1.5"
                  step="0.1"
                  value={settings.speechPitch}
                  onChange={(e) => updateSettings({ speechPitch: parseFloat(e.target.value) })}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>
          </div>

          {/* AI Recognition Sensitivity & Provider */}
          <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
              AI Engine & Detection Controls
            </h3>

            <div>
              <div className="flex justify-between font-bold mb-1">
                <span>Confidence Acceptance Threshold:</span>
                <span>{settings.confidenceThreshold}%</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-2">
                Gestures recognized with confidence below this threshold will be flagged as "Unknown Gesture". Lower values increase detection speed.
              </p>
              <input
                id="confidence-threshold-slider"
                type="range"
                min="30"
                max="90"
                step="2"
                value={settings.confidenceThreshold}
                onChange={(e) => updateSettings({ confidenceThreshold: parseInt(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between font-bold mb-1">
                <span>Fast Signing Recognition Speed:</span>
                <span>{settings.fastSigningInterval || 500}ms</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-2">
                Time required between consecutive signs during fast continuous signing.
              </p>
              <input
                id="fast-signing-interval-slider"
                type="range"
                min="300"
                max="1200"
                step="50"
                value={settings.fastSigningInterval || 500}
                onChange={(e) => updateSettings({ fastSigningInterval: parseInt(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <label className="font-bold block mb-1.5">
                Active Recognition Provider Architecture:
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="provider-select-demo-btn"
                  onClick={() => handleProviderChange('demo')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    settings.activeModelProvider === 'demo'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/60 font-bold text-blue-950 dark:text-blue-200'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="font-bold">Demo Computer Vision</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Real ROI skin gating & feature heuristics</div>
                </button>

                <button
                  id="provider-select-mediapipe-btn"
                  onClick={() => handleProviderChange('mediapipe_tfjs')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    settings.activeModelProvider === 'mediapipe_tfjs'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/60 font-bold text-blue-950 dark:text-blue-200'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="font-bold">MediaPipe + TF.js Slot</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">21-landmark coordinate inference pipeline</div>
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex justify-end">
          <button
            id="save-close-settings-btn"
            onClick={onClose}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs shadow-xs"
          >
            Apply & Close
          </button>
        </div>

      </div>
    </div>
  );
};
