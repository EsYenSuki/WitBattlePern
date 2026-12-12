import { useState } from 'react';
import Home from './pages/Home.jsx';
import FindRoom from './pages/FindRoom.jsx';
import CreateRoom from './pages/CreateRoom.jsx';
import Lobby from './pages/Lobby.jsx';
import Competition from './pages/Competition.jsx';
import Results from './pages/Results.jsx';
import { getText, LANGS } from './i18n.js';

const PAGES = {
  home: 'home',
  findRoom: 'findRoom',
  createRoom: 'createRoom',
  lobby: 'lobby',
  competition: 'competition',
  results: 'results',
};

export default function App() {
  const [currentPage, setCurrentPage] = useState(PAGES.home);
  const [displayName, setDisplayName] = useState('');
  const [lang, setLang] = useState(LANGS.en);
  const [roomContext, setRoomContext] = useState({
    roomId: '',
    roomName: '',
    durationMinutes: '',
  });

  const t = (key) => getText(lang, key);

  const toggleLanguage = () => {
    setLang((prev) => (prev === LANGS.en ? LANGS.th : LANGS.en));
  };

  const navigate = (page) => {
    // Simple state-based navigation for the skeleton.
    setCurrentPage(page);
    console.log('[nav] navigate to:', page);
  };

  const sharedProps = {
    navigate,
    displayName,
    setDisplayName,
    roomContext,
    setRoomContext,
    lang,
    t,
  };

  return (
    <main>
      <header>
        <p>{t('appName')}</p>
        <p>{t('currentPage')}: {currentPage}</p>
        <button type="button" onClick={toggleLanguage}>
          {t('toggleLanguage')}
        </button>
        <hr />
      </header>

      {currentPage === PAGES.home && <Home {...sharedProps} />}
      {currentPage === PAGES.findRoom && <FindRoom {...sharedProps} />}
      {currentPage === PAGES.createRoom && <CreateRoom {...sharedProps} />}
      {currentPage === PAGES.lobby && <Lobby {...sharedProps} />}
      {currentPage === PAGES.competition && <Competition {...sharedProps} />}
      {currentPage === PAGES.results && <Results {...sharedProps} />}
    </main>
  );
}
