Real-Time Collaborative Drawing Canvas

Live Demo: 🔗 https://mirola.vercel.app

📋 Overview

A multi-user collaborative drawing app where multiple people can draw together on the same canvas in real time.
Built with Vanilla JS, HTML5 Canvas, Node.js, and Socket.io — no frameworks, no drawing libraries.

🚀 Features

✏️ Brush, Eraser, Colors, and Stroke Width

⚡ Real-time drawing sync across users

👥 Show online users & cursors

↩️ Global Undo / Redo

🔄 Smooth stroke rendering

🧱 Basic conflict handling when users overlap

🧰 Tech Stack

Frontend: HTML5, CSS, Vanilla JavaScript

Backend: Node.js, Express, Socket.io

Communication: WebSockets

⚙️ Setup
git clone https://github.com/yourusername/collaborative-canvas.git
cd collaborative-canvas
npm install
npm start


Then open:
👉 http://localhost:3000 in multiple tabs to test real-time drawing.

📁 Structure
collaborative-canvas/
├── client/
│   ├── index.html
│   ├── style.css
│   ├── canvas.js
│   ├── websocket.js
│   └── main.js
├── server/
│   ├── server.js
│   ├── rooms.js
│   └── drawing-state.js
├── package.json
└── README.md

💡 Known Limitations

Undo/Redo can conflict if used by multiple users at once

Canvas state resets on server restart

No authentication implemented yet

👨‍💻 Contributors
Name	Role
Member 1	Frontend (Canvas Drawing)
Member 2	Backend (WebSocket Sync)
Member 3	State Management & Docs
🧠 Summary

This project shows real-time synchronization, efficient canvas rendering, and shared state management — all built from scratch using pure web technologies.
