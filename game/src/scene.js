// Procedural renderer for the glasshouse scene.
// One scene description draws both panels; the right panel passes a set of
// flipped flags (the differences), so framing and light never drift.
import { PANEL_W, PANEL_H } from './levels.js';

const PALETTES = {
morning: { wall: '#f3e2c2', wallLow: '#e8cf9f', skyTop: '#aee3f5', skyLow: '#fdf3cf', hill: '#8fce7e', hillFar: '#b7e3a1', floor: '#b07a4a', floorLine: '#96633a', sun: '#ffd94d', glow: 'rgba(255,214,90,0.35)' },
rain: { wall: '#dfe4da', wallLow: '#c9d2c2', skyTop: '#9db8c6', skyLow: '#d7e4e6', hill: '#6f9e78', hillFar: '#93b795', floor: '#9a6f47', floorLine: '#7f5a39', sun: '#e8e4c8', glow: 'rgba(220,230,220,0.25)' },
dusk: { wall: '#e9c9a8', wallLow: '#d9ab7e', skyTop: '#7d6bb0', skyLow: '#f7b267', hill: '#5d7d5a', hillFar: '#7d9b6d', floor: '#96633a', floorLine: '#7c4f2d', sun: '#ff9e57', glow: 'rgba(255,170,80,0.4)' },
moon: { wall: '#b9c4d6', wallLow: '#97a7c0', skyTop: '#23355e', skyLow: '#4a6b9e', hill: '#33503f', hillFar: '#47684f', floor: '#7c5636', floorLine: '#64452b', sun: '#f4f1de', glow: 'rgba(230,238,255,0.3)' },
};

function rr(c, x, y, w, h, r) {
c.beginPath();
c.moveTo(x + r, y);
c.arcTo(x + w, y, x + w, y + h, r);
c.arcTo(x + w, y + h, x, y + h, r);
c.arcTo(x, y + h, x, y, r);
c.arcTo(x, y, x + w, y, r);
c.closePath();
}
function circle(c, x, y, r, fill) {
c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
if (fill) { c.fillStyle = fill; c.fill(); }
}
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
if (fill) { c.fillStyle = fill; c.fill(); }
}
function leafShape(c, x, y, len, ang, fill) {
c.save(); c.translate(x, y); c.rotate(ang);
c.beginPath();
c.moveTo(0, 0);
c.quadraticCurveTo(len * 0.55, -len * 0.34, len, 0);
c.quadraticCurveTo(len * 0.55, len * 0.34, 0, 0);
c.fillStyle = fill; c.fill();
c.strokeStyle = 'rgba(20,70,35,0.45)'; c.lineWidth = 1.6;
c.beginPath(); c.moveTo(2, 0); c.lineTo(len - 3, 0); c.stroke();
c.restore();
}
function flower(c, x, y, r, petal, centre) {
for (let i = 0; i < 5; i++) {
const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
ellipse(c, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.42, petal, a);
}
circle(c, x, y, r * 0.42, centre);
}
function potPlant(c, x, y, s, potColour, leafColour) {
c.fillStyle = potColour;
c.beginPath();
c.moveTo(x - 16 * s, y); c.lineTo(x + 16 * s, y);
c.lineTo(x + 12 * s, y + 24 * s); c.lineTo(x - 12 * s, y + 24 * s);
c.closePath(); c.fill();
rr(c, x - 18 * s, y - 6 * s, 36 * s, 8 * s, 3 * s); c.fill();
for (let i = -2; i <= 2; i++) {
leafShape(c, x, y - 4 * s, (30 - Math.abs(i) * 5) * s, -Math.PI / 2 + i * 0.42, leafColour);
}
}

