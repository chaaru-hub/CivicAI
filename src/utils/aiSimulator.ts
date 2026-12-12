import type { LayersModel } from '@tensorflow/tfjs';
import { AIDetectionResult, IssueCategory, SeverityLevel, PriorityLevel } from '../types';

/**
 * Real image classification with a Teachable Machine model (TensorFlow.js).
 *
 * The model files are exported from Teachable Machine ("Tensorflow.js" tab)
 * and live in public/model/:
 *   - model.json     (model structure)
 *   - weights.bin    (learned weights)
 *   - metadata.json  (class names, in the same order as the model's outputs)
 *
 * Each Teachable Machine class name must be one of the IssueCategory ids below
 * (for example "pothole" or "fallen_tree"; "Fallen Tree" also works).
 * Any other class name (for example "other") is treated as "not a civic issue".
 */

/** Below this confidence (in %) the form asks the citizen to pick the category. */
export const AI_CONFIDENCE_THRESHOLD = 70;

const MODEL_BASE_URL = `${import.meta.env.BASE_URL}model/`;

/** Thrown when public/model/ is missing or does not hold a valid model. */
export class ModelUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ModelUnavailableError';
  }
}

interface CategoryInfo {
  label: string;
  department: string;
  severity: SeverityLevel;
  priority: PriorityLevel;
  estimatedCost: number; // rough repair estimate in INR, per category
  estimatedResolutionHours: number;
  riskAlert?: string;
}

export const CATEGORY_INFO: Record<IssueCategory, CategoryInfo> = {
  pothole: {
    label: 'Pothole / Road Surface Damage',
    department: 'Roads & Infrastructure',
    severity: 'high',
    priority: 'P2',
    estimatedCost: 2800,
    estimatedResolutionHours: 24
  },
  fallen_tree: {
    label: 'Fallen Tree / Roadway Obstruction',
    department: 'Parks & Forestry Department',
    severity: 'high',
    priority: 'P2',
    estimatedCost: 3500,
    estimatedResolutionHours: 6
  },
  garbage: {
    label: 'Uncollected Garbage / Waste Dump',
    department: 'Solid Waste Management',
    severity: 'medium',
    priority: 'P3',
    estimatedCost: 1200,
    estimatedResolutionHours: 8
  },
  water_leak: {
    label: 'Water Leakage / Pipe Burst',
    department: 'Water Supply & Sewage (MWSSB)',
    severity: 'high',
    priority: 'P1',
    estimatedCost: 8500,
    estimatedResolutionHours: 12
  },
  manhole: {
    label: 'Open Drain / Uncovered Manhole',
    department: 'Water Supply & Sewage (MWSSB)',
    severity: 'critical',
    priority: 'P1',
    estimatedCost: 1500,
    estimatedResolutionHours: 2,
    riskAlert: 'Open manhole: barricade the area and dispatch a crew immediately.'
  },
  drainage: {
    label: 'Drainage Overflow',
    department: 'Water Supply & Sewage (MWSSB)',
    severity: 'high',
    priority: 'P2',
    estimatedCost: 4000,
    estimatedResolutionHours: 12
  },
  streetlight: {
    label: 'Streetlight Outage',
    department: 'Electricity & Lighting (TANGEDCO)',
    severity: 'medium',
    priority: 'P3',
    estimatedCost: 950,
    estimatedResolutionHours: 24
  },
  electrical_hazard: {
    label: 'Exposed Electrical Wires',
    department: 'Electricity & Lighting (TANGEDCO)',
    severity: 'critical',
    priority: 'P1',
    estimatedCost: 4200,
    estimatedResolutionHours: 1,
    riskAlert: 'Possible live wire: risk of electrocution. Keep people away.'
  },
  traffic_signal: {
    label: 'Traffic Signal Malfunction',
    department: 'Traffic & Infrastructure',
    severity: 'high',
    priority: 'P2',
    estimatedCost: 3000,
    estimatedResolutionHours: 6
  }
};

const KNOWN_CATEGORIES = Object.keys(CATEGORY_INFO) as IssueCategory[];

/** "Fallen Tree" -> "fallen_tree", so small naming differences in Teachable Machine still match. */
function labelToCategory(label: string): IssueCategory | null {
  const normalized = label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  return (KNOWN_CATEGORIES as string[]).includes(normalized) ? (normalized as IssueCategory) : null;
}

interface LoadedModel {
  tf: typeof import('@tensorflow/tfjs');
  model: LayersModel;
  labels: string[];
  imageSize: number;
}

let modelPromise: Promise<LoadedModel> | null = null;

/**
 * Loads TensorFlow.js and the model once, then reuses it for every photo.
 * TensorFlow.js is imported lazily so it does not slow down the first page load.
 */
