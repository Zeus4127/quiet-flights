/* Travel Hull Level 3: the sunrise fly-in (cloud frames driven by scroll, then out over a real 4K clip) + header + trip bar link-up */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const N=104,END=.72,A=$('#fly');if(!A)return;
const cv=$('#fly canvas'),ctx=cv.getContext('2d',{alpha:false}),chs=$$('#fly .fl-ch'),dots=$$('#fly .fl-meter span'),imgs=new Array(N),ok=new Set(),bad=new Set(),ld=new Map();
const vid=$('#flVid'),fog=$('#fly .fl-fog'),hsc=$('#fly .fl-hsc'),scrim=$('#fly .fl-scrim'),shade=$('#fly .fl-shade'),tag=$('#flTag'),poster=$('#fly .fl-poster'),top=$('.top');
let shown=-1,raf=0,intro=8,auto=0,snapT=0;
const cl=x=>Math.max(0,Math.min(1,x)),ez=x=>x*x*(3-2*x);
const url=i=>'fr/frame-'+String(i+1).padStart(3,'0')+'.webp';
const vsrc=()=>'fl/city'+(innerWidth>=1000?'-4k':'-720')+'.mp4';
function load(i){i=Math.max(0,Math.min(N-1,i));if(ok.has(i))return Promise.resolve();if(bad.has(i))return Promise.reject();if(ld.has(i))return ld.get(i);const p=new Promise((res,rej)=>{const im=new Image();im.onload=()=>{(im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{imgs[i]=im;ok.add(i);ld.delete(i);res()})};im.onerror=()=>{bad.add(i);ld.delete(i);rej()};im.src=url(i)});ld.set(i,p);return p}
let first=0;function near(t){if(ok.has(t))return t;const M=(first&&shown<0)?N:4;for(let d=1;d<M;d++){if(t-d>=0&&ok.has(t-d))return t-d;if(t+d<N&&ok.has(t+d))return t+d}return -1}
function size(){const d=Math.min(devicePixelRatio||1,1.5),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(w&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h;shown=-1;req()}}
function draw(fi){if(!first)size();const i=Math.floor(fi),n=near(i);if(n<0)return;const n2=Math.min(N-1,n+1),fa=(n===i&&ok.has(n2)&&n2>n)?fi-i:0,key=n+fa;if(Math.abs(key-shown)<.004)return;const im=imgs[n],iw=im.naturalWidth,ih=im.naturalHeight,cw=cv.width,ch=cv.height,sc=Math.max(cw/iw,ch/ih);
 // first screen: the window sits to the right of the words (above them on a phone), then slides to the middle and fills the screen as you push through it
 const k=ez(cl((key-13)/15)),wide=cw/ch>=1.2,s0=wide?sc:Math.min(sc,cw*.9/600),s=s0*Math.pow(sc/s0,k);
 const px=718+(iw/2-718)*k,py=440+(ih/2-440)*k,qx0=wide?cw*.72:cw*.5,qy0=wide?ch/2+35*sc:ch*.34,qx=qx0+(cw/2-qx0)*k,qy=qy0+(ch/2-qy0)*k;
 const x=qx-px*s,y=qy-py*s,w=iw*s,h=ih*s,C='#12151d';
 ctx.fillStyle=C;ctx.fillRect(0,0,cw,ch);ctx.drawImage(im,x,y,w,h);if(fa>.01){ctx.globalAlpha=fa;ctx.drawImage(imgs[n2],x,y,w,h);ctx.globalAlpha=1}
 if(x>.5)ctx.drawImage(im,0,0,2,ih,0,y,x+1,h);if(x+w<cw-.5)ctx.drawImage(im,iw-2,0,2,ih,x+w-1,y,cw-x-w+1,h);
 if(y+h<ch-.5){const fh=h*.14,g=ctx.createLinearGradient(0,y+h-fh,0,y+h);g.addColorStop(0,C+'00');g.addColorStop(1,C);ctx.fillStyle=g;ctx.fillRect(0,y+h-fh,cw,fh+2)}
 if(y>.5){const fh=h*.08,g=ctx.createLinearGradient(0,y,0,y+fh);g.addColorStop(0,C);g.addColorStop(1,C+'00');ctx.fillStyle=g;ctx.fillRect(0,y-2,cw,fh+2)}
 shown=key;if(!first){first=1;cv.style.visibility='visible'}}
