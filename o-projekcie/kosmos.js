// Mapa świateł: każde wydarzenie z bazy jako punkt w przestrzeni i w czasie. WebGL bez bibliotek, podpisy i nici na drugim płótnie.
(function(){
'use strict';
const spokoj=matchMedia('(prefers-reduced-motion: reduce)').matches;
const S=document.getElementById('kosmos'),C=document.getElementById('gl'),N=document.getElementById('nici'),n2=N.getContext('2d');
const $=i=>document.getElementById(i),ogr=(v,a,b)=>Math.min(b,Math.max(a,v)),gl_=(a,b,t)=>{t=ogr((t-a)/(b-a),0,1);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');
const MIES=['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
const SZ=2.115,GL=2.0,WYS=1.72,OD=900,DO=2027;                         // wymiary sześcianu: szerokość i głębokość mapy, wysokość osi czasu
const wysR=r=>Math.pow(ogr((r-OD)/(DO-OD),0,1),2.3);                   // ostatnie dwieście lat zajmuje górną połowę
let gl,prog,ile=0,ileF=0,U={},bufor,buforF,L={},X,Y,R,K,zdania=[],watki=null,lataN=null,skum=null,gotowe=false;

const VS=`attribute vec4 aP;uniform mat4 uM;uniform float uRok,uPodn,uTau,uPx,uMoc,uWojna,uNici,uTryb,uBl;varying vec4 vC;
float h(float r){return pow(clamp((r-900.)/1127.,0.,1.),2.3);}
void main(){float r=aP.z,k=floor(aP.w/8.),a=aP.w-8.*k,w=uRok-r;
 vec3 p=vec3((aP.x-.5)*2.115,uTryb>.5?0.:uPodn*h(r)*1.72,(.5-aP.y)*2.);
 gl_Position=uM*vec4(p,1.);
 float j=step(0.,w),b=uBl*j*exp(-max(w,0.)/uTau),woj=step(.5,k)*step(k,1.5);
 vec3 c=mix(vec3(.86,.70,.42),vec3(1.,.36,.20),woj);c=mix(c,vec3(.72,.82,1.),step(1.5,k)*step(k,2.5)*.55);
 float okres=max(max(step(1648.,r)*step(r,1661.),step(1792.,r)*step(r,1795.)),max(step(1914.,r)*step(r,1920.99),step(1939.,r)*step(r,1945.99)));
 float s=(.55+.16*a)*(1.+1.6*b);
 float m=j*(.20+.05*a+1.1*b);
 m*=mix(1.,mix(.10,2.6,okres*woj),uWojna);s*=mix(1.,mix(.8,1.35,okres*woj),uWojna);
 m*=mix(1.,.16,uNici);
 if(uTryb>.5){c=mix(vec3(1.,.42,.20),vec3(1.,.93,.80),b);s=1.5+4.*b;m=j*(.10+1.25*b);}
 else c=mix(c,vec3(1.,.95,.86),clamp(b*1.1,0.,1.));
 vC=vec4(c*m*uMoc,1.);gl_PointSize=clamp(uPx*s/gl_Position.w,1.,26.);}`;
const FS=`precision mediump float;varying vec4 vC;void main(){vec2 d=gl_PointCoord-.5;float q=dot(d,d)*4.;if(q>1.)discard;float a=(1.-q);a*=a;gl_FragColor=vec4(vC.rgb*a,0.);}`;

// ---------------------------------------------------------------- macierze
function mnoz(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function perspektywa(f,as,n,d){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/as;o[5]=t;o[10]=(d+n)/(n-d);o[11]=-1;o[14]=2*d*n/(n-d);return o}
function patrz(e,c,u){let z=[e[0]-c[0],e[1]-c[1],e[2]-c[2]],l=Math.hypot(...z);z=z.map(v=>v/l);let x=[u[1]*z[2]-u[2]*z[1],u[2]*z[0]-u[0]*z[2],u[0]*z[1]-u[1]*z[0]];l=Math.hypot(...x)||1;x=x.map(v=>v/l);
 const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
 return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1])}
let M=null,W=1,H=1,dpr=1;
function ekran(x,y,z){const m=M,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5*W+.5*W,-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5*H+.5*H,w]}
const punkt=(x,y,r,podn)=>ekran((x-.5)*SZ,podn*wysR(r)*WYS,(.5-y)*GL);

// ---------------------------------------------------------------- scenariusz przewijania: [postęp, podniesienie, pochylenie, obrót, odległość, wojna, nici, front]
const KL=[[0,0,84,0,1,0,0,0],[.13,0,82,0,1,0,0,0],[.27,1,17,-34,1.34,0,0,0],[.36,1,13,-12,1.28,0,0,0],[.42,1,11,8,1.34,1,0,0],[.51,1,11,22,1.34,1,0,0],[.56,1,15,38,1.30,0,1,0],[.76,1,19,74,1.30,0,1,0],[.84,0,78,0,1,0,0,1],[1,0,78,0,1,0,0,1]];
function stan(p){let i=0;while(i<KL.length-2&&p>KL[i+1][0])i++;const a=KL[i],b=KL[i+1],t=gl_(a[0],b[0],p);return a.map((v,k)=>mix(v,b[k],t))}
let postep=0,krok=-1;
const KROKI=[...S.querySelectorAll('.krok')].map(e=>({e,a:+e.dataset.a,b:+e.dataset.b}));
// wolne miejsce na mapę w każdym kroku, w pikselach strony: na telefonie między opisem a tym, co stoi na dole, na komputerze na prawo od opisu
let PASY=[],pas=null;
function wolneMiejsce(){const sc=C.parentElement,dol=Math.min(sc.offsetHeight,innerHeight),pod=(k,q)=>k.offsetTop+(q?q.offsetTop+q.offsetHeight:k.offsetHeight);
 const k1=$('k1'),h=k1.querySelector('h1');S.style.setProperty('--pod',(k1.offsetTop+h.offsetHeight+10)+'px');
 if(innerWidth>=860){PASY=KROKI.map(k=>({a:k.a,b:k.b,g:30,d:dol-30,l:k.e.offsetLeft+k.e.offsetWidth+40,p:sc.offsetWidth-20}));return}
 const nad={k1:$('licznik').offsetTop,k4:$('k4').offsetTop+$('chipy').offsetTop,k5:$('k5').offsetTop+$('dzien').offsetTop};
 PASY=KROKI.map(k=>{const p=k.e.querySelector('p'),g=k.e.id==='k1'&&!koniecBiegu&&!spokoj?Math.max(pod(k.e),k1.offsetTop+h.offsetHeight+10+104):pod(k.e,p);return{a:k.a,b:k.b,g:g+12,d:(nad[k.e.id]||dol-16)-12,l:12,p:sc.offsetWidth-12}})}
function pasTeraz(){let q=PASY[0];for(let i=0;i<PASY.length;i++){const k=PASY[i],n=PASY[i+1];if(postep<=k.b||!n)return k;if(postep<n.a){const t=gl_(k.b,n.a,postep);return{g:mix(k.g,n.g,t),d:mix(k.d,n.d,t),l:mix(k.l,n.l,t),p:mix(k.p,n.p,t)}}q=n}return q}
function zmierz(){const r=S.getBoundingClientRect(),d=S.offsetHeight-innerHeight;postep=d>0?ogr(-r.top/d,0,1):0;
 for(const k of KROKI){const w=(k.a>0?gl_(k.a-.02,k.a+.015,postep):1)*(1-gl_(k.b-.015,k.b+.02,postep));k.e.style.opacity=w.toFixed(3);k.e.style.transform=`translateY(${((1-w)*(postep<k.a?26:-26)).toFixed(1)}px)`;k.e.style.visibility=w<.01?'hidden':'visible';k.e.style.pointerEvents=w>.6?'auto':'none'}}
addEventListener('scroll',zmierz,{passive:true});

// ---------------------------------------------------------------- czas otwarcia: rok biegnie szybciej tam, gdzie mniej wiadomo, i przystaje przy zdaniach
let rok=950,start=null,koniecBiegu=false,poBiegu=0,bieg=[],zdanie=null;
const BIEG=12;                                                           // tyle sekund biegną same lata, bez postojów przy zdaniach
const naCzytanie=z=>1.4+z[2].length/13;                                 // tyle sekund zdanie stoi na ekranie: trzynaście liter na sekundę i chwila na znalezienie punktu
function ulozBieg(){                                                     // chwila → rok: tam, gdzie wydarzeń jest dużo, lata płyną wolniej; przy zdaniu licznik staje na jego roku
 const T=[];let s=0;for(let r=950;r<=2026;r++)T.push([r,.28/1077+.72*Math.pow(lataN[r]||0,.55)]);
 const suma=T.reduce((q,t)=>q+t[1],0);bieg=[[0,950]];
 for(const[r,w]of T){const d=w/suma*BIEG;for(const z of zdania)if(z[0]===r){z.od=s+d/2;z.do=z.od+naCzytanie(z);bieg.push([z.od,r+.5],[z.do,r+.5]);s=z.do-d/2}s+=d;bieg.push([s,r+1])}}
function rokO(t){let a=0,b=bieg.length-1;if(t>=bieg[b][0])return 2027;while(b-a>1){const m=(a+b)>>1;if(bieg[m][0]<=t)a=m;else b=m}const p=bieg[a],q=bieg[b];return mix(p[1],q[1],ogr((t-p[0])/Math.max(1e-6,q[0]-p[0]),0,1))}

// ---------------------------------------------------------------- nici
let nic=0,nicOd=0,wybrana=false,frontOd=0;
function wybierzNic(i,reka){nic=i;nicOd=performance.now();if(reka)wybrana=true;for(const b of $('chipy').children)b.setAttribute('aria-pressed',+b.dataset.i===i)}
function rysujNic(t,moc,podn){const w=watki.nici[nic];if(!w)return;const E=w.e,cz=(performance.now()-nicOd)/1000,d=ogr(3.5+E.length*.16,6,13),u=spokoj?1:ogr(cz/d,0,1),g=u*(E.length-1),i=Math.floor(g),f=g-i;
 const P=E.map(e=>punkt(e[0],e[1],e[2],podn));
 n2.globalCompositeOperation='lighter';n2.lineJoin=n2.lineCap='round';
 for(const[sz,al]of[[7*dpr,.10],[2.6*dpr,.35],[1.1*dpr,.95]]){n2.beginPath();n2.moveTo(P[0][0],P[0][1]);
  for(let k=1;k<=i+1&&k<P.length;k++){const a=P[k-1],b=P[k],q=k===i+1?f:1;if(q<=0)break;n2.lineTo(mix(a[0],b[0],q),mix(a[1],b[1],q))}
  n2.strokeStyle=`rgba(240,196,110,${(al*moc).toFixed(3)})`;n2.lineWidth=sz;n2.stroke()}
 for(let k=0;k<=i&&k<P.length;k++){const wi=ogr((g-k)/3,0,1),r=(2.1+3.2*(1-wi))*dpr;n2.fillStyle=`rgba(255,236,196,${(moc*(.55+.45*(1-wi))).toFixed(3)})`;n2.beginPath();n2.arc(P[k][0],P[k][1],r,0,7);n2.fill()}
 n2.globalCompositeOperation='source-over';
 let z=null;for(let k=Math.min(i,E.length-1);k>=0;k--)if(E[k][3]){z=E[k];break}
 const k=$('nicTekst');if(z&&moc>.5){const txt=`<b>${Math.floor(z[2])}</b><span>${z[3]}</span><small>${z[4]}</small>`;if(k.dataset.z!==z[2]+z[3]){k.dataset.z=z[2]+z[3];k.innerHTML=txt}const q=P[E.indexOf(z)];
  n2.strokeStyle=`rgba(255,236,196,${(.8*moc).toFixed(2)})`;n2.lineWidth=1.2*dpr;n2.beginPath();n2.arc(q[0],q[1],9*dpr,0,7);n2.stroke()}
 $('nicIle').textContent=w.opis;
 if(u>=1&&!wybrana&&cz>d+2.2)wybierzNic((nic+1)%watki.nici.length)}

// front: dni bez natarcia mijają szybciej
let dniF=null;
function dzienO(u){const f=watki.front;if(!dniF){const n=f.do+7-f.od,c=new Array(n).fill(0);for(const e of f.e)c[e[2]-f.od]++;const w=c.map(v=>.3/n+.7*Math.pow(v,.6)/26),s=w.reduce((a,v)=>a+v,0);let q=0;dniF=[0];for(const v of w){q+=v/s;dniF.push(q)}}
 let a=0,b=dniF.length-1;while(b-a>1){const m=(a+b)>>1;if(dniF[m]<=u)a=m;else b=m}return f.od+a+ogr((u-dniF[a])/Math.max(1e-9,dniF[b]-dniF[a]),0,1)}
// ---------------------------------------------------------------- obraz
function napis(t,x,y,roz,al,kol,wyr){n2.font=`600 ${roz*dpr}px "Barlow Condensed",sans-serif`;n2.textAlign=wyr||'left';n2.textBaseline='middle';n2.fillStyle=kol.replace('A',al.toFixed(3));n2.shadowColor='rgba(6,9,13,.9)';n2.shadowBlur=8*dpr;n2.fillText(t,x,y);n2.shadowBlur=0}
const WOJNY=[[1648,1660,'1648–1660'],[1792,1794,'1792–1794'],[1914,1920,'1914–1920'],[1939,1945,'1939–1945']];
let ilW=null,obrotReki=0,ped=0,chwyt=null,widac=true,ost=0;
function os(podn,al){const r=[1000,1410,1655,1795,1863,1918,1945,2000];n2.lineWidth=dpr;const lewo=ekran(-SZ/2,0,GL/2)[0]<ekran(SZ/2,0,GL/2)[0]?-1:1;
 const a=ekran(lewo*SZ/2,0,GL/2),b=ekran(lewo*SZ/2,podn*WYS,GL/2);n2.strokeStyle=`rgba(214,181,121,${(.5*al).toFixed(3)})`;n2.beginPath();n2.moveTo(a[0],a[1]);n2.lineTo(b[0],b[1]);n2.stroke();
 let py=1e9;for(const q of r){const e=ekran(lewo*SZ/2,podn*wysR(q)*WYS,GL/2);if(Math.abs(e[1]-py)<15*dpr)continue;py=e[1];n2.beginPath();n2.moveTo(e[0]-4*dpr,e[1]);n2.lineTo(e[0]+4*dpr,e[1]);n2.stroke();const pr=e[0]<46*dpr;napis(String(q),e[0]+(pr?9:-9)*dpr,e[1],14,al*.95,'rgba(227,200,142,A)',pr?'left':'right')}}
function zarys(y,al){const Z=watki.zarys;if(!Z||al<.02)return;n2.strokeStyle=`rgba(226,196,138,${al.toFixed(3)})`;n2.lineWidth=1.3*dpr;n2.lineJoin='round';n2.beginPath();Z.forEach((q,i)=>{const e=ekran((q[0]-.5)*SZ,y,(.5-q[1])*GL);i?n2.lineTo(e[0],e[1]):n2.moveTo(e[0],e[1])});n2.closePath();n2.stroke()}
function ramka(y,al){const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(k=>ekran(k[0]*SZ/2,y,k[1]*GL/2));n2.strokeStyle=`rgba(214,181,121,${al.toFixed(3)})`;n2.lineWidth=dpr;n2.beginPath();q.forEach((p,i)=>i?n2.lineTo(p[0],p[1]):n2.moveTo(p[0],p[1]));n2.closePath();n2.stroke()}
function klatka(t){
 requestAnimationFrame(klatka);if(!gotowe||!widac)return;const dt=Math.min(.05,(t-ost)/1000);ost=t;
 if(start===null)start=t;let cz=(t-start)/1000;
 if(spokoj||koniecBiegu){rok=2027}else{rok=rokO(cz);if(postep>.10){rok=Math.min(2027,rok+Math.max(0,(2027-rok))*.0);start-=dt*1000*9}if(rok>=2026.9)koniecBiegu=true}
 const[,podn,poch,obr,odl,woj,nici,front]=stan(postep);
 if(!chwyt){obrotReki+=ped*dt;ped*=Math.pow(.05,dt);obrotReki*=Math.pow(podn<.5?.02:.75,dt)}
 const f=.62,as=W/H,poziom=1.20/(Math.tan(f/2)*as),pion=1.10/Math.tan(f/2),pionB=(as<1?1.16:1.34)/Math.tan(f/2);
 const d=mix(Math.max(poziom,pion),Math.max(poziom*1.03,pionB),podn)*odl/(podn>.01?mix(1,1.12,podn):1);
 const y=(obr+obrotReki)*Math.PI/180+(podn>.2&&!spokoj?.10*Math.sin(t/5200)*podn:0),p=poch*Math.PI/180,sr=[0,podn*WYS*.47,0];
 const oko=[sr[0]+d*Math.cos(p)*Math.sin(y),sr[1]+d*Math.sin(p),sr[2]+d*Math.cos(p)*Math.cos(y)];
 const gora=Math.abs(p-Math.PI/2)<.02?[0,0,-1]:[0,1,0];
 const pe=perspektywa(f,as,.05,60),tel=as<1;
 M=mnoz(pe,patrz(oko,sr,gora));let skala=1;
 if(PASY.length){                                                        // mapa dokładnie w wolnym miejscu: opis i liczby nigdy na niej nie leżą
  const c=pasTeraz(),k=pas?1-Math.exp(-dt*7):1;pas=pas?{g:mix(pas.g,c.g,k),d:mix(pas.d,c.d,k),l:mix(pas.l,c.l,k),p:mix(pas.p,c.p,k)}:{g:c.g,d:c.d,l:c.l,p:c.p};
  const B=[1e9,-1e9,1e9,-1e9],dod=(x,y,z,w)=>{const e=ekran(x,y,z);B[0]=Math.min(B[0],e[0]);B[1]=Math.max(B[1],e[0]);B[2]=Math.min(B[2],e[1]);B[3]=Math.max(B[3],e[1])};
  const Z=[],ob=Math.hypot(SZ,GL)/2;for(const q of watki.zarys)dod((q[0]-.5)*SZ,0,(.5-q[1])*GL);const A=B.slice();
  if(podn>.01){for(let i=0;i<20;i++){const g=i*Math.PI/10;dod(ob*Math.cos(g),0,ob*Math.sin(g));dod(ob*Math.cos(g),podn*WYS,ob*Math.sin(g))}for(let i=0;i<4;i++)B[i]=mix(A[i],B[i],gl_(0,.5,podn))}
  const sw=Math.max(200,pas.p-pas.l)*dpr,sh=Math.max(120,pas.d-pas.g)*dpr;skala=Math.min(sw/(B[1]-B[0]),sh/(B[3]-B[2]));
  const nx=x=>x/W*2-1,ny=v=>1-v/H*2,tx=nx((pas.l+pas.p)/2*dpr)-skala*nx((B[0]+B[1])/2),ty=ny((pas.g+pas.d)/2*dpr)-skala*ny((B[2]+B[3])/2);
  for(let i=0;i<4;i++){M[4*i]=skala*M[4*i]+tx*M[4*i+3];M[4*i+1]=skala*M[4*i+1]+ty*M[4*i+3]}}
 gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(prog);gl.uniformMatrix4fv(U.uM,false,M);
 const tempo=koniecBiegu?0:1,px=Math.min(W,H)*(tel?.0235:.0165)*Math.max(.72,Math.min(1.25,skala));if(koniecBiegu&&!poBiegu){poBiegu=t;S.classList.remove('bieg');wolneMiejsce()}
 gl.uniform1f(U.uBl,poBiegu?mix(1,.30,gl_(0,2600,t-poBiegu)):1);
 gl.uniform1f(U.uRok,rok);gl.uniform1f(U.uPodn,podn);gl.uniform1f(U.uTau,mix(7,9,tempo));gl.uniform1f(U.uPx,px);gl.uniform1f(U.uMoc,mix(mix(1.35,.72,podn),.20,front));gl.uniform1f(U.uWojna,woj);gl.uniform1f(U.uNici,nici);gl.uniform1f(U.uTryb,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,bufor);gl.vertexAttribPointer(U.aP,4,gl.FLOAT,false,0,0);gl.drawArrays(gl.POINTS,0,ile);
 if(front>.02&&ileF){if(!frontOd)frontOd=t;const cyk=17000,u=spokoj?1:ogr(((t-frontOd)%(cyk+3200))/cyk,0,1),dz=dzienO(u);
  gl.uniform1f(U.uRok,dz);gl.uniform1f(U.uBl,1);gl.uniform1f(U.uTau,7.5);gl.uniform1f(U.uMoc,front);gl.uniform1f(U.uTryb,1);gl.bindBuffer(gl.ARRAY_BUFFER,buforF);gl.vertexAttribPointer(U.aP,4,gl.FLOAT,false,0,0);gl.drawArrays(gl.POINTS,0,ileF);
  const dd=new Date(Date.UTC(1944,0,1)+Math.min(dz,watki.front.do)*864e5);$('dzien').textContent=`${dd.getUTCDate()} ${MIES[dd.getUTCMonth()]} ${dd.getUTCFullYear()}`}else if(front<.01)frontOd=0;
 // drugie płótno
 n2.clearRect(0,0,W,H);
 zarys(0,mix(.30,.50,podn));
 if(podn>.15){const a=gl_(.15,.8,podn);ramka(0,.12*a);ramka(podn*WYS,.20*a);zarys(podn*WYS,.34*a);if(nici<.5)os(podn,a*(1-nici));else os(podn,a*.55)}
 if(woj>.05){let py=-1e9;for(const[a,b,n]of[...WOJNY].reverse()){const h=podn*wysR(.5*(a+b))*WYS,q=[-1,1].map(k=>ekran(k*SZ/2,h,GL/2)),e=q[0][0]>q[1][0]?q[0]:q[1],y=Math.max(e[1]-(a===1939?16*dpr:0),py+40*dpr);py=y;
  const pr=e[0]>W-112*dpr,x=pr?W-12*dpr:e[0]+8*dpr,s=pr?'right':'left';napis(n,x,y-8*dpr,18,woj,'rgba(255,190,160,A)',s);napis(fmt(ilW[n])+' zdarzeń',x,y+10*dpr,14,woj*.95,'rgba(242,238,230,A)',s)}}
 if(nici>.03&&watki)rysujNic(t,nici,podn);
 // licznik lat i zdanie otwarcia
 const r=Math.min(2026,Math.floor(rok)),licz=$('licznik');licz.style.opacity=(1-gl_(.10,.17,postep)).toFixed(3);
 $('rok').textContent=r;$('ileSwiatel').textContent=fmt(skum[r>=2026?2027:r]||0);
 let z=null;if(!koniecBiegu&&!spokoj&&postep<.1)for(const q of zdania)if(cz>=q.od-.1&&cz<q.do-.2)z=q;
 const zk=$('zdanie');if(z){const e=punkt(z[3],z[4],z[0],podn);if(zdanie!==z){zdanie=z;zk.innerHTML=`<b>${z[0]} · ${z[1]}</b>${z[2]}`;zk.classList.add('jest')}
  n2.strokeStyle='rgba(255,236,196,.9)';n2.lineWidth=1.4*dpr;n2.beginPath();n2.arc(e[0],e[1],10*dpr,0,7);n2.stroke();
  const zr=zk.getBoundingClientRect(),cr=C.getBoundingClientRect(),gx=ogr(e[0],(zr.left-cr.left+14)*dpr,(zr.right-cr.left-14)*dpr),gy=e[1]<(zr.top-cr.top)*dpr?(zr.top-cr.top)*dpr:(zr.bottom-cr.top)*dpr,sg=Math.sign(gy-e[1]);
  if(Math.abs(gy-e[1])>12*dpr){n2.strokeStyle='rgba(214,181,121,.65)';n2.lineWidth=dpr;n2.beginPath();n2.moveTo(e[0],e[1]+sg*10*dpr);n2.lineTo(gx,gy);n2.stroke()}}
 else if(zdanie){zdanie=null;zk.classList.remove('jest')}
}
function rozmiar(){dpr=Math.min(2,devicePixelRatio||1);const r=C.getBoundingClientRect();W=Math.round(r.width*dpr);H=Math.round(r.height*dpr);for(const c of[C,N])if(c.width!==W||c.height!==H){c.width=W;c.height=H}wolneMiejsce();zmierz()}

// ---------------------------------------------------------------- start
function kompiluj(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
async function start_(){
 gl=C.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)throw new Error('brak WebGL');
 const[b,z,w]=await Promise.all([fetch('dane/punkty.bin?v=f357b6de').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}),fetch('dane/zdania.json?v=8c149feb').then(r=>r.json()),fetch('dane/watki.json?v=e86c11aa').then(r=>r.json())]);
 lataN=new Uint16Array(b,0,2028);ile=lataN.reduce((a,v)=>a+v,0);X=new Uint16Array(b,4056,ile);Y=new Uint16Array(b,4056+2*ile,ile);K=new Uint8Array(b,4056+4*ile,ile);
 const V=new Float32Array(ile*4);skum=new Uint32Array(2028);ilW=Object.fromEntries(WOJNY.map(q=>[q[2],0]));let i=0,s=0;
 for(let r=0;r<2028;r++){const n=lataN[r];for(let k=0;k<n;k++,i++){V[4*i]=X[i]/65535;V[4*i+1]=Y[i]/65535;V[4*i+2]=r+k/Math.max(1,n);V[4*i+3]=K[i];if((K[i]>>3)===1)for(const q of WOJNY)if(r>=q[0]&&r<=q[1])ilW[q[2]]++}s+=n;skum[r]=s}
 zdania=z;watki=w;ulozBieg();
 prog=gl.createProgram();gl.attachShader(prog,kompiluj(gl.VERTEX_SHADER,VS));gl.attachShader(prog,kompiluj(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error('program');
 for(const u of['uM','uRok','uPodn','uTau','uPx','uMoc','uWojna','uNici','uTryb','uBl'])U[u]=gl.getUniformLocation(prog,u);U.aP=gl.getAttribLocation(prog,'aP');gl.enableVertexAttribArray(U.aP);
 bufor=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bufor);gl.bufferData(gl.ARRAY_BUFFER,V,gl.STATIC_DRAW);
 const F=w.front.e;ileF=F.length;const Q=new Float32Array(ileF*4);F.forEach((e,k)=>{Q[4*k]=e[0];Q[4*k+1]=e[1];Q[4*k+2]=e[2];Q[4*k+3]=8});buforF=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buforF);gl.bufferData(gl.ARRAY_BUFFER,Q,gl.STATIC_DRAW);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.DEPTH_TEST);
 const ch=$('chipy');w.nici.forEach((q,k)=>{const o=document.createElement('button');o.type='button';o.dataset.i=k;o.textContent=q.n;o.onclick=()=>wybierzNic(k,true);ch.append(o)});wybierzNic(0);
 $('frontIle').textContent=fmt(ileF);
 document.querySelectorAll('[data-punktow]').forEach(e=>e.textContent=fmt(ile));
 rozmiar();addEventListener('resize',rozmiar);new IntersectionObserver(e=>{widac=e[0].isIntersecting}).observe(S);
 C.addEventListener('pointerdown',e=>{chwyt={x:e.clientX,o:obrotReki,t:e.timeStamp,p:0}});addEventListener('pointermove',e=>{if(!chwyt)return;const d=(e.clientX-chwyt.x)*.42;ped=(chwyt.o+d-obrotReki)*18;obrotReki=ogr(chwyt.o+d,-170,170)});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{if(chwyt){ped=ogr(ped,-120,120);chwyt=null}});
 $('pomin').onclick=()=>{koniecBiegu=true};
 gotowe=true;S.classList.add('zywy');if(!spokoj)S.classList.add('bieg');wolneMiejsce();if(document.fonts)document.fonts.ready.then(wolneMiejsce);if(window.ResizeObserver){const ro=new ResizeObserver(wolneMiejsce);for(const k of KROKI)ro.observe(k.e.querySelector('p'))}requestAnimationFrame(klatka)}
const stare=()=>{S.classList.add('obraz');S.style.height='auto'};
start_().catch(stare);C.addEventListener('webglcontextlost',e=>{e.preventDefault();stare()});
window.__kosmos={ustaw:(p,r)=>{if(r)koniecBiegu=true;const d=S.offsetHeight-innerHeight;scrollTo(0,S.offsetTop+p*d)},czas:s=>{start=performance.now()-s*1000},nic:wybierzNic,stan:()=>({postep,rok,ile,ileF,gotowe})};
})();
