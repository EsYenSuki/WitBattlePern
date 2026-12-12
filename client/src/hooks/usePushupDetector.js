import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_CONFIDENCE_PCT,
  GRACE_MS,
  HOLD_MS,
  MAX_CONSECUTIVE_ERRORS,
  MIN_REP_GAP_MS,
  ML_DOWN_THRESHOLD,
  ML_UP_THRESHOLD,
  SMOOTH_TAU_MS,
  createPushupState,
  drawSkeleton,
  getPushupMetrics,
} from '../services/pushupHeuristic.js';
import { createMlp, extractFeatures } from '../services/mlpClassifier.js';
import mlpModel from '../services/mlpModel.json';
import { getText } from '../i18n.js';

const MEDIAPIPE_POSE_VERSION = '0.5.1675469404';
const MEDIAPIPE_POSE_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/pose@${MEDIAPIPE_POSE_VERSION}`;
const MEDIAPIPE_POSE_JS = `${MEDIAPIPE_POSE_BASE}/pose.js`;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === 'true' || window.Pose) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.dataset.src = src;
    script.onload = () => {
      script.dataset.loaded = 'true';
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

async function ensurePoseLoaded() {
  if (typeof window.Pose === 'function') return;
  await loadScript(MEDIAPIPE_POSE_JS);
  if (typeof window.Pose !== 'function') {
    throw new Error('MediaPipe Pose did not initialize.');
  }
}

function describeCameraError(error, lang) {
  const name = error?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return lang === 'th' ? 'ถูกปฏิเสธการใช้กล้อง โปรดอนุญาตแล้วโหลดหน้าใหม่' : 'Camera permission denied. Allow camera access and reload.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return lang === 'th' ? 'ไม่พบกล้อง' : 'No camera found.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return lang === 'th' ? 'กล้องถูกใช้งานอยู่หรือเปิดไม่สำเร็จ ปิดแอปอื่นที่ใช้กล้องแล้วลองใหม่' : 'Camera is busy or could not be started. Close other apps using the camera and reload.';
  }
  if (name === 'OverconstrainedError') {
    return lang === 'th' ? 'อุปกรณ์นี้ไม่รองรับการตั้งค่ากล้องที่ร้องขอ' : 'Requested camera settings are not supported on this device.';
  }
  if (name === 'SecurityError') {
    return lang === 'th' ? 'เบราว์เซอร์บล็อกการเข้าถึงกล้อง (ใช้ localhost/HTTPS)' : 'Camera access blocked by browser security settings (use localhost/HTTPS).';
  }
  return error?.message || String(error);
}

function translateReason(reason, lang) {
  const t = (key) => getText(lang, key);
  switch (reason) {
    case 'Standing detected — get into push-up pose.':
      return t('statusStanding');
    case 'Place hands on the floor below shoulder/hip level.':
      return t('statusHands');
    case 'Keep your head aligned with your shoulders.':
      return t('statusHead');
    case 'Step back so hips are visible.':
      return t('statusHips');
    case 'Waiting for push-up pose.':
      return t('statusWaitingPose');
    default:
      return reason || t('statusWaitingPose');
  }
}

/**
 * One-side camera -> MediaPipe Pose -> Tiny MLP -> push-up count.
 * No options. Fixed configuration.
 */
export function usePushupDetector(lang = 'en') {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const poseRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const previewRafRef = useRef(null);
  const runningRef = useRef(false);
  const pushupRef = useRef(createPushupState());
  const consecutiveErrorsRef = useRef(0);
  const classifierRef = useRef(null);
  const langRef = useRef(lang);

  const [count, setCount] = useState(0);
  const [statusKey, setStatusKey] = useState({ key: 'statusStarting' });
  const [pDown, setPDown] = useState(0);

  // Keep latest lang for async callbacks without restarting detector.
  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const tr = (key, fallback) => getText(langRef.current, key) || fallback || key;

  useEffect(() => {
    let cancelled = false;

    const setStatus = (value) => {
      // value can be a translation key string or {key, detail}
      if (typeof value === 'string') {
        setStatusKey({ key: value });
      } else {
        setStatusKey(value);
      }
    };

    // Create classifier once.
    if (!classifierRef.current) {
      try {
        classifierRef.current = createMlp(mlpModel);
      } catch (err) {
        console.error('[pushup-detector] MLP load failed', err);
        setStatus({ text: `${getText(langRef.current, 'statusError')}: ${err?.message || err}` });
        return () => {};
      }
    }

    const stopPreviewLoop = () => {
      if (previewRafRef.current !== null) {
        cancelAnimationFrame(previewRafRef.current);
        previewRafRef.current = null;
      }
    };

    const stop = () => {
      runningRef.current = false;
      stopPreviewLoop();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      }
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          try { track.stop(); } catch { /* ignore */ }
        }
        streamRef.current = null;
      }
      const pose = poseRef.current;
      poseRef.current = null;
      if (pose) {
        try { pose.close(); } catch { /* ignore */ }
      }
    };

    const drawFrame = (landmarks) => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas || !video) return;

      const width = video.videoWidth || 640;
      const height = video.videoHeight || 480;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);
      if (landmarks && landmarks.length) {
        drawSkeleton(ctx, landmarks, width, height);
      }
    };

    const startPreviewLoop = () => {
      stopPreviewLoop();
      const tick = () => {
        if (cancelled || runningRef.current) return;
        drawFrame(null);
        previewRafRef.current = requestAnimationFrame(tick);
      };
      tick();
    };

    const formatRepStatus = (n) => {
      const l = langRef.current;
      const word = n === 1 ? getText(l, 'statusRepCountOne') : getText(l, 'statusRepCount');
      if (l === 'th') return `${n} ${word}`;
      return `${n} ${n === 1 ? 'rep' : 'reps'}`;
    };

    const updateCounterFromProbability = (probDown, metrics, now, pushup) => {
      if (!metrics || !metrics.inPushupPose || !Number.isFinite(probDown)) {
        pushup.isDown = false;
        pushup.isUp = false;
        if (!pushup.invalidSince) pushup.invalidSince = now;
        if (now - pushup.invalidSince > GRACE_MS) {
          pushup.armed = false;
          pushup.downSince = 0;
          pushup.upSince = 0;
          pushup.smoothPDown = null;
          pushup.pDown = 0;
          pushup.status = { text: translateReason(metrics?.reason, langRef.current) };
        }
        return;
      }

      const dt = pushup.lastValidAt ? Math.min(250, Math.max(1, now - pushup.lastValidAt)) : 33;
      pushup.lastValidAt = now;
      pushup.invalidSince = 0;

      const alpha = pushup.smoothPDown == null ? 1 : 1 - Math.exp(-dt / SMOOTH_TAU_MS);
      pushup.smoothPDown = pushup.smoothPDown == null
        ? probDown
        : pushup.smoothPDown + alpha * (probDown - pushup.smoothPDown);
      pushup.pDown = pushup.smoothPDown;

      const down = pushup.pDown >= ML_DOWN_THRESHOLD;
      const up = pushup.pDown <= ML_UP_THRESHOLD;
      pushup.isDown = down;
      pushup.isUp = up;

      if (down) {
        if (!pushup.downSince) pushup.downSince = now;
        if (!pushup.armed && now - pushup.downSince >= HOLD_MS) {
          pushup.armed = true;
          pushup.upSince = 0;
        }
      } else {
        pushup.downSince = 0;
      }

      if (up && pushup.armed) {
        if (!pushup.upSince) pushup.upSince = now;
        if (now - pushup.upSince >= HOLD_MS && now - pushup.lastRepAt >= MIN_REP_GAP_MS) {
          pushup.count += 1;
          pushup.armed = false;
          pushup.downSince = 0;
          pushup.upSince = 0;
          pushup.lastRepAt = now;
          pushup.status = { text: formatRepStatus(pushup.count) };
          return;
        }
      } else {
        pushup.upSince = 0;
      }

      if (down) {
        pushup.status = { key: pushup.armed ? 'statusBottomHeld' : 'statusBottomHold' };
      } else if (up && pushup.armed) {
        pushup.status = { key: 'statusTopHold' };
      } else if (pushup.armed) {
        pushup.status = { key: 'statusArmed' };
      } else {
        pushup.status = { key: 'statusGoDownUp' };
      }
    };

    const onResults = (results) => {
      if (!runningRef.current || cancelled) return;
      consecutiveErrorsRef.current = 0;

      const landmarks = results.poseLandmarks;
      drawFrame(landmarks);

      const now = performance.now();
      const video = videoRef.current;
      const width = video?.videoWidth || 640;
      const height = video?.videoHeight || 480;
      const pushup = pushupRef.current;
      const classifier = classifierRef.current;

      if (!landmarks || !landmarks.length || !classifier) {
        pushup.smoothPDown = null;
        pushup.pDown = 0;
        setPDown(0);
        updateCounterFromProbability(NaN, null, now, pushup);
        setStatus(pushup.status || { key: 'statusNoBody' });
        return;
      }

      const metrics = getPushupMetrics(landmarks, now, pushup, width, height);
      const features = extractFeatures(landmarks);
      const prediction = features ? classifier.predict(features) : { pDown: NaN, valid: false };
      const probDown = prediction.valid ? prediction.pDown : NaN;

      const displayProb = Number.isFinite(probDown) && metrics?.inPushupPose ? probDown : 0;
      updateCounterFromProbability(probDown, metrics, now, pushup);
      setPDown(displayProb);
      setCount((prev) => (prev === pushup.count ? prev : pushup.count));
      setStatus(pushup.status || { key: 'statusTracking' });
    };

    const detectFrame = async () => {
      if (!runningRef.current || cancelled) return;

      const video = videoRef.current;
      const pose = poseRef.current;
      try {
        if (video && pose && video.readyState >= 2 && video.videoWidth > 0) {
          await pose.send({ image: video });
        }
      } catch (err) {
        consecutiveErrorsRef.current += 1;
        console.warn('[pushup-detector] frame error', err);
        if (consecutiveErrorsRef.current >= MAX_CONSECUTIVE_ERRORS) {
          setStatus({ text: `${getText(langRef.current, 'statusTrackingStopped')}: ${err?.message || err}` });
          runningRef.current = false;
          return;
        }
      }

      if (runningRef.current && !cancelled) {
        rafRef.current = requestAnimationFrame(detectFrame);
      }
    };

    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error(langRef.current === 'th'
            ? 'เบราว์เซอร์นี้ไม่รองรับกล้อง ใช้ localhost/HTTPS'
            : 'Camera API not available. Use localhost/HTTPS and a supported browser.');
        }

        setStatus('statusRequestingCamera');
        console.log('[pushup-detector] requesting getUserMedia');
        const cameraRequest = navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: 'user' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });
        const waitingTimer = setTimeout(() => {
          if (!cancelled) setStatus('statusWaitingCamera');
        }, 5000);
        let stream;
        try {
          stream = await cameraRequest;
        } finally {
          clearTimeout(waitingTimer);
        }
        console.log('[pushup-detector] getUserMedia resolved');
        if (cancelled) {
          for (const track of stream.getTracks()) track.stop();
          return;
        }
        streamRef.current = stream;

        const video = videoRef.current;
        if (!video) throw new Error('Video element not ready.');
        video.srcObject = stream;
        video.muted = true;
        video.playsInline = true;

        setStatus('statusStartingVideo');
        await video.play();
        startPreviewLoop();

        setStatus('statusLoadingModel');
        await ensurePoseLoaded();
        if (cancelled) return;

        setStatus('statusInitializing');
        const pose = new window.Pose({
          locateFile: (file) => `${MEDIAPIPE_POSE_BASE}/${file}`,
        });
        poseRef.current = pose;
        pose.onResults(onResults);
        await pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          minDetectionConfidence: DEFAULT_CONFIDENCE_PCT / 100,
          minTrackingConfidence: 0.2,
        });

        if (cancelled) return;
        stopPreviewLoop();
        runningRef.current = true;
        consecutiveErrorsRef.current = 0;
        setStatus('statusReady');
        detectFrame();
      } catch (err) {
        if (cancelled) return;
        console.error('[pushup-detector] start failed', err);
        const raw = String(err?.message || err);
        if (raw.includes('Failed to load') || raw.includes('fetch')) {
          setStatus({ text: `${getText(langRef.current, 'statusModelLoadError')}: ${err?.message || err}. ${getText(langRef.current, 'statusCheckInternet')}` });
        } else {
          setStatus({ text: `${getText(langRef.current, 'statusError')}: ${describeCameraError(err, langRef.current)}` });
        }
        stop();
      }
    };

    start();
    return () => {
      cancelled = true;
      stop();
    };
  }, []); // run once; language updates via langRef

  // Resolve status for current language.
  let status = '';
  if (typeof statusKey === 'string') {
    status = getText(lang, statusKey);
  } else if (statusKey?.text) {
    status = statusKey.text;
  } else if (statusKey?.key) {
    status = getText(lang, statusKey.key);
  } else {
    status = getText(lang, 'statusStarting');
  }

  return { videoRef, canvasRef, count, status, pDown };
}
