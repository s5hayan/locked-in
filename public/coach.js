// Pixel coach. A hand-drawn head on a small jointed body, rendered to a low-res canvas.
// Coordinates: x=0 is the coach's centre, y=0 is the floor, up is negative.
const C={K:'#1a1016',red:'#e2493b',redL:'#f47556',H:'#6d2a2f',h:'#8f3c3a',D:'#431a21',S:'#eda27e',s:'#cf7459',L:'#f9c29d',B:'#f7eedb',b:'#cdb9a4',M:'#4c1d22',W:'#fff',
 tank:'#e2493b',tankD:'#a92c31',tankL:'#f47556',short:'#33324a',shortD:'#232235',shoe:'#f7eedb',shoeD:'#b8a79b',iron:'#474357',ironL:'#77728c',steel:'#ccd0dc',gold:'#ffc94a',goldD:'#c98a23',pad:'#3b2430',padL:'#5e3a49'};
const HEAD=[
'......HHHHHHHHH.......',
'....HHhhhhhhhHHHH.....',
'...HhhhhhhhhhhHHHHHD..',
'..HhhhhHhhhhhhhHHHHHD.',
'..HhhHHhhhhhhhHHHHHHD.',
'.DHHHHhhhhhhHHHHHHHDD.',
'.bBBBBBBBBBBBBBBBBBBb.',
'.bbBBBBBBBBBBBBBBBBBb.',
'.DDHHHssssssssssssss..',
'.DDHHsSSSSSSSSSSSSSS..',
'.DDHsSSSSSSSSSSSSSSS..',
'.DssHSSSSSSSSSSSSSSS..',
'.sLsDSSSSSSSSSSSSSSS..',
'.sLSsSSSSSSSSSssSSSS..',
'..ssSSSSSSSSSSssSSLS..',
'...sSSSSMMMMMMMMMMMS..',
'...ssSSMMMMMMMMMMMMM..',
'....sSSMMSSSSSSSSMMS..',
'....ssSSSSSSSSSSSSS...',
'.....sssSSSSSSSSss....'];
// Wardrobe: every option works on either coach.
const SKIN={fair:['#f6c3a2','#dd9478','#fddcc2'],peach:['#eda27e','#cf7459','#f9c29d'],tan:['#d08a5c','#ab6440','#e5aa7c'],brown:['#a9673f','#844a2c','#c5855a'],deep:['#74432d','#54301f','#93593d']};
const HAIR={auburn:['#6d2a2f','#8f3c3a','#431a21'],black:['#2d2631','#463c4b','#1f1822'],brown:['#5b3a29','#7b5238','#3d251b'],blonde:['#d9a441','#f2c868','#a87427'],silver:['#a3a5b4','#c9cbd6','#74768a'],pink:['#d8568c','#f285b0','#9c3466']};
const KIT={red:['#e2493b','#a92c31','#f47556'],teal:['#35a797','#227468','#62cdbb'],yellow:['#f3b737','#bd8220','#ffd769'],purple:['#7d5bc0','#573d90','#a383dd'],white:['#efe6d8','#bdb0a8','#ffffff'],navy:['#33324a','#232235','#4a4968'],black:['#2b232d','#1d171f','#433846']};
const STYLES={short:'Short',ponytail:'Ponytail',long:'Long',bun:'Bun',curly:'Curly',bald:'Bald'},FACES={none:'Clean',moustache:'Moustache',beard:'Beard'};
const LOOKS=[
 {skin:'peach',hair:'auburn',style:'short',face:'moustache',band:true,glasses:false,lash:false,top:'red',shorts:'navy',build:'broad'},
 {skin:'brown',hair:'black',style:'ponytail',face:'none',band:true,glasses:false,lash:true,top:'teal',shorts:'black',build:'slim'}];
