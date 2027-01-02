// Figures you can turn. x: right · y: up · z: towards you, all as seen when a movement opens.
// Most movements are lifted from their flat pose: the picture you open on is the same, and depth comes from which way the figure faces, how far it sinks, and the notes in TURN.
// Three have a pose written in 3D (f3), facing z, with home as the view they open on, in degrees.
const tip=(side,fwd)=>V.unit([Math.tan(side*rad),1,Math.tan(fwd*rad)]); // up, tipped sideways then forwards, in degrees
// carry v along as the crown tips from straight up to up: a head that folds forward ends face down
const tipped=(up,v)=>{const k=[up[2],0,-up[0]],q=V.cross(k,v);return V.add(V.add(v,q),V.cross(k,q),1/(1+up[1]))};
function reach3(from,to,l,pole){const d0=V.sub(to,from),D=V.len(d0),d=Math.min(D,2*l-.02),x=V.unit(d0),q=V.unit(V.add(pole,x,-V.dot(pole,x)));return[V.add(V.add(from,x,d/2),q,Math.sqrt(l*l-d*d/4)),V.add(from,x,d)]}
// p pelvis · low, up spine directions · hd head direction · yaw [hips, chest, head] · L R ankles, or legs already worked out · toe [L, R] · A B hands · eA eB kL kR which way elbows and knees point
function solve3(o){
  const mid=V.add(o.p,o.low,17),nk=V.add(mid,o.up,17),base=V.add(nk,o.up,-3),head=V.add(nk,o.hd,13),hx=spinY([1,0,0],o.yaw[0]);
  let sx=spinY([1,0,0],o.yaw[1]);sx=V.unit(V.add(sx,o.up,-V.dot(sx,o.up))); // shoulders stay square to the spine
  const arm=(g,h,e)=>{const s=V.add(base,sx,7*g),[k,f]=reach3(s,h,15.5,e);return[s,k,f]};
  const leg=(g,ft,k,toe)=>{const h=V.add(o.p,hx,4.5*g);let kn,f;if(ft.length===2)[kn,f]=ft;else[kn,f]=reach3(h,ft,22,k);return[h,kn,f,V.add(f,toe,6)]};
  return{a:arm(-1,o.A,o.eA),b:arm(1,o.B,o.eB),l:leg(-1,o.L,o.kL,o.toe[0]),r:leg(1,o.R,o.kR,o.toe[1]),spine:[o.p,V.add(o.p,o.low,11),V.add(nk,o.up,-11),nk],head,look:{f:o.face||tipped(o.hd,spinY([0,0,1],o.yaw[2])),up:o.hd}}}
const OUT=[[-.6,0,.8],[.6,0,.8]];
// the chest's own left, up and forward, for hands that move with it
const chest=(o,x,y,z)=>{const b=V.add(V.add(o.p,o.low,17),o.up,14),r=spinY([x,0,z],o.yaw[1]);return V.add(V.add(b,r),[0,1,0],y)};
Object.assign(M['hip-circles'],{home:0,f3:u=>{const x=S(u),z=C(u),o={p:[9*x,38.4,7.5*z],low:tip(-13*x,-11*z),up:tip(4*x,3*z),hd:tip(2*x,2*z),yaw:[0,0,0],L:[-14,2.7,0],R:[14,2.7,0],toe:OUT,kL:[-.45,0,1],kR:[.45,0,1],eA:[-.6,-.5,-.7],eB:[.6,-.5,-.7]},q=v=>[S(v),C(v)],w=q(u-.17);
  o.A=chest(o,-24+3*w[0],-15+1.5*w[0],3+4*w[1]);o.B=chest(o,24+3*w[0],-15-1.5*w[0],3+4*w[1]);return o}});