function drawSkyAndWindow(c, p, v, paletteName) {
// arched window
const wx = 176, wy = 62, ww = 288, wh = 252;
c.save();
c.beginPath();
c.moveTo(wx, wy + wh);
c.lineTo(wx, wy + 70);
c.quadraticCurveTo(wx, wy - 8, wx + ww / 2, wy - 8);
c.quadraticCurveTo(wx + ww, wy - 8, wx + ww, wy + 70);
c.lineTo(wx + ww, wy + wh);
c.closePath();
c.clip();
const sky = c.createLinearGradient(0, wy, 0, wy + wh);
sky.addColorStop(0, p.skyTop); sky.addColorStop(1, p.skyLow);
c.fillStyle = sky; c.fillRect(wx, wy - 10, ww, wh + 12);
// sun or moon
circle(c, 268, 118, 34, p.glow);
circle(c, 268, 118, 24, p.sun);
if (paletteName === 'moon') circle(c, 278, 110, 20, p.skyTop);
if (paletteName === 'moon') {
const stars = [[210, 90], [330, 80], [420, 96], [250, 160], [380, 150], [440, 170], [205, 190]];
for (const [sx, sy] of stars) circle(c, sx, sy, 2.2, '#ffffff');
}
if (paletteName === 'rain') {
c.strokeStyle = 'rgba(240,248,255,0.75)'; c.lineWidth = 2;
for (let i = 0; i < 26; i++) {
const rx = wx + 12 + ((i * 47) % (ww - 24));
const ry = wy + 16 + ((i * 61) % (wh - 60));
c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 5, ry + 14); c.stroke();
}
}
if (v.cloud) {
ellipse(c, 268, 112, 46, 17, 'rgba(255,255,255,0.95)');
ellipse(c, 240, 120, 30, 13, 'rgba(255,255,255,0.95)');
ellipse(c, 298, 120, 32, 13, 'rgba(255,255,255,0.95)');
} else {
ellipse(c, 392, 92, 34, 12, 'rgba(255,255,255,0.85)');
ellipse(c, 416, 98, 24, 10, 'rgba(255,255,255,0.85)');
}
// hills
ellipse(c, 250, 330, 190, 74, p.hillFar);
ellipse(c, 420, 342, 200, 82, p.hill);
// distant pines
for (const [tx, ts] of [[222, 1], [248, 0.7], [428, 0.9], [452, 0.65]]) {
c.fillStyle = '#2f6b45';
c.beginPath();
c.moveTo(tx, 262 - 34 * ts); c.lineTo(tx - 13 * ts, 262); c.lineTo(tx + 13 * ts, 262);
c.closePath(); c.fill();
}
// birds
const bird = (bx, by, s) => {
c.strokeStyle = '#33506b'; c.lineWidth = 2.4; c.lineCap = 'round';
c.beginPath();
c.moveTo(bx - 10 * s, by); c.quadraticCurveTo(bx - 3 * s, by - 7 * s, bx, by);
c.quadraticCurveTo(bx + 3 * s, by - 7 * s, bx + 10 * s, by);
c.stroke();
};
bird(348, 128, 0.8);
if (!v.bird) bird(398, 104, 1);
bird(318, 152, 0.65);
c.restore();
// frame + panes
c.strokeStyle = '#6d4c2f'; c.lineWidth = 9;
c.beginPath();
c.moveTo(wx, wy + wh);
c.lineTo(wx, wy + 70);
c.quadraticCurveTo(wx, wy - 8, wx + ww / 2, wy - 8);
c.quadraticCurveTo(wx + ww, wy - 8, wx + ww, wy + 70);
c.lineTo(wx + ww, wy + wh);
c.stroke();
c.lineWidth = 5;
for (const fx of [wx + ww / 3, wx + (2 * ww) / 3]) {
c.beginPath(); c.moveTo(fx, wy + 22); c.lineTo(fx, wy + wh); c.stroke();
}
c.beginPath(); c.moveTo(wx, wy + 128); c.lineTo(wx + ww, wy + 128); c.stroke();
rr(c, wx - 10, wy + wh, ww + 20, 12, 4); c.fillStyle = '#7c5636'; c.fill();
// sill plants
potPlant(c, 224, 296, 0.62, '#c65d3b', '#3e9e57');
potPlant(c, 420, 296, 0.62, '#3b7dc6', '#57b06a');
}

