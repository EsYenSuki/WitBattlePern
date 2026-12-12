export const LANGS = {
  en: 'en',
  th: 'th',
};

export const translations = {
  en: {
    appName: 'Push Battle (Skeleton)',
    currentPage: 'Current page',
    language: 'Language',
    toggleLanguage: 'ไทย',

    // Home
    homeTitle: 'Witpern Battle',
    username: 'Username',
    usernamePlaceholder: 'Enter your Username',
    createRoom: 'Create Room',
    findRoom: 'Find Room',

    // Find Room
    findRoomTitle: 'Find Room',
    refreshRooms: 'Refresh Rooms',
    roomList: 'Room List',
    noRoomsLoaded: 'No rooms loaded (placeholder).',
    exampleRoom: 'Example Room (placeholder)',
    joinRoom: 'Join Room',
    back: 'Back',

    // Create Room
    createRoomTitle: 'Create Room',
    roomName: 'Room name',
    roomNamePlaceholder: 'Enter room name',
    roomDuration: 'Room duration (minutes)',
    roomDurationPlaceholder: 'e.g. 2',
    create: 'Create',
    cancel: 'Cancel',

    // Lobby
    lobbyTitle: 'Lobby',
    roomId: 'Room ID',
    copyRoomId: 'Copy Room ID',
    players: 'Players',
    you: 'you',
    notReady: 'not ready (placeholder)',
    waitingForOpponent: 'Waiting for opponent... (placeholder)',
    ready: 'Ready',
    leaveRoom: 'Leave Room',
    startCompetition: 'Start Competition',

    // Competition
    competitionTitle: 'Competition',
    player: 'Player',
    pushups: 'Push-ups',
    status: 'Status',
    downProbability: 'Down probability (Tiny MLP)',
    leaveCompetition: 'Leave Competition',

    // Results
    resultsTitle: 'Results',
    winner: 'Winner',
    winnerPlaceholder: 'TBD (placeholder)',
    finalScores: 'Final Scores',
    opponent: 'Opponent',
    playAgain: 'Play Again',
    backToHome: 'Back to Home',

    // Detector statuses
    statusStarting: 'Starting...',
    statusRequestingCamera: 'Requesting camera access... (allow the browser/OS camera prompt)',
    statusWaitingCamera: 'Still waiting for camera access... Check the browser permission prompt or camera privacy settings.',
    statusStartingVideo: 'Starting video...',
    statusLoadingModel: 'Loading pose model (CDN)...',
    statusInitializing: 'Initializing pose detector...',
    statusReady: 'Get into push-up pose.',
    statusNoBody: 'No body detected.',
    statusTracking: 'Tracking...',
    statusTrackingStopped: 'Tracking stopped',
    statusError: 'Error',
    statusModelLoadError: 'Error loading pose model',
    statusCheckInternet: 'Check internet/CDN access.',
    statusWaitingPose: 'Waiting for push-up pose.',
    statusStanding: 'Standing detected — get into push-up pose.',
    statusHands: 'Place hands on the floor below shoulder/hip level.',
    statusHead: 'Keep your head aligned with your shoulders.',
    statusHips: 'Step back so hips are visible.',
    statusBottomHold: 'Hold bottom.',
    statusBottomHeld: 'Bottom held. Push up.',
    statusTopHold: 'Hold top to count rep.',
    statusArmed: 'Armed. Push up.',
    statusGoDownUp: 'Go down then up.',
    statusRepCount: 'reps',
    statusRepCountOne: 'rep',
  },
  th: {
    appName: 'Push Battle (โครงระบบ)',
    currentPage: 'หน้าปัจจุบัน',
    language: 'ภาษา',
    toggleLanguage: 'English',

    // Home
    homeTitle: 'Witpern Battle',
    username: 'ชื่อผู้ใช้',
    usernamePlaceholder: 'กรอกชื่อผู้ใช้ของคุณ',
    createRoom: 'สร้างห้อง',
    findRoom: 'ค้นหาห้อง',

    // Find Room
    findRoomTitle: 'ค้นหาห้อง',
    refreshRooms: 'รีเฟรชรายการห้อง',
    roomList: 'รายการห้อง',
    noRoomsLoaded: 'ยังไม่มีรายการห้อง (ตัวอย่าง)',
    exampleRoom: 'ห้องตัวอย่าง (ตัวอย่าง)',
    joinRoom: 'เข้าร่วมห้อง',
    back: 'ย้อนกลับ',

    // Create Room
    createRoomTitle: 'สร้างห้อง',
    roomName: 'ชื่อห้อง',
    roomNamePlaceholder: 'กรอกชื่อห้อง',
    roomDuration: 'ระยะเวลาแข่งขัน (นาที)',
    roomDurationPlaceholder: 'เช่น 2',
    create: 'สร้าง',
    cancel: 'ยกเลิก',

    // Lobby
    lobbyTitle: 'ล็อบบี้',
    roomId: 'รหัสห้อง',
    copyRoomId: 'คัดลอกรหัสห้อง',
    players: 'ผู้เล่น',
    you: 'คุณ',
    notReady: 'ยังไม่พร้อม (ตัวอย่าง)',
    waitingForOpponent: 'กำลังรอคู่แข่ง... (ตัวอย่าง)',
    ready: 'พร้อม',
    leaveRoom: 'ออกจากห้อง',
    startCompetition: 'เริ่มแข่งขัน',

    // Competition
    competitionTitle: 'การแข่งขัน',
    player: 'ผู้เล่น',
    pushups: 'จำนวนวิดพื้น',
    status: 'สถานะ',
    downProbability: 'ความน่าจะเป็นท่าลง (Tiny MLP)',
    leaveCompetition: 'ออกจากการแข่งขัน',

    // Results
    resultsTitle: 'ผลการแข่งขัน',
    winner: 'ผู้ชนะ',
    winnerPlaceholder: 'รอผล (ตัวอย่าง)',
    finalScores: 'คะแนนสรุป',
    opponent: 'คู่แข่ง',
    playAgain: 'เล่นอีกครั้ง',
    backToHome: 'กลับหน้าแรก',

    // Detector statuses
    statusStarting: 'กำลังเริ่ม...',
    statusRequestingCamera: 'กำลังขอสิทธิ์กล้อง... (โปรดอนุญาตการเข้าถึงกล้อง)',
    statusWaitingCamera: 'ยังรอการอนุญาตกล้อง... ตรวจสอบหน้าต่างขอสิทธิ์หรือการตั้งค่าความเป็นส่วนตัวของกล้อง',
    statusStartingVideo: 'กำลังเริ่มวิดีโอ...',
    statusLoadingModel: 'กำลังโหลดโมเดลท่าทาง (CDN)...',
    statusInitializing: 'กำลังเริ่มตัวตรวจจับท่าทาง...',
    statusReady: 'เข้าสู่ท่าวิดพื้นให้พร้อม',
    statusNoBody: 'ไม่พบบุคคลในกล้อง',
    statusTracking: 'กำลังติดตาม...',
    statusTrackingStopped: 'หยุดติดตาม',
    statusError: 'ข้อผิดพลาด',
    statusModelLoadError: 'โหลดโมเดลท่าทางไม่สำเร็จ',
    statusCheckInternet: 'ตรวจสอบอินเทอร์เน็ตหรือการเข้าถึง CDN',
    statusWaitingPose: 'รอท่าวิดพื้น...',
    statusStanding: 'ตรวจพบว่ากำลังยืน — กรุณาลงไปอยู่ในท่าวิดพื้น',
    statusHands: 'วางมือบนพื้นให้อยู่ต่ำกว่าระดับไหล่/สะโพก',
    statusHead: 'จัดศีรษะให้ตรงกับแนวไหล่',
    statusHips: 'ถอยหลังเล็กน้อยเพื่อให้กล้องเห็นสะโพก',
    statusBottomHold: 'ค้างท่าล่างไว้',
    statusBottomHeld: 'ค้างท่าล่างแล้ว ดันตัวขึ้น',
    statusTopHold: 'ค้างท่าบนเพื่อนับครั้ง',
    statusArmed: 'พร้อมนับแล้ว ดันตัวขึ้น',
    statusGoDownUp: 'ลงแล้วดันขึ้น',
    statusRepCount: 'ครั้ง',
    statusRepCountOne: 'ครั้ง',
  },
};

export function getText(lang, key) {
  return translations[lang]?.[key] ?? translations.en[key] ?? key;
}