function prog(){const r=A.getBoundingClientRect(),t=Math.max(1,A.offsetHeight-innerHeight);return cl(-r.top/t)}
function op(p,s,e){const f=Math.min(.025,(e-s)*.2);if(p<s||p>e)return 0;if(s>0&&p<s+f)return(p-s)/f;if(e<1&&p>e-f)return(e-p)/f;return 1}
function setClip(){vid.src=vsrc();vid.play().catch(()=>{})}
function head(){if(top)top.classList.toggle('solid',A.getBoundingClientRect().bottom<innerHeight-8)}
function req(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;head();const r=A.getBoundingClientRect();if(r.bottom<-40){if(!vid.paused)vid.pause();return}
 const p=prog();let f=cl(p/END)*(N-1);if(p<.02)f=Math.max(f,intro);const fl=Math.floor(f);if(!bad.has(fl)&&!(ok.size===0&&bad.size>=6))load(fl).then(req).catch(()=>{});if(fl+1<N&&!bad.has(fl+1)&&!(ok.size===0&&bad.size>=6))load(fl+1).then(req).catch(()=>{});draw(f);clearTimeout(snapT);if(f%1>.01)snapT=setTimeout(()=>draw(Math.round(f)),140);
 // sunrise cloud lifts to bright cloud, then the cloud frames sit as "screen" over the 4K clip so the gaps open onto the place
 const lift=ez(cl((p-.42)/.11)),thru=cl((p-.53)/.03),part=ez(cl((p-.56)/.15));
 const br=1+.55*lift-1.05*part,sat=1-.5*lift;
 cv.style.filter=lift>0?'brightness('+br.toFixed(2)+') saturate('+sat.toFixed(2)+')':'';
 fog.style.opacity=(lift*.3*(1-part)).toFixed(3);
 cv.style.mixBlendMode=thru>=1?'screen':'normal';cv.style.opacity=(1-part).toFixed(3);poster.style.opacity=thru>=1?0:1;
 vid.style.opacity=thru.toFixed(3);vid.style.transform='scale('+(1.3-.3*part).toFixed(3)+')';const bp=ez(cl((p-.56)/.06));vid.style.filter=bp<.98?'blur('+((1-bp)*6).toFixed(1)+'px)':'';
 scrim.style.opacity=(1-cl((p-.47)/.08)).toFixed(3);hsc.style.opacity=(1-cl((p-.09)/.07)).toFixed(3);shade.style.opacity=part.toFixed(3);tag.style.opacity=p>.86?1:0;
 if(p>.3&&!vid.getAttribute('src'))setClip();if(p>.5&&vid.paused&&vid.getAttribute('src'))vid.play().catch(()=>{});if(p<.3&&!vid.paused)vid.pause();
 let act=0;chs.forEach((c,i)=>{const on=p>=+c.dataset.s&&p<+c.dataset.e;if(on)act=i;c.classList.toggle('fl-on',on)});
 dots.forEach((d,i)=>d.classList.toggle('on',i===act))})}
