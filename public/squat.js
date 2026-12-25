// Judges squats from body landmarks (MediaPipe's 33 points). Pure logic: no camera, no DOM.
// Depth is how far the hip has dropped towards the knee: 0 = standing, 1 = hip level with knee.
// Measuring the drop against your own standing thigh works from the side or the front, at any distance.
const SQUAT={deep:.8,half:.35,start:.25,credit:.45,lean:55,see:.5};
function makeSquat(opt={}){
  const o={...SQUAT,...opt},s={phase:'find',reps:0,halves:0,depth:0,lean:0,side:false,log:[]};
  let thigh=0,still=0,seen=0,lost=0,last=null,max=0,low=false,hit=false,counted=false,leaned=0,t0=0,sm=null,turnMax=0,nagged=false,slow=0;
  const deg=(a,b,c)=>{const p=[a.x-b.x,a.y-b.y],q=[c.x-b.x,c.y-b.y];return Math.acos(Math.max(-1,Math.min(1,(p[0]*q[0]+p[1]*q[1])/(Math.hypot(...p)*Math.hypot(...q)||1))))*180/Math.PI};
  // lm: landmarks with x,y in 0..1 and visibility. w,h: picture size. t: seconds. Returns what just happened.
  s.feed=(lm,w,h,t)=>{
    const ev=[],dt=last==null?0:Math.min(.2,t-last);last=t;
    const ok=i=>lm&&lm[i]&&(lm[i].visibility??1)>o.see&&lm[i].y<1.02&&lm[i].y>-.02&&lm[i].x>-.02&&lm[i].x<1.02;
    const legs=[[11,23,25,27],[12,24,26,28]].filter(a=>a.every(ok));
    if(!legs.length){
      lost+=dt;seen=0;if(lost>1&&s.phase!='find'){s.phase='find';thigh=0;still=0;sm=null;ev.push('lost')}
      return ev}
    lost=0;seen+=dt;
    // Average the legs we can see, weighted by how sure the tracker is.
    const pt=k=>{let x=0,y=0,n=0;for(const a of legs){const p=lm[a[k]],v=p.visibility??1;x+=p.x*v;y+=p.y*v;n+=v}return{x:x/n*w,y:y/n*h}};
    const raw=[pt(0),pt(1),pt(2),pt(3)],k=sm?1-Math.exp(-dt/.05):1;
    sm=raw.map((p,i)=>sm?{x:sm[i].x+(p.x-sm[i].x)*k,y:sm[i].y+(p.y-sm[i].y)*k}:p);
    const[sh,hip,knee,ank]=sm,drop=knee.y-hip.y,torso=Math.hypot(sh.x-hip.x,sh.y-hip.y)||1,straight=deg(hip,knee,ank);
    s.side=legs.length<2||Math.abs(lm[11].x-lm[12].x)*w<torso*.45;
    s.lean=Math.atan2(Math.abs(sh.x-hip.x),hip.y-sh.y)*180/Math.PI;
    if(s.phase=='find'){
      // Stand still and tall for a second so we know your standing height.
      if(straight>155&&drop>torso*.4&&(!thigh||Math.abs(drop-thigh)<thigh*.15)){thigh=thigh?thigh+(drop-thigh)*.15:drop;still+=dt}else{still=Math.max(0,still-dt*3);if(!still)thigh=drop>0?drop:0}
      if(still>1){s.phase='up';still=0;max=0;slow=0;ev.push('ready')}
      return ev}
    s.depth=1-drop/thigh;slow+=(s.depth-slow)*Math.min(1,dt/.3);
    // Keep the standing height current if they step nearer or further away.
    if(s.phase=='up'&&straight>155&&Math.abs(s.depth-slow)<.07){still+=dt;if(still>.4)thigh+=(drop-thigh)*Math.min(1,dt*2)}else still=0;
    if(s.phase=='up'){
      if(s.depth>o.start){s.phase='down';max=s.depth;turnMax=s.depth;hit=false;counted=false;nagged=false;leaned=0;t0=t}
    }else{
      max=Math.max(max,s.depth);turnMax=Math.max(turnMax,s.depth);
      if(s.depth>=o.deep){if(counted&&!low){ev.push('stand');low=true}hit=true}
      if(s.side&&s.depth>.5)leaned=Math.max(leaned,s.lean);
      // Coming back up too early: tell them while they can still fix it.
      if(!hit&&!nagged&&max>o.half&&s.depth<turnMax-.1){nagged=true;ev.push('lower')}
      if(hit&&!counted&&s.depth<o.credit&&t-t0>.5){counted=true;s.reps++;ev.push('rep');if(leaned>o.lean)ev.push('chest');s.log.push({n:s.reps,ok:true,depth:+max.toFixed(2),lean:Math.round(leaned),secs:+(t-t0).toFixed(1)})}
      if(s.depth<o.start-.07){
        if(!counted&&!hit&&max>o.half){s.halves++;ev.push('half');s.log.push({ok:false,depth:+max.toFixed(2),lean:Math.round(leaned),secs:+(t-t0).toFixed(1)})}
        s.phase='up';low=false}
    }
    return ev};
  return s;
}
if(typeof module!='undefined')module.exports={makeSquat,SQUAT};