function drawShelves(c, v) {
// left shelf unit
c.fillStyle = '#7c5636';
rr(c, 22, 140, 128, 196, 6); c.fill();
c.fillStyle = '#8f683f';
rr(c, 30, 148, 112, 180, 4); c.fill();
for (const sy of [206, 262, 318]) {
c.fillStyle = '#6d4c2f'; c.fillRect(28, sy, 116, 7);
}
// top shelf: pots (one can vanish)
if (!v.shelfPot) potPlant(c, 70, 182, 0.8, '#d97742', '#3e9e57');
potPlant(c, 116, 184, 0.72, '#7a5fb0', '#57b06a');
// middle shelf: books + jar
const bookCols = ['#c64545', '#3b7dc6', '#e0a83c', '#4d9e6b'];
bookCols.forEach((col, i) => {
c.fillStyle = col;
rr(c, 40 + i * 15, 226, 12, 36, 2); c.fill();
});
c.fillStyle = '#bfe0ea'; rr(c, 112, 230, 24, 32, 5); c.fill();
c.fillStyle = '#d97742'; rr(c, 110, 224, 28, 9, 3); c.fill();
// bottom shelf: seed packets + spray bottle
for (let i = 0; i < 3; i++) {
c.fillStyle = ['#f2d06b', '#a8d8a8', '#f4a9b8'][i];
rr(c, 42 + i * 24, 284, 19, 34, 2); c.fill();
flower(c, 51 + i * 24, 298, 6, '#ffffff', '#e0a83c');
}
c.fillStyle = '#57b06a'; rr(c, 120, 292, 16, 26, 4); c.fill();
c.fillStyle = '#33506b'; c.fillRect(124, 282, 9, 11); c.fillRect(133, 284, 9, 5);

// right shelf unit
c.fillStyle = '#7c5636';
rr(c, 490, 140, 128, 196, 6); c.fill();
c.fillStyle = '#8f683f';
rr(c, 498, 148, 112, 180, 4); c.fill();
for (const sy of [206, 262, 318]) {
c.fillStyle = '#6d4c2f'; c.fillRect(496, sy, 116, 7);
}
potPlant(c, 530, 184, 0.72, '#3b7dc6', '#3e9e57');
potPlant(c, 580, 182, 0.8, '#c64545', '#6fbf73');
// jars row (one lid can change)
for (let i = 0; i < 3; i++) {
const jx = 514 + i * 36;
c.fillStyle = ['#f7e3b0', '#d8ecc8', '#f4cfd8'][i];
rr(c, jx, 232, 26, 30, 5); c.fill();
c.fillStyle = i === 1 && v.jar ? '#7a5fb0' : '#c65d3b';
rr(c, jx - 2, 226, 30, 9, 3); c.fill();
}
// watering cans + gloves
c.fillStyle = '#e0a83c'; rr(c, 512, 290, 30, 28, 6); c.fill();
c.strokeStyle = '#b57f24'; c.lineWidth = 5;
c.beginPath(); c.arc(527, 290, 13, Math.PI, 0); c.stroke();
ellipse(c, 574, 302, 15, 17, '#e88ca0');
ellipse(c, 592, 304, 13, 15, '#e88ca0');
}

