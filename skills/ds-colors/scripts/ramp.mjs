import {lab,fit} from './color-math.mjs';
function inspect(colors) {
  let previous;
  return colors.map(hex=>{const current=lab(hex), [L,a,b]=current, C=Math.hypot(a,b);
    const row={hex,L,C,h:C<.00001?null:(Math.atan2(b,a)*180/Math.PI+360)%360, deltaL:previous?L-previous[0]:null,deltaEOK:previous?Math.hypot(...current.map((v,i)=>v-previous[i])):null}; previous=current;return row;});
}
try {
  const [action,...values]=process.argv.slice(2); let colors;
  if(action==='inspect' && values.length>=2) colors=values;
  else if(action==='generate' && values.length>=2){
    const [anchor,...levels]=values,[base,a,b]=lab(anchor), targets=levels.map(Number);
    if(targets.some((x,i)=>!levels[i].trim() || !Number.isFinite(x) || x<=0 || x>=1)) throw Error('Supply OKLab lightness values between 0 and 1, excluding endpoints.');
    colors=[anchor,...targets.map(L=>{const weight=L<base?L/base:(1-L)/(1-base); return fit(L,a*weight,b*weight);})].sort((x,y)=>lab(y)[0]-lab(x)[0]);
  } else throw Error('Usage: ramp.mjs inspect HEX HEX ... | generate BRAND L1 L2 ...');
  console.log(JSON.stringify(inspect(colors),null,2));
} catch(error){console.error(error.message); process.exitCode=2;}
