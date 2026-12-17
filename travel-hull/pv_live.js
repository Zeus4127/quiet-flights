// Moves the live page's working features (filled by the live engine) into the new design
(function(){
var $=function(s){return document.querySelector(s)};
function mv(sel,dest){var el=$(sel);if(el&&dest)dest.appendChild(el);return el}
var plan=$('[data-live="plan"] .qwrap')||$('[data-live="plan"] .wrap'),deals=$('[data-live="deals"]');
if(plan){var box=document.createElement('div');box.className='livebox';plan.appendChild(box);
 var ch=$('#plan .chosen');if(ch)box.appendChild(ch);mv('#timeline',box);mv('#filters',box);mv('#steps',box);}
if(deals){var b2=document.createElement('div');b2.className='livebox';deals.appendChild(b2);
 var h=document.createElement('h3');h.className='lbh';h.textContent='Sort the list, set a distance, or see the best month to go';b2.appendChild(h);
 mv('#dlSort',b2);var km=$('#deals .eatkm');if(km)b2.appendChild(km);mv('#dlCharts',b2);mv('#dlNote',b2);}
})();
(function(){var L=document.getElementById('L3');function f(){document.body.classList.toggle('below',L&&L.getBoundingClientRect().top<80)}addEventListener('scroll',f,{passive:true});f()})();
// round 7: make every control in the new half real
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
function put(k,sels){var d=$('[data-live="'+k+'"]');if(!d)return;sels.forEach(function(s){var e=$(s);if(e)d.appendChild(e)})}
function reloc(){put2('dchips',['#dlCity','#dlChips']);put2('dsum',['#dlSum','#dlStatus']);put2('dlikes',['#dlLikes']);put2('dfil',['#dlFilters']);put2('dlist',['#dlList']);put2('dmore',['#dlMore']);
 var pb=$('[data-live="plan"] .livebox');if(pb){['#timeline','#filters','#steps'].forEach(function(s){var e=$(s);if(e&&!e.closest('#L3'))pb.appendChild(e)})}
 var db=$('[data-live="deals"] .livebox');if(db){['#dlSort','#deals .eatkm','#dlCharts','#dlNote'].forEach(function(s){var e=$(s);if(e&&!e.closest('#L3'))db.appendChild(e)})}}
function put2(k,sels){var d=$('[data-live="'+k+'"]');if(!d)return;sels.forEach(function(s){var e=$(s);if(e&&!e.closest('#L3'))d.appendChild(e)})}
reloc();var ob=$('#oldBelow');if(ob){var tm;new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(reloc,30)}).observe(ob,{childList:true,subtree:true})}
// proxy: a new-design control clicks the real live control
function tgt(px){var t=null;px.split(',').some(function(s){try{t=document.querySelector(s.trim())}catch(e){}return t&&!t.closest('#L3 [data-px]')});return t}
function sync(){$$('#L3 [data-sync]').forEach(function(el){var t=tgt(el.getAttribute('data-px'));if(t){var on=t.getAttribute('aria-pressed')=='true'||t.classList.contains('on')||t.classList.contains('done')||t.getAttribute('aria-checked')=='true';el.classList.toggle('on',on);if(el.getAttribute('aria-pressed')!=String(on))el.setAttribute('aria-pressed',on)}})}
function need(px){var t=tgt(px);if(!t&&/data-(way|fav)/.test(px)){var o=document.querySelector('[data-open-all]');if(o){o.click();t=tgt(px);var d=document.querySelector('#allWays');if(d&&d.open&&!/data-way/.test(px))setTimeout(function(){d.close()},0)}}return t}
document.addEventListener('click',function(e){var el=e.target.closest('#L3 [data-px]');if(!el)return;e.preventDefault();e.stopPropagation();var t=need(el.getAttribute('data-px'));if(t){t.click();}
 if(el.hasAttribute('data-goplan')){var w=$('#allWays');if(w&&w.open)w.close();if(window.THgo)THgo('plan');$$('#L3 [data-goplan]').forEach(function(b){b.firstChild.textContent=b==el?'Your plan ':'Plan this trip '})}
 setTimeout(sync,60);setTimeout(sync,400);setTimeout(sync,1000)},true);