function drawTable(c, v) {
// table
c.fillStyle = '#6d4c2f';
c.fillRect(252, 356, 10, 62); c.fillRect(380, 356, 10, 62);
rr(c, 232, 344, 176, 14, 5); c.fillStyle = '#8f683f'; c.fill();
ellipse(c, 320, 346, 92, 10, '#a87c4f');
// teapot
const potCol = v.teapot ? '#2a9d8f' : '#d94f4f';
ellipse(c, 300, 324, 27, 21, potCol);
circle(c, 300, 303, 6, potCol);
c.strokeStyle = potCol; c.lineWidth = 7; c.lineCap = 'round';
c.beginPath(); c.moveTo(276, 322); c.quadraticCurveTo(258, 314, 256, 300); c.stroke();
c.beginPath(); c.arc(330, 322, 13, -1.1, 1.1); c.stroke();
ellipse(c, 300, 320, 27, 7, 'rgba(255,255,255,0.35)');
// steam
c.strokeStyle = 'rgba(120,140,160,0.8)'; c.lineWidth = 3;
for (const sx of [292, 308]) {
c.beginPath();
c.moveTo(sx, 292);
c.quadraticCurveTo(sx - 6, 282, sx, 272);
c.quadraticCurveTo(sx + 6, 262, sx, 254);
c.stroke();
}
// cups
const cup = (x, col) => {
c.fillStyle = col;
c.beginPath();
c.moveTo(x - 13, 334); c.lineTo(x + 13, 334);
c.lineTo(x + 9, 348); c.lineTo(x - 9, 348);
c.closePath(); c.fill();
c.strokeStyle = col; c.lineWidth = 4;
c.beginPath(); c.arc(x + 15, 341, 6, -1.2, 1.2); c.stroke();
};
cup(262, v.cup ? '#7a5fb0' : '#f2f2f2');
cup(352, '#f2f2f2');
// vase with flowers (one can vanish)
c.fillStyle = '#3b7dc6';
c.beginPath();
c.moveTo(330, 312); c.lineTo(346, 312); c.lineTo(350, 344); c.lineTo(326, 344);
c.closePath(); c.fill();
const blooms = [
[322, 282, '#f27ba7'], [338, 270, '#f2d06b'], [354, 282, '#f27ba7'],
[330, 292, '#ffffff'], [348, 294, '#e88ca0'],
];
blooms.forEach(([fx, fy, col], i) => {
if (v.flowers && i === 1) return;
c.strokeStyle = '#3e9e57'; c.lineWidth = 3;
c.beginPath(); c.moveTo(338, 314); c.lineTo(fx, fy + 6); c.stroke();
flower(c, fx, fy, 11, col, '#e07b39');
});
// book stack (top book can change)
const stack = [['#4d9e6b', 0], ['#e0a83c', 1], [v.book ? '#c64545' : '#3b7dc6', 2]];
stack.forEach(([col, i]) => {
c.fillStyle = col;
rr(c, 366 - i * 3, 336 - i * 11, 44, 10, 2); c.fill();
c.fillStyle = 'rgba(255,255,255,0.75)';
c.fillRect(368 - i * 3, 339 - i * 11, 38, 3);
});
}