// a twist that climbs from the hips, each way, then a ripple side to side, then one front and back
Object.assign(M['seaweed-spine'],{home:0,d3:14,f3:u=>{
  const win=(v,a,b)=>{v=frac(v);const e=.055;return smooth((v-a+e/2)/e)*(1-smooth((v-b+e/2)/e))};
  const tw=(l,k)=>{const v=frac(u-l);return v<.5?k*Math.sin(TAU*2*v)*(Math.sin(TAU*v)**2*.35+.75):0};
  const wave=(l,a)=>{const v=(frac(u-l)-a)/.25;return v>0&&v<1?Math.sin(TAU*1.5*v)*Math.sin(Math.PI*v)**.8:0};
  const sd=l=>wave(l,.48),fb=l=>wave(l,.72);
  const o={p:[6.5*sd(0),38-1.2*Math.abs(S(u)),6*fb(0)],low:tip(-19*sd(.012),-19*fb(.012)),up:tip(23*sd(.035),25*fb(.035)),hd:tip(-20*sd(.06),-24*fb(.06)),yaw:[tw(0,20),tw(.02,52),tw(.045,72)],L:[-13,2.7,0],R:[13,2.7,0],toe:OUT,kL:[-.45,0,1],kR:[.45,0,1]};
  const lag=tw(.05,52)-o.yaw[1],s=sd(.05),f=fb(.05),hand=g=>{const q=spinY([g*25,0,5],lag*.9);return chest(o,q[0]+3*s,-11-3*s*g+2*f,q[2]+5*f)};
  o.A=hand(-1);o.B=hand(1);o.eA=spinY([-.5,-.6,-.6],o.yaw[1]);o.eB=spinY([.5,-.6,-.6],o.yaw[1]);return o}});
// opens side on, as the flat one does
Object.assign(M['hero'],{home:90,f3:u=>{const k=-C(u),q=(132+13*k)*rad,c=Math.cos(q),y=Math.sin(q),F=11,lean=a=>tip(0,90-a),p=[0,3+22*y,F+22*c];
  const kn=g=>[g*9.5,3,F],at=16.8,h=g=>[g*8.6,3+at*y+3,F+at*c+2.2],foot=g=>[g*6,3,F-21.7];
  return{p,low:lean(90+5*k),up:lean(91.5-18.5*k),hd:lean(92-20*k),yaw:[0,0,0],L:[kn(-1),foot(-1)],R:[kn(1),foot(1)],toe:[[.12,0,-1],[-.12,0,-1]],A:h(-1),B:h(1),eA:[-1,-.2,-.7],eB:[1,-.2,-.7]}}});
// the chest falls forwards from the hips and swings through the bottom, face to the floor, then rises on the other side
Object.assign(M['drop-and-swing'],{home:0,f3:u=>{const x=C(u),fall=v=>1-Math.abs(C(v))**1.6,dn=fall(u);
  const way=(a,b,v)=>{const w=fall(v),t=mix(a,b,w)*rad,g=88*C(v)*(1-.25*w)*rad;return[Math.sin(t)*Math.sin(g),Math.cos(t),Math.sin(t)*Math.cos(g)]}; // how far tipped, and towards which side
  const o={p:[7*C(u-.04),39.5-3.5*dn,-9*dn],low:way(24,88,u),up:way(32,122,u-.01),hd:way(34,146,u-.025),yaw:[0,0,0],L:[-19,2.7,0],R:[19,2.7,0],toe:OUT,kL:[-.6,0,1],kR:[.6,0,1],eA:[-.5,-.2,-.8],eB:[.5,-.2,-.8]};
  const l=C(u-.05),mid=V.add(V.add(o.p,o.low,17),o.up,14),r=V.unit(V.add([1,0,0],o.up,-o.up[0]));
  const hand=g=>{const q=l*(108+24*g*l)*rad,d=V.unit([Math.sin(q),-Math.cos(q),.35]),h=V.add(V.add(mid,r,7*g),d,28.5),y=h[1];h[1]=y>9?y:5+4*Math.exp((y-9)/4);return h};o.A=hand(-1);o.B=hand(1);return o}});
