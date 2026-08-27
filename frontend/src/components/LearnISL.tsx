/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  BookOpen, 
  Check, 
  RefreshCw, 
  Volume2, 
  Flame, 
  Trophy, 
  Sparkles, 
  ArrowRight, 
  Hand,
  Layers,
  HelpCircle,
  Activity,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AccessibilitySettings, GestureResult, ISLSign } from '../types';
import { gestureService } from '../services/gestureRecognition';
import { ISL_SIGNS } from '../data/islDictionary';
import { getUIText, speakText } from '../services/translations';
import { StorageService } from '../services/storage';
import { HandVisualGuide } from './HandVisualGuide';
import { tfModelService } from '../services/tfModel';

interface LearnISLProps {
  settings: AccessibilitySettings;
}

export const LearnISL: React.FC<LearnISLProps> = ({ settings }) => {
  const lang = settings.language;
  const [selectedSign, setSelectedSign] = useState<ISLSign>(ISL_SIGNS[0]);
  const [filterType, setFilterType] = useState<'all' | 'alphabet' | 'numbers' | 'phrases'>('alphabet');
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isModelLoaded, setIsModelLoaded] = useState<boolean>(tfModelService.isModelLoaded());
  
  const [practiceResult, setPracticeResult] = useState<GestureResult>({
    handDetected: false,
    gesture: null,
    confidence: 0,
    status: 'waiting'
  });

  const [practiceScore, setPracticeScore] = useState<number>(0);
  const [holdProgress, setHoldProgress] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [streakCount, setStreakCount] = useState<number>(0);

  const holdSuccessFramesRef = useRef<number>(0);
  const animationFrameIdRef = useRef<number | null>(null);

  // Region of interest normalized bounds
  const roi = {
    x: 0.22,
    y: 0.15,
    width: 0.56,
    height: 0.65
  };

  const startCamera = useCallback(async () => {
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
    } catch (err) {
      console.error('Camera failed to start in LearnISL:', err);
      setIsCameraActive(false);
      setPracticeResult({
        handDetected: false,
        gesture: null,
        confidence: 0,
        status: 'waiting'
      });
      setPracticeScore(0);
      setHoldProgress(0);
      holdSuccessFramesRef.current = 0;
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setPracticeResult({
      handDetected: false,
      gesture: null,
      confidence: 0,
      status: 'waiting'
    });
    setPracticeScore(0);
    setHoldProgress(0);
    holdSuccessFramesRef.current = 0;
  }, []);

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

  // Target hold threshold frames required for confirmation (6 frames)
  const REQUIRED_HOLD_FRAMES = 6;

  // Practice Recognition Loop targeted at selectedSign
  useEffect(() => {
    let isSubscribed = true;

    const loop = async () => {
      if (!isSubscribed) return;

      const video = videoRef.current;
      const isVideoReady = isCameraActive && video && !video.paused && !video.ended && video.readyState >= 2 && video.srcObject && video.videoWidth > 0;

      if (isVideoReady) {
        const res = await gestureService.recognize(video, roi, {
          targetSign: selectedSign.label,
          confidenceThreshold: settings.confidenceThreshold
        });

        if (isSubscribed) {
          setPracticeResult(res);
          setIsModelLoaded(tfModelService.isModelLoaded());

          // STRICT VALIDATION: Real hand in ROI + Real Model Loaded + matching target sign + confidence >= threshold
          if (
            tfModelService.isModelLoaded() &&
            res.handDetected && 
            res.gesture === selectedSign.label && 
            res.confidence >= settings.confidenceThreshold
          ) {
            holdSuccessFramesRef.current += 1;
            const currentHold = Math.min(100, Math.round((holdSuccessFramesRef.current / REQUIRED_HOLD_FRAMES) * 100));
            setHoldProgress(currentHold);
            setPracticeScore(Math.min(100, Math.round(res.confidence)));

            if (holdSuccessFramesRef.current >= REQUIRED_HOLD_FRAMES && !isCompleted) {
              setIsCompleted(true);
              setStreakCount(prev => prev + 1);
              StorageService.incrementAnalytics('practiceSessionsCompleted');
              
              confetti({
                particleCount: 80,
                spread: 70,
                origin: { y: 0.6 }
              });
            }
          } else {
            holdSuccessFramesRef.current = 0;
            setHoldProgress(0);
            if (!res.handDetected) {
              setPracticeScore(0);
            } else if (tfModelService.isModelLoaded() && res.confidence < settings.confidenceThreshold) {
              setPracticeScore(Math.round(res.confidence));
            } else {
              setPracticeScore(0);
            }
          }
        }
      }

      // Draw canvas target overlay
      if (canvasRef.current && videoRef.current) {
        drawCanvas(canvasRef.current, videoRef.current, practiceResult);
      }

      animationFrameIdRef.current = requestAnimationFrame(loop);
    };

    animationFrameIdRef.current = requestAnimationFrame(loop);

    return () => {
      isSubscribed = false;
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [isCameraActive, selectedSign, settings.confidenceThreshold, isCompleted]);

  const drawCanvas = (canvas: HTMLCanvasElement, video: HTMLVideoElement, res: GestureResult) => {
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
    ctx.strokeStyle = isCompleted ? '#10b981' : res.handDetected ? (res.gesture === selectedSign.label ? '#10b981' : '#3b82f6') : '#22c55e';
    ctx.lineWidth = 3;
    ctx.strokeRect(rx, ry, rw, rh);

    if (res.landmarks && res.landmarks.length > 0) {
      ctx.fillStyle = isCompleted ? '#10b981' : '#34d399';
      for (const pt of res.landmarks) {
        ctx.beginPath();
        ctx.arc(rx + pt[0] * rw, ry + pt[1] * rh, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  const filteredSignList = ISL_SIGNS.filter(s => {
    if (filterType === 'alphabet') return s.id.startsWith('letter_');
    if (filterType === 'numbers') return s.id.startsWith('num_');
    return !s.id.startsWith('letter_') && !s.id.startsWith('num_');
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Header with Streak & Model Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-blue-600" />
              <span>{getUIText('practice_title', lang)}</span>
            </h1>
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
              isModelLoaded
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
            }`}>
              {isModelLoaded ? '🟢 AI VERIFIER READY' : '🟡 PROTOTYPE MODE'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {getUIText('practice_desc', lang)}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3.5 py-1.5 rounded-xl text-amber-800 dark:text-amber-300 font-bold text-xs">
            <Flame className="w-4 h-4 text-amber-500 animate-bounce" />
            <span>{streakCount} Sign Streak</span>
          </div>
        </div>
      </div>

      {/* Prototype Mode Alert if Model is not connected */}
      {!isModelLoaded && (
        <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            <strong>Practice Visualizer:</strong> Hand tracking and 21 landmark extraction are active. Automated sign completion requires the trained ISL neural network weights to be connected.
          </span>
        </div>
      )}

      {/* Main Practice Workspace: Left Reference Guide, Center Live Camera, Right Sign List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (4 cols): Reference Sign Details */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Target Reference Sign
              </span>
              <button
                onClick={() => speakText(lang === 'hi' ? selectedSign.hindi : lang === 'te' ? selectedSign.telugu : selectedSign.label, lang)}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-600 hover:bg-slate-200 dark:hover:bg-slate-700"
                title="Pronounce sign"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <HandVisualGuide signKey={selectedSign.label} size={70} />
              <div>
                <h2 className="text-3xl font-black text-slate-900 dark:text-white">
                  {selectedSign.label}
                </h2>
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {lang === 'hi' ? selectedSign.hindi : lang === 'te' ? selectedSign.telugu : `${selectedSign.hindi} / ${selectedSign.telugu}`}
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                How to perform this sign:
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {selectedSign.description}
              </p>
            </div>

            <div className="bg-blue-50 dark:bg-blue-950/40 rounded-xl p-3 border border-blue-100 dark:border-blue-800/80 space-y-1">
              <span className="text-[11px] font-bold text-blue-800 dark:text-blue-300 block">
                Key Form Checklist:
              </span>
              <p className="text-xs text-blue-700 dark:text-blue-400 font-mono">
                {selectedSign.fingerPattern}
              </p>
            </div>

            {/* Practice Success Status Card */}
            {isCompleted && (
              <div className="bg-emerald-600 text-white rounded-xl p-4 text-center space-y-2 animate-in zoom-in-95 shadow-md">
                <Trophy className="w-8 h-8 mx-auto text-amber-300 animate-bounce" />
                <h4 className="font-black text-sm">Perfect Form Match!</h4>
                <p className="text-xs text-emerald-100">
                  You performed the sign for "{selectedSign.label}" with verified landmark accuracy.
                </p>
                <button
                  onClick={() => {
                    const idx = ISL_SIGNS.findIndex(s => s.id === selectedSign.id);
                    const nextSign = ISL_SIGNS[(idx + 1) % ISL_SIGNS.length];
                    setSelectedSign(nextSign);
                    setIsCompleted(false);
                    holdSuccessFramesRef.current = 0;
                    setPracticeScore(0);
                    setHoldProgress(0);
                  }}
                  className="mt-2 w-full py-2 bg-white text-emerald-800 rounded-lg text-xs font-bold shadow-xs hover:bg-emerald-50"
                >
                  Next Sign &rarr;
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Center Column (5 cols): Live Practice Camera */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-black border-4 border-slate-200 dark:border-slate-800 shadow-xl aspect-[4/3] flex items-center justify-center">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full h-full object-cover ${settings.cameraFlipped ? 'scale-x-[-1]' : ''}`}
            />
            <canvas
              ref={canvasRef}
              className={`absolute inset-0 w-full h-full pointer-events-none ${settings.cameraFlipped ? 'scale-x-[-1]' : ''}`}
            />

            {/* Status Bar inside Camera */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
              <span className={`px-3 py-1.5 rounded-lg text-xs font-bold backdrop-blur-md border ${
                !practiceResult.handDetected
                  ? 'bg-slate-900/85 text-amber-200 border-amber-500/40'
                  : !isModelLoaded
                  ? 'bg-amber-950/85 text-amber-200 border-amber-500/50'
                  : isCompleted
                  ? 'bg-emerald-600 text-white border-emerald-400 shadow-md'
                  : practiceResult.gesture === selectedSign.label
                  ? 'bg-emerald-600 text-white border-emerald-400'
                  : 'bg-blue-600 text-white border-blue-400'
              }`}>
                {!practiceResult.handDetected 
                  ? '🟡 Waiting for hand in target box' 
                  : !isModelLoaded
                  ? '🟡 Hand Tracked (21 Landmarks)'
                  : isCompleted 
                  ? `🟢 Verified: ${selectedSign.label}`
                  : practiceResult.gesture === selectedSign.label
                  ? `🟢 Holding: ${selectedSign.label} (${holdProgress}%)`
                  : `🔵 Analyzing posture (${practiceResult.confidence}%)`}
              </span>

              <span className="text-xs font-bold px-2.5 py-1 bg-black/70 text-white rounded-lg backdrop-blur-md border border-white/10">
                Match: {practiceScore}%
              </span>
            </div>
          </div>

          {/* Accuracy Score Meter & Hold Progress */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-sm">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-400">Target Match Accuracy</span>
                <span className={practiceScore >= settings.confidenceThreshold ? 'text-emerald-600 font-black' : 'text-slate-600 dark:text-slate-300'}>
                  {practiceScore}% / {settings.confidenceThreshold}% min
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${
                    practiceScore >= settings.confidenceThreshold ? 'bg-emerald-500' : 'bg-blue-600'
                  }`}
                  style={{ width: `${practiceScore}%` }}
                />
              </div>
            </div>

            {/* Pose Hold Progress */}
            {practiceResult.handDetected && isModelLoaded && !isCompleted && (
              <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                  <span>Hold Stability Duration:</span>
                  <span className="text-emerald-600 font-bold">{holdProgress}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-100"
                    style={{ width: `${holdProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (3 cols): Sign Browser Tabs */}
        <div className="lg:col-span-3 space-y-3">
          <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
            <button
              onClick={() => setFilterType('alphabet')}
              className={`flex-1 py-1.5 rounded-md text-center transition-all ${filterType === 'alphabet' ? 'bg-white dark:bg-slate-900 shadow-xs text-blue-600 dark:text-blue-400 font-bold' : 'text-slate-600 dark:text-slate-400'}`}
            >
              A-Z
            </button>
            <button
              onClick={() => setFilterType('numbers')}
              className={`flex-1 py-1.5 rounded-md text-center transition-all ${filterType === 'numbers' ? 'bg-white dark:bg-slate-900 shadow-xs text-blue-600 dark:text-blue-400 font-bold' : 'text-slate-600 dark:text-slate-400'}`}
            >
              1-10
            </button>
            <button
              onClick={() => setFilterType('phrases')}
              className={`flex-1 py-1.5 rounded-md text-center transition-all ${filterType === 'phrases' ? 'bg-white dark:bg-slate-900 shadow-xs text-blue-600 dark:text-blue-400 font-bold' : 'text-slate-600 dark:text-slate-400'}`}
            >
              Phrases
            </button>
          </div>

          <div className="max-h-[460px] overflow-y-auto space-y-1.5 pr-1">
            {filteredSignList.map(s => {
              const isSelected = selectedSign.id === s.id;
              return (
                <button
                  key={s.id}
                  id={`learn-sign-select-${s.id}`}
                  onClick={() => {
                    setSelectedSign(s);
                    setIsCompleted(false);
                    holdSuccessFramesRef.current = 0;
                    setPracticeScore(0);
                    setHoldProgress(0);
                  }}
                  className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/60 font-bold text-blue-950 dark:text-white ring-1 ring-blue-500'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <HandVisualGuide signKey={s.label} size={32} />
                    <span className="text-xs">{s.label}</span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                </button>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};
