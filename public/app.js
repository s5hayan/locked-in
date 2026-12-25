{
const $=i=>document.getElementById(i),app=$('app'),KEY='showup1',rs=n=>'₹'+n.toLocaleString('en-IN'),pl=(n,w)=>n+' '+w+(n==1?'':'s');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const plans=()=>[
 {name:'Push',ex:[newEx('bench',{sets:3,kg:40}),newEx('ohp',{sets:3,kg:25}),newEx('lateral',{kg:7.5,rest:45}),newEx('pushdown',{kg:20,rest:45}),newEx('pushup',{sets:2})]},
 {name:'Pull',ex:[newEx('deadlift',{kg:60,rest:90}),newEx('pulldown',{kg:40}),newEx('row',{kg:30}),newEx('curl',{kg:10,rest:45})]},
 {name:'Legs',ex:[newEx('squat',{kg:50,rest:90}),newEx('rdl',{kg:40}),newEx('lunge'),newEx('calf',{rest:30}),newEx('plank')]},
 {name:'No equipment',ex:[newEx('jack',{sets:2,rest:20}),newEx('bwsquat'),newEx('pushup'),newEx('climber',{rest:30}),newEx('situp',{rest:30})]}];
const fresh=()=>({s:'choose',lang:'hi',from:'setup',coaches:COACHES(),who:0,tab:'look',line:'',n:3,amt:100,day:0,hits:[],start:Date.now(),pay:0,plans:plans(),cur:0,open:-1,sess:null,voice:true,speed:'normal',tap:false,draft:'',last:null});
let st=fresh(),scene={anim:'idle',mood:'',face:''},shoutUntil=0,undo=null,toastT=0;
const W=()=>st.plans[st.cur];

/* ---------- Voice and sound ---------- */
let ac;
const me=()=>st.coaches[st.who],lines=()=>LINES[st.lang][me().voice.mood];
// my().x is a line to read. pick('x') is a line to read (t) with the recorded clip that says it (c).
const my=()=>({blurb:MOODS[me().voice.mood].blurb,hello:n=>lines().hello[0].replace('{n}',n),...Object.fromEntries(Object.entries(lines()).filter(([k,v])=>k!='hello'&&!Array.isArray(v[0])).map(([k,v])=>[k,v[0]]))});
const pick=k=>{const v=lines()[k];if(!Array.isArray(v[0]))return{t:v[0],c:k};const i=Math.floor(Math.random()*v.length);return{t:v[i][0],c:k+i}};
const player=makeVoice(()=>ac),vo=()=>({lang:st.lang,...me().voice}),hush=()=>player.stop();
const hello=()=>me().name==COACHES()[me().voice.kind=='male'?0:1].name?['hello']:[{text:said(lines().hello).replace('{n}',me().name)}];
function wake(){ac=wakeAudio(ac,st.voice)}
// Once sound has started, any tap or return to the page brings it back if the phone cut it off.
addEventListener('pointerdown',()=>{if(ac&&ac.state!='running')wake()},true);
function tone(f,d=.09,type='square',v=.12,to=f,at=0){if(!ac||!st.voice)return;try{const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}}
const whistle=()=>{for(let i=0;i<9;i++)tone(i%2?2350:2050,.05,'square',.09,i%2?2050:2350,i*.045)},thud=()=>tone(150,.12,'square',.16,55),win=()=>[523,659,784,1047].forEach((f,i)=>tone(f,.16,'square',.12,f,i*.12));
// Everything he says also appears in his bubble, so it works on mute.
// parts: what to say, as recorded clips (a number or clip id) or {text} for a live line.
function yell(text,{parts=[{text}],loud=true}={}){
  const b=$('say');if(b){b.textContent=text;b.classList.remove('yell');b.classList.toggle('long',text.length>14);if(loud){void b.offsetWidth;b.classList.add('yell')}}
  shoutUntil=performance.now()+(loud?650:1100);
  if(st.voice&&ac)player.say(vo(),parts,text);
}

/* ---------- Shared pieces ---------- */
const stage=(say,extra='')=>`<div class="stage" id="stg"><canvas id="stage" role="img" aria-label="Pixel art gym coach"></canvas><div class="say" id="say">${esc(say)}</div>${extra}</div>`;
const barHTML=m=>`<div class="bar" role="img" aria-label="${rs(m.earned)} earned, ${rs(m.lost)} lost, ${rs(m.open)} to go">${m.cells.map(w=>`<div>${w.map(c=>`<i class="${c}"></i>`).join('')}</div>`).join('')}</div>`;
const dose=e=>`${e.sets} × ${e.unit=='sec'?(e.amount>=60&&e.amount%60==0?e.amount/60+' min':e.amount+' sec'):e.amount}${e.kg?` at ${e.kg} kg`:''}`;
const mins=p=>Math.max(1,Math.round(p.reduce((a,e)=>a+e.sets*((e.unit=='sec'?e.amount:e.amount*repTime(e,st.speed))+e.rest),0)/60));
const thumbs=()=>app.querySelectorAll('canvas[data-a]').forEach(c=>paintThumb(c,c.dataset.a,me().look));
const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
function toast(t,fn){clearTimeout(toastT);$('toast')?.remove();const d=document.createElement('div');d.className='toast';d.id='toast';d.setAttribute('role','status');d.innerHTML=`<span>${esc(t)}</span>${fn?'<button id="undo">Undo</button>':''}`;app.append(d);if(fn)on('undo',()=>{d.remove();fn()});toastT=setTimeout(()=>d.remove(),5000)}

/* ---------- Screens ---------- */
const SW={skin:SKIN,hair:HAIR,top:KIT,shorts:KIT},cap=s=>s[0].toUpperCase()+s.slice(1);
const views={
choose(){
  scene={group:true};
  app.innerHTML=stage('Who’s training you?',st.coaches.map((c,i)=>`<button class="half ${i?'r':''} ${i==st.who?'sel':''}" data-w="${i}" aria-pressed="${i==st.who}"><span>${esc(c.name)}</span></button>`).join(''))+`<div class="panel"><h1 style="font-size:46px">${esc(me().name)}</h1><p class="note">${my().blurb}</p>
   <div class="row langs" role="group" aria-label="Coach’s language">${Object.entries(LANGS).map(([k,l])=>`<button class="btn ${st.lang==k?'on':''}" data-g="${k}" aria-pressed="${st.lang==k}">${l.label}</button>`).join('')}</div>
   <div class="row" style="margin:10px 0"><button class="btn" id="hear" style="flex:1;min-height:52px">Hear voice</button><button class="btn" id="look" style="flex:1;min-height:52px">Edit coach</button></div><button class="big" id="take">Train with ${esc(me().name)}</button></div>`;
  const hi=()=>{wake();yell(my().hello(me().name),{parts:hello()})};player.warm(vo());
  app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{st.lang=b.dataset.g;go('choose');app.querySelector(`[data-g=${st.lang}]`).focus({preventScroll:true});hi()});
  app.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{st.who=+b.dataset.w;go('choose');app.querySelector(`[data-w="${st.who}"]`).focus({preventScroll:true});hi()});
  on('hear',hi);on('look',()=>{st.tab='look';go('coach')});on('take',()=>{hush();go(st.from)});
},
coach(){
  const c=me(),l=c.look,v=c.voice;scene={anim:'idle'};
  const sw=k=>`<fieldset><legend>${cap(k)}</legend><div class="chips">${Object.keys(SW[k]).map(n=>`<button class="sw" data-lk="${k}" data-v="${n}" style="--c:${SW[k][n][0]};--d:${SW[k][n][1]}" aria-label="${cap(n)}" aria-pressed="${l[k]==n}"></button>`).join('')}</div></fieldset>`;
  const chips=(k,t,o,cur,attr='lk')=>`<fieldset><legend>${t}</legend><div class="chips">${Object.entries(o).map(([n,x])=>`<button class="btn ${cur==n?'on':''}" data-${attr}="${k}" data-v="${n}" aria-pressed="${cur==n}">${x}</button>`).join('')}</div></fieldset>`;
  const slide=(k,t,a,b,lo,hi)=>`<fieldset><legend><label for="v${k}">${t}</label></legend><div class="row"><small>${a}</small><input type="range" id="v${k}" min="${lo}" max="${hi}" step=".02" value="${v[k]}"><small>${b}</small></div></fieldset>`;
  app.innerHTML=`<div class="top"><button id="back" class="btn">Done</button><h1>Edit coach</h1><button class="link" id="orig">Reset</button></div>${stage('Looking good.')}
   <div class="row two">${['look','voice'].map(t=>`<button class="btn ${st.tab==t?'on':''}" data-tab="${t}" aria-pressed="${st.tab==t}">${cap(t)}</button>`).join('')}</div><div class="scroll"><div class="pad" style="padding-top:4px">
   ${st.tab=='look'?`<fieldset><legend><label for="cname">Name</label></legend><input id="cname" maxlength="14" value="${esc(c.name)}" autocomplete="off"></fieldset>
    ${chips('style','Hairstyle',STYLES,l.style)}${l.style=='bald'&&l.face=='none'?'':sw('hair').replace('>Hair<','>Hair colour<')}${sw('skin')}${chips('face','Face',FACES,l.face)}
    <fieldset><legend>Extras</legend><div class="chips">${[['band','Headband'],['glasses','Glasses'],['lash','Lashes']].map(([k,t])=>`<button class="btn ${l[k]?'on':''}" data-tg="${k}" aria-pressed="${l[k]}">${t}</button>`).join('')}</div></fieldset>
    ${sw('top')}${sw('shorts')}${chips('build','Build',{broad:'Broad',slim:'Slim'},l.build)}`
   :`${chips('mood','Attitude',{tough:MOODS.tough.label,hype:MOODS.hype.label},v.mood,'vc')}${chips('kind','Voice type',{male:'Male',female:'Female'},v.kind,'vc')}
    ${slide('tune','Tone','Deeper','Higher',.88,1.14)}
    <fieldset><legend><label for="tryt">Try a line</label></legend><input id="tryt" maxlength="80" value="${esc(st.line)}" placeholder="${st.lang=='hi'?'Kal se nahi, aaj se!':'Not tomorrow. Today!'}" autocomplete="off"><button class="btn" id="tryb" style="width:100%;min-height:50px;margin-top:8px">Say it</button><p class="note">Spoken live by Sarvam.</p></fieldset>`}</div></div>`;
  const redo=sel=>{const y=app.querySelector('.scroll').scrollTop;go('coach');app.querySelector('.scroll').scrollTop=y;if(sel)app.querySelector(sel)?.focus({preventScroll:true})},demo=()=>{wake();const x=pick('push');yell(`8! ${x.t}`,{parts:[8,x.c]})};
  on('back',()=>{c.name=c.name.trim()||COACHES()[st.who].name;go('choose')});
  on('orig',()=>{const old=JSON.parse(JSON.stringify(c));st.coaches[st.who]=COACHES()[st.who];redo();toast('Back to the original',()=>{st.coaches[st.who]=old;redo()})});
  app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{st.tab=b.dataset.tab;go('coach')});
  app.querySelectorAll('[data-lk]').forEach(b=>b.onclick=()=>{l[b.dataset.lk]=b.dataset.v;redo(`[data-lk=${b.dataset.lk}][data-v=${b.dataset.v}]`)});
  app.querySelectorAll('[data-tg]').forEach(b=>b.onclick=()=>{l[b.dataset.tg]=!l[b.dataset.tg];redo(`[data-tg=${b.dataset.tg}]`)});
  app.querySelectorAll('[data-vc]').forEach(b=>b.onclick=()=>{const{vc:k,v:x}=b.dataset;v[k]=x;redo(`[data-vc=${k}][data-v=${x}]`);demo()});
  const inp=(id,f,ev='oninput')=>{if($(id))$(id)[ev]=e=>{f(e.target.value);save()}};
  inp('cname',x=>c.name=x);inp('vtune',x=>v.tune=+x);if($('vtune'))$('vtune').onchange=demo;
  inp('tryt',x=>st.line=x);const talk=()=>{wake();yell(st.line.trim()||$('tryt').placeholder)};on('tryb',talk);if($('tryt'))$('tryt').onkeydown=e=>{if(e.key=='Enter')talk()};
},
setup(){
  scene={anim:'point'};
  const row=(k,l,o,f)=>`<div class="pick" role="group" aria-label="${l}"><span>${l}</span><div>${o.map(v=>`<button class="btn ${st[k]==v?'on':''}" data-k="${k}" data-v="${v}" aria-pressed="${st[k]==v}">${f(v)}</button>`).join('')}</div></div>`;
  app.innerHTML=stage('Put money on it. Train with me and you earn it back.')+`<div class="panel" style="text-align:left">${row('n','Days a week',[2,3,4,5],v=>v)}${row('amt','Per workout',[50,100,200],rs)}
   <div class="row sp cash" style="margin:14px 0"><span>4 weeks. Miss one, lose ${rs(st.amt)}.</span><strong>${rs(st.n*WEEKS*st.amt)}</strong></div><button class="big" id="commit"><i></i><span>Hold to commit</span></button><p class="note" style="text-align:center">Prototype. No real money moves.</p></div>`;
  app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const{k,v}=b.dataset;st[k]=+v;go('setup');app.querySelector(`[data-k=${k}][data-v="${v}"]`).focus()});
  const b=$('commit');let t;const dn=()=>{b.classList.add('hold');clearTimeout(t);t=setTimeout(()=>{wake();st.start=Date.now();go('home')},900)},up=()=>{clearTimeout(t);b.classList.remove('hold')};
  b.onpointerdown=dn;b.onpointerup=b.onpointerleave=b.onpointercancel=up;b.oncontextmenu=e=>e.preventDefault();b.onkeydown=e=>{if((e.key==' '||e.key=='Enter')&&!e.repeat)dn()};b.onkeyup=b.onblur=up;
},
home(){
  const m=money(st),w=m.wk,dow=st.day%7,done=st.hits.includes(st.day),need=Math.max(0,st.n-m.v[w]),spare=7-dow-(done?1:0)-need;let say;
  if(done){scene={anim:'idle',mood:'win',face:'glad'};say=need?`${my().done} ${pl(need,'more workout')} this week.`:'Full week done. Go eat something.'}
  else if(dow==0&&m.short){scene={anim:'cross',mood:'bad',face:'mad'};say=`You skipped ${pl(m.short,'workout')}. ${rs(m.short*st.amt)} gone.`}
  else if(!need){scene={anim:'idle',mood:'win',face:'glad'};say='Week done. Rest up.'}
  else if(spare<=0){scene={anim:'cross',mood:'bad',face:'mad'};say=spare<0?'You’re behind. Save what’s left.':`No days left to skip. ${rs(st.amt)} is on the line.`}
  else{scene={anim:'point'};say=`${st.hits.length?my().back:my().start} ${pl(need,'workout')} this week.`}
  const d0=new Date(st.start),days=Array.from({length:7},(_,i)=>{const d=w*7+i,dt=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+d),hit=st.hits.includes(d);
    return `<div class="${hit?'hit ':''}${i==dow?'now':''}">${dt.toLocaleDateString('en',{weekday:'short'})}<b aria-label="${hit?'trained':i==dow?'today':'no workout'}">${hit?'<svg width="16" height="14" viewBox="0 0 8 7" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M6 0h2v2H7v1H6v1H5v1H4v1H3v1H2V6H1V5H0V3h1v1h1v1h1V4h1V3h1V2h1z"/></svg>':''}</b></div>`}).join('');
  const p=W().ex;
  app.innerHTML=`<div class="scroll">${stage(say,`<button class="btn swap" id="swap">${esc(me().name)}: change</button>`)}<div class="pad"><div class="hud">${days}</div>
   <div class="cash row sp"><span><strong>${rs(m.earned)}</strong> earned back</span><span class="note" style="margin:0">of ${rs(m.total)}</span></div>${barHTML(m)}
   ${m.lost?`<p class="note">${rs(m.lost)} lost.${m.canWin?` Each extra workout this week wins back ${rs(st.amt/2)}.`:''}</p>`:''}
   <div class="tabs">${st.plans.map((x,i)=>`<button class="btn ${i==st.cur?'on':''}" data-p="${i}" aria-pressed="${i==st.cur}">${esc(x.name)}</button>`).join('')}<button class="btn" id="add">+ New</button></div>
   <div class="row sp" style="margin-top:14px"><span class="note" style="margin:0">${p.length?`${pl(p.length,'exercise')}, about ${mins(p)} min`:'Nothing in here yet'}</span><button class="link" id="edit">Edit workout</button></div>
   <ul class="list" style="margin-top:4px">${p.map(e=>`<li class="card item"><canvas data-a="${libOf(e.id).anim}"></canvas><div><b>${esc(e.name)}</b><small>${dose(e)}</small></div></li>`).join('')}</ul>
   <div class="demo"><span>Prototype, day ${st.day+1} of 28</span><span><button id="next">Next day</button><button id="reset">Restart</button></span></div></div></div>
   <div class="foot"><button class="big" id="start">${p.length?(done?'Train again':'Start workout'):'Add exercises'}</button></div>`;
  thumbs();
  app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const y=app.querySelector('.scroll').scrollTop;st.cur=+b.dataset.p;go('home');app.querySelector('.scroll').scrollTop=y});
  on('swap',()=>{st.from='home';go('choose')});
  on('add',()=>{st.plans.push({name:'Workout '+(st.plans.length+1),ex:[]});st.cur=st.plans.length-1;st.open=-1;go('edit')});
  on('edit',()=>{st.open=-1;go('edit')});
  on('next',()=>{st.day++;go(st.day>=WEEKS*7?'end':'home')});on('reset',()=>{st={...fresh(),plans:st.plans,cur:st.cur,coaches:st.coaches,who:st.who};go('choose')});
  on('start',()=>{if(!p.length)return go('edit');wake();st.sess=newSess(JSON.parse(JSON.stringify(p)));go('live');yell(my().ready,{parts:[{text:intro(p[0])},'ready']});tick0()});
},
edit(){
  const p=W().ex,steps={sets:['Sets',1,1,20],amount:['',1,1,100],kg:['Weight',2.5,0,500],rest:['Rest',15,0,600]};
  app.innerHTML=`<div class="top"><button id="back" class="btn">Done</button><h1>Edit workout</h1></div><div class="scroll"><div class="pad" style="padding-top:8px">
   <label for="wname" class="note">Name</label><input id="wname" maxlength="30" value="${esc(W().name)}" autocomplete="off">
   <ul class="list">${p.map((e,i)=>`<li class="card"><button class="item" data-o="${i}" aria-expanded="${st.open==i}"><canvas data-a="${libOf(e.id).anim}"></canvas><div><b>${esc(e.name)}</b><small>${dose(e)}, rest ${e.rest} sec</small></div></button>
    ${st.open==i?`<div class="fields">${Object.keys(steps).filter(k=>k!='kg'||libOf(e.id).w).map(k=>`<div class="stepper"><span>${k=='amount'?(e.unit=='sec'?'Seconds':'Reps'):steps[k][0]}</span><div><button class="btn" data-s="${k},-1" aria-label="Less">−</button><output>${e[k]}${k=='kg'?' kg':k=='rest'?' s':''}</output><button class="btn" data-s="${k},1" aria-label="More">+</button></div></div>`).join('')}
     <div class="row" style="flex-wrap:wrap"><button class="btn" data-m="unit">${e.unit=='sec'?'Count reps':'Use a timer'}</button>${i?'<button class="btn" data-m="up">Move up</button>':''}${i<p.length-1?'<button class="btn" data-m="down">Move down</button>':''}<button class="btn" data-m="del">Remove</button></div></div>`:''}</li>`).join('')}</ul>
   <button class="big go2" id="lib" style="margin-top:12px">+ Add exercise</button>
   <h2 style="font-size:32px;margin-top:28px">Paste your workout</h2><p class="note" style="margin-bottom:10px">One exercise per line. I’ll work out the sets, reps, weight and rest.</p>
   <textarea id="paste" aria-label="Your workout" placeholder="Bench press 4x8 60kg rest 90s&#10;Pull ups 3x10&#10;Plank 3x45s">${esc(st.draft)}</textarea>
   <button class="btn" id="parse" style="width:100%;min-height:50px;margin-top:8px">Add these</button>
   ${st.plans.length>1?'<button class="link" id="kill" style="margin:18px auto 0;display:block">Delete this workout</button>':''}</div></div>`;
  thumbs();
  const redo=()=>{const y=app.querySelector('.scroll').scrollTop;go('edit');app.querySelector('.scroll').scrollTop=y};
  on('back',()=>{if(!W().name.trim())W().name='Workout';go('home')});$('wname').oninput=e=>{W().name=e.target.value;save()};$('paste').oninput=e=>{st.draft=e.target.value;save()};
  app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{st.open=st.open==b.dataset.o?-1:+b.dataset.o;redo()});
  app.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const[k,d]=b.dataset.s.split(','),e=p[st.open],sec=k=='amount'&&e.unit=='sec',s=steps[k];e[k]=clamp(e[k]+d*(sec?5:s[1]),sec?5:s[2],sec?3600:s[3]);const key=b.dataset.s;redo();app.querySelector(`[data-s="${key}"]`).focus()});
  app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const i=st.open,e=p[i],a=b.dataset.m;
    if(a=='unit'){e.unit=e.unit=='sec'?'reps':'sec';e.amount=e.unit=='sec'?40:10}
    else if(a=='del'){p.splice(i,1);st.open=-1;redo();return toast(`${e.name} removed`,()=>{p.splice(i,0,e);redo()})}
    else{const j=i+(a=='up'?-1:1);[p[i],p[j]]=[p[j],p[i]];st.open=j}redo()});
  on('lib',()=>go('lib'));
  on('parse',()=>{const x=parseWorkout(st.draft);if(!x.length)return toast('Write one like: Squat 3x10');p.push(...x);st.draft='';redo();toast(`${pl(x.length,'exercise')} added`)});
  on('kill',()=>{const i=st.cur,x=st.plans.splice(i,1)[0];st.cur=0;go('home');toast(`${x.name} deleted`,()=>{st.plans.splice(i,0,x);st.cur=i;go('home')})});
},
lib(){
  app.innerHTML=`<div class="top"><button id="back" class="btn">Back</button><h1>Add exercise</h1></div><div style="padding:4px 18px 10px"><input id="find" type="search" placeholder="Search or type your own" aria-label="Search exercises" autocomplete="off"></div><div class="scroll"><ul class="list" id="libl" style="margin:0;padding:0 18px 20px"></ul></div>`;
  const show=()=>{const q=$('find').value.trim(),l=LIB.filter(x=>(x.name+' '+x.group).toLowerCase().includes(q.toLowerCase()));
    $('libl').innerHTML=l.map(x=>`<li><button class="card item" data-l="${x.id}"><canvas data-a="${x.anim}"></canvas><div><b>${x.name}</b><small>${x.group}</small></div></button></li>`).join('')+(q?`<li><button class="card item" data-l="custom"><canvas data-a="clap"></canvas><div><b>Add “${esc(q)}”</b><small>Your coach will count it, but has no demo for it</small></div></button></li>`:'');
    thumbs();$('libl').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{W().ex.push(newEx(b.dataset.l,b.dataset.l=='custom'?{name:q.slice(0,40)}:{}));st.open=W().ex.length-1;go('edit');app.querySelector('[aria-expanded=true]')?.scrollIntoView({block:'center'})})};
  $('find').oninput=show;show();on('back',()=>go('edit'));
},
live(){
  const s=st.sess;
  app.innerHTML=`<div class="top"><button class="btn" id="quit">End</button><span class="pix" style="flex:1;text-align:center;font-size:27px">${esc(W()?.name||'Workout')}</span><button class="btn" id="mute" aria-pressed="${st.voice}">${st.voice?'Sound on':'Sound off'}</button></div><div class="segs" id="segs"></div><div class="gap" style="height:8px;flex:none"></div>
   ${stage(my().ready)}<div class="panel" id="pan"><h2 id="nm"></h2><p class="note" id="sub"></p><div class="count" id="cnt" role="timer"></div>
   <div class="acts"><button class="btn" id="pause">Pause</button><button class="btn on" id="main"></button><button class="btn" id="skip" aria-label="Skip exercise">Skip</button></div>
   <div class="opts" id="opts"><button data-t="slow">Slow</button><button data-t="normal">Normal</button><button data-t="fast">Fast</button><button data-t="tap">I’ll tap reps</button></div></div>`;
  on('mute',()=>{st.voice=!st.voice;if(!st.voice)hush();wake();$('mute').textContent=st.voice?'Sound on':'Sound off';$('mute').setAttribute('aria-pressed',st.voice);save()});
  on('pause',()=>pause(true));on('quit',()=>pause(true));
  on('skip',()=>skipExercise(s,event));
  on('main',()=>{wake();const e=s.plan[s.i];if(s.phase!='work'){s.phase='work';s.t=0;s.rep=0;event('go')}else if(st.tap&&e.unit=='reps')addRep(s,event);else finishSet(s,event,true);hud()});
  $('stg').onclick=e=>{if(st.tap&&s.phase=='work'&&!s.paused&&s.plan[s.i].unit=='reps'&&!e.target.closest('.cover'))addRep(s,event)};
  app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const v=b.dataset.t,old=s.rep;st.tap=v=='tap';if(!st.tap)st.speed=v;s.t=s.phase=='work'&&s.plan[s.i].unit=='reps'?old*repTime(s.plan[s.i],st.speed):s.t;hud();save()});
  hud();if(s.paused)pause(true);
},
fin(){
  const m=money(st),l=st.last;scene={anim:l.ok?'cheer':'cross',mood:l.ok?'win':'bad',face:l.ok?'glad':'mad'};
  const say=!l.ok?`Only ${l.done} of ${l.total} sets. Doesn’t count.`:st.pay?`${rs(st.pay)} earned back!`:my().bonus;
  app.innerHTML=stage(say)+`<div class="panel" style="text-align:left"><h1 style="font-size:42px">${l.ok?'Workout complete':'Workout cut short'}</h1>
   <div class="stats">${[[l.done,'sets'],[l.reps,'reps'],[Math.round(l.kg).toLocaleString('en-IN'),'kg lifted'],[mmss(l.secs),'time']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
   ${l.ok?`<div class="cash row sp"><span><strong>${rs(m.earned)}</strong> earned back</span><span class="note" style="margin:0">of ${rs(m.total)}</span></div>${barHTML(m)}`:`<p class="note">Finish at least 80% of your sets to earn your money back. You can still go again today.</p>`}
   <button class="big" id="ok" style="margin-top:18px">Done</button></div>`;
  on('ok',()=>go('home'));
},
end(){
  const m=money(st),good=m.earned>=m.total/2;scene={anim:good?'cheer':'cross',mood:good?'win':'bad',face:good?'glad':'mad'};
  app.innerHTML=stage(m.lost?`${pl(st.hits.length,'workout')} in 4 weeks.`:'You did every single one!')+`<div class="panel" style="text-align:left"><h1 style="font-size:42px">${rs(m.earned)} back to you</h1><p class="note">${m.lost?rs(m.lost)+' lost to skipped days.':'You lost nothing.'}</p>${barHTML(m)}<button class="big" id="ok" style="margin-top:20px">Go again</button></div>`;
  on('ok',()=>{st={...fresh(),n:st.n,amt:st.amt,plans:st.plans,cur:st.cur,voice:st.voice,speed:st.speed,tap:st.tap,coaches:st.coaches,who:st.who};go('setup')});
}};

