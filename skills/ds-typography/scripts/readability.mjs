// Verifica um estilo isolado. Saída: 0 sem falhas, 1 com falha objetiva, 2 entrada não suportada.
import { parseArgs } from 'node:util';
import { readability, InputError } from './type-math.mjs';
try {
  const { values } = parseArgs({ options: {
    size: { type: 'string' }, weight: { type: 'string' }, 'line-height': { type: 'string' }, tracking: { type: 'string' },
    role: { type: 'string' }, base: { type: 'string', default: '16' }, faces: { type: 'string' },
    uppercase: { type: 'boolean' }, wraps: { type: 'boolean' }, native: { type: 'boolean' },
  } });
  if (!values.size) throw new InputError('Usage: node readability.mjs --size 14px --weight 400 --line-height 1.5 [--tracking 0em] [--role body|heading|display|ui|caption|label|input|code] [--uppercase] [--wraps] [--faces 400,600 | 100-900] [--base 16] [--native]');
  const base = Number(values.base);
  if (!(base > 0)) throw new InputError('Invalid base.');
  let faces = null;
  if (values.faces) {
    const range = values.faces.match(/^(\d+)-(\d+)$/);
    faces = range ? { min: +range[1], max: +range[2] } : values.faces.split(',').map(Number);
    if (!range && faces.some((n) => !Number.isFinite(n))) throw new InputError('Invalid faces.');
  }
  const result = readability({
    fontSize: values.size, fontWeight: values.weight, lineHeight: values['line-height'], letterSpacing: values.tracking,
    role: values.role, uppercase: values.uppercase, wraps: values.wraps, faces,
  }, { base, web: !values.native });
  for (const f of result.findings) delete f.fix;
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.findings.some((f) => f.level === 'fail') ? 1 : 0;
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
