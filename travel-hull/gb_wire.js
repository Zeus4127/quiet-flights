/* Travel Hull: Granite Belt page. Data: gb_data.js (window.THgb). Runs before pages.js so the section gets its own ?p=granite page.
   Look: option B palette (moss #4C6A35, lagoon #17727A, persimmon #E07B3E, petrol #1D5569, flight yellow #FFD36E) on sand, compact cards, no rank numbers. */
(function(){
var G=window.THgb,L=document.getElementById('L3');if(!G||!L)return;
var DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],DK=['sun','mon','tue','wed','thu','fri','sat'];
var CAT={wine:'Winery',beer:'Brewery',food:'Food and farm',outdoors:'Outdoors',market:'Market',art:'Art',history:'History',town:'Town'};
var FIL=[['all','All'],['now','Open now'],['montue','Open Mon and Tue'],['wine','Wine and beer'],['food','Food and farms'],['outdoors','Outdoors'],['market','Markets'],['culture','Art and history']];
function nd(x){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(x||'');return m?(+m[3])+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+m[2]-1]+' '+m[1]:x}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function t12(h){if(!h)return '';var p=h.split(':'),n=+p[0],m=p[1];return (n%12||12)+(m!=='00'?':'+m:'')+(n<12?'am':'pm')}
function now(){var d=new Date(),loc=new Date(d.toLocaleString('en-US',{timeZone:'Australia/Brisbane'}));
 var day=new Date(Date.UTC(loc.getFullYear(),loc.getMonth(),loc.getDate()));return {d:day,hm:('0'+loc.getHours()).slice(-2)+':'+('0'+loc.getMinutes()).slice(-2)}}
var PH={'12-25':'Christmas Day','12-26':'Boxing Day','01-01':"New Year's Day",'01-26':'Australia Day'},GFD=['2027-03-26','2028-04-14'];
function hol(d){var s=d.toISOString().slice(0,10);return PH[s.slice(5)]||(GFD.indexOf(s)>=0?'Good Friday':'')}
function dm(s){var d=new Date(s+'T00:00:00Z');return DAYS[d.getUTCDay()].slice(0,3)+' '+d.getUTCDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()]}
function why(v,d){var s=d.toISOString().slice(0,10),i,w=week(v,d);
 if(v.shut)for(i=0;i<v.shut.length;i++)if(s>=v.shut[i][0]&&s<=v.shut[i][1]){var e=new Date(v.shut[i][1]+'T00:00:00Z');e.setUTCDate(e.getUTCDate()+1);
  for(var k=0;k<14&&G.isOpen(v.id,e)===false;k++)e.setUTCDate(e.getUTCDate()+1);return 'Closed until '+dm(v.shut[i][1])+', back '+dm(e.toISOString().slice(0,10))}
 var h=hol(d),c=v.closed||[],key={"Christmas Day":'christmas','Boxing Day':'boxing',"New Year's Day":'newyear','Good Friday':'goodfriday'}[h];
 if(h&&key&&c.indexOf(key)>=0)return 'Closed for '+h+(w?'. Usually '+w.charAt(0).toLowerCase()+w.slice(1):'');
 if(v.season&&!(hrs(v,d)[DK[d.getUTCDay()]]))return w;
 if(v.season)return 'Out of season';
 return w}
function today(v,N){
 if(!v.ok||!v.hours)return {b:'Hours not confirmed',s:'Check before you drive'};
 var PHd=hol(N.d);
 if(v.hours==='always')return PHd?{b:'Roadside stop',s:'Nothing published for '+PHd+', so check'}:{b:'Always open',s:'Roadside stop'};
 if(v.hours==='daylight')return PHd?{b:'Daylight hours',s:'Nothing published for '+PHd+', so check'}:{b:'Daylight hours',s:'Open every day'};
 if(v.hours==='booking')return {b:'Booking only',s:'Booked nights'};
 var o=G.isOpen(v.id,N.d);
 if(v.hours==='2nd-sunday')return o?{b:t12(v.time[0])+' to '+t12(v.time[1]),s:'On today'}:{b:'2nd Sunday',s:t12(v.time[0])+' to '+t12(v.time[1])};
 if(o===false)return {b:'Closed today',s:why(v,N.d)};
 var H=hrs(v,N.d),h=H[DK[N.d.getUTCDay()]];var on=G.isOpen(v.id,N.d,N.hm);
 if(G.unconfirmedDay(v,N.d))return {b:'Check before you go',s:'Today’s hours not confirmed'};
 if(!h)return {b:'Check before you go',s:week(v,N.d)};
 if(!h[1])return {b:'Check before you go',s:'Opens '+t12(h[0])+', closing time not listed'};
 return {b:(on?'Open now':'Today')+', '+t12(h[0])+(h[1]?' to '+t12(h[1]):''),s:week(v,N.d)}}