M['drop-and-swing'].solid=u=>people(M['drop-and-swing'],u)[0]; // its small picture is the same figure, seen from the front
// ---- from flat to solid. h: this movement's notes, u: where it is in its loop
const lat=(a,b,s)=>mix(a,b,smooth(s)), num=(v,u,d=0)=>v==null?d:typeof v==='function'?v(u):v;
function lift(o,h,u){
  const J=solve({...o,yaw:0}),side=o.w<.5,yaw=o.yaw||0,tw=h.twist?1:0,px=J.spine[0][0],R={};
  const turn=(v,k)=>{const q=spinY([v[0]-px,0,v[2]-(R.pz||0)],yaw*k);return[q[0]+px,v[1],q[2]+(R.pz||0)]};
  if(side){ // seen from the side: what is flat on the page is true, and left and right lie across it. The near limbs are b and R
    const d=Math.hypot(J.a[2][0]-J.b[2][0],J.a[2][1]-J.b[2][1]),both=o.A&&o.B,hl=num(h.hands,u,both?mix(3,6.5,smooth((d-4)/9)):7),kl=num(h.knees,u,5),fl=num(h.feet,u,5);
    const P=(v,z)=>[v[0],v[1],z],roll=clamp(-o.nz,0,1)*180*(h.roll?1:0)+num(h.lie,u); // lying figures can roll over: across becomes up
    R.spine=J.spine.map(v=>P(v,0));R.head=P(J.head,0);
    const arm=(q,g)=>[P(q[0],7*g),P(q[1],g*Math.max(hl,(7+hl)/2+num(h.elbows,u,1.5))),P(q[2],hl*g)],leg=(q,g)=>[P(q[0],4.5*g),P(q[1],kl*g),P(q[2],fl*g),V.add(P(q[2],fl*g),V.sub(P(q[3],0),P(q[2],0)),1).map((x,i)=>i===2?x+g*1.2:x)];
    R.a=arm(J.a,-1);R.b=arm(J.b,1);R.l=leg(J.l,-1);R.r=leg(J.r,1);
    if(roll){const T=R.spine[3],B=R.spine[0],s=Math.sin(roll*rad),c=Math.cos(roll*rad),f=v=>[v[0],v[1]+v[2]*s,v[2]*c];for(const k of['a','b','l','r'])R[k]=R[k].map(f)}
    if(yaw){const all=v=>turn(v,1),top=all;for(const k of['a','b','l','r','spine'])R[k]=R[k].map(all);R.head=top(R.head)}
    const L=looks(o);R.look={f:spinY(L.f,yaw),up:spinY(L.up,yaw)};
  }else{ // seen from the front
    const p=J.spine[0],n=J.spine[3],wide=clamp((Math.abs(J.r[2][0]-J.l[2][0])-22)/28,0,1),bend=o.gL?0:clamp((40-p[1])/18,0,1),fold=Math.sqrt(Math.max(0,1-Math.min(1,o.ts)**2));
    const zp=num(h.hip,u)-7*bend*(1-.65*wide);R.pz=0;const zn=zp*.12+fold*34+num(h.chest,u),zs=k=>mix(zp,zn,k),near=v=>{const k=clamp((v[1]-p[1])/((n[1]-p[1])||1),0,1);return mix(p[0],n[0],k)};
    const T=v=>turn(v,1),H=v=>turn(v,tw?.3:1);
    R.spine=[[...p,zp],[...J.spine[1],zs(.33)],[...J.spine[2],zs(.68)],[...n,zn]].map((v,i)=>i?T(v):v);
    const arm=(q,g)=>{const S=[...q[0],zs(.92)],t=q[2],inside=smooth((14-Math.abs(t[0]-near(t)))/9)*(1-smooth((t[1]-J.head[1]-7)/7)),D=[t[0],t[1],zs(.8)+2.5+num(h.hands,u)+9.5*inside*(1-fold)];
      const m=[(q[0][0]+t[0])/2,(q[0][1]+t[1])/2],b=[q[1][0]-m[0],q[1][1]-m[1]],l=Math.hypot(...b),w=1/(l+9),pole=[(b[0]+g*1.5)*w,(b[1]-1.5)*w,-num(h.back,u,1.1)*(1-l*w*.55)],[e,f]=reach3(S,D,15.5,pole);return[S,e,f].map(T)};
    R.a=arm(J.a,-1);R.b=arm(J.b,1);
    const leg=(q,g,G,k,toe)=>{const hp=H([q[0][0],q[0][1],zp]),K=v=>tw?v:turn(v,1),up=Math.max(0,q[2][1]-3),A=K([q[2][0],q[2][1],up*.3+num(h['foot'+k],u)]);let kn;
      const sh=h['shin'+k];if(sh){const kk=K([q[1][0],q[1][1],zp]),ff=[kk[0]+sh[0],q[2][1],kk[2]+sh[1]];return[hp,kk,ff,V.add(ff,V.unit([sh[0],0,sh[1]]),6)]}if(G)return[hp,K([q[1][0],q[1][1],zp+num(h['knee'+k],u)]),A,K([q[3][0],q[3][1],A[2]+num(h['foot'+k],u)*.1+1])];
      const o1=clamp((Math.abs(q[2][0]-q[0][0])-7)/15,0,1),po=h['pole'+k]?num(h['pole'+k],u):[g*mix(.28,1.15,o1),0,1],[e]=reach3(hp,A,22,tw?po:spinY(po,yaw));
      const c=Math.cos(toe*rad),t=V.unit([c*mix(.5,.9,o1),Math.sin(toe*rad),.85*Math.abs(c)]);return[hp,e,A,V.add(A,tw?t:spinY(t,yaw),6)]};
    R.l=leg(J.l,-1,o.gL,'L',o.fL);R.r=leg(J.r,1,o.gR,'R',o.fR);
    const L=looks(o),ts=Math.sqrt(1-fold*fold),up=V.unit([L.up[0]*ts,L.up[1]*ts,fold+num(h.head,u)/13]);R.head=T(V.add([...n,zn],up,13));let f=spinY([0,0,1],90*o.nz);f=V.unit(V.add(f,up,-V.dot(f,up)));R.look={f:spinY(f,yaw),up:spinY(up,yaw)}}
  for(const k of['a','b','l','r'])R[k]=R[k].map(v=>v[1]<2?[v[0],2,v[2]]:v); // nothing goes through the floor
  return R}
