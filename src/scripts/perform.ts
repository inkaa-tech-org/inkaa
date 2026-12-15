// Local coordinates are percentages of Tara's own frame. Each sequence
// returns to the resting pose, leaving the scroll controller in charge of position.
type Pose = [number, number, number, number?];
const moves: Record<string, Pose[]> = {
  compass: [
    [0, -10, -42],
    [0, 0, 205],
    [0, 1, 390],
    [0, 0, 350],
  ],
  leap: [
    [0, 8, -8, 0.9],
    [-6, -37, 11],
    [7, 6, 3, 0.95],
    [3, -8, 0],
  ],
  bank: [
    [-9, 11, -23],
    [9, -14, 22],
    [0, -5, -9],
  ],
  dive: [
    [4, -16, 15],
    [-7, 21, -31],
    [-5, 12, -16],
    [6, -7, 11],
  ],
  orbit: [
    [20, -8, 65],
    [8, -19, 156],
    [-18, -3, 278],
    [0, 6, 360],
  ],
  burrow: [
    [0, 7, 8],
    [1, -25, 4],
    [0, -9, -3],
    [0, -17, 4],
  ],
  assemble: [
    [-11, -8, -12],
    [10, 6, 15],
    [10, -9, 8],
    [-11, 6, -10],
  ],
  slalom: [
    [-19, 5, -22],
    [18, -9, 18],
    [-14, -17, -16],
    [10, 8, 12],
  ],
  robot: [
    [-14, 0, -10],
    [-14, -16, -10],
    [14, -16, 10],
    [14, 0, 10],
  ],
  idea: [
    [0, 5, 14, 0.9],
    [0, -12, -14, 1.08],
    [0, -9, 6],
  ],
  rewind: [
    [8, 2, -35],
    [8, -6, -180],
    [-4, -12, -310],
    [0, -4, -366],
  ],
  fan: [
    [0, 8, 0, 0.72],
    [0, -10, 10, 1.1],
    [0, 0, -8],
  ],
  stack: [
    [0, -20, -8],
    [-12, 4, 5],
    [-12, -16, -5],
    [12, 5, 5],
    [12, -18, 0],
  ],
  bridge: [
    [-22, 6, -16],
    [0, -13, 0],
    [22, 6, 16],
  ],
  beacon: [
    [0, 0, 7, 1.12],
    [0, 0, 0, 0.95],
    [0, -7, -7, 1.1],
    [0, 0, 0, 0.95],
  ],
  dawn: [
    [-6, 4, -10],
    [0, -15, 8],
    [4, -13, 6],
    [0, -7, 0],
  ],
  bow: [
    [0, -5, 4],
    [0, 12, 18, 0.92],
    [0, 12, 18, 0.92],
    [0, -9, -7],
  ],
  balance: [
    [-14, 1, -28],
    [11, -3, 24],
    [-7, 2, -15],
    [4, 0, 8],
  ],
  bloom: [
    [0, 2, 15, 0.68],
    [0, -8, -12, 1.14],
    [0, 0, -6],
  ],
  test: [
    [-15, 5, -9],
    [-7, -10, 5],
    [0, 0, 0],
    [10, -22, -10],
    [18, 5, 8],
  ],
  turn: [
    [0, 0, 7, 0.96],
    [0, -4, -5, 0.85],
    [0, 3, 9],
  ],
  shy: [
    [0, 8, -14, 0.61],
    [0, 9, 5, 0.55],
    [0, -4, 14, 1.06],
  ],
  sign: [
    [-9, -6, -18],
    [-3, 8, -8],
    [16, -12, 19],
  ],
  wave: [
    [-3, -10, -15],
    [4, -7, 18],
    [-3, -6, -13],
    [5, -3, 12],
  ],
  shell: [
    [0, 0, 0, 0.8],
    [0, 1, -7, 0.87],
    [0, 0, 0, 1.08],
  ],
  post: [
    [0, 2, 7],
    [12, -16, 21],
    [-5, -5, -5],
  ],
  lost: [
    [0, -5, -25],
    [0, 5, 20],
    [0, -5, -13],
    [0, 2, 8],
  ],
};
export function perform(art: SVGSVGElement, act: string) {
  const steps = moves[act];
  if (!steps) return;
  const end = [0, 0, Math.round(steps.at(-1)![2] / 360) * 360];
  const frames = [[0, 0, 0], ...steps, end].map(([x, y, r, k = 1], i) => ({
    translate: x + '% ' + y + '%',
    rotate: r + 'deg',
    scale: act === 'turn' && i === 2 ? '.06 1' : String(k),
    easing: act === 'robot' ? 'steps(4,end)' : 'ease-in-out',
  }));
  for (const animation of art.getAnimations()) if (animation.id === 'solo') animation.cancel();
  art.animate(frames, { duration: act === 'dawn' ? 1800 : 1350, id: 'solo' });
}

