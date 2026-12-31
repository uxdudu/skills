// sRGB ↔ OKLab, using the D65 matrices from https://bottosson.github.io/posts/oklab/.
const linear = v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4;
const encode = v => v <= .0031308 ? 12.92*v : 1.055*v**(1/2.4)-.055;
export function lab(hex) {
  if (!/^#[\da-f]{6}$/i.test(hex)) throw Error(`Expected opaque #RRGGBB, received: ${hex}`);
  const [r,g,b]=hex.slice(1).match(/../g).map(v=>linear(parseInt(v,16)/255));
  const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b), m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b), s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];
}
function rgb(L,a,b) {
  const l=(L+.3963377774*a+.2158037573*b)**3, m=(L-.1055613458*a-.0638541728*b)**3, s=(L-.0894841775*a-1.291485548*b)**3;
  return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];
}
export function fit(L,a,b) {
  let lo=0, hi=1;
  for(let i=0;i<24;i++){const mid=(lo+hi)/2; if(rgb(L,a*mid,b*mid).every(v=>v>=0 && v<=1)) lo=mid; else hi=mid;}
  return '#'+rgb(L,a*lo,b*lo).map(v=>Math.round(255*Math.max(0,Math.min(1,encode(v)))).toString(16).padStart(2,'0')).join('');
}
// WCAG 2 contrast for nominal sRGB colors; source-over in encoded sRGB.
export function parse(s) {
  if (!/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(s)) throw Error(`Invalid sRGB hex: ${s}`);
  let digits = s.slice(1);
  if (digits.length < 5) digits = [...digits].map(c => c + c).join('');
  if (digits.length === 6) digits += 'ff';
  return digits.match(/../g).map(s => parseInt(s, 16) / 255);
}
export function over([r,g,b,a], bg) { return [r,g,b].map((v,i) => a*v + (1-a)*bg[i]); }
export function luminance(rgb) {
  const [r,g,b] = rgb.map(v => v <= .04045 ? v / 12.92 : ((v+.055)/1.055)**2.4);
  return .2126*r + .7152*g + .0722*b;
}