const shift=(J,x,z,flip)=>{const g=v=>[(flip?-v[0]:v[0])+x,v[1],v[2]+z],d=v=>flip?[-v[0],v[1],v[2]]:v,Q={};for(const k of['a','b','l','r','spine'])Q[k]=J[k].map(g);Q.head=g(J.head);Q.look={f:d(J.look.f),up:d(J.look.up)};return Q};
// every figure in a movement, in place
function people(m,u,quick){const h=m.t3;if(m.people)return m.people(u);
  if(m.f3){const J=solve3(m.f3(u)),g=v=>spinY(v,m.home),Q={};for(const k of['a','b','l','r','spine'])Q[k]=J[k].map(g);Q.head=g(J.head);Q.look={f:g(J.look.f),up:g(J.look.up)};return[Q]}
  return(m.figs||[{f:m.f,x:0}]).map((f,i)=>{const v=u+(f.lag||0),o=f.f(v),H=h.figs?{...h,...h.figs[i]}:h;const J=lift(o,H,v);
    if(H.soft&&!quick)for(const k of['a','b']){const bulge=q=>V.sub(q[k][1],V.add(q[k][0],V.sub(q[k][2],q[k][0]),.5));let s=[0,0,0];for(let j=-4;j<=4;j++)s=V.add(s,bulge(j?lift(f.f(v+j*.011),H,v+j*.011):J),1/9);J[k]=[J[k][0],V.add(V.add(J[k][0],V.sub(J[k][2],J[k][0]),.5),s),J[k][2]]} // elbows that change sides do it gently
    return shift(J,f.x,num(H.z,v)+(o.zz||0),f.flip)})}