/* ---------- Live session ---------- */
function hud(){
  const s=st.sess;if(!s||st.s!='live'||!$('cnt'))return;const e=s.plan[s.i],work=s.phase=='work',reps=e.unit=='reps';
  const set=(id,v)=>{const el=$(id);if(el.innerHTML!=v)el.innerHTML=v};
  const len=work?e.amount:s.phase=='rest'?s.restFor:READY,left=Math.max(0,Math.ceil(len-s.t));
  set('nm',(s.phase=='rest'?'Next: ':'')+esc(e.name));set('sub',`Set ${s.set} of ${e.sets}${e.kg?`, ${e.kg} kg`:''}${work?'':`, ${reps?e.amount+' reps':e.amount+' sec'}`}`);
  set('cnt',work&&reps?`${s.rep}<small>of ${e.amount}</small>`:left>59?mmss(left):left+'');
  set('main',!work?'Go now':st.tap&&reps?'+1 rep':'Set done');
  $('opts').style.visibility=reps?'':'hidden';app.querySelectorAll('[data-t]').forEach(b=>{const v=b.dataset.t,o=st.tap?v=='tap':v==st.speed;b.className=o?'on':'';b.setAttribute('aria-pressed',o)});
  $('pan').className='panel '+(work?(reps?e.amount-s.rep<=3:left<=5)?'last':'':'rest');
  let n=0;set('segs',s.plan.map((x,i)=>Array.from({length:x.sets},(_,k)=>{const c=i<s.i||(i==s.i&&k<s.set-1)?'d':i==s.i&&k==s.set-1?'n':'';n++;return`<i class="${c}${k==x.sets-1&&i<s.plan.length-1?' g':''}"></i>`}).join('')).join(''));
  const a=libOf(e.id).anim;scene=work?{anim:a,face:'mad',sweat:reps?s.rep>e.amount*.5:s.t>e.amount*.5}:s.phase=='rest'&&left>5?{anim:'idle'}:{anim:a,still:true};
}
const intro=e=>st.lang=='hi'?`${e.name}. ${e.amount} ${e.unit=='sec'?'seconds':'reps'}${e.kg?`, ${e.kg} kilo`:''}.`:`${e.name}, ${e.amount} ${e.unit=='sec'?'seconds':'reps'}${e.kg?`, ${e.kg} kg`:''}.`;
const restLine=(n,e)=>({text:st.lang=='hi'?`${n} second का rest.${e?` अगला, ${intro(e)}`:''}`:`Rest ${n} seconds.${e?` Next, ${intro(e)}`:''}`});
// What comes after this set, so the live line can be fetched while the set is still going.
const upNext=s=>{const e=s.plan[s.i];return s.set<e.sets?restLine(e.rest):s.plan[s.i+1]&&restLine(e.rest,s.plan[s.i+1])};
function event(k,v){
  const s=st.sess,e=s.plan[s.i];
  if(k=='rep'){const left=e.amount-v;thud();buzz(30);$('stg').classList.remove('hit');void $('stg').offsetWidth;$('stg').classList.add('hit');
    if(left>0){const x=left==2?pick('two'):left==1?pick('last'):v%5==0?pick('push'):null;yell(x?`${v}! ${x.t}`:v+'!',{parts:v>30?[{text:v+'!'}]:x?[v,x.c]:[v]})}}
  else if(k=='go'){whistle();buzz(80);const n=upNext(s);if(n&&st.voice&&ac&&e.rest)player.ready(vo(),[n]);setTimeout(()=>{if(st.sess==s&&s.phase=='work'&&!s.rep&&!s.paused)yell(my().go,{parts:['go']})},350)}
  else if(k=='left'){if(v>5){if(s.phase=='rest'&&s.restFor<17)return;const x=pick(s.phase=='rest'?'up':'hold');yell(`${v} ${LINES[st.lang].sec[0]} ${x.t}`,{parts:[v<=30?v:{text:v+''},'sec',x.c]})}else{tone(v==1?880:660);yell(v+'!',{parts:[v]})}}
  else if(k=='rest'){whistle();buzz([60,60,60]);const x=pick('good');yell(x.t+' Rest.',{loud:false,parts:[x.c,restLine(v,s.set==1&&e)]})}
  else if(k=='ready')yell(e.name+'!',{parts:[{text:intro(e)},'ready']});
  else if(k=='over')return finish();
  hud();save();
}
function finish(){
  const s=st.sess,total=setsIn(s.plan),ok=s.done/total>=EARN_AT,was=money(st).earned;s.over=true;
  if(ok&&!st.hits.includes(st.day))st.hits.push(st.day);st.pay=money(st).earned-was;
  st.last={ok,done:s.done,total,reps:s.reps,kg:s.kg,secs:s.secs};st.sess=null;go('fin');
  if(ok){win();yell($('say').textContent,{parts:st.pay?['win',{text:st.lang=='hi'?`${st.pay} rupees वापस!`:`You earned back ${st.pay} rupees!`}]:['win']})}else yell($('say').textContent,{parts:['fail'],loud:false});
}
function pause(p){
  const s=st.sess;if(!s)return;s.paused=p;$('cov')?.remove();save();guard();if(!p){last=performance.now();return}
  hush();const d=document.createElement('div'),need=Math.ceil(setsIn(s.plan)*EARN_AT)-s.done;d.className='cover';d.id='cov';
  d.innerHTML=`<h2>Paused</h2><p style="margin:0 0 6px">${need>0?`${pl(need,'more set')} to earn today’s money.`:'You’ve done enough to earn today’s money.'}</p><button class="big" id="res">Keep going</button><button class="btn" id="stop">End workout</button>`;
  app.append(d);on('res',()=>{wake();pause(false);yell(my().resume,{parts:['resume']})});on('stop',finish);$('res').focus();
}
let last=performance.now(),lock=null;
const tick0=async()=>{last=performance.now();try{lock=await navigator.wakeLock?.request('screen')}catch{}};
setInterval(()=>{const n=performance.now(),dt=(n-last)/1000;last=n;const s=st.sess;if(st.s!='live'||!s||s.paused)return;step(s,dt,st.speed,st.tap,event);hud()},60);
document.addEventListener('visibilitychange',()=>{const s=st.sess;if(st.s!='live'||!s)return;if(document.hidden){if(s.phase!='rest')pause(true)}else{if(ac)wake();tick0()}});