function hrs(v,d){var H=v.hours;if(v.alt&&d){var s=d.toISOString().slice(0,10);for(var j=0;j<v.alt.length;j++)if(s>=v.alt[j][0]&&s<=v.alt[j][1])H=v.alt[j][2]}return H}
function week(v,d){var H=hrs(v,d||now().d);if(typeof H!=='object'||!H)return '';var open=DK.filter(function(k){return H[k]});
 if(open.length===7)return 'Open every day';var shut=DK.filter(function(k){return !H[k]}).map(function(k){return DAYS[DK.indexOf(k)].slice(0,3)});return 'Closed '+shut.join(', ')}
function stc(b){return /^Open now/.test(b)||/^Always/.test(b)||/^On today/.test(b)?'on':/^Closed|closed today/.test(b)?'off':/not confirmed|^Check/.test(b)?'unk':'mid'}
function card(ty,h3,wh,wt,svS,svB,href,cat){return '<li class="gb-card" data-cat="'+esc(cat||'')+'"><span class="gb-ty">'+esc(ty)+'</span><h3>'+esc(h3)+'</h3><p class="gb-wh">'+esc(wh)+(wt?' · '+esc(wt):'')+'</p><p class="gb-st" data-st="'+stc(svB)+'"><b>'+esc(svB)+'</b>'+(svS?'<small>'+esc(svS)+'</small>':'')+'</p>'+(href?'<a class="gb-go" href="'+esc(href)+'" target="_blank" rel="noopener">Official listing →</a>':'')+'</li>'}
function evrow(e){var a=new Date(e.from+'T00:00:00Z'),M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];var when=e.from===e.to?fmt(e.from):fmt(e.from)+' to '+fmt(e.to);
 return '<li class="gb-ev'+(e.ok?'':' gb-unk')+'"><span class="gb-date"><b>'+a.getUTCDate()+'</b>'+M[a.getUTCMonth()]+'</span><div><h3>'+esc(e.n)+'</h3><p>'+esc(e.where)+' · '+esc(when)+(e.time?' · '+esc(e.time):'')+(e.ok?'':' · check exact dates with the host')+'</p>'+(e.note?'<p class="gb-evn">'+esc(e.note)+'</p>':'')+(e.src?'<a class="gb-go" href="'+esc(e.src)+'" target="_blank" rel="noopener">Official listing →</a>':'')+'</div></li>'}
function fold(html,n,key){var m=html.match(/<li class="gb-(card|ev)/g)||[];if(m.length<=n)return html;var i=0;html=html.replace(/<li class="gb-(card|ev)/g,function(x,k){i++;return i>n?'<li data-gbx hidden class="gb-'+k:x});return html+'<button type="button" class="gb-more" data-gbmore="'+key+'">Show all '+m.length+'</button>'}
function venues(f){var N=now(),ids=f==='now'?G.open(N.d,N.hm).map(function(v){return v.id}):f==='montue'?G.openMonTue(N.d).map(function(v){return v.id}):null;
 var list=G.venues.filter(function(v){if(ids)return ids.indexOf(v.id)>=0;if(f==='all')return true;if(f==='wine')return v.cat==='wine'||v.cat==='beer';if(f==='culture')return v.cat==='art'||v.cat==='history'||v.cat==='town';return v.cat===f});
 if(!list.length)return '<p class="muted">Nothing confirmed open right now. Try another filter.</p>';
 return '<ol class="gb-grid">'+list.map(function(v){var t;try{t=today(v,N)}catch(e){t={b:'Check before you go',s:'Hours not shown'}}return card(CAT[v.cat]||v.cat,v.n,v.area,v.note,t.s,t.b,v.src,v.cat)}).join('')+'</ol>'}
