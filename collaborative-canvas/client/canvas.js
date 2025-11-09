// Canvas drawing utilities

class CanvasApp {
  constructor(canvasEl, opts = {}) {
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    this.width = 0; this.height = 0;
    this.devicePixelRatio = window.devicePixelRatio || 1;

    this.ops = []; // committed ops
    this.inProgress = new Map(); // opId -> stroke

    this.setupResize();
  }

  setupResize() {
    const resize = () => {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.floor(rect.width);
      this.height = Math.floor(rect.height);
      this.canvas.width = this.width * this.devicePixelRatio;
      this.canvas.height = this.height * this.devicePixelRatio;
      this.ctx.setTransform(this.devicePixelRatio, 0, 0, this.devicePixelRatio, 0, 0);
      this.redraw();
    };
    window.addEventListener('resize', resize);
    resize();
  }

  clear() {
    this.ctx.clearRect(0,0,this.width,this.height);
  }

  redraw() {
    this.clear();
    for (const op of this.ops) this.drawStroke(op);
    // draw in-progress strokes on top
    for (const stroke of this.inProgress.values()) this.drawStroke(stroke);
  }

  drawStroke(stroke) {
    const ctx = this.ctx;
    if (!stroke || !stroke.points || stroke.points.length === 0) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = stroke.width || 2;
    if (stroke.mode === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = stroke.color || '#000';
    }

    const pts = stroke.points;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);

    // smooth using quadratic curves between midpoints
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i-1];
      const curr = pts[i];
      const midX = (prev.x + curr.x) / 2;
      const midY = (prev.y + curr.y) / 2;
      ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
    }
    // last segment
    const last = pts[pts.length-1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
    ctx.restore();
  }

  // ops management
  setState(state) {
    if (!state || !state.ops) return;
    this.ops = state.ops.slice();
    this.redraw();
  }

  startInProgress(stroke) { this.inProgress.set(stroke.id, stroke); this.redraw(); }
  updateInProgress(opId, pts) {
    const s = this.inProgress.get(opId);
    if (!s) return; s.points.push(...pts); this.redraw();
  }
  endInProgress(stroke) { this.inProgress.delete(stroke.id); this.ops.push(stroke); this.redraw(); }

  removeOp(opId) {
    this.ops = this.ops.filter(o => o.id !== opId);
    this.redraw();
  }

  replaceOp(op) {
    this.removeOp(op.id);
    this.ops.push(op);
    this.redraw();
  }
}

window.CanvasApp = CanvasApp;
