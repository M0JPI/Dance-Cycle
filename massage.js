var RUB={faceDown:false};
// Massage: two people, or one on their own.
// These are written in 3D from the start: x right, y up, z towards you. people(u) gives everyone in the picture.
{
const dirs=(side,fwd,dir)=>spinY(tip(side,fwd),dir), G=(v,a,b)=>smooth((v-a)/(b-a)), hill=u=>.5-.5*C(u);
const across=d=>spinY([1,0,0],d), ahead=d=>spinY([0,0,1],d);
// kneeling, facing dir (0 towards you, 90 to the right). py: how high the hips are · lean, hd: how far the back and the head tip forwards · A B hands
const kneel=o=>{const d=o.dir||0,f=ahead(d),r=across(d),p=[o.x,o.py,o.z],F=Math.sqrt(484-(o.py-3)**2),leg=g=>{const k=V.add(V.add(V.add(p,r,g*7),f,F),[0,1,0],3-o.py);return[k,V.add(V.add(k,f,-21.6),[0,1,0],-.2)]},sd=o.side||0;
  return solve3({p,low:dirs(sd,o.lean*.75,d),up:dirs(sd*1.2,o.lean*1.2,d),hd:dirs(sd,o.hd==null?o.lean+22:o.hd,d),yaw:[d,d,d],L:leg(-1),R:leg(1),toe:[V.add([0,0,0],f,-1),V.add([0,0,0],f,-1)],A:o.A,B:o.B,eA:V.add(V.add([0,-.35,0],r,-1),f,-.25),eB:V.add(V.add([0,-.35,0],r,1),f,-.25)})};
// lying along the page, head to the left. up: on the back, else on the front with the head turned to rest on a cheek
const lying=o=>{const x=o.x,up=!!o.up,y=6+(o.y||0),r=up?[0,0,-1]:[0,0,1],d=up?90:-90,ft=o.feet||[[x+43.8,3.4,-5.5*(up?-1:1)],[x+43.8,3.4,5.5*(up?-1:1)]],hand=g=>[x-4,3.5,r[2]*g*14];
  return solve3({p:[x,6,0],low:V.unit([-1,(o.y||0)*.05,0]),up:V.unit([-1,(y-6)*.02,0]),hd:o.hd||[-1,0,0],yaw:[d,d,d],face:o.face||(up?[0,1,0]:V.unit([0,-.25,1])),L:ft[0],R:ft[1],toe:up?[[.25,1,.2],[.25,1,-.2]]:[[1,-.1,0],[1,-.1,0]],kL:o.kn||[0,1,0],kR:o.kn||[0,1,0],A:o.A||hand(-1),B:o.B||hand(1),eA:[0,.1,-r[2]],eB:[0,.1,r[2]]})};
// sitting cross-legged, facing dir
const seated=o=>{const d=o.dir||0,f=ahead(d),r=across(d),p=[o.x||0,9,o.z||0],at=(a,b,y)=>V.add(V.add([p[0],y,p[2]],r,a),f,b);
  return solve3({p,low:dirs(o.side||0,o.lean||0,d),up:dirs((o.side||0)*1.2,(o.lean||0)*1.1,d),hd:dirs(o.tilt||0,o.hd||0,d),yaw:[d,d,d],L:o.L||[at(-20,11,5),at(1,17,3.5)],R:o.R||[at(20,11,5),at(-1,20,3.5)],toe:[V.add([0,0,0],r,1),V.add([0,0,0],r,-1)],kL:o.kL,kR:o.kR,A:o.A||at(-17,11,11),B:o.B||at(17,11,11),eA:o.eA||V.add([0,-.6,0],r,-1),eB:o.eB||V.add([0,-.6,0],r,1)})};
// walking: i how far through the steps, st half a stride
const pace=o=>{const f=ahead(o.dir),r=across(o.dir),st=o.st,leg=(v,g)=>{v=frac(v);let a,y=0;if(v<.55)a=mix(st,-st,v/.55);else{const k=(v-.55)/.45;a=mix(-st,st,smooth(k));y=(o.lift||4)*Math.sin(Math.PI*k)}a*=1-(o.rest||0);y*=1-(o.rest||0);return V.add(V.add([o.at[0],2.7+y,o.at[1]],r,g*4.5),f,a)};
  const p=[o.at[0],(o.py||43)+(o.bob||1)*Math.cos(2*TAU*o.i),o.at[1]],hand=(g,s)=>V.add(V.add([p[0],p[1]+4,p[2]],r,g*11),f,s*7*(1-(o.rest||0))),w=C(o.i);
  return solve3({p,low:dirs(o.side||0,o.lean||3,o.dir),up:dirs(o.side||0,(o.lean||3)*.6,o.dir),hd:dirs(0,o.hd||2,o.dir),yaw:[o.dir,o.dir,o.look==null?o.dir:o.look],L:leg(o.i,-1),R:leg(o.i+.5,1),toe:[f,f],kL:f,kR:f,A:o.A||hand(-1,-w),B:o.B||hand(1,w),eA:V.add(V.add([0,-.3,0],r,-.6),f,-1),eB:V.add(V.add([0,-.3,0],r,.6),f,-1)})};
const beside=(x,A,B,o={})=>kneel({x,z:-30,dir:0,py:17,lean:44,hd:62,A,B,...o}); // on the far side, leaning over
const add=(k,o)=>{M[k]={home:0,...o,t3:{tilt:o.ring>60?10:12,ring:o.ring||58,...o.t3}}};
const BIG={W:132}, WIDE={W:156,ring:68};
add('long-strokes',{d:8,...BIG,people:u=>{const k=hill(u),x=mix(42,10,k),wide=3*Math.max(0,-S(u)),y=mix(8.2,10.8,k)-wide*.6;return[lying({x:4,up:!RUB.faceDown}),beside(mix(33,14,k),[x-1,y,-5.5-wide],[x+1,y,5.5+wide],{side:0,lean:mix(45,41,k)})]}});
add('round-the-shoulders',{d:8,...BIG,people:u=>{const k=hill(u-.03),x=mix(-5,-27,k),out=5.5*Math.max(0,G(k,.7,1))+4*Math.max(0,-S(u));return[lying({x:4}),beside(mix(-6,-22,k),[x-1.5,12.4-.32*out,-3.2-out],[x+1.5,12.4-.32*out,3.2+out])]}});
add('up-your-own-leg',{d:7,W:112,ring:44,people:u=>{const k=hill(u),f=[25,2.7,5],hip=[-14,9,4.5];const[kn]=reach3(hip,f,22,[0,1,0]),on=(j,z)=>{const q=j<1?V.add(f,V.sub(kn,f),j):V.add(kn,V.sub(hip,kn),j-1),w=V.unit([.7*(1-G(j,.7,1.3)),.6+.4*G(j,.7,1.3),0]);return V.add(V.add(q,w,4.2),[0,0,z],1)},j=mix(.08,1.5,k),wd=2+2*Math.max(0,-S(u));
  return[seated({x:-14,dir:90,lean:mix(34,10,k),hd:mix(50,26,k),L:[34,2.7,-8],kL:[0,1,0],R:f,kR:[0,1,0],A:on(j,-wd),B:on(j,wd),eA:[-.3,0,-.8],eB:[-.3,0,.8]})]}});
const beat=(v,n,s=.35)=>{const i=Math.floor(v*n),k=smooth((v*n-i)/s);return[i,k]};
add('thumbs-up-the-spine',{d:6.4,...BIG,people:u=>{const v=frac(u)*8,i=Math.min(6,Math.floor(v)),k=v-i,back=G(v,6.5,8),x=mix(-4,-28,back?1-back:Math.min(5,i-1+smooth(k/.35))/5<0?0:Math.min(5,Math.max(0,i-1+smooth(k/.35)))/5),press=v<6.5?Math.exp(-(((k-.62)/.2)**2)):0;return[lying({x:4,y:-.6*press}),beside(mix(-4,-22,(x+4)/-24),[x-1,13.2-1.7*press,-3],[x+1,13.2-1.7*press,3],{lean:44+3*press,py:17+.6*(1-press)})]}});
add('knead-the-shoulders',{d:2.8,W:112,ring:44,people:u=>{const a=smooth(.5+.75*S(u)),b=1-a,X=14;return[seated({x:X,dir:90,lean:3+2*S(2*u),hd:8+4*S(2*u-.1),side:2*(a-b)}),kneel({x:X-33,z:0,dir:90,py:21,lean:17,hd:30,side:3*(b-a),A:[X-1+1.6*a,42.4-1.7*a,7.5],B:[X-1+1.6*b,42.4-1.7*b,-7.5]})]}});
add('thumbs-in-your-soles',{d:3,W:112,ring:44,people:u=>{const v=frac(u)*4,i=Math.floor(v),p=Math.exp(-(((v-i-.4)/.2)**2)),z=[0,3,6,3][i],e=smooth((v-i)/.3),zz=mix([3,0,3,6][i],z,e);return[seated({lean:26,hd:46,L:[[-20,5,11],[0,4,20]],R:[[17,9,12],[-5,13,17]],A:[-9-1.2*(1-p),14.500,14+zz*.6],B:[-1+1.2*(1-p),16.500-1.500*p,18+zz*.6],eA:[-1,-.1,-.2],eB:[1,-.1,-.2]})]}});
const spots=[[-27,-4,-19,5],[-14,-3,-4,4],[20,-5,30,-5],[-28,3,0,-4],[16,-5,31,5],[-25,4,-12,-5]],legY=x=>x>8?mix(10.6,8.2,(x-8)/36):12.4;
add('follow-this-body',{d:10,...BIG,people:u=>{const N=spots.length,v=frac(u)*N,i=Math.floor(v),k=smooth((v-i-.02)/.42),q=spots[i],r=spots[(i+1)%N],P=j=>mix(q[j],r[j],k),k2=smooth((v-i-.12)/.42),P2=j=>mix(q[j],r[j],k2),up=5*Math.sin(Math.PI*k),up2=5*Math.sin(Math.PI*k2),x1=P(0),x2=P2(2),mid=(x1+x2)/2;
  return[lying({x:4,hd:V.unit([-1,.06*S(3*u),.1*S(2*u)])}),beside(mid,[x1,legY(x1)+up,P(1)],[x2,legY(x2)+up2,P2(3)],{lean:49+2*S(2*u),py:17+S(3*u)})]}});
add('shake-them-loose',{d:4,...WIDE,people:u=>{const g=G(frac(u),.04,.2)*(1-G(frac(u),.68,.82)),w=S(7*u)*g,y=mix(8,17,g),X=-17,ank=s=>[X+43-1.500*g,y+1.200*S(7*u+.25*s)*g,s*6+3.2*w];return[lying({x:X,up:1,hd:V.unit([-1,0,.12*S(7*u-.2)*g]),feet:[ank(1),ank(-1)],kn:[0,1,.2*w]}),kneel({x:X+71,z:0,dir:-90,py:20,lean:33-11*g,hd:34,side:2*w,A:V.add(ank(-1),[1.500,-1.500,-1.500]),B:V.add(ank(1),[1.500,-1.500,1.500])})]}});
add('pat-yourself-awake',{d:6.4,W:124,ring:46,people:u=>{const v=frac(u),half=v<.5,q=half?v*2:v*2-1,tap=Math.abs(Math.sin(TAU*8*q)),g=half?1:-1,e=smooth(q/.17)*smooth((1-q)/.17),k=clamp((q-.15)/.7,0,1);
  // one hand pats down the other arm, then down the chest and thigh; then change hands
  const dy=1.300*Math.sin(TAU*8*q)*e,arm=[g*mix(9,27,smooth(k/.5)),mix(73,55,smooth(k/.5)),mix(3,13,smooth(k/.5))],leg=[g*mix(6,11,smooth((k-.5)/.5)),mix(62,30,smooth((k-.5)/.5)),9],m=G(k,.46,.58),hit=[0,1,2].map(i=>mix(arm[i],leg[i],m)+(i===2?1.5+2.5*tap*e:0)),rest=[-g*14,47,5],pat=hit.map((z,i)=>mix(rest[i],z,e)),held=[g*mix(14,30,e*(1-m)),mix(47,52,e*(1-m)),mix(5,13,e*(1-m))];
  const o={p:[0,41+dy*.6,-1],low:tip(0,2+7*m*e),up:tip(0,5+20*m*e),hd:tip(g*3*e,10+18*m*e),yaw:[0,g*8*e,g*14*e],L:[-11,2.7,0],R:[11,2.7,0],toe:OUT,kL:[-.4,0,1],kR:[.4,0,1],eA:[-.8,-.8,-.5],eB:[.8,-.8,-.5]};if(g>0){o.A=pat;o.B=held}else{o.B=pat;o.A=held}return[solve3(o)]}});
// a stroke along each line in turn, then through the air to the start of the next
const trace=(L,u,on=.68)=>{const N=L.length,v=frac(u)*N,i=Math.floor(v),k=v-i,[a,b]=L[i],n=L[(i+1)%N][0],s=G(k,.04,on),t=G(k,on+.02,1);return a.map((_,j)=>mix(mix(a[j],b[j],s),n[j],t)+(j===1?4*Math.sin(Math.PI*t):0))};
add('feather-the-face',{d:9.500,...WIDE,people:u=>{const X=20,H=X-47,q=trace([[[H-4.5,14.4,1.6],[H-3,10,7.8]],[[H,15.2,2.6],[H+1.5,10.500,8.2]],[[H+5,13.2,1.6],[H+4,9.500,6.500]]],u);return[lying({x:X,up:1,y:.4*S(2*u)}),kneel({x:H-32,z:0,dir:90,py:16,lean:32,hd:52,A:[q[0],q[1],q[2]],B:[q[0],q[1],-q[2]]})]}});
add('feather-the-arms',{d:9,...BIG,people:u=>{const X=4,ln=g=>[[X-31,11.600,g*8],[X-4,7,g*13.6]],a=trace([ln(-1),ln(1)],u),b=trace([ln(-1),ln(1)],u+.035);return[lying({x:X,up:1,hd:V.unit([-1,0,.1*S(u)])}),beside((a[0]+b[0])/2+2,[a[0]-2.5,a[1],a[2]],[b[0]+2.5,b[1]-.3,b[2]],{lean:46,hd:58})]}});
add('rinse-your-own-face',{d:6,W:112,ring:44,people:u=>{const v=frac(u),k=G(v,.05,.5),o=G(v,.52,.72),r=G(v,.76,1),P=[2.5,57.500,11],Q=[4.8,48,10],O=[19,39,17],q=P.map((p,j)=>mix(mix(mix(p,Q[j],k),O[j],o),p,r)),x=q[0]+3.4*Math.sin(Math.PI*k)*(1-o),nod=k*(1-o);return[seated({lean:4+3*nod,hd:-2+14*nod,A:[-x,q[1],q[2]],B:[x,q[1],q[2]],eA:[-1,-.5,.1],eB:[1,-.5,.1]})]}});
add('hold-the-feet',{d:9,...WIDE,people:u=>{const b=hill(u),X=-19;return[lying({x:X,y:.9*b,up:!RUB.faceDown}),kneel({x:X+75,z:0,dir:-90,py:16,lean:38-3*b,hd:40,A:[X+44.500,7.8+.3*b,-5.5],B:[X+44.500,7.8+.3*b,5.5]})]}});
add('a-hand-on-the-belly',{d:9,...BIG,people:u=>{const b=hill(u),X=4;return[lying({x:X,up:1,y:1.600*b}),beside(X-9,[X-9,11.8+1.500*b,0],[X-3,36+1.200*b,-9],{lean:34-3*b,hd:46,py:16.500})]},t3:{bill:[-5,12,0]},back:breathRing(-5,12,30,24)});
add('palms-over-your-eyes',{d:10,W:112,ring:44,people:u=>{const v=frac(u),up=G(v,.2,.34)*(1-G(v,.86,.99)),rub=(1-up)*G(v,.02,.06)*(1-G(v,.16,.2)),r=1.800*S(14*u)*rub,b=hill(3*u);return[seated({lean:5-2*b*up,hd:mix(12,22,up),A:[mix(-1.300,-3.400,up),mix(36,54+.5*b,up)+r,mix(17,14,up)],B:[mix(1.300,3.400,up),mix(36,54+.5*b,up)-r,mix(17,14,up)],eA:[-1,-.7,.1],eB:[1,-.7,.1]})]}});
// pl: the one lying down · gv: the one giving · A B: the hands. Paths are small, and each comes back to where it began
const bit=(k,d,pl,gv,wide)=>add(k,{d,...(wide?WIDE:BIG),people:u=>{const L=pl(u),g=gv(u);return[lying(L),kneel(g)]}});
const by=(x,A,B,o={})=>({x,z:-30,dir:0,py:17,lean:46,hd:60,A,B,...o});
const beatAt=(u,n,w=.16)=>{const v=frac(u*n);return Math.exp(-(((v-.35)/w)**2))}; // one press in each beat
const FX=-19, foot=(x,y,z)=>[FX+x,y,z], atFeet=(A,B,o={})=>({x:FX+75,z:0,dir:-90,py:16,lean:37,hd:42,A,B,...o});
const HX=20, HH=HX-47, atHead=(A,B,o={})=>({x:HH-32,z:0,dir:90,py:16,lean:32,hd:52,A,B,...o});
// feet, face down
bit('round-the-ankles',5,()=>({x:FX,up:1}),u=>{const p=(v,g)=>foot(42+2.6*C(v),7.6+1.500*S(v),g*(5.6+1.6*S(v)));return atFeet(p(u,-1),p(u+.5,1),{side:2*S(u)})},1);
bit('press-the-soles',2.4,()=>({x:FX,up:1}),u=>{const a=beatAt(u,1),b=beatAt(u+.5,1);return atFeet(foot(49.500-2*a,6.4+.3*a,-5.5),foot(49.500-2*b,6.4+.3*b,5.5),{lean:37+2*(a+b),side:3*(b-a)})},1);
bit('rattle-the-feet',4,u=>{const w=S(8*u)*(.35+.65*hill(u)),f=g=>[FX+43.6,3.6+.5*Math.abs(w),g*5.500+2.4*w];return{x:FX,up:1,feet:[f(1),f(-1)]}},u=>{const w=S(8*u)*(.35+.65*hill(u));return atFeet(foot(46,7.4,-5.5+2.4*w),foot(46,7.4,5.500+2.4*w),{side:1.500*w})},1);
bit('off-the-toes',6,()=>({x:FX,up:1}),u=>{const p=(v,g)=>{const q=trace([[[36,8,5],[47,12.6,5.5]]],v,.62);return foot(q[0],q[1],g*q[2])};return atFeet(p(u,-1),p(u+.08,1))},1);
// legs, face down
bit('knead-the-calves',2.800,()=>({x:4,up:1}),u=>{const a=beatAt(u,1,.2),b=beatAt(u+.5,1,.2);return by(29,[25+1.200*a,9.8+2.2*(1-a),-5],[33-1.200*b,9.2+2.2*(1-b),-5],{side:2*(b-a)})});
bit('feather-the-legs',8,()=>({x:4,up:1}),u=>{const L=[[[14,10.6,-5.5],[44,8,-5.5]],[[14,10.6,5.5],[44,8,5.5]]],a=trace(L,u),b=trace(L,u+.03);return by((a[0]+b[0])/2,[a[0]-2.5,a[1],a[2]],[b[0]+2.5,b[1],b[2]])});
bit('hold-the-knees',9,u=>({x:4,up:1,y:.8*hill(u)}),u=>{const b=hill(u);return by(24,[22.500,9.6+.4*b,-5],[25.500,9.6+.4*b,5],{lean:45-2*b})});
// back, face down
bit('feather-the-back',8,()=>({x:4}),u=>{const L=[[[-28,12.4,-3],[-1,12,-4]],[[-28,12.4,3],[-1,12,4]]],a=trace(L,u),b=trace(L,u+.03);return by((a[0]+b[0])/2,[a[0]-2.5,a[1],a[2]],[b[0]+2.5,b[1],b[2]])});
bit('two-hands-on-the-back',9,u=>({x:4,y:1.200*hill(u)}),u=>{const b=hill(u);return by(-13,[-24,12.4+1.200*b,0],[-3,12+.7*b,0],{lean:45-3*b})});
// hands and arms. The near hand is held between both of yours
const near=[-1,4.500,-15], cup=(x,y,z,o={})=>by(x-3,[x-3,y+3.4,z],[x+3,y+2.6,z],{z:-37,lean:44,...o});
bit('up-the-arm',7,()=>({x:4,up:1}),u=>{const k=hill(u),x=mix(-2,-25,k),o=1.500*S(u);return by(mix(-4,-20,k),[x-2,mix(8,11.4,k),mix(-14.500,-9.500,k)-o],[x+3,mix(7.6,11,k),mix(-14.500,-10,k)+o],{z:-34})});
bit('press-the-palms',2.600,()=>({x:4,up:1}),u=>{const a=beatAt(u,1),b=beatAt(u+.5,1);return cup(near[0],near[1]+.4,near[2],{A:[near[0]-2.2,near[1]+4.6-1.900*a,near[2]],B:[near[0]+2.2,near[1]+4.6-1.900*b,near[2]],side:2*(b-a)})});
bit('loosen-the-arm',4,u=>{const g=G(frac(u),.05,.22)*(1-G(frac(u),.7,.88)),w=S(7*u)*g;return{x:4,up:1,B:[near[0]+1.500*w,near[1]+11*g+1.300*w,near[2]+2.4*w]}},u=>{const g=G(frac(u),.05,.22)*(1-G(frac(u),.7,.88)),w=S(7*u)*g,p=[near[0]+1.500*w,near[1]+11*g+1.300*w,near[2]+2.4*w];return cup(p[0],p[1]-1.500,p[2],{lean:44-9*g})});
bit('hold-a-hand',9,u=>RUB.faceDown?{x:4,y:.8*hill(u),A:near}:{x:4,up:1,y:.8*hill(u),B:near},u=>{const b=hill(u);return cup(near[0],near[1]+.3*b,near[2],{lean:44-3*b})});
bit('melt-their-neck',6,()=>({x:HX}),u=>{const p=(v,g)=>[HX-36.500+3*C(v),12+.9*S(v),g*(3.6+1.200*S(v))];return atHead(p(u,1),p(u+.5,-1),{lean:36})},1);
bit('roll-the-head',5,u=>({x:HX,up:1,hd:V.unit([-1,.1,.22*S(u)]),face:V.unit([0,1,.75*S(u)])}),u=>{const w=S(u);return atHead([HH-1,6.500+1.500*w,8.2+2.8*w],[HH-1,6.500-1.500*w,-8.2+2.8*w],{side:-3*w})},1);
// the head turns gently to one side, one hand under it, while the other strokes; then the other side
const nape=u=>{const v=frac(u)*2,side=v<1?1:-1,k=v%1,t=G(k,0,.14)*(1-G(k,.88,1));return{side,t,k}};
bit('down-the-nape',12,u=>{const{side,t}=nape(u);return{x:HX,up:1,hd:V.unit([-1,.03,0]),face:V.unit([0,1,1.300*side*t])}},u=>{const{side,t,k}=nape(u),q=trace([[[HH+.5,8.8,8.6],[HH+15,9.8,9.6]],[[HH+.5,8.8,8.6],[HH+15,9.8,9.6]]],clamp((k-.14)/.74,0,.9999)),on=[mix(HH+1.5,q[0],t),mix(8.6,q[1],t),mix(8.2,q[2],t)],hold=[HH+1.5,mix(8.6,5.4,t),8.4];const near=side>0?hold:on,far=side>0?on:hold;return atHead([near[0],near[1],near[2]],[far[0],far[1],-far[2]])},1);
bit('cradle-the-head',10,u=>({x:HX,up:1,y:1.200*hill(u),hd:V.unit([-1,.12,0])}),u=>{const b=hill(u);return atHead([HH+1,4.6+.4*b,7.4],[HH+1,4.6+.4*b,-7.4],{lean:32-2*b})},1);
// front, on the back
bit('open-the-chest',8,()=>({x:4,up:1}),u=>{const k=hill(u-.03),x=mix(-10,-27,k),out=6*Math.max(0,G(k,.7,1))+4*Math.max(0,-S(u));return by(mix(-9,-22,k),[x-1.500,12.4-.34*out,-2.8-out],[x+1.500,12.4-.34*out,2.8+out])});
bit('knead-the-thighs',2.800,()=>({x:4,up:1}),u=>{const a=beatAt(u,1,.2),b=beatAt(u+.5,1,.2);return by(23,[19+1.200*a,10.4+2.2*(1-a),-5],[27-1.200*b,10+2.2*(1-b),-5],{side:2*(b-a)})});
const front=[[-27,-5,-16,3],[20,-5,28,-5],[-21,3,-12,-4],[17,5,27,5],[-28,4,-18,-4]];
bit('wherever-it-asks',9,u=>({x:4,up:1,hd:V.unit([-1,0,.12*S(2*u)])}),u=>{const N=front.length,v=frac(u)*N,i=Math.floor(v),k=smooth((v-i-.02)/.42),k2=smooth((v-i-.12)/.42),q=front[i],r=front[(i+1)%N],x1=mix(q[0],r[0],k),x2=mix(q[2],r[2],k2);return by((x1+x2)/2,[x1,legY(x1)+5*Math.sin(Math.PI*k),mix(q[1],r[1],k)],[x2,legY(x2)+5*Math.sin(Math.PI*k2),mix(q[3],r[3],k2)],{lean:48})});
bit('collarbone-to-hip',8,()=>({x:4,up:1}),u=>{const L=[[[-28,12.4,-2],[-3,10.4,-7.500]],[[-28,12.4,2],[-3,10.4,7.500]]],a=trace(L,u),b=trace(L,u+.03);return by((a[0]+b[0])/2,[a[0]-2.500,a[1],a[2]],[b[0]+2.500,b[1],b[2]])});
bit('hold-the-heart',10,u=>({x:4,up:1,y:1.300*hill(u)}),u=>{const b=hill(u);return by(-21,[-25,12.6+1.300*b,0],[-20,12.8+1.200*b,1.500],{lean:46-3*b})});
// face, on the back
bit('circle-the-temples',5,()=>({x:HX,up:1}),u=>{const p=g=>[HH-2+1.700*C(u),11.500+1.700*S(u),g*8.2];return atHead(p(1),p(-1))},1);
bit('tap-the-brow',5,()=>({x:HX,up:1}),u=>{const v=frac(u)*8,i=Math.floor(v),e=smooth((v-i)/.4),P=j=>[[-5.5,13.4,2],[-4.500,12.4,4.6],[-1.500,11.6,7],[2,10.8,7.8],[4.500,10.2,6.6],[2,10.8,7.8],[-1.500,11.6,7],[-4.500,12.4,4.6]][j%8],q=P(i),r=P(i+1),h=2.6*Math.sin(Math.PI*clamp((v-i)/.45,0,1)),p=g=>[HH+mix(q[0],r[0],e),mix(q[1],r[1],e)+h,g*mix(q[2],r[2],e)];return atHead(p(1),p(-1))},1);
bit('tousle-the-scalp',4,u=>({x:HX,up:1,hd:V.unit([-1,.04,.05*S(6*u)])}),u=>{const p=(v,g)=>[HH-5.500+2*S(5*v)+C(2*v),9.500+2.4*C(3*v),g*(6.200+1.500*S(4*v))];return atHead(p(u,1),p(u+.37,-1),{side:1.500*S(3*u)})},1);
bit('cup-the-cheeks',10,u=>({x:HX,up:1,y:.8*hill(u)}),u=>{const b=hill(u);return atHead([HH+1.500,9.500+.4*b,8.2],[HH+1.500,9.500+.4*b,-8.2],{lean:33-2*b})},1);
// belly, on the back
bit('circle-the-belly',7,()=>({x:4,up:1}),u=>{const p=v=>[-9-5*C(v),12.4-.5*Math.abs(S(v)),4.200*S(v)];return by(-8+1.500*C(u+.5),p(u),[p(u)[0]+3.500,p(u)[1]+1.300,p(u)[2]],{side:2*C(u+.5)})});
bit('fingertips-round-the-navel',5.600,()=>({x:4,up:1}),u=>{const v=frac(u)*6,i=Math.floor(v),e=smooth((v-i)/.35),P=j=>[-9-4.500*C(j/6),4*S(j/6)],q=P(i),r=P(i+1),pr=Math.exp(-(((v-i-.62)/.18)**2)),x=mix(q[0],r[0],e),z=mix(q[1],r[1],e),y=13.600-1.500*pr;return by(-9,[x-1.300,y,z],[x+1.300,y,z],{lean:45+pr})});
bit('rock-the-hips',3.600,u=>({x:4,up:1,hd:V.unit([-1,0,.07*S(2*u-.12)]),feet:[[47.8,3.4,5.500+1.500*S(2*u-.05)],[47.8,3.4,-5.500+1.500*S(2*u-.05)]]}),u=>{const w=S(2*u);return by(1,[-3,11.500-.6*w,-6+1.300*w],[7,11-.6*w,-6+1.300*w],{lean:43+3*w})});
bit('spiral-on-the-belly',7,()=>({x:4,up:1}),u=>{const v=frac(u),k=G(v,.02,.78),t=2.25*k,r=mix(1,6.500,k),q=[-9-r*C(t),12.8,.75*r*S(t)],h=G(v,.8,1),l=4*Math.sin(Math.PI*h);return by(-9,[mix(q[0],-10,h),q[1]+l,mix(q[2],0,h)],[-2+2*S(u),34,-10],{lean:38})});
// ---- using the space: five that travel
Object.assign(M,{
'prowl':{d:4.600,go:54,f:u=>{const o=walk(14,5,{y:37.5,bob:1})(u);return{...o,t:[74+7*S(2*u),66-8*S(2*u-.12)],h:84-5*S(2*u-.2),A:null,B:null,a:[-112-24*C(u),-74-20*C(u-.08)],b:[-96+24*C(u),-58+20*C(u-.08)]}},t3:{hands:9}},
'strut-and-stop':{d:6,tr:'P',len:.1,f:(()=>{const a=[n({p:[-26,41],t:[93,88],L:[-34,0],R:[-19,0],a:[-125,-60],b:[-55,-120]}),n({p:[-12,42.5],t:[84,92],L:[-15,0],R:[-6,8],a:[-140,-100],b:[-30,-70]}),n({p:[2,42.5],t:[96,88],L:[-1,8],R:[5,0],a:[-150,-110],b:[-40,-80]}),n({p:[19,40],t:[105,84],h:80,L:[7,0],R:[25,0],A:[13,49],B:[26,49],kA:-1,kB:1,fix:1}),n({p:[19,40],t:[105,84],h:76,L:[7,0],R:[25,0],A:[13,49],B:[26,49],kA:-1,kB:1,fix:1})];return seq([...a,...a.map(mir)],'hit',.5)})(),t3:{hands:3}},
'run-wild':{d:1.500,go:62,f:u=>{const o=walk(15,11,{y:40,bob:2.4})(u);return{...o,t:[80+4*S(2*u),70+10*S(u)],h:58+16*S(u-.15),A:null,B:null,a:[-150+60*S(u-.1),-110+95*S(u-.2)],b:[-40-60*S(u-.1),20-95*S(u-.2)]}},t3:{hands:10}}});
add('circle-them',{d:8,...BIG,W:150,ring:64,people:u=>{const R=39,g=360*u,st=2*Math.PI*R/5/3.636,at=[R*S(u),R*C(u)],i=5*u,look=g+90,h=S(2.5*u*2);
  const w=pace({at,dir:g+90,i,st,lift:7,py:42.800,bob:1,look:g+90+70,hd:4,B:[at[0]*.62+0,68+3*S(5*u),at[1]*.62]});
  const turnTo=g-55*Math.max(0,0),q=pace({at:[0,0],dir:20*S(u),i:.25,st:1,rest:1,py:45.6,bob:0,look:55*S(u-.04),side:4*S(u-.05)});return[q,w]}});
add('the-slow-way-over',{d:16,...WIDE,ring:66,people:u=>{const v=frac(u),go=G(v,.03,.5)*(1-G(v,.86,1)),far=38,x=-55+far*go,back=v>.8,i=far*go/(6*3.636),still=G(v,.42,.52)*(1-G(v,.85,.9))+(1-G(v,.02,.08))+G(v,.97,1),yes=G(v,.56,.7)*(1-G(v,.78,.86)),r=Math.min(1,still);
  return[pace({at:[x,0],dir:90,i,st:6,lift:3,rest:r,py:mix(44,45.6,r),bob:.4,hd:3,B:yes>0?[mix(x,3,yes),mix(49.6,59,yes),mix(-11,-5,yes)]:null}),pace({at:[24,0],dir:-90,i:.25,st:1,rest:1,py:45.6,bob:0,hd:3,A:[mix(24,5,yes),mix(49.6,58,yes),mix(-11,-3,yes)]})]}});
}