const TILT=10;
function drawTurn(c,m,u,o){ // o also has turn, in degrees
  if(m.cover)o={...o,cover:1};
  const h=m.t3,a=o.turn*rad,ca=Math.cos(a),sa=Math.sin(a),tl=(o.flat?6:h.tilt||TILT)*rad,ct=Math.cos(tl),st=Math.sin(tl),wd=m.W||(m.figs?172:124),RR=h.ring||(m.figs?60:46);
  const sl=(m.slope||0)*rad,cs=Math.cos(sl),ss=Math.sin(sl),hill=v=>sl?[v[0]*cs-v[1]*ss,v[0]*ss+v[1]*cs,v[2]]:v; // uphill
  const P=w=>{const v=hill(w),x=v[0]*ca+v[2]*sa,z=v[2]*ca-v[0]*sa;return[x,v[1]*ct-z*st,z*ct+v[1]*st,z]};
  const k=Math.min(o.w/wd,o.h/134);c.save();c.translate(o.w/2,o.h-(o.h-k*134)/2-k*13);c.scale(k*(o.mirror?-1:1),-k);
  const path=q=>{c.beginPath();q.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.stroke()},line=(...q)=>path(q.map(P));
  // the floor: a ring that turns with the figure, with a longer mark in front of it. Travelling movements have ground going past
  c.lineCap='round';c.strokeStyle=o.mark;c.globalAlpha=.55;c.lineWidth=1.2;if(o.flat)line([6-wd/2,0,0],[wd/2-6,0,0]);else if(sl)line(...[...Array(61)].map((_,i)=>[RR*Math.cos(TAU*i/60),0,RR*Math.sin(TAU*i/60)]));else{c.beginPath();c.ellipse(0,0,RR,RR*st,0,0,TAU);c.stroke()}
  const face=m.f3||m.people?m.home:(m.figs?null:m.f(0).w<.5?90:0);
  if(!o.flat)for(let i=0;i<8;i++){const g=(i*45+(face||0))*rad,f=q=>[Math.sin(g)*q,0,Math.cos(g)*q],big=!i&&face!=null;c.lineWidth=big?2.4:1.2;line(f(big?RR-10:RR-3),f(RR))}
  if(m.go){const off=frac(u*m.go/18)*18;c.lineWidth=1.2;for(const z of[-22,0,22]){const W=Math.sqrt(RR*RR-z*z)-4;for(let x=-W-off;x<W;x+=18){const p=Math.max(x,-W),q=Math.min(x+10,W);if(q>p)line([p,0,z],[q,0,z])}}}
  c.globalAlpha=1;
  const Q=people(m,u);
  // drawings that go with a movement. plane: they stand up like a cut-out, at the depths given; bill: they always face you, round a point; p3: drawn in 3D
  const extra=(fn,which)=>{if(!fn)return;const b=h.bill;if(b){const q=typeof b==='function'?b(u,Q):b===1?[0,56,0]:b,g=P(q);c.save();c.translate(g[0],g[1]);c.rotate(sl);c.translate(-q[0],-q[1]);fn(c,u,o);c.restore();return}
    for(const z of[].concat(num(h.plane,u,which==='front'?3:0))){c.save();c.transform(Math.abs(ca)<.03?.03:ca,sa*st,0,ct,z*sa,-z*ca*st);c.rotate(sl);SQ=Math.max(.06,Math.abs(ca));fn(c,u,o);SQ=1;c.restore()}};
  const behind=ca<0&&!h.bill;
  if(!h.p3||h.keep)extra(m.back,'back');if(behind&&(!h.p3||h.keep))extra(m.front,'front');
  const p3=when=>{if(h.p3){c.save();c.strokeStyle=c.fillStyle=o.mark;c.lineCap=c.lineJoin='round';c.lineWidth=2.4;h.p3({c,u,line,P,Q,when,ca,sa,mark:o.mark});c.restore();c.globalAlpha=1}};p3('back');
  const N=m.figs?14:26,len=m.len||.16,trails=m.tr||[];
  if(trails.length){const past=[...Array(N+1)].map((_,i)=>i?people(m,u-len*i/N,1):Q);Q.forEach((_,j)=>{for(const key of trails){let prev=null;c.strokeStyle=o.mark;c.lineCap='butt';for(let i=N;i>=0;i--){let z=TRAIL[key](past[i][j]);if(key==='P')z=[z[0]*1.3,0,z[2]*1.3];z=P(z);if(prev){c.globalAlpha=.8*(1-i/N)+.04;c.lineWidth=1+2.2*(1-i/N);path([prev,z])}prev=z}c.globalAlpha=1}})}
  c.lineCap=c.lineJoin='round';
  if(m.people){for(const q of Q.flatMap(J=>body(c,J,P,path,o,1)).sort((x,y)=>x.z-y.z))q.draw()} // people who touch: drawn limb by limb, furthest first
  else for(const J of Q.map(J=>[P(J.spine[0])[3]+P(J.spine[3])[3],J]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]))body(c,J,P,path,o);
  if(!behind&&(!h.p3||h.keep))extra(m.front,'front');p3('front');c.restore()}