function flyTo(p,ms){cancelAnimationFrame(auto);const t0p=A.getBoundingClientRect().top+scrollY,trav=A.offsetHeight-innerHeight,from=scrollY,to=t0p+trav*p,t0=performance.now();document.documentElement.style.scrollBehavior='auto';let last=null;(function step(t){if(last!==null&&Math.abs(scrollY-last)>6){document.documentElement.style.scrollBehavior='';return}/* any other scroll (scrollbar, keys, links) takes over from the autoplay */const k=Math.min(1,(t-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;scrollTo(0,from+(to-from)*e);last=scrollY;if(k<1)auto=requestAnimationFrame(step);else document.documentElement.style.scrollBehavior=''})(t0)}
function stopAuto(){cancelAnimationFrame(auto);document.documentElement.style.scrollBehavior=''}
$('#flGo').onclick=()=>flyTo(.94,12000);$('#flAgain').onclick=()=>{document.documentElement.style.scrollBehavior='auto';scrollTo(0,0);setTimeout(()=>flyTo(.94,12000),400)};
['wheel','touchstart','keydown','mousedown'].forEach(ev=>addEventListener(ev,stopAuto,{passive:true}));
// the fly-in plays by itself when the page opens (once the opening frames are in); any scroll, tap, click or key stops it
(function(){if(matchMedia('(prefers-reduced-motion: reduce)').matches||location.hash||scrollY>40)return;let gone=0;const off=()=>{gone=1};['wheel','touchstart','keydown','mousedown'].forEach(ev=>addEventListener(ev,off,{passive:true,once:true}));const all=[];for(let i=0;i<6;i++)all.push(load(i).catch(()=>{}));Promise.race([Promise.all(all),new Promise(r=>setTimeout(r,4000))]).then(()=>setTimeout(()=>{if(!gone&&scrollY<40&&ok.size>0&&A.offsetHeight>innerHeight*1.5){if(!vid.getAttribute('src')){vid.preload='auto';vid.src=vsrc();vid.load()}flyTo(.94,14000)}},1200))})();
addEventListener('scroll',req,{passive:true});addEventListener('resize',()=>{size();req()});

// the trip bar on the flight shows what the real trip builder holds, and every part of it jumps to the builder
function txt(id,fallback){const e=document.getElementById(id);if(!e)return fallback;if(e.tagName==='SELECT'){const o=e.options[e.selectedIndex];return o&&o.value!==''?o.textContent.replace(/^\W+\s*/,'').trim()||fallback:fallback}if(e.type==='date'&&e.value){const d=new Date(e.value+'T00:00');return d.toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'})}return fallback}
function sync(){$$('#fly [data-show=fWay]').forEach(b=>b.textContent=txt('fWay','Plane'));$$('#fly [data-show=fDest]').forEach(b=>b.textContent=txt('fDest','Pick a place'));$$('#fly [data-show=fLeave]').forEach(b=>b.textContent=txt('fLeave','Add a date'));$$('#fly [data-show=fNights]').forEach(b=>b.textContent=txt('fNights','7'))}
function toBuilder(id){stopAuto();const t=document.getElementById('top');if(!t)return;t.scrollIntoView({behavior:'smooth',block:'start'});if(id)setTimeout(()=>{const e=document.getElementById(id);if(e)try{e.focus({preventScroll:true})}catch(_){}} ,700)}
$$('#fly [data-jump]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();toBuilder(b.dataset.jump)}));
['fWay','fDest','fLeave','fNights'].forEach(id=>{const e=document.getElementById(id);if(e)e.addEventListener('change',()=>setTimeout(sync,50))});
addEventListener('load',()=>setTimeout(sync,400));setTimeout(sync,1500);setInterval(sync,4000);[150,600,1500].forEach(t=>setTimeout(sync,t));

const flLoad=$('#fly .fl-load');function hideLoad(){if(flLoad)flLoad.classList.add('ok')}
if(poster){if(poster.complete&&poster.naturalWidth>0)hideLoad();else{poster.addEventListener('load',hideLoad,{once:true});poster.addEventListener('error',hideLoad,{once:true});}}
setTimeout(hideLoad,600);
(async function(){const q=[8,9,10,11,12,13];for(let c=0;c<q.length;c+=5)await Promise.allSettled(q.slice(c,c+5).map(load));hideLoad();size();req();
 const t0=performance.now();(function push(t){intro=Math.min(13,8+(t-t0)/420);req();if(intro<13)requestAnimationFrame(push)})(t0);
 const rest=[];for(let i=0;i<N;i++)if(!ok.has(i)&&!bad.has(i))rest.push(i);let c=0;(function pump(){if(c>=rest.length||(ok.size===0&&bad.size>=6)){if(ok.size>0&&!vid.getAttribute('src'))setTimeout(()=>{if(!vid.getAttribute('src')){vid.preload='auto';setClip();vid.pause()}},300);return}const b=rest.slice(c,c+4);c+=4;Promise.allSettled(b.map(load)).finally(()=>setTimeout(pump,10))})()})();
})();

/* ================= Design options: colours per section, layouts, page background, saved looks ================= */
(function(){
  var COL=[['sky','Sky blue','#6DB6FF'],['sea','Sea green','#4CCDB9'],['sun','Sun gold','#FFC940'],['coral','Coral','#FF9A62'],['leaf','Leaf green','#62C98A'],['sand','Sand','#DDBF8A']];
  var INNER=!document.getElementById('fly');if(INNER){document.body.classList.add('nofly');var hd=document.querySelector('.top');if(hd)hd.classList.add('solid')}
  var SEC=[['top',INNER?'Top of the page':'Trip builder','.hero#top,.pg-h'],['nums',INNER?'Page area':'Quick links and numbers','.trust,.shorts,.band,main.pg'],['you','Made for this trip','#foryou'],['plan','Your plan','#plan'],['ways','Ways to travel','#ways'],['app','Inside the app','#inside'],['deals','Deals','#deals'],['faq','Questions','#faq'],['get','Get the app band','.cta-band']];
  var SETS={
    'Sky and sun':{c:['sky','sand','sea','sun','leaf','sky','coral','sea','sun'],btn:'blue'},
    'Tropical':{c:['sea','sun','coral','sea','leaf','sun','coral','sea','coral'],btn:'teal'},
    'Sunset':{c:['coral','sun','sand','coral','sun','sand','coral','sun','coral'],btn:'orange'},
    'Coast':{c:['leaf','sand','sky','leaf','sea','sky','sun','leaf','sea'],btn:'green'},
    'Ocean':{c:['sky','sea','sky','sea','sky','sea','sky','sea','sky'],btn:'blue'},
    'Rainbow':{c:['sky','sun','coral','leaf','sea','sun','coral','sky','leaf'],btn:'blue'}
  };
  var GROUPS=[
    ['str','Colour strength',[['soft','Soft'],['rich','Rich']]],
    ['btn','Buttons',[['blue','Blue'],['teal','Teal'],['orange','Orange'],['green','Green']]],
    ['top','Top layout',[['right','Photo on the right'],['left','Photo on the left'],['banner','Photo across the top'],['behind','Photo behind'],['centre','Centred'],['compact','Compact']]],
    ['fly','First screen',[['on','Sunrise flight'],['off','Skip the flight']]],
    ['bg','Page background',[['fade','Colour fade'],['plain','Plain colour'],['dots','Dots'],['photo','Beach photo']]],
    ['card','Cards',[['white','White'],['tint','Tinted']]],
    ['corner','Corners',[['soft','Soft'],['sharp','Sharp']]]
  ];
  function std(){var s={set:'Sky and sun',str:'rich',btn:'blue',top:'right',fly:'on',bg:'fade',card:'white',corner:'soft',c:{}};SEC.forEach(function(x,i){s.c[x[0]]=SETS['Sky and sun'].c[i]});return s}
  var mem={};
  function get(k){try{var v=localStorage.getItem(k);return v?JSON.parse(v):mem[k]}catch(e){return mem[k]}}
  function put(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  var st=std(),sv=get('th-look');if(sv&&sv.c){for(var k in sv)if(k!=='c')st[k]=sv[k];for(var k2 in sv.c)st.c[k2]=sv.c[k2]}
  var q=new URLSearchParams(location.search);GROUPS.forEach(function(g){var v=q.get(g[0]);if(v&&g[2].some(function(o){return o[0]===v}))st[g[0]]=v});
  var qs=q.get('set');if(qs)for(var n in SETS)if(n.toLowerCase().replace(/\W+/g,'')===qs.toLowerCase().replace(/\W+/g,'')){st.set=n;SEC.forEach(function(x,i){st.c[x[0]]=SETS[n].c[i]});st.btn=SETS[n].btn}
  function apply(){
    var b=document.body;GROUPS.forEach(function(g){b.setAttribute('data-'+g[0],st[g[0]])});
    SEC.forEach(function(x){document.querySelectorAll(x[2]).forEach(function(el){el.setAttribute('data-c',st.c[x[0]])})});
    window.dispatchEvent(new Event('scroll'));put('th-look',st);draw();
  }
  var btn=document.createElement('button');btn.id='optBtn';btn.type='button';btn.setAttribute('aria-expanded','false');
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/></svg><span>Design options</span>';btn.setAttribute('aria-label','Design options');
  var pn=document.createElement('div');pn.id='opt';pn.setAttribute('role','dialog');pn.setAttribute('aria-label','Design options');
  var hw=document.querySelector('.top .wrap'),hb=hw&&hw.querySelector('.btn.gold');if(hw){hb?hw.insertBefore(btn,hb):hw.appendChild(btn)}else document.body.appendChild(btn);document.body.appendChild(pn);
  btn.onclick=function(){var on=pn.classList.toggle('on');btn.setAttribute('aria-expanded',on)};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function hex(c){for(var i=0;i<COL.length;i++)if(COL[i][0]===c)return COL[i][2]}
  function draw(){
    var looks=get('th-looks')||[],h='<button class="close" type="button" data-a="close" aria-label="Close">×</button><h2>Design options</h2><p>Tap to change the look. It is kept on this device as you go.</p>';
    h+='<div class="looks"><h3>My saved looks</h3>';
    if(!looks.length)h+='<p>None yet. Set it up how you like, then tap Save this look.</p>';
    else{h+='<div class="row" style="margin-bottom:10px">';looks.forEach(function(l,i){h+='<span class="look"><button class="o" type="button" data-a="look" data-i="'+i+'">'+esc(l.name)+'</button><button class="x" type="button" data-a="del" data-i="'+i+'" aria-label="Remove '+esc(l.name)+'">×</button></span>'});h+='</div>'}
    h+='<div class="row"><button class="o main" type="button" data-a="save">Save this look</button><button class="o" type="button" data-a="std">Back to standard</button></div></div>';
    h+='<h3>Colour sets (changes every section)</h3><div class="row">';
    for(var n in SETS){h+='<button class="o set" type="button" data-a="set" data-v="'+n+'" aria-pressed="'+(st.set===n)+'">'+n+'<i>';SETS[n].c.slice(0,4).forEach(function(c){h+='<b style="background:'+hex(c)+'"></b>'});h+='</i></button>'}
    h+='</div><h3>Colour of each section</h3>';
    SEC.forEach(function(x){if(!document.querySelector(x[2]))return;h+='<div class="sec"><span>'+x[1]+'</span><div class="sw">';COL.forEach(function(c){h+='<button type="button" data-a="sec" data-s="'+x[0]+'" data-v="'+c[0]+'" style="background:'+c[2]+'" title="'+c[1]+'" aria-label="'+x[1]+': '+c[1]+'" aria-pressed="'+(st.c[x[0]]===c[0])+'"></button>'});h+='</div></div>'});
    GROUPS.forEach(function(g){if(INNER&&(g[0]==='top'||g[0]==='fly'))return;h+='<h3>'+g[1]+'</h3><div class="row">';g[2].forEach(function(o){h+='<button class="o" type="button" data-a="grp" data-g="'+g[0]+'" data-v="'+o[0]+'" aria-pressed="'+(st[g[0]]===o[0])+'">'+o[1]+'</button>'});h+='</div>'});
    var y=pn.scrollTop;pn.innerHTML=h;pn.scrollTop=y;
  }
  pn.addEventListener('click',function(e){
    var t=e.target.closest('button[data-a]');if(!t)return;var a=t.dataset.a,looks=get('th-looks')||[];
    if(a==='close'){pn.classList.remove('on');btn.setAttribute('aria-expanded','false');return}
    if(a==='grp')st[t.dataset.g]=t.dataset.v;
    if(a==='sec'){st.c[t.dataset.s]=t.dataset.v;st.set=''}
    if(a==='set'){var S=SETS[t.dataset.v];st.set=t.dataset.v;SEC.forEach(function(x,i){st.c[x[0]]=S.c[i]});st.btn=S.btn}
    if(a==='std'){st=std()}
    if(a==='save'){if(looks.length>=6)looks.shift();looks.push({name:'Look '+((get('th-lookn')||0)+1),st:JSON.parse(JSON.stringify(st))});put('th-lookn',(get('th-lookn')||0)+1);put('th-looks',looks)}
    if(a==='look'){var L=looks[+t.dataset.i];if(L)st=JSON.parse(JSON.stringify(L.st))}
    if(a==='del'){looks.splice(+t.dataset.i,1);put('th-looks',looks)}
    apply();
  });
  apply();
})();
(function(){var f=document.getElementById('fly');if(!f)return;function t(){var r=f.getBoundingClientRect();document.body.classList.toggle('infly',r.height>0&&r.bottom>innerHeight*.6)}addEventListener('scroll',t,{passive:true});addEventListener('resize',t);t()})();
