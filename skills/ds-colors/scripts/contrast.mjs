import {parse,over,luminance} from './color-math.mjs';
try {
  const [fg, bg, threshold, backdrop, ...extra] = process.argv.slice(2);
  const minimum = Number(threshold);
  if (extra.length || !Number.isFinite(minimum) || minimum < 1 || minimum > 21) throw Error('Usage: node contrast.mjs foreground surface minimum [opaque-backdrop]');
  const ink = parse(fg), surface = parse(bg), base = backdrop ? parse(backdrop) : null;
  if ((base && base[3] !== 1) || (surface[3] < 1 && !base)) throw Error('A translucent surface requires a known opaque backdrop.');
  const background = base ? over(surface, base) : surface.slice(0,3);
  const foreground = over(ink, background);
  const [low,high] = [foreground,background].map(luminance).sort((a,b) => a-b);
  const ratio = (high+.05)/(low+.05), pass = ratio >= minimum;
  console.log(JSON.stringify({foreground:fg,background:bg,backdrop:backdrop??null,ratio,minimum,pass}));
  process.exitCode = pass ? 0 : 1;
} catch (error) { console.error(error.message); process.exitCode = 2; }
