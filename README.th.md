# Push Battle (Witpern) - ภาษาไทย

[English Version](./README.md)

Push Battle คือเว็บแอปสำหรับ **แข่งขันวิดพื้น 1 ต่อ 1**

ผู้เล่นสองคนสามารถสร้างหรือเข้าร่วมห้องเพื่อแข่งขันแบบเรียลไทม์ได้ โดยใช้กล้องของตัวเอง และระบบใช้ **AI ตรวจจับท่าทาง** (MediaPipe + โมเดล Tiny MLP) เพื่อจดจำการเคลื่อนไหวของท่าวิดพื้นและนับจำนวนครั้งอัตโนมัติ ระหว่างแข่งขันจะแสดงคะแนนและเวลาแบบสด เห็นคู่แข่งผ่านวิดีโอเรียลไทม์ และแสดงผู้ชนะเมื่อจบแมตช์


---

## ตอนนี้อะไรใช้งานได้แล้ว

### ใช้งานได้
- เปลี่ยนหน้าพื้นฐานในแอป React (สลับหน้าด้วย state)
- ปุ่มสลับภาษา English/Thai
- หน้า Competition เปิดกล้องได้
- ตรวจจับจุดท่าทางด้วย MediaPipe Pose
- คำนวณความน่าจะเป็นท่าลงด้วย Tiny MLP
- นับวิดพื้นอัตโนมัติ
- แสดง skeleton ทับบนวิดีโอกล้อง
- โครง backend พื้นฐาน (Express routes + Socket.IO event handlers แบบ log)

### ยังไม่ทำ (ยังเป็น placeholder)
- ระบบสร้างห้อง/เข้าห้องจริง
- ซิงก์ผู้เล่นหลายคนแบบเรียลไทม์จริง
- วิดีโอคอล WebRTC ระหว่างผู้เล่น 2 คนจริง
- ซิงก์คะแนนระหว่างผู้เล่น
- ระบบล็อกอิน/สมัครสมาชิก
- ฐานข้อมูล
- กติกาเกม/จับเวลาแบบสมบูรณ์

---

## เทคโนโลยีที่ใช้

- **Frontend:** React + Vite (JavaScript)
- **Backend:** Node.js + Express
- **Realtime (เตรียมไว้):** Socket.IO
- **Video call (เตรียมไว้):** WebRTC signaling placeholders
- **Pose detection:** MediaPipe Pose (โหลดจาก CDN ในเบราว์เซอร์)
- **Push-up classifier:** Tiny MLP model (`client/src/services/mlpModel.json`)

ไม่มี UI framework และไม่มีฐานข้อมูล

---

## โครงสร้างโปรเจกต์

```text
.
├── client/                      # React frontend (Vite)
│   ├── src/
│   │   ├── pages/               # หน้าเว็บต่างๆ (Home, Lobby, Competition ฯลฯ)
│   │   ├── hooks/               # React hooks (กล้อง + pose + นับวิดพื้น)
│   │   ├── services/            # โมดูล logic เล็กๆ (socket, MLP, helper)
│   │   ├── i18n.js              # ข้อความภาษาอังกฤษ/ไทย
│   │   ├── App.jsx              # สลับหน้า + ปุ่มเปลี่ยนภาษา
│   │   └── main.jsx
│   └── vite.config.js
├── server/                      # Express + Socket.IO backend skeleton
│   └── src/
│       ├── routes/              # HTTP API routes (placeholder)
│       ├── socket/              # Socket.IO event handlers (placeholder)
│       ├── webrtc/              # WebRTC signaling handlers (placeholder)
│       └── index.js
├── README.md
├── README.th.md
├── CONTRIBUTING.md
└── agent.md
```

---

## วิธีรันโปรเจกต์ (พัฒนาในเครื่อง)

### 1) ติดตั้ง Node.js
แนะนำ Node.js เวอร์ชันใหม่ (Node 18+ ขึ้นไป)

### 2) ติดตั้ง dependencies

รันที่โฟลเดอร์หลักของโปรเจกต์:

