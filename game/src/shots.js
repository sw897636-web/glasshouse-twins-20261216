// Screenshot presets: #shot1..#shot4 stage a real mid-game moment so the
// maker's screenshots show the game exactly as it plays. The staged state
// (found rings, streak, score, timer, hint ring, win card) is the same
// state normal play produces; nothing is drawn specially for the camera.
export function stageScreenshotPreset({ state, els, startLevel, setMessage, updateHud, winLevel }) {
const match = location.hash.match(/^#shot([1-4])$/);
if (!match) return false;
const preset = Number(match[1]);
const now = performance.now();
const findSome = (n) => {
state.diffs.slice(0, n).forEach((d, i) => {
state.foundIds.add(d.id);
state.foundAt.set(d.id, now - 900 - i * 120);
});
state.score = n * 125;
state.combo = n;
state.lastFindAt = now;
};
if (preset === 1) {
startLevel(0); findSome(3);
state.elapsed = 74; state.startedAt = now - 74000;
setMessage('Found it! The clock tells a new time. +125 — 4 to go.');
} else if (preset === 2) {
startLevel(2); findSome(4);
state.elapsed = 132; state.startedAt = now - 132000;
setMessage('Dusk light hides things well. 5 still out there…');
} else if (preset === 3) {
startLevel(1); findSome(6);
state.elapsed = 158; state.startedAt = now - 158000;
state.hintsLeft = 2;
state.hintDiff = state.diffs[6];
state.hintUntil = now + 60000;
setMessage('The golden ring is circling one change… (−40)');
} else {
startLevel(3); findSome(state.diffs.length);
state.elapsed = 196; state.startedAt = now - 196000;
state.mistakes = 1;
winLevel();
els.winOverlay.hidden = false;
}
state.running = preset !== 4;
updateHud();
return true;
}
