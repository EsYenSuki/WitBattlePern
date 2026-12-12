export default function Lobby({ navigate, roomContext, displayName, t }) {
  const roomId = roomContext.roomId || 'room-placeholder-id';

  const handleCopyRoomId = async () => {
    console.log('[Lobby] Copy Room ID clicked', { roomId });
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(roomId);
        console.log('[Lobby] Room ID copied (best-effort placeholder)');
      } else {
        console.log('[Lobby] Clipboard API unavailable (placeholder)');
      }
    } catch (err) {
      console.log('[Lobby] Copy failed (placeholder)', err);
    }
  };

  const handleReady = () => {
    console.log('[Lobby] Ready clicked (placeholder)', { roomId, displayName });
  };

  const handleLeaveRoom = () => {
    console.log('[Lobby] Leave Room clicked (placeholder)', { roomId });
    navigate('home');
  };

  const handleStartCompetition = () => {
    console.log('[Lobby] Start Competition clicked (placeholder)', { roomId });
    navigate('competition');
  };

  return (
    <section>
      <h1>{t('lobbyTitle')}</h1>

      <div>
        <p>{t('roomId')}: <strong>{roomId}</strong></p>
        <button type="button" onClick={handleCopyRoomId}>
          {t('copyRoomId')}
        </button>
      </div>

      <div>
        <h2>{t('players')}</h2>
        <ul aria-label="Player list">
          <li>{displayName || 'Player 1'} ({t('you')}) - {t('notReady')}</li>
          <li>{t('waitingForOpponent')}</li>
        </ul>
      </div>

      <div>
        <button type="button" onClick={handleReady}>
          {t('ready')}
        </button>
        <button type="button" onClick={handleLeaveRoom}>
          {t('leaveRoom')}
        </button>
        <button type="button" onClick={handleStartCompetition}>
          {t('startCompetition')}
        </button>
      </div>
    </section>
  );
}
