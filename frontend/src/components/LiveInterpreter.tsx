/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Camera, 
  CameraOff, 
  RefreshCw, 
  Volume2, 
  Copy, 
  Trash2, 
  Plus, 
  Check, 
  Zap, 
  Info, 
  ShieldAlert, 
  SlidersHorizontal,
  Hand,
  Sparkles,
  ArrowRight,
  Maximize2,
  AlertTriangle,
  XCircle,
  Terminal,
  Activity,
  Cpu
} from 'lucide-react';
import { AccessibilitySettings, GestureResult, RecognitionStatus, ScenarioCategory, SentenceItem } from '../types';
import { gestureService } from '../services/gestureRecognition';
import { getUIText, speakText, stopSpeech, translateSentence, translateSign } from '../services/translations';
import { StorageService } from '../services/storage';
import { SCENARIO_LIST } from '../data/islDictionary';
import { HandVisualGuide } from './HandVisualGuide';
import { tfModelService } from '../services/tfModel';
import { EMERGENCY_CLASSES } from '../data/classNames';

interface LiveInterpreterProps {
  settings: AccessibilitySettings;
  updateSettings: (newSettings: Partial<AccessibilitySettings>) => void;
  onEmergencyTriggered?: (sign: string) => void;
}

export const LiveInterpreter: React.FC<LiveInterpreterProps> = ({
  settings,
  updateSettings,
  onEmergencyTriggered
}) => {
  const lang = settings.language;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selectedScenario, setSelectedScenario] = useState<ScenarioCategory>('all');
  const [showDebugPanel, setShowDebugPanel] = useState<boolean>(false);
  const [isModelLoaded, setIsModelLoaded] = useState<boolean>(tfModelService.isModelLoaded());

  // Emergency SOS confirmation state
  const [pendingEmergencySign, setPendingEmergencySign] = useState<string | null>(null);
  const emergencyConsecutiveFramesRef = useRef<number>(0);
  const emergencyCooldownRef = useRef<number>(0);

  // Real recognition state adhering to exact schema
  const [recognitionResult, setRecognitionResult] = useState<GestureResult>({
    handDetected: false,
    gesture: null,
    confidence: 0,
    status: 'waiting'
  });

  // Fast Signing & Stabilization State
  const [isFastSigning, setIsFastSigning] = useState<boolean>(false);
  const [currentSentence, setCurrentSentence] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  // Buffer and Cooldown Refs for Fast Signing
  const stableGestureRef = useRef<string | null>(null);
  const stableHoldCountRef = useRef<number>(0);
  const lastCommittedGestureRef = useRef<string | null>(null);
  const cooldownTimestampRef = useRef<number>(0);
  const animationFrameIdRef = useRef<number | null>(null);

  // Region of Interest (ROI) - Green Box Coordinates in normalized ratios (0.0 - 1.0)
  const roi = {
    x: 0.22,
    y: 0.15,
    width: 0.56,
    height: 0.65
  };

  // Start Webcam Stream
  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsCameraActive(true);
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access in browser permissions.'
          : 'Unable to access video camera. Please verify device camera is available.'
      );
      setIsCameraActive(false);
      setRecognitionResult({
        handDetected: false,
        gesture: null,
        confidence: 0,
        status: 'waiting'
      });
    }
  }, []);

  // Stop Camera
  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setRecognitionResult({
      handDetected: false,
      gesture: null,
      confidence: 0,
      status: 'waiting'
    });
  }, []);

  // Initialize camera and check model readiness
  useEffect(() => {
    startCamera();
    setIsModelLoaded(tfModelService.isModelLoaded());
    return () => {
      stopCamera();
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [startCamera, stopCamera]);

  // Main Real-time Frame Analysis Loop
  useEffect(() => {
    let isSubscribed = true;

    const processLoop = async () => {
      if (!isSubscribed) return;

      const video = videoRef.current;
      const isVideoReady = isCameraActive && video && !video.paused && !video.ended && video.readyState >= 2 && video.srcObject && video.videoWidth > 0;

      if (isVideoReady) {
        try {
          const result = await gestureService.recognize(video, roi, {
            scenario: selectedScenario,
            confidenceThreshold: settings.confidenceThreshold
          });

          if (isSubscribed) {
            setRecognitionResult(result);
            setIsModelLoaded(tfModelService.isModelLoaded());

            // -------------------------------------------------------------
            // REAL INFERENCE ONLY: When model is loaded and gesture is recognized
            // -------------------------------------------------------------
            if (result.status === 'recognized' && result.gesture && tfModelService.isModelLoaded()) {
              StorageService.recordGestureDetection(result.gesture);

              // -------------------------------------------------------------
              // EMERGENCY SOS GATING & CONFIRMATION:
              // Real Model Prediction -> Emergency Class -> Confidence >= 90% -> 8 Frames -> Dialog
              // -------------------------------------------------------------
              const isEmergencySign = EMERGENCY_CLASSES.includes(result.gesture);
              const now = Date.now();

              if (isEmergencySign && result.confidence >= 90 && result.handDetected && now > emergencyCooldownRef.current) {
                emergencyConsecutiveFramesRef.current += 1;

                if (emergencyConsecutiveFramesRef.current >= 8 && !pendingEmergencySign) {
                  setPendingEmergencySign(result.gesture);
                  emergencyConsecutiveFramesRef.current = 0;
                }
              } else {
                if (!isEmergencySign || result.confidence < 85) {
                  emergencyConsecutiveFramesRef.current = Math.max(0, emergencyConsecutiveFramesRef.current - 1);
                }
              }

              // Fast Signing Auto-commit
              if (isFastSigning) {
                const isCooldownActive = now - cooldownTimestampRef.current < (settings.fastSigningInterval || 500);

                if (!isCooldownActive) {
                  if (stableGestureRef.current === result.gesture) {
                    stableHoldCountRef.current += 1;

                    if (stableHoldCountRef.current >= 3) {
                      if (lastCommittedGestureRef.current !== result.gesture) {
                        setCurrentSentence(prev => {
                          const separator = prev.length > 0 ? ' ' : '';
                          return `${prev}${separator}${result.gesture}`;
                        });
                        lastCommittedGestureRef.current = result.gesture;
                        cooldownTimestampRef.current = now;
                      }
                      stableHoldCountRef.current = 0;
                    }
                  } else {
                    stableGestureRef.current = result.gesture;
                    stableHoldCountRef.current = 1;
                  }
                }
              }
            } else {
              if (!result.handDetected) {
                stableGestureRef.current = null;
                stableHoldCountRef.current = 0;
                lastCommittedGestureRef.current = null;
                emergencyConsecutiveFramesRef.current = 0;
              }
            }
          }
        } catch (e) {
          console.error('Frame processing exception:', e);
        }
      }

      // Draw overlay canvas
      if (canvasRef.current && videoRef.current) {
        drawOverlay(canvasRef.current, videoRef.current, recognitionResult);
      }

      animationFrameIdRef.current = requestAnimationFrame(processLoop);
    };

    animationFrameIdRef.current = requestAnimationFrame(processLoop);

    return () => {
      isSubscribed = false;
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [isCameraActive, selectedScenario, settings.confidenceThreshold, settings.fastSigningInterval, isFastSigning, pendingEmergencySign]);

  // Draw ROI bounding box and visual feedback overlay
  const drawOverlay = (
    canvas: HTMLCanvasElement,
    video: HTMLVideoElement,
    res: GestureResult
  ) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const rx = roi.x * canvas.width;
    const ry = roi.y * canvas.height;
    const rw = roi.width * canvas.width;
    const rh = roi.height * canvas.height;

    ctx.save();
    if (res.handDetected && res.status === 'recognized') {
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 4;
    } else if (res.handDetected) {
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
    } else {
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
    }

    // Draw Corner Brackets for Clean Target Look
    const cornerSize = 24;
    ctx.strokeRect(rx, ry, rw, rh);

    ctx.setLineDash([]);
    ctx.lineWidth = 5;
    // Top-Left
    ctx.beginPath();
    ctx.moveTo(rx, ry + cornerSize);
    ctx.lineTo(rx, ry);
    ctx.lineTo(rx + cornerSize, ry);
    ctx.stroke();
    // Top-Right
    ctx.beginPath();
    ctx.moveTo(rx + rw - cornerSize, ry);
    ctx.lineTo(rx + rw, ry);
    ctx.lineTo(rx + rw, ry + cornerSize);
    ctx.stroke();
    // Bottom-Left
    ctx.beginPath();
    ctx.moveTo(rx, ry + rh - cornerSize);
    ctx.lineTo(rx, ry + rh);
    ctx.lineTo(rx + cornerSize, ry + rh);
    ctx.stroke();
    // Bottom-Right
    ctx.beginPath();
    ctx.moveTo(rx + rw - cornerSize, ry + rh);
    ctx.lineTo(rx + rw, ry + rh);
    ctx.lineTo(rx + rw, ry + rh - cornerSize);
    ctx.stroke();

    // Landmark tracking points rendering
    if (res.landmarks && res.landmarks.length > 0) {
      ctx.fillStyle = '#34d399';
      for (const pt of res.landmarks) {
        const px = rx + pt[0] * rw;
        const py = ry + pt[1] * rh;
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  };

  // Actions for Emergency Confirmation
  const handleConfirmEmergency = () => {
    if (pendingEmergencySign && onEmergencyTriggered) {
      onEmergencyTriggered(pendingEmergencySign);
    }
    setPendingEmergencySign(null);
  };

  const handleDismissEmergency = () => {
    stopSpeech();
    setPendingEmergencySign(null);
    emergencyConsecutiveFramesRef.current = 0;
    emergencyCooldownRef.current = Date.now() + 10000;
  };

  // Actions for Sentence Builder
  const handleAddCurrentGesture = () => {
    if (recognitionResult.gesture && recognitionResult.gesture !== 'Unknown Gesture') {
      setCurrentSentence(prev => {
        const separator = prev.length > 0 ? ' ' : '';
        return `${prev}${separator}${recognitionResult.gesture}`;
      });
    }
  };

  const handleDeleteLast = () => {
    const words = currentSentence.trim().split(/\s+/);
    words.pop();
    setCurrentSentence(words.join(' '));
  };

  const handleClearSentence = () => {
    setCurrentSentence('');
  };

  const handleCopyText = async () => {
    if (!currentSentence) return;
    const textToCopy = lang === 'en' ? currentSentence : translateSentence(currentSentence, lang);
    await navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeakSentence = () => {
    if (!currentSentence) return;
    const textToSpeak = lang === 'en' ? currentSentence : translateSentence(currentSentence, lang);
    speakText(textToSpeak, lang, settings.speechRate, settings.speechPitch);
  };

  const handleSaveToHistory = () => {
    if (!currentSentence.trim()) return;
    const item: SentenceItem = {
      id: `sent_${Date.now()}`,
      text: currentSentence,
      hindiText: translateSentence(currentSentence, 'hi'),
      teluguText: translateSentence(currentSentence, 'te'),
      timestamp: Date.now(),
      category: selectedScenario,
      language: lang
    };
    StorageService.saveSentence(item);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  // Transparent Status Badge
  const getStatusBadge = () => {
    if (!recognitionResult.handDetected) {
      return {
        text: '🟡 Waiting for hand in detection area',
        color: 'bg-slate-900/85 text-amber-200 border-amber-500/40',
        dot: 'bg-amber-400'
      };
    }

    if (!isModelLoaded) {
      return {
        text: '🟡 Hand Detected — Awaiting Trained ISL Model',
        color: 'bg-amber-950/85 text-amber-200 border-amber-500/60',
        dot: 'bg-amber-400 animate-pulse'
      };
    }

    if (recognitionResult.status === 'detecting') {
      return {
        text: '🔵 Analyzing landmarks...',
        color: 'bg-blue-950/85 text-blue-200 border-blue-500/50',
        dot: 'bg-blue-400 animate-pulse'
      };
    }

    if (recognitionResult.status === 'unknown') {
      return {
        text: `🟠 Unknown Sign (<${settings.confidenceThreshold}%)`,
        color: 'bg-amber-950/85 text-amber-300 border-amber-500/50',
        dot: 'bg-amber-500'
      };
    }

    return {
      text: `🟢 ${recognitionResult.gesture} (${recognitionResult.confidence}%)`,
      color: 'bg-emerald-950/90 text-emerald-200 border-emerald-500 shadow-md',
      dot: 'bg-emerald-400 animate-pulse'
    };
  };

  const statusBadge = getStatusBadge();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-600 text-white shrink-0 shadow-xs">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-slate-900 dark:text-white text-base tracking-tight">
                Live ISL Interpreter
              </span>
              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                isModelLoaded
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
              }`}>
                {isModelLoaded ? '🟢 REAL AI MODEL' : '🟡 PROTOTYPE MODE'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isModelLoaded 
                ? 'Running neural network inference on 21 extracted hand landmarks.'
                : 'Computer Vision hand detector active. Predictions will unlock when the trained ISL neural network model is loaded.'}
            </p>
          </div>
        </div>

        {/* Action buttons on header */}
        <div className="flex items-center gap-2">
          <button
            id="toggle-debug-panel-btn"
            onClick={() => setShowDebugPanel(!showDebugPanel)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
              showDebugPanel
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-slate-800'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>{showDebugPanel ? 'Hide Diagnostics' : 'AI Debug Panel'}</span>
          </button>
        </div>
      </div>

      {/* Quick Scenario Selector Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
        {SCENARIO_LIST.map(sc => (
          <button
            key={sc.id}
            id={`scenario-chip-${sc.id}`}
            onClick={() => setSelectedScenario(sc.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedScenario === sc.id
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {lang === 'hi' ? sc.hindi : lang === 'te' ? sc.telugu : sc.label}
          </button>
        ))}
      </div>

      {/* Emergency Confirmation Banner */}
      {pendingEmergencySign && (
        <div className="p-4 bg-red-600 border-2 border-red-700 text-white rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="font-black text-sm uppercase tracking-wider">
                Emergency Gesture Detected: "{pendingEmergencySign}"
              </div>
              <p className="text-xs text-red-100 mt-0.5">
                Held stable with high confidence. Would you like to activate Emergency SOS Mode?
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              id="confirm-emergency-sos-btn"
              onClick={handleConfirmEmergency}
              className="px-4 py-2 bg-white text-red-700 hover:bg-red-50 rounded-xl font-black text-xs shadow-md transition-transform active:scale-95"
            >
              CONFIRM SOS
            </button>
            <button
              id="dismiss-emergency-sos-btn"
              onClick={handleDismissEmergency}
              className="px-3 py-2 bg-red-700 hover:bg-red-800 text-white rounded-xl font-bold text-xs transition-colors"
            >
              CANCEL
            </button>
          </div>
        </div>
      )}

      {/* Main Grid: Live Camera Stream (Left) + Real-time Recognition & Sentence Builder (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Col (7 cols): Camera Viewport */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-black border-4 border-slate-200 dark:border-slate-800 shadow-xl aspect-[4/3] flex items-center justify-center">
            
            {/* Live Video Element */}
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full h-full object-cover transition-transform duration-200 ${
                settings.cameraFlipped ? 'scale-x-[-1]' : ''
              } ${!isCameraActive ? 'hidden' : ''}`}
            />

            {/* Overlay Canvas */}
            <canvas
              ref={canvasRef}
              className={`absolute inset-0 w-full h-full pointer-events-none ${
                settings.cameraFlipped ? 'scale-x-[-1]' : ''
              } ${!isCameraActive ? 'hidden' : ''}`}
            />

            {/* Top Floating Bar on Camera */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none z-10">
              <div className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-2 backdrop-blur-md ${statusBadge.color}`}>
                <span className={`w-2 h-2 rounded-full ${statusBadge.dot}`}></span>
                <span>{statusBadge.text}</span>
              </div>

              <div className="flex items-center gap-2 pointer-events-auto">
                <button
                  id="camera-flip-toggle-btn"
                  onClick={() => updateSettings({ cameraFlipped: !settings.cameraFlipped })}
                  className="p-2 rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/10 transition-colors"
                  title="Flip Camera"
                  aria-label="Flip Camera"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  id="camera-power-toggle-btn"
                  onClick={() => isCameraActive ? stopCamera() : startCamera()}
                  className={`p-2 rounded-lg backdrop-blur-md border transition-colors ${
                    isCameraActive 
                      ? 'bg-red-600/80 hover:bg-red-700 text-white border-red-500' 
                      : 'bg-blue-600/80 hover:bg-blue-700 text-white border-blue-500'
                  }`}
                  title={isCameraActive ? 'Turn Off Camera' : 'Turn On Camera'}
                  aria-label="Toggle Camera Power"
                >
                  {isCameraActive ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Center Camera Overlay Guidelines */}
            {isCameraActive && !recognitionResult.handDetected && (
              <div className="absolute bottom-6 inset-x-6 text-center pointer-events-none z-10">
                <div className="inline-flex items-center gap-2 bg-black/80 backdrop-blur-md text-amber-300 px-4 py-2 rounded-xl text-xs font-semibold border border-amber-500/40 shadow-xl">
                  <Hand className="w-4 h-4 animate-bounce" />
                  <span>Place your hand inside the green detection box to begin tracking.</span>
                </div>
              </div>
            )}

            {/* Unconnected Model Notice overlay when hand is visible */}
            {isCameraActive && recognitionResult.handDetected && !isModelLoaded && (
              <div className="absolute bottom-4 left-4 right-4 bg-slate-900/90 backdrop-blur-md border border-amber-500/40 p-3.5 rounded-2xl flex items-center justify-between shadow-2xl z-10">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center border border-amber-500/40 text-amber-400 shrink-0">
                    <Hand className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                      LANDMARKS EXTRACTED (21 POINTS)
                    </div>
                    <div className="text-xs font-bold text-white">
                      Real trained model required for live prediction.
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700 font-mono">
                    Model: Pending Weights
                  </span>
                </div>
              </div>
            )}

            {/* Bottom Recognized HUD Overlay (when gesture recognized with real model) */}
            {isCameraActive && isModelLoaded && recognitionResult.handDetected && recognitionResult.gesture && (
              <div className="absolute bottom-4 left-4 right-4 bg-black/85 backdrop-blur-xl border border-white/20 p-3.5 rounded-2xl flex items-center justify-between shadow-2xl z-10 animate-in fade-in slide-in-from-bottom-2 duration-200">
                <div className="flex items-center space-x-3.5">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30 text-emerald-400 shrink-0">
                    <Hand className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      LIVE MODEL PREDICTION
                    </div>
                    <div className="text-xl font-black text-white tracking-tight">
                      {recognitionResult.gesture}
                    </div>
                    {lang !== 'en' && (
                      <div className="text-xs font-semibold text-emerald-400">
                        {translateSign(recognitionResult.gesture, lang)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-14 h-14 rounded-xl bg-emerald-500/20 flex flex-col items-center justify-center border border-emerald-500/30 text-emerald-400">
                    <span className="text-xs font-black">{recognitionResult.confidence}%</span>
                    <span className="text-[9px] uppercase tracking-wider opacity-75">CONF</span>
                  </div>
                </div>
              </div>
            )}

            {/* Camera Error Message */}
            {cameraError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-900 text-white">
                <CameraOff className="w-12 h-12 text-red-500 mb-3" />
                <h3 className="font-bold text-base mb-1">Camera Unavailable</h3>
                <p className="text-xs text-slate-400 max-w-sm mb-4">{cameraError}</p>
                <button
                  id="retry-camera-btn"
                  onClick={startCamera}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-xs font-semibold"
                >
                  Retry Camera Connection
                </button>
              </div>
            )}

            {/* Camera Turned Off Screen */}
            {!isCameraActive && !cameraError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-900 text-white">
                <Camera className="w-12 h-12 text-slate-600 mb-3" />
                <h3 className="font-bold text-base mb-1">Camera is Standby</h3>
                <p className="text-xs text-slate-400 max-w-sm mb-4">
                  Turn on your camera to start live Indian Sign Language recognition.
                </p>
                <button
                  id="turn-on-camera-btn"
                  onClick={startCamera}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-xs font-semibold"
                >
                  Start Camera
                </button>
              </div>
            )}

          </div>

          {/* Bottom Fast Signing Mode Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${isFastSigning ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    {getUIText('fast_signing', lang)}
                  </span>
                  {isFastSigning && (
                    <span className="bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-800 uppercase">
                      Auto-Stabilizer ON
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Automatically appends stabilized model predictions to sentence buffer.
                </p>
              </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                id="fast-signing-toggle-switch"
                type="checkbox"
                checked={isFastSigning}
                onChange={(e) => setIsFastSigning(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>

        {/* Right Col (5 cols): Active Sign Display & Sentence Builder */}
        <div className="lg:col-span-5 space-y-6 flex flex-col">
          
          {/* Active Gesture Recognition Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Model Prediction Slot
              </span>
              <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                <span>Model Status:</span>
                <span className={`font-bold ${isModelLoaded ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  {isModelLoaded ? 'CONNECTED' : 'PROTOTYPE'}
                </span>
              </div>
            </div>

            {/* Gesture Output Panel */}
            <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div className="space-y-1">
                {recognitionResult.handDetected ? (
                  isModelLoaded && recognitionResult.gesture ? (
                    <>
                      <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                        {recognitionResult.gesture}
                      </h2>
                      {lang !== 'en' && (
                        <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                          {translateSign(recognitionResult.gesture, lang)}
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="py-1">
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Hand Detected (21 Landmarks)
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">
                        Real trained model required for live prediction.
                      </p>
                    </div>
                  )
                ) : (
                  <div className="py-2">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 italic">
                      Waiting for hand...
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      No prediction generated when hand is outside detection area.
                    </p>
                  </div>
                )}
              </div>

              {/* Hand Vector Guide Icon */}
              {recognitionResult.gesture ? (
                <HandVisualGuide signKey={recognitionResult.gesture} size={54} />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                  <Hand className="w-6 h-6" />
                </div>
              )}
            </div>

            {/* Confidence Progress Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                <span>Model Confidence</span>
                <span>{recognitionResult.confidence}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${
                    recognitionResult.confidence >= settings.confidenceThreshold 
                      ? 'bg-blue-600' 
                      : recognitionResult.confidence > 0 
                      ? 'bg-amber-500' 
                      : 'bg-transparent'
                  }`}
                  style={{ width: `${recognitionResult.confidence}%` }}
                />
              </div>
            </div>

            {/* Manual Add Gesture Button */}
            <button
              id="add-current-gesture-btn"
              onClick={handleAddCurrentGesture}
              disabled={!recognitionResult.handDetected || !recognitionResult.gesture || !isModelLoaded}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              <span>{getUIText('add_gesture', lang)}</span>
            </button>
          </div>

          {/* Sentence Builder Box */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {getUIText('sentence_builder', lang)}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {currentSentence.split(/\s+/).filter(Boolean).length} tokens
                </span>
              </div>

              {/* Constructed Text Box */}
              <div className="min-h-[90px] bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
                <div className="text-base font-bold text-slate-900 dark:text-white leading-relaxed flex flex-wrap items-center gap-1.5">
                  {currentSentence ? (
                    currentSentence.split(' ').map((word, idx) => (
                      <React.Fragment key={idx}>
                        <span className="bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800/80">
                          {word}
                        </span>
                        {idx < currentSentence.split(' ').length - 1 && (
                          <span className="text-slate-300 dark:text-slate-600 font-mono">•</span>
                        )}
                      </React.Fragment>
                    ))
                  ) : (
                    <span className="text-slate-400 dark:text-slate-600 font-normal italic text-sm">
                      Constructed sentences will appear here as signs are predicted...
                    </span>
                  )}
                </div>

                {/* Multilingual Translation Sub-line */}
                {currentSentence && lang !== 'en' && (
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-2 border-t border-slate-200 dark:border-slate-800 pt-1.5">
                    {translateSentence(currentSentence, lang)}
                  </p>
                )}
              </div>
            </div>

            {/* Sentence Action Controls */}
            <div className="space-y-2 pt-2">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                
                {/* Speak TTS */}
                <button
                  id="sentence-speak-btn"
                  onClick={handleSpeakSentence}
                  disabled={!currentSentence}
                  className="p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  title="Speak constructed text aloud"
                >
                  <Volume2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>{getUIText('speak_sentence', lang)}</span>
                </button>

                {/* Copy Text */}
                <button
                  id="sentence-copy-btn"
                  onClick={handleCopyText}
                  disabled={!currentSentence}
                  className="p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  title="Copy text to clipboard"
                >
                  {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied' : getUIText('copy_text', lang)}</span>
                </button>

                {/* Delete Last */}
                <button
                  id="sentence-delete-last-btn"
                  onClick={handleDeleteLast}
                  disabled={!currentSentence}
                  className="p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  title="Remove last word"
                >
                  <Trash2 className="w-4 h-4 text-amber-500" />
                  <span>{getUIText('delete_last', lang)}</span>
                </button>

                {/* Clear All */}
                <button
                  id="sentence-clear-all-btn"
                  onClick={handleClearSentence}
                  disabled={!currentSentence}
                  className="p-2.5 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/60 disabled:opacity-40 text-red-700 dark:text-red-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  title="Clear entire text"
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                  <span>{getUIText('clear_all', lang)}</span>
                </button>
              </div>

              {/* Save to History Button */}
              <button
                id="sentence-save-history-btn"
                onClick={handleSaveToHistory}
                disabled={!currentSentence}
                className="w-full py-2.5 px-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-xs"
              >
                {savedSuccess ? <Check className="w-4 h-4 text-green-300" /> : <Sparkles className="w-4 h-4" />}
                <span>{savedSuccess ? 'Saved to Conversation History!' : getUIText('save_to_history', lang)}</span>
              </button>
            </div>

          </div>

        </div>

      </div>

      {/* AI Diagnostic Debug Panel (Live Telemetry) */}
      {showDebugPanel && (
        <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 border border-slate-800 font-mono text-xs space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <Activity className="w-4 h-4" />
              <span>SIGNBRIDGE AI ARCHITECTURAL DIAGNOSTIC CONSOLE</span>
            </div>
            <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">
              Pipeline Status
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-500 block text-[10px] uppercase">Hand Detected</span>
              <span className={`text-sm font-bold ${recognitionResult.handDetected ? 'text-emerald-400' : 'text-slate-500'}`}>
                {recognitionResult.handDetected ? 'YES' : 'NO'}
              </span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-500 block text-[10px] uppercase">Landmarks</span>
              <span className="text-sm font-bold text-blue-400">
                {recognitionResult.landmarks ? `${recognitionResult.landmarks.length} Keypoints` : '0 Keypoints'}
              </span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-500 block text-[10px] uppercase">Model Loaded</span>
              <span className={`text-sm font-bold ${isModelLoaded ? 'text-emerald-400' : 'text-amber-400'}`}>
                {isModelLoaded ? 'YES (Ready)' : 'NO (Prototype Mode)'}
              </span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-500 block text-[10px] uppercase">Prediction / Conf</span>
              <span className="text-sm font-bold text-emerald-400">
                {recognitionResult.gesture || 'NONE'} ({recognitionResult.confidence}%)
              </span>
            </div>
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-400 flex flex-col sm:flex-row justify-between gap-2">
            <div>
              <span>Model Slot Path: <code className="text-blue-300">{tfModelService.getModelPath()}</code></span>
            </div>
            <div>
              <span>Emergency State: <strong className={pendingEmergencySign ? 'text-red-400' : 'text-slate-300'}>{pendingEmergencySign ? 'ARMED (Confirmation Pending)' : 'INACTIVE'}</strong></span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