function drawForeground(c, v) {
// rug
ellipse(c, 320, 446, 150, 30, '#c65d3b');
ellipse(c, 320, 446, 118, 22, v.rug ? '#3b7dc6' : '#e8a87c');
ellipse(c, 320, 446, 82, 15, '#f3e2c2');
// stool with striped cushion
c.fillStyle = '#6d4c2f';
c.fillRect(182, 402, 8, 34); c.fillRect(206, 402, 8, 34);
ellipse(c, 198, 396, 30, 13, '#4d9e6b');
c.strokeStyle = '#f3e2c2'; c.lineWidth = 4;
const stripes = v.stool ? [-14, 14] : [-16, 0, 16];
for (const off of stripes) {
c.beginPath(); c.moveTo(198 + off, 386); c.lineTo(198 + off, 406); c.stroke();
}
// watering can on the floor (can turn around)
c.save();
c.translate(128, 416);
if (v.can) c.scale(-1, 1);
c.fillStyle = '#2a9d8f';
rr(c, -24, -18, 48, 38, 9); c.fill();
c.strokeStyle = '#1f7a6e'; c.lineWidth = 7; c.lineCap = 'round';
c.beginPath(); c.moveTo(-22, 2); c.lineTo(-44, -16); c.stroke();
circle(c, -46, -18, 8, '#1f7a6e');
c.beginPath(); c.arc(26, 0, 14, -1.2, 1.2); c.stroke();
c.beginPath(); c.arc(0, -18, 16, Math.PI, 0); c.stroke();
c.restore();
// monstera, left foreground (can lose a leaf)
c.fillStyle = '#b3542e';
c.beginPath();
c.moveTo(38, 392); c.lineTo(92, 392); c.lineTo(84, 442); c.lineTo(46, 442);
c.closePath(); c.fill();
rr(c, 34, 384, 62, 12, 4); c.fill();
const fronds = [
[64, 384, 74, -2.25], [64, 384, 88, -1.85], [64, 384, 92, -1.35],
[64, 384, 80, -0.9], [64, 384, 62, -0.45],
];
fronds.forEach(([x, y, len, ang], i) => {
if (v.leaf && i === 2) return;
c.strokeStyle = '#2f7d46'; c.lineWidth = 4;
c.beginPath(); c.moveTo(x, y);
c.lineTo(x + Math.cos(ang) * len * 0.55, y + Math.sin(ang) * len * 0.55);
c.stroke();
leafShape(c, x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5, len * 0.62, ang, i % 2 ? '#3e9e57' : '#2f8a4c');
});
// fern in a patterned pot, right foreground
c.fillStyle = '#7a5fb0';
c.beginPath();
c.moveTo(556, 396); c.lineTo(612, 396); c.lineTo(604, 444); c.lineTo(564, 444);
c.closePath(); c.fill();
rr(c, 552, 388, 64, 12, 4); c.fill();
if (v.potPattern) {
c.strokeStyle = '#f3e2c2'; c.lineWidth = 5;
for (const py of [410, 424, 438]) {
c.beginPath(); c.moveTo(560, py); c.lineTo(608, py); c.stroke();
}
} else {
for (const [dx, dy] of [[572, 412], [592, 412], [582, 428], [566, 428], [598, 428]]) {
circle(c, dx, dy, 5, '#f3e2c2');
}
}
for (let i = -3; i <= 3; i++) {
leafShape(c, 584, 390, 76 - Math.abs(i) * 8, -Math.PI / 2 + i * 0.34, i % 2 ? '#57b06a' : '#3e9e57');
}
// toadstools by the monstera (one can sprout)
const shroom = (x, y, s) => {
c.fillStyle = '#f3e2c2'; rr(c, x - 4 * s, y, 8 * s, 12 * s, 3 * s); c.fill();
c.fillStyle = '#d94f4f';
c.beginPath(); c.arc(x, y + 2 * s, 11 * s, Math.PI, 0); c.closePath(); c.fill();
circle(c, x - 4 * s, y - 4 * s, 2.2 * s, '#ffffff');
circle(c, x + 4 * s, y - 2 * s, 1.8 * s, '#ffffff');
};
shroom(112, 450, 0.9);
if (v.mushroom) shroom(168, 452, 1.15);
}