function palette(l){const[S,s,L]=SKIN[l.skin]||SKIN.peach,[H,h,D]=HAIR[l.hair]||HAIR.auburn,[tank,tankD,tankL]=KIT[l.top]||KIT.red,[short,shortD]=KIT[l.shorts]||KIT.navy;return{...C,S,s,L,H,h,D,M:D,tank,tankD,tankL,short,shortD}}
// Head as a list of [column, row, colour key]; back = hair drawn behind the face.
function headCells(l){
  const face=[],back=[],blob=(list,cx,cy,r,ry=r)=>{for(let y=-ry;y<=ry;y++)for(let x=-r;x<=r;x++)if((x*x)/(r*r)+(y*y)/(ry*ry)<=1.08)list.push([cx+x,cy+y,x+y*1.2>r*.7?'D':x+y<-r*.5?'h':'H'])};
  if(l.style=='ponytail'){blob(back,-2,8,3,3);blob(back,-4,13,3,6)}
  if(l.style=='long'){blob(back,2,13,4,9);blob(back,18,13,3,8)}
  if(l.style=='bun')blob(back,5,-2,5,4);
  if(l.style=='curly')for(const[x,y,r]of[[2,3,4],[7,0,4],[13,0,4],[18,3,4],[0,8,3],[1,12,3],[20,7,2]])blob(back,x,y,r);
  HEAD.forEach((r,v)=>[...r].forEach((c,u)=>{
    if(c=='.')return;
    if(c=='M')c=l.face=='moustache'?'M':l.face=='beard'?'M':'S';
    if(l.face=='beard'&&v>=15&&u>=5&&c!='H')c=u<7&&v<17?c:(v==17&&u>9&&u<16?'S':'M');
    if((c=='B'||c=='b')&&!l.band)c=v==7&&u>6?(u%5==1?'H':'S'):c=='b'?'D':'H';
    if(l.style=='bald')c={H:v<8?'S':'s',h:'L',D:v<8?'s':'S'}[c]||c;
    if(l.style=='long'&&u<5&&v>=8)c=u<2?'D':'H';
    face.push([u,v,c])}));
  if(l.style=='curly')for(const[x,y]of[[5,3],[10,2],[15,3],[8,5],[13,5],[18,5]])face.push([x,y,'D'],[x-1,y-1,'h']);
  return{face,back};
}
const HW=22,HH=20,mix=(a,b,t)=>a+(b-a)*t,mp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];

