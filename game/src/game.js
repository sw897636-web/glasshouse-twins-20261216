// Game state, HUD and judging for The Glasshouse Twins.
// Pointer/keyboard aiming lives in input.js; screenshot staging in shots.js.
// Tap either panel: a hit rings the difference on BOTH pictures, a miss
// costs three seconds. Hints pulse one unfound spot, then cool down.
import { LEVELS, PANEL_W, PANEL_H, diffsForLevel } from './levels.js';
import { drawScene } from './scene.js';
import { playFound, playWrong, playHint, playWin, toggleMute } from './audio.js';
import { attachInput } from './input.js';
import { stageScreenshotPreset } from './shots.js';

const leftCanvas = document.getElementById('panel-left');
const rightCanvas = document.getElementById('panel-right');
const els = {
levelName: document.getElementById('level-name'),
remaining: document.getElementById('remaining-count'),
found: document.getElementById('found-count'),
timer: document.getElementById('timer'),
timerPill: document.getElementById('timer-pill'),
parLabel: document.getElementById('par-label'),
parFill: document.getElementById('par-fill'),
score: document.getElementById('score'),
streak: document.getElementById('streak'),
streakPill: document.getElementById('streak-pill'),
message: document.getElementById('message'),
hintBtn: document.getElementById('hint-btn'),
hintCount: document.getElementById('hint-count'),
restartBtn: document.getElementById('restart-btn'),
muteBtn: document.getElementById('mute-btn'),
dots: document.getElementById('level-dots'),
winOverlay: document.getElementById('win-overlay'),
winTitle: document.getElementById('win-title'),
winStars: document.getElementById('win-stars'),
winStats: document.getElementById('win-stats'),
winList: document.getElementById('win-found-list'),
winReplay: document.getElementById('win-replay'),
winNext: document.getElementById('win-next'),
};

const state = {
level: 0,
diffs: [],
foundIds: new Set(),
foundAt: new Map(),
startedAt: 0,
penaltySeconds: 0,
elapsed: 0,
running: false,
won: false,
mistakes: 0,
combo: 0,
lastFindAt: 0,
score: 0,
hintsLeft: 0,
hintUntil: 0,
hintDiff: null,
hintReadyAt: 0,
wrongMarks: [],
crosshair: null,
cleared: new Set(),
totalScore: 0,
};

