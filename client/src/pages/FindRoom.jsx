export default function FindRoom({ navigate, t }) {
  const handleRefreshRooms = () => {
    console.log('[FindRoom] Refresh Rooms clicked (placeholder)');
  };

  const handleJoinRoom = () => {
    console.log('[FindRoom] Join Room clicked (placeholder)');
    navigate('lobby');
  };

  const handleBack = () => {
    console.log('[FindRoom] Back clicked');
    navigate('home');
  };

  return (
    <section>
      <h1>{t('findRoomTitle')}</h1>

      <div>
        <button type="button" onClick={handleRefreshRooms}>
          {t('refreshRooms')}
        </button>
      </div>

      <div>
        <h2>{t('roomList')}</h2>
        <div aria-label="Room list container">
          <p>{t('noRoomsLoaded')}</p>
          <ul>
            <li>{t('exampleRoom')}</li>
          </ul>
        </div>
      </div>

      <div>
        <button type="button" onClick={handleJoinRoom}>
          {t('joinRoom')}
        </button>
        <button type="button" onClick={handleBack}>
          {t('back')}
        </button>
      </div>
    </section>
  );
}
