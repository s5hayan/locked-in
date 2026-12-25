const {makeSquat}=require('../public/squat.js'),A=require('assert'),{test}=require('node:test');
let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,gauss=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(6.283*rnd());
// A stick person. d: 0 standing to 1 hip level with knee. view: 0 side-on, 1 facing the camera.
function body(d,{view=0,lean=30,scale=1,noise=.004,hide=[]}={}){
  const T=.2*scale,S=.2*scale,B=.25*scale,floor=.5+.42*scale,a=Math.asin(Math.min(1,Math.max(0,1-d))),kn=.02+.08*Math.max(0,d)*(1-view),lm=Array.from({length:33},()=>({x:.5,y:.5,visibility:.9}));
  const kneeY=floor-Math.sqrt(S*S-(kn*scale)**2),kx=kn*scale,hipY=kneeY-T*Math.sin(a),hx=kx-T*Math.cos(a)*(1-view),l=lean*Math.PI/180*Math.min(1,d*1.2),shY=hipY-B*Math.cos(l),sx=hx+B*Math.sin(l)*(1-view);
  for(const[s,i]of[[-1,0],[1,1]]){const w=s*.07*scale*view,put=(k,x,y)=>lm[k+i]={x:.5+x+w+gauss()*noise,y:y+gauss()*noise,visibility:hide.includes(k)?.1:view||i?.95:.6};put(11,sx,shY);put(23,hx,hipY);put(25,kx+s*view*.03*d,kneeY);put(27,0,floor)}
  return lm}
function run(path,o={},fps=25){const q=makeSquat(),ev=[];let t=0;for(const[secs,f,extra]of path){const n=Math.round(secs*fps);for(let i=0;i<n;i++){t+=1/fps;const d=typeof f=='function'?f(i/n):f;ev.push(...q.feed(d==null?null:body(d,{...o,...extra}),640,640,t))}}return{q,ev}}
const sq=(max,secs=2)=>[[secs,p=>max*(1-Math.cos(p*2*Math.PI))/2],[.5,0]],times=(n,f)=>Array.from({length:n},f).flat(),stand=[[2,0]];
for(const[name,o]of Object.entries({'from the side':{},'from the front':{view:1},'far away':{scale:.5,noise:.003},'shaky tracking':{noise:.008}}))for(const fps of[12,30])
  test(`counts exactly 10 good squats ${name} at ${fps} frames a second`,()=>{const{q,ev}=run([...stand,...times(10,()=>sq(1))],o,fps);A.equal(q.reps,10);A.equal(q.halves,0);A(!ev.includes('lower'))});
test('half squats never count, and get called out',()=>{const{q,ev}=run([...stand,...times(5,()=>sq(.6))]);A.equal(q.reps,0);A.equal(q.halves,5);A.equal(ev.filter(e=>e=='lower').length,5)});
test('mixed set',()=>{const{q}=run([...stand,...sq(1),...sq(.55),...sq(.95),...sq(.5),...sq(1.1)]);A.equal(q.reps,3);A.equal(q.halves,2)});
test('fixing a shallow squat after "lower!" counts once',()=>{const{q,ev}=run([...stand,[1,p=>p*.6],[.3,p=>.6-p*.2],[.8,p=>.4+p*.6],[1,p=>1-p],[1,0]]);A.deepEqual([q.reps,q.halves],[1,0]);A(ev.includes('lower'))});
test('standing around, small bends and swaying count nothing',()=>{const{q}=run([...stand,[20,p=>.12*Math.sin(p*60)]],{noise:.008});A.deepEqual([q.reps,q.halves],[0,0])});
test('pausing at the bottom is one rep',()=>{const{q}=run([...stand,[1,p=>p],[5,1],[1,p=>1-p],[1,0]]);A.equal(q.reps,1)});
test('bouncing at the bottom is one rep, and says to stand up',()=>{const{q,ev}=run([...stand,[1,p=>p],[.7,p=>1-p*.62],[.7,p=>.38+p*.62],[1,p=>1-p],[1,0]]);A.equal(q.reps,1);A(ev.includes('stand'))});
test('stepping back between reps still counts',()=>{const far=sq(1).map(x=>[...x,{scale:.75,noise:.003}]);const{q}=run([...stand,...sq(1),[2,0,{scale:.9}],[2,0,{scale:.75}],...far,...far]);A.equal(q.reps,3)});
test('walking out of view resets, and coming back carries on',()=>{const{q,ev}=run([...stand,...sq(1),[2,null],[2,0],...sq(1)]);A(ev.includes('lost'));A.equal(ev.filter(e=>e=='ready').length,2);A.equal(q.reps,2)});
test('hidden feet never start a set',()=>{const{q}=run([...stand,...sq(1)],{hide:[27]});A.equal(q.phase,'find');A.equal(q.reps,0)});
test('leaning too far is called out from the side only',()=>{A(run([...stand,...sq(1)],{lean:70}).ev.includes('chest'));A(!run([...stand,...sq(1)],{lean:30}).ev.includes('chest'));A(!run([...stand,...sq(1)],{lean:70,view:1}).ev.includes('chest'))});
