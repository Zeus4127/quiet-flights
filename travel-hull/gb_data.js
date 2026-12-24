/* Travel Hull: Granite Belt data (Top 30 places + Dec 2026 - Mar 2027 events). Data and helpers only, no page design.
   Source list: Antigravity research 15 Dec 2026, fact-checked by Travel Hull the same day against official / tourism sites.
   ok:true  = hours or date confirmed on the source shown.  ok:false = NOT confirmed: show "check before you drive", never in "open now". */
(function(root,f){var m=f();if(typeof module==='object'&&module.exports)module.exports=m;else root.THgb=m})(this,function(){
var GBWC='https://granitebeltwinecountry.com.au/';
var D=['sun','mon','tue','wed','thu','fri','sat'];
function wk(o){var h={};D.forEach(function(d){h[d]=o[d]!==undefined?o[d]:(o.all!==undefined?o.all:null)});return h}
var A=['10:00','16:00'];
var V=[
// A. Outdoors (national parks are open all hours; walk in daylight)
{id:'pyramid',n:'The Pyramid walk, Girraween National Park',cat:'outdoors',area:'Wyberba',hours:'daylight',ok:true,note:'About 2 hours return, steep granite slab. Not in storms or wet weather.',src:null},
{id:'arch',n:'Granite Arch walk, Girraween National Park',cat:'outdoors',area:'Wyberba',hours:'daylight',ok:true,note:'Short easy loop, good for kids.',src:null},
{id:'baldrock',n:'Bald Rock National Park (NSW)',cat:'outdoors',area:'Just over the NSW border',hours:'daylight',ok:true,note:'NSW park: a day-use fee may apply.',src:null},
{id:'quartpot',n:'Quart Pot Creek walk',cat:'outdoors',area:'Stanthorpe',hours:'daylight',ok:true,note:'Flat creek path in town.',src:null},
{id:'marlay',n:'Mt Marlay lookout',cat:'outdoors',area:'Stanthorpe',hours:'daylight',ok:true,note:'Drive-up lookout, best at sunrise or sunset.',src:null},
{id:'donnelly',n:"Donnelly's Castle",cat:'outdoors',area:'Pozieres',hours:'daylight',ok:false,note:'Boulder caves and lookout. Access not confirmed.',src:null},
{id:'stormking',n:'Storm King Dam',cat:'outdoors',area:'Stanthorpe',hours:'daylight',ok:true,note:'Picnic area, barbecues, playground, jetty and boat ramp. Anglers over 18 need a fishing permit. No camping at the dam.',src:'https://www.queensland.com/nz/en/things-to-do/attractions/p-56b25ec4aeeeaaf773cf11f0-storm-king-dam'},
{id:'stars',n:'Stargazing nights (Ridgemill Estate events, Twinstar Observatory guesthouse)',cat:'outdoors',area:'Severnlea / Ballandean',hours:'booking',ok:false,note:'Booked nights only. Twinstar is a guesthouse with an observatory, not a public venue.',src:GBWC+'events/stargazing-night-at-ridgemill-estate/'},
// B. Wine and beer
{id:'ballandean',n:'Ballandean Estate Wines',cat:'wine',area:'Ballandean',hours:wk({all:['09:00','17:00']}),closed:['christmas','goodfriday'],ok:true,note:'Barrelroom grazing platters Wed to Sun, 11am to 3pm.',src:'https://ballandeanestate.com/cellar-door/'},
{id:'balheart',n:'Balancing Heart Vineyard',cat:'wine',area:'Wyberba',hours:wk({mon:null,tue:A,wed:A,thu:A,fri:['10:00','21:00'],sat:['10:00','21:00'],sun:['10:00','19:00']}),shut:[['2026-12-24','2026-12-25']],ok:true,note:'Late Friday and Saturday. Closed 24 and 25 December 2026 for a festive break.',src:GBWC+'listing/balancing-heart-vineyard'},
{id:'ridgemill',n:'Ridgemill Estate',cat:'wine',area:'Severnlea',hours:wk({all:['10:00','17:00'],sun:['10:00','15:00']}),ok:true,note:'Christmas Day hours not confirmed, so phone first.',src:GBWC+'listing/ridgemill-estate'},
{id:'summit',n:'Summit Estate Wines',cat:'wine',area:'Thulimbah',hours:null,shut:[['2026-12-20','2027-01-07']],ok:false,note:'Closed 20 December 2026 to 7 January 2027. Phone first.',src:GBWC+'listing/summit-estate-wines'},
{id:'heritage',n:'Heritage Estate (Cottonvale cellar door)',cat:'wine',area:'Cottonvale',hours:wk({all:A}),ok:true,note:'Christmas Day hours not confirmed, so phone first.',src:GBWC+'attractions/heritage-wines-of-stanthorpe-cellar-door-experiences-antiques/'},
{id:'tobin',n:'Tobin Wines (pop-up cellar door)',cat:'wine',area:'Wyberba, 221 Old Wallangarra Rd',hours:wk({all:A,thu:['10:00','17:00'],fri:['10:00','17:00'],sat:['10:00','17:00']}),closed:['christmas','goodfriday'],ok:true,note:'The Ballandean cellar door is closed for renovation until autumn 2027. The pop-up cellar door is at 221 Old Wallangarra Road, Wyberba. Closed Christmas Day.',src:'https://www.tobinwines.com/'},
{id:'symphony',n:'Symphony Hill Wines',cat:'wine',area:'Ballandean',hours:wk({all:A}),ok:true,note:'Christmas Day hours not confirmed, so phone first. The listing says "4:00 AM"; read as 4pm.',src:GBWC+'listing/symphony-hill-wines'},
{id:'gbbrewery',n:'Granite Belt Brewery',cat:'beer',area:'Stanthorpe',hours:wk({all:['10:00',null]}),ok:true,note:'Christmas Day hours not confirmed, so phone first. Open daily from 10am. Closing time not listed.',src:GBWC+'venue/granite-belt-brewery'},
{id:'brassmonkey',n:'Brass Monkey Brew House',cat:'beer',area:'Severnlea',hours:wk({thu:['10:00','18:00'],fri:['10:00','18:00'],sat:['10:00','18:00'],sun:['10:00','18:00'],mon:['10:00','18:00']}),ok:true,note:'Christmas Day hours not confirmed, so phone first. Closed Tue and Wed. The listing shows "6:00 AM" for Mon and Thu; read as 6pm.',src:GBWC+'food-drink/brass-monkey-brew-house'},
// C. Food and farms
{id:'suttons',n:"Sutton's Juice Factory, Cidery and Shed Cafe",cat:'food',area:'Thulimbah',hours:wk({all:['09:30','16:30']}),closed:['christmas','boxing'],ok:true,note:'Closed Christmas Day and Boxing Day.',src:GBWC+'food-drink/suttons-juice-factory-cider-and-shed-cafe/'},
{id:'cheese',n:'Stanthorpe Cheese',cat:'food',area:'Thulimbah',hours:wk({all:['09:30','16:00']}),closed:['christmas','boxing','goodfriday'],ok:true,note:'Closed Christmas Day, Boxing Day, Good Friday and Anzac Day.',src:GBWC+'listing/stanthorpe-cheese'},
{id:'bramble',n:'The Bramble Patch',cat:'food',area:'Glen Aplin',hours:wk({thu:A,fri:A,sat:A,sun:A,mon:A}),closed:['christmas','boxing','newyear','goodfriday'],ok:true,note:'Closed Tue and Wed. The listing is undated, so phone first.',src:'https://www.qica.com.au/the-bramble-patch'},
{id:'ashbern',n:'Ashbern Farms strawberry picking',cat:'food',area:'Stanthorpe',hours:wk({sat:['08:00','15:00'],sun:['08:00','15:00']}),season:['10','05'],closed:['christmas','boxing','newyear'],ok:true,note:'Picking season is about October to May and depends on the crop. The listing also says three days a week, so check Fridays.',src:GBWC+'listing/ashbern-farms'},
{id:'xmasfarm',n:'Granite Belt Christmas Farm',cat:'food',area:'Applethorpe',hours:wk({mon:null,tue:null,wed:['09:00','16:00'],thu:['09:00','16:00'],fri:['09:00','16:00'],sat:['09:00','16:00'],sun:['09:00','15:00']}),shut:[['2026-12-24','2026-12-26'],['2026-12-31','2027-02-28']],ok:true,note:'Closed 24 to 26 and 31 December, public holidays, and all of January and February.',src:GBWC+'listing/granite-belt-christmas-farm'},
{id:'jamworks',n:'Jamworks Gourmet Foods',cat:'food',area:'Glen Aplin',hours:wk({wed:['09:00','16:00'],thu:['09:00','16:00'],fri:['09:00','16:00'],sat:['09:00','16:00'],sun:['09:00','16:00']}),closed:['christmas'],ok:true,note:'Closed Mon and Tue, and Christmas Day. Open 7 days in Queensland school holidays.',src:GBWC+'venue/jamworks-gourmet-food'},
{id:'castleglen',n:'Castle Glen Australia',cat:'food',area:'The Summit',hours:wk({all:A}),shut:[['2026-12-25','2026-12-27']],closed:['goodfriday'],ok:true,note:'Closed 25, 26 and 27 December 2026. The property was listed for sale in Dec 2026. Check it is still trading.',src:GBWC+'listing/castle-glen-australia'},
// D. Markets, history, art, towns
{id:'mitm',n:'Market in the Mountains',cat:'market',area:'Stanthorpe Showgrounds, 8 High St',hours:'2nd-sunday',time:['08:00','12:00'],ok:true,note:'2nd Sunday of each month, plus most long-weekend Sundays.',src:GBWC+'attractions/market-in-the-mountains-stanthorpe'},
{id:'farmers',n:'Granite Belt Farmers Market',cat:'market',area:'Railway Precinct, 31 Davadi St, Stanthorpe',hours:wk({fri:['07:30','13:00']}),ok:true,note:'Fridays, not Saturdays. No word yet on Christmas Day or New Year\'s Day, so check before you go.',src:'https://southerndownsandgranitebelt.com.au/eatdrink/fresh-produce/granite-belt-farmers-market/'},
{id:'gallery',n:'Stanthorpe Regional Art Gallery',cat:'art',area:'Stanthorpe',hours:wk({mon:null,tue:A,wed:A,thu:A,fri:A,sat:['10:00','13:00'],sun:['10:00','13:00']}),shut:[['2026-12-21','2027-01-04']],ok:true,note:'Free. Closed over Christmas and New Year.',src:'https://srag.org.au/'},
{id:'museum',n:'Stanthorpe Heritage Museum',cat:'history',area:'12 High St, Stanthorpe',hours:wk({wed:A,thu:A,fri:A,sat:['13:00','16:00'],sun:['09:00','13:00']}),ok:true,note:'Christmas Day hours not confirmed, so phone first. Closed Mon and Tue.',src:GBWC+'attractions/stanthorpe-heritage-museum'},
{id:'bigapple',n:'The Big Apple',cat:'history',area:'Thulimbah',hours:'always',ok:true,note:'Roadside photo stop.',src:null},
{id:'wallangarra',n:'Wallangarra Railway Station',cat:'history',area:'Wallangarra',hours:null,ok:false,note:'The station cafe was listed as closed. Treat it as a photo stop only.',src:'https://southerndownsandgranitebelt.com.au/eatdrink/cafes/wallangarra-railway-cafe'},
{id:'maryland',n:'Maryland Street shops and cafes',cat:'town',area:'Stanthorpe',hours:null,ok:false,note:'Main street. Shop hours vary.',src:null}
];
var E=[
{n:'Market in the Mountains, Christmas edition',from:'2026-12-13',to:'2026-12-13',where:'Stanthorpe Showgrounds',time:'8am-12pm',ok:true,src:GBWC+'attractions/market-in-the-mountains-stanthorpe'},
{n:'Stanthorpe Show',from:'2027-01-29',to:'2027-01-31',where:'Stanthorpe Showgrounds, 8 High St',ok:true,src:'https://www.queensland.com/au/en/things-to-do/events/p-69279256aca2031e100e118b-stanthorpe-show'},
{n:'Stanthorpe Christmas Carols',from:'2026-12-11',to:'2026-12-11',where:'Stanthorpe',ok:true,src:'https://www.sdrc.qld.gov.au/living-here/our-community/2026-christmas-carols'},
{n:'Summer berry and stone-fruit picking',from:'2026-12-01',to:'2027-03-31',where:'Stanthorpe area farms',ok:false,note:'Depends on the crop.',src:null},
{n:'Beginners wine course, Level 1 certificate (Varias)',from:'2027-01-29',to:'2027-01-29',where:'Granite Belt',ok:true,note:'Ticketed.',src:'https://southerndownsandgranitebelt.com.au/events/when/2027/jan/'},
{n:'Renegade Gravity Enduro, round 1 (mountain bikes)',from:'2027-01-31',to:'2027-01-31',where:'Mt Marlay, Stanthorpe',ok:true,src:'https://southerndownsandgranitebelt.com.au/events/when/2027/jan/'},
{n:'Winemaker for a Weekend (Varias)',from:'2027-02-06',to:'2027-02-07',where:'Granite Belt',ok:true,note:'Ticketed.',src:'https://southerndownsandgranitebelt.com.au/events/when/2027/jan/'},
{n:"Ridgemill Estate 'Pick Crush Plunge'",from:'2027-02-13',to:'2027-02-13',where:'Ridgemill Estate, Severnlea',ok:true,note:'Ticketed.',src:'https://southerndownsandgranitebelt.com.au/events/when/2027/jan/'},
{n:'Apple picking days',from:'2027-02-01',to:'2027-03-31',where:'Pozieres / Applethorpe',ok:false,note:'Depends on the harvest.',src:null}
];
var LOOPS=[
{id:'first',n:'1 day: first time',stops:['pyramid','balheart','ballandean','symphony']},
{id:'wine',n:'2 days: wine and food',days:[['suttons','cheese','castleglen','heritage'],['ridgemill','brassmonkey','ballandean','balheart']]},
{id:'family',n:'1 day: family',stops:['arch','xmasfarm','suttons','cheese','bigapple']}
];
var GF=['2027-03-26','2028-04-14'];
function iso(d){return d.toISOString().slice(0,10)}
function isClosedDate(v,d){var s=iso(d);if(v.shut)for(var i=0;i<v.shut.length;i++)if(s>=v.shut[i][0]&&s<=v.shut[i][1])return true;
 if(v.closed){var md=s.slice(5),c=v.closed;if((c.indexOf('christmas')>=0&&md==='12-25')||(c.indexOf('boxing')>=0&&md==='12-26')||(c.indexOf('newyear')>=0&&md==='01-01')||(c.indexOf('goodfriday')>=0&&GF.indexOf(s)>=0))return true}
 if(v.season){var mo=s.slice(5,7);if(v.season[0]>v.season[1]?(mo<v.season[0]&&mo>v.season[1]):(mo<v.season[0]||mo>v.season[1]))return true}return false}
function openOn(v,d,hhmm){if(!v.ok||!v.hours||v.hours==='booking')return null;if(v.hours==='always')return true;if(v.hours==='daylight')return hhmm?(hhmm>='06:00'&&hhmm<'19:30'):true;
 if(isClosedDate(v,d))return false;
 if(v.hours==='2nd-sunday'){var ok=d.getUTCDay()===0&&d.getUTCDate()>7&&d.getUTCDate()<=14;if(!ok)return false;return hhmm?(hhmm>=v.time[0]&&hhmm<v.time[1]):true}
 var h=v.hours[D[d.getUTCDay()]];if(!h)return false;if(!hhmm)return true;return hhmm>=h[0]&&(h[1]===null||hhmm<h[1])}
function byId(id){for(var i=0;i<V.length;i++)if(V[i].id===id)return V[i];return null}
return {checked:'2026-12-15',lead:'Granite Belt',footnote:'Hours change on public holidays and with the seasons. Check before you drive.',
 venues:V,events:E,loops:LOOPS,byId:byId,
 open:function(d,hhmm){d=d||new Date();return V.filter(function(v){return openOn(v,d,hhmm)===true})},
 unsure:function(){return V.filter(function(v){return !v.ok||v.hours===null})},
 openMonTue:function(){var mon=new Date(Date.UTC(2027,0,4)),tue=new Date(Date.UTC(2027,0,5));return V.filter(function(v){return v.hours!=='always'&&v.hours!=='daylight'&&openOn(v,mon)===true&&openOn(v,tue)===true})},
 isOpen:function(id,d,hhmm){var v=byId(id);return v?openOn(v,d,hhmm):null},
 events:E,between:function(a,b){return E.filter(function(e){return e.to>=a&&e.from<=b})},
 loopCheck:function(id,d){var L=LOOPS.filter(function(l){return l.id===id})[0];if(!L)return null;var ids=L.stops||[].concat.apply([],L.days);
  return ids.map(function(s){var v=byId(s);return {id:s,n:v.n,open:openOn(v,d)}})},
 weather:'Stanthorpe sits about 800 m up, so it is cooler than Brisbane. Summer afternoons often bring storms.'}
});