function fmtTime(sec) {
const s = Math.max(0, Math.floor(sec));
return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function flagsForRight() {
const flags = {};
for (const d of state.diffs) flags[d.id] = true;
return flags;
}

function startLevel(index) {
state.level = index;
state.diffs = diffsForLevel(index);
state.foundIds = new Set();
state.foundAt = new Map();
state.penaltySeconds = 0;
state.elapsed = 0;
state.mistakes = 0;
state.combo = 0;
state.score = 0;
state.hintsLeft = LEVELS[index].hints;
state.hintDiff = null;
state.hintUntil = 0;
state.hintReadyAt = 0;
state.wrongMarks = [];
state.won = false;
state.running = true;
state.startedAt = performance.now();
els.winOverlay.hidden = true;
els.levelName.textContent = LEVELS[index].name + ' — ' + LEVELS[index].blurb;
els.parLabel.textContent = 'PAR ' + fmtTime(LEVELS[index].parSeconds);
setMessage('Two glasshouses, almost twins. Tap every change you spot — on either picture.');
buildDots();
updateHud();
}

function buildDots() {
els.dots.innerHTML = '';
LEVELS.forEach((lv, i) => {
const b = document.createElement('button');
b.type = 'button';
b.textContent = String(i + 1);
b.title = lv.name;
b.className = (i === state.level ? 'current' : '') + (state.cleared.has(i) ? ' cleared' : '');
b.addEventListener('click', () => startLevel(i));
els.dots.appendChild(b);
});
}

function setMessage(text) {
els.message.textContent = text;
}

function remainingCount() {
return state.diffs.length - state.foundIds.size;
}

function updateHud() {
els.remaining.textContent = String(remainingCount());
els.found.textContent = state.foundIds.size + '/' + state.diffs.length;
els.timer.textContent = fmtTime(state.elapsed);
els.score.textContent = String(state.won ? state.totalScore : state.totalScore + state.score);
els.streak.textContent = '×' + Math.max(1, state.combo);
els.streakPill.className = 'hud-pill' + (state.combo >= 2 ? ' hot' : '');
els.hintCount.textContent = '×' + state.hintsLeft;
const par = LEVELS[state.level].parSeconds;
const frac = Math.max(0, 1 - state.elapsed / par);
els.parFill.style.width = (frac * 100).toFixed(1) + '%';
els.parFill.className = frac < 0.25 ? 'low' : '';
els.parFill.id = 'par-fill';
els.timerPill.className = 'hud-pill' + (state.elapsed > par ? ' over' : '');
const cooling = performance.now() < state.hintReadyAt;
els.hintBtn.disabled = state.hintsLeft <= 0 || cooling || state.won;
els.hintBtn.firstChild.textContent = cooling ? 'Hint cooling… ' : 'Hint ';
}

function drawPanel(canvas, isRight, now) {
const c = canvas.getContext('2d');
c.clearRect(0, 0, PANEL_W, PANEL_H);
drawScene(c, LEVELS[state.level].palette, isRight ? flagsForRight() : {});
// rings on found differences, both panels, with a pop as they land
for (const d of state.diffs) {
if (!state.foundIds.has(d.id)) continue;
const age = (now - state.foundAt.get(d.id)) / 1000;
const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.35 : 1;
const r = (d.r + 6) * pop;
c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.stroke();
c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
c.strokeStyle = '#d94f6b'; c.lineWidth = 4; c.stroke();
if (age < 0.7) {
for (let i = 0; i < 8; i++) {
const a = (i / 8) * Math.PI * 2 + age * 2;
const dist = r + age * 46;
c.beginPath();
c.arc(d.x + Math.cos(a) * dist, d.y + Math.sin(a) * dist, 4 - age * 4, 0, Math.PI * 2);
c.fillStyle = 'rgba(255,217,77,' + (1 - age / 0.7) + ')';
c.fill();
}
}
}
// hint pulse
if (state.hintDiff && now < state.hintUntil) {
const d = state.hintDiff;
const pulse = 1 + Math.sin(now / 160) * 0.18;
c.beginPath(); c.arc(d.x, d.y, (d.r + 16) * pulse, 0, Math.PI * 2);
c.strokeStyle = 'rgba(255,217,77,0.95)'; c.lineWidth = 5;
c.setLineDash([12, 9]); c.stroke(); c.setLineDash([]);
}
// fading wrong marks
state.wrongMarks = state.wrongMarks.filter((m) => now - m.at < 650);
for (const m of state.wrongMarks) {
if (m.right !== isRight) continue;
const fade = 1 - (now - m.at) / 650;
c.strokeStyle = 'rgba(217,79,79,' + fade + ')';
c.lineWidth = 5; c.lineCap = 'round';
c.beginPath();
c.moveTo(m.x - 13, m.y - 13); c.lineTo(m.x + 13, m.y + 13);
c.moveTo(m.x + 13, m.y - 13); c.lineTo(m.x - 13, m.y + 13);
c.stroke();
}
// keyboard crosshair lives on the twin
if (isRight && state.crosshair) {
const { x, y } = state.crosshair;
c.strokeStyle = '#33506b'; c.lineWidth = 3;
c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2); c.stroke();
c.beginPath();
c.moveTo(x - 28, y); c.lineTo(x - 10, y);
c.moveTo(x + 10, y); c.lineTo(x + 28, y);
c.moveTo(x, y - 28); c.lineTo(x, y - 10);
c.moveTo(x, y + 10); c.lineTo(x, y + 28);
c.stroke();
}
}

function frame(now) {
if (state.running && !state.won) {
state.elapsed = (now - state.startedAt) / 1000 + state.penaltySeconds;
updateHud();
}
drawPanel(leftCanvas, false, now);
drawPanel(rightCanvas, true, now);
requestAnimationFrame(frame);
}

