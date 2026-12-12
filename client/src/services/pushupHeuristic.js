/**
 * Push-up detection logic adapted from widpean (PoseTrack).
 * Used for: landmark metrics/pose validation + skeleton drawing.
 * Counting/phase is driven by Tiny MLP probability in the detector hook.
 */

export const HOLD_MS = 80;
export const MIN_REP_GAP_MS = 250;
export const GRACE_MS = 850;
export const HIP_OCCLUSION_MEMORY_MS = 2500;
export const ARM_VISIBILITY_MIN = 0.25;
export const AUX_VISIBILITY_MIN = 0.18;
export const SMOOTH_TAU_MS = 60;
export const SCALE_DECAY_TAU_MS = 3000;
export const DEFAULT_CONFIDENCE_PCT = 35;
export const MAX_CONSECUTIVE_ERRORS = 5;

export const UP_ANGLE_MIN = 152;
export const DOWN_ANGLE_MAX = 125;
export const MIRROR_MAX_DIFF = 70;
export const HANDS_BELOW_HIP_MIN = -0.18;
export const MAX_TORSO_VERTICAL_RATIO = 0.9;

export const ML_DOWN_THRESHOLD = 0.65;
export const ML_UP_THRESHOLD = 0.35;

export const POSE_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 7],
  [0, 4], [4, 5], [5, 6], [6, 8],
  [9, 10],
  [11, 12], [11, 13], [13, 15], [15, 17], [15, 19], [15, 21], [17, 19],
  [12, 14], [14, 16], [16, 18], [16, 20], [16, 22], [18, 20],
  [11, 23], [12, 24], [23, 24],
  [23, 25], [24, 26], [25, 27], [26, 28], [27, 29], [28, 30], [29, 31], [30, 32],
];

export function createPushupState() {
  return {
    count: 0,
    armed: false,
    downSince: 0,
    upSince: 0,
    lastRepAt: 0,
    invalidSince: 0,
    lastValidAt: 0,
    lastHipValidAt: 0,
    refScale: 0,
    smoothAngle: null,
    smoothProx: null,
    smoothPDown: null,
    avgAngle: null,
    prox: null,
    pDown: 0,
    isDown: false,
    isUp: false,
    mirrorOk: false,
    handsBelow: false,
    leftAngle: null,
    rightAngle: null,
    trackedArms: '',
    status: 'Get into push-up pose.',
  };
}

function isVisible(point, minVisibility = ARM_VISIBILITY_MIN) {
  return Boolean(point && (point.visibility ?? 1) >= minVisibility);
}

function toPixelPoint(point, width, height) {
  return {
    x: point.x * width,
    y: point.y * height,
    z: (point.z ?? 0) * width,
    visibility: point.visibility ?? 1,
  };
}

