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
