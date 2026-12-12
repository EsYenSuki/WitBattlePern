export default function Results({ navigate, displayName, t }) {
  const handlePlayAgain = () => {
    console.log('[Results] Play Again clicked (placeholder)');
    navigate('lobby');
  };

  const handleBackToHome = () => {
    console.log('[Results] Back to Home clicked');
    navigate('home');
  };

  return (
    <section>
      <h1>{t('resultsTitle')}</h1>

      <div>
        <h2>{t('winner')}</h2>
        <p>{t('winner')}: <strong>{t('winnerPlaceholder')}</strong></p>
      </div>

      <div>
        <h2>{t('finalScores')}</h2>
        <p>{displayName || 'Player 1'}: <strong>0</strong></p>
        <p>{t('opponent')}: <strong>0</strong></p>
      </div>

      <div>
        <button type="button" onClick={handlePlayAgain}>
          {t('playAgain')}
        </button>
        <button type="button" onClick={handleBackToHome}>
          {t('backToHome')}
        </button>
      </div>
    </section>
  );
}
