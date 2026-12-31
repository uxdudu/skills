import StyleDictionary from 'style-dictionary';

// O grupo ios-swift do Style Dictionary 5.8 deixa a família sem aspas (não compila)
// e converte toda dimensão como se fosse rem (-0.48px vira -7.68). Estas duas transformações corrigem isso.
const typeOf = (token) => token.$type ?? token.type;
StyleDictionary.registerTransform({
  name: 'ds/swift/font-family', type: 'value',
  filter: (token) => typeOf(token) === 'fontFamily',
  transform: (token) => JSON.stringify([].concat(token.$value ?? token.value)[0]),
});
StyleDictionary.registerTransform({
  name: 'ds/swift/dimension', type: 'value',
  filter: (token) => typeOf(token) === 'dimension',
  transform: (token, platform) => {
    const raw = token.$value ?? token.value;
    const { value, unit } = typeof raw === 'object' ? raw : { value: parseFloat(raw), unit: String(raw).replace(/^[-\d.]+/, '') || 'px' };
    if (unit !== 'px' && unit !== 'rem') throw new Error(`Unidade não suportada em ${token.name}: ${unit}`);
    const points = unit === 'rem' ? value * (platform.basePxFontSize ?? 16) : value;
    return `CGFloat(${points.toFixed(2)})`;
  },
});
StyleDictionary.registerTransformGroup({ name: 'ds/ios-swift', transforms: ['attribute/cti', 'name/camel', 'ds/swift/font-family', 'ds/swift/dimension'] });

// Expandir só os compostos de tipografia: o atalho font do CSS não carrega letter-spacing,
// e expand: true também quebraria cada dimensão { value, unit } em duas variáveis.
const expand = { include: ['typography'] };

for (const [mode, className] of [['mobile', 'TypographyMobile'], ['desktop', 'TypographyDesktop']]) {
  const sd = new StyleDictionary({
    usesDtcg: true,
    source: ['tokens/foundation.tokens.json', `tokens/${mode}.tokens.json`],
    log: { warnings: 'error', errors: { brokenReferences: 'throw' } },
    platforms: {
      web: { transformGroup: 'css', expand, buildPath: 'build/web/', files: [{ destination: `${mode}.css`, format: 'css/variables', options: { outputReferences: true } }] },
      ios: { transformGroup: 'ds/ios-swift', expand, buildPath: 'build/ios/', files: [{ destination: `${className}.swift`, format: 'ios-swift/class.swift', options: { className } }] },
    },
  });
  await sd.buildAllPlatforms();
}
