// Level sets for The Glasshouse Twins.
// Each difference is a named flag the scene renderer reads: the left panel
// draws the scene plain, the right panel draws it with that flag flipped.
// x/y/r are in the 640x480 panel space and double as the tap target.
export const PANEL_W = 640;
export const PANEL_H = 480;

const D = (id, x, y, r, label) => ({ id, x, y, r, label });

export const DIFFS = {
teapot: D('teapot', 300, 322, 40, 'The teapot changed colour'),
butterfly: D('butterfly', 452, 150, 34, 'A butterfly vanished'),
clock: D('clock', 96, 92, 38, 'The clock tells a new time'),
shelfPot: D('shelfPot', 70, 196, 36, 'A shelf pot is missing'),
bulb: D('bulb', 438, 59, 32, 'One festoon bulb went out'),
book: D('book', 372, 330, 36, 'The top book changed colour'),
can: D('can', 128, 416, 42, 'The watering can turned around'),
planter: D('planter', 566, 104, 38, 'The hanging planter lost its blooms'),
collar: D('collar', 486, 414, 34, 'The cat lost its bell'),
flowers: D('flowers', 338, 286, 38, 'One vase flower is gone'),
cloud: D('cloud', 268, 118, 44, 'A cloud drifted over the sun'),
jar: D('jar', 562, 232, 34, 'A jar lid changed colour'),
rug: D('rug', 320, 442, 46, 'The rug ring changed colour'),
leaf: D('leaf', 64, 330, 42, 'The monstera lost a leaf'),
cup: D('cup', 262, 344, 30, 'A teacup changed colour'),
bird: D('bird', 398, 104, 34, 'A bird flew away'),
potPattern: D('potPattern', 584, 420, 40, 'The big pot pattern changed'),
stool: D('stool', 196, 392, 38, 'The stool cushion lost a stripe'),
sign: D('sign', 282, 34, 42, 'The shop sign lost its leaf'),
mushroom: D('mushroom', 168, 452, 30, 'A toadstool sprouted'),
};

export const LEVELS = [
{
name: 'Set 1 · Morning Glass',
blurb: 'Warm-up light. Seven changes hide in plain sight.',
parSeconds: 150,
hints: 3,
palette: 'morning',
diffIds: ['teapot', 'butterfly', 'clock', 'shelfPot', 'bulb', 'flowers', 'collar'],
},
{
name: 'Set 2 · Rainy Noon',
blurb: 'Grey light, sneakier swaps. Eight to find.',
parSeconds: 180,
hints: 3,
palette: 'rain',
diffIds: ['book', 'can', 'planter', 'cloud', 'jar', 'leaf', 'cup', 'bird'],
},
{
name: 'Set 3 · Dusk Lanterns',
blurb: 'The festoon bulbs wake up. Nine small betrayals.',
parSeconds: 210,
hints: 2,
palette: 'dusk',
diffIds: ['teapot', 'clock', 'bulb', 'flowers', 'rug', 'potPattern', 'stool', 'sign', 'mushroom'],
},
{
name: 'Set 4 · Moonlit Ferns',
blurb: 'Final hunt by moonlight. Ten, and none of them loud.',
parSeconds: 240,
hints: 2,
palette: 'moon',
diffIds: ['butterfly', 'shelfPot', 'book', 'can', 'collar', 'cloud', 'jar', 'leaf', 'bird', 'sign'],
},
];

export function diffsForLevel(levelIndex) {
return LEVELS[levelIndex].diffIds.map((id) => DIFFS[id]);
}
