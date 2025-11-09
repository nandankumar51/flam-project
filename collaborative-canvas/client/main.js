// App wiring: UI, canvas, websocket

const canvasEl = document.getElementById('canvas');
const app = new CanvasApp(canvasEl);

let myId = null;
let myColor = '#000';
let tool = 'brush';
let widthEl = document.getElementById('width');
let colorEl = document.getElementById('color');
let usersEl = document.getElementById('users');
let cursorsEl = document.getElementById('cursors');
const usersMap = new Map(); // userId -> { color }

const brushBtn = document.getElementById('brushBtn');
const eraserBtn = document.getElementById('eraserBtn');
const undoBtn = document.getElementById('undoBtn');
const redoBtn = document.getElementById('redoBtn');
const clearBtn = document.getElementById('clearBtn');
const myIdEl = document.getElementById('myId');

// Simple pointer handling (mouse + touch)
let drawing = false;
let currentOpId = null;
let pendingPoints = [];
let sendThrottle = 30; // ms
let lastSend = 0;

function getXY(e) {
  const rect = canvasEl.getBoundingClientRect();
  if (e.touches) e = e.touches[0];
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

function startPointer(e) {
  drawing = true;
  currentOpId = 'op_' + Date.now() + '_' + Math.random().toString(36).slice(2,8);
  const pt = getXY(e);
  pendingPoints = [pt];
  const payload = { opId: currentOpId, userId: myId, color: myColor, width: +widthEl.value, mode: tool, points: [pt] };
  WS.emit('start_stroke', payload);
  app.startInProgress(payload);
}

function movePointer(e) {
  if (!drawing) return;
  e.preventDefault();
  const pt = getXY(e);
  pendingPoints.push(pt);
  const now = Date.now();
  if (now - lastSend > sendThrottle) {
    const sendPts = pendingPoints.splice(0, pendingPoints.length);
    WS.emit('update_stroke', { opId: currentOpId, points: sendPts });
    app.updateInProgress(currentOpId, sendPts);
    lastSend = now;
  }
}

function endPointer(e) {
  if (!drawing) return;
  drawing = false;
  const pt = getXY(e);
  if (pt) pendingPoints.push(pt);
  WS.emit('end_stroke', { opId: currentOpId, points: pendingPoints });
  app.endInProgress({ id: currentOpId, userId: myId, color: myColor, width: +widthEl.value, mode: tool, points: pendingPoints });
  pendingPoints = [];
  currentOpId = null;
}

canvasEl.addEventListener('mousedown', startPointer);
canvasEl.addEventListener('mousemove', movePointer);
window.addEventListener('mouseup', endPointer);
canvasEl.addEventListener('touchstart', startPointer, { passive: true });
canvasEl.addEventListener('touchmove', movePointer, { passive: false });
canvasEl.addEventListener('touchend', endPointer);

// Cursor broadcast
canvasEl.addEventListener('mousemove', (e) => {
  const p = getXY(e);
  WS.emit('cursor_move', { userId: myId, x: p.x, y: p.y });
});

// UI
brushBtn.addEventListener('click', () => { tool='brush'; brushBtn.classList.add('active'); eraserBtn.classList.remove('active'); });
eraserBtn.addEventListener('click', () => { tool='eraser'; eraserBtn.classList.add('active'); brushBtn.classList.remove('active'); });
undoBtn.addEventListener('click', () => WS.emit('undo'));
redoBtn.addEventListener('click', () => WS.emit('redo'));
clearBtn.addEventListener('click', () => WS.emit('clear'));

colorEl.addEventListener('input', (e) => { myColor = e.target.value; });

// Websocket handlers
WS.on('init_state', (payload) => {
  myId = payload.userId; myColor = payload.userColor;
  myIdEl.textContent = myId;
  app.setState(payload.state);
  renderUsers(payload.users);
});

WS.on('user_joined', (p) => { addUser(p.userId, p.color); });
WS.on('user_left', (p) => { removeUser(p.userId); });

WS.on('start_stroke', (payload) => { app.startInProgress({ id: payload.opId, userId: payload.userId, color: payload.color, width: payload.width, mode: payload.mode, points: payload.points || [] }); });
WS.on('update_stroke', (payload) => { app.updateInProgress(payload.opId, payload.points || []); });
WS.on('end_stroke', (payload) => { app.endInProgress({ id: payload.opId, userId: payload.userId, color: payload.color, width: payload.width, mode: payload.mode, points: payload.points || [] }); });

WS.on('cursor_move', (p) => {
  updateCursor(p.userId, p.x, p.y);
});

WS.on('undo', (p) => { app.removeOp(p.opId); });
WS.on('redo', (p) => { /* server will broadcast full op on redo via end_stroke or replace - optional */ });
WS.on('clear', () => { app.clear(); app.ops = []; });

function addUser(id, color) {
  if (usersMap.has(id)) return;
  usersMap.set(id, { color });
  const li = document.createElement('li');
  li.id = 'user_' + id;
  li.innerHTML = `<span class="user-color" style="background:${color}"></span><span class="user-id">${id}</span>`;
  usersEl.appendChild(li);
}
function removeUser(id) { const el = document.getElementById('user_'+id); if (el) el.remove(); }
function renderUsers(users) { usersEl.innerHTML=''; users.forEach(u=>addUser(u.id,u.color)); }

function updateCursor(userId, x, y) {
  const id = 'cursor_'+userId;
  let el = document.getElementById(id);
  const user = usersMap.get(userId) || { color: '#222' };
  if (!el) {
    el = document.createElement('div');
    el.id = id;
    el.className = 'remote-cursor';
    const dot = document.createElement('div'); dot.className = 'dot'; dot.style.background = user.color;
    const label = document.createElement('div'); label.className = 'label'; label.textContent = userId.slice(0,6);
    el.appendChild(dot); el.appendChild(label);
    cursorsEl.appendChild(el);
  }
  el.style.left = x + 'px'; el.style.top = y + 'px';
  // keep label background tinted with color for clarity
  const dot = el.querySelector('.dot'); if (dot) dot.style.background = user.color;
}

// initial size for canvas container
(function fitCanvas(){
  const main = document.getElementById('main');
  const rect = main.getBoundingClientRect();
  canvasEl.style.width = rect.width + 'px';
  canvasEl.style.height = rect.height + 'px';
})();

console.log('Client initialized');