/* ---------- Animation: 12 frames a second, like a real sprite ---------- */
const calm=matchMedia('(prefers-reduced-motion:reduce)');let drawn=0;
function frame(n){
  requestAnimationFrame(frame);const cv=$('stage');if(!cv||n-drawn<80)return;drawn=n;
  const s=st.sess,ease=x=>(1-Math.cos(x*2*Math.PI))/2,a=scene.anim;let t;
  if(st.s=='live'&&s&&s.phase=='work'){const e=s.plan[s.i],timed=e.unit=='sec';
    if(timed)t=['plank'].includes(a)?ease(s.t/2.4):ease(s.t/({jack:.9,climber:.6,knees:.55,run:.65}[a]||2.4));
    else if(st.tap)t=Math.max(0,1-(performance.now()-shoutUntil+650)/700);else t=ease((s.t/repTime(e,st.speed))%1)}
  else t=scene.still||calm.matches?0:a=='cheer'?ease(n/700):ease(n/2200);
  if(calm.matches&&st.s=='live')t=t>.5?1:0;
  const shout=performance.now()<shoutUntil,blink=n%3600<130;
  if(scene.group)return paintStage(cv,{mood:'',tall:92,wide:98,base:24,group:st.coaches.map((c,i)=>({look:c.look,x:i?25:-25,anim:i==st.who?'idle':'cross',t:i==st.who&&!calm.matches?Math.round(ease(n/2200)*8)/8:0,shout:shout&&i==st.who,blink,face:i==st.who&&c.voice.mood=='hype'?'glad':''}))});
  const tall=TALL.includes(a);
  paintStage(cv,{...scene,look:me().look,t:Math.round(t*8)/8,shout,blink,tall:st.s=='live'||tall?92:80});
}
requestAnimationFrame(frame);

