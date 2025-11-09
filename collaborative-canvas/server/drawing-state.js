// Simple drawing state manager with global undo/redo
// Each operation is a stroke object: { id, userId, color, width, mode, points: [{x,y}], timestamp }

class DrawingState {
  constructor() {
    this.ops = []; // committed ops
    this.redoStack = [];
    this.currentStrokes = new Map(); // in-progress strokes keyed by opId
  }

  startStroke(payload) {
    // store a partial stroke
    const now = Date.now();
    const stroke = {
      id: payload.opId,
      userId: payload.userId,
      color: payload.color,
      width: payload.width,
      mode: payload.mode || 'brush',
      points: payload.points ? [...payload.points] : [],
      timestamp: now
    };
    this.currentStrokes.set(payload.opId, stroke);
  }

  updateStroke(payload) {
    const stroke = this.currentStrokes.get(payload.opId);
    if (!stroke) return;
    if (payload.points && payload.points.length) stroke.points.push(...payload.points);
  }

  endStroke(payload) {
    const stroke = this.currentStrokes.get(payload.opId);
    if (!stroke) return;
    if (payload.points && payload.points.length) stroke.points.push(...payload.points);
    this.currentStrokes.delete(payload.opId);
    this.ops.push(stroke);
    // clear redo on new op
    this.redoStack = [];
    return stroke;
  }

  undo() {
    if (this.ops.length === 0) return null;
    const op = this.ops.pop();
    this.redoStack.push(op);
    return op;
  }

  redo() {
    if (this.redoStack.length === 0) return null;
    const op = this.redoStack.pop();
    this.ops.push(op);
    return op;
  }

  clear() {
    this.ops = [];
    this.redoStack = [];
    this.currentStrokes.clear();
  }

  getFullState() {
    return { ops: this.ops.slice() };
  }
}

module.exports = DrawingState;
