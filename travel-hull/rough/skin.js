/* Rough A "Coastal editorial": rearranges the live page into a magazine layout. Nothing is deleted. */
(function(){
var d=document,H=d.documentElement;H.classList.add('ed');
function q(s,r){return (r||d).querySelector(s)}
function qa(s,r){return [].slice.call((r||d).querySelectorAll(s))}
function el(h){var t=d.createElement('template');t.innerHTML=h.trim();return t.content.firstChild}

/* ---------- chosen place (for photos that should follow it) ---------- */
var PLACE=[[/gold coast/i,'goldcoast'],[/sunshine coast/i,'sunshinecoast'],[/bali/i,'bali'],[/fiji|nadi/i,'nadi'],[/cairns/i,'cairns'],[/phuket/i,'phuket'],[/whitsunday/i,'whitsundays'],[/tokyo/i,'tokyo'],[/byron/i,'byron'],[/queenstown/i,'queenstown'],[/noosa/i,'noosa'],[/hobart/i,'hobart'],[/sydney/i,'sydney']];
function slug(t){for(var i=0;i<PLACE.length;i++)if(PLACE[i][0].test(t||''))return PLACE[i][1];return ''}
function trip(){var out={k:'sydney',n:'Sydney'};qa('#tripbar select').some(function(s){var o=s.options[s.selectedIndex],t=o?o.textContent:'';var k=slug(t);if(k){out={k:k,n:t.replace(/ \(.*/,'')};return true}});return out}
function placeImg(k){return k==='sydney'?'m/au-sydney-opera.webp':k?'media/place-'+k+'.webp':'m/step-4-arrive-800.webp'}
function setImg(i,src,alt){if(!i)return;if(i.getAttribute('src')!==src)i.src=src;if(alt!=null&&i.alt!==alt)i.alt=alt}
function setTxt(e,h){if(e&&e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}

/* ---------- home, and the "how it works" page its second band opens ---------- */
function home(){
  var main=q('#L3'),form=q('#tripbar');if(!main||!form||q('.ed-home'))return;
  var w=el('<div class="ed-home"></div>');main.parentNode.insertBefore(w,main);
  w.appendChild(el('<section class="ed-cover">'+
   '<video class="ed-cv" muted loop playsinline autoplay preload="auto" poster="m/v-harbour.jpg" aria-hidden="true"><source src="m/v-harbour.mp4" type="video/mp4"></video>'+
   '<div class="ed-in"><p class="ed-over">The family travel companion</p><h2 class="ed-h2">Your trip,<br><em>in one place.</em></h2>'+
   '<p class="ed-lead">Pick the way, the place and the dates below. Your plan, the deals and the weather all follow your trip.</p>'+
   '<div class="ed-acts"><button type="button" class="ed-btn ed-light" data-pausecv>Pause video</button></div></div>'+
   '<p class="ed-cap">Sydney Harbour</p></section>'));
  var bar=el('<div class="ed-barwrap"><div class="ed-bar"><div class="ed-barh"><b>Your trip</b><span>Change anything, then update.</span></div></div>'+
   '<p class="ed-trust">Free, no ads, no account. Figures from official airline statistics (BITRE), the ACCC and Open-Meteo weather data.</p></div>');
  w.appendChild(bar);q('.ed-bar',bar).appendChild(form);
  var tiles=[['1','Step 1','Before you go','m/step-1-before-800.webp'],['2','Steps 2 and 3','The way there','m/au-ghan-900.webp'],['4','Step 4','When you land','m/au-sydney-opera-900.webp'],['5','Steps 5 and 6','While you’re there','m/au-hike-cradle-900.webp']];
  var bd=el('<section class="ed-mid"><div class="ed-col"></div><div class="ed-tiles">'+tiles.map(function(t){return '<a href="?p=journey#s'+t[0]+'" data-s="'+t[0]+'"><img src="'+t[3]+'" alt=""><span><small>'+t[1]+'</small><b>'+t[2]+'</b></span></a>'}).join('')+'</div><a class="ed-btn ed-pale ed-midgo" href="?p=journey">See how your trip goes</a></section>');
  w.appendChild(bd);
  ['#heroFacts','#heroH1','#heroLead'].forEach(function(s){var e=q(s);if(e)q('.ed-col',bd).appendChild(e)});

  /* the journey page */
  var j=el('<div class="ed-journey"></div>');main.parentNode.insertBefore(j,main);
  j.appendChild(el('<section class="ed-jhead"><figure class="ed-hph"><img src="m/au-wineglass.webp" alt="Wineglass Bay and the Hazards from the lookout"><figcaption>Wineglass Bay, Tasmania</figcaption></figure><div class="ed-hcard"><nav class="ed-crumb" aria-label="Breadcrumb"><a href="./">Home</a><span>/</span>How it works</nav><h1>Six steps, <em>one trip.</em></h1><p>Before you go, the way there, landing, while you’re there, and if it goes wrong.</p></div></section>'));
  function split(id,cls,img,alt,eb,h,p,cap){return el('<section id="'+id+'" class="ed-split '+cls+'"><figure><img src="'+img+'" alt="'+alt+'"><figcaption>'+cap+'</figcaption></figure><div class="ed-tx"><p class="ed-eb">'+eb+'</p><h2>'+h+'</h2><p>'+p+'</p></div></section>')}
  j.appendChild(split('s1','','m/step-1-before-800.webp','A packed suitcase with a camera and passport','Step 1 · Before you go','Sorted before <em>you leave.</em>','Passport, visa, bookings and bags. Ticked off in the right order, weeks ahead.','Pack list and papers'));
  j.appendChild(el('<section id="s2" class="ed-band"><img src="m/au-ghan.webp" alt="The Ghan train crossing red outback country"><div class="ed-card"><p class="ed-eb">Steps 2 and 3 · Book smart, then the airport</p><h2>We line up <em>the way there.</em></h2><p>Flights, ferries, roads and transfers, with today’s deals and the rules for bags and boarding.</p></div><p class="ed-cap">The Ghan, outback Australia</p></section>'));
  j.appendChild(split('s4','ed-flip','m/au-sydney-opera.webp','Sydney Opera House and harbour from the air','Step 4 · When you land','Sydney, <em>in view.</em>','Weather, money and what to do, ready for when you land.','Circular Quay, Sydney'));
  j.appendChild(el('<section id="s5" class="ed-band ed-night"><img src="m/au-hike-cradle.webp" alt="Cradle Mountain above Dove Lake"><div class="ed-card"><p class="ed-eb">Steps 5 and 6 · While there, and if it goes wrong</p><h2>You’re there. <em>We’ve still got you.</em></h2><p>Your plan, reminders and help numbers, even with no signal.</p><div class="ed-acts"><a class="ed-btn" href="./">Start my plan</a><button type="button" class="ed-btn ed-line" data-film>Watch the flight again</button></div></div><p class="ed-cap">Cradle Mountain, Tasmania</p></section>'));
  var way=q('.wayrow');if(way)j.appendChild(way);
  var sec=el('<section class="ed-sec ed-story"><div class="ed-grid"><div class="ed-jt"><p class="ed-eb">From here</p><h2>Pick up <em>where you are.</em></h2></div><div class="ed-side"></div></div></section>');j.appendChild(sec);
  var sh=q('.shorts .wrap');if(sh)q('.ed-side',sec).appendChild(sh);
  var st=q('.band .wrap');if(st){var f=el('<div class="ed-figs"></div>');f.appendChild(st);sec.appendChild(f)}
  var tr=q('.trust .wrap');if(tr){var x=el('<div class="ed-sources"></div>');x.appendChild(tr);j.appendChild(x)}
  j.appendChild(nextBand('?p=plan','Your plan','Your trip in 6 steps','Each step has its own tools. Open one to see what to do now.','m/au-apostles.webp'));
  var dlg=el('<dialog class="ed-film" aria-label="The flight in"><button type="button" class="ed-btn" data-fclose>Close</button><video controls playsinline preload="none" poster="fl/city-poster.jpg" src="fl/city-720.mp4"></video></dialog>');d.body.appendChild(dlg);
  d.addEventListener('click',function(e){
    var v=q('video',dlg);
    if(e.target.closest('[data-film]')){dlg.showModal();v.play().catch(function(){})}
    if(e.target.closest('[data-fclose]')){v.pause();dlg.close()}
    var p=e.target.closest('[data-pausecv]');if(p){var c=q('.ed-cv');if(c.paused){c.play();p.textContent='Pause video'}else{c.pause();p.textContent='Play video'}}
  });
  d.addEventListener('change',function(){setTimeout(follow,150)});
}
function nextBand(href,small,b,em,img){return el('<a class="ed-next" href="'+href+'"><img src="'+img+'" alt="" loading="lazy"><span><small>Next: '+small+'</small><b>'+b+'</b><em>'+em+'</em></span></a>')}
/* Step 4 photo and words follow the place picked in the trip bar */
function follow(){
  var t=trip();if(!q('#s4'))return;
  var cap=t.k==='sydney'?'Circular Quay, Sydney':t.n;
  setImg(q('#s4 img'),placeImg(t.k),t.k==='sydney'?'Sydney Opera House and harbour from the air':t.n);
  setTxt(q('#s4 figcaption'),cap);setTxt(q('#s4 h2'),t.n+', <em>in view.</em>');
  setImg(q('.ed-tiles [data-s="4"] img'),t.k==='sydney'?'m/au-sydney-opera-900.webp':placeImg(t.k));
}

/* ---------- page headers ---------- */
function heads(k){
  var ph=q('.q-phead',q('#L3'));if(!ph)return;
  var t=trip(),n=t.n,key=t.k;
  if(k==='deals'){var c=((q('#dlCity')||{}).textContent||'').match(/in (.+), ranked/);if(c){n=c[1];key=slug(n)}}
  if(!key)return;
  if(k==='deals'&&key==='sydney'){setImg(q('.phf img',ph),'m/au-dinner.webp','Dinner out in Sydney');setTxt(q('.phf figcaption',ph),'Dinner out in Sydney');return}
  setImg(q('.phf img',ph),placeImg(key),n);setTxt(q('.phf figcaption',ph),key==='sydney'?'Sydney Harbour':n);
}

/* ---------- plan: six steps at a glance; the full spreads have their own page ---------- */
var STEP=[['m/step-1-before-800.webp','8 weeks before'],['m/section-deals-800.webp','6 weeks before'],['m/step-3-getting-there-800.webp','Travel day'],['m/step-4-arrive-800.webp','Day 1'],['m/step-5-there-800.webp','During the trip'],['m/step-6-trouble-800.webp','Any time']];
function plan(){
  var stk=q('#L3 .stk');if(!stk)return;
  if(!stk.dataset.ed){
    var st=qa('.stp',stk);if(!st.length)return;stk.dataset.ed=1;
    var glance=el('<div class="ed-steps"><div class="ed-it-h"><p class="ed-eb">Your itinerary</p><h2>Day by day, <em>door to door.</em></h2></div><ol></ol><div class="ed-stfoot"><a class="ed-btn ed-line" href="?p=steps">See all six steps in full</a></div></div>');
    var head=el('<div class="ed-shead"><figure class="ed-hph"><img src="m/au-sydney-train.webp" alt="A yellow Sydney train at the platform"><figcaption>A Sydney train at the platform</figcaption></figure><div class="ed-hcard"><nav class="ed-crumb" aria-label="Breadcrumb"><a href="./">Home</a><span>/</span><a href="?p=plan">Your plan</a><span>/</span>Every step</nav><h1>Every step, <em>in full.</em></h1><p>Each step has its own tools. Open one to see what to do now.</p></div></div>');
    var list=el('<ol class="ed-it"></ol>');
    st.forEach(function(s,i){
      var w=q('.when',s),when=w?w.textContent.trim():STEP[i][1];
      var li=el('<li id="st'+(i+1)+'"><div class="ed-num"><b>'+(i+1)+'</b></div><figure><img src="'+STEP[i][0]+'" alt=""></figure><div class="ed-txt"><p class="ed-when">'+when+'</p></div></li>');
      var t=q('h3',s).textContent;
      q('ol',glance).appendChild(el('<li><figure><img src="'+STEP[i][0]+'" alt=""><i>'+(i+1)+'</i></figure><div><p>'+when+'</p><h3>'+t+'</h3><a class="ed-go" role="button" tabindex="0" data-px=\'[data-guide="'+(i+1)+'"]\'>Open step '+(i+1)+'</a></div></li>'));
      q('.ed-txt',li).appendChild(s);var n=q('.g-nums b',s);if(n){n.parentNode.insertBefore(n,n.parentNode.firstChild);n.after(' ')}list.appendChild(li);
    });
    var row=q('#L3 .q-planhead .row');if(row)q('.ed-stfoot',glance).insertBefore(row,q('.ed-stfoot',glance).firstChild);
    stk.appendChild(glance);stk.appendChild(head);stk.appendChild(list);
    stk.appendChild(nextBand('?p=deals','Deals','Every deal, ranked','Pick a place. We rank each deal and link you straight to it.','m/au-dinner.webp'));
  }
  var t=trip();
  [[3,t.k==='sydney'?'m/au-sydney-bridge.webp':'m/step-4-arrive-800.webp'],[4,t.k==='sydney'?'m/au-sydney-ferry.webp':placeImg(t.k)]].forEach(function(a){
    setImg(qa('.ed-it>li figure img',stk)[a[0]],a[1]);setImg(qa('.ed-steps li img',stk)[a[0]],a[1]);
  });
}

/* ---------- deals ---------- */
/* A photo only shows a named place when it really is that place. Everything else gets an anonymous photo of the right kind. */
var SYD=[[/opera/i,'m/au-sydney-opera-900'],[/harbour bridge|the rocks/i,'m/au-sydney-bridge-900'],[/circular quay|sydney harbour|manly ferry/i,'m/au-sydney-ferry-900'],[/tours and tickets/i,'m/au-sydney-bridge-900'],[/compare stays/i,'m/section-deals-800']];
var KIND=[
 [/first table|dinner|restaurant/i,['m/au-dinner-900']],[/groupon|voucher|caf[eé]|food|market/i,['m/au-tacos-900']],
 [/car hire|road/i,['media/card-m-road']],[/fly |flight/i,['media/card-m-plane2']],[/stays?\b|hotel/i,['m/section-deals-800']],
 [/winer|vineyard|cellar/i,['media/mood-wine-800']],
 [/beach|heads\b/i,['media/card-m-beach','m/section-explore','media/card-m-snorkel']],
 [/aquarium|reef/i,['media/card-m-snorkel']],
 [/bay|cove|harbour|wharf|quay|cruise|sail|ferry|island|marina/i,['media/card-m-sailing','media/card-m-boats','media/card-m-ferry']],
 [/garden|domain|forest|national park|park|reserve|zoo|wild|sanctuary/i,['media/mood-rainforest-800','media/card-m-waterfall','media/card-m-rainforest']],
 [/lookout|walk|mount|hill|point/i,['media/card-m-mountains','media/card-m-bike']],
 [/temple|monument|memorial|shrine/i,['media/card-m-islands','media/card-m-lake']],
 [/museum|gallery|theatre|cinema|movie|show|house|station|church|cathedral|mosque|tower|library|centre/i,['media/card-m-city','media/mood-city-800']]];
var TYPE={'Beaches and nature':['media/card-m-beach','media/card-m-lake','media/card-m-islands'],'Museums and shows':['media/card-m-city','media/mood-city-800'],'Zoos, parks and fun':['media/mood-rainforest-800','media/card-m-balloons'],'Food':['m/au-tacos-900','m/au-dinner-900'],'Sights':['media/card-m-lake','media/card-m-city']};
var used={};
function pic(li,city){
  var h=(q('h3',li)||{}).textContent||'',t=(q('.ty',li)||{}).textContent||'',c=[],i,k=slug(city);
  if(k==='sydney'){for(i=0;i<SYD.length;i++)if(SYD[i][0].test(h))return SYD[i][1]}
  else if(k&&(h.indexOf(city)>-1||/tours and tickets|compare stays/i.test(h)))return 'media/place-'+k+'-800';
  for(i=0;i<KIND.length;i++)if(KIND[i][0].test(h)){c=c.concat(KIND[i][1]);break}
  if(!c.length)c=TYPE[t]||[];
  if(!c.length)for(i=0;i<KIND.length;i++)if(KIND[i][0].test(t)){c=KIND[i][1];break}
  if(!c.length)c=['media/card-m-lake','media/card-m-islands','media/card-m-city'];
  var best=c[0];for(i=0;i<c.length;i++){if((used[c[i]]||0)<(used[best]||0))best=c[i]}
  used[best]=(used[best]||0)+1;return best;
}
function cards(){
  used={};
  var city=(((q('#dlCity')||{}).textContent||'').match(/in (.+), ranked/)||[])[1]||'Sydney';
  qa('#dlList .deal').forEach(function(li){
    if(q('.ed-ph',li)||!q('h3',li))return;
    var f=el('<figure class="ed-ph"><img src="'+pic(li,city)+'.webp" alt="" loading="lazy"></figure>');
    li.insertBefore(f,li.firstChild);var sv=q('.sv',li);if(sv)f.appendChild(sv);var rk=q('.rk',li);if(rk)f.appendChild(rk);
  });
}
/* Filters: one row of four folds, so photos come first. The chips inside are the originals. */
var FOLD=[['place','Place'],['like','What you like'],['show','Show'],['sort','Sort and distance']];
function labels(){
  var bar=q('#dealsQ .ed-fbar');if(!bar)return;
  var txt=function(sel){return qa(sel+' [aria-pressed=true]').map(function(b){return b.textContent.trim()})};
  var v={place:txt('#dlChips')[0]||'Pick one',like:(function(l){return l.length?(l.length>2?l.length+' picked':l.join(', ')):'Anything'})(txt('#dlLikes')),show:txt('#dlFilters')[0]||'All',sort:(txt('#dlSort')[0]||'Best saving')+(txt('#dlKm')[0]?', '+txt('#dlKm')[0]:'')};
  FOLD.forEach(function(f){var s=q('[data-fold="'+f[0]+'"] span',bar);if(s&&s.textContent!==v[f[0]])s.textContent=v[f[0]]});
}
function filters(){
  var wrap=q('#dealsQ .qwrap');if(!wrap)return;
  if(!q('.ed-fh',wrap))wrap.insertBefore(el('<div class="ed-fh"><p class="ed-eb">Make it yours</p><h2>Where to, <em>and what for?</em></h2></div>'),wrap.firstChild);
  if(!q('.ed-fbar',wrap)){
    var chips=q('[data-live=dchips]',wrap),likes=q('[data-live=dlikes]',wrap),fil=q('[data-live=dfil]',wrap),live=q('[data-live=deals]',wrap);
    if(!chips||!likes||!fil||!live||!q('#dlList'))return;
    var bar=el('<div class="ed-fbar">'+FOLD.map(function(f){return '<button type="button" data-fold="'+f[0]+'" aria-expanded="false"><small>'+f[1]+'</small><span></span></button>'}).join('')+'</div>');
    var city=q('#dlCity',chips);if(city)q('.ed-fh',wrap).appendChild(city);
    q('.ed-fh',wrap).after(bar);
    var box=el('<div class="ed-folds"></div>');bar.after(box);
    [['place',chips],['like',likes],['show',fil],['sort',live]].forEach(function(a){a[1].setAttribute('data-panel',a[0]);box.appendChild(a[1])});
    function open(k){qa('[data-fold]',bar).forEach(function(b){b.setAttribute('aria-expanded',b.dataset.fold===k)});qa('[data-panel]',box).forEach(function(p){p.classList.toggle('open',p.dataset.panel===k)})}
    bar.addEventListener('click',function(e){var b=e.target.closest('[data-fold]');if(b)open(b.getAttribute('aria-expanded')==='true'?'':b.dataset.fold)});
    box.addEventListener('click',function(e){var b=e.target.closest('[data-dest],[data-dfilter]');if(b)setTimeout(function(){open('')},60);setTimeout(labels,80)});
    d.addEventListener('keydown',function(e){if(e.key==='Escape')open('')});
    var L=q('#L3'),intro=q('.q-intro',L);if(intro)q('#dealsQ').after(intro);
  }
  var l=q('#dlList');if(l&&!l.dataset.ed){l.dataset.ed=1;new MutationObserver(function(){cards();labels();heads('deals')}).observe(l,{childList:true})}
  cards();labels();
}

/* ---------- next page band ---------- */
function next(){qa('#L3 .nxa img').forEach(function(i){if(/step-6-trouble/.test(i.getAttribute('src')||''))i.src='m/au-hike-sisters.webp';else if(/hero-k-road-1/.test(i.getAttribute('src')||''))i.src='m/au-apostles.webp'})}

var jumped;
function run(){
  var P=new URLSearchParams(location.search).get('p');
  var k=(P==='journey'||P==='steps')?P:(H.getAttribute('data-pg')||P||(location.hash.indexOf('#/')===0?location.hash.slice(2).split(/[\/?]/)[0]:'')||'home');
  if(H.getAttribute('data-pg')!==k)H.setAttribute('data-pg',k);
  home();
  if(k==='home'||k==='journey'){follow();qa('.pgc img').forEach(function(i){var s=i.getAttribute('src')||'';var m=[[/step-1-before/,'m/au-sydney-ferry.webp'],[/trip-road-poster/,'m/au-apostles.webp'],[/mood-wine/,'m/au-wineglass.webp'],[/window-clouds/,'m/au-camp.webp']];m.forEach(function(x){if(x[0].test(s))i.src=x[1]})})}
  if(k==='plan'){heads(k);plan()}
  if(k==='steps'){plan()}
  if(k==='deals'){heads(k);filters()}
  if(k==='journey'||k==='steps'){
    var t=k==='journey'?'How it works - Travel Hull':'Every step - Travel Hull';if(d.title!==t)d.title=t;
    qa('header .nav a').forEach(function(a){a.classList.toggle('on',k==='steps'&&a.getAttribute('href')==='?p=plan')});
  }
  var fn=q('footer nav[aria-label="Footer"]');if(fn&&!q('[href="?p=journey"]',fn)){fn.appendChild(el('<a href="?p=journey">How it works</a>'));fn.appendChild(el('<a href="?p=steps">Every step</a>'))}
  next();
  if(!jumped&&location.hash.length>2){var a=d.getElementById(location.hash.slice(1));if(a&&a.offsetHeight){jumped=1;setTimeout(function(){a.scrollIntoView()},120)}}
}
d.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.matches('a[data-px][role=button]')){e.preventDefault();e.target.click()}});
/* "Pick a leaving date" lives on pages where the trip bar is not shown: take people to it */
function toLeave(){var i=q('#tripbar input[type=date]');if(!i)return;i.closest('.ed-barwrap').scrollIntoView({block:'center'});i.focus({preventScroll:true})}
d.addEventListener('click',function(e){var a=e.target.closest('#L3 a[data-px*="fLeave"]');if(!a)return;e.preventDefault();e.stopImmediatePropagation();if(H.getAttribute('data-pg')==='home')toLeave();else location.href='./#leave'},true);
if(location.hash==='#leave')addEventListener('load',function(){setTimeout(toLeave,900)});
run();[300,900,2000].forEach(function(t){setTimeout(run,t)});addEventListener('load',run);addEventListener('hashchange',function(){setTimeout(run,100)});
})();