// Poses: hip, chest, n/f = near/far hand, a/b = near/far foot, w = shoulder half-width (wide = facing us, narrow = side on).
const STAND={hip:[0,-15],chest:[0,-28],n:[-11,-15],f:[11,-15],a:[-5,0],b:[5,0],w:7},SIDE={hip:[0,-15],chest:[1,-28],n:[3,-14],f:[5,-14],a:[-3,0],b:[2,0],w:2};
const P=(b,o)=>({...b,...o}),PRONE={a:[-23,-1],b:[-21,-1],n:[8,0],f:[12,0],w:2,head:[11,8]},LIE={w:2,lie:1};
const POSES={
 idle:[P(STAND,{n:[-7,-17],f:[7,-17]}),P(STAND,{n:[-7,-16],f:[7,-16],chest:[0,-27]})],
 point:[P(STAND,{n:[-7,-17],f:[17,-36]}),P(STAND,{n:[-7,-17],f:[18,-34]})],
 cross:[P(STAND,{n:[5,-21],f:[-5,-23]}),P(STAND,{n:[5,-20],f:[-5,-22],chest:[0,-27]})],
 cheer:[P(STAND,{n:[-15,-46],f:[15,-46]}),P(STAND,{hip:[0,-20],chest:[0,-33],n:[-14,-56],f:[14,-56],a:[-6,-6],b:[6,-6]})],
 clap:[P(STAND,{n:[-10,-24],f:[10,-24]}),P(STAND,{n:[-2,-24],f:[2,-24]})],
 squat:[P(STAND,{n:[-13,-28],f:[13,-28],a:[-6,0],b:[6,0],prop:'backbar'}),{hip:[0,-7],chest:[0,-19],n:[-13,-19],f:[13,-19],a:[-8,0],b:[8,0]}],
 airsquat:[P(STAND,{a:[-6,0],b:[6,0]}),{hip:[0,-7],chest:[0,-19],n:[-3,-21],f:[3,-21],a:[-8,0],b:[8,0]}],
 lunge:[P(SIDE,{n:[-3,-16],f:[5,-16]}),{hip:[0,-9],chest:[1,-22],n:[-3,-11],f:[6,-11],a:[9,0],b:[-11,-1]}],
 deadlift:[{hip:[-7,-11],chest:[3,-20],n:[6,-7],f:[8,-7],a:[0,0],b:[4,0],w:2,head:[4,2],prop:'plate'},P(SIDE,{n:[5,-14],f:[7,-14],a:[0,0],b:[4,0],head:[0,0]})],
 rdl:[P(SIDE,{n:[5,-14],f:[7,-14],a:[0,0],b:[4,0],head:[0,0],prop:'plate'}),{hip:[-6,-14],chest:[5,-21],n:[7,-8],f:[9,-8],head:[5,3]}],
 bridge:[P(LIE,{chest:[-9,-5],hip:[4,-5],n:[-2,-1],f:[0,-1],a:[14,0],b:[17,0]}),{hip:[4,-13]}],
 calf:[P(STAND,{prop:'block',a:[-5,-3],b:[5,-3],hip:[0,-18],chest:[0,-31],n:[-7,-20],f:[7,-20]}),{a:[-5,-6],b:[5,-6],hip:[0,-22],chest:[0,-35],n:[-7,-24],f:[7,-24]}],
 bench:[P(LIE,{chest:[-5,-15],hip:[8,-14],n:[-5,-35],f:[-3,-35],a:[17,0],b:[20,0],prop:'bench'}),{n:[-4,-23],f:[-2,-23]}],
 pushup:[P(PRONE,{hip:[-6,-12],chest:[8,-17]}),{hip:[-6,-6],chest:[8,-9]}],
 plank:[P(PRONE,{hip:[-6,-10],chest:[7,-13],n:[15,-1],f:[17,-1]}),{hip:[-6,-11],chest:[7,-14]}],
 climber:[P(PRONE,{hip:[-6,-13],chest:[8,-17],a:[2,-3]}),{a:[-23,-1],b:[4,-3]}],
 dip:[P(STAND,{chest:[0,-39],hip:[0,-26],n:[-13,-25],f:[13,-25],a:[-3,-12],b:[3,-12],prop:'dipbars'}),{chest:[0,-31],hip:[0,-18],a:[-4,-7],b:[4,-7]}],
 press:[P(STAND,{n:[-13,-27],f:[13,-27],prop:'bar'}),{n:[-14,-57],f:[14,-57]}],
 lateral:[P(STAND,{n:[-10,-15],f:[10,-15],prop:'bells'}),{n:[-22,-29],f:[22,-29]}],
 curl:[P(STAND,{n:[-11,-14],f:[11,-14],prop:'bells'}),{n:[-12,-28],f:[12,-28]}],
 pullup:[P(STAND,{chest:[0,-34],hip:[0,-21],n:[-14,-59],f:[14,-59],a:[-3,-6],b:[3,-6],prop:'pullbar'}),{chest:[0,-50],hip:[0,-37],a:[-4,-23],b:[4,-23]}],
 pulldown:[P(STAND,{hip:[0,-13],chest:[0,-26],n:[-15,-54],f:[15,-54],a:[-8,0],b:[8,0],prop:'cablebar'}),{n:[-15,-28],f:[15,-28]}],
 row:[{hip:[-7,-14],chest:[4,-20],n:[6,-7],f:[8,-7],a:[-4,0],b:[1,0],w:2,head:[5,3],prop:'plate'},{n:[0,-15],f:[2,-15]}],
 pushdown:[P(SIDE,{n:[10,-25],f:[12,-25],prop:'rope'}),{n:[8,-14],f:[10,-14]}],
 situp:[P(LIE,{chest:[-9,-5],hip:[4,-5],n:[-9,-14],f:[-7,-14],a:[15,0],b:[18,0]}),{chest:[0,-17],n:[8,-21],f:[10,-21],up:1}],
 legraise:[P(LIE,{chest:[-9,-5],hip:[4,-5],n:[2,-1],f:[4,-1],a:[21,-3],b:[22,-4]}),{a:[10,-21],b:[12,-20]}],
 jack:[STAND,{hip:[0,-17],chest:[0,-30],n:[-15,-54],f:[15,-54],a:[-13,-1],b:[13,-1]}],
 knees:[P(SIDE,{a:[7,-11],b:[-2,0],n:[-5,-18],f:[11,-25]}),{a:[-3,0],b:[8,-11],n:[8,-25],f:[-3,-18],hip:[0,-16],chest:[1,-29]}],
};

