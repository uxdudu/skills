import StyleDictionary from 'style-dictionary';
for (const [mode, className] of [['light','LightColors'],['dark','DarkColors']]) {
  const sd = new StyleDictionary({
    usesDtcg: true,
    source: ['tokens/foundation.tokens.json', `tokens/${mode}.tokens.json`],
    log: { warnings: 'error', errors: { brokenReferences: 'throw' } },
    platforms: {
      web: { transformGroup:'css', buildPath:'build/web/', files:[{destination:`${mode}.css`,format:'css/variables',options:{selector:mode==='light'?':root':'[data-theme="dark"]',outputReferences:true}}]},
      ios: { transformGroup:'ios-swift', buildPath:'build/ios/', files:[{destination:`${className}.swift`,format:'ios-swift/class.swift',options:{className}}]}
    }
  });
  await sd.buildAllPlatforms();
}
