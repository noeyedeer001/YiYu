// Offline, deterministic PCM loops. No samples, network calls or audio dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const media = fileURLToPath(new URL('../resources/media/', import.meta.url));
const rate = 24000;
const tau = Math.PI * 2;
const {sin, exp} = Math;
let seed = 7421;
const noise = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1);

function render(group, id, length, generate) {
  const dest = path.join(media,group,id+'.wav');
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  if (fs.existsSync(dest) && fs.statSync(dest).mtimeMs > fs.statSync(fileURLToPath(import.meta.url)).mtimeMs &&
      fs.statSync(dest).size === 44+length*rate*2) return;
  seed = [...id].reduce((v,c)=>v*31+c.charCodeAt(0)>>>0,7421);
  const data = new Float32Array(length*rate);
  generate(data);
  let peak=0, power=0;
  for(const value of data){peak=Math.max(peak,Math.abs(value));power+=value*value;}
  if (!Number.isFinite(peak) || !peak) throw Error(id);
  const gain = Math.min(.82/peak, .105/Math.sqrt(power/data.length));
  const wav = Buffer.alloc(44+2*data.length);
  wav.write('RIFF'); wav.writeUInt32LE(wav.length-8,4);
  wav.write('WAVEfmt ',8); wav.writeUInt32LE(16,16);
  wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22);
  wav.writeUInt32LE(rate,24); wav.writeUInt32LE(rate*2,28);
  wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34);
  wav.write('data',36); wav.writeUInt32LE(wav.length-44,40);
  for(let i=0;i<data.length;i++) wav.writeInt16LE(Math.round(32767*gain*data[i]),44+i*2);
  fs.writeFileSync(dest,wav);
}

// Wrap notes across the end so chord tails overlap the start of each loop.
const ids=['serene-view','possible-dreams','forest-mist','valley-sunset','beautiful-dream','moonlight-lounge','chillax'];
const chords = [[0,7,14,16,23],[-3,4,12,16,19],[-7,0,9,12,16],[-5,2,9,14,19],[4,11,14,19,23],[-10,-3,7,12,17]];
const runs = [[0,1,2,3],[2,4,1,3],[1,5,2,0],[2,3,4,1],[0,4,2,5],[1,4,5,3],[5,2,0,3]];
ids.forEach((id,index)=>render('music',id,80,data=>{
  const root=[48,50,45,46,53,43,49][index];
  const attack=[.04,.01,.015,.27,.007,.065,.12][index];
  function note(at, pitch, volume, decay){
    const f=tau*440*2**((pitch-69)/12);
    const offset=Math.round(at*rate);
    for(let j=0;j<rate*5;j++){
      const t=j/rate;
      const amp=volume*(1-exp(-t/attack))*exp(-t/decay)*Math.min(1,(5-t)*3);
      const phase=t*f;
      const tone=sin(phase)+.28*sin(phase*1.0018)+(.09+index*.027)*sin(phase*2)*exp(-t*2)+.06*sin(phase*3)*exp(-t*4);
      data[(offset+j)%data.length]+=amp*tone;
    }
  }
  for(let bar=0;bar<16;bar++){
    const chord=chords[runs[index][bar%4]];
    note(bar*5,root+chord[0]-12,.48,2.45);
    chord.slice(1,4).forEach((key,i)=>note(bar*5+.09*i,root+key,.24,1.7));
    for(let k=0;k<4;k++){
      if (noise()<-.52 || (bar%4===3 && k>1)) continue;
      const degree=1+Math.floor((noise()+1)*2);
      note(bar*5+.625+k*1.25,root+chord[degree]+(index===4?12:0),.15+.05*noise(),.85);
    }
  }
}));

for(const id of ['rain','ocean','stream','campfire','forest','night'])render('sounds',id,24,data=>{
  let soft=0,deep=0,rumble=0,crackle=0,ping=0,f=0;
  for(let i=0;i<data.length;i++){
    const t=i/rate, w=t*tau/24, n=noise();
    soft+=.3*(n-soft);
    deep+=.032*(n-deep);
    rumble+=.006*(n-rumble);
    crackle*=.988; ping*=.997;
    if(noise()>.99965){crackle=.23;ping=.035;f=900+510*noise();}
    const tide=.65+.25*sin(3*w)+.1*sin(7*w);
    const chirp=Math.max(0,sin(17*w))**4*(.5+.5*sin(350*w));
    const value={
      rain:.19*soft+.05*n+ping*sin(tau*f*t),
      ocean:tide*(deep+.14*soft)+.6*rumble,
      forest:rumble+(.19+.16*sin(5*w))*deep+.01*soft,
      campfire:rumble*.6+.1*deep+crackle*n,
      stream:.28*soft+.42*deep+ping*2*sin(tau*f*t),
      night:.032*deep+.009*soft+.012*chirp*sin(tau*3610*t)+.005*sin(tau*2880*t)*Math.max(0,sin(23*w))**6,
    }[id];
    data[i]=value*Math.min(1,i/350,(data.length-1-i)/350);
  }
});
