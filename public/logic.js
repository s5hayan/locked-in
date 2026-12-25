// Pure logic: exercise library, workout text parser, money rules, session engine. No DOM here.
const WEEKS=4,EARN_AT=.8,READY=8;
// id, name, muscle group, animation, unit, default amount, seconds per rep, weighted, matcher
const LIB=[
['squat','Barbell squat','Legs','squat','reps',8,3.2,1,/squat/],
['bwsquat','Bodyweight squat','Legs','airsquat','reps',15,2.4,0,/(body ?weight|air|bw) ?squat/],
['lunge','Lunge','Legs','lunge','reps',12,2.6,0,/lunge|split squat/],
['deadlift','Deadlift','Back','deadlift','reps',6,3.6,1,/dead ?lift/],
['rdl','Romanian deadlift','Legs','rdl','reps',10,3.4,1,/romanian|\brdl/],
['thrust','Hip thrust','Legs','bridge','reps',12,2.4,0,/hip thrust|bridge/],
['calf','Calf raise','Legs','calf','reps',15,1.8,0,/cal(f|ves)/],
['bench','Bench press','Chest','bench','reps',8,3,1,/bench|chest press/],
['pushup','Push-up','Chest','pushup','reps',12,2.2,0,/(push|press)[ -]?ups?\b/],
['dip','Dip','Chest','dip','reps',10,2.6,0,/\bdips?\b/],
['ohp','Overhead press','Shoulders','press','reps',8,3,1,/overhead|shoulder press|military|\bohp/],
['lateral','Lateral raise','Shoulders','lateral','reps',12,2.6,1,/lateral|side raise/],
['pullup','Pull-up','Back','pullup','reps',8,3,0,/(pull|chin)[ -]?ups?\b/],
['pulldown','Lat pulldown','Back','pulldown','reps',10,2.8,1,/pull ?down/],
['row','Bent-over row','Back','row','reps',10,2.6,1,/\brows?\b/],
['curl','Biceps curl','Arms','curl','reps',12,2.6,1,/curl/],
['pushdown','Triceps pushdown','Arms','pushdown','reps',12,2.4,1,/push ?down|tricep/],
['situp','Sit-up','Core','situp','reps',15,2.4,0,/sit[ -]?ups?\b/],
['legraise','Leg raise','Core','legraise','reps',12,2.6,0,/leg raise/],
['plank','Plank','Core','plank','sec',45,0,0,/plank/],
['climber','Mountain climber','Cardio','climber','sec',30,0,0,/climber/],
['jack','Jumping jack','Cardio','jack','sec',40,0,0,/jack/],
['knees','High knees','Cardio','knees','sec',30,0,0,/high knee/],
['frontsquat','Front squat','Legs','frontsquat','reps',8,3.2,1,/front squat/],
['goblet','Goblet squat','Legs','goblet','reps',12,2.8,1,/goblet/],
['bulgarian','Bulgarian split squat','Legs','bulgarian','reps',10,2.8,1,/bulgarian|split squat/],
['legpress','Leg press','Legs','legpress','reps',12,2.8,1,/leg press/],
['legext','Leg extension','Legs','legext','reps',12,2.4,1,/(leg|quad) ext/],
['legcurl','Leg curl','Legs','legcurl','reps',12,2.4,1,/(leg|hamstring|ham) curl/],
['swing','Kettlebell swing','Legs','swing','reps',15,1.8,1,/swing/],
['incline','Incline press','Chest','incline','reps',8,3,1,/incline(?!.*(curl|fl(y|ies)))/],
['dbbench','Dumbbell bench press','Chest','dbbench','reps',10,2.8,1,/(\bdb|dumb ?bell).*(bench|chest press)/],
['fly','Chest fly','Chest','fly','reps',12,2.6,1,/\bfl(y|ys|yes|ies)\b|pec ?deck/],
['crossover','Cable crossover','Chest','crossover','reps',12,2.6,1,/cross ?over/],
['seatedrow','Seated cable row','Back','seatedrow','reps',10,2.6,1,/(seated|cable).*\brows?\b/],
['dbrow','One-arm dumbbell row','Back','dbrow','reps',10,2.6,1,/(\bdb|dumb ?bell|one[ -]arm|single[ -]arm).*\brows?\b/],
['backext','Back extension','Back','backext','reps',12,2.8,0,/back ext|hyper ?ext/],
['shrug','Shrug','Back','shrug','reps',12,2.2,1,/shrug/],
['dbpress','Dumbbell shoulder press','Shoulders','dbpress','reps',10,2.8,1,/(\bdb|dumb ?bell|arnold|seated).*(shoulder|overhead) press|arnold/],
['frontraise','Front raise','Shoulders','frontraise','reps',12,2.6,1,/front raise/],
['reardelt','Rear delt fly','Shoulders','reardelt','reps',12,2.6,1,/rear delt|reverse fl/],
['facepull','Face pull','Shoulders','facepull','reps',12,2.4,1,/face ?pull/],
['hammer','Hammer curl','Arms','hammer','reps',12,2.6,1,/hammer/],
['ohext','Overhead triceps extension','Arms','ohext','reps',12,2.6,1,/overhead.*ext|tricep.* ext/],
['skull','Skull crusher','Arms','skull','reps',10,2.6,1,/skull/],
['crunch','Crunch','Core','crunch','reps',20,1.8,0,/crunch/],
['hanging','Hanging leg raise','Core','hanging','reps',10,2.8,0,/hanging|knee raise/],
['twist','Russian twist','Core','twist','reps',20,1.6,1,/twist/],
['burpee','Burpee','Cardio','burpee','reps',10,3.4,0,/burpee/],
['run','Treadmill run','Cardio','run','sec',300,0,0,/\brun|treadmill|jog/],
].map(([id,name,group,anim,unit,amount,tempo,w,re])=>({id,name,group,anim,unit,amount,tempo,w,re}));
const CUSTOM={id:'custom',anim:'clap',tempo:2.6,w:1,unit:'reps',amount:10};
const libOf=id=>LIB.find(l=>l.id==id)||CUSTOM;
const newEx=(id,o={})=>{const l=libOf(id);return{id,name:l.name||'Exercise',sets:3,amount:l.amount,unit:l.unit,rest:l.unit=='sec'?30:60,kg:0,...o}};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