function makeCoach(g){
  let P0=null,cells=null,lk=null,pal=null;
  return function(name,t,o={}){const l=o.look||LOOKS[0],key=JSON.stringify(l);if(P0!=key){P0=key;cells=headCells(l);lk=l;pal=palette(l)}drawCoach(g,pal,cells,lk,name,t,o)};
}
function drawCoach(g,C,cells,look,name,t,o){
  const slim=look.build=='slim';
  const px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const box=(x,y,w,h,c,l)=>{px(x-1,y-1,w+2,h+2,C.K);px(x,y,w,h,c);if(l)px(x,y,w,1,l)};
  // One thick rounded line through pts. Radius may taper; pixels facing away from the light use the shade colour.
  function tube(pts,rad,col,grow){
    const r=Array.isArray(rad)?rad:pts.map(()=>rad),R=Math.max(...r)+2;
    const x0=Math.floor(Math.min(...pts.map(p=>p[0]))-R),x1=Math.ceil(Math.max(...pts.map(p=>p[0]))+R),y0=Math.floor(Math.min(...pts.map(p=>p[1]))-R),y1=Math.ceil(Math.max(...pts.map(p=>p[1]))+R);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      let best=1e9,ox=0,oy=0,br=1;
      for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],dx=pts[i+1][0]-a,dy=pts[i+1][1]-b,t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1),0,1),ex=x-a-dx*t,ey=y-b-dy*t,rr=mix(r[i],r[i+1],t),d=Math.hypot(ex,ey)-rr;if(d<best){best=d;ox=ex;oy=ey;br=rr}}
      if(best<=(grow?1:0)){const l=(ox*.75+oy*.65)/br;px(x,y,1,1,grow?C.K:l>.38?col[1]:l<-.62&&col[2]?col[2]:col[0])}
    }
  }
  const part=(pts,r,col)=>{tube(pts,r,col,1);tube(pts,r,col)};
  function joint(a,b,len,score){
    const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,h=Math.sqrt(Math.max(0,len*len/4-d*d/4)),nx=-(b[1]-a[1])/d*h,ny=(b[0]-a[0])/d*h,m=mp(a,b,.5);
    const p=[m[0]+nx,m[1]+ny],q=[m[0]-nx,m[1]-ny];return score(p)>score(q)?p:q;
  }
  const SK=[C.S,C.s,C.L];
  function arm(s,h,side){const front=side!=0,e=joint(s,h,17,p=>front?p[0]*side+p[1]*.7:-p[0]+p[1]*.4);part([s,e,h],slim?[2.3,2,1.8]:[2.7,2.2,2],SK);px(h[0]-2,h[1]-2,4,4,C.S);px(h[0]-2,h[1]+1,4,1,C.s)}
  function leg(s,f,side){
    const an=[f[0],f[1]-3],k=joint(s,an,12.2,p=>side?p[0]*side:p[0]-p[1]*.6);
    part([s,k,an],slim?[3,2.3,1.9]:[3.2,2.6,2.1],SK);tube([s,mp(s,k,.75)],3.4,[C.short,C.shortD]);
    const x=Math.round(f[0]-3)+(side<0?-1:side>0?0:1),y=Math.round(f[1]);box(x,y-3,7,3,C.shoe);px(x,y-1,7,1,C.shoeD);px(x+4,y-3,1,1,C.tank);
  }
  function head(x,y,lie,o){
    const put=lie?(u,v,c)=>px(x-6-HH+v,y+5-u,1,1,c):(u,v,c)=>px(x-HW/2+u,y-HH+v,1,1,c);
    for(const list of[cells.back,cells.face]){
      for(const[u,v]of list)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])put(u+a,v+b,C.K);
      for(const[u,v,c]of list)put(u,v,C[c]);
    }
    const r=(u,v,w,h,c)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)put(u+i,v+j,c)};
    if(o.face=='mad'){r(7,9,2,1,C.K);r(8,10,4,1,C.K);r(16,10,3,1,C.K);r(18,9,1,1,C.K)}else if(o.face=='glad'){r(8,8,4,1,C.K);r(15,8,4,1,C.K)}else{r(7,9,5,1,C.K);r(15,9,4,1,C.K)}
    const e=o.face=='mad'?11:10;
    if(o.blink){r(9,12,2,1,C.K);r(16,12,2,1,C.K)}else{r(9,e,2,14-e-1,C.K);r(16,e,2,14-e-1,C.K);r(9,e,1,1,C.W);r(16,e,1,1,C.W)}
    if(look.lash&&!o.blink){r(8,e,1,1,C.K);r(18,e,1,1,C.K)}
    if(look.glasses){for(const x of[7,14]){r(x,9,6,1,C.K);r(x,15,6,1,C.K);r(x,10,1,5,C.K);r(x+5,10,1,5,C.K)}r(4,11,3,1,C.K)}
    if(o.shout){r(9,16,8,3,C.K);r(10,16,6,1,C.W);r(11,18,4,1,C.red)}else if(o.face=='glad'){r(10,17,6,1,C.K);r(11,18,4,1,C.W)}else if(look.lash)r(11,17,5,1,'#a8353f');else r(11,17,5,1,C.K);
    if(o.sweat){r(19,9,1,2,'#9fe0ee');r(5,10,1,2,'#9fe0ee')}
  }
  const disc=(x,y,r)=>{part([[x,y],[x+.01,y]],r,[C.iron,C.shortD,C.ironL]);part([[x,y],[x+.01,y]],1.6,[C.gold,C.goldD])};
  const bar=y=>{y=Math.round(y);px(-31,y-1,63,3,C.K);px(-31,y,63,1,C.steel);for(const s of[-1,1]){box(s*25-2,y-8,4,17,C.red,C.redL);box(s*29-1,y-5,3,11,C.gold)}};
  const bell=p=>{const x=Math.round(p[0]),y=Math.round(p[1]);px(x-4,y-1,8,2,C.steel);box(x-7,y-3,3,6,C.iron,C.ironL);box(x+4,y-3,3,6,C.iron,C.ironL)};
  {
    const[A,B]=POSES[name]||POSES.clap,q={};
    for(const k of['hip','chest','n','f','a','b'])q[k]=mp(A[k],B[k]||A[k],t);
    const ho=mp(A.head||[0,0],B.head||A.head||[0,0],t),front=A.w>4,w=slim&&A.w>4?A.w-1:A.w,lie=A.lie&&!(B.up&&t>.45),pr=A.prop,ch=q.chest,hy=q.n[1];
    const sn=[ch[0]-w,ch[1]+1],sf=[ch[0]+w,ch[1]+1],hw=front?3.4:1;
    // Equipment behind the coach
    if(pr=='bench'){box(-27,-9,46,3,C.red,C.redL);box(-20,-5,3,5,C.iron);box(10,-5,3,5,C.iron)}
    if(pr=='block'){box(-13,-3,26,3,C.iron,C.ironL)}
    if(pr=='pullbar'||pr=='cablebar'){if(pr=='pullbar'){box(-24,-62,2,62,C.iron);box(22,-62,2,62,C.iron);box(-24,-61,48,2,C.steel)}else{px(0,-120,1,120+Math.round(hy),C.steel);box(-19,hy-1,38,2,C.steel);box(-9,-9,18,3,C.red,C.redL);box(-1,-5,3,5,C.iron)}}
    if(pr=='dipbars')for(const s of[-14,12]){box(s,-24,3,24,C.iron);box(s-1,-25,5,2,C.steel)}
    if(pr=='rope'){box(17,-90,4,90,C.iron,C.ironL);px(11,-90,1,90+Math.round(hy),C.steel)}
    if(!front){arm(sf,q.f,0)}
    leg([q.hip[0]+hw,q.hip[1]],q.b,front?1:0);leg([q.hip[0]-hw,q.hip[1]],q.a,front?-1:0);
    if(pr=='backbar')bar(ch[1]-1);
    part([q.hip,ch],front?(slim?[4,5.8]:[4.6,7]):slim?[4,5]:[4.6,6],[C.tank,C.tankD,C.tankL]);tube([[q.hip[0],q.hip[1]+.5],mp(q.hip,ch,.12)],front?5:4.6,[C.short,C.shortD]);
    if(front){const x=Math.round(ch[0]),y=Math.round(ch[1]);px(x-4,y-1,1,3,C.K);px(x-3,y+2,1,2,C.K);px(x+4,y-1,1,3,C.K);px(x+3,y+2,1,2,C.K);px(x-2,y+4,5,1,C.K);px(x-1,y+5,3,2,C.gold);px(x+2,y+5,1,1,C.goldD)}
    head(ch[0]+ho[0]+(front?0:1),ch[1]-3+ho[1],lie,o);
    if(pr=='bar')bar(hy);
    if(pr=='plate'||pr=='bench')disc(q.n[0]+1,q.n[1],pr=='bench'?6:6.4);
    if(pr=='rope')box(q.n[0]-2,hy-1,7,2,C.steel);
    if(pr=='bells'){bell(q.n);bell(q.f)}
    if(front)arm(sf,q.f,1);arm(sn,q.n,front?-1:0);
  }
}

