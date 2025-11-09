// Simple socket wrapper to keep messaging consistent
const socket = io();

const WS = {
  on: (ev, cb) => socket.on(ev, cb),
  emit: (ev, payload) => socket.emit(ev, payload),
  id: () => socket.id
};

window.WS = WS;
