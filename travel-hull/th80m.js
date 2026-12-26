/* th80m: keep pages short. Closes long optional panels until tapped; on phones, folds secondary blocks behind one button. */
(function(){
 if(/[?&]design=1/.test(location.search))document.documentElement.classList.add('th-design');
 var FOLD=[
  ['.q-deals .livebox',['.dcharts','.dl-note'],'Best month to fly, weather and money',1],
  ['.q-kit .kc-track',['.kforget'],'What people forget: tick them off',1],
  ['#mTips',['.ways2'],'Five money tips before you go',1]
 ];
 function phoneFold(){
  FOLD.forEach(function(f){
   if(!f[3]&&innerWidth>640)return;
   var box=document.querySelector('#L3 '+f[0])||document.querySelector('main.pg '+f[0]);if(!box||box.classList.contains('thm-done'))return;
   var hide=[];f[1].forEach(function(s){[].forEach.call(box.querySelectorAll(':scope > '+s),function(e){hide.push(e)})});if(!hide.length)return;
   box.classList.add('thm-done','thm-folded');hide.forEach(function(e){e.classList.add('thm-x')});
   var b=document.createElement('button');b.type='button';b.className='thm-open';b.textContent=f[2];
   b.addEventListener('click',function(){box.classList.remove('thm-folded');b.remove()});
   box.appendChild(b);
  });
 }
 /* pictures inside sideways swipe rows never come into view vertically, so lazy loading would leave them blank: load them straight away */
 function eager(){[].forEach.call(document.querySelectorAll('img[loading=lazy]'),function(i){i.loading='eager'})}
 var mq=0;new MutationObserver(function(){if(mq)return;mq=setTimeout(function(){mq=0;eager();try{itemFold()}catch(e){}},150)}).observe(document.documentElement,{childList:true,subtree:true});
 /* long tile grids: first rows, the rest one tap away (same idea as th80 rule A1, for grids of 3 or more columns) */
 var ITEMS=[['.q-terra .bento','.bt',function(){return innerWidth>=1200?5:7},'Show all things to do'],['.ff-rows','.ff-row',4,'Show all places'],['.ff-rows','.ff-row',3,'Show all places',1],['#ideas','.idea',2,'Show all further out',1],['#deals2','.idea',2,'Show all bookings and offers',1],['#deals2','.idea',6,'Show all bookings and offers'],['#ideas','.idea',3,'Show all day trips'],['#best','.idea',4,'Show all places']];
 function itemFold(){
  ITEMS.forEach(function(f){if((innerWidth<641)!==!!f[4])return;
   var box=document.querySelector('#L3 '+f[0])||document.querySelector('main.pg '+f[0]);if(!box||box.dataset.thmAll)return;
   var it=box.querySelectorAll(':scope > '+f[1]),n=typeof f[2]==='function'?f[2]():f[2];if(it.length<=n+2)return;
   [].forEach.call(it,function(e,i){e.classList.toggle('thm-x2',i>=n)});
   var IN=['#deals2','#ideas','#best'].indexOf(f[0])>=0,cur=IN?box.querySelector(':scope>.thm-more'):(box.nextElementSibling&&box.nextElementSibling.classList.contains('thm-more')?box.nextElementSibling:null);
   if(!cur){cur=document.createElement('button');cur.type='button';cur.className='thm-open thm-more';var bb=cur;
    cur.addEventListener('click',function(){box.dataset.thmAll='1';[].forEach.call(box.querySelectorAll('.thm-x2'),function(e){e.classList.remove('thm-x2')});bb.remove()});if(IN){var src=box.querySelector(':scope>.src');if(src)box.insertBefore(cur,src);else box.appendChild(cur)}else box.after(cur)}
   cur.textContent=f[3]+' ('+it.length+')';
  });
 }
 /* wide screens: the questions page header spans the full width, so use a photo big enough to stay sharp there */
 function wideHead(){if(innerWidth<=1000||document.documentElement.dataset.pg!=='faq')return;var i=document.querySelector('#L3 .q-phead .phf img');if(i&&/window-clouds/.test(i.src))i.src='m/v-bridge.jpg'}
 /* tool pages (flights, weather, money, tools, trip) get the same top menu as every other page */
 function toolNav(){var nav=document.querySelector('header .nav');if(!nav||!document.querySelector('main.pg')||nav.dataset.thm)return;nav.dataset.thm='1';
  var f=(location.pathname.split('/').pop()||'').toLowerCase();
  var A=function(h,t,c){return '<a'+(c?' class="'+c+'"':'')+' href="'+h+'"'+(h===f?' aria-current="page"':'')+'>'+t+'</a>'};
  nav.innerHTML=A('index.html?p=plan','Your plan')+A('index.html?p=ways','Ways')+A('index.html?p=deals','Deals')+A('index.html?p=help','Help')+A('index.html?p=app','The app')+
   A('flights.html','Flights','nx3'+(f==='flights.html'?' on':''))+A('weather.html','Weather','nx3'+(f==='weather.html'?' on':''))+A('money.html','Money','nx3'+(f==='money.html'?' on':''))+
   '<details class="nmore"><summary>More</summary><div>'+A('flights.html','Flights')+A('weather.html','Weather')+A('money.html','Money')+A('trip.html','Day by day')+A('index.html?p=granite','Granite Belt')+A('index.html?p=faq','Questions')+A('tools.html','All tools')+'</div></details>';
  document.addEventListener('click',function(e){var d=document.querySelector('header .nmore');if(d&&d.open&&!e.target.closest('.nmore'))d.open=false});
 }
 /* weather and money: the header photo follows the place you pick, when we have a real photo of it */
 var PPH={sydney:['m/au-sydney-train.webp','Central Station, Sydney'],tokyo:['media/place-tokyo.webp','Tokyo'],bali:['media/place-bali.webp','Bali'],goldcoast:['media/place-goldcoast.webp','Gold Coast'],nadi:['media/place-nadi.webp','Fiji'],queenstown:['media/place-queenstown.webp','Queenstown'],hobart:['media/place-hobart.webp','Hobart'],cairns:['media/place-cairns.webp','Cairns'],byron:['media/place-byron.webp','Byron Bay'],noosa:['media/place-noosa.webp','Noosa'],phuket:['media/place-phuket.webp','Phuket'],sunshinecoast:['media/place-sunshinecoast.webp','Sunshine Coast'],whitsundays:['media/place-whitsundays.webp','Whitsundays']};
 function placePhoto(){var pg=document.documentElement.dataset.pg;if(pg!=='money')return;var sel=document.getElementById('pDest'),fig=document.querySelector('section.pg-h .pgf');if(!sel||!fig)return;
  var img=fig.querySelector('img'),cap=fig.querySelector('figcaption');if(!fig.dataset.def)fig.dataset.def=img.getAttribute('src')+'|'+cap.textContent;
  var p=PPH[sel.value],d=fig.dataset.def.split('|'),src=p?p[0]:d[0],t=p?p[1]:d[1];if(img.getAttribute('src')!==src){img.setAttribute('src',src);img.alt=t;cap.textContent=t}}
 document.addEventListener('change',function(e){if(e.target&&e.target.id==='pDest')setTimeout(placePhoto,50)});
 document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-dest]'))setTimeout(placePhoto,50)});
 /* phones and small screens: a real Menu button in the top bar (the bar has no room for the page links) */
 function phoneMenu(){var w=document.querySelector('header.top .wrap');if(!w||w.querySelector('.thm-menu'))return;
  var L=[['index.html','Home'],['index.html?p=plan','Your plan'],['index.html?p=ways','Every way'],['index.html?p=deals','Deals'],['index.html?p=help','Help'],['index.html?p=app','The app'],['flights.html','Flights'],['weather.html','Weather'],['money.html','Money'],['trip.html','Day by day'],['tools.html','Tools'],['index.html?p=granite','Granite Belt'],['index.html?p=faq','Questions'],['index.html?p=app','Get the app']];
  var d=document.createElement('details');d.className='thm-menu';d.innerHTML='<summary aria-label="Menu"><i></i><i></i><i></i><span>Menu</span></summary><nav aria-label="All pages">'+L.map(function(x){return '<a href="'+x[0]+'">'+x[1]+'</a>'}).join('')+'</nav>';
  w.appendChild(d);document.addEventListener('click',function(e){if(d.open&&!e.target.closest('.thm-menu'))d.open=false});}
 /* 16 Dec r4 (rule A7): a website, not an app. Rounded app pills and bubbly cards become squarer website parts:
    small things (buttons, tags) get 6px corners, panels and cards 10px. Circles (step numbers, dots) and the flight film stay as they are. */
 function webSkin(){return;/* rough A: skin owns shapes and chips */var all=document.querySelectorAll('body *');for(var i=0;i<all.length;i++){var e=all[i];
   if(e.closest('#fly,.phone,.thm-menu,header.top .logo,svg'))continue;var cs=getComputedStyle(e);var r=Math.max(parseFloat(cs.borderTopLeftRadius)||0,parseFloat(cs.borderTopRightRadius)||0,parseFloat(cs.borderBottomLeftRadius)||0,parseFloat(cs.borderBottomRightRadius)||0);if(e.offsetHeight>=80&&cs.boxShadow!=='none'&&!e.matches('.thm-keepsh')){e.style.setProperty('box-shadow','none','important');if(!(parseFloat(cs.borderTopWidth)>0)&&/rgba?\((2[3-5]\d), ?(2[3-5]\d), ?(2[2-5]\d)(, ?1)?\)/.test(cs.backgroundColor))e.style.setProperty('border','1px solid rgba(18,49,59,.14)','important');}if(r<=4)continue;
   var w=e.offsetWidth,h=e.offsetHeight;if(!w||!h)continue;if(Math.abs(w-h)<6&&r>=Math.min(w,h)/2-3&&Math.min(w,h)<=64)continue;
   e.style.setProperty('border-radius','4px','important');}}
 var skinT=0;function skinSoon(){clearTimeout(skinT);skinT=setTimeout(webSkin,250)}
 /* 0b + A7: a long single-choice chip row becomes a plain dropdown on laptops (an even, website control) */
 function chipSelect(sel,label,ph){return;/* rough A: skin owns shapes and chips */var row=document.querySelector(sel);if(!row)return;var w=row.previousElementSibling;
  if(!w||!w.classList||!w.classList.contains('thm-sel')){w=document.createElement('label');w.className='thm-sel'+(ph?' thm-sel-ph':'');w.innerHTML='<span>'+label+'</span><select></select>';row.parentNode.insertBefore(w,row);
   w.querySelector('select').addEventListener('change',function(){var b=row.querySelectorAll('button')[+this.value];if(b)b.click()});
   new MutationObserver(function(){fill()}).observe(row,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','class']});}
  function fill(){var s=w.querySelector('select'),bs=row.querySelectorAll('button'),h='',on=0;for(var i=0;i<bs.length;i++){h+='<option value="'+i+'">'+bs[i].textContent.trim().replace(/</g,'&lt;')+'</option>';if(bs[i].getAttribute('aria-pressed')==='true'||bs[i].classList.contains('on'))on=i}if(s.innerHTML!==h)s.innerHTML=h;s.value=String(on)}
  fill();row.classList.add(ph?'thm-selrow-ph':'thm-selrow');}
 /* phone: the help page's four tools stack as open/close sections instead of a sideways carousel */
 function kitFold(){if(innerWidth>640)return;document.querySelectorAll('#L3 .kgrid>.kc').forEach(function(c,i){if(c.dataset.kf)return;c.dataset.kf=1;c.classList.add('kc-fold');if(i===2)c.classList.add('kc-open');
  var h=c.querySelector('h3');if(!h)return;h.setAttribute('role','button');h.setAttribute('tabindex','0');h.setAttribute('aria-expanded',i===2?'true':'false');
  function t(){var o=c.classList.toggle('kc-open');h.setAttribute('aria-expanded',o?'true':'false')}h.addEventListener('click',t);h.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}})})}
 /* phone (0b): buttons stacked one under another all get the same full width */
 function evenBtns(){if(innerWidth>640)return;document.querySelectorAll('main *, #L3 *').forEach(function(p){var k=[].filter.call(p.children,function(c){return c.matches('a.btn,button.btn,a[class*=btn],button[class*=btn],a.cta,.wbtn')&&c.offsetWidth});if(k.length<2)return;
  var L=k[0].getBoundingClientRect().left,same=k.every(function(c){return Math.abs(c.getBoundingClientRect().left-L)<3}),tops=k.map(function(c){return Math.round(c.getBoundingClientRect().top)});
  var stacked=tops.every(function(t,i){return i===0||t>tops[i-1]+20});var ws=k.map(function(c){return c.offsetWidth}),diff=Math.max.apply(0,ws)-Math.min.apply(0,ws)>6;
  if(same&&stacked&&diff)k.forEach(function(c){c.style.setProperty('width','100%','important');c.style.setProperty('justify-content','center','important');c.style.setProperty('box-sizing','border-box')})})}

 /* tool pages (A7 rebuild): each section becomes title-left, content-right with a thin rule, not a white app card */
 function panelSplit(){document.querySelectorAll('main.pg .panel').forEach(function(p){var f=p.firstElementChild;if(!f||f.tagName!=='H2'||p.querySelector(':scope>.pnh'))return;
  var h=document.createElement('div');h.className='pnh';var b=document.createElement('div');b.className='pnb';h.appendChild(f);var n=p.firstElementChild;if(n&&n.matches('p.sub'))h.appendChild(n);
  while(p.firstChild)b.appendChild(p.firstChild);p.appendChild(h);p.appendChild(b);p.classList.add('th-split')})}
 var psT=0;function psSoon(){clearTimeout(psT);psT=setTimeout(panelSplit,120)}
 (function(){function go(){var m=document.querySelector('main.pg');if(m)new MutationObserver(function(r){for(var i=0;i<r.length;i++){if(r[i].addedNodes.length){psSoon();return}}}).observe(m,{childList:true,subtree:true})}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();
 /* help: the trip-builder card belongs on the plan, not on "when it goes wrong"; the three help tools renumber 01 to 03 */
 function helpKit(){if(document.body.getAttribute('data-page')!=='help')return;var g=document.querySelector('#L3 .kgrid');if(!g||g.dataset.hk)return;g.dataset.hk=1;
  var a=g.querySelector('.kc-ask');if(a)a.style.setProperty('display','none','important');var n=1;g.querySelectorAll('.kc').forEach(function(c){if(c===a)return;var k=c.querySelector('.kn');if(k)k.textContent=k.textContent.replace(/^0\d/,'0'+(n++))})}
 function run(){
  phoneMenu();
  placePhoto();
  toolNav();wideHead();itemFold();
  eager();
  document.querySelectorAll('#L3 details.kletter[open]').forEach(function(d){d.removeAttribute('open')});
  phoneFold();
  document.querySelectorAll('[data-tool=arrange]').forEach(function(b){if(b.textContent.trim().length<3)b.textContent='Edit tabs'});
  document.querySelectorAll('.pnav').forEach(function(n){var o=n.querySelector('.on');if(o&&n.scrollWidth>n.clientWidth)n.scrollLeft=Math.max(0,o.offsetLeft-n.clientWidth/2+o.offsetWidth/2)});
  document.querySelectorAll('main.pg .g2,#L3 .dlist,#L3 .kgrid,#L3 .bento').forEach(function(g){g.scrollLeft=0});
  chipSelect('#dlChips','Place');
  chipSelect('#qft .qft-tools','Tool',1);
  chipSelect('#dlFilters','Show');
  chipSelect('#L3 .q-kit .kseg','What happened?',1);
  helpKit();
  kitFold();
  evenBtns();
  panelSplit();
  webSkin();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(run,0)});else setTimeout(run,0);
 setTimeout(run,900);
 setTimeout(function(){document.querySelectorAll('main.pg .g2').forEach(function(g){g.scrollLeft=0})},2500);
 try{new MutationObserver(skinSoon).observe(document.body,{childList:true,subtree:true})}catch(e){}
 addEventListener('resize',skinSoon);
})();
/* empty date boxes show no US-style mm/dd/yyyy hint: the field label already says what goes there */
(function(){function mark(){document.querySelectorAll('input[type=date]').forEach(function(i){i.toggleAttribute('data-empty',!i.value)})}
 document.addEventListener('input',function(e){if(e.target&&e.target.type==='date')mark()},true);document.addEventListener('change',function(e){if(e.target&&e.target.type==='date')mark()},true);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mark);else mark();setTimeout(mark,800);setTimeout(mark,2500)})();
