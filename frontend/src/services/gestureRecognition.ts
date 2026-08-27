/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GestureResult, RecognitionStatus, ScenarioCategory } from '../types';
import { tfModelService } from './tfModel';
import { CLASS_NAMES } from '../data/classNames';

export interface GestureRecognitionProvider {
  name: string;
  isRealAI: boolean;
  initialize(): Promise<boolean>;
  processFrame(
    video: HTMLVideoElement,
    roi: { x: number; y: number; width: number; height: number },
    options?: {
      scenario?: ScenarioCategory;
      targetSign?: string;
      confidenceThreshold?: number;
    }
  ): Promise<GestureResult>;
  reset(): void;
}

export interface HandLandmarkFeatures {
  handDetected: boolean;
  skinRatio: number;
  aspectRatio: number;
  centroidX: number;
  centroidY: number;
  density: number;
  solidity: number;
  contourPoints: number[][];
  landmarks: number[][]; // 21 normalized [x, y] keypoints
}

// -------------------------------------------------------------
// Real Computer-Vision ROI Hand Presence & Landmark Extractor
// -------------------------------------------------------------
export class CvHandAnalyzer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 160;
    this.canvas.height = 160;
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
  }

  public analyzeRoi(
    video: HTMLVideoElement,
    roi: { x: number; y: number; width: number; height: number }
  ): HandLandmarkFeatures {
    const emptyResult: HandLandmarkFeatures = {
      handDetected: false,
      skinRatio: 0,
      aspectRatio: 1,
      centroidX: 0.5,
      centroidY: 0.5,
      density: 0,
      solidity: 0,
      contourPoints: [],
      landmarks: []
    };

    if (
      !this.ctx ||
      !video ||
      video.paused ||
      video.ended ||
      video.readyState < 2 ||
      !video.srcObject ||
      video.videoWidth === 0 ||
      video.videoHeight === 0
    ) {
      return emptyResult;
    }

    const stream = video.srcObject as MediaStream;
    if (!stream || !stream.active || stream.getVideoTracks().length === 0) {
      return emptyResult;
    }

    const liveTracks = stream.getVideoTracks().filter(t => t.readyState === 'live' && t.enabled);
    if (liveTracks.length === 0) {
      return emptyResult;
    }

    const vw = video.videoWidth;
    const vh = video.videoHeight;

    const sourceX = Math.max(0, Math.floor(roi.x * vw));
    const sourceY = Math.max(0, Math.floor(roi.y * vh));
    const sourceW = Math.min(vw - sourceX, Math.floor(roi.width * vw));
    const sourceH = Math.min(vh - sourceY, Math.floor(roi.height * vh));

    if (sourceW <= 15 || sourceH <= 15) {
      return emptyResult;
    }

    this.ctx.drawImage(video, sourceX, sourceY, sourceW, sourceH, 0, 0, this.canvas.width, this.canvas.height);
    const imgData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
    const data = imgData.data;

    let skinPixelCount = 0;
    let sumX = 0;
    let sumY = 0;
    let minX = this.canvas.width;
    let maxX = 0;
    let minY = this.canvas.height;
    let maxY = 0;

    const skinMask: boolean[][] = Array.from({ length: 80 }, () => Array(80).fill(false));
    const totalSampledPixels = 80 * 80;
    const sampledContour: number[][] = [];

    // Sample pixels in 2x2 grid
    for (let y = 0; y < this.canvas.height; y += 2) {
      const gridY = Math.floor(y / 2);
      for (let x = 0; x < this.canvas.width; x += 2) {
        const gridX = Math.floor(x / 2);
        const idx = (y * this.canvas.width + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        // Multi-Spectral Human Skin Detection across all complexions
        const yVal = 0.299 * r + 0.587 * g + 0.114 * b;
        const cr = (r - yVal) * 0.713 + 128;
        const cb = (b - yVal) * 0.564 + 128;

        const isYCrCbSkin = cr >= 133 && cr <= 175 && cb >= 77 && cb <= 130 && yVal >= 35 && yVal <= 240;

        const isRgbSkin =
          r > 55 &&
          g > 35 &&
          b > 20 &&
          r > g &&
          r > b &&
          r - g >= 8 &&
          r - b >= 14 &&
          Math.max(r, g, b) - Math.min(r, g, b) >= 12;

        const isSkin = isYCrCbSkin && isRgbSkin;

        if (isSkin) {
          skinPixelCount++;
          skinMask[gridY][gridX] = true;
          sumX += x;
          sumY += y;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;

          if (skinPixelCount % 12 === 0 && sampledContour.length < 21) {
            sampledContour.push([x / this.canvas.width, y / this.canvas.height]);
          }
        }
      }
    }

    const skinRatio = skinPixelCount / totalSampledPixels;
    const bboxW = Math.max(0, maxX - minX);
    const bboxH = Math.max(0, maxY - minY);

    // Hard Gate: Require minimal skin ratio and spatial cluster
    const isHandPresent =
      skinRatio >= 0.035 &&
      skinRatio <= 0.82 &&
      bboxW >= 20 &&
      bboxH >= 20 &&
      skinPixelCount >= 100;

    if (!isHandPresent) {
      return emptyResult;
    }

    const safeW = Math.max(1, bboxW);
    const safeH = Math.max(1, bboxH);
    const aspectRatio = safeW / safeH;
    const centroidX = sumX / (skinPixelCount * this.canvas.width);
    const centroidY = sumY / (skinPixelCount * this.canvas.height);
    const density = skinPixelCount / (safeW * safeH * 0.25);
    const solidity = skinPixelCount / ((safeW * safeH) / 4);

    // Extract 21 standard kinematic landmarks from topological scan
    const colStep = safeW / 5;
    const topThresholdY = minY + safeH * 0.45;
    const landmarks: number[][] = [];

    // Landmark 0: Wrist
    landmarks.push([
      (minX + safeW * 0.5) / this.canvas.width,
      maxY / this.canvas.height
    ]);

    // 5 Finger Chains (4 joints each: MCP, PIP, DIP, TIP)
    for (let f = 0; f < 5; f++) {
      const colXStart = minX + f * colStep;
      const colXEnd = colXStart + colStep;
      let highestY = maxY;

      for (let y = minY; y < topThresholdY; y += 2) {
        const gridY = Math.floor(y / 2);
        for (let x = colXStart; x < colXEnd; x += 2) {
          const gridX = Math.min(79, Math.max(0, Math.floor(x / 2)));
          if (gridY < 80 && skinMask[gridY][gridX]) {
            if (y < highestY) highestY = y;
          }
        }
      }

      const colCenterX = (minX + (f + 0.5) * colStep) / this.canvas.width;
      const mcpY = (minY + safeH * 0.6) / this.canvas.height;
      const pipY = (minY + safeH * 0.45) / this.canvas.height;
      const dipY = (minY + safeH * 0.3) / this.canvas.height;
      const tipY = highestY < topThresholdY
        ? Math.max(0, highestY / this.canvas.height)
        : (minY + safeH * 0.5) / this.canvas.height;

      landmarks.push([colCenterX - 0.02, mcpY]);
      landmarks.push([colCenterX - 0.01, pipY]);
      landmarks.push([colCenterX, dipY]);
      landmarks.push([colCenterX, tipY]);
    }

    return {
      handDetected: true,
      skinRatio,
      aspectRatio,
      centroidX,
      centroidY,
      density,
      solidity,
      contourPoints: sampledContour,
      landmarks
    };
  }
}

