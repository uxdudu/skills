// Inspeciona ou gera uma escala de tamanhos. Saída: 0 limpa, 1 com inversão ou degrau repetido, 2 entrada não suportada.
import { parseLength, toPx, InputError } from './type-math.mjs';
const round = (n, d) => +n.toFixed(d);
try {
  const args = process.argv.slice(2);
  const baseAt = args.indexOf('--base');
  const base = baseAt >= 0 ? Number(args.splice(baseAt, 2)[1]) : 16;
  if (!(base > 0)) throw new InputError('Invalid base.');
  const [command, ...rest] = args;
  if (command === 'inspect') {
    if (rest.length < 2) throw new InputError('Supply at least two sizes, from smallest to largest.');
    const steps = rest.map((input) => {
      const px = toPx(parseLength(/^[\d.]+$/.test(input) ? `${input}px` : input), base);
      if (px == null || px <= 0) throw new InputError(`Use px or rem: ${input}`);
      return { input, px: round(px, 3) };
    });
    const ratios = [];
    steps.forEach((s, i) => { if (i) { s.ratio = round(s.px / steps[i - 1].px, 4); ratios.push(s.ratio); } });
    const increasingRatios = ratios.filter((ratio) => ratio > 1).sort((a, b) => a - b);
    const median = increasingRatios.length ? increasingRatios[Math.floor((increasingRatios.length - 1) / 2)] : null;
    const issues = [];
    steps.forEach((s, i) => {
      if (!i) return;
      if (s.ratio < 1) issues.push({ step: s.input, kind: 'inversion', level: 'fail', detail: `Smaller than ${steps[i - 1].input}.` });
      else if (s.ratio === 1) issues.push({ step: s.input, kind: 'duplicate', level: 'fail', detail: `Equal to ${steps[i - 1].input}.` });
      else if (median != null && increasingRatios.length > 2 && Math.abs(Math.log(s.ratio / median)) > Math.log(1.25)) issues.push({ step: s.input, kind: 'irregular', level: 'warn', detail: `Ratio ${s.ratio} against median ${median}.` });
    });
    console.log(JSON.stringify({ base, medianRatio: median, steps, issues }, null, 2));
    process.exitCode = issues.some((x) => x.level === 'fail') ? 1 : 0;
  } else if (command === 'generate') {
    const [start, ratio, from, to] = rest.map(Number);
    if (![start, ratio, from, to].every(Number.isFinite) || start <= 0 || ratio <= 1 || !Number.isInteger(from) || !Number.isInteger(to) || from > to) throw new InputError('Usage: node scale.mjs generate <base-size-px> <ratio > 1> <initial-step> <final-step> [--base 16]');
    const steps = [];
    for (let step = from; step <= to; step++) {
      const px = start * ratio ** step;
      steps.push({ step, px: round(px, 2), roundedPx: Math.round(px), rem: round(Math.round(px) / base, 4) });
    }
    console.log(JSON.stringify({ base, ratio, steps }, null, 2));
  } else throw new InputError('Commands: inspect <sizes...> | generate <base-px> <ratio> <from> <to>');
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
