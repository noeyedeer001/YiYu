// 一隅 · a single sheet bent into two planes. Pixel sized marks use wider faces.
const mix = (a,b,t) => a.map((c,i) => c + (b[i]-c)*Math.min(1,Math.max(0,t)));
const ink = [26,28,28];
const ivory = [255,251,239];
export const palettes = {
  dusk: ['#343777','#10132C','#F2FBFF','#A3C9FF','#6362CB','#C9A9FC'],
  jade: ['#14675C','#082E38','#E8FFF0','#87EBD1','#2D9A90','#B7E9B6'],
  frost: ['#FFFFFF','#DDE4F4','#3556AA','#202A64','#484BB0','#94A5FA'],
  plum: ['#803D56','#32162C','#FFECE4','#F5A69C','#A64F68','#FFB99D'],
};
for (const colors of Object.values(palettes)) {
  colors.forEach((c,i) => colors[i] = c.slice(1).match(/../g).map(v => parseInt(v,16)));
}
function paint(x,y,small,state,colors) {
  const dx = Math.max(0, Math.abs(x-.5)-.249);
  const dy = Math.max(0, Math.abs(y-.5)-.249);
  const rim = Math.hypot(dx,dy);
  let rgb;
  if (rim < .224) {
    rgb = mix(colors[0],colors[1], .38*x+.74*y);
    if (rim>.218) rgb = mix(rgb,colors[2],.15);
    const a=small ? .18:.207, b=.522, c=small ? .86:.835;
    const top=.151+(b-x)*.51;
    const fold=.544+(b-x)*.51;
    const end=.544+(x-b)*.51;
    const base=.544+(b-a)*.51+(x-a)*.51;
    if(x>=a && x<=b && y>=top && y<=fold) {
      rgb = mix(colors[2],colors[3], .72*(b-x)+1.83*(y-top));
    } else if (x>=a && x<=c && y>Math.max(fold,end) && y<=Math.min(base,.544+(c-b)*.51+(c-x)*.51)) {
      rgb = mix(colors[4],colors[5], (y-fold)*3.4);
    }
  }
  if (state) {
    const u=x-.766, v=y-.765, radius=Math.hypot(u,v);
    if (radius<.258) rgb=ink;
    if (radius<.218) {
      rgb=state==='paused'?[242,189,114]:state==='rest'?[143,200,185]:ivory;
      if (state==='paused' ? Math.abs(u)>.027 && Math.abs(u)<.102 && Math.abs(v)<.113
        : state==='rest' ? Math.hypot(u-.05,v+.044)>.115 && radius<.129
        : u>-.073 && u<.137-Math.abs(v)*1.58) rgb=ink;
    }
  }
  return rgb;
}
export function renderIconRGBA(size, state, palette = 'frost') {
  const rgba=Buffer.alloc(size*size*4);
  const samples=size<128?6:size<512?3:2;
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    const p=(y*size+x)*4;
    let n=0, red=0,green=0,blue=0;
    for(let i=0;i<samples;i++) for(let j=0;j<samples;j++) {
      const c=paint((x+(i+.5)/samples)/size,(y+(j+.5)/samples)/size,size<=24,state,palettes[palette]);
      if(c){n++;red+=c[0];green+=c[1];blue+=c[2];}
    }
    if(n){
      rgba[p]=Math.round(red/n);rgba[p+1]=Math.round(green/n);rgba[p+2]=Math.round(blue/n);
      rgba[p+3]=Math.round(n*255/(samples*samples));
    }
  }
  return rgba;
}