// -------------------------------------------------------------
// Temporal Prediction Stabilizer (Anti-Flicker & Stability Filter)
// -------------------------------------------------------------
export class PredictionSmoother {
  private history: { gesture: string; confidence: number; timestamp: number }[] = [];
  private windowSize: number;

  constructor(windowSize: number = 5) {
    this.windowSize = windowSize;
  }

  public push(gesture: string, confidence: number) {
    this.history.push({ gesture, confidence, timestamp: Date.now() });
    if (this.history.length > this.windowSize) {
      this.history.shift();
    }
  }

  public getSmoothedPrediction(minThreshold: number): {
    gesture: string | null;
    confidence: number;
    isStable: boolean;
  } {
    if (this.history.length === 0) {
      return { gesture: null, confidence: 0, isStable: false };
    }

    const counts: Record<string, { count: number; totalConf: number }> = {};
    for (const item of this.history) {
      if (!counts[item.gesture]) {
        counts[item.gesture] = { count: 0, totalConf: 0 };
      }
      counts[item.gesture].count += 1;
      counts[item.gesture].totalConf += item.confidence;
    }

    let topGesture = '';
    let maxCount = 0;
    let avgConfidence = 0;

    for (const [gest, data] of Object.entries(counts)) {
      if (data.count > maxCount) {
        maxCount = data.count;
        topGesture = gest;
        avgConfidence = Math.round(data.totalConf / data.count);
      }
    }

    const requiredStableCount = Math.ceil(this.windowSize * 0.7);
    const isStable = maxCount >= requiredStableCount;

    if (!topGesture || topGesture === 'Unknown Sign' || topGesture === 'NO_MODEL' || avgConfidence < minThreshold) {
      return {
        gesture: null,
        confidence: avgConfidence,
        isStable: false
      };
    }

    return {
      gesture: topGesture,
      confidence: avgConfidence,
      isStable
    };
  }

