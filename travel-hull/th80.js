/* Studio Hull, Travel Hull to 80 (option B, Ryan 11 Dec 2026). Look-only helpers:
   1. tag <html data-pg> with the current page so each page gets its own look;
   2. old menu links (index.html#plan) open the real page (index.html#/plan);
   3. no text under 12px; 4. arrow emoji become plain arrows; 5. the small road photo uses its 1280px copy. */
(function(){
  function pg(){var f=(location.pathname.split('/').pop()||'').replace(/\.html$/,'');if(f&&f!=='index'){document.documentElement.setAttribute('data-pg',f);return}var k=new URLSearchParams(location.search).get('p')||'';if(!k){var h=location.hash||'';k=h.indexOf('#/')==0?h.slice(2).split(/[/?]/)[0]:''}document.documentElement.setAttribute('data-pg',k||'home')}
  pg();addEventListener('hashchange',pg);
  var ROUTES={plan:1,ways:1,deals:1,help:1,app:1,faq:1};
  function fix(root){
    root=root||document.body;if(!root)return;
    [].forEach.call(root.querySelectorAll('a[href*="#"]'),function(a){var h=a.getAttribute('href'),m=/^(index\.html)?#\/?([a-z]+)$/.exec(h);if(m&&ROUTES[m[2]])a.setAttribute('href','./?p='+m[2])});
    /* home stays short (rule A1): the trip summary lives on Your plan, the app band on The app */
    var so=document.querySelector('#L3>.q-sorted');if(so&&so.getAttribute('data-pg')!=='plan')so.setAttribute('data-pg','plan');
    var mc=document.querySelector('#L3>.m-cta');if(mc&&mc.getAttribute('data-pg')!=='app')mc.setAttribute('data-pg','app');
    [].forEach.call(root.querySelectorAll('.pgc img[src*="app-mytrip.webp"]'),function(i){i.src=i.src.replace(/app-mytrip\.webp.*/,'airport-phone.webp');i.removeAttribute('srcset')});
    [].forEach.call(root.querySelectorAll('img[src*="card-m-road.webp"]'),function(i){i.src=i.src.replace(/card-m-road\.webp.*/,'trip-road-poster.jpg');i.removeAttribute('srcset')});
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n,list=[];while((n=w.nextNode()))list.push(n);
    list.forEach(function(t){if(/[↗↘↖↙]/.test(t.nodeValue))t.nodeValue=t.nodeValue.replace(/[↗↘↖↙]️?/g,'→');
      var e=t.parentElement;if(e&&t.nodeValue.trim().length>1){var fs=parseFloat(getComputedStyle(e).fontSize);if(fs&&fs<12)e.style.setProperty('font-size','12px','important')}});
  }
  /* rule A1 (no long pages): long lists show their first rows, the rest one tap away */
  function fold(){
    var KEEP=innerWidth<801?5:8;
    [].forEach.call(document.querySelectorAll('main *,#L3 *'),function(box){
      if(box.dataset.thAll||box.closest('nav,header,footer,.chips-row,.pick,.pnav,.ff-rows'))return;
      var kids=[].slice.call(box.children),groups={};
      kids.forEach(function(c){if(!c.className||typeof c.className!=='string'||/th-morebtn/.test(c.className))return;var k=c.tagName+'.'+c.className.replace(/\b(on|sel|active|th-hide|in|rv)\b/g,'').trim();(groups[k]=groups[k]||[]).push(c)});
      Object.keys(groups).forEach(function(k){var g=groups[k];if(g.length<KEEP+3)return;
        var h=0,L={};g.slice(0,8).forEach(function(c){var r=c.getBoundingClientRect();h=Math.max(h,r.height);L[Math.round(r.left)]=1});if(h<56)return;var cols=Object.keys(L).length;if(cols>2||g.length<KEEP*cols+3)return;
        g.forEach(function(c,i){c.classList.toggle('th-hide',i>=KEEP*cols)});
        var last=g[g.length-1],btn=box.querySelector(':scope>.th-morebtn');
        if(!btn){btn=document.createElement('button');btn.type='button';btn.className='th-morebtn';btn.addEventListener('click',function(){box.dataset.thAll='1';[].forEach.call(box.querySelectorAll(':scope>.th-hide'),function(c){c.classList.remove('th-hide')});btn.remove()})}
        var nh=g.filter(function(c){return c.classList.contains('th-hide')}).length;btn.textContent=(nh?'Show '+nh+' more':'Show all '+g.length)+' \u2192';if(btn.previousElementSibling!==last)last.after(btn)});
    });
  }
  var q=0;function later(){if(q)return;q=setTimeout(function(){q=0;try{fix()}catch(e){}try{fold()}catch(e){}},120)}
  if(document.readyState!=='loading')later();else document.addEventListener('DOMContentLoaded',later);
  addEventListener('load',later);addEventListener('hashchange',function(){setTimeout(later,300)});
  new MutationObserver(later).observe(document.documentElement,{childList:true,subtree:true});
})();