function body(c,J,P,path,o,touch){const Z=touch?2:3;
  const spine=J.spine.map(P),z0=(spine[0][3]+spine[3][3])/2,avg=q=>q.reduce((s,v)=>s+v[3],0)/q.length;
  const tone=z=>blend(o.ink,o.bg,clamp((-(z-z0)-1)/16,0,1)*.42),wide=z=>1+clamp((z-z0)/20,-1,1)*.14; // far limbs fainter and thinner, near ones thicker
  const limb=(j,w)=>{const q=j.map(P),z=avg(q.slice(1));return{z:touch?(q[1][2]+q[2][2])/2:z,draw(){const near=clamp((z-z0-1.5)/4,0,1);
    if(near>0){c.strokeStyle=o.bg;c.lineCap='butt';c.lineWidth=w*wide(z)+2.6*near;const s=[mix(q[0][0],q[1][0],.4),mix(q[0][1],q[1][1],.4)];path([s,...q.slice(1)]);c.lineCap='round';if(o.cover&&w<5)path(q.slice(1))} // a thin edge, so an arm shows against the body
    c.strokeStyle=tone(z);c.lineWidth=w*wide(z);path(q)}}};
  const hd=P(J.head),dir=v=>{const a=P(v);return[a[0],a[1],a[2]]};
  const parts=[limb(J.l,5.4),limb(J.r,5.4),limb(J.a,4.4),limb(J.b,4.4),
    {z:touch?(spine[0][2]+spine[3][2])/2:z0,draw(){c.strokeStyle=c.fillStyle=o.ink;c.lineWidth=5;path([P(J.l[0]),P(J.r[0])]);trunk(c,spine,P(J.a[0]),P(J.b[0]),hd)}},
    {z:hd[Z],draw(){drawFace(c,hd.slice(0,3),dir(J.look.f),dir(J.look.up),o.ink,o.bg,o.cover)}}];
  if(touch)return parts;for(const q of parts.sort((x,y)=>x.z-y.z))q.draw()}
