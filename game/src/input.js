// Pointer and keyboard aiming for The Glasshouse Twins.
// Tap either panel, or move the crosshair on the twin with the arrow keys
// and confirm with Enter/Space. H hints, R restarts, 1-4 switch sets,
// N advances after a win. All judging stays in game.js via registerTap.
import { PANEL_W, PANEL_H } from './levels.js';

export function attachInput({ state, leftCanvas, rightCanvas, levelCount, registerTap, useHint, startLevel }) {
function canvasTap(canvas, isRight) {
return (event) => {
const rect = canvas.getBoundingClientRect();
const x = ((event.clientX - rect.left) / rect.width) * PANEL_W;
const y = ((event.clientY - rect.top) / rect.height) * PANEL_H;
state.crosshair = null;
registerTap(x, y, isRight, canvas);
};
}
leftCanvas.addEventListener('pointerdown', canvasTap(leftCanvas, false));
rightCanvas.addEventListener('pointerdown', canvasTap(rightCanvas, true));

document.addEventListener('keydown', (event) => {
const key = event.key.toLowerCase();
if (key === 'h') { useHint(); return; }
if (key === 'r') { startLevel(state.level); return; }
if (key >= '1' && key <= String(levelCount)) { startLevel(Number(key) - 1); return; }
if (key === 'n' && state.won) { startLevel((state.level + 1) % levelCount); return; }
const step = event.shiftKey ? 42 : 18;
if (!state.crosshair) state.crosshair = { x: PANEL_W / 2, y: PANEL_H / 2 };
const ch = state.crosshair;
if (event.key === 'ArrowLeft') ch.x = Math.max(0, ch.x - step);
else if (event.key === 'ArrowRight') ch.x = Math.min(PANEL_W, ch.x + step);
else if (event.key === 'ArrowUp') ch.y = Math.max(0, ch.y - step);
else if (event.key === 'ArrowDown') ch.y = Math.min(PANEL_H, ch.y + step);
else if (event.key === 'Enter' || event.key === ' ') {
registerTap(ch.x, ch.y, true, rightCanvas);
} else return;
event.preventDefault();
});
}