function registerTap(x, y, isRight, canvas) {
if (!state.running || state.won) return;
const now = performance.now();
let best = null;
let bestDist = Infinity;
for (const d of state.diffs) {
if (state.foundIds.has(d.id)) continue;
const dist = Math.hypot(x - d.x, y - d.y);
if (dist <= d.r + 8 && dist < bestDist) { best = d; bestDist = dist; }
}
if (best) {
state.foundIds.add(best.id);
state.foundAt.set(best.id, now);
state.combo = now - state.lastFindAt < 9000 ? state.combo + 1 : 1;
state.lastFindAt = now;
const gained = 100 + (state.combo - 1) * 25;
state.score += gained;
playFound(state.combo);
const left = remainingCount();
setMessage('Found it! ' + best.label + '. +' + gained + (left ? ' — ' + left + ' to go.' : ''));
if (state.hintDiff && state.hintDiff.id === best.id) state.hintDiff = null;
if (left === 0) winLevel();
} else {
state.mistakes += 1;
state.combo = 0;
state.penaltySeconds += 3;
state.wrongMarks.push({ x, y, right: isRight, at: now });
playWrong();
canvas.classList.remove('shake');
void canvas.offsetWidth;
canvas.classList.add('shake');
setMessage('Not a change — that one matches. +3 seconds.');
}
updateHud();
}


function useHint() {
const now = performance.now();
if (state.won || state.hintsLeft <= 0 || now < state.hintReadyAt) return;
const unfound = state.diffs.filter((d) => !state.foundIds.has(d.id));
if (!unfound.length) return;
state.hintDiff = unfound[Math.floor(Math.random() * unfound.length)];
state.hintUntil = now + 2600;
state.hintReadyAt = now + 12000;
state.hintsLeft -= 1;
state.score = Math.max(0, state.score - 40);
playHint();
setMessage('The golden ring is circling one change… (−40)');
updateHud();
}
els.hintBtn.addEventListener('click', useHint);
els.restartBtn.addEventListener('click', () => startLevel(state.level));
els.muteBtn.addEventListener('click', () => {
const muted = toggleMute();
els.muteBtn.textContent = muted ? 'Sound off' : 'Sound on';
els.muteBtn.setAttribute('aria-pressed', String(muted));
});

function winLevel() {
state.won = true;
state.running = false;
state.cleared.add(state.level);
const par = LEVELS[state.level].parSeconds;
const timeBonus = Math.max(0, Math.round((par - state.elapsed) * 2));
state.score += timeBonus;
state.totalScore += state.score;
const stars = state.elapsed <= par * 0.65 && state.mistakes <= 2 ? 3
: state.elapsed <= par * 1.15 ? 2 : 1;
playWin();
const isLast = state.level === LEVELS.length - 1;
els.winTitle.textContent = isLast ? 'Every twin unmasked!' : 'Set complete!';
els.winStars.innerHTML = '★★★'.split('').map((s, i) =>
i < stars ? s : '<span class="dim">' + s + '</span>').join('');
els.winStats.textContent =
'Time ' + fmtTime(state.elapsed) + ' · par ' + fmtTime(par) +
' · mistakes ' + state.mistakes + ' · set score ' + state.score +
(timeBonus ? ' (incl. +' + timeBonus + ' time bonus)' : '') +
' · total ' + state.totalScore;
els.winList.textContent = 'You spotted: ' + state.diffs.map((d) => d.label).join(' · ') + '.';
els.winNext.textContent = isLast ? 'Play set 1 again →' : 'Next set →';
setMessage('All ' + state.diffs.length + ' differences found in ' + fmtTime(state.elapsed) + '!');
buildDots();
updateHud();
setTimeout(() => { els.winOverlay.hidden = false; }, 650);
}
els.winReplay.addEventListener('click', () => startLevel(state.level));
els.winNext.addEventListener('click', () =>
startLevel((state.level + 1) % LEVELS.length));

attachInput({
state, leftCanvas, rightCanvas,
levelCount: LEVELS.length,
registerTap, useHint, startLevel,
});

if (!stageScreenshotPreset({ state, els, startLevel, setMessage, updateHud, winLevel })) startLevel(0);
requestAnimationFrame(frame);