function gymScene(g,W,H,floor,mood){
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},cx=Math.round(W/2);
  const wall=mood=='bad'?['#4a1d2a','#401723','#5a2632']:mood=='win'?['#23766d','#1d665f','#2c877c']:['#235862','#1c4a55','#2c6871'];
  r(0,0,W,H,wall[0]);
  for(let y=floor%8-8,k=0;y<floor;y+=8,k++){r(0,y,W,1,wall[1]);for(let x=(k%2)*8-4;x<W;x+=16)r(x,y,1,8,wall[1]);if(k%3==1)r((k*37)%W,y+2,9,4,wall[2])}
  // Window with evening skyline
  const wx=cx-54,wy=floor-72;r(wx-2,wy-2,34,34,C.K);r(wx,wy,30,30,'#f28a5b');r(wx,wy,30,10,'#8b4a78');r(wx,wy+10,30,8,'#d9626a');r(wx+19,wy+14,6,6,'#ffe19a');
  [[0,12],[5,18],[10,9],[15,14],[21,8],[25,16]].forEach(([x,h],i)=>{r(wx+x,wy+30-h,5,h,'#3c2140');r(wx+x+1+i%3,wy+32-h,1,1,'#ffc94a');r(wx+x+3,wy+36-h,1,1,'#ffc94a')});r(wx+14,wy,2,30,C.K);r(wx,wy+15,30,1,C.K);r(wx-3,wy+31,36,3,'#8f6a60');
  // Clock
  const kx=cx+42,ky=floor-66;r(kx-6,ky-4,12,8,C.K);r(kx-4,ky-6,8,12,C.K);r(kx-5,ky-3,10,6,C.B);r(kx-3,ky-5,6,10,C.B);r(kx,ky-3,1,4,C.K);r(kx,ky,3,1,C.red);
  // Dumbbell rack
  const rx=cx+30;for(const y of[floor-14,floor-30]){r(rx-1,y-1,40,5,C.K);r(rx,y,38,3,C.ironL);for(let i=0;i<3;i++){const x=rx+2+i*12,c=[C.red,C.gold,'#5fb9c9'][(i+(y&1))%3];r(x-1,y-8,11,8,C.K);r(x,y-7,3,6,c);r(x+6,y-7,3,6,c);r(x+3,y-5,3,2,C.steel)}}r(rx+1,floor-34,2,34,C.K);r(rx+35,floor-34,2,34,C.K);
  // Kettlebells and plates by the wall
  for(const[x,R,c]of[[cx-46,8,C.iron],[cx-38,6,'#a92c31']]){for(let y=-R-1;y<=R+1;y++){const w=Math.round(Math.sqrt((R+1)*(R+1)-y*y));r(x-w,floor-R+y,w*2,1,C.K)}for(let y=-R;y<=R;y++){const w=Math.round(Math.sqrt(R*R-y*y));r(x-w,floor-R+y,w*2,1,c)}r(x-1,floor-R-1,3,3,C.steel)}
  // Floor and mat
  r(0,floor,W,H-floor,'#4b2f3c');r(0,floor,W,1,C.K);r(0,floor+1,W,1,'#6b4553');for(let i=0,y=floor+5;y<H;i++,y+=4+i*2)r(0,y,W,1,'#3d2531');
  r(cx-37,floor+5,74,9,C.K);r(cx-36,floor+5,72,7,'#2f8f86');r(cx-36,floor+5,72,1,'#56b8a9');r(cx-36,floor+12,72,1,'#1d5f5c');
  // Lamp light
  g.globalAlpha=.09;g.fillStyle='#ffe7ad';for(let y=0;y<floor+9;y+=2){const w=9+y*.42;g.fillRect(Math.round(cx-w),y,Math.round(w*2),2)}g.globalAlpha=1;r(cx-9,0,18,3,C.K);r(cx-7,3,14,1,'#ffe7ad');
}

