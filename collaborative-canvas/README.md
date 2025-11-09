# Collaborative Canvas

A small real-time collaborative drawing app using vanilla JavaScript + HTML5 Canvas on the client and Node.js + Socket.io on the server.

Features:
- Brush and eraser
- Color and stroke width
- Real-time sync of strokes and cursor positions
- Global undo/redo (server-maintained history)
- Simple user list with assigned colors

Quick start:
1. npm install
2. npm start
3. Open http://localhost:3000 in two browser windows to test multi-user drawing

Notes:
- This is a minimal implementation focused on core requirements. See `ARCHITECTURE.md` for protocol and undo/redo strategy.
- Time spent: ~2 hours scaffolding + core features (est.).

