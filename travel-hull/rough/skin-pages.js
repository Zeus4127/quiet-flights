/* Coastal magazine: small helpers for every page except Home, Your plan and Deals. */
(function(){
var d=document,H=d.documentElement;H.classList.add('ed');
var file=(location.pathname.split('/').pop()||'').replace(/\.html$/,'');
/* one deep colour band on each separate page */
var BAND={weather:['#wApps',''],money:['#mPlaces','ed-blue'],trip:['#best','ed-blue'],tools:['.tdir',''],credits:['main.pg .panel:nth-of-type(2)',''],flights:['#thFly ~ .panel, .ff-two','']};
function fix(){
  [].forEach.call(d.querySelectorAll('a[href="../privacy.html"],a[href="../terms.html"]'),function(a){a.setAttribute('href',a.getAttribute('href').replace('../','./'))});
  var g=d.querySelector('header.top .wrap>a.btn.gold');if(g&&d.querySelector('main.pg'))g.setAttribute('href','index.html?p=app');
  var b=BAND[file];if(b&&file!=='flights'){var e=d.querySelector(b[0]);if(e&&!e.classList.contains('ed-bandc')){e.classList.add('ed-bandc');if(b[1])e.classList.add(b[1])}}
}
fix();[400,1200,2500].forEach(function(t){setTimeout(fix,t)});addEventListener('load',fix);
})();
/* Readable tool kit: the tools were made for a dark panel and now sit on sand. Any words that are too faint for the colour behind them
   are darkened (or lightened on a dark patch) just enough to read, keeping their own colour family. */
(function(){
var d=document;
function rgb(c){var m=(c||'').match(/[\d.]+/g);return m?{r:+m[0],g:+m[1],b:+m[2],a:m.length>3?+m[3]:1}:null}
function lum(c){function f(x){x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)}return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)}
function ratio(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function back(el){while(el&&el.nodeType===1){var c=rgb(getComputedStyle(el).backgroundColor);if(c&&c.a>.5)return c;var bi=getComputedStyle(el).backgroundImage;if(bi!=='none'&&(/url\(/.test(bi)||/rgb\(|rgba\([^)]*,\s*(0?\.[5-9]\d*|1)\)/.test(bi)))return null;el=el.parentElement}return {r:245,g:240,b:229,a:1}}
function mix(c,t,k){return {r:Math.round(c.r+(t.r-c.r)*k),g:Math.round(c.g+(t.g-c.g)*k),b:Math.round(c.b+(t.b-c.b)*k)}}
var INK={r:20,g:51,b:42},WH={r:255,g:255,b:255};
function run(){[].forEach.call(d.querySelectorAll('.toolbox, #qft'),function(box){
 [].forEach.call(box.querySelectorAll('*'),function(el){
  if(el.offsetParent===null&&getComputedStyle(el).position!=='fixed')return;
  var own=false;for(var n=el.firstChild;n;n=n.nextSibling)if(n.nodeType===3&&n.nodeValue.trim()){own=true;break}
  if(!own&&!/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName))return;
  var cs=getComputedStyle(el),c=rgb(cs.color),b=back(el);if(!c||!b||c.a===0)return;
  var need=(parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.6&&+cs.fontWeight>=700))?3:4.5;
  if(ratio(c,b)>=need)return;
  var t=lum(b)>.18?INK:WH,k=0,m=c;while(k<1&&ratio(m,b)<need){k+=.1;m=mix(c,t,Math.min(k,1))}
  el.style.setProperty('color','rgb('+m.r+','+m.g+','+m.b+')','important')})})}
var q=0;function later(){if(q)return;q=setTimeout(function(){q=0;run()},150)}
function start(){run();if(window.MutationObserver)[].forEach.call(d.querySelectorAll('.toolbox, #qft'),function(box){new MutationObserver(later).observe(box,{childList:true,subtree:true})});
 d.addEventListener('click',function(){setTimeout(run,60)},true)}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',function(){setTimeout(start,300)});else setTimeout(start,300);
})();
