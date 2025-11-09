const DrawingState = require('./drawing-state');

// Very simple room manager for single-room app. Extendable.
class Rooms {
  constructor() {
    this.rooms = new Map();
  }

  static assignColor(userId) {
    // deterministic-ish color assignment from a small palette
    const palette = ["#e6194b","#3cb44b","#ffe119","#4363d8","#f58231","#911eb4","#46f0f0","#f032e6","#bcf60c","#fabebe"];
    const hash = [...userId].reduce((s, c) => s + c.charCodeAt(0), 0);
    return palette[hash % palette.length];
  }

  addUser(roomId, userId, color, socket) {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, { users: new Map(), state: new DrawingState() });
    }
    this.rooms.get(roomId).users.set(userId, { color, socket });
  }

  removeUser(roomId, userId) {
    const room = this.rooms.get(roomId);
    if (!room) return;
    room.users.delete(userId);
  }

  listUsers(roomId) {
    const room = this.rooms.get(roomId);
    if (!room) return [];
    const arr = [];
    for (const [id, { color }] of room.users.entries()) arr.push({ id, color });
    return arr;
  }

  getState(roomId) {
    if (!this.rooms.has(roomId)) this.rooms.set(roomId, { users: new Map(), state: new DrawingState() });
    return this.rooms.get(roomId).state;
  }
}

module.exports = Rooms;
