const path = require('path');
const express = require('express');
const http = require('http');
const { v4: uuidv4 } = require('uuid');
const { Server } = require('socket.io');
const DrawingState = require('./drawing-state');
const Rooms = require('./rooms');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

const CLIENT_DIR = path.join(__dirname, '..', 'client');
app.use(express.static(CLIENT_DIR));

const PORT = process.env.PORT || 3000;

const rooms = new Rooms();

io.on('connection', (socket) => {
  const userId = socket.id;
  const userColor = Rooms.assignColor(userId);
  const roomId = 'main';

  socket.join(roomId);
  rooms.addUser(roomId, userId, userColor, socket);

  // Send initial state
  const state = rooms.getState(roomId).getFullState();
  socket.emit('init_state', { userId, userColor, state, users: rooms.listUsers(roomId) });
  socket.to(roomId).emit('user_joined', { userId, color: userColor });

  // Drawing events: start/update/end
  socket.on('start_stroke', (payload) => {
    // payload contains { opId, userId, color, width, mode, points }
    rooms.getState(roomId).startStroke(payload);
    socket.to(roomId).emit('start_stroke', payload);
  });

  socket.on('update_stroke', (payload) => {
    rooms.getState(roomId).updateStroke(payload);
    socket.to(roomId).emit('update_stroke', payload);
  });

  socket.on('end_stroke', (payload) => {
    rooms.getState(roomId).endStroke(payload);
    // On finalize, broadcast the completed op
    io.in(roomId).emit('end_stroke', payload);
  });

  socket.on('cursor_move', (payload) => {
    // { userId, x, y }
    socket.to(roomId).emit('cursor_move', payload);
  });

  socket.on('undo', () => {
    const op = rooms.getState(roomId).undo();
    if (op) io.in(roomId).emit('undo', { opId: op.id });
  });

  socket.on('redo', () => {
    const op = rooms.getState(roomId).redo();
    if (op) io.in(roomId).emit('redo', { opId: op.id });
  });

  socket.on('clear', () => {
    rooms.getState(roomId).clear();
    io.in(roomId).emit('clear');
  });

  socket.on('disconnect', () => {
    rooms.removeUser(roomId, userId);
    socket.to(roomId).emit('user_left', { userId });
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