const hex=h=>{h=h.length===4?'#'+[...h.slice(1)].map(x=>x+x).join(''):h;return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))};
const blend=(a,b,k)=>{const x=hex(a),y=hex(b);return`rgb(${x.map((v,i)=>Math.round(mix(v,y[i],k)))})`};
// ---- which movements turn, and what each needs beyond the usual. hip chest head hands knees feet: how far forward (front poses) or apart (side poses)
// twist: the feet stay put · soft: elbows change sides gently · plane bill p3: how its extra drawing stands (see drawTurn) · tilt: how far down we look
const box=(x0,x1,y0,y1,z0,z1)=>L=>{for(const y of[y0,y1])L([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],[x0,y,z0]);for(const x of[x0,x1])for(const z of[z0,z1])L([x,y0,z],[x,y1,z])};
const seat=(x0,x1,z=9,y=17)=>({c,line,when})=>{if(when!=='back')return;c.globalAlpha=.8;line([x0,y,-z],[x1,y,-z],[x1,y,z],[x0,y,z],[x0,y,-z]);for(const x of[x0+2,x1-2])for(const g of[-z+1,z-1])line([x,y,g],[x,0,g])};
const wall=(x,y0,y1,z,al)=>({c,u,line,when})=>{const X=x(u);if(when!=='back')return;c.globalAlpha=al(u);c.lineWidth=2.2;line([X,y0,-z],[X,y1,-z],[X,y1,z],[X,y0,z],[X,y0,-z]);c.globalAlpha*=.5;c.lineWidth=1.2;for(const k of[1/3,2/3])line([X,mix(y0,y1,k),-z],[X,mix(y0,y1,k),z])};
const FLOOR=18;
const TURN={
'hip-circles':{},'seaweed-spine':{},'hero':{},
'pour-the-weight':{},'rolling-walk':{},'breath-arms':{hands:4},'lying-down-eights':{hands:7},'mountain':{},'cat-and-cow':{hands:5},'goddess':{},'garland':{},
'the-tyre-swing':{hands:5,plane:8},'one-job-three-ways':{bill:[0,112,0]},
'lazy-eight':{hip:u=>7*S(2*u),hands:0},'long-wave':{},'rolling-hips':{hands:6,elbows:4},'sink-and-sway':{hands:-1},
'the-edge-of-your-bubble':{bill:1,hands:3},'wrap-and-swing':{plane:13,hands:3},'pass-it-down-the-line':{plane:[8,14],hands:8},'movement-choir':{ring:76},'heave-and-recover':{plane:[-5,5],feet:7,knees:8},
'corpse-to-cobra':{roll:1,tilt:FLOOR},'all-fours-cat-and-cow':{hands:7,tilt:14},'low-lunge':{},'down-dog-to-plank':{hands:7},
'bound-angle':{kneeL:11,kneeR:11,footL:17,footR:17,hands:7,tilt:14},'rock-the-bowl':{hands:9,tilt:FLOOR},'melt-the-neck':{head:u=>6*Math.max(0,C(2*u))*(1-.4*Math.abs(S(u)))},
'down-up-up':{},'skirts-and-coat-tails':{p3:({c,u,line,P,Q,when})=>{const p=Q[0].spine[0],e=[],lag=-6*C(u-.06);for(let i=0;i<=40;i++){const g=TAU*i/40;e.push([p[0]+lag*.6+21*Math.cos(g),13+1.4*Math.sin(3*g-TAU*2*u),21*Math.sin(g)+lag*.4])}c.lineWidth=1.8;c.globalAlpha=.9;const cut=when==='back'?v=>P(v)[3]<=0:v=>P(v)[3]>0;for(let i=0;i<40;i++)if(cut(e[i]))line(e[i],e[i+1]);c.globalAlpha=.6;for(let i=0;i<40;i+=5)if(cut(e[i]))line([p[0]+5*Math.cos(TAU*i/40),p[1]+3,5*Math.sin(TAU*i/40)],[mix(p[0],e[i][0],.62),24,mix(0,e[i][2],.62)],e[i])}},
'stamp-and-stop':{},'hip-strikes':{hip:(()=>{const f=seq([n({ts:0}),n({ts:0}),n({ts:-9}),n({ts:9})],'hit',.22);return u=>f(u).ts})()},'elbow-angles':{},'cut-the-air':{hands:5},'lunge-and-hold':{},'warrior-ii':{},'chair':{},'goddess-pulsing':{},'triangle':{hands:-2},
'press-the-walls':{hands:8,p3:wall(u=>46+5*smooth((frac(u)-.02)/.3)*(1-smooth((frac(u)-.68)/.25)),44,94,20,u=>.45+.45*smooth((frac(u)-.02)/.3)*(1-smooth((frac(u)-.68)/.25)))},
'the-clear-no':{},'a-minutes-stillness':{},
'roll-and-stop':{hip:(()=>{const f=seq([-9,2,2,-9,2,2].map(ts=>n({ts})),'hit',.6);return u=>f(u).ts})()},'over-the-shoulder':{hands:-1},'hip-thrust':{hands:6,elbows:4},'thrust-thrust-turn':{hands:6,elbows:3},
'step-out-of-line':{ring:76},'three-small-refusals':{},'pack-one-case':{plane:[3,9]},
'goddess-held-low':{hands:0},'wide-boat':{tilt:14,knees:u=>5+9*smooth((frac(u)-.12)/.18)*(1-smooth((frac(u)-.86)/.12)),feet:u=>5+17*smooth((frac(u)-.12)/.18)*(1-smooth((frac(u)-.86)/.12)),hands:9},'plank-held':{hands:7},'warrior-i':{},
'open-the-gate':(()=>{const q=k=>{const f=seq(k.map(ts=>n({ts})),'hit',.45);return u=>f(u).ts},x=q([.1,1.6,.28,.28,.28,.28]),y=q([-.28,-.28,-.28,-.1,-1.6,-.28]);return{poleR:u=>[x(u),0,1],poleL:u=>[y(u),0,1],footR:q([7,0,0,0,0,0]),footL:q([0,0,0,7,0,0]),hands:-1}})(),
'the-invitation':{},'stamp-clap-clap':{hands:4},
'foot-to-foot':{},'shake-from-the-knees':{},'released-head':{},'rag-doll-twists':{twist:1},'drop-and-swing':{},'small-storm':{twist:1,hands:6},'standing-forward-bend':{},'lion':{bill:[0,76,0],hands:3},'half-lord-of-the-fishes':{twist:1},'cat-and-cow-fast':{},
'shimmy-and-drop':{},'loose-hips-wild-hair':{hip:u=>8*C(u)},'wild-thrusts':{},
'lizard':{hands:u=>4,feet:7,tilt:14},'tiger':{hands:7,tilt:14},'locust':{tilt:FLOOR,hands:9},'shake-out-the-legs':{tilt:FLOOR,hands:9},'bounce-and-sigh':{bill:[0,88,0]},
'change-partners':{figs:[0,1].map(i=>({z:u=>{const h=frac(2*u),half=Math.floor(2*frac(u)),g=smooth((h-.58)/.17)*smooth((1-h)/.2),r=13+25*g,th=180*half+540*mix(h/.62,smooth(h/.62),.6)*(h<.62)+540*(h>=.62)+180*i;return r*Math.sin(th*rad)}}))},'lose-the-count':{},
'fingers-lead':{hands:6},'skip-and-spring':{},'wings':{},'unwinding-turns':{},'toss-and-catch':{soft:1,plane:4,hands:2},'repeat-and-change':{},'tree':{poleL:[-1,0,.25],footL:2,hands:0},'lord-of-the-dance':{},'standing-backbend':{},'crescent':{},
'silk-and-feather':{twist:1,hands:6,p3:({c,u,P,when,line})=>{if(when!=='front')return;c.lineWidth=3;c.globalAlpha=.9;const m=M['silk-and-feather'],q=[];for(let i=0;i<=26;i++){const z=people(m,u-i*.0085,1)[0].b[2];q.push([z[0]+2*S(i/13-u*3)*i/26,Math.max(2,z[1]-i*1.15),z[2]])}line(...q)}},'an-inch-of-air':{plane:0},
'beckon':{soft:1,hands:4},'near-and-away':{},'hip-to-hip':{},
'reclining-vishnu':{lie:90,tilt:14,hands:5},'pigeon':{hands:6,tilt:14},
'gate':{shinL:[-1.5,-22],kneeR:2,footR:2,tilt:14},'dancing-warrior':{},'fingertip-rain':{hands:4},'wrist-ribbons':{hands:14},'shoes-in-one-hand':{plane:7},
'half-speed-half-again':{hands:3},'shape-and-dissolve':{bill:1},'listening-hands':{bill:[26,69,0],hands:0,elbows:6},'one-slow-walk':{},'long-way-down':{tilt:13},'last-gesture':{soft:1},'thunderbolt':{hands:5},'extended-childs-pose':{bill:[0,14,0],tilt:14,knees:8},
'easy-cross-legged-seat':{kneeL:13,kneeR:13,footL:15,footR:19,hands:9,tilt:14},'corpse':{bill:[0,8,0],tilt:FLOOR,hands:15,feet:7},
'breathe-as-one':{bill:[0,30,0],tilt:14},
'slow-trace':{soft:1},'cat-stretch':{hands:7,tilt:14},'slow-thrust':{hands:6,elbows:4},'melt-and-rise':{hands:4},
'thunderbolt-at-ease':{hands:4},'wide-kneed-child':{bill:[0,16,0],knees:15,feet:3,tilt:14},'sphinx':{hands:7,tilt:14},'belly-breath':{bill:[0,12,0],hands:3,elbows:7,tilt:FLOOR},
'legs-up-the-wall':{tilt:14,hands:17,p3:wall(()=>33,0,88,22,()=>.7)},'the-hesitation':{bill:[0,113,0]},'last-waltz':{bill:[20,44,0]},
};
for(const k in TURN){if(!M[k])throw Error('no movement '+k);M[k].t3=TURN[k]}