function loadModel(): Promise<LoadedModel> {
  if (!modelPromise) {
    modelPromise = (async () => {
      const tf = await import('@tensorflow/tfjs');

      const metadataRes = await fetch(`${MODEL_BASE_URL}metadata.json`);
      const contentType = metadataRes.headers.get('content-type') || '';
      if (!metadataRes.ok || !contentType.includes('json')) {
        throw new ModelUnavailableError(
          'AI model not found. Add model.json, weights.bin and metadata.json to public/model/.'
        );
      }
      const metadata = (await metadataRes.json()) as { labels?: string[]; imageSize?: number };
      const labels = metadata.labels ?? [];

      const model = await tf.loadLayersModel(`${MODEL_BASE_URL}model.json`);

      const outputShape = model.outputs[0].shape;
      const numOutputs = outputShape[outputShape.length - 1];
      if (labels.length === 0 || labels.length !== numOutputs) {
        throw new ModelUnavailableError(
          `metadata.json lists ${labels.length} classes but the model outputs ${numOutputs}. Re-export both files together.`
        );
      }

      const unknownLabels = labels.filter((l) => !labelToCategory(l));
      if (unknownLabels.length > 0) {
        console.info('[CivicAI] Model classes treated as "not a civic issue":', unknownLabels);
      }

      return { tf, model, labels, imageSize: metadata.imageSize ?? 224 };
    })().catch((err) => {
      modelPromise = null; // allow a retry on the next photo
      if (err instanceof ModelUnavailableError) throw err;
      throw new ModelUnavailableError(`Could not load the AI model: ${err instanceof Error ? err.message : String(err)}`);
    });
  }
  return modelPromise;
}

function loadImage(imageSource: string | File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const isFile = typeof imageSource !== 'string';
    const src = isFile ? URL.createObjectURL(imageSource) : imageSource;
    const img = new Image();
    img.onload = () => {
      if (isFile) URL.revokeObjectURL(src);
      resolve(img);
    };
    img.onerror = () => {
      if (isFile) URL.revokeObjectURL(src);
      reject(new Error('The photo could not be read as an image.'));
    };
    if (!src.startsWith('data:') && !src.startsWith('blob:')) img.crossOrigin = 'anonymous';
    img.src = src;
  });
}

/**
 * Crops the centre square of the photo and resizes it to the model's input size,
 * the same way Teachable Machine prepares its training images.
 */
function centerCropToCanvas(img: HTMLImageElement, size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported in this browser.');

  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
  return canvas;
}

/**
 * Classifies a civic issue photo with the Teachable Machine model.
 *
 * - `confidenceScore` is the model's real probability (0-100) for `category`.
 * - `category` is the most likely civic issue category. If confidenceScore is
 *   below AI_CONFIDENCE_THRESHOLD, the caller should ask the user to choose.
 * - `boundingBoxes` is always empty: this model classifies the whole photo,
 *   it does not locate objects inside it.
 *
 * Throws ModelUnavailableError if the model files are missing or invalid.
 */
export async function analyzeIssueImage(imageSource: string | File): Promise<AIDetectionResult> {
  const [{ tf, model, labels, imageSize }, img] = await Promise.all([loadModel(), loadImage(imageSource)]);

  const canvas = centerCropToCanvas(img, imageSize);

  const prediction = tf.tidy(() => {
    const pixels = tf.browser.fromPixels(canvas).toFloat();
    // Teachable Machine scales pixels from 0..255 to -1..1 (it divides by 127).
    const input = pixels.div(127).sub(1).expandDims(0);
    return model.predict(input) as import('@tensorflow/tfjs').Tensor;
  });
  const probabilities = Array.from(await prediction.data());
  prediction.dispose();

  // Pick the most likely class that is a real civic issue category.
  let bestCategory: IssueCategory | null = null;
  let bestProbability = -1;
  for (let i = 0; i < labels.length; i++) {
    const cat = labelToCategory(labels[i]);
    if (cat && probabilities[i] > bestProbability) {
      bestCategory = cat;
      bestProbability = probabilities[i];
    }
  }

  if (!bestCategory) {
    throw new ModelUnavailableError('None of the model classes match a CivicAI category. Check the class names.');
  }

  const confidenceScore = Math.round(bestProbability * 1000) / 10; // e.g. 0.8734 -> 87.3
  return buildDetectionResult(bestCategory, confidenceScore);
}

function buildDetectionResult(category: IssueCategory, confidenceScore: number): AIDetectionResult {
  const info = CATEGORY_INFO[category];
  return {
    detectedIssue: info.label,
    category,
    confidenceScore,
    severity: info.severity,
    priority: info.priority,
    estimatedCost: info.estimatedCost,
    estimatedResolutionHours: info.estimatedResolutionHours,
    suggestedDepartment: info.department,
    duplicateScore: 0,
    boundingBoxes: [],
    summary: `The AI image model identified this photo as "${info.label}" with ${confidenceScore}% confidence. Reported to ${info.department}.`,
    riskAlert: info.riskAlert
  };
}
