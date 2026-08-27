export type RecognitionStatus = 'waiting' | 'detecting' | 'recognized' | 'unknown';

export type LanguageCode = 'en' | 'hi' | 'te';

export interface GestureResult {
  handDetected: boolean;
  gesture: string | null;
  confidence: number;
  status: RecognitionStatus;
  handInRoi?: boolean;
  landmarks?: number[][] | null;
  boundingBox?: { x: number; y: number; width: number; height: number };
  rawScores?: Record<string, number>;
}

export type ScenarioCategory = 'all' | 'emergency' | 'healthcare' | 'education' | 'daily' | 'travel';

export interface ISLSign {
  id: string;
  label: string;
  category: ScenarioCategory;
  hindi: string;
  telugu: string;
  description: string;
  tips: string;
  fingerPattern: string;
  motionPattern?: string;
  svgIconKey?: string;
  severity?: 'normal' | 'urgent' | 'critical';
}

export interface SentenceItem {
  id: string;
  text: string;
  hindiText?: string;
  teluguText?: string;
  timestamp: number;
  category?: ScenarioCategory;
  language: LanguageCode;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  notifyOnSOS: boolean;
}

export interface TrainingSample {
  id: string;
  gestureName: string;
  category: string;
  timestamp: number;
  features: number[];
  previewThumbnail?: string;
}

export interface AccessibilitySettings {
  darkMode: boolean;
  highContrast: boolean;
  largeText: boolean;
  speechRate: number;
  speechPitch: number;
  cameraFlipped: boolean;
  language: LanguageCode;
  confidenceThreshold: number;
  activeModelProvider: 'demo' | 'mediapipe_tfjs';
  fastSigningInterval: number; // in ms
}

export interface AnalyticsSummary {
  totalGesturesRecognized: number;
  practiceSessionsCompleted: number;
  sentencesBuilt: number;
  activeStreakDays: number;
  gestureFrequency: Record<string, number>;
  lastActiveTimestamp: number;
}
