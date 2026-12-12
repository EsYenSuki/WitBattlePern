export default function Home({ navigate, displayName, setDisplayName, t }) {
  const handleCreateRoomClick = () => {
    console.log('[Home] Create Room clicked', { displayName });
    navigate('createRoom');
  };

  const handleFindRoomClick = () => {
    console.log('[Home] Find Room clicked', { displayName });
    navigate('findRoom');
  };

  return (
    <section>
      <h1>{t('homeTitle')}</h1>

      <div>
        <label htmlFor="display-name">{t('username')}</label>
        <div>
          <input
            id="display-name"
            type="text"
            name="displayName"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder={t('usernamePlaceholder')}
          />
        </div>
      </div>

      <div>
        <button type="button" onClick={handleCreateRoomClick}>
          {t('createRoom')}
        </button>
        <button type="button" onClick={handleFindRoomClick}>
          {t('findRoom')}
        </button>
      </div>
    </section>
  );
}
