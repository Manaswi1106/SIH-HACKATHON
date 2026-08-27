/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CLASS_NAMES, ISLClassLabel } from '../data/classNames';

// -------------------------------------------------------------
// Real AI Model Integration Layer (TensorFlow.js / Neural Network Interface)
// -------------------------------------------------------------

export interface ModelPrediction {
  gesture: ISLClassLabel;
  confidence: number;
  classIndex: number;
  inferenceTimeMs: number;
  rawProbabilities?: number[];
}

export type ModelLoadStatus = 'NOT_CONNECTED' | 'LOADING' | 'READY' | 'ERROR';

export class TfModelService {
  private static instance: TfModelService;
  private modelStatus: ModelLoadStatus = 'NOT_CONNECTED';
  private modelError: string | null = null;
  private modelPath: string = '/models/isl/model.json';
  private modelInstance: any = null;

  private constructor() {}

  public static getInstance(): TfModelService {
    if (!TfModelService.instance) {
      TfModelService.instance = new TfModelService();
    }
    return TfModelService.instance;
  }

  public getStatus(): ModelLoadStatus {
    return this.modelStatus;
  }

  public isModelLoaded(): boolean {
    return this.modelStatus === 'READY' && this.modelInstance !== null;
  }

  public getModelPath(): string {
    return this.modelPath;
  }

  public getError(): string | null {
    return this.modelError;
  }

  public getClassLabels(): readonly string[] {
    return CLASS_NAMES;
  }

  /**
   * Attempts to load the trained neural network model from `/models/isl/model.json`.
   * If weights are not present on the server, transparently reports NOT_CONNECTED.
   * Never fabricates fake predictions or mock weights.
   */
  public async loadModel(customPath?: string): Promise<boolean> {
    const path = customPath || this.modelPath;
    this.modelStatus = 'LOADING';
    this.modelError = null;

    try {
      // 1. Verify availability of model.json definition
      const headCheck = await fetch(path, { method: 'HEAD' }).catch(() => null);
      if (!headCheck || !headCheck.ok) {
        this.modelStatus = 'NOT_CONNECTED';
        this.modelInstance = null;
        this.modelError = `Trained ISL model weights not found at ${path}. Running in Prototype Mode.`;
        return false;
      }

      // 2. Load layers model via global/window tf instance if present
      const globalTf = typeof window !== 'undefined' ? (window as any).tf : null;
      if (globalTf && typeof globalTf.loadLayersModel === 'function') {
        this.modelInstance = await globalTf.loadLayersModel(path);
        this.modelStatus = 'READY';
        return true;
      }

      this.modelStatus = 'NOT_CONNECTED';
      this.modelInstance = null;
      this.modelError = `Model weights detected, awaiting TensorFlow.js runtime.`;
      return false;
    } catch (e: any) {
      this.modelStatus = 'NOT_CONNECTED';
      this.modelInstance = null;
      this.modelError = `Trained model slot awaiting export at ${path}.`;
      return false;
    }
  }

  /**
   * Inference pipeline:
   * Accepts 21 normalized landmarks [[x0, y0], [x1, y1], ..., [x20, y20]]
   * Flattens into a 42-element feature vector and runs model inference.
   * Maps output softmax probability vector to CLASS_NAMES strictly by index.
   *
   * IF MODEL IS NOT LOADED: Strictly returns null. Never guesses or fakes.
   */
  public async predict(landmarks: number[][]): Promise<ModelPrediction | null> {
    if (!this.isModelLoaded() || !this.modelInstance) {
      return null;
    }

    if (!landmarks || landmarks.length !== 21) {
      return null;
    }

    try {
      const startTime = performance.now();

      // Flatten 21 landmarks into 42 float feature vector
      const flatFeatures: number[] = [];
      for (const pt of landmarks) {
        flatFeatures.push(pt[0], pt[1]);
      }

      const globalTf = typeof window !== 'undefined' ? (window as any).tf : null;
      if (!globalTf) return null;

      const inputTensor = globalTf.tensor2d([flatFeatures], [1, 42]);
      const outputTensor = this.modelInstance.predict(inputTensor);
      const probabilities = await outputTensor.data();
      
      // Cleanup tensors to prevent memory leak
      inputTensor.dispose();
      outputTensor.dispose();

      // Find highest confidence class index
      let maxIdx = 0;
      let maxProb = 0;
      for (let i = 0; i < probabilities.length; i++) {
        if (probabilities[i] > maxProb) {
          maxProb = probabilities[i];
          maxIdx = i;
        }
      }

      const elapsed = performance.now() - startTime;
      const predictedLabel = CLASS_NAMES[maxIdx] || 'HELP';

      return {
        gesture: predictedLabel as ISLClassLabel,
        confidence: Math.round(maxProb * 100),
        classIndex: maxIdx,
        inferenceTimeMs: Math.round(elapsed),
        rawProbabilities: Array.from(probabilities)
      };
    } catch (err) {
      console.warn('Inference error in tfModelService:', err);
      return null;
    }
  }
}

export const tfModelService = TfModelService.getInstance();