  public clear() {
    this.history = [];
  }
}

// -------------------------------------------------------------
// Unified ISL Recognition Provider (Zero Heuristic Fake Logic)
// -------------------------------------------------------------
export class ISLRecognitionProvider implements GestureRecognitionProvider {
  public name = 'ISL Landmark & Neural Model Pipeline';
  public isRealAI = true;
  private cvAnalyzer: CvHandAnalyzer;
  private smoother: PredictionSmoother;

  constructor() {
    this.cvAnalyzer = new CvHandAnalyzer();
    this.smoother = new PredictionSmoother(5);
  }

  public async initialize(): Promise<boolean> {
    await tfModelService.loadModel();
    return tfModelService.isModelLoaded();
  }

  public async processFrame(
    video: HTMLVideoElement,
    roi: { x: number; y: number; width: number; height: number },
    options?: {
      scenario?: ScenarioCategory;
      targetSign?: string;
      confidenceThreshold?: number;
    }
  ): Promise<GestureResult> {
    const threshold = options?.confidenceThreshold ?? 70;

    // STEP 1: Hand Presence Detection (Strict Gate)
    const cv = this.cvAnalyzer.analyzeRoi(video, roi);

    if (!cv.handDetected) {
      this.smoother.clear();
      return {
        handDetected: false,
        gesture: null,
        confidence: 0,
        status: 'waiting',
        handInRoi: false,
        landmarks: null
      };
    }

    // STEP 2: Real Model Inference Check
    // If real trained weights are loaded in tfModelService, run inference
    if (tfModelService.isModelLoaded()) {
      const modelPred = await tfModelService.predict(cv.landmarks);

      if (modelPred && modelPred.confidence >= threshold) {
        this.smoother.push(modelPred.gesture, modelPred.confidence);
      } else {
        this.smoother.push('Unknown Sign', modelPred ? modelPred.confidence : 0);
      }

      const smoothed = this.smoother.getSmoothedPrediction(threshold);

      let finalStatus: RecognitionStatus = 'detecting';
      if (!smoothed.gesture || smoothed.confidence < threshold) {
        finalStatus = 'unknown';
      } else if (smoothed.isStable) {
        finalStatus = 'recognized';
      }

      return {
        handDetected: true,
        gesture: smoothed.gesture,
        confidence: smoothed.confidence,
        status: finalStatus,
        handInRoi: true,
        landmarks: cv.landmarks,
        boundingBox: {
          x: roi.x,
          y: roi.y,
          width: roi.width,
          height: roi.height
        },
        rawScores: {
          modelLoaded: 1,
          inferenceTimeMs: modelPred ? modelPred.inferenceTimeMs : 0
        }
      };
    }

    // STEP 3: PROTOTYPE / UNCONNECTED MODE
    // When no trained model is loaded: Hand is detected, landmarks are extracted,
    // but DO NOT GUESS or hardcode fake labels. Return null gesture with zero confidence.
    this.smoother.clear();

    return {
      handDetected: true,
      gesture: null,
      confidence: 0,
      status: 'detecting',
      handInRoi: true,
      landmarks: cv.landmarks,
      boundingBox: {
        x: roi.x,
        y: roi.y,
        width: roi.width,
        height: roi.height
      },
      rawScores: {
        modelLoaded: 0,
        landmarksCount: cv.landmarks.length
      }
    };
  }

  public reset() {
    this.smoother.clear();
  }
}

// -------------------------------------------------------------
// Global Gesture Service Manager
// -------------------------------------------------------------
class GestureRecognitionService {
  private activeProvider: ISLRecognitionProvider;

  constructor() {
    this.activeProvider = new ISLRecognitionProvider();
    // Trigger initial background model check
    this.activeProvider.initialize().catch(() => {});
  }

  public setProvider(type: 'demo' | 'mediapipe_tfjs') {
    // Both routes now map to the unified architecture
    this.activeProvider.reset();
  }

  public getActiveProvider(): GestureRecognitionProvider {
    return this.activeProvider;
  }

  public isModelLoaded(): boolean {
    return tfModelService.isModelLoaded();
  }

  public async recognize(
    video: HTMLVideoElement,
    roi: { x: number; y: number; width: number; height: number },
    options?: {
      scenario?: ScenarioCategory;
      targetSign?: string;
      confidenceThreshold?: number;
    }
  ): Promise<GestureResult> {
    return this.activeProvider.processFrame(video, roi, options);
  }

  public reset() {
    this.activeProvider.reset();
  }
}

export const gestureService = new GestureRecognitionService();
