import { AccessibilitySettings, AnalyticsSummary, EmergencyContact, SentenceItem, TrainingSample } from '../types';

const STORAGE_KEYS = {
  SETTINGS: 'signbridge_settings',
  HISTORY: 'signbridge_history',
  CONTACTS: 'signbridge_emergency_contacts',
  TRAINING_SAMPLES: 'signbridge_custom_samples',
  ANALYTICS: 'signbridge_analytics'
};

const DEFAULT_SETTINGS: AccessibilitySettings = {
  darkMode: false,
  highContrast: false,
  largeText: false,
  speechRate: 1.0,
  speechPitch: 1.0,
  cameraFlipped: true,
  language: 'en',
  confidenceThreshold: 45,
  activeModelProvider: 'demo',
  fastSigningInterval: 500
};

const DEFAULT_CONTACTS: EmergencyContact[] = [
  { id: '1', name: 'National Emergency Helpline (112)', phone: '112', relationship: 'Emergency Services', notifyOnSOS: true },
  { id: '2', name: 'Family Contact / Caregiver', phone: '+91 98765 43210', relationship: 'Guardian', notifyOnSOS: true },
  { id: '3', name: 'City Police Control Room', phone: '100', relationship: 'Police', notifyOnSOS: true }
];

const DEFAULT_ANALYTICS: AnalyticsSummary = {
  totalGesturesRecognized: 0,
  practiceSessionsCompleted: 0,
  sentencesBuilt: 0,
  activeStreakDays: 0,
  gestureFrequency: {},
  lastActiveTimestamp: 0
};

export const StorageService = {
  getSettings(): AccessibilitySettings {
    try {
      const val = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return val ? { ...DEFAULT_SETTINGS, ...JSON.parse(val) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: AccessibilitySettings): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
  },

  getHistory(): SentenceItem[] {
    try {
      const val = localStorage.getItem(STORAGE_KEYS.HISTORY);
      return val ? JSON.parse(val) : [];
    } catch {
      return [];
    }
  },

  saveSentence(item: SentenceItem): SentenceItem[] {
    const list = this.getHistory();
    const updated = [item, ...list.slice(0, 49)];
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save history:', e);
    }
    this.incrementAnalytics('sentencesBuilt');
    return updated;
  },

  deleteHistoryItem(id: string): SentenceItem[] {
    const list = this.getHistory().filter(item => item.id !== id);
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(list));
    } catch (e) {
      console.error('Failed to delete history item:', e);
    }
    return list;
  },

  clearHistory(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.HISTORY);
    } catch (e) {
      console.error('Failed to clear history:', e);
    }
  },

  getContacts(): EmergencyContact[] {
    try {
      const val = localStorage.getItem(STORAGE_KEYS.CONTACTS);
      return val ? JSON.parse(val) : DEFAULT_CONTACTS;
    } catch {
      return DEFAULT_CONTACTS;
    }
  },

  saveContacts(contacts: EmergencyContact[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
    } catch (e) {
      console.error('Failed to save contacts:', e);
    }
  },

  getCustomSamples(): TrainingSample[] {
    try {
      const val = localStorage.getItem(STORAGE_KEYS.TRAINING_SAMPLES);
      return val ? JSON.parse(val) : [];
    } catch {
      return [];
    }
  },

  saveCustomSample(sample: TrainingSample): TrainingSample[] {
    const samples = this.getCustomSamples();
    const updated = [sample, ...samples];
    try {
      localStorage.setItem(STORAGE_KEYS.TRAINING_SAMPLES, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save sample:', e);
    }
    return updated;
  },

  deleteCustomSample(id: string): TrainingSample[] {
    const samples = this.getCustomSamples().filter(s => s.id !== id);
    try {
      localStorage.setItem(STORAGE_KEYS.TRAINING_SAMPLES, JSON.stringify(samples));
    } catch (e) {
      console.error('Failed to delete sample:', e);
    }
    return samples;
  },

  getAnalytics(): AnalyticsSummary {
    try {
      const val = localStorage.getItem(STORAGE_KEYS.ANALYTICS);
      return val ? { ...DEFAULT_ANALYTICS, ...JSON.parse(val) } : DEFAULT_ANALYTICS;
    } catch {
      return DEFAULT_ANALYTICS;
    }
  },

  recordGestureDetection(gestureName: string): void {
    const analytics = this.getAnalytics();
    analytics.totalGesturesRecognized += 1;
    analytics.lastActiveTimestamp = Date.now();
    if (!analytics.gestureFrequency[gestureName]) {
      analytics.gestureFrequency[gestureName] = 0;
    }
    analytics.gestureFrequency[gestureName] += 1;
    try {
      localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(analytics));
    } catch (e) {
      console.error('Failed to save analytics:', e);
    }
  },

  incrementAnalytics(key: 'practiceSessionsCompleted' | 'sentencesBuilt'): void {
    const analytics = this.getAnalytics();
    analytics[key] += 1;
    analytics.lastActiveTimestamp = Date.now();
    try {
      localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(analytics));
    } catch (e) {
      console.error('Failed to update analytics:', e);
    }
  }
};