function matchLib(t){
  t=t.toLowerCase();
  // Specific names first, so "Romanian deadlift" is not read as "Deadlift".
  const order=['reardelt','incline','legcurl','frontsquat','goblet','bulgarian','dbbench','dbpress','seatedrow','dbrow','ohext','hanging','hammer','frontraise','bwsquat','lunge','rdl','pushdown','pulldown','legraise','calf','thrust'];
  return[...order.map(libOf),...LIB].find(l=>l.re.test(t))||null;
}
function parseLine(line){
  let t=' '+line.replace(/[×✕*]/g,'x').replace(/^\s*(\d+[.)]|[-•])\s+/,'')+' ',o={};
  const take=(re,f)=>{const m=t.match(re);if(m){f(m);t=t.replace(m[0],' ')}return!!m};
  take(/rest\s*:?\s*(\d+)\s*(m(?:in)?s?|s(?:ec)?s?)?\b/i,m=>o.rest=+m[1]*(/^m/i.test(m[2]||'')?60:1))||take(/(\d+)\s*(s(?:ec)?s?|m(?:in)?s?)\s*rest/i,m=>o.rest=+m[1]*(/^m/i.test(m[2])?60:1));
  take(/@?\s*(\d+(?:\.\d+)?)\s*(kgs?|lbs?)\b/i,m=>o.kg=/^l/i.test(m[2])?Math.round(m[1]*.4536*2)/2:+m[1]);
  const amt=(n,u)=>{o.amount=+n*(/^m/i.test(u||'')?60:1);if(u)o.unit='sec'};
  take(/(\d+)\s*(?:sets?\s*(?:of|x)?|x)\s*(\d+)(?:\s*-\s*\d+)?\s*(m(?:in(?:ute)?)?s?|s(?:ec(?:ond)?)?s?)?\s*(?:reps?)?\b/i,m=>{o.sets=+m[1];amt(m[2],m[3])})
  ||take(/(\d+)\s*(m(?:in(?:ute)?)?s?|s(?:ec(?:ond)?)?s?)\b/i,m=>{o.sets=1;amt(m[1],m[2])})
  ||take(/(\d+)\s*(?:reps?)?\b/i,m=>{o.sets=1;amt(m[1])});
  const name=t.replace(/[@:,()–-]+(?=\s|$)|\bof\b/g,' ').replace(/\s+/g,' ').trim();
  if(!/[a-z]{2}/i.test(name))return null;
  const l=matchLib(name),e=newEx(l?l.id:'custom',{name:name[0].toUpperCase()+name.slice(1,40),...o});
  if(o.amount&&!o.unit)e.unit='reps';
  e.sets=clamp(e.sets,1,20);e.amount=clamp(e.amount,1,e.unit=='sec'?3600:100);e.rest=clamp(e.rest,0,600);e.kg=clamp(e.kg,0,500);
  return e;
}
const parseWorkout=t=>t.split(/\n|;|,(?!\d)/).map(parseLine).filter(Boolean);