```bash
npm run install:all
```

คำสั่งนี้จะติดตั้ง dependencies ของ root และ client

### 3) เปิด frontend + backend

```bash
npm run dev
```

จะเปิด:
- Frontend (Vite): `http://localhost:5173`
- Backend (Express): `http://localhost:3000`

จากนั้นเปิดลิงก์ frontend ในเบราว์เซอร์

---

## วิธีลองใช้งานเดโม

1. เปิด `http://localhost:5173`
2. กดปุ่มเปลี่ยนภาษาเป็น `ไทย` หรือ `English` ได้
3. ไปที่หน้า **Competition**
4. อนุญาตการใช้กล้องเมื่อเบราว์เซอร์ถาม
5. รอโหลดโมเดล pose
6. เข้าไปอยู่ในท่าวิดพื้นให้กล้องเห็นร่างกาย
7. เริ่มวิดพื้น แอปจะ:
   - วาดจุด/เส้น skeleton บนวิดีโอ
   - แสดง "ความน่าจะเป็นท่าลง" (Tiny MLP)
   - เพิ่มจำนวนครั้งวิดพื้นอัตโนมัติ

### ถ้ากล้อง/โมเดลไม่ทำงาน
- ตรวจว่าเปิดผ่าน `http://localhost:5173` (หรือ HTTPS) เพราะกล้องต้องใช้ secure context
- อนุญาตสิทธิ์กล้องในเบราว์เซอร์
- ปิดแอปอื่นที่ใช้กล้องอยู่
- ตรวจสอบอินเทอร์เน็ต (ไฟล์ MediaPipe pose โหลดจาก CDN)
- เปิด DevTools Console เพื่อดู error

---

## ไฟล์สำคัญสำหรับระบบนับวิดพื้น

ถ้าจะปรับปรุงการตรวจจับวิดพื้น ให้เริ่มดูที่:

- `client/src/pages/Competition.jsx`
  - UI ของหน้าแข่งขัน (วิดีโอ, canvas overlay, ตัวนับ, แถบ probability)
- `client/src/hooks/usePushupDetector.js`
  - เปิด/ปิดกล้อง
  - โหลด MediaPipe Pose
  - ลูปประมวลผลแต่ละเฟรม
  - แปลงค่า probability จาก Tiny MLP -> การนับครั้ง
  - ข้อความสถานะ
- `client/src/services/mlpClassifier.js`
  - โค้ดแยก feature + ทำนายผล Tiny MLP
- `client/src/services/mlpModel.json`
  - ข้อมูลโมเดล Tiny MLP ที่เทรนไว้
- `client/src/services/pushupHeuristic.js`
  - ฟังก์ชันคำนวณท่าทาง/ตรวจความถูกต้องของ pose/วาด skeleton

---

## การร่วมพัฒนา (Contributing)

ยินดีรับคนมาช่วยพัฒนา โดยเฉพาะงานเล็กๆ

- อ่าน [`CONTRIBUTING.md`](./CONTRIBUTING.th.md) สำหรับคู่มือแบบเข้าใจง่าย
- อ่าน [`agent.md`](./agent.md) ถ้าคุณใช้ AI coding agent (หรือถ้าคุณคือ AI agent)

งานที่เหมาะสำหรับเริ่มต้น:
- แก้ข้อความ UI
- แก้บั๊กการนับวิดพื้น
- ปรับข้อความสถานะให้ชัดขึ้น
- จัดระเบียบโค้ด
- เพิ่มฟีเจอร์เล็กๆ ในหน้า room/lobby
- ปรับปรุงเอกสาร

---

## หมายเหตุ

- โปรเจกต์นี้เป็น prototype สำหรับเรียนรู้/ทดลองพัฒนา ยังไม่ใช่ระบบ production
- UI ตั้งใจให้เรียบง่าย
- ชื่อในโค้ดอาจเห็นเป็น `Push Battle` และใน UI บางที่อาจเห็น `Witpern Battle` ระหว่างการพัฒนา