function drawCat(c, v) {
const x = 486, y = 414;
// tail
c.strokeStyle = '#e8913a'; c.lineWidth = 11; c.lineCap = 'round';
c.beginPath(); c.moveTo(x + 24, y + 22);
c.quadraticCurveTo(x + 52, y + 18, x + 50, y - 12); c.stroke();
c.strokeStyle = '#c96f22'; c.lineWidth = 11;
c.beginPath(); c.moveTo(x + 51, y - 2); c.lineTo(x + 50, y - 12); c.stroke();
// body + head
ellipse(c, x, y + 8, 27, 26, '#f2a54a');
circle(c, x - 4, y - 24, 21, '#f2a54a');
// ears
c.fillStyle = '#f2a54a';
for (const ex of [-20, 8]) {
c.beginPath();
c.moveTo(x + ex, y - 38); c.lineTo(x + ex + 6, y - 54); c.lineTo(x + ex + 14, y - 38);
c.closePath(); c.fill();
c.fillStyle = '#f4a9b8';
c.beginPath();
c.moveTo(x + ex + 4, y - 40); c.lineTo(x + ex + 7, y - 49); c.lineTo(x + ex + 11, y - 40);
c.closePath(); c.fill();
c.fillStyle = '#f2a54a';
}
// stripes
c.strokeStyle = '#c96f22'; c.lineWidth = 4;
for (const off of [-12, 0, 12]) {
c.beginPath(); c.moveTo(x + off - 4, y - 2); c.lineTo(x + off - 4, y + 12); c.stroke();
}
// face: closed happy eyes, nose, whiskers
c.strokeStyle = '#5b3a1e'; c.lineWidth = 3;
for (const ex of [-14, 6]) {
c.beginPath(); c.arc(x + ex, y - 26, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
}
ellipse(c, x - 4, y - 18, 4, 3, '#e88ca0');
c.lineWidth = 1.8; c.strokeStyle = 'rgba(91,58,30,0.7)';
for (const s of [-1, 1]) {
c.beginPath(); c.moveTo(x - 4 + s * 8, y - 18); c.lineTo(x - 4 + s * 24, y - 21); c.stroke();
c.beginPath(); c.moveTo(x - 4 + s * 8, y - 15); c.lineTo(x - 4 + s * 23, y - 12); c.stroke();
}
// collar + bell (bell can vanish)
c.strokeStyle = '#c64545'; c.lineWidth = 6;
c.beginPath(); c.arc(x - 4, y - 8, 17, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke();
if (!v.collar) {
circle(c, x - 4, y + 8, 6, '#ffd94d');
circle(c, x - 6, y + 6, 2, '#fff3b0');
}
// paws
ellipse(c, x - 14, y + 32, 11, 6, '#f2a54a');
ellipse(c, x + 12, y + 32, 11, 6, '#f2a54a');
}

function drawButterflies(c, v) {
const fly = (x, y, col, s) => {
ellipse(c, x - 9 * s, y - 5 * s, 10 * s, 6 * s, col, -0.6);
ellipse(c, x + 9 * s, y - 5 * s, 10 * s, 6 * s, col, 0.6);
ellipse(c, x - 7 * s, y + 6 * s, 8 * s, 5 * s, col, 0.5);
ellipse(c, x + 7 * s, y + 6 * s, 8 * s, 5 * s, col, -0.5);
ellipse(c, x, y, 3 * s, 9 * s, '#33506b');
};
if (!v.butterfly) fly(452, 150, '#f27ba7', 1);
fly(150, 118, '#7ab8f5', 0.85);
fly(520, 96, '#f2d06b', 0.75);
}

function drawTopDressing(c, v, paletteName) {
// festoon string lights
c.strokeStyle = 'rgba(70,50,30,0.8)'; c.lineWidth = 2.5;
c.beginPath();
c.moveTo(6, 26);
c.quadraticCurveTo(160, 74, 320, 44);
c.quadraticCurveTo(480, 74, 634, 26);
c.stroke();
const bulbCols = ['#ffd94d', '#f27ba7', '#7ab8f5', '#8fce7e', '#f2a54a'];
for (let i = 0; i < 11; i++) {
const t = i / 10;
const bx = 26 + t * 588;
const by = 34 + Math.sin(t * Math.PI) * 26 - Math.abs(t - 0.5) * 18;
const isOut = v.bulb && i === 7;
if (!isOut && (paletteName === 'dusk' || paletteName === 'moon')) {
circle(c, bx, by + 8, 15, 'rgba(255,205,90,0.35)');
}
c.strokeStyle = 'rgba(70,50,30,0.8)'; c.lineWidth = 2;
c.beginPath(); c.moveTo(bx, by - 4); c.lineTo(bx, by + 2); c.stroke();
circle(c, bx, by + 8, 6.5, isOut ? '#8a8a8a' : bulbCols[i % bulbCols.length]);
if (!isOut) circle(c, bx - 2, by + 6, 2, 'rgba(255,255,255,0.85)');
}
// shop sign (leaf can vanish)
rr(c, 248, 14, 144, 34, 9); c.fillStyle = '#33506b'; c.fill();
rr(c, 248, 14, 144, 34, 9); c.strokeStyle = '#f3e2c2'; c.lineWidth = 2.5; c.stroke();
c.fillStyle = '#fdf6e3';
c.font = 'bold 19px Georgia, serif';
c.textAlign = 'center'; c.textBaseline = 'middle';
c.fillText('FERN & CO', 328, 32);
if (!v.sign) leafShape(c, 262, 40, 22, -0.7, '#8fce7e');
// wall clock (hands can move)
circle(c, 96, 92, 33, '#fdf6e3');
c.strokeStyle = '#6d4c2f'; c.lineWidth = 6;
c.beginPath(); c.arc(96, 92, 33, 0, Math.PI * 2); c.stroke();
for (let i = 0; i < 12; i++) {
const a = (i / 12) * Math.PI * 2;
circle(c, 96 + Math.sin(a) * 26, 92 - Math.cos(a) * 26, i % 3 === 0 ? 2.6 : 1.5, '#6d4c2f');
}
const hourA = v.clock ? (4.58 / 12) * Math.PI * 2 : (10.17 / 12) * Math.PI * 2;
const minA = v.clock ? (35 / 60) * Math.PI * 2 : (10 / 60) * Math.PI * 2;
c.strokeStyle = '#33506b'; c.lineCap = 'round';
c.lineWidth = 5;
c.beginPath(); c.moveTo(96, 92);
c.lineTo(96 + Math.sin(hourA) * 16, 92 - Math.cos(hourA) * 16); c.stroke();
c.lineWidth = 3.5;
c.beginPath(); c.moveTo(96, 92);
c.lineTo(96 + Math.sin(minA) * 24, 92 - Math.cos(minA) * 24); c.stroke();
circle(c, 96, 92, 3.5, '#c64545');
// hanging planters
const planter = (x, y, blooms) => {
c.strokeStyle = 'rgba(70,50,30,0.85)'; c.lineWidth = 2.5;
for (const off of [-16, 0, 16]) {
c.beginPath(); c.moveTo(x, y - 44); c.lineTo(x + off, y); c.stroke();
}
c.fillStyle = '#c65d3b';
c.beginPath();
c.moveTo(x - 24, y); c.lineTo(x + 24, y);
c.lineTo(x + 15, y + 26); c.lineTo(x - 15, y + 26);
c.closePath(); c.fill();
for (let i = -2; i <= 2; i++) {
leafShape(c, x + i * 7, y - 2, 30 - Math.abs(i) * 4, -Math.PI / 2 + i * 0.5, i % 2 ? '#57b06a' : '#3e9e57');
}
if (blooms) {
flower(c, x - 14, y - 14, 8, '#f27ba7', '#ffd94d');
flower(c, x + 12, y - 18, 8, '#f2d06b', '#e07b39');
flower(c, x + 2, y - 26, 7, '#ffffff', '#e07b39');
}
};
planter(160, 104, true);
planter(566, 104, !v.planter);
}

export function drawScene(c, paletteName, flags) {
const p = PALETTES[paletteName];
const v = flags || {};
const wall = c.createLinearGradient(0, 0, 0, PANEL_H);
wall.addColorStop(0, p.wall); wall.addColorStop(1, p.wallLow);
c.fillStyle = wall; c.fillRect(0, 0, PANEL_W, PANEL_H);
// wainscot line
c.fillStyle = 'rgba(109,76,47,0.35)';
c.fillRect(0, 336, PANEL_W, 5);
// floor
c.fillStyle = p.floor; c.fillRect(0, 418, PANEL_W, PANEL_H - 418);
c.strokeStyle = p.floorLine; c.lineWidth = 3;
for (let i = 0; i < 7; i++) {
c.beginPath(); c.moveTo(i * 106 - 30, PANEL_H); c.lineTo(i * 92 + 20, 418); c.stroke();
}
c.beginPath(); c.moveTo(0, 418); c.lineTo(PANEL_W, 418); c.stroke();
drawSkyAndWindow(c, p, v, paletteName);
drawShelves(c, v);
drawTable(c, v);
drawForeground(c, v);
drawCat(c, v);
drawButterflies(c, v);
drawTopDressing(c, v, paletteName);
// soft vignette so both panels share one light
const vg = c.createRadialGradient(320, 230, 240, 320, 240, 470);
vg.addColorStop(0, 'rgba(0,0,0,0)');
vg.addColorStop(1, 'rgba(40,25,10,0.16)');
c.fillStyle = vg; c.fillRect(0, 0, PANEL_W, PANEL_H);
}