// A week short of its target loses that money; extra visits the week after win half back.
function money(st){
  const v=Array(WEEKS).fill(0);st.hits.forEach(d=>v[Math.floor(d/7)]++);
  const wk=Math.floor(st.day/7);let earned=0,lost=0,prev=0;const cells=[];
  for(let w=0;w<WEEKS;w++){
    const ok=Math.min(v[w],st.n),short=w<wk?st.n-ok:0,back=Math.min(Math.max(0,v[w]-st.n),prev);
    earned+=ok*st.amt+back*st.amt/2;lost+=short*st.amt-back*st.amt/2;
    for(let k=0;k<back;k++)cells[w-1][st.n-1-k]='h';
    cells.push(Array.from({length:st.n},(_,i)=>i<ok?'e':w<wk?'l':''));prev=short;
  }
  const total=st.n*WEEKS*st.amt,cur=Math.min(wk,WEEKS-1),before=cur?Math.max(0,st.n-v[cur-1]):0;
  const room=(cur+1)*7-st.day-(st.hits.includes(st.day)?1:0)-Math.max(0,st.n-v[cur]);
  return{v,wk,earned,lost,total,open:total-earned-lost,cells,short:before,canWin:Math.max(0,Math.min(room,before-Math.max(0,v[cur]-st.n)))};
}

// Session engine. say(type,value) reports what just happened; the app turns it into voice and motion.
const setsIn=p=>p.reduce((a,e)=>a+e.sets,0);
const newSess=plan=>({plan,i:0,set:1,phase:'ready',t:0,rep:0,paused:false,done:0,reps:0,kg:0,secs:0,restFor:0,over:false});
const repTime=(e,speed)=>(libOf(e.id).tempo||2.6)*({slow:1.35,fast:.75}[speed]||1);
function advance(s,say){
  const e=s.plan[s.i];s.t=0;s.rep=0;
  if(s.set<e.sets)s.set++;else{s.i++;s.set=1}
  if(s.i>=s.plan.length){s.i=s.plan.length-1;s.over=true;return say('over')}
  s.restFor=e.rest;s.phase=e.rest?'rest':'ready';say(e.rest?'rest':'ready',e.rest);
}
function finishSet(s,say,credit){
  const e=s.plan[s.i],n=e.unit=='reps'?(credit?e.amount:s.rep):0;s.done++;s.reps+=n;s.kg+=n*e.kg;advance(s,say);
}
function skipExercise(s,say){s.set=s.plan[s.i].sets;const r=s.plan[s.i].rest;s.plan[s.i].rest=0;advance(s,say);s.plan[Math.max(0,s.i-(s.over?0:1))].rest=r}
function addRep(s,say){const e=s.plan[s.i];s.rep++;say('rep',s.rep);if(s.rep>=e.amount)finishSet(s,say)}
function step(s,dt,speed,tap,say){
  if(s.paused||s.over)return;s.secs+=dt;
  const e=s.plan[s.i],was=s.t;s.t+=dt;
  const cross=(len,marks)=>{for(const m of marks)if(len>m&&len-was>m&&len-s.t<=m&&s.t<len)say('left',m)};
  if(s.phase=='work'){
    if(e.unit=='reps'){if(tap)return;const d=repTime(e,speed);while(s.phase=='work'&&!s.over&&Math.floor(s.t/d+1e-9)>s.rep)addRep(s,say)}
    else{cross(e.amount,[30,10,5,4,3,2,1]);if(s.t>=e.amount)finishSet(s,say)}
  }else{
    const len=s.phase=='rest'?s.restFor:READY;cross(len,s.phase=='rest'?[10,3,2,1]:[3,2,1]);
    if(s.t>=len){s.phase='work';s.t=0;s.rep=0;say('go')}
  }
}
if(typeof module!='undefined')module.exports={LIB,clamp,parseWorkout,money,newSess,newEx,step,skipExercise,finishSet,setsIn,matchLib};
