/**
 * Tiny MLP pose-phase classifier (adapted from widpean/classifiers.js).
 * Used to estimate push-up DOWN probability from MediaPipe landmarks.
 */

export const FEATURE_COUNT = 23; // 21 pairwise distances + 2 elbow angles
const MIN_VISIBILITY = 0.15;
const MAX_FEATURE_VALUE = 8;

const PAIRS = [
  [11, 13], // left shoulder -> elbow
  [13, 15], // left elbow -> wrist
  [11, 15], // left shoulder -> wrist
  [12, 14], // right shoulder -> elbow
  [14, 16], // right elbow -> wrist
  [12, 16], // right shoulder -> wrist
  [0, 11], // nose -> left shoulder
  [0, 12], // nose -> right shoulder
  [0, 13], // nose -> left elbow
  [0, 14], // nose -> right elbow
  [0, 15], // nose -> left wrist
  [0, 16], // nose -> right wrist
  [11, 12], // shoulder width
  [13, 14], // elbow width
  [15, 16], // wrist width
  [11, 16], // cross: left shoulder -> right wrist
  [12, 15], // cross: right shoulder -> left wrist
  [11, 14], // cross: left shoulder -> right elbow
  [12, 13], // cross: right shoulder -> left elbow
  [13, 16], // cross: left elbow -> right wrist
  [14, 15], // cross: right elbow -> left wrist
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function isValid(point) {
  return Boolean(
    point &&
      Number.isFinite(point.x) &&
      Number.isFinite(point.y) &&
      (point.visibility == null || point.visibility >= MIN_VISIBILITY),
  );
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function angleAt(start, joint, end) {
  const a = Math.atan2(start.y - joint.y, start.x - joint.x);
  const b = Math.atan2(end.y - joint.y, end.x - joint.x);
  let difference = Math.abs(a - b) * (180 / Math.PI);
  if (difference > 180) difference = 360 - difference;
  return difference / 180;
}

function computeScale(points, leftOk, rightOk) {
  let scale = 0;

  if (isValid(points[11]) && isValid(points[12])) {
    scale = Math.max(scale, dist(points[11], points[12]));
  }
  if (leftOk) {
    scale = Math.max(scale, (dist(points[11], points[13]) + dist(points[13], points[15])) * 0.72);
  }
  if (rightOk) {
    scale = Math.max(scale, (dist(points[12], points[14]) + dist(points[14], points[16])) * 0.72);
  }
  if (isValid(points[23]) && isValid(points[24])) {
    const shoulder =
      isValid(points[11]) && isValid(points[12])
        ? { x: (points[11].x + points[12].x) / 2, y: (points[11].y + points[12].y) / 2 }
        : isValid(points[11])
          ? points[11]
          : points[12];
    const hip = { x: (points[23].x + points[24].x) / 2, y: (points[23].y + points[24].y) / 2 };
    scale = Math.max(scale, dist(shoulder, hip));
  }

  return scale;
}

export function extractFeatures(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length < 33) return null;
  if (!isValid(landmarks[0]) || !isValid(landmarks[11]) || !isValid(landmarks[12])) return null;

  const leftOk = isValid(landmarks[13]) && isValid(landmarks[15]);
  const rightOk = isValid(landmarks[14]) && isValid(landmarks[16]);
  if (!leftOk && !rightOk) return null;

  const scale = computeScale(landmarks, leftOk, rightOk);
  if (!Number.isFinite(scale) || scale <= 1e-6) return null;

  const features = new Array(FEATURE_COUNT);
  for (let i = 0; i < PAIRS.length; i += 1) {
    const [a, b] = PAIRS[i];
    const value = isValid(landmarks[a]) && isValid(landmarks[b]) ? dist(landmarks[a], landmarks[b]) : 0;
    features[i] = clamp(value / scale, 0, MAX_FEATURE_VALUE);
  }
  features[FEATURE_COUNT - 2] = leftOk ? angleAt(landmarks[11], landmarks[13], landmarks[15]) : 0;
  features[FEATURE_COUNT - 1] = rightOk ? angleAt(landmarks[12], landmarks[14], landmarks[16]) : 0;

  if (features.some((value) => !Number.isFinite(value))) return null;
  return features;
}

export function createMlp(model) {
  if (!model || model.format !== 'posetrack-mlp') {
    throw new Error('Not a PoseTrack MLP model.');
  }

  const input = model.featureCount || FEATURE_COUNT;
  const hidden = model.hidden || 16;
  if (input !== FEATURE_COUNT) throw new Error('MLP feature count does not match.');

  const mean = Array.isArray(model.mean) && model.mean.length === input ? model.mean : new Array(input).fill(0);
  const std = Array.isArray(model.std) && model.std.length === input ? model.std : new Array(input).fill(1);
  const { w1, b1, w2, b2 } = model;

  return {
    predict(features) {
      if (!features || features.length !== input) return { pDown: 0.5, valid: false };

      const x = new Array(input);
      for (let i = 0; i < input; i += 1) {
        const s = std[i] || 1;
        x[i] = (features[i] - mean[i]) / s;
      }

      // Hidden layer: ReLU
      const h = new Array(hidden);
      for (let j = 0; j < hidden; j += 1) {
        let sum = b1[j];
        const offset = j * input;
        for (let i = 0; i < input; i += 1) {
          sum += w1[offset + i] * x[i];
        }
        h[j] = sum > 0 ? sum : 0;
      }

      // Output layer: 2 logits [up, down] (matches widpean training)
      let z0 = b2[0];
      let z1 = b2[1];
      for (let j = 0; j < hidden; j += 1) {
        z0 += w2[j * 2 + 0] * h[j];
        z1 += w2[j * 2 + 1] * h[j];
      }

      // Softmax
      const m = Math.max(z0, z1);
      const e0 = Math.exp(z0 - m);
      const e1 = Math.exp(z1 - m);
      const pDown = e1 / (e0 + e1);
      return { pDown: Number.isFinite(pDown) ? pDown : 0.5, valid: true };
    },
  };
}
