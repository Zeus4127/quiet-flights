// Travel Hull toolkit: describe-your-trip, true cost, rights + complaint letter, flight status
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var K=$('#kitQ');if(!K)return;
function live(sel){try{return document.querySelector(sel)}catch(e){return null}}
function press(sel,on){var t=live(sel);if(!t)return false;var is=t.getAttribute('aria-pressed')=='true';if(on===undefined||is!=on)t.click();return true}
// 01 describe it
var DEST={goldcoast:/gold coast|theme park|surfers/,sunshinecoast:/sunshine coast|mooloolaba/,noosa:/noosa/,byron:/byron/,cairns:/cairns|reef|rainforest/,whitsundays:/whitsunday|island|sailing/,bali:/bali/,nadi:/fiji|nadi/,phuket:/phuket|thailand/,tokyo:/tokyo|japan/,queenstown:/queenstown|snow|ski|new zealand|nz/,hobart:/hobart|tasmania|tassie/};
var BEACH=/beach|swim|surf|sun\b|tropical/;
var WHO={family_young_kids:/kid|child|family|toddler/,couples_honeymoon:/honeymoon|couple|for two|partner|romantic/,solo:/\bsolo\b|alone|by myself/,group_friends:/friends|group|mates/,seniors:/senior|retire|parents|older/,school_leavers:/schoolies|school leaver/,disability_mobility:/wheelchair|mobility|disab/,pet:/\bdog\b|\bpet\b|\bcat\b/,budget:/budget|cheap|save money|low cost/,luxury:/luxury|five star|5 star|splurge/,business:/business|work trip|conference/,working_holiday:/working holiday/,volunteering:/volunteer/,medical_dental:/medical|dental|surgery/};
var WAY={plane:/\bfly\b|flight|plane/,road:/road trip|drive|driving|\bcar\b/,caravan:/caravan/,campervan:/campervan|camper|motorhome/,cruise:/\bcruise\b(?! river)/,river:/river cruise/,train:/\btrain\b|rail/,sleeper:/sleeper/,coach:/coach|\bbus\b/,ferry:/ferry/,hiking:/hike|hiking|walk/,cycling:/cycl|bike ride|bicycle/,motorbike:/motorbike|motorcycle/,outback:/outback|4wd|4x4/,camping:/camping|tent/,backpacking:/backpack/};
var ACT={fishing:/fish/,surfing:/surf/,snow:/snow|ski/,diving:/div|snorkel/,golf:/golf/,hiking:/hike|hiking/,cycling:/cycl|mountain bik/,boating:/kayak|boat/,themeparks:/theme park|rides/,foodwine:/food|wine|eat|restaurant/,events:/festival|concert|event/,beach:/beach|relax/,wildlife:/wildlife|animal|nature|koala/,adventure:/adventure|thrill|skydiv/,history:/history|sights|museum/,nightlife:/nightlife|bars|clubs/,shopping:/shop/,wellness:/spa|wellness/,photo:/photo/};
var MON=['january','february','march','april','may','june','july','august','september','october','november','december'];
function names(sel,keys){return keys.map(function(k){var t=live(sel.replace('%',k));return t?t.textContent.replace(/[^\w\s',&-]/g,'').replace(/\s+\d+$/,'').trim():k})}
function ask(txt){var q=' '+txt.toLowerCase()+' ',got=[];
 var d=null;for(var k in DEST)if(DEST[k].test(q)){d=k;break}if(!d&&BEACH.test(q))d='goldcoast';
 var who=[];for(var w in WHO)if(WHO[w].test(q))who.push(w);
 var way=null;['river','sleeper','campervan','caravan','cruise','motorbike','outback','cycling','hiking','camping','backpacking','ferry','coach','train','road','plane'].some(function(k){if(WAY[k].test(q)){way=k;return true}});
 var acts=[];for(var a in ACT)if(ACT[a].test(q))acts.push(a);
 var mon=null;MON.forEach(function(m,i){if(q.indexOf(m)>-1||q.indexOf(' '+m.slice(0,3)+' ')>-1)mon=i});
 if(way){var o=live('[data-open-all]');if(!live('[data-way="'+way+'"]')&&o){o.click();var dl=live('#allWays');}var t=live('#allWays [data-way="'+way+'"]')||live('[data-way="'+way+'"]');if(t){t.click();got.push(names('#allWays [data-way="%"] b',[way])[0]||way)}var dw=live('#allWays');if(dw&&dw.open)dw.close()}
 if(who.length){var w0=who[0];press('[data-who="'+w0+'"]',true);got.push(names('[data-who="%"]',[w0])[0])}
 acts.slice(0,4).forEach(function(a){press('[data-act="'+a+'"]',true)});if(acts.length)got.push(names('[data-act="%"]',acts.slice(0,4)).join(', '));
 if(mon!==null){var f=live('#fLeave');if(f){var now=new Date(),y=now.getFullYear()+(mon<now.getMonth()?1:0),v=y+'-'+String(mon+1).padStart(2,'0')+'-15';f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}));got.push('leaving 15 '+MON[mon][0].toUpperCase()+MON[mon].slice(1,3)+' '+y)}}
 if(d){var b=live('#dlChips [data-dest="'+d+'"]');if(b){b.click();got.unshift(b.textContent.trim())}}
 var out=$('[data-askout]',K);
 if(!got.length){out.innerHTML='<p>We couldn\'t pick out a place or a trip type. Try a place (Bali, Tokyo, Gold Coast), who\'s going, and what you like.</p>';return}
 out.innerHTML='<p><b>Set up:</b> '+got.map(function(g){return '<span>'+g+'</span>'}).join('')+'</p><div class="row"><a class="btn sun sm" href="#dealsQ" data-tojump=".q-deals">See my ranked deals</a><a class="btn qghost sm" href="#plan" data-tojump=".q-planhead">See my 6 steps</a></div>';
}
$('[data-ask]',K).addEventListener('submit',function(e){e.preventDefault();ask($('[data-askin]',K).value)});
$$('[data-asktry]',K).forEach(function(b){b.addEventListener('click',function(){$('[data-askin]',K).value=b.textContent;ask(b.textContent)})});
K.addEventListener('click',function(e){var j=e.target.closest('[data-tojump]');if(j){e.preventDefault();if(window.THgo)THgo(j.getAttribute('data-tojump')=='.q-deals'?'deals':'plan')}});
// 02 true cost
var CK='th_cost';var cf=$('[data-cost]',K),st={};try{st=JSON.parse(localStorage.getItem(CK)||'{}')}catch(e){}
$$('[data-c]',cf).forEach(function(i){var k=i.getAttribute('data-c');if(st[k]!==undefined){if(i.type=='checkbox')i.checked=st[k];else i.value=st[k]}else{var dv={fare:199,people:2,bag:35,seat:12,carry:0,card:1.2};if(dv[k]!==undefined)i.value=dv[k]}});
function money(n){return 'A$'+(Math.round(n*100)/100).toLocaleString('en-AU',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
function cost(){var v={},n={},msg='';$$('[data-c]',cf).forEach(function(i){var k=i.getAttribute('data-c');if(i.type=='checkbox'){n[k]=v[k]=i.checked;return}v[k]=i.value;
  /* extras left blank count as nothing; the fare and number of people are needed */
  var r=THFX.num(i.value),need=k=='fare'||k=='people',w=r.blank&&!need?'':THFX.why(r,!need);if(!w&&k=='people'&&r.v%1)w='Use a whole number.';
  i.setAttribute('aria-invalid',w?'true':'false');if(w&&!msg)msg=i.parentNode.querySelector('span').textContent+': '+w;n[k]=r.v||0});
 try{localStorage.setItem(CK,JSON.stringify(v))}catch(e){}
 var m=$('[data-cmsg]',K);m.textContent=msg;m.hidden=!msg;
 if(msg){['ctot','cpp','cext'].forEach(function(x){$('[data-'+x+']',K).textContent='\u2013'});return}
 var legs=n.ret?2:1,ppl=n.people,fare=n.fare*ppl,extras=(n.bag+n.seat+n.carry)*legs*ppl,sub=fare+extras,fee=sub*n.card/100,tot=sub+fee;
 $('[data-ctot]',K).textContent=money(tot);$('[data-cpp]',K).textContent=money(tot/ppl);$('[data-cext]',K).textContent='+'+Math.round((extras+fee)/fare*100)+'%'}
cf.addEventListener('input',cost);cost();
// 03 rights
var R=[
 ['If the airline caused the delay, ask what it will cover: meals, a hotel overnight, or a seat on another flight. Check its customer charter.','Under Australian Consumer Law the flight must arrive within a reasonable time. A major delay can mean a refund or another flight.','Australia has no fixed cash payout for delays. Flights leaving the EU, or EU airlines flying in, can owe \u20ac250 to \u20ac600 (about A$420 to A$1,000) when you arrive 3 or more hours late.'],
 ['If the airline cancels, you can choose a full refund to your card or another flight. You don\'t have to take a travel credit.','Ask for any meals or hotel costs it caused, and keep the receipts.','Booked through an agent or site? Ask them too: they must pass your refund on.'],
 ['Report it at the airport before you leave, and get a reference number (a PIR).','Claim in writing within 21 days of getting your bag back. Keep receipts for things you had to buy.','If it\'s lost for good (usually 21 days), claim for the bag and what was in it.'],
 ['Show the damage at the airport and get a report.','Claim in writing within 7 days of getting the bag. Take photos straight away.','The airline may repair, replace or pay for it, up to the international limit.'],
 ['A refund for a service not provided is your right under Australian Consumer Law. A credit is only fine if you agree to it.','Ask in writing, quote your booking reference, and set a date (14 days is common).','Still no? Escalate: the airline\'s complaints team, then the Airline Customer Advocate (Qantas, Jetstar, Virgin), then your state fair trading office.']
];
var WI=0;function rule(){$('[data-rule]',K).innerHTML='<ol>'+R[WI].map(function(x){return '<li>'+x+'</li>'}).join('')+'</ol>';letter()}
$('[data-what]',K).addEventListener('click',function(e){var b=e.target.closest('[data-w]');if(!b)return;WI=+b.getAttribute('data-w');$$('[data-w]',K).forEach(function(x){x.classList.toggle('on',x==b);x.setAttribute('aria-pressed',x==b)});rule()});
var SUBJ=['delayed flight','cancelled flight','delayed or lost baggage','damaged baggage','refund request'];
function letter(){var v={};$$('[data-l]',K).forEach(function(i){v[i.getAttribute('data-l')]=i.value.trim()});
 var dt=v.date?new Date(v.date+'T00:00').toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'}):'[date]';
 var t='Subject: Complaint about '+SUBJ[WI]+', '+(v.fno||'[flight number]')+' on '+dt+', booking '+(v.ref||'[booking reference]')+'\n\nDear '+(v.air||'[airline]')+' customer relations,\n\nI was booked on flight '+(v.fno||'[flight number]')+' on '+dt+' (booking reference '+(v.ref||'[booking reference]')+').\n\n'+(v.what||'[What happened, and what you want.]')+'\n\nUnder the Australian Consumer Law, services must be provided with due care and skill and within a reasonable time. '+(WI>=2&&WI<=3?'Under the Montreal Convention I am also making this claim in writing within the time limit. ':'')+'I ask you to resolve this within 14 days. If it is not resolved, I will take it further with the relevant external body.\n\nI have attached my booking confirmation, boarding pass'+(WI>=2&&WI<=3?', bag tag and baggage report':'')+' and receipts.\n\nKind regards,\n'+(v.name||'[your name]');
 $('[data-letter]',K).textContent=t;$('[data-mail]',K).href='mailto:?subject='+encodeURIComponent(t.split('\n')[0].replace('Subject: ',''))+'&body='+encodeURIComponent(t.split('\n').slice(2).join('\n'))}
K.addEventListener('input',function(e){if(e.target.hasAttribute('data-l'))letter()});
$('[data-copy]',K).addEventListener('click',function(){var t=$('[data-letter]',K).textContent,b=this;function done(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy the complaint'},1800)}
 if(navigator.clipboard)navigator.clipboard.writeText(t).then(done,function(){});else{var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove();done()}});
rule();
// 04 flight status
$('[data-track]',K).addEventListener('submit',function(e){e.preventDefault();var f=$('[data-trin]',K).value.replace(/\s+/g,'').toUpperCase();if(!/^[A-Z0-9]{2}\d{1,4}[A-Z]?$/.test(f)){$('[data-trin]',K).setCustomValidity('Use a flight number like QF1 or JQ501');$('[data-trin]',K).reportValidity();return}
 $('[data-trin]',K).setCustomValidity('');window.open('https://www.google.com/search?q='+encodeURIComponent(f+' flight status'),'_blank','noopener')});
$('[data-trin]',K).addEventListener('input',function(){this.setCustomValidity('')});
})();
