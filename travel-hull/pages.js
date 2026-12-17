// Travel Hull: real pages. Home keeps the sunrise flight; every other part gets its own page (#/plan, #/ways, ...)
(function(){
function q(s,r){return (r||document).querySelector(s)}
function qa(s,r){return [].slice.call((r||document).querySelectorAll(s))}
var L=q('#L3');if(!L)return;
var PG={home:['q-sorted','q-pages','m-cta'],plan:['q-planhead','stk'],ways:['q-terra','q-ways'],deals:['q-deals'],help:['q-kit'],app:['q-break','m-parts','m-cta'],faq:['q-faq'],granite:['q-gb']};
var T0={plan:['Your plan','Your trip in 6 steps','Each step has its own tools. Open one to see what to do now.','#1D5569'],ways:['Every way to travel','Every way to travel, fitted to you','Who is going, what you like and how you travel. Everything else fits.','#1D5569'],deals:['Deals','Every deal, ranked','Pick a place. We rank each deal by what it\u2019s worth to you and link you straight to it.','#12313B'],help:['Help','When it goes wrong','True cost, your rights, a complaint ready to send and flight status.','#1D5569'],app:['The app','Your trip on your phone','Free, works with no signal, nothing to sign up for.','#1D5569'],faq:['Questions','The detail, for people who want it','How it works, what it costs and where the data comes from.','#12313B'],granite:['Granite Belt','Granite Belt: what\u2019s open, what\u2019s on','Every cellar door, farm, walk and event around Stanthorpe in Queensland, with opening hours checked against official listings where they publish them.','#12313B']};
qa('section',L).forEach(function(s){if(s.parentNode!==L)return;var pg=[];for(var k in PG)if(PG[k].some(function(c){return s.classList.contains(c)}))pg.push(k);s.setAttribute('data-pg',pg.join(' ')||'home')});
var T=T0,M='m/';
var X={plan:['step-1-before-800.webp','Before you go',[['6','steps, door to door'],['17','ways to travel'],['A$0','to use, ever']]],
ways:['hero-k-road-1.jpg','Coastal road trip',[['17','ways to travel'],['21','things to do'],['14','kinds of traveller']]],
deals:['au-dinner.webp','Dinner out in Sydney',[['Top 3','best value first'],['A$0','booking fee from us'],['Direct','to the seller']]],
help:['step-6-trouble-800.webp','Delays, refunds, lost bags',[['5','common problems'],['1 tap','complaint letter'],['Official','consumer rules, in plain words']]],
app:['airport-phone.webp','Your plan, offline at the airport',[['0','sign-ups'],['Offline','no signal needed'],['Free','Android and web']]],
granite:['au-granite.webp','The Pyramids, Girraween National Park',[[String(window.THgb?THgb.venues.length:31),'places to go'],[String(window.THgb?THgb.events.filter(function(e){return e.to>=new Date().toISOString().slice(0,10)}).length:7),'events on or coming up'],[String(window.THgb?THgb.loops.length:3),'ready-made trips']]],
faq:['au-apostles.webp','Twelve Apostles, Great Ocean Road',[['Plain','answers'],['A$0','what it costs'],['Open','where data comes from']]]};
var IN={deals:['Most deal sites put first whoever pays them most. We don\u2019t earn from these links, so the list is ranked one way only: what it\u2019s worth to you. Money off comes first.','Pick your place below and the best three come first, with the map, the reviews and the seller one tap away. You book with them, not us.'],
help:['Delays, lost bags and cancelled rooms happen on a lot of trips. Most people never claim what they are owed.','This page works out the real price before you book, tells you your rights in plain words, writes the complaint for you and checks your flight.']};
var hd=document.createElement('section');hd.className='q-phead';hd.className='q-phead';hd.innerHTML='<div class="qwrap phg"><div class="pht"><nav class="crumb"><a href="./">Home</a><span>/</span><b></b></nav><h1 class="qmega"></h1><p class="qlead"></p><div class="pstat"></div></div><figure class="phf"><img alt="" decoding="async"><figcaption></figcaption></figure></div><div class="qwrap"><nav class="pnav" aria-label="Pages"></nav></div>';L.insertBefore(hd,L.firstChild);
var order=['plan','ways','deals','help','app','granite','faq'];
q('.pnav',hd).innerHTML=order.map(function(k){return '<a href="'+U(k)+'" data-k="'+k+'">'+T[k][0]+'</a>'}).join('');
var nx=document.createElement('section');nx.className='q-next';nx.innerHTML='<div class="qwrap"><a class="nxa" href="./"><img alt="" loading="lazy"><span class="nxt"><small>Next page</small><b></b><em></em></span><i aria-hidden="true">&rarr;</i></a></div>';L.appendChild(nx);
var intro=document.createElement('section');intro.className='q-intro';intro.innerHTML='<div class="qwrap"><p class="qi1"></p><p class="qi2"></p></div>';hd.parentNode.insertBefore(intro,hd.nextSibling);
var nav=q('header .nav');if(nav)nav.innerHTML='<a href="?p=plan">Your plan</a><a href="?p=ways">Ways</a><a href="?p=deals">Deals</a><a href="?p=help">Help</a><a href="?p=app">The app</a><a class="nx3" href="flights.html">Flights</a><a class="nx3" href="weather.html">Weather</a><a class="nx3" href="money.html">Money</a><details class="nmore"><summary>More</summary><div><a href="flights.html">Flights</a><a href="weather.html">Weather</a><a href="money.html">Money</a><a href="?p=granite">Granite Belt</a><a href="?p=faq">Questions</a><a href="tools.html">All tools</a></div></details>';
document.addEventListener('click',function(e){var d=q('header .nmore');if(d&&d.open&&!e.target.closest('.nmore'))d.open=false});
var fn=q('footer nav[aria-label="Footer"]');if(fn)fn.innerHTML='<a href="?p=plan">Your plan</a><a href="?p=ways">Every way</a><a href="?p=deals">Deals</a><a href="?p=help">Help</a><a href="?p=app">The app</a><a href="?p=granite">Granite Belt</a><a href="?p=faq">Questions</a><a href="trip.html">Day by day</a><a href="tools.html">Tools</a><a href="flights.html">Flights</a><a href="weather.html">Weather</a><a href="money.html">Money</a>';
var lg=q('header .logo');if(lg)lg.setAttribute('href','./');
function U(k){return !k||k=='home'?'./':'?p='+k}
var OLD={'#plan':'plan','#ways':'ways','#deals':'deals','#faq':'faq','#get':'app','#dealsQ':'deals','#kitQ':'help'};
function go(){var h=location.hash,k=new URLSearchParams(location.search).get('p')||(h.indexOf('#/')==0?h.slice(2):'')||'home';if(!PG[k])k='home';document.body.setAttribute('data-page',k);
 qa('header .nav a').forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==U(k))});
 if(k!='home'){var t=T[k];q('.crumb b',hd).textContent=t[0];q('h1',hd).textContent=t[1];q('.qlead',hd).textContent=t[2];hd.style.setProperty('--pc',t[3]);
  var x=X[k];var im=q('.phf img',hd);im.src=M+x[0];q('.phf figcaption',hd).textContent=x[1];
  q('.pstat',hd).innerHTML=x[2].map(function(v){return '<span><b>'+v[0]+'</b><small>'+v[1]+'</small></span>'}).join('');
  if(k=='faq'){var n=qa('#L3 .q-faq details').length;if(n)q('.pstat span b',hd).textContent=n}
  intro.hidden=!IN[k];if(IN[k]){q('.qi1',intro).textContent=IN[k][0];q('.qi2',intro).textContent=IN[k][1];intro.style.setProperty('--pc',t[3])}
  var hn=q('header .nmore');if(hn)hn.open=false;
  qa('.pnav a',hd).forEach(function(a){a.classList.toggle('on',a.getAttribute('data-k')==k)});var n=order[(order.indexOf(k)+1)%order.length];q('.nxa',nx).setAttribute('href',U(n));q('.nxa b',nx).textContent=T[n][1];q('.nxa em',nx).textContent=T[n][2];q('.nxa img',nx).src=M+X[n][0];nx.style.setProperty('--pc',T[n][3]);document.title=t[0]+' - Travel Hull'}
 else document.title='Travel Hull';
 window.scrollTo({top:0,behavior:'instant'});setTimeout(function(){dispatchEvent(new Event('resize'));dispatchEvent(new Event('scroll'))},60)}
addEventListener('hashchange',go);
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a||a.closest('dialog')||a.hasAttribute('data-focus'))return;var h=a.getAttribute('href');if(h in OLD){e.preventDefault();e.stopImmediatePropagation();location.href=U(OLD[h])}},true);
window.THgo=function(k){location.href=U(k)};
document.addEventListener('click',function(e){var b=e.target.closest('[data-fcat]');if(!b)return;var c=b.getAttribute('data-fcat');qa('#L3 .fcat').forEach(function(x){x.classList.toggle('on',x===b)});qa('#L3 .qfaq details').forEach(function(d){d.hidden=!!c&&d.getAttribute('data-cat')!=c})});
go();
})();
