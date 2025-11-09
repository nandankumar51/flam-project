# Architecture

## Overview
This project uses a server-authoritative model: the server maintains the canonical operation history and broadcasts events to clients. Clients stream stroke points in real time so other clients render fast, but the server finalizes strokes in the global history when the client emits `end_stroke`.

## WebSocket Protocol
- `init_state` (server -> client): { userId, userColor, state: { ops }, users }
- `start_stroke` (client -> server -> broadcast): { opId, userId, color, width, mode, points }
- `update_stroke` (client -> server -> broadcast): { opId, points }
- `end_stroke` (client -> server -> broadcast): { opId, points }
- `cursor_move` (client -> server -> broadcast): { userId, x, y }
- `undo` / `redo` / `clear` (client -> server -> broadcast): server updates global history and notifies clients

## Undo/Redo Strategy
- Server keeps ordered `ops` array and a `redoStack`.
- When a client requests `undo`, server pops the last op and pushes it to `redoStack`, then emits `undo` with opId to all clients.
- Clients respond by removing that op from their local display and re-rendering remaining ops.
- This is a global undo (affects last operation across all users). This policy is simple and predictable; in real systems you'd consider labeled user-scoped undo or operation transforms.

## Conflict Resolution
- Drawing is additive; last-op-wins on the undo stack.
- Eraser is implemented as a stroke with `mode: eraser` and drawn using `globalCompositeOperation = 'destination-out'` so it subtracts from the canvas visually.

## Performance Decisions
- Client throttles `update_stroke` events (e.g., send every ~30ms or when a small buffer of points accumulates) to reduce network chattiness.
- Canvas rendering uses quadratic curves to smooth strokes and draws operations in order; on undo we re-render the ordered ops array.
- For very large histories, server could snapshot the canvas periodically and trim history; not implemented here.

## Extensions / Future Work
- Room system (multiple canvases)
- Persistent storage of ops (DB)
- Operational transforms or CRDT for non-additive edits and better conflict resolution
- Partial replays and snapshots for performance