function fmt(s){var d=new Date(s+'T00:00:00Z');return d.getUTCDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()]}
function events(){var N=now(),from=N.d.toISOString().slice(0,10);var ev=G.events.filter(function(e){return e.to>=from}).sort(function(a,b){return a.from<b.from?-1:1});
 return '<ol class="gb-evs">'+ev.map(evrow).join('')+'</ol>'}
function loops(){var N=now(),d=N.d;return '<ol class="gb-grid gb-loops">'+G.loops.map(function(l,i){var st=G.loopCheck(l.id,d),shut=st.filter(function(s){return s.open===false}),unk=st.filter(function(s){return s.open===null});
 var wt=st.map(function(s){return s.n.replace(/,.*$/,'')}).join(' → ');var b=shut.length?shut.length+' closed today':unk.length?'Check '+unk.length+' stop'+(unk.length>1?'s':''):'All open today';
 return card(/^\s*[2-9] days/i.test(l.n)?'Short break':'Day trip',l.n,shut.length?'Closed today: '+shut.map(function(s){return s.n}).join(', '):st.length+' stops',wt,DAYS[d.getUTCDay()],b,null,'loop')}).join('')+'</ol>'}
var N=now(),openN=G.open(N.d,N.hm).length,evN=G.events.filter(function(e){return e.to>=N.d.toISOString().slice(0,10)}).length,okN=G.venues.filter(function(v){return v.ok}).length;
var s=document.createElement('section');s.className='q-sec q-teal q-gb';
s.innerHTML='<div class="qwrap"><span class="qlab">'+G.lead+'</span><h2 class="qmega">What’s open,<br>what’s on.</h2>'+
 '<div class="gb-head"><h3 class="gb-h">Places to go</h3><p class="gb-stats"><span><b>'+openN+'</b> open right now</span><span><b>'+okN+' of '+G.venues.length+'</b> with hours checked</span></p></div>'+
 '<div class="gb-chips" role="group" aria-label="Show">'+FIL.map(function(f,i){return '<button type="button" class="gb-chip" data-gbf="'+f[0]+'" aria-pressed="'+(i===0)+'">'+f[1]+'</button>'}).join('')+'</div>'+
 '<div data-gb="venues">'+fold(venues('all'),6,'venues')+'</div>'+
 '<div class="gb-two"><div><div class="gb-head"><h3 class="gb-h">On now and coming up</h3><p class="gb-stats"><span><b>'+evN+'</b> events on now or coming up</span></p></div><div data-gb="events">'+fold(events(),4,'events')+'</div></div>'+
 '<div><div class="gb-head"><h3 class="gb-h">Ready-made trips</h3></div><div data-gb="loops">'+loops()+'</div></div></div>'+
 '<p class="gb-foot">'+esc(G.weather)+' '+esc(G.footnote)+' Hours checked '+esc(nd(G.checked))+'.</p></div>';
/* page routing only (mirrors v2.css for the other pages): show this section on ?p=granite, and drop its own label and heading there because the page header already shows them */
var st=document.createElement('style');st.textContent='body[data-page=granite] #L3 [data-pg~=granite]{display:block}body[data-page=granite] #L3 .q-gb>.qwrap>.qlab,body[data-page=granite] #L3 .q-gb>.qwrap>h2{display:none!important}body #L3 .q-gb [data-gbmore][hidden],body #L3 .q-gb [data-gbx][hidden]{display:none!important}';document.head.appendChild(st);
var cta=L.querySelector(':scope > .m-cta');L.insertBefore(s,cta||null);
s.addEventListener('click',function(e){var b=e.target.closest('[data-gbf]');if(!b)return;[].forEach.call(s.querySelectorAll('[data-gbf]'),function(x){x.setAttribute('aria-pressed',x===b)});s.querySelector('[data-gb="venues"]').innerHTML=fold(venues(b.getAttribute('data-gbf')),6,'venues')});
s.addEventListener('click',function(e){var b=e.target.closest('[data-gbmore]');if(!b)return;var box=s.querySelector('[data-gb="'+b.getAttribute('data-gbmore')+'"]');[].forEach.call(box.querySelectorAll('[data-gbx]'),function(li){li.hidden=false});b.hidden=true});
window.THgbWire={venues:venues,events:events,loops:loops};
})();