function midpoint(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function jointAngle(start, joint, end) {
  const startAngle = Math.atan2(start.y - joint.y, start.x - joint.x);
  const endAngle = Math.atan2(end.y - joint.y, end.x - joint.x);
  let difference = Math.abs(startAngle - endAngle) * (180 / Math.PI);
  if (difference > 180) difference = 360 - difference;
  return difference;
}

function getHeadAnchor(landmarks) {
  const earL = landmarks[7];
  const earR = landmarks[8];
  const nose = landmarks[0];
  const earLValid = isVisible(earL, AUX_VISIBILITY_MIN);
  const earRValid = isVisible(earR, AUX_VISIBILITY_MIN);

  if (earLValid && earRValid) return midpoint(earL, earR);
  if (earLValid) return earL;
  if (earRValid) return earR;
  if (isVisible(nose, AUX_VISIBILITY_MIN)) return nose;
  return null;
}

export function getPushupMetrics(landmarks, now, pushup, width, height) {
  const minDim = Math.min(width, height);

  const headRaw = getHeadAnchor(landmarks);
  if (!headRaw) return null;
  const head = toPixelPoint(headRaw, width, height);

  const lShoulderRaw = landmarks[11];
  const rShoulderRaw = landmarks[12];
  const lElbowRaw = landmarks[13];
  const rElbowRaw = landmarks[14];
  const lWristRaw = landmarks[15];
  const rWristRaw = landmarks[16];

  const leftArmValid =
    isVisible(lShoulderRaw, ARM_VISIBILITY_MIN) &&
    isVisible(lElbowRaw, ARM_VISIBILITY_MIN) &&
    isVisible(lWristRaw, ARM_VISIBILITY_MIN);
  const rightArmValid =
    isVisible(rShoulderRaw, ARM_VISIBILITY_MIN) &&
    isVisible(rElbowRaw, ARM_VISIBILITY_MIN) &&
    isVisible(rWristRaw, ARM_VISIBILITY_MIN);

  if (!leftArmValid && !rightArmValid) return null;

  const lShoulder = leftArmValid ? toPixelPoint(lShoulderRaw, width, height) : null;
  const lElbow = leftArmValid ? toPixelPoint(lElbowRaw, width, height) : null;
  const lWrist = leftArmValid ? toPixelPoint(lWristRaw, width, height) : null;

  const rShoulder = rightArmValid ? toPixelPoint(rShoulderRaw, width, height) : null;
  const rElbow = rightArmValid ? toPixelPoint(rElbowRaw, width, height) : null;
  const rWrist = rightArmValid ? toPixelPoint(rWristRaw, width, height) : null;

  const leftArmLengthPx = leftArmValid ? distance(lShoulder, lElbow) + distance(lElbow, lWrist) : 0;
  const rightArmLengthPx = rightArmValid ? distance(rShoulder, rElbow) + distance(rElbow, rWrist) : 0;

  const minArmPx = minDim * 0.04;
  const useLeft = leftArmValid && leftArmLengthPx >= minArmPx;
  const useRight = rightArmValid && rightArmLengthPx >= minArmPx;
  if (!useLeft && !useRight) return null;

  const armLengthPx = useLeft && useRight
    ? (leftArmLengthPx + rightArmLengthPx) / 2
    : (useLeft ? leftArmLengthPx : rightArmLengthPx);

  const shoulderWidthPx = useLeft && useRight ? distance(lShoulder, rShoulder) : 0;
  const shoulder = useLeft && useRight ? midpoint(lShoulder, rShoulder) : (useLeft ? lShoulder : rShoulder);

  const lHipRaw = landmarks[23];
  const rHipRaw = landmarks[24];
  const lHipValid = isVisible(lHipRaw, AUX_VISIBILITY_MIN);
  const rHipValid = isVisible(rHipRaw, AUX_VISIBILITY_MIN);
  const lHip = lHipValid ? toPixelPoint(lHipRaw, width, height) : null;
  const rHip = rHipValid ? toPixelPoint(rHipRaw, width, height) : null;
  const hip = lHip && rHip ? midpoint(lHip, rHip) : (lHip || rHip);

  const torsoLengthPx = hip ? distance(shoulder, hip) : 0;
  const baseScale = Math.max(shoulderWidthPx, torsoLengthPx * 0.85, armLengthPx * 0.72);
  if (baseScale < 12) return null;

  const previewScale = pushup.refScale
    ? Math.min(baseScale * 1.45, Math.max(baseScale, pushup.refScale * 0.9))
    : baseScale;

  const leftAngle = useLeft ? jointAngle(lShoulder, lElbow, lWrist) : null;
  const rightAngle = useRight ? jointAngle(rShoulder, rElbow, rWrist) : null;
  const avgAngle = useLeft && useRight ? (leftAngle + rightAngle) / 2 : (useLeft ? leftAngle : rightAngle);

  const headToWristPx = useLeft && useRight
    ? (distance(lWrist, head) + distance(rWrist, head)) / 2
    : (useLeft ? distance(lWrist, head) : distance(rWrist, head));

  const mirrorOk = useLeft && useRight ? Math.abs(leftAngle - rightAngle) <= MIRROR_MAX_DIFF : true;
  const wristY = useLeft && useRight ? (lWrist.y + rWrist.y) / 2 : (useLeft ? lWrist.y : rWrist.y);
  const handsNotOverhead = (wristY - shoulder.y) / previewScale >= -0.2;
  const headLevel = Math.abs(head.y - shoulder.y) / previewScale < 0.85;

  let handsBelow = false;
  let inPushupPose = false;
  let reason = '';

  if (hip) {
    const torsoVerticalRatio = (hip.y - shoulder.y) / previewScale;
    const notStanding = torsoVerticalRatio < MAX_TORSO_VERTICAL_RATIO;
    handsBelow = (wristY - hip.y) / previewScale >= HANDS_BELOW_HIP_MIN;

    if (!notStanding) {
      reason = 'Standing detected — get into push-up pose.';
    } else if (!handsBelow || !handsNotOverhead) {
      reason = 'Place hands on the floor below shoulder/hip level.';
    } else if (!headLevel) {
      reason = 'Keep your head aligned with your shoulders.';
    } else {
      inPushupPose = true;
      pushup.lastHipValidAt = now;
    }
  } else {
    const recentlyValid =
      pushup.armed ||
      (pushup.lastHipValidAt > 0 && now - pushup.lastHipValidAt <= HIP_OCCLUSION_MEMORY_MS);

    if (recentlyValid && handsNotOverhead && headLevel) {
      handsBelow = true;
      inPushupPose = true;
    } else {
      reason = 'Step back so hips are visible.';
    }
  }

  let scale = previewScale;
  if (inPushupPose) {
    const dt = pushup.lastValidAt ? Math.min(250, Math.max(1, now - pushup.lastValidAt)) : 33;
    if (!pushup.refScale) {
      pushup.refScale = baseScale;
    } else if (baseScale > pushup.refScale) {
      pushup.refScale = pushup.refScale * 0.65 + baseScale * 0.35;
    } else {
      const decay = 1 - Math.exp(-dt / SCALE_DECAY_TAU_MS);
      pushup.refScale += decay * (baseScale - pushup.refScale);
    }
    scale = Math.min(baseScale * 1.45, Math.max(baseScale, pushup.refScale * 0.9));
  }

  const prox = headToWristPx / scale;

  return {
    inPushupPose,
    reason,
    leftAngle,
    rightAngle,
    avgAngle,
    prox,
    mirrorOk,
    handsBelow,
    trackedArms: useLeft && useRight ? 'L+R' : (useLeft ? 'L' : 'R'),
  };
}

export function drawSkeleton(ctx, landmarks, width, height) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const lineWidth = Math.max(2, width * 0.004);
  const dotRadius = Math.max(3, width * 0.0055);

  for (const [startIndex, endIndex] of POSE_CONNECTIONS) {
    const start = landmarks[startIndex];
    const end = landmarks[endIndex];
    if (!start || !end) continue;
    const confidence = Math.min(start.visibility ?? 1, end.visibility ?? 1);
    if (confidence < 0.12) continue;
    ctx.globalAlpha = 0.3 + confidence * 0.7;
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.moveTo(start.x * width, start.y * height);
    ctx.lineTo(end.x * width, end.y * height);
    ctx.stroke();
  }

  for (let index = 0; index < landmarks.length; index += 1) {
    const point = landmarks[index];
    if (!point) continue;
    const confidence = point.visibility ?? 1;
    if (confidence < 0.12) continue;
    ctx.globalAlpha = 0.35 + confidence * 0.65;
    ctx.fillStyle = index >= 11 && index <= 22 ? '#fb7185' : '#a3e635';
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
    ctx.lineWidth = Math.max(1, width * 0.0015);
    ctx.beginPath();
    ctx.arc(point.x * width, point.y * height, dotRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
}