// Line drawings made in a 200-unit square around the guide. Paths are traced
// in order, so the reaction reads even with the character over the centre.
const emblems: Record<string, string> = {
  compass:
    'M0 -101 8 -69 0 -79 -8 -69Z M101 0 69 8 79 0 69 -8Z M0 101 8 69 0 79 -8 69Z M-101 0 -69 8 -79 0 -69 -8Z',
  assemble:
    'M0 -90 82 -51 82 46 0 89 -82 46 -82 -51Z M-82 -51 0 -7 82 -51 M0 -7V89 M-82 46 0 2 82 46 M0 2V-90',
  robot:
    'M-87 19V-54Q-87 -83 -58 -83H58Q87 -83 87 -54V19 M-86 45H-67V75H-86Z M86 45H67V75H86Z M-50 76H50',
  idea: 'M-85 -40 -57 -78 0 -54 47 -84 83 -48 90 20 54 64 8 89 -65 66 -85 -40 M-57 -78 54 64 M47 -84 -65 66 M90 20 -85 -40',
  fan: 'M0 -100 -24 -76 0 -52 24 -76Z M55 0 74 -24 99 0 74 24Z M0 52 24 76 0 100 -24 76Z M-99 0 -74 -24 -54 0 -74 24Z',
  stack:
    'M-76 53h42v35h-42Z M-29 53h42v35h-42Z M18 53h42v35h-42Z M65 53h42v35H65Z M65 13h42v35H65Z',
  bridge:
    'M-105 75 Q0 4 105 75 M-105 69H105 M-74 86V29 M74 86V29 M-102 55Q-77 48 -74 29Q0 105 74 29Q87 48 102 55',
  test: 'M-105 70 -70 32 -44 57 -19 43 11 66 43 37 69 52 89 -5 105 47 M-105 80H105',
  turn: 'M0 68Q-49 43 -86 64V-61Q-45 -76 0 -57Q49 -76 86 -61V64Q49 43 0 68V-57',
  sign: 'M-42 59 -17 84 84 0',
  shell: 'M0 -92 Q39 -61 85 -62V-1Q84 64 0 96Q-84 64 -85 -1V-62Q-39 -61 0 -92Z',
  bloom: 'M0 -95 Q6 -7 95 0 Q6 7 0 95 Q-6 7 -95 0 Q-6 -7 0 -95Z',
};
export function flourish(ctx: CanvasRenderingContext2D, act: string, t: number) {
  const ease = 1 - (1 - t) ** 3;
  ctx.save();
  ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 4);
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (emblems[act]) {
    ctx.save();
    if (act === 'compass') ctx.rotate((ease * Math.PI) / 2);
    ctx.setLineDash([1450]);
    ctx.lineDashOffset = 1450 * (1 - ease);
    ctx.stroke(new Path2D(emblems[act]));
    ctx.restore();
  }
  if (act === 'post') {
    ctx.save();
    ctx.translate(-65 + 180 * t, 20 - 132 * t);
    ctx.rotate(-t * 0.8);
    ctx.fill(new Path2D('M-10 -9 26 -3 -10 11 -4 0Z'));
    ctx.restore();
  }
  if (act === 'rewind' || act === 'balance' || act === 'beacon') {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const r = 50 + ((t * 52 + i * 16) % 50);
      ctx.ellipse(
        0,
        0,
        r,
        act === 'balance' ? 16 : r,
        act === 'balance' ? 0.4 * Math.sin(t * 10) : 0,
        -ease * 6,
        act === 'rewind' ? 4 - ease * 6 : 7
      );
      ctx.stroke();
    }
  }
  const particles = act === 'dive' ? 14 : act === 'leap' ? 42 : 18;
  for (let i = 0; i < particles; i++) {
    const a = (i * 2 * Math.PI) / particles + (act === 'orbit' ? t * 4 : 0);
    const r = 45 + ease * (26 + Math.sin(i * 43) * 21);
    let x = Math.cos(a) * r,
      y = Math.sin(a) * r;
    if (act === 'leap' || act === 'burrow') {
      x = 95 * Math.cos(a) * ease;
      y = (act === 'leap' ? 35 : -40) - Math.sin(t * Math.PI) * (25 + 20 * Math.sin(i * 7));
    }
    if (act === 'dive') {
      x = 67 * Math.cos(a);
      y = 110 - 232 * ((i * 0.61 + t) % 1);
    }
    if (act === 'bank' || act === 'slalom') {
      x = 205 * ((t + i * 0.18) % 1) - 109;
      y = 54 * Math.sin(a);
    }
    ctx.beginPath();
    if (act === 'dive') {
      ctx.arc(x, y, 3 + (i % 5), 0, Math.PI * 2);
      ctx.stroke();
    } else if (act === 'bank' || act === 'slalom') {
      ctx.moveTo(x, y);
      ctx.lineTo(x + 19, y - 3);
      ctx.stroke();
    } else {
      ctx.arc(x, y, act === 'burrow' ? 2.5 : 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
