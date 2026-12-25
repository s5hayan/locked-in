const L=require('../public/logic.js'),A=require('assert');
const p=L.parseWorkout('Bench press 4x8 60kg rest 90s\nPlank 3x45s\n3 sets of 12 squats\nPushups 20\nRomanian deadlift 3 x 10 @ 135 lb\nLeg press 3x12\n1. Lat pulldown 3x10-12\nTreadmill 5 min, Tricep pushdowns 3x12 rest 1 min');
console.table(p);
A.equal(p.length,9);A.equal(p[0].rest,90);A.equal(p[1].unit,'sec');A.equal(p[2].id,'squat');A.equal(p[4].id,'rdl');A.equal(p[5].id,'legpress');A.equal(p[7].amount,300);A.equal(p[8].rest,60);
for(const l of L.LIB)A.equal(L.matchLib(l.name).id,l.id,l.name);
const s=L.newSess([L.newEx('squat',{sets:2,amount:3,rest:12,kg:50}),L.newEx('plank',{sets:1,amount:6,rest:0}),L.newEx('curl',{sets:2,amount:2,rest:0})]),log=[];
let i=0;while(!s.over&&i++<5000)L.step(s,.05,'normal',false,(a,b)=>log.push(a+(b??'')));
console.log(log.join(' '));A.equal(s.done,L.setsIn(s.plan));A.equal(s.reps,10);A.equal(s.kg,300);
const k=L.newSess([L.newEx('squat'),L.newEx('curl')]);L.skipExercise(k,()=>{});A.equal(k.i,1);A.equal(k.done,0);A.equal(k.plan[0].rest,60);L.skipExercise(k,()=>{});A(k.over);A.equal(k.plan[1].rest,60);
for(let i=0;i<20000;i++){const n=2+i%4,day=Math.random()*29|0,h=[];for(let d=0;d<=Math.min(day,27);d++)if(Math.random()<.5)h.push(d);const y=L.money({n,amt:100,day,hits:h});A(y.open>=0&&y.lost>=0&&y.earned+y.lost+y.open==n*400)}
// Everyday ways of writing an exercise find the right one.
for(const[t,id]of Object.entries({'db bench':'dbbench','bench press':'bench','incline db press':'incline','incline curl':'curl','cable fly':'fly','reverse fly':'reardelt','cable row':'seatedrow','barbell row':'row','single arm row':'dbrow','arnold press':'dbpress','military press':'ohp','hamstring curl':'legcurl','tricep extension':'ohext','tricep pushdown':'pushdown','hanging leg raise':'hanging','leg raise':'legraise','split squat':'bulgarian','back squat':'squat','jogging':'run','lateral raise':'lateral','romanian deadlift':'rdl','Zumba':undefined}))A.equal(L.matchLib(t)?.id,id,t);
A.equal(L.LIB.length,50);
console.log('ok');
