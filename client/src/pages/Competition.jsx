import { usePushupDetector } from '../hooks/usePushupDetector.js';

export default function Competition({ navigate, displayName, t, lang }) {
  const { videoRef, canvasRef, count, status, pDown } = usePushupDetector(lang);
  const percent = Math.max(0, Math.min(100, Math.round((pDown || 0) * 100)));

  const handleLeaveCompetition = () => {
    console.log('[Competition] Leave Competition clicked');
    navigate('home');
  };

  return (
    <section>
      <h1>{t('competitionTitle')}</h1>

      <div>
        <p>{t('player')}: {displayName || (lang === 'th' ? 'คุณ' : 'You')}</p>
        <p>{t('pushups')}: <strong>{count}</strong></p>
        <p>{t('status')}: {status}</p>
      </div>

      <div style={{ width: '640px', maxWidth: '100%' }}>
        <p>{t('downProbability')}: {percent}%</p>
        <div style={{ width: '100%', height: '16px', border: '1px solid #000' }}>
          <div style={{ width: `${percent}%`, height: '100%', background: 'green' }} />
        </div>
      </div>

      <div style={{ position: 'relative', display: 'inline-block', marginTop: '8px' }}>
        <video ref={videoRef} playsInline muted autoPlay />
        <canvas
          ref={canvasRef}
          width="640"
          height="480"
          style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
        />
      </div>

      <div>
        <button type="button" onClick={handleLeaveCompetition}>
          {t('leaveCompetition')}
        </button>
      </div>
    </section>
  );
}
