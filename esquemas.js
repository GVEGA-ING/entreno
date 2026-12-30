/* ---------- Esquemas: figuras articuladas en blanco y negro ----------
   Lienzo 160×120, suelo en y=111. Ángulos en grados: 0 derecha, 90 abajo, 180 izquierda, -90 arriba.
   Cada ejercicio (FIG) tiene dos posiciones; entre ellas se interpola para animar el gesto.
   v:'s' perfil (mira a la derecha), v:'f' frente. Postura:
   h cadera · t dirección del tronco · n dirección de la cabeza · c curva de la espalda
   a/b brazo cercano/lejano · f/g pierna cercana/lejana · p/q ángulo del pie cercano/lejano
   Miembro: K(x,y,sentido) llega a un punto · G(áng1,áng2) por ángulos · E(x1,y1,x2,y2) codo y mano exactos */
const Fig=(()=>{
const T=27,UA=15.5,FA=15,TH=22,SH=22,HD=15.2,HR=7.4,SW=11,HW=5.6;
const K=(x,y,s,l1,l2)=>['k',x,y,s==null?1:s,l1||1,l2||1], G=(a,b,l1,l2)=>['g',a,b,l1||1,l2||1], E=(a,b,c,d)=>['e',a,b,c,d];
const rad=a=>a*Math.PI/180, n1=v=>Math.round(v*10)/10;
const at=(p,a,l)=>[p[0]+Math.cos(rad(a))*l,p[1]+Math.sin(rad(a))*l];
const BK='#0b0b0b',FAR='#9a9a9a',EQ='#cdcdcd';
let warn=null, HC='#fff'; // HC: color del corte entre piezas (el del fondo)
/* trazos básicos */
const ln=(x1,y1,x2,y2,w,c)=>'<path d="M'+n1(x1)+' '+n1(y1)+'L'+n1(x2)+' '+n1(y2)+'" stroke="'+(c||BK)+'" stroke-width="'+w+'"/>';
const pl=(pts,w,c)=>'<path d="M'+pts.map(p=>n1(p[0])+' '+n1(p[1])).join('L')+'" stroke="'+(c||BK)+'" stroke-width="'+w+'"/>';
const dot=(x,y,r,c)=>'<circle cx="'+n1(x)+'" cy="'+n1(y)+'" r="'+r+'" fill="'+(c||BK)+'"/>';
const ring=(x,y,r,w,c)=>'<circle cx="'+n1(x)+'" cy="'+n1(y)+'" r="'+r+'" stroke="'+(c||BK)+'" stroke-width="'+w+'"/>';
/* material: gris = lo fijo, negro = la carga que mueves */
const box=(x,y,w,h,r)=>'<rect x="'+n1(x)+'" y="'+n1(y)+'" width="'+w+'" height="'+h+'" rx="'+(r==null?2:r)+'" fill="'+EQ+'"/>';
const bar=(x1,y1,x2,y2,w)=>ln(x1,y1,x2,y2,w||4,EQ);
const hl=(x1,y1,x2,y2,w)=>ln(x1,y1,x2,y2,w+4.6,'#fff')+ln(x1,y1,x2,y2,w);
const disc=(p,r)=>ring(p[0],p[1],r||11,6.4,'#fff')+ring(p[0],p[1],r||11,3.2)+dot(p[0],p[1],2.4);
const bell=p=>dot(p[0],p[1],7.4,'#fff')+dot(p[0],p[1],5.9)+dot(p[0],p[1],1.7,'#fff');
const dumb=(p,a)=>{const u=at(p,a,6),v=at(p,a+180,6),s=(q,w,c)=>{const i=at(q,a+90,3.4),j=at(q,a-90,3.4);return ln(i[0],i[1],j[0],j[1],w,c);};
  return s(u,8.2,'#fff')+s(v,8.2,'#fff')+hl(u[0],u[1],v[0],v[1],2.8)+s(u,5.2)+s(v,5.2);};
const barF=(x,y,w,r)=>hl(x-w,y,x+w,y,2.8)+[-1,1].map(s=>ln(x+s*(w-8),y-r,x+s*(w-8),y+r,8,'#fff')+ln(x+s*(w-8),y-r,x+s*(w-8),y+r,5)).join('');
const cable=(x,y,p)=>ln(x,y,p[0],p[1],1.5);
const pul=(x,y)=>dot(x,y,5.6,'#fff')+ring(x,y,3.8,2.4);
const grip=(p,a,l)=>{const i=at(p,a,l||5),j=at(p,a+180,l||5);return hl(i[0],i[1],j[0],j[1],3.4);};
const floor='<path d="M-60 111.6H220" stroke="'+BK+'" stroke-width="1.6"/>';
const bench=(x,w,y)=>{y=y||74;return box(x,y,w,6,3)+bar(x+8,y+5,x+8,109,4)+bar(x+w-8,y+5,x+w-8,109,4);};
const tower=x=>box(x,6,9,105,2);
/* cinemática */
function limb(r,s,l1,l2){
  if(s[0]==='e')return [r,[s[1],s[2]],[s[3],s[4]]];
  l1*=s[s[0]==='k'?4:3];l2*=s[s[0]==='k'?5:4];
  if(s[0]==='g'){const e=at(r,s[1],l1);return [r,e,at(e,s[2],l2)];}
  let dx=s[1]-r[0],dy=s[2]-r[1],d=Math.hypot(dx,dy);
  if(d>l1+l2+.6&&warn)warn('alcance '+n1(d)+' > '+n1(l1+l2)+' hacia '+n1(s[1])+','+n1(s[2]));
  const q=Math.min(d,l1+l2-.01), a=Math.acos(Math.max(-1,Math.min(1,(l1*l1+q*q-l2*l2)/(2*l1*q||1))))*180/Math.PI;
  return [r,at(r,Math.atan2(dy,dx)*180/Math.PI+a*s[3],l1),[s[1],s[2]]];
}
const mir=(s,x)=>s&&(s[0]==='k'?['k',2*x-s[1],s[2],-s[3],s[4],s[5]]:s[0]==='g'?['g',180-s[1],180-s[2],s[3],s[4]]:['e',2*x-s[1],s[2],2*x-s[3],s[4]]);
const mix=(a,b,t)=>typeof a==='number'?a+(b-a)*t:Array.isArray(a)?a.map((v,i)=>typeof v==='number'?v+(b[i]-v)*t:v):a;
function pose(d,t){
  if(d.fn)return d.fn(t);
  const A=d.p[0],B=Object.assign({},A,d.p[1]),o={},df={t:-90,n:A.t==null?-90:A.t,c:0,p:0,q:0};
  if(B.n==null&&B.t!=null&&A.n==null)delete df.n;
  Object.keys(B).forEach(k=>{const a=A[k]===undefined?df[k]:A[k];o[k]=a===undefined?B[k]:mix(a,B[k],t);});
  return o;
}
function solve(d,o){
  const front=d.v==='f', t=o.t==null?-90:o.t, tl=o.tl==null?T:o.tl, J={h:o.h,s:at(o.h,t,tl),t:t};
  J.hd=o.hp||at(J.s,o.n==null?t:o.n,o.hl||HD);
  if(front){
    const w=o.sw||SW, w2=o.hw==null?HW:o.hw, R=at(J.s,t+90,w),L=at(J.s,t-90,w),r=at(J.h,t+90,w2),l=at(J.h,t-90,w2);
    J.sr=R;J.sl=L;J.hr=r;J.hl=l;
    J.a=limb(R,o.a,UA,FA);J.b=limb(L,o.b||mir(o.a,o.h[0]),UA,FA);
    if(o.f){J.f=limb(r,o.f,TH,SH);J.g=limb(l,o.g||mir(o.f,o.h[0]),TH,SH);}
  }else{
    if(o.a)J.a=limb(J.s,o.a,UA,FA);if(o.b)J.b=limb(J.s,o.b,UA,FA);
    if(o.f)J.f=limb(J.h,o.f,TH,SH);if(o.g)J.g=limb(J.h,o.g,TH,SH);
  }
  if(J.a)J.H=J.a[2];if(J.b)J.B=J.b[2];if(J.f)J.A=J.f[2];if(J.g)J.C=J.g[2];
  return J;
}
/* dibujo del cuerpo */
function draw(m,w1,w2,c,halo){
  const s=[m[0][0]+(m[1][0]-m[0][0])*.42,m[0][1]+(m[1][1]-m[0][1])*.42];
  return (halo?pl([s,m[1]],w1+3.4,HC).replace('/>',' stroke-linecap="butt"/>')+pl([m[1],m[2]],w1+3.4,HC):'')+ln(m[0][0],m[0][1],m[1][0],m[1][1],w1,c)+ln(m[1][0],m[1][1],m[2][0],m[2][1],w2,c);
}
function foot(m,a,c,len,sd){
  const n=a+90*(sd||1),k=m[2],p=at(at(k,a,-.6),n,2),q=at(at(k,a,len||9),n,2);
  return ln(p[0],p[1],q[0],q[1],6.2,c);
}
const shin=m=>Math.atan2(m[2][1]-m[1][1],m[2][0]-m[1][0])*180/Math.PI;
function body(d,o,J){
  const front=d.v==='f', far=[], near=[], mid=[];
  if(front){
    const P=[J.sr,J.sl,at(at(J.h,J.t,T*.32*(o.tl==null?1:o.tl/T)),J.t-90,7),J.hl,J.hr,at(at(J.h,J.t,T*.32*(o.tl==null?1:o.tl/T)),J.t+90,7)];
    const tor='<path d="M'+P.map(p=>n1(p[0])+' '+n1(p[1])).join('L')+'Z" fill="'+BK+'" stroke="'+BK+'" stroke-width="7.4"/>';
    const leg=(m,a,c,sd)=>draw(m,10,8,c,0)+foot(m,a,c,6.5,sd), lc=d.legsFar?FAR:BK, pa=o.p==null?32:o.p;
    if(J.f)far.push(leg(J.g,o.q==null?180-pa:o.q,lc,-1),leg(J.f,pa,lc));
    mid.push(tor);
    const head=dot(J.hd[0],J.hd[1],HR+(d.headUp?1.8:0),d.headUp?'#fff':BK)+(d.headUp?dot(J.hd[0],J.hd[1],HR):'');
    (d.headUp?near:mid).push(head);
    near.unshift(draw(J.b,7.6,6.5,BK,1),draw(J.a,7.6,6.5,BK,1));
  }else{
    const la=(m,a,c,h,k)=>draw(m,10.4,8,c,h)+foot(m,a==null?(k==='g'?shin(m)-90:0):a,c);
    if(J.g)far.push(la(J.g,o.q,FAR,0,o.g[0]));
    if(J.b)far.push(draw(J.b,7.6,6.5,FAR,0));
    if(o.c){const m=at([(J.h[0]+J.s[0])/2,(J.h[1]+J.s[1])/2],J.t-90,o.c*2);
      mid.push('<path d="M'+n1(J.h[0])+' '+n1(J.h[1])+'Q'+n1(m[0])+' '+n1(m[1])+' '+n1(J.s[0])+' '+n1(J.s[1])+'" stroke="'+BK+'" stroke-width="13"/>');}
    else{const u=(p,r,s)=>at(p,J.t+90*s,r),q=[u(J.h,5.4,1),u(J.s,6.8,1),u(J.s,6.8,-1),u(J.h,5.4,-1)];
      mid.push('<path d="M'+q.map(p=>n1(p[0])+' '+n1(p[1])).join('L')+'Z" fill="'+BK+'"/>'+dot(J.h[0],J.h[1],5.4)+dot(J.s[0],J.s[1],6.8));}
    mid.push(dot(J.hd[0],J.hd[1],HR));
    if(J.f)near.push(la(J.f,o.p,BK,1,o.f[0]));
    if(J.a)near.push(draw(J.a,7.6,6.5,BK,1));
  }
  return far.join('')+mid.join('')+near.join('');
}
let FIG={},BB={};
function inner(id,t){
  const d=FIG[id];if(!d)return '';HC=d.hc||'#fff';
  const o=pose(d,t),J=solve(d,o),s=d.s||1;
  const st=typeof d.st==='function'?d.st(J,o,t):(d.st||''), ld=d.ld?d.ld(J,o,t):'', bk=d.bk?d.bk(J,o,t):'';
  const g=(d.nofloor?'':floor)+'<g'+(s!==1?' transform="translate('+n1((d.ox==null?80:d.ox)*(1-s))+' '+n1((d.oy==null?111:d.oy)*(1-s))+') scale('+s+')"':'')+'>'+st+bk+body(d,o,J)+ld+'</g>';
  return d.flip?'<g transform="translate(160 0) scale(-1 1)">'+g+'</g>':g;
}
const svg=(id,t,cls,label)=>'<svg viewBox="'+(BB[id]||[0,0,160,120]).join(' ')+'" class="'+(cls||'fig')+'" fill="none" stroke-linecap="round" stroke-linejoin="round"'+(label?' role="img" aria-label="'+label+'"':' aria-hidden="true"')+'>'+inner(id,t)+'</svg>';
const api={K,G,E,at,ln,pl,dot,ring,box,bar,hl,disc,bell,dumb,barF,cable,pul,grip,bench,tower,BK,FAR,EQ,shin,
  set:f=>{FIG=f;},crop:o=>{BB=o;},has:id=>!!FIG[id],get:id=>FIG[id],inner,svg,ids:()=>Object.keys(FIG),
  check(id){const out=[];[0,.5,1].forEach(t=>{warn=m=>out.push(id+' t='+t+': '+m);const d=FIG[id],o=pose(d,t);solve(d,o);});warn=null;return out;}};
return api;
})();
/* ---------- Posturas de cada ejercicio (posición 0 = inicio, 1 = final) ---------- */
{
const {K,G,E,at,ln,dot,ring,box,bar,hl,disc,bell,dumb,barF,cable,pul,grip,bench,tower,FAR,EQ,shin}=Fig;
const both=f=>J=>f(J.H)+f(J.B);
const seat=(x,w,y)=>box(x,y||91,w,6,3)+bar(x+w/2,(y||91)+5,x+w/2,109,5);
const knob=p=>dot(p[0],p[1],4.8,'#fff')+dot(p[0],p[1],3.3);
const toe=(J,o)=>at(at(J.A,o.p,9),o.p+90,2);
const rack=bar(38,8,38,109,4)+bar(122,8,122,109,4)+bar(38,8,122,8,4);
const pull=(w)=>bar(80-w,14,80-w,137,5)+bar(80+w,14,80+w,137,5);
const zbar=J=>{const y=J.H[1],P=[[-44,0],[-20,0],[-14,4],[-6,-2],[6,-2],[14,4],[20,0],[44,0]].map(p=>[80+p[0],y+p[1]]);
  return Fig.pl(P,7.2,'#fff')+Fig.pl(P,2.8)+[-37,37].map(s=>ln(80+s,y-7,80+s,y+7,8,'#fff')+ln(80+s,y-7,80+s,y+7,5)).join('');};
const press=(J,o,top,len)=>{const x=toe(J,o)[0]+5;return bar(x,top+len-4,x,100,4)+hl(x,top,x,top+len,4.6);};
const sled=bar(55,91,30,55,7)+box(50,91,28,6,3)+bar(40,100,140,100,4)+bar(48,100,48,109,4)+box(134,44,14,66,2);
const leg=K(89,105,-1);

Fig.set({
/* Pecho */
banca:{v:'s',st:bar(39,36,39,109,5)+bench(36,68),p:[{h:[84,67.4],t:180,a:E(57.5,52,58,37),f:K(104,105,-1)},{a:E(64,75,63,57)}],ld:J=>disc(J.H)},
bancaInc:{v:'s',st:bar(36,32,36,109,5)+bar(82,95,43,67,7)+box(80,91,24,6,3)+bar(60,82,60,109,4)+bar(92,96,92,109,4),p:[{h:[86,84],t:215,a:E(64.3,53,64.8,38),f:K(112,105,-1)},{a:E(72,77,71,60)}],ld:J=>disc(J.H)},
inclinado:{v:'s',th:1,st:bar(82,95,43,67,7)+box(80,91,24,6,3)+bar(60,82,60,109,4)+bar(92,96,92,109,4),p:[{h:[86,84],t:215,a:E(72,77,71,60),f:K(112,105,-1)},{a:E(64.3,53,64.8,38)}],ld:J=>bell(J.H)},
mancPlano:{v:'s',th:1,st:bench(36,68),p:[{h:[84,67.4],t:180,a:E(64,75,63,57),f:K(104,105,-1)},{a:E(57.5,52,58,37)}],ld:J=>bell(J.H)},
declinado:{v:'s',th:1,st:bar(40,36,40,109,5)+bar(114,65.3,49,86.4,7)+bar(106,69,106,109,4)+bar(62,83,62,109,4)+dot(128,73,4.6,EQ)+bar(114,66,128,73,3.5),p:[{h:[92,62],t:162,a:E(71,78,68.5,60),f:E(113,56,120,77),p:-14},{a:E(67,55,67.5,40)}],ld:J=>disc(J.H)},
pressPecho:{v:'s',st:box(39,14,6,97)+bar(42,16,80,16,5)+box(48,46,6,40,3)+seat(50,28,87),bk:J=>bar(80,16,J.H[0],J.H[1],4),p:[{h:[64,80.5],t:-94,a:E(57,63.5,71,58),f:K(90,105,-1)},{a:E(76.5,57,91.5,56)}],ld:J=>grip(J.H,90,6)},
cruces:{v:'f',st:tower(6)+tower(145)+pul(20,14)+pul(140,14),p:[{h:[80,62],a:K(119,31,1),f:leg},{a:K(83.5,64,-1)}],ld:J=>cable(20,14,J.B)+cable(140,14,J.H)+grip(J.B,60,3)+grip(J.H,120,3)},
'c_cruces-en-poleas-desde-abajo':{v:'f',th:1,st:tower(6)+tower(145)+pul(20,103)+pul(140,103),p:[{h:[80,62],a:K(112,55,1),f:leg},{a:K(84,42,-1)}],ld:J=>cable(20,103,J.B)+cable(140,103,J.H)+grip(J.B,60,3)+grip(J.H,120,3)},
aperturas:{v:'f',th:1,legsFar:1,headUp:1,st:box(65,82,30,6,3)+bar(80,87,80,109,5)+bar(68,109,92,109,4),p:[{h:[80,75],tl:6,sw:12,hw:8,hp:[80,66],a:E(98,55,86,42),f:E(99,73,100,105)},{a:E(106,73,121,65)}],ld:both(bell)},
/* Espalda */
remoPolea:{v:'s',th:1,st:bench(32,52,91)+bar(103,70,98,99,6)+tower(140),p:[{h:[54,84],t:-74,a:K(91,65,1),f:K(92,86,-1),p:-80},{t:-96,a:K(60,70.5,1)}],ld:J=>cable(140,72,J.H)+pul(139,72)+grip(J.H,90,5)},
remoBarra:{v:'s',th:1,p:[{h:[64,66],t:-38,n:-28,a:K(85.5,79.5,1),f:K(76,105,-1)},{a:K(75,65,1)}],ld:J=>disc(J.H)},
remoMancuerna:{v:'s',th:1,st:bench(38,94,87),p:[{h:[62,61.8],t:-6,n:-14,a:K(88,88.5,1),b:K(97,85,-1),f:K(58,105,-1),g:E(66,82,44,82.5),q:180},{a:K(76,70,1)}],ld:J=>dumb(J.H,0)},
remoUni:{v:'s',th:1,st:bench(32,52,91)+bar(103,70,98,99,6)+tower(140),p:[{h:[54,84],t:-80,a:K(88.5,63,1),b:K(74,74,1),f:K(92,86,-1),p:-80},{t:-98,a:K(58,70,1),b:K(72,74,1)}],ld:J=>cable(140,72,J.H)+pul(139,72)+grip(J.H,90,5)},
jalon:{v:'f',st:box(74,4,12,106)+box(62,94,36,6,3),bk:J=>cable(80,9,[80,J.H[1]])+pul(80,9),p:[{h:[80,84],a:K(111,34,1),f:E(99,87,99,105)},{a:K(110,54,1)}],ld:J=>{const y=J.H[1],a=J.B[0],b=J.H[0],P=[[a-11,y+7],[a-3,y],[b+3,y],[b+11,y+7]];return Fig.pl(P,7.6,'#fff')+Fig.pl(P,3);}},
jalonNeutro:{v:'s',st:tower(124)+bar(84,8,128,8,5)+seat(46,28,90)+dot(83,75,4.6,EQ)+bar(83,75,126,75,3.5),p:[{h:[60,83],t:-90,a:K(81.5,34.5,1),f:K(86,105,-1)},{t:-104,a:K(67,60,1)}],ld:J=>cable(84,13,J.H)+pul(84,12)+grip(J.H,0,5)},
jalonUni:{v:'s',st:tower(124)+bar(84,8,128,8,5)+seat(46,28,90)+dot(83,75,4.6,EQ)+bar(83,75,126,75,3.5),p:[{h:[60,83],t:-90,a:K(81.5,34.5,1),b:K(76,76,1),f:K(86,105,-1)},{t:-98,a:K(68,58,1),b:K(74,76,1)}],ld:J=>cable(84,13,J.H)+pul(84,12)+grip(J.H,90,4)},
dominadas:{v:'f',s:.8,oy:0,th:1,st:pull(46)+hl(34,20,126,20,3.6),p:[{h:[80,73.5],a:K(105,20,1),f:K(86,116,-1),p:72},{h:[80,57.5],a:K(105,20,1),f:K(86,100,-1)}]},
pullover:{v:'s',st:tower(138),p:[{h:[64,62.3],t:-76,a:G(-8,-12),f:K(68,105,-1)},{t:-80,a:G(86,80)}],ld:J=>cable(135,14,J.H)+pul(135,14)+knob(J.H)},
facePull:{v:'s',th:1,st:tower(138),p:[{h:[58,62],t:-92,a:E(72,33,87,31),f:K(59,105,-1)},{a:E(45,32,61,24.5)}],ld:J=>cable(135,30,[J.H[0]+9,J.H[1]+1])+pul(135,30)+hl(J.H[0]+9,J.H[1]+1,J.H[0],J.H[1],2.8)},
/* Hombro */
pressHombro:{v:'f',th:1,st:box(67,46,26,46,4)+seat(61,38,94),p:[{h:[80,84],a:K(105.5,44,1),f:E(99,87,99,105)},{a:K(97,27.5,1)}],ld:both(p=>dumb(p,0))},
pressMilitar:{v:'f',s:.88,th:1,p:[{h:[80,61.5],a:K(99,34,1),f:leg},{a:K(98,5.5,1)}],ld:J=>barF(80,J.H[1],56,10)},
pressHombroMaq:{v:'s',th:1,st:box(28,18,7,93)+box(44,46,6,42,3)+seat(46,30,87),bk:J=>bar(32,58,J.H[0],J.H[1],4)+dot(32,58,4.5,EQ),p:[{h:[60,80.5],t:-92,a:E(67,67.5,70.5,53),f:K(86,105,-1)},{a:E(69.5,41,71.5,26)}],ld:J=>grip(J.H,0,6)},
lateral:{v:'f',th:1,st:tower(6),p:[{h:[80,62],a:G(97,103),b:E(57,45,70,53),f:leg},{a:G(3,-3)}],ld:J=>cable(20,104,J.H)+pul(20,104)+grip(J.H,90,3.5)},
lateralManc:{v:'f',th:1,p:[{h:[80,62],a:G(84,88),f:leg},{a:G(4,-4)}],ld:both(bell)},
pajaros:{v:'f',th:1,headUp:1,p:[{h:[80,63],tl:7,hp:[80,60],a:G(95,92),f:K(90,105,-1)},{a:G(-3,-12)}],ld:both(bell)},
/* Bíceps */
curlZ:{v:'f',th:1,p:[{h:[80,61.5],a:E(97,48.5,93,62.5),f:leg},{a:E(97,48.5,93.5,36)}],ld:zbar},
curlScott:{v:'s',th:0,st:bar(63,68.5,94,81.5,7)+bar(92,84,92,109,5)+seat(38,28,95),p:[{h:[52,88.5],t:-68,a:G(22,26),f:K(76,105,-1)},{a:G(22,-84)}],ld:J=>disc(J.H,8)},
curlManc:{v:'s',th:0,p:[{h:[76,61.5],a:G(92,88),b:G(80,-56),f:K(77,105,-1)},{a:G(80,-56),b:G(92,88)}],bk:J=>dot(J.B[0],J.B[1],5.9,FAR),ld:J=>bell(J.H)},
curlMartillo:{v:'s',th:1,p:[{h:[74,61.5],a:G(91,88),f:K(75,105,-1)},{a:G(84,-54)}],ld:J=>dumb(J.H,shin(J.a)-90)},
curlPolea:{v:'s',th:1,st:tower(132),p:[{h:[66,61.5],a:G(91,84),f:K(67,105,-1)},{a:G(84,-54)}],ld:J=>cable(129,104,J.H)+pul(129,104)+knob(J.H)},
/* Tríceps */
triCuerda:{v:'s',st:tower(124)+bar(104,8,128,8,5),p:[{h:[76,62],t:-82,a:G(100,-26),f:K(79,105,-1)},{a:G(98,78)}],ld:J=>cable(104,13,J.H)+pul(104,12)+hl(J.H[0],J.H[1],J.H[0]-1,J.H[1]+6,2.6)},
frances:{v:'s',th:1,st:bench(36,68),p:[{h:[84,67.4],t:180,a:G(-94,-92),f:K(104,105,-1)},{a:G(-100,-192)}],ld:J=>disc(J.H,8)},
triManc:{v:'s',s:.88,p:[{h:[76,61.5],n:-57,a:G(-99,122),f:K(77,105,-1)},{a:G(-95,-92)}],ld:J=>dumb(J.H,90)},
/* Cuádriceps */
sentadilla:{v:'s',th:1,st:rack,p:[{h:[73,61.4],t:-87,a:G(118,-72),f:K(74,105,-1)},{h:[64,86],t:-60,n:-72,a:G(145,-45)}],ld:J=>disc(at(J.s,J.t-42,5.8),10)},
sentFrontal:{v:'f',th:1,st:bar(36,10,36,109,4)+bar(124,10,124,109,4),p:[{h:[80,61.5],a:E(95,46,96,33),f:E(90,83,93,105)},{h:[80,88],a:E(95,72.5,96,59.5),f:E(105,85,93,105)}],ld:J=>barF(80,J.H[1]-.5,58,10)},
prensa:{v:'s',th:1,st:sled,p:[{h:[60,82],t:-125,n:-112,a:K(58,87,1),f:K(102,76,-1),p:-90},{f:K(81,76,-1)}],ld:(J,o)=>press(J,o,58,32)},
extCuad:{v:'s',th:1,st:bar(47,85,43,48,7)+box(46,83,36,6,3)+bar(62,88,62,109,5)+bar(50,109,76,109,4),bk:J=>bar(J.f[1][0],J.f[1][1],J.A[0],J.A[1],4),p:[{h:[58,76],t:-97,a:K(61,78,1),f:G(0,100)},{f:G(0,-6)}],ld:J=>{const q=at(J.A,shin(J.f)-90,7);return dot(q[0],q[1],6.2,'#fff')+dot(q[0],q[1],4.6);}},
bulgara:{v:'s',th:1,st:bench(14,36,88),p:[{h:[74,62.5],t:-86,a:G(92,90),f:K(84,105,-1),g:K(42,83.5,-1),q:180},{h:[66,80],t:-78}],ld:J=>dumb(J.H,0)},
zancadas:{v:'s',th:1,p:[{h:[66,61.6],t:-88,a:G(91,90),f:K(67,105,-1),g:K(66.5,105,-1),q:0},{h:[76,81],f:K(98,105,-1),g:K(53,101,-1),q:56}],ld:J=>dumb(J.H,0)},
gobletSent:{v:'f',th:1,p:[{h:[80,61.5],a:E(97,48,85,44),f:E(90,83,93,105)},{h:[80,88],a:E(97,74.5,85,70.5),f:E(105,85,93,105)}],ld:J=>dumb([80,J.H[1]+1],90)},
/* Femoral y glúteo */
pdr:{v:'s',p:[{h:[57,66],t:-20,n:-12,a:K(81,86,1),f:K(73,105,-1)},{h:[72,61.5],t:-90,n:-90,a:K(77,64,1)}],ld:J=>disc(J.H)},
pdrManc:{v:'s',th:1,p:[{h:[72,61.5],t:-90,n:-90,a:K(77,64,1),f:K(73,105,-1)},{h:[57,66],t:-20,n:-12,a:K(81,86,1)}],ld:J=>bell(J.H)},
curlFem:{v:'s',th:1,st:box(50,81.5,76,6,3)+bar(64,87,64,109,5)+bar(112,87,112,109,5),bk:J=>bar(J.f[1][0],J.f[1][1],J.A[0],J.A[1],4),p:[{h:[82,75],t:0,n:-12,a:K(114,98,-1),f:G(180,180)},{f:G(180,284)}],ld:J=>{const q=at(J.A,shin(J.f)+90,7);return dot(q[0],q[1],6.2,'#fff')+dot(q[0],q[1],4.6);}},
hipThrust:{v:'s',th:1,st:bench(18,42,84),p:[{h:[74,93.5],t:218,n:205,a:K(77,84,1),f:K(102,105,-1)},{h:[80,77],t:180,n:194,a:K(77,68,1)}],ld:J=>disc(at(J.h,J.t+90,9.8))},
prensaAlta:{v:'s',th:1,st:sled,p:[{h:[60,82],t:-125,n:-112,a:K(58,87,1),f:K(98,64,-1),p:-90},{f:K(80,62,-1)}],ld:(J,o)=>press(J,o,46,44)},
patada:{v:'s',th:1,st:tower(134)+bar(112,26,112,60,4)+bar(112,30,136,30,4),p:[{h:[70,62.4],t:-66,a:K(110,46,1),f:G(62,94),g:K(74,105,-1)},{t:-56,n:-66,a:K(110,50,1),f:G(150,160)}],ld:J=>cable(131,104,J.A)+pul(131,104)},
/* Gemelo */
gemelo:{v:'s',th:1,st:seat(42,28,86)+box(81,105,16,6,1),bk:J=>bar(126,98,J.f[1][0]+5,J.f[1][1]-8,4)+bar(126,98,126,109,5),p:[{h:[56,79],a:K(78,66,1),f:K(77.5,101,-1),p:-10},{a:K(77,59.5,1),f:K(79,94.5,-1),p:32}],ld:J=>{const k=J.f[1],m=[k[0]+(126-k[0])*.58,k[1]-8+(98-k[1]+8)*.58];return hl(k[0]-7,k[1]-8.6,k[0]+7,k[1]-8.6,5)+disc(m,9);}},
gemeloPrensa:{v:'s',th:1,st:sled,p:[{h:[60,82],t:-125,n:-112,a:K(58,87,1),f:K(100,75,-1),p:-108},{p:-58}],ld:(J,o)=>press(J,o,50,26)},
/* Core */
crunch:{v:'s',th:1,st:tower(130)+bar(112,8,134,8,5),p:[{h:[56,85],t:-62,n:-48,c:1.5,a:K(85,57,1),f:E(70,104,47,105),p:180},{h:[54,86],t:-4,n:46,c:9,a:K(99,95,1)}],ld:J=>cable(112,13,J.H)+pul(112,12)},
plancha:{v:'s',th:1,p:[{h:[84,92],t:-1,n:-8,a:E(110,107,125,107.5),f:G(150,178),p:178},{h:[83.2,94.5],t:-6.4,n:-10,f:G(173.6,173.6),p:84}]},
elevPiernas:{v:'s',s:.8,oy:0,th:1,st:box(36,12,7,127,2)+bar(39,18,69,18,4.5),bk:J=>dot(69,18,3.6),p:[{h:[73,74],n:-58,a:K(69.5,18,-1),f:G(91,94)},{f:G(-4,2)}]},
lenador:{v:'f',th:0,st:tower(140),p:[{h:[81,62],t:-84,n:-76,sw:8,a:K(103,22,1),b:K(101.5,24,1),f:K(94,104.5,-1),g:K(66,104.5,1)},{h:[77,63],t:-98,n:-104,a:K(64,57,1),b:K(62.5,58.5,1)}],ld:J=>cable(137,14,J.H)+pul(137,14)+grip(J.H,40,4)},
/* Movilidad */
gatoCamello:{v:'s',th:1,p:[{h:[58,83.5],t:-8,n:-46,c:-4,a:K(85.5,108.5,1),f:E(58,105,36,106),p:180},{n:58,c:8.5}]},
movCadera:{v:'f',p:[{h:[80,97],a:K(103,93,-1),b:K(57,93,1),f:E(105,102,83,107),g:E(55,102,45,95),p:168,q:200},{f:E(105,102,115,95),g:E(55,102,77,107),p:-20,q:12}]},
psoas:{v:'s',th:1,p:[{h:[70,83],a:K(84,78,1),f:K(94,105,-1),g:E(62,104,40,105),q:180},{h:[78,87],t:-95,a:K(90,81,1)}]},
piriforme:{v:'s',th:1,p:[{h:[80,102],t:180,n:184,a:K(74,92,-1),f:E(77,80.5,95,79),p:-70,g:E(95,84,102,105),q:0},{a:K(78.5,87,-1),f:E(66,85,83,75),p:-84,g:E(83,80,103,90),q:-50}]},
nino:{v:'s',th:1,p:[{h:[66,83.5],t:-8,n:-4,a:K(94,108.5,1),f:E(66,105,44,106),p:180},{h:[54,92],t:14,n:24,c:4.5,a:K(109,107.5,-1),f:E(72,104,48,106)}]},
aperturaTor:{v:'s',th:1,p:[{h:[58,83.5],t:-8,n:10,a:E(89,95,98,83),b:K(85.5,108.5,1),f:E(58,105,36,106),p:180},{n:-30,a:E(87,64,98,72)}]},
openBook:{v:'s',th:1,hc:'#ececec',nofloor:1,st:'<rect x="12" y="18" width="136" height="92" rx="5" fill="#ececec"/>',p:[{h:[88,68],t:180,a:E(60,52.5,60,37.5),b:G(-88,-88),f:G(-80,-4),p:-94},{a:E(62,83.5,62,98.5)}]},
zancadaGiro:{v:'s',th:1,p:[{h:[72,84],t:-22,n:-14,a:E(98,89,99,104),b:K(101,104,1),f:K(106,105,-1),g:K(31,99,-1),q:72},{n:-50,a:E(97.5,58.5,98,43.5)}]},
tobillo:{v:'s',th:1,st:box(112.6,8,9,103,0),p:[{h:[78,85],t:-88,a:K(108,62,1),f:K(98,105,-1),g:E(66,104,44,105),q:180},{h:[86,88],a:K(108.5,64,1),g:E(67,104,45,105)}]},
sentProfunda:{v:'f',th:1,p:[{h:[80,61.5],a:E(98,48,83,44),f:E(90,83,95,105)},{h:[80,91],a:E(97,78,83,72),f:E(106,84,95,105)}]},
cossack:{v:'f',th:1,p:[{h:[80,67],a:E(98,53,83,50),b:E(62,53,77,50),f:K(107,105,-1),g:E(60,84,53,105),p:32,q:148},{h:[62,88],a:E(81,74,67,71),b:E(45,75,61,71),f:K(107,105,-1),g:E(36,86,53,105),p:-62,q:148}]},
wallSlides:{v:'f',th:1,hc:'#ececec',st:'<rect x="22" y="5" width="116" height="105.8" fill="#ececec"/>',p:[{h:[80,62],a:E(106,40,105,25),f:K(87,105,-1)},{a:E(101.5,23.5,104,8.8)}]},
colgarse:{v:'f',s:.8,oy:0,th:1,st:pull(46)+hl(34,20,126,20,3.6),p:[{h:[80,74.5],a:K(97,20,1),f:K(86,117,-1),p:72},{h:[80,77.2],f:K(86,120,-1)}]},
isquios:{v:'s',th:1,st:bench(92,44,87),p:[{h:[62,62],a:G(92,88),f:K(101,82,-1),g:K(62,105,-1),p:-84,q:0},{h:[60.5,63],t:-48,n:-42,a:K(94,66,1)}]},
pectoralRack:{v:'s',th:1,st:box(58,6,7,105),p:[{h:[69,61.6],a:E(63,37,62,22),f:K(72,105,-1),g:K(66,105,-1),q:0},{h:[78,64],t:-88,f:K(90,105,-1)}]},
dorsalRack:{v:'s',th:1,st:box(106,6,7,105),p:[{h:[76,62],t:-84,a:K(106,48,1),f:K(72,105,-1)},{h:[54,74],t:-12,n:6,a:K(106,54,1)}]},
gemeloPared:{v:'s',th:1,st:box(110,8,9,103,0),p:[{h:[66,66],t:-66,a:K(106,44,1),f:K(46,105,-1),g:K(82,105,-1),q:0},{h:[69,68.5],t:-62,a:K(106.5,46,1)}]},
cuadricepsEstir:{v:'s',th:1,st:box(107,6,7,105),p:[{h:[78,61.6],a:K(80,64.4,1),b:K(105,46,1),f:K(79,105,-1),g:K(77,105,-1),p:0,q:0},{a:K(68,62,1),f:K(67,63.5,-1),p:158}]},
/* Cardio (ciclo continuo) */
cinta:{v:'s',cyc:1,nofloor:0,st:box(28,104.5,96,6,3)+bar(120,106,126,58,5)+bar(116,59,132,53,6)+bar(98,68,125,64,3.6),fn:t=>{const f=t*2*Math.PI,L=a=>[70+13.5*Math.cos(a),98.2+Math.min(0,Math.sin(a))*9],q=a=>Math.max(0,-Math.cos(a))*26-Math.max(0,Math.cos(a))*12,n=L(f),m=L(f+Math.PI),c=Math.cos(f);
  return {h:[70,56.6],t:-86,a:G(90+24*c,60+24*c),b:G(90-24*c,60-24*c),f:K(n[0],n[1],-1),g:K(m[0],m[1],-1),p:q(f),q:q(f+Math.PI)};}},
bici:{v:'s',cyc:1,st:bar(44,109,122,109,5)+bar(64,70,80,92,5)+box(53,65,22,5,2.5)+bar(80,92,104,92,4)+ring(106,92,12,4,EQ)+bar(106,92,110,54,5)+bar(102,52,114,49,4.4)+bar(80,92,70,109,5),
  bk:(J,o,t)=>{const a=t*360+40;const u=at([80,92],a,9),v=at([80,92],a+180,9);return ln(80,92,v[0],v[1],3,FAR)+ln(v[0]-4,v[1],v[0]+4,v[1],3,FAR)+ln(80,92,u[0],u[1],3)+ln(u[0]-4,u[1],u[0]+4,u[1],3)+dot(80,92,3.6);},
  fn:t=>{const a=t*360+40,u=at([80,92],a,9),v=at([80,92],a+180,9);return {h:[64,58],t:-56,n:-66,a:K(104,50,1),f:K(u[0]-4,u[1]-7,-1),g:K(v[0]-4,v[1]-7,-1),p:8,q:8};}}
});
}
/* encuadre */ Fig.crop({"banca":[13,20,125,94],"bancaInc":[17,21,123,93],"inclinado":[25,28,115,86],"mancPlano":[17,27,116,87],"declinado":[25,23,121,91],"pressPecho":[1,9,139,104],"cruces":[1,-5,158,118],"c_cruces-en-poleas-desde-abajo":[1,-5,158,118],"aperturas":[25,32,109,82],"remoPolea":[16,2,149,112],"remoBarra":[27,30,111,83],"remoMancuerna":[27,31,110,83],"remoUni":[16,2,149,112],"jalon":[4,0,152,114],"jalonNeutro":[13,1,150,112],"jalonUni":[14,1,150,112],"dominadas":[6,2,149,112],"pullover":[28,2,149,112],"facePull":[19,2,149,112],"pressHombro":[16,17,129,96],"pressMilitar":[6,3,148,111],"pressHombroMaq":[-4,14,133,100],"lateral":[-9,2,149,112],"lateralManc":[10,8,141,106],"pajaros":[28,35,104,78],"curlZ":[9,7,141,106],"curlScott":[18,36,104,78],"curlManc":[13,7,141,106],"curlMartillo":[11,7,141,106],"curlPolea":[25,2,149,112],"triCuerda":[27,1,150,112],"frances":[13,23,121,91],"triManc":[5,5,145,109],"sentadilla":[5,2,149,112],"sentFrontal":[7,4,147,110],"prensa":[22,15,132,99],"extCuad":[13,22,122,91],"bulgara":[-15,8,140,105],"zancadas":[8,8,141,106],"gobletSent":[9,7,141,106],"pdr":[7,7,141,106],"pdrManc":[7,7,141,106],"curlFem":[26,31,110,82],"hipThrust":[13,34,106,80],"prensaAlta":[22,15,132,99],"patada":[9,2,149,112],"gemelo":[26,25,118,89],"gemeloPrensa":[22,15,132,99],"crunch":[12,1,150,112],"plancha":[25,28,114,85],"elevPiernas":[7,5,145,108],"lenador":[24,2,149,112],"gatoCamello":[14,36,104,78],"movCadera":[28,36,104,78],"psoas":[11,29,113,85],"piriforme":[20,36,104,78],"nino":[22,36,104,78],"aperturaTor":[14,36,104,78],"openBook":[6,8,148,111],"zancadaGiro":[20,36,104,78],"tobillo":[3,4,147,110],"sentProfunda":[9,7,141,106],"cossack":[7,13,134,101],"wallSlides":[4,-1,153,115],"colgarse":[7,5,145,109],"isquios":[25,8,141,106],"pectoralRack":[5,2,149,112],"dorsalRack":[6,2,149,112],"gemeloPared":[7,4,147,110],"cuadricepsEstir":[10,2,149,112],"cinta":[8,3,148,111],"bici":[14,10,138,104]});