function paintStage(cv,o){
  const dpr=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  const s=Math.max(1,Math.floor(Math.min(w/(o.wide||84),h/(o.tall||92))*dpr)),W=Math.ceil(w*dpr/s),H=Math.ceil(h*dpr/s),floor=H-(o.base||13);
  if(cv.width!=W||cv.height!=H||cv.mood!=o.mood||cv.fl!=floor){cv.fl=floor;cv.width=W;cv.height=H;cv.mood=o.mood;cv.bg=document.createElement('canvas');cv.bg.width=W;cv.bg.height=H;gymScene(cv.bg.getContext('2d'),W,H,floor,o.mood);cv.style.setProperty('--s',s/dpr)}
  const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.drawImage(cv.bg,0,0);
  // One coach, or a line-up on the picker screen
  (o.group||[{...o,x:0}]).forEach((c,i)=>{
    const x=Math.round(W/2)+c.x;g.setTransform(1,0,0,1,0,0);g.globalAlpha=.3;g.fillStyle='#000';g.fillRect(x-17,floor+7,34,3);g.globalAlpha=1;
    g.setTransform(1,0,0,1,x,floor+9);((cv.draws||=[])[i]||=makeCoach(g))(c.anim,c.t,c);
  });
}
function paintThumb(cv,anim,look,t=.8){
  const N=68;cv.width=cv.height=N;const g=cv.getContext('2d'),tall=['pullup','pulldown','press','jack'].includes(anim);
  g.setTransform(1,0,0,1,N/2,tall?N+(anim=='pullup'?6:0):N-4);makeCoach(g)(anim,anim=='pullup'?.1:t,{look});
}
