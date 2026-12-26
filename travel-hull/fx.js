/* Travel Hull: one way to read typed numbers, and one exchange-rate source (Exchange Rate API) for every page. */
(function(){
/* "1,000", "1 000" and " 1000 " are 1000. Returns {v:number}, {blank:true}, {bad:true} or {neg:true}. */
function num(s){
  var t=String(s==null?'':s).trim().replace(/^(A\$|\$)\s*/i,'').replace(/\s*%$/,'');
  if(t==='')return {blank:true};
  var neg=/^[-\u2212]/.test(t);if(neg)t=t.slice(1).trim();
  if(!/^(\d+|\d{1,3}(,\d{3})+|\d{1,3}(\s\d{3})+)(\.\d*)?$|^\.\d+$/.test(t))return {bad:true};
  var v=Number(t.replace(/[,\s]/g,''));
  if(!isFinite(v))return {bad:true};
  return neg&&v?{neg:true}:{v:v};
}
/* a short plain reason, or '' when the number can be used */
function why(r,zeroOk){return r.blank?'Type a number.':r.bad?'That is not a number we can read. Use digits, with a dot for cents.':r.neg?'Use a number that is not below zero.':(!zeroOk&&!r.v)?'Use a number above zero.':''}

var KEY='th_rates';
function read(){try{var c=JSON.parse(localStorage.getItem(KEY)||'null');return c&&c.rates?c:null}catch(e){return null}}
function save(j){if(!j||j.result!=='success'||!j.rates)return;var c={rates:j.rates,time:(j.time_last_update_utc||'').slice(5,16),ts:(j.time_last_update_unix||0)*1000,at:Date.now()};try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}}
/* every request for today's rates, from any page or tool, is saved in the same place with the source's own date */
var f=window.fetch;
if(f)window.fetch=function(u){var p=f.apply(this,arguments);if(String(u).indexOf('open.er-api.com')<0)return p;
  return p.then(function(r){return r.clone().json().then(save).then(function(){return r},function(){return r})})};
function day(ms){return new Date(ms).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})}
window.THFX={num:num,why:why,read:read,day:day};
})();