const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
function go(s){clearTimeout(toastT);$('toast')?.remove();if(s!='live'){lock?.release?.();lock=null}st.s=s;app.className=s;views[s]();save();guard()}
// The phone's back button pauses a workout or goes back a screen, instead of leaving the site.
// One spare history entry exists only while there is somewhere to go back to.
let unwinding=false;
const canBack=()=>st.s=='live'?!!st.sess&&!st.sess.paused:['edit','lib','coach'].includes(st.s)||(st.s=='choose'&&st.from=='home');
function guard(){try{if(unwinding)return;if(canBack()){if(!history.state?.spare)history.pushState({spare:1},'')}else if(history.state?.spare){unwinding=true;history.back()}}catch{}}
addEventListener('popstate',()=>{
  if(unwinding){unwinding=false;return guard()}
  if(history.state?.spare||!canBack())return;
  if(st.s=='live')pause(true);else{$(st.s=='choose'?'take':'back').click();guard()}});
function boot(d){
  let s=d?.s?d:null;if(!s)try{s=JSON.parse(localStorage.getItem(KEY))}catch{}
  if(s){st={...fresh(),...s};if(!st.plans?.length)st.plans=plans();st.coaches=COACHES().map((d,i)=>{const c=st.coaches?.[i]||{};return{name:c.name||d.name,look:{...d.look,...c.look},voice:{kind:VOICES[c.voice?.kind]?c.voice.kind:d.voice.kind,mood:MOODS[c.voice?.mood]?c.voice.mood:d.voice.mood,tune:c.voice?.tune||1}}});if(!LANGS[st.lang])st.lang='hi';if(!me())st.who=0;if(!W())st.cur=0;
    // Sessions come back paused; screens from the first version map to home.
    if(st.s=='live'&&st.sess){st.sess.paused=true;if(st.sess.phase=='work'&&!st.sess.rep)st.sess.t=0}else if(!views[st.s]||st.s=='live'||(st.s=='fin'&&!st.last))st.s='home'}
  go(st.s);
}
const h=window.claude?.hot;h?.snapshot?.(()=>st);h?.ready?h.ready(boot):boot(h?.data);
}
