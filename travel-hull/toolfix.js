/* Travel Hull, tools page: the shared tools read typed numbers and today's rate the same way as the rest of the site.
   The tools themselves live in ../app/, so this sits in front of them. */
(function(){
var d=document,F=window.THFX,BOXES='input[data-amt],input[data-sp-amt],input[data-hf="hours"],input[data-pk-nights]';
var K=window.QFK,baked=K&&K.ratesNow;
if(K)K.ratesNow=function(){var c=F.read();return c?{base:'AUD',time:c.at,rates:c.rates}:baked&&baked()};
/* ask for today's rate as soon as the page opens, so no tool shows an older one than the Money page */
var c0=F.read();if((!c0||Date.now()-c0.at>=12*36e5)&&navigator.onLine!==false)fetch('https://open.er-api.com/v6/latest/AUD').then(function(r){return r.json()}).then(function(j){if(j.result==='success'&&window.QFE&&QFE._draw)QFE._draw()}).catch(function(){});
function dated(){var c=F.read();if(c)return 'Rate dated '+c.time+' (Exchange Rate API)';var r=baked&&baked();return r&&r.time?'Built-in rate dated '+F.day(r.time)+' (Exchange Rate API)':''}
function note(i,t){var row=i.closest('.qft-row')||i.parentNode,n=row.nextElementSibling;if(!n||!n.classList.contains('fx-msg')){if(!t)return;n=d.createElement('div');n.className='muted fx-msg';n.setAttribute('role','alert');row.parentNode.insertBefore(n,row.nextSibling)}n.textContent=t;n.hidden=!t;
  /* no old figures left beside a wrong entry */
  if(i.matches('[data-amt]')){var c=i.closest('.card');[].forEach.call(c.querySelectorAll('.qft-conv,.qft-quick'),function(x){x.hidden=!!t;x.style.display=t?'none':''})}}
function check(i){var zeroOk=i.matches('[data-hf]'),r=F.num(i.value),w=F.why(r,zeroOk);
  if(i.matches('[data-hf]')&&r.blank)w='';
  if(!w&&i.matches('[data-pk-nights]')&&(r.v%1||r.v>60))w='Use a whole number of nights, 1 to 60.';
  if(!w&&i.matches('[data-hf]')&&r.v>48)w='Use 48 hours or less.';
  if(!w&&!r.blank)i.value=String(r.v);
  i.setAttribute('aria-invalid',w?'true':'false');note(i,w);return !w}
/* a wrong entry stops here, so the tool never swaps in a made-up number */
d.addEventListener('change',function(e){var i=e.target;if(i.matches&&i.matches(BOXES)&&!check(i))e.stopPropagation()},true);
d.addEventListener('click',function(e){if(!e.target.closest||!e.target.closest('[data-sp-add]'))return;var i=d.querySelector('input[data-sp-amt]');if(i&&!check(i)){e.stopPropagation();i.focus()}},true);
function paint(){
  [].forEach.call(d.querySelectorAll(BOXES),function(i){if(i.type==='number'){var v=i.value;i.type='text';i.value=v;i.setAttribute('inputmode','decimal')}});
  var box=d.getElementById('toolBox');if(!box)return;var t=dated();if(!t)return;
  [].forEach.call(box.querySelectorAll('.card .muted'),function(s){if(/^(Rates updated|Built-in rates from)/.test(s.textContent)){var off=/offline/.test(s.textContent)?' (offline: saved rate)':'';s.textContent=t+off}});
  var at=box.querySelector('.qft-conv')||box.querySelector('input[data-sp-amt]')||box.querySelector('.qfa-price');
  if(!at||box.querySelector('.fx-date'))return;var card=at.closest('.card');if(!card)return;
  var n=d.createElement('div');n.className='muted fx-date';n.textContent=t;
  if(at.classList.contains('qft-conv'))card.insertBefore(n,at.nextSibling);else card.appendChild(n)}
new MutationObserver(paint).observe(d.documentElement,{childList:true,subtree:true,characterData:true});
paint();
})();
