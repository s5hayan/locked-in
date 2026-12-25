// Coaches, and the player that makes them talk: recorded Sarvam clips first, live Sarvam speech for anything else, the device voice only as a last resort.
const COACHES=()=>[
 {name:'Bruno',look:{...LOOKS[0]},voice:{kind:'male',tune:1,mood:'tough'}},
 {name:'Maya',look:{...LOOKS[1]},voice:{kind:'female',tune:1,mood:'hype'}}];
const MOODS={tough:{label:'Tough',blurb:'Strict. Takes no excuses.'},hype:{label:'Upbeat',blurb:'Hypes up every rep.'}};
// Gym shorthand is spelled out so it is pronounced properly.
const SAY=[[/₹\s?([\d,]+)/g,(m,n)=>n.replace(/,/g,'')+' rupees'],[/\bdb\b/gi,'dumbbell'],[/\bbb\b/gi,'barbell'],[/\bkb\b/gi,'kettlebell'],[/\bohp\b/gi,'overhead press'],[/\brdls?\b/gi,'Romanian deadlift'],[/\bbw\b/gi,'body weight'],[/\bez\b/gi,'easy'],
 [/(\d)\s*kgs?\b/gi,'$1 kilos'],[/(\d)\s*secs?\b/gi,'$1 seconds'],[/(\d)\s*mins?\b/gi,'$1 minutes'],[/(\d)\s*[x×]\s*(\d)/g,'$1 sets of $2'],[/’/g,"'"]];
const sayable=t=>SAY.reduce((s,[a,b])=>s.replace(a,b),String(t));

// Browsers only allow sound after a tap, and phones cut it off after a call or app switch, so this is safe to call again and again.
// 'playback' lets an iPhone on silent still hear the coach. It can pause their music, so it is handed back when the coach is muted.
function wakeAudio(ac,loud=true){
  try{if(navigator.audioSession)navigator.audioSession.type=loud?'playback':'auto'}catch{}
  try{ac||=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!='running')ac.resume().catch(()=>{})}catch{}
  return ac}
const buzz=ms=>{try{if(navigator.userActivation?.hasBeenActive!==false)navigator.vibrate?.(ms)}catch{}};

function makeVoice(getCtx){
  const packs={},bufs=new Map();let turn=0,playing=[];
  const pack=n=>packs[n]||=fetch(`voice/${n}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{delete packs[n];throw e});
  // Recorded speech starts and ends with a little silence. Trimming it keeps counts on the beat.
  function trim(b){const d=b.getChannelData(0),hop=64;let peak=0;for(let i=0;i<d.length;i++)peak=Math.max(peak,Math.abs(d[i]));const cut=peak*.03;let a=0,z=d.length-1;
    while(a<z&&Math.abs(d[a])<cut)a++;while(z>a&&Math.abs(d[z])<cut)z--;const from=Math.max(0,a-hop)/b.sampleRate;return{b,from,len:Math.min(d.length,z+hop*12)/b.sampleRate-from,gain:Math.min(3,.95/(peak||1))}}
  const decode=ab=>new Promise((y,n)=>{const c=getCtx();if(!c)return n();c.decodeAudioData(ab,b=>y(trim(b)),n)});
  const keep=(k,f)=>{if(!bufs.has(k)){const p=f();p.catch(()=>bufs.delete(k));bufs.set(k,p)}return bufs.get(k)};
  const clip=(v,id)=>{const set=typeof id=='number'||id=='sec'?'count':v.mood,n=`${v.lang}-${v.kind}-${set}`;return keep(n+id,async()=>{const s=(await pack(n))[id];if(!s)throw 0;return decode(Uint8Array.from(atob(s),c=>c.charCodeAt()).buffer)})};
  const live=(v,text)=>keep([v.lang,v.kind,text].join('|'),async()=>{const r=await fetch('api/say',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,lang:v.lang,kind:v.kind})});if(!r.ok)throw 0;return decode(await r.arrayBuffer())});
  const get=(v,p)=>typeof p=='object'?live(v,sayable(p.text)):clip(v,p);
  function stop(){turn++;for(const s of playing)try{s.stop()}catch{}playing=[];window.speechSynthesis?.cancel()}
  function device(v,text){const y=window.speechSynthesis;if(!y)return;const all=y.getVoices(),u=new SpeechSynthesisUtterance(sayable(text)),f=/samantha|karen|veena|isha|martha|zira|heera|female/i;
    const en=all.filter(x=>/^en/i.test(x.lang)),x=en.find(x=>f.test(x.name)==(v.kind=='female')&&/IN|GB/.test(x.lang))||en[0];if(x)u.voice=x;u.lang=x?.lang||'en-IN';y.speak(u)}
  return{stop,
    warm(v){pack(`${v.lang}-${v.kind}-count`).catch(()=>{});pack(`${v.lang}-${v.kind}-${v.mood}`).catch(()=>{})},
    // Fetch a live line, or decode a clip, before it is needed.
    ready(v,parts){for(const p of parts)get(v,p).catch(()=>{})},
    async say(v,parts,plain){
      stop();const mine=turn,c=getCtx(),wait=parts.some(p=>typeof p=='object')?4000:1500;let got;
      try{got=await Promise.race([Promise.all(parts.map(p=>get(v,p))),new Promise((_,n)=>setTimeout(n,wait))])}catch{if(mine==turn)device(v,plain);return'device'}
      if(mine!=turn)return'skipped';
      let at=c.currentTime+.01;for(const g of got){const s=c.createBufferSource(),l=c.createGain();s.buffer=g.b;s.playbackRate.value=v.tune;l.gain.value=g.gain;s.connect(l).connect(c.destination);s.start(at,g.from,g.len);playing.push(s);at+=g.len/v.tune+.04}
      return'sarvam'}};
}
if(typeof module!='undefined')module.exports={sayable};