new MutationObserver(function(){clearTimeout(window.__sy);window.__sy=setTimeout(sync,50)}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['aria-pressed','class']});
setTimeout(sync,300);setTimeout(sync,1500);
// doNow + CTA buttons
$$('#L3 .qnow .btn').forEach(function(b){var t=b.textContent;if(/leaving date/i.test(t))b.setAttribute('data-px','[data-focus="fLeave"]');else if(/best of/i.test(t))b.href='#dealsQ';else if(/wrong/i.test(t))b.setAttribute('data-px','[data-guide="6"]')});
var g=$('#get');if(g){var as=$$('a',g);$$('#L3 .m-cta .btn').forEach(function(b,i){if(as[i]){b.href=as[i].getAttribute('href')}})}
var dq=$('#L3 .q-deals');if(dq)dq.id='dealsQ';
// header, footer and bar links go to the new sections

// searches
function filt(inp,items,txt){inp.addEventListener('input',function(){var v=inp.value.trim().toLowerCase();items().forEach(function(c){c.style.display=!v||txt(c).toLowerCase().indexOf(v)>-1?'':'none'})})}
var ws=$('#L3 [data-wsearch]');if(ws)filt(ws,function(){return $$('#L3 .wc')},function(c){return c.textContent+' '+c.dataset.name});
var fs=$('#L3 .q-faq .srch input');if(fs)filt(fs,function(){return $$('#L3 .qfaq details')},function(c){return c.textContent});
})();
(function(){function fix(){[].forEach.call(document.querySelectorAll('#dlSum>div'),function(d){var b=d.querySelector('b');d.style.display=b&&b.textContent.trim()=='?'?'none':''})}var s=document.getElementById('dlSum');if(s){new MutationObserver(fix).observe(s,{childList:true,subtree:true,characterData:true});fix()}})();
(function(){document.addEventListener('click',function(e){var b=e.target.closest('#L3 [data-wprev],#L3 [data-wnext]');if(!b)return;var wc=document.querySelector('#L3 [data-wc]'),n=document.querySelectorAll('#L3 .wc').length;var step=(wc.offsetHeight-innerHeight)/(n-1);window.scrollBy({top:(b.hasAttribute('data-wnext')?1:-1)*step,behavior:'smooth'})})})();
// footer: real legal pages, data sources, paid-link note
(function(){var f=document.querySelector('footer .wrap');if(!f||f.querySelector('.ftx'))return;var d=document.createElement('div');d.className='ftx';d.innerHTML='<nav aria-label="About and legal"><a href="../privacy.html">Privacy</a><a href="../terms.html">Terms</a><a href="credits.html">Photo credits</a><a href="../app/">Open the app</a></nav><p><b>How it\'s free:</b> no account and no ads. We don\'t earn from any link yet; if that changes, paid links will be marked. <b>Data:</b> official airline statistics, Open-Meteo, OpenStreetMap, Wikidata and an exchange-rate feed. Your trip stays on your phone.</p>';f.appendChild(d)})();
// round 11: hide filler stat, Hopper-style "book now or wait" verdict on the quiet-month chart
(function(){function fix(){[].forEach.call(document.querySelectorAll('#dlSum>div'),function(d){var b=d.querySelector('b');if(b&&/^AUD$|^\?$/.test(b.textContent.trim()))d.style.display='none'});
 var c=document.querySelector('#L3 .dchart');if(c&&!c.querySelector('.verdict')){var a=c.querySelector('.ans b');var v=document.createElement('span');v.className='verdict';v.textContent='Book now or wait?';c.insertBefore(v,c.firstChild)}}
 var s=document.getElementById('dlSum');if(s)new MutationObserver(fix).observe(s,{childList:true,subtree:true});var ch=document.getElementById('dlCharts');if(ch)new MutationObserver(fix).observe(ch,{childList:true});fix()})();
