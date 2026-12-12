export default function CreateRoom({ navigate, roomContext, setRoomContext, t }) {
  const handleRoomNameChange = (e) => {
    setRoomContext((prev) => ({ ...prev, roomName: e.target.value }));
  };

  const handleDurationChange = (e) => {
    setRoomContext((prev) => ({ ...prev, durationMinutes: e.target.value }));
  };

  const handleCreate = () => {
    console.log('[CreateRoom] Create clicked (placeholder)', roomContext);
    setRoomContext((prev) => ({
      ...prev,
      roomId: prev.roomId || 'room-placeholder-id',
    }));
    navigate('lobby');
  };

  const handleCancel = () => {
    console.log('[CreateRoom] Cancel clicked');
    navigate('home');
  };

  return (
    <section>
      <h1>{t('createRoomTitle')}</h1>

      <div>
        <label htmlFor="room-name">{t('roomName')}</label>
        <div>
          <input
            id="room-name"
            type="text"
            name="roomName"
            value={roomContext.roomName}
            onChange={handleRoomNameChange}
            placeholder={t('roomNamePlaceholder')}
          />
        </div>
      </div>

      <div>
        <label htmlFor="room-duration">{t('roomDuration')}</label>
        <div>
          <input
            id="room-duration"
            type="number"
            name="durationMinutes"
            min="1"
            value={roomContext.durationMinutes}
            onChange={handleDurationChange}
            placeholder={t('roomDurationPlaceholder')}
          />
        </div>
      </div>

      <div>
        <button type="button" onClick={handleCreate}>
          {t('create')}
        </button>
        <button type="button" onClick={handleCancel}>
          {t('cancel')}
        </button>
      </div>
    </section>
  );
}
