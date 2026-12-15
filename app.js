{
'use strict';
// ================= constants =================
const PROTO=2,DIFF='000',MAXTX=60,GEN_TS=1765324800000,GUIDE='v1',JURY=3,PAGE=48;
const NETS={live:{silence:7*864e5,silenceText:'7 days',ext:5*60e3,extText:'5 minutes'},sandbox:{silence:90e3,silenceText:'90 seconds (sandbox clock)',ext:20e3,extText:'20 seconds'}};
const ENDORSE_N=3,MAXIMG=4,IMGRE=/^(a:[A-Za-z0-9_.\-]{1,160}|[lf]:[0-9a-f]{64})$/;
const PILLARS={goods:'Goods',service:'Services',knowledge:'Knowledge'};
const PCLS={goods:'pg',service:'ps',knowledge:'pk'};
const REACH={local:'In person',remote:'Online',ships:'Ships worldwide'};
const TAGS=['Punctual','Kind','Patient','Skilled','Generous','Clear'];
const GMAX=8,GLEGS=16,EVKINDS={skillshare:'Skill-share',repair:'Repair café',swap:'Swap meet',workshop:'Workshop',class:'Class',potluck:'Potluck',cleanup:'Clean-up',meetup:'Meetup'},TEACHEV={skillshare:1,workshop:1,class:1};
const gnet=(G,x)=>G.legs.reduce((s,l)=>s+(l.giver===x?l.hours:0)-(l.receiver===x?l.hours:0),0);
const REVIEW_DAYS=30,RVREASONS={abusive:'Abusive or hateful',personal:'Shares private details',offtopic:'Not about the trade',untrue:'Clearly untrue'};
const SECTORS={goods:{l:'Products',p:'goods',u:'each',d:'Things to swap, give or lend for good.'},
 services:{l:'Services',p:'service',u:'hour',d:'Repairs, design, admin, cleaning and other help.'},
 learning:{l:'Learning',p:'knowledge',u:'hour',d:'Lessons, tutoring, mentoring and advice.'},
 food:{l:'Food and growing',p:'goods',u:'week',d:'Harvest shares, meals, preserves and seeds.'},
 housing:{l:'Housing and stays',p:'service',u:'night',d:'Rooms, home swaps, house-sitting and work for stay.'},
 property:{l:'Land and real estate',p:'service',u:'month',d:'Garden plots, land use, workspace, storage and property swaps.'},
 transport:{l:'Rides and transport',p:'service',u:'seat',d:'Ride shares, vehicle loans and moving help.'},
 shipping:{l:'Shipping and delivery',p:'service',u:'kg',d:'Carry parcels along your route, near or far.'},
 care:{l:'Care and wellbeing',p:'service',u:'hour',d:'Childcare, elder care, pet care and home help.'},
 tools:{l:'Tools and equipment',p:'goods',u:'week',d:'Lend and borrow tools, gear and machines.'}};
const PSECT={goods:'goods',service:'services',knowledge:'learning'},PDEF={goods:1,services:1,learning:1};
const UNITS={each:'each',hour:'per hour',night:'per night',week:'per week',month:'per month',seat:'per seat',kg:'per kg',trip:'per trip'};
const KINDS={housing:{room:'Room to stay',swap:'Home swap',sit:'House-sitting',workstay:'Work for stay',longterm:'Long-term home'},
 property:{plot:'Garden plot',land:'Land use',workspace:'Workspace',storage:'Storage space',swap:'Property swap',coop:'Co-op share'},
 transport:{ride:'Ride share',vehicle:'Vehicle loan',moving:'Moving help'},care:{child:'Childcare',elder:'Elder care',pet:'Pet care',home:'Home help'},
 food:{harvest:'Harvest share',meal:'Home-cooked meals',preserve:'Preserves',share:'Food share'}};
const SPEC={housing:{kind:Object.keys(KINDS.housing),from:'date',to:'date',guests:'int'},property:{kind:Object.keys(KINDS.property),size:'int',term:'text'},
 transport:{kind:Object.keys(KINDS.transport),from:'text',to:'text',date:'date',seats:'int'},shipping:{from:'text',to:'text',by:'date',kg:'num'},
 care:{kind:Object.keys(KINDS.care)},food:{kind:Object.keys(KINDS.food)},tools:{days:'int'}};
const SAFE={housing:'Message or video-call first, check reviews, and agree house rules in writing. Long stays can count as tenancy under local law.',
 property:'The ledger records the agreement, not a deed. Ownership, leases and land use follow local law and need their own signed paperwork.',
 transport:'Drivers need a valid licence and insurance. Share the route and times in messages before you travel.',
 shipping:'Sealed, declared parcels only. Nothing dangerous or prohibited, and the sender is responsible for customs.',
 care:'Meet first, ask for references and follow local rules for childcare and care work.',
 food:'Label allergens and follow local food safety rules.',tools:'Agree on condition and a return date. Show how to use anything dangerous.'};
function specOf(sec,v){if(v==null)return null;const S=SPEC[sec];if(!S||typeof v!=='object'||Array.isArray(v))fail('Those details do not fit this life area');const o={};
 for(const[k,x]of Object.entries(v)){const t=S[k];if(!t)fail('Unknown detail: '+k);if(x===''||x==null)continue;
  if(Array.isArray(t)){if(!t.includes(x))fail('Pick a type');o[k]=x}
  else if(t==='date'){if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))fail('Dates must look like 2027-03-14');o[k]=x}
  else if(t==='int'){if(!Number.isInteger(x)||x<0||x>100000)fail('Use a whole number');o[k]=x}
  else if(t==='num'){if(typeof x!=='number'||!isFinite(x)||x<0||x>100000)fail('Use a number');o[k]=x}
  else{if(typeof x!=='string'||x.length>40)fail('Keep each detail under 40 characters');o[k]=x.trim()}}
 if(o.from&&o.to&&SPEC[sec].from==='date'&&o.to<o.from)fail('The end date is before the start date');
 return Object.keys(o).length?o:null}
const OUTCOMES={full:'Full value',half:'Half value',void:'Void'};
const DREASONS={'not-received':'It did not happen or never arrived','not-as-described':'Not as described','partial':'Only partly done','no-response':'The other side stopped responding','other':'Something else'};
const RREASONS={prohibited:'Prohibited item or service',money:'Asks for money, crypto or gift cards',misleading:'Misleading',unsafe:'Unsafe',spam:'Spam or duplicate'};
const COUNTRIES='AF AX AL DZ AS AD AO AI AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BR IO BN BG BF BI CV KH CM CA KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT VA HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF MK MP NO OM PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA SS ES LK SD SR SJ SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UY UZ VU VE VN VG VI WF EH YE ZM ZW XK'.split(' ');
const COUNTRY_SET=new Set(COUNTRIES);
const regionName=(()=>{let dn=null;try{dn=new Intl.DisplayNames(undefined,{type:'region'})}catch(e){}return c=>{if(!c)return'';try{return(dn&&dn.of(c))||c}catch(e){return c}}})();
const COUNTRY_LIST=COUNTRIES.map(c=>[c,regionName(c)]).sort((a,b)=>a[1].localeCompare(b[1]));
const BRANDS={
 barterbloc:{name:'Barterbloc',tag:'Trade goods, skills and know-how. Never money.',fonts:'Archivo:wght@500;700;800&family=Inter:wght@400;500;600',sw:['#0b5d5e','#ffcf5a','#c63a25'],rx:3,blurb:'Sea green with market-stamp yellow.'},
 kinmarket:{name:'Kinmarket',tag:'A world market that runs on time and trust.',fonts:'Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600',sw:['#2340c9','#e4ff7a','#d93a40'],rx:8,blurb:'Cobalt, lime and coral.'},
 harvest:{name:'Harvest Exchange',tag:'Grow it, make it, teach it, swap it.',fonts:'DM+Serif+Display&family=DM+Sans:wght@400;500;700',sw:['#4a1f5c','#ffb627','#0b7a68'],rx:7,blurb:'Aubergine, marigold and mint.'},
 ledgerline:{name:'Ledgerline',tag:'Every trade signed. Every hour equal.',fonts:'IBM+Plex+Sans:wght@400;500;600;700',sw:['#1b1b1d','#c6f432','#c81e55'],rx:0,blurb:'Graphite with signal lime.'}
};
const ICON={
 goods:'<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5l6-3 6 3v6l-6 3-6-3z M2 5l6 3 6-3 M8 8v6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
 service:'<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 2.5a3 3 0 0 0-3.4 4L2.5 11a1.4 1.4 0 0 0 2 2l4.5-4.6a3 3 0 0 0 4-3.4l-1.8 1.8-1.7-.4-.4-1.7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
 knowledge:'<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 4c-1.5-1-3.5-1.5-6-1.2v9.5c2.5-.3 4.5.2 6 1.2 1.5-1 3.5-1.5 6-1.2V2.8C11.5 2.5 9.5 3 8 4zm0 0v9.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
 gift:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
 gavel:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4l6 6M11 7l6 6M12.5 5.5l-5 5 4 4 5-5M9.5 12.5L3 19M4 21h9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 tag:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="7.5" cy="8.5" r="1.5" fill="currentColor"/></svg>',
 shield:'<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
 users:'<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.9.7 3.2 2.5 3.6 5.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
 local:'<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9.5" r="2.5" fill="currentColor"/></svg>',
 remote:'<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 21h8M12 17v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
 ships:'<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l9-4 9 4v9l-9 4-9-4zM3 8l9 4 9-4M12 12v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'};

// ================= helpers =================
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const te=new TextEncoder(),td=new TextDecoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',te.encode(s)));
function canon(v){if(Array.isArray(v))return'['+v.map(canon).join(',')+']';if(v&&typeof v==='object')return'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}';return JSON.stringify(v)}
const b64=buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const fmt=h=>(Math.round(h*100)/100).toString();
const sfmt=h=>(h>0?'+':h<0?'−':'')+fmt(Math.abs(h));
const short=a=>String(a).slice(0,8)+'…'+String(a).slice(-4);
const when=t=>new Date(t).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const dur=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?`${d}d ${h}h`:h?`${h}h ${m}m`:m?`${m}m ${s%60}s`:`${s}s`};
const plain=o=>JSON.parse(JSON.stringify(o));
const store={get(k,d){try{const v=localStorage.getItem('bb.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{if(v==null)localStorage.removeItem('bb.'+k);else localStorage.setItem('bb.'+k,JSON.stringify(v));return true}catch(e){return false}}};
function toast(msg,kind){const t=document.createElement('div');t.className='toast '+(kind||'');t.textContent=msg;$('#toasts').append(t);setTimeout(()=>t.remove(),kind==='err'?6500:3500)}

// ================= keys and signatures (ECDSA P-256) =================
const ALG={name:'ECDSA',namedCurve:'P-256'},SIG={name:'ECDSA',hash:'SHA-256'};
const addrOf=async p=>'bb'+(await sha(p.x+'.'+p.y)).slice(0,38);
async function newKey(label){const k=await crypto.subtle.generateKey(ALG,true,['sign','verify']);const priv=await crypto.subtle.exportKey('jwk',k.privateKey);const pub={x:priv.x,y:priv.y};return{label,priv:{kty:'EC',crv:'P-256',x:priv.x,y:priv.y,d:priv.d},pub,addr:await addrOf(pub)}}
const signKeys=new Map(),verKeys=new Map();
async function signWith(priv,msg){let k=signKeys.get(priv.d);if(!k){k=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:priv.x,y:priv.y,d:priv.d,ext:true},ALG,false,['sign']);signKeys.set(priv.d,k)}return b64(await crypto.subtle.sign(SIG,k,te.encode(msg)))}
async function verifySig(pub,msg,sig){const id=pub.x+pub.y;let k=verKeys.get(id);if(!k){k=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:pub.x,y:pub.y,ext:true},ALG,false,['verify']);verKeys.set(id,k)}return crypto.subtle.verify(SIG,k,unb64(sig),te.encode(msg))}
async function makeTx(key,type,data,at){const body={type,from:key.addr,pub:{x:key.pub.x,y:key.pub.y},data,ts:at||Date.now(),nonce:Math.random().toString(36).slice(2,10)};const msg=canon(body);const sig=await signWith(key.priv,msg);return{...body,sig,id:await sha(msg+sig)}}
const goodTx=new Set();
async function verifyTx(tx){
 if(tx&&goodTx.has(tx.id))return true;
 try{
  if(!tx||typeof tx!=='object'||typeof tx.type!=='string'||!tx.pub||typeof tx.pub.x!=='string'||typeof tx.pub.y!=='string'||typeof tx.sig!=='string'||typeof tx.ts!=='number'||!tx.data||typeof tx.data!=='object'||Array.isArray(tx.data)||typeof tx.id!=='string')return false;
  const body={type:tx.type,from:tx.from,pub:{x:tx.pub.x,y:tx.pub.y},data:tx.data,ts:tx.ts,nonce:tx.nonce};
  const msg=canon(body);
  if(await addrOf(body.pub)!==tx.from)return false;
  if(await sha(msg+tx.sig)!==tx.id)return false;
  if(!await verifySig(body.pub,msg,tx.sig))return false;
  goodTx.add(tx.id);return true;
 }catch(e){return false}
}

// ================= the rules every node enforces =================
const emptyState=()=>({members:{},listings:{},trades:{},causes:{},sales:{},reviews:{},groups:{},events:{},vlogs:{},companies:{},mentorships:{},threads:{},flows:[],txIndex:{},order:0,stats:{hours:0,swaps:0,kudos:0,knowledge:0,trades:0,disputes:0,resolved:0,donated:0,granted:0,bids:0,auctions:0,groups:0,events:0,checkins:0,vhours:0,mentorships:0,graduates:0,threads:0,posts:0,referrals:0,refq:0}});
const AVRE=/^[0-5][0-6][0-5][0-3][0-7][0-4][0-7]$/;
const str=(v,min,max)=>typeof v==='string'&&v.trim().length>=min&&v.length<=max;
const opt=(v,max)=>v==null||str(v,0,max);
const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const hrs=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=40&&Math.abs(v*4-Math.round(v*4))<1e-9;
const fail=m=>{throw new Error(m)};
const skillsOf=s=>Array.isArray(s)?s.filter(x=>typeof x==='string').map(x=>x.trim().slice(0,30)).filter(Boolean).slice(0,12):[];
const limitOf=m=>Math.min(20,3+2*m.vouches+m.done+(m.menteeOf?2:0)+(m.ref?1:0)+Math.min(3,m.refQ||0));
const FBOARDS={intro:{l:'Introductions',d:'Say hello: what you can offer and what you hope to find.'},tips:{l:'Trading tips',d:'Writing listings, planning swaps and making trades go well.'},value:{l:'Pricing and value',d:'Is it worth the hours? Ask before you list.'},wanted:{l:'Looking for',d:'Ask around for something nobody has listed yet.'},local:{l:'Local groups',d:'Swap days, meet-ups and traders near you.'},safety:{l:'Safety and disputes',d:'Protection, disputes and staying safe.'},mentoring:{l:'Mentoring corner',d:'Mentors and newcomers compare notes.'},ideas:{l:'Ideas for the commons',d:'Suggestions for the community and for this app.'}};
const FREASONS={spam:'Spam or advertising',money:'Asks for money or payment',abusive:'Abusive or hateful',personal:'Shares private details',prohibited:'Offers something prohibited'};
const fTarget=(T,r)=>r?T.replies.find(x=>x.id===r):T;
const MENTOR_MIN=5,MENTEE_MAX=5,GRAD_T=3,GRAD_CHECKS=2;
const canMentor=m=>!!m&&m.done>=MENTOR_MIN&&(!m.revN||m.revSum/m.revN>=4);
const mentees=(S,a)=>Object.values(S.mentorships||{}).filter(x=>x.mentor===a&&x.status==='active').length;
const net=T=>T.hours-T.swapHours;
const eligibleJuror=(m,T)=>!!m&&!!T.dispute&&m.addr!==T.provider&&m.addr!==T.receiver&&(m.done>=1||m.vouches>=1)&&m.joined<=T.dispute.opened;
const imgsOf=v=>{if(v==null)return[];if(!Array.isArray(v)||v.length>MAXIMG||v.some(x=>typeof x!=='string'||!IMGRE.test(x)))fail('Up to '+MAXIMG+' photos');return[...new Set(v)]};
const trusted=m=>!!m&&(m.done>=1||m.vouches>=1||m.n<=10);
const topBid=A=>A.bids.reduce((t,b)=>Math.max(t,b.hours),0);
const saleState=(s,now)=>now<s.start?'soon':now<=s.end?'live':'ended';
function profileFields(d){
 if(!opt(d.bio,280)||!opt(d.where,60)||!opt(d.langs,80))fail('A profile field is too long');
 if(d.country!=null&&d.country!==''&&!COUNTRY_SET.has(d.country))fail('Unknown country');
 if(d.av!=null&&d.av!==''&&!(typeof d.av==='string'&&AVRE.test(d.av)))fail('Unknown avatar');
 return{bio:clean(d.bio,280),where:clean(d.where,60),langs:clean(d.langs,80),country:d.country||'',skills:skillsOf(d.skills),learn:skillsOf(d.learn),noboard:d.noboard===true,...(d.av!=null?{av:d.av||''}:{})}}
function checkCredit(S,T){const n=net(T),p=S.members[T.provider],r=S.members[T.receiver];
 if(r.bal-n< -limitOf(r)-1e-9)fail(r.name+' would pass their −'+limitOf(r)+' h credit limit');
 if(p.bal+n< -limitOf(p)-1e-9)fail(p.name+' would pass their −'+limitOf(p)+' h credit limit')}
function settleGroup(S,G,how,now){let tot=0;
 for(const l of G.legs){const f=l.state==='void'?0:l.state==='issue'?.5:1,h=Math.round(l.hours*f*4)/4;l.paid=h;if(!h)continue;
  const g=S.members[l.giver],q=S.members[l.receiver];g.bal+=h;q.bal-=h;g.gave+=h;q.got+=h;if(l.pillar==='knowledge'){g.knowledge+=h;S.stats.knowledge+=h}tot+=h}
 G.resolvedBy=how;G.updated=now;G.status=tot?'completed':'void';
 if(tot){G.members.forEach(x=>S.members[x].done++);S.stats.hours+=tot;S.stats.trades++}}
function settle(S,T,outcome,how,now){
 const f=outcome==='full'?1:outcome==='half'?.5:0,q=x=>Math.round(x*f*4)/4;
 T.outcome=outcome;T.resolvedBy=how;T.updated=now;T.endedAt=now;
 if(T.dispute)S.stats.resolved++;
 if(!f){T.status='void';return}
 const P=S.members[T.provider],R=S.members[T.receiver],L=S.listings[T.listing],W=T.swap&&S.listings[T.swap];
 const h=q(T.hours),sh=q(T.swapHours),n=h-sh;
 const C=L.cause&&S.causes[L.cause];
 if(C&&n>0){C.bal+=n;C.raised+=n;C.donors[P.addr]=(C.donors[P.addr]||0)+n;P.donated+=n;S.stats.donated+=n;S.flows.push({id:T.id+':c',from:P.addr,to:C.id,h:n,kind:'sale',note:L.title,ts:now})}else P.bal+=n;
 R.bal-=n;P.gave+=h;R.got+=h;R.gave+=sh;P.got+=sh;P.done++;R.done++;
 for(const [x,y] of [[P,R],[R,P]])if(x.ref&&!x.refAt&&y.addr!==x.ref&&S.members[x.ref]){x.refAt=now;const Rf=S.members[x.ref];Rf.refQ=(Rf.refQ||0)+1;S.stats.refq=(S.stats.refq||0)+1}
 if(L.pillar==='knowledge'){P.knowledge+=h;S.stats.knowledge+=h}
 if(W&&W.pillar==='knowledge'){R.knowledge+=sh;S.stats.knowledge+=sh}
 S.stats.hours+=h+sh;S.stats.trades++;if(W)S.stats.swaps++;
 L.done++;if(W)W.done++;if(L.kind==='request'&&f===1)L.active=false;
 T.doneAt=now;T.status='completed';
}
function applyTx(S,tx,conf,now){
 const d=tx.data,a=tx.from,me=S.members[a];
 if(S.txIndex[tx.id])fail('Already recorded');
 if(tx.ts>now+7200e3)fail('This device clock is too far ahead');
 if(tx.type!=='JOIN'&&!me)fail('Join the commons first');
 const party=T=>{if(!T)fail('Trade not found');if(a!==T.provider&&a!==T.receiver)fail('Not your trade')};
 const other=T=>a===T.provider?T.receiver:T.provider;
 switch(tx.type){
 case 'JOIN':{
  if(me)fail('This identity has already joined');
  if(d.agreed!==GUIDE)fail('Please agree to the community guidelines');
  if(!str(d.name,2,40))fail('Name must be 2–40 characters');
  const nm=d.name.trim();
  if(Object.values(S.members).some(m=>m.name.toLowerCase()===nm.toLowerCase()))fail('That name is taken');
  if(d.ref!=null&&(typeof d.ref!=='string'||!S.members[d.ref]))fail('This invite link does not match a member here');
  S.order++;
  S.members[a]={addr:a,pub:{x:tx.pub.x,y:tx.pub.y},donated:0,gifts:0,revN:0,revSum:0,hist:[0,0,0,0,0],revGiven:0,events:0,name:nm,n:S.order,joined:now,bal:0,gave:0,got:0,knowledge:0,courtesy:0,tags:{},done:0,vouches:0,vouchedBy:{},vouchGiven:0,jury:0,disputes:0,pending:!conf,...profileFields(d)};
  if(d.ref){S.members[a].ref=d.ref;S.stats.referrals=(S.stats.referrals||0)+1}
  break}
 case 'PROFILE':Object.assign(me,profileFields(d));break;
 case 'VOUCH':{
  const to=S.members[d.to];if(!to)fail('Member not found');if(d.to===a)fail('You cannot vouch for yourself');
  if(!(me.done>=1||me.n<=10))fail('Complete a trade before vouching for others');
  if(to.vouchedBy[a])fail('You already vouched for '+to.name);if(me.vouchGiven>=10)fail('You have used all 10 vouches');
  to.vouchedBy[a]=now;to.vouches++;me.vouchGiven++;break}
 case 'LIST':{
  if(!PILLARS[d.pillar])fail('Pick goods, services or knowledge');
  if(d.kind!=='offer'&&d.kind!=='request')fail('Offer or request?');
  if(!REACH[d.reach])fail('Pick how it is delivered');
  if(!str(d.title,3,70))fail('Title must be 3–70 characters');
  if(!opt(d.desc,500)||!opt(d.wants,120)||!opt(d.where,60))fail('A field is too long');
  if(!hrs(d.hours))fail('Hours must be 0–40 in quarter-hour steps');
  const imgs=imgsOf(d.imgs);let cause=null,sale=null,auction=null;
  if(d.cause!=null){cause=S.causes[d.cause];if(!cause||!cause.active)fail('Pick an active cause');if(d.kind!=='offer')fail('Only offers can raise time for a cause')}
  if(d.sale!=null){sale=S.sales[d.sale];if(!sale)fail('Yard sale not found');if(now>sale.end)fail('That yard sale has ended');if(sale.host!==a&&!sale.open)fail('Only the host can add items to this yard sale');if(d.kind!=='offer')fail('Yard sales are for offers');if(sale.cause&&!cause)cause=S.causes[sale.cause]||null}
  if(d.auction!=null){const A=d.auction;if(d.kind!=='offer')fail('Only offers can be auctioned');if(sale)fail('Auction an item or put it in a yard sale, not both');
   if(!A||typeof A!=='object'||!hrs(A.reserve)||typeof A.ends!=='number'||A.ends<=now||A.ends>now+15*864e5)fail('An auction must close within 14 days');
   if(cause&&A.swaps)fail('Charity auctions take time credits only');
   auction={reserve:A.reserve,ends:A.ends,swaps:!!A.swaps,bids:[],awarded:null,ext:0};S.stats.auctions++}
  if(d.sector!=null&&!SECTORS[d.sector])fail('Pick a life area');if(d.unit!=null&&!UNITS[d.unit])fail('Pick a unit');
  const sector=d.sector||PSECT[d.pillar],spec=specOf(sector,d.spec);
  S.listings[tx.id]={id:tx.id,owner:a,sector,unit:d.unit||'each',spec,kind:d.kind,pillar:d.pillar,reach:d.reach,title:d.title.trim(),desc:clean(d.desc,500),wants:clean(d.wants,120),where:clean(d.where,60),hours:auction?auction.reserve:d.hours,created:now,active:true,done:0,reports:{},flags:0,hidden:false,imgs,cause:cause?cause.id:null,sale:sale?sale.id:null,auction,pending:!conf};
  if(sale)sale.items.push(tx.id);
  break}
 case 'DELIST':{const L=S.listings[d.id];if(!L||L.owner!==a)fail('Not your listing');if(!L.active)fail('Already withdrawn');L.active=false;break}
 case 'REPORT':{const L=S.listings[d.listing];if(!L)fail('Listing not found');if(L.owner===a)fail('That is your own listing');
  if(!RREASONS[d.reason])fail('Pick a reason');if(L.reports[a])fail('You already reported this');
  if(!(me.done>=1||me.vouches>=1||me.n<=10))fail('Members with a trade or a vouch can report');
  L.reports[a]=d.reason;L.flags++;if(L.flags>=3)L.hidden=true;break}
 case 'PROPOSE':{
  const L=S.listings[d.listing];
  if(!L||!L.active)fail('That listing is no longer available');
  if(L.owner===a)fail('That is your own listing');
  if(L.auction)fail('This is an auction. Place a bid instead.');
  if(L.sale){const s=S.sales[L.sale],st=saleState(s,now);if(st==='soon')fail('This yard sale opens '+when(s.start));if(st==='ended')fail('This yard sale has ended')}
  if(L.cause&&d.swap!=null)fail('Charity listings take time credits only');
  if(!hrs(d.hours))fail('Hours must be 0–40 in quarter-hour steps');
  if(!opt(d.msg,280))fail('Message too long');
  const provider=L.kind==='offer'?L.owner:a,receiver=L.kind==='offer'?a:L.owner;
  let sw=null;
  if(d.swap!=null){sw=S.listings[d.swap];
   if(!sw||!sw.active||sw.kind!=='offer'||sw.owner!==receiver||sw.id===L.id)fail('The swap must be an active offer from the person receiving');
   if(!hrs(d.swapHours))fail('Swap hours must be 0–40 in quarter-hour steps')}
  S.trades[tx.id]={id:tx.id,listing:L.id,swap:sw?sw.id:null,hours:d.hours,swapHours:sw?d.swapHours:0,provider,receiver,proposer:a,party:L.owner,status:'proposed',msg:clean(d.msg,280),created:now,updated:now,confirms:{},kudos:{},notes:[],dispute:null,outcome:null,pending:!conf};
  break}
 case 'ACCEPT':{const T=S.trades[d.trade];if(!T||T.status!=='proposed')fail('Nothing to accept');if(a!==T.party)fail('Only the listing owner can accept');
  if(!S.listings[T.listing].active||(T.swap&&!S.listings[T.swap].active))fail('A listing in this trade was withdrawn');
  checkCredit(S,T);T.status='accepted';T.updated=now;T.acceptedAt=now;break}
 case 'CANCEL':{const T=S.trades[d.trade];party(T);
  if(T.status!=='proposed'&&T.status!=='accepted')fail('This trade can no longer be cancelled');
  if(Object.keys(T.confirms).length)fail('One side already confirmed it happened. Open a dispute instead.');
  T.cancelledFrom=T.status;T.status='cancelled';T.cancelledBy=a;T.updated=now;T.endedAt=now;break}
 case 'CONFIRM':{const T=S.trades[d.trade];party(T);if(T.status!=='accepted')fail('Trade is not in progress');if(T.confirms[a])fail('You already confirmed');
  if(T.confirms[other(T)]){checkCredit(S,T);T.confirms[a]=now;settle(S,T,'full','both',now)}else{T.confirms[a]=now;T.updated=now}
  break}
 case 'FINALIZE':{const T=S.trades[d.trade];party(T);if(T.status!=='accepted')fail('Trade is not in progress');
  if(!T.confirms[a])fail('Confirm the trade first');if(T.confirms[other(T)])fail('Already confirmed by both');
  if(now-T.confirms[a]<N.net.silence)fail('The other side still has '+dur(N.net.silence-(now-T.confirms[a]))+' to respond');
  try{checkCredit(S,T)}catch(e){fail(e.message+'. Open a dispute instead.')}
  settle(S,T,'full','silence',now);break}
 case 'DISPUTE':{const T=S.trades[d.trade];party(T);if(T.status!=='accepted')fail('Only trades in progress can be disputed');
  if(!DREASONS[d.reason])fail('Pick a reason');if(!str(d.text,10,600))fail('Describe what happened in at least 10 characters');
  T.status='disputed';T.updated=now;
  T.dispute={by:a,reason:d.reason,opened:now,statements:{[a]:d.text.trim()},offer:null,votes:{},jury:0};
  T.dispute.jury=Math.min(JURY,Object.values(S.members).filter(m=>eligibleJuror(m,T)).length);
  S.members[T.provider].disputes++;S.members[T.receiver].disputes++;S.stats.disputes++;break}
 case 'STATEMENT':{const T=S.trades[d.trade];party(T);if(T.status!=='disputed')fail('No open dispute');if(!str(d.text,10,600))fail('Statement must be 10–600 characters');
  T.dispute.statements[a]=d.text.trim();T.updated=now;break}
 case 'SETTLE':{const T=S.trades[d.trade];party(T);if(T.status!=='disputed')fail('No open dispute');if(!OUTCOMES[d.outcome])fail('Pick an outcome');if(!opt(d.note,200))fail('Note too long');
  T.dispute.offer={by:a,outcome:d.outcome,note:clean(d.note,200),at:now};T.updated=now;break}
 case 'AGREE':{const T=S.trades[d.trade];party(T);if(T.status!=='disputed')fail('No open dispute');const o=T.dispute.offer;
  if(!o)fail('There is no settlement offer');if(o.by===a)fail('The other side has to agree to your offer');
  settle(S,T,o.outcome,'agreement',now);break}
 case 'VOTE':{const T=S.trades[d.trade];if(!T||T.status!=='disputed')fail('No open dispute');
  if(!eligibleJuror(me,T))fail('Jurors are members outside the trade who had a completed trade or a vouch before it was disputed');
  if(T.dispute.votes[a])fail('You already voted');const n=Object.keys(T.dispute.votes).length;if(!T.dispute.jury||n>=T.dispute.jury)fail('The jury is full');
  if(!OUTCOMES[d.outcome])fail('Pick an outcome');if(!opt(d.note,200))fail('Note too long');
  T.dispute.votes[a]={outcome:d.outcome,note:clean(d.note,200),at:now};me.jury++;T.updated=now;
  if(n+1>=T.dispute.jury){const c={};Object.values(T.dispute.votes).forEach(v=>c[v.outcome]=(c[v.outcome]||0)+1);
   const win=Object.keys(c).find(k=>c[k]>T.dispute.jury/2)||'half';settle(S,T,win,'jury',now)}
  break}
 case 'KUDOS':{const T=S.trades[d.trade];party(T);if(T.status!=='completed')fail('Reviews come after a completed trade');if(T.kudos[a])fail('You already reviewed this trade');
  if(now-T.updated>REVIEW_DAYS*864e5)fail('Reviews close '+REVIEW_DAYS+' days after a trade');
  if(d.stars!=null&&!(Number.isInteger(d.stars)&&d.stars>=1&&d.stars<=5))fail('Pick 1 to 5 stars');
  const tags=Array.isArray(d.tags)?d.tags:[];if(tags.length>TAGS.length||tags.some(t=>!TAGS.includes(t))||new Set(tags).size!==tags.length)fail('Unknown courtesy tag');
  if(!opt(d.note,600))fail('Keep the review under 600 characters');
  const to=S.members[other(T)],st=d.stars||null;T.kudos[a]={tags,note:clean(d.note,600),stars:st,ts:now,review:tx.id};to.courtesy++;tags.forEach(t=>to.tags[t]=(to.tags[t]||0)+1);S.stats.kudos++;
  if(st){to.revN++;to.revSum+=st;to.hist[st-1]++}me.revGiven++;
  S.reviews[tx.id]={id:tx.id,trade:T.id,listing:T.listing,by:a,about:to.addr,role:a===T.provider?'provider':'receiver',stars:st,tags,text:clean(d.note,600),ts:now,reply:null,flags:{},hidden:false,pending:!conf};break}
 case 'REPLY':{const R=S.reviews[d.review];if(!R)fail('Review not found');if(R.about!==a)fail('Only the person reviewed can reply');if(R.reply)fail('You already replied');
  if(!str(d.text,3,400))fail('Reply must be 3–400 characters');R.reply={text:d.text.trim(),ts:now};break}
 case 'FLAGREVIEW':{const R=S.reviews[d.review];if(!R)fail('Review not found');if(R.by===a)fail('That is your own review');if(!trusted(me))fail('Members with a trade or a vouch can report');
  if(R.flags[a])fail('You already reported this review');if(!RVREASONS[d.reason])fail('Pick a reason');R.flags[a]=d.reason;if(Object.keys(R.flags).length>=3)R.hidden=true;break}
 case 'NOTE':{const T=S.trades[d.trade];party(T);if(!['proposed','accepted','disputed'].includes(T.status))fail('This trade is closed');
  if(!str(d.text,1,280))fail('Note must be 1–280 characters');T.notes.push({from:a,text:d.text.trim(),ts:now});T.updated=now;break}
 case 'PHOTOS':{const L=S.listings[d.listing];if(!L||L.owner!==a)fail('Not your listing');L.imgs=imgsOf(d.imgs);break}
 case 'CAUSE':{
  if(!trusted(me))fail('Complete a trade or get a vouch before starting a cause');
  if(!str(d.title,3,70))fail('Name must be 3–70 characters');if(!opt(d.desc,500)||!opt(d.where,60))fail('A field is too long');
  if(!Number.isInteger(d.goal)||d.goal<1||d.goal>1000)fail('Goal must be 1–1000 hours');
  S.causes[tx.id]={id:tx.id,steward:a,title:d.title.trim(),desc:clean(d.desc,500),where:clean(d.where,60),country:me.country,goal:d.goal,bal:0,raised:0,granted:0,donors:{},endorsed:{},verified:false,grants:[],updates:[],created:now,active:true,pending:!conf};break}
 case 'ENDORSE':{const C=S.causes[d.cause];if(!C)fail('Cause not found');if(C.steward===a)fail('Stewards cannot endorse their own cause');
  if(!trusted(me))fail('Members with a trade or a vouch can endorse');if(C.endorsed[a])fail('You already endorsed this cause');
  C.endorsed[a]=now;if(Object.keys(C.endorsed).length>=ENDORSE_N)C.verified=true;break}
 case 'GIVE':{
  if(!hrs(d.hours)||d.hours<=0)fail('Give 0.25–40 hours in quarter-hour steps');if(!opt(d.note,200))fail('Note too long');
  const C=S.causes[d.to],M=S.members[d.to];if(!C&&!M)fail('Pick a cause or a member');if(d.to===a)fail('You cannot give to yourself');
  if(C&&!C.active)fail('That cause is closed');
  if(me.bal-d.hours< -1e-9)fail('You can donate from a positive balance only. You have '+sfmt(me.bal)+' h.');
  me.bal-=d.hours;me.donated+=d.hours;S.stats.donated+=d.hours;
  if(C){C.bal+=d.hours;C.raised+=d.hours;C.donors[a]=(C.donors[a]||0)+d.hours}else{M.bal+=d.hours;M.gifts+=d.hours}
  S.flows.push({id:tx.id,from:a,to:d.to,h:d.hours,kind:'give',note:clean(d.note,200),ts:now});break}
 case 'GRANT':{const C=S.causes[d.cause];if(!C||C.steward!==a)fail('Only the steward can grant from this cause');
  if(!C.verified)fail('A cause needs '+ENDORSE_N+' endorsements before it can make grants');
  const M=S.members[d.to];if(!M)fail('Member not found');if(d.to===a)fail('Stewards cannot grant to themselves');
  if(!hrs(d.hours)||d.hours<=0)fail('Grant 0.25–40 hours in quarter-hour steps');if(d.hours>C.bal+1e-9)fail('The cause holds '+fmt(C.bal)+' h');
  if(!str(d.note,3,200))fail('Say what the grant is for (3–200 characters)');
  C.bal-=d.hours;C.granted+=d.hours;M.bal+=d.hours;M.gifts+=d.hours;S.stats.granted+=d.hours;C.grants.push({to:d.to,h:d.hours,note:d.note.trim(),ts:now});
  S.flows.push({id:tx.id,from:C.id,to:d.to,h:d.hours,kind:'grant',note:d.note.trim(),ts:now});break}
 case 'IMPACT':{const C=S.causes[d.cause];if(!C||C.steward!==a)fail('Only the steward can post updates for this cause');
  if(!str(d.text,10,400))fail('Describe the impact in 10–400 characters');
  if(d.people!=null&&!(Number.isInteger(d.people)&&d.people>=0&&d.people<=100000))fail('People reached must be a whole number up to 100,000');
  (C.updates=C.updates||[]).push({id:tx.id,text:d.text.trim(),people:d.people==null?null:d.people,ts:now});break}
 case 'VLOG':{const C=S.causes[d.cause];if(!C)fail('Cause not found');if(!C.active)fail('That cause is closed');
  if(!hrs(d.hours)||d.hours<0.25||d.hours>12)fail('Log 0.25–12 hours in quarter-hour steps');
  if(!str(d.task,3,140))fail('Say what you did in 3–140 characters');
  if(typeof d.day!=='number'||!Number.isFinite(d.day)||d.day>now+36*3600e3||d.day<now-366*864e5)fail('Pick a day in the past year, not in the future');
  if(d.company!=null){const co=S.companies[d.company];if(!co||!co.members[a])fail('You are not on that company team')}
  const same=Object.values(S.vlogs).filter(x=>x.by===a&&x.status!=='declined'&&Math.abs(x.day-d.day)<432e5).reduce((s,x)=>s+x.hours,0);
  if(same+d.hours>16+1e-9)fail('That would be more than 16 volunteer hours on one day');
  S.vlogs[tx.id]={id:tx.id,by:a,cause:d.cause,hours:d.hours,day:d.day,task:d.task.trim(),company:d.company||null,status:'pending',checker:null,note:'',ts:now};break}
 case 'VCHECK':{const L=S.vlogs[d.log];if(!L)fail('Volunteer log not found');if(L.status!=='pending')fail('These hours were already '+(L.status==='verified'?'confirmed':'declined'));
  const C=S.causes[L.cause];if(!C)fail('Cause not found');if(L.by===a)fail('You cannot confirm your own hours');
  if(L.by===C.steward){if(!C.endorsed[a])fail('An endorser of the cause confirms the steward’s own hours')}else if(C.steward!==a)fail('Only the cause’s steward can confirm these hours');
  if(typeof d.ok!=='boolean')fail('Confirm or decline');if(!opt(d.note,140))fail('Note too long');
  L.status=d.ok?'verified':'declined';L.checker=a;L.ctx=tx.id;L.note=clean(d.note,140);L.checked=now;
  if(d.ok){const M=S.members[L.by];if(M)M.vhours=(M.vhours||0)+L.hours;S.stats.vhours=(S.stats.vhours||0)+L.hours;C.vhours=(C.vhours||0)+L.hours;const co=L.company&&S.companies[L.company];if(co)co.vhours+=L.hours}
  break}
 case 'COMPANY':{
  if(!str(d.name,2,60))fail('Name must be 2–60 characters');if(!opt(d.desc,300))fail('Description too long');
  if(d.site&&!(str(d.site,10,80)&&/^https:\/\/[^\s<>"']+\.[^\s<>"']+$/.test(d.site)))fail('The website must start with https://');
  if(!Number.isInteger(d.goal)||d.goal<0||d.goal>100000)fail('The yearly goal must be 0–100,000 hours');
  const nm=d.name.trim();if(Object.values(S.companies).some(c=>c.name.toLowerCase()===nm.toLowerCase()))fail('A team with that name exists');
  if(Object.values(S.companies).filter(c=>c.admins[a]).length>=5)fail('You can run up to 5 teams');
  S.companies[tx.id]={id:tx.id,name:nm,desc:clean(d.desc,300),site:d.site?d.site.trim():'',goal:d.goal,admins:{[a]:now},members:{[a]:now},requests:{},vhours:0,created:now,by:a};break}
 case 'CEDIT':{const co=S.companies[d.company];if(!co)fail('Team not found');if(!co.admins[a])fail('Only a team admin can edit it');
  if(!opt(d.desc,300))fail('Description too long');if(d.site&&!(str(d.site,10,80)&&/^https:\/\/[^\s<>"']+\.[^\s<>"']+$/.test(d.site)))fail('The website must start with https://');
  if(!Number.isInteger(d.goal)||d.goal<0||d.goal>100000)fail('The yearly goal must be 0–100,000 hours');
  co.desc=clean(d.desc,300);co.site=d.site?d.site.trim():'';co.goal=d.goal;break}
 case 'CJOIN':{const co=S.companies[d.company];if(!co)fail('Team not found');if(co.members[a])fail('You are already on this team');if(co.requests[a])fail('Your request is already waiting');
  if(Object.keys(co.requests).length>=200)fail('This team has too many requests waiting');co.requests[a]=now;break}
 case 'CADMIT':{const co=S.companies[d.company];if(!co)fail('Team not found');if(!co.admins[a])fail('Only a team admin can let people in');
  if(!co.requests[d.who])fail('No request from that member');if(typeof d.ok!=='boolean')fail('Let in or decline');
  delete co.requests[d.who];if(d.ok)co.members[d.who]=now;break}
 case 'CLEAVE':{const co=S.companies[d.company];if(!co)fail('Team not found');if(!co.members[a])fail('You are not on this team');
  if(co.admins[a]&&Object.keys(co.admins).length===1&&Object.keys(co.members).length>1)fail('Make another member an admin before you leave');
  delete co.members[a];delete co.admins[a];break}
 case 'CADMIN':{const co=S.companies[d.company];if(!co)fail('Team not found');if(!co.admins[a])fail('Only a team admin can do that');
  if(!co.members[d.who])fail('That member is not on the team');if(co.admins[d.who])fail('Already an admin');co.admins[d.who]=now;break}
 case 'CREMOVE':{const co=S.companies[d.company];if(!co)fail('Team not found');if(!co.admins[a])fail('Only a team admin can do that');
  if(d.who===a)fail('Use Leave team to leave');if(!co.members[d.who])fail('That member is not on the team');
  delete co.members[d.who];delete co.admins[d.who];break}
 case 'MENTOR':{
  if(d.on){if(!canMentor(me))fail(`Mentors need ${MENTOR_MIN} completed trades and an average rating of 4 stars or more`);
   if(!Array.isArray(d.areas)||!d.areas.length||d.areas.length>4||d.areas.some(x=>!SECTORS[x])||new Set(d.areas).size!==d.areas.length)fail('Pick 1 to 4 life areas you can mentor in');
   if(!Number.isInteger(d.cap)||d.cap<1||d.cap>5)fail('Take on 1 to 5 newcomers at a time');if(!opt(d.note,200))fail('Keep the note under 200 characters');
   me.mentor={on:true,areas:d.areas.slice(),cap:d.cap,note:clean(d.note,200),since:(me.mentor&&me.mentor.since)||now}}
  else{if(!me.mentor||!me.mentor.on)fail('You are not taking newcomers');me.mentor.on=false}
  break}
 case 'MASK':{const M=S.members[d.mentor];if(d.mentor===a)fail('You cannot mentor yourself');if(!M||!M.mentor||!M.mentor.on)fail('That member is not taking newcomers');
  if(me.done>=MENTEE_MAX)fail(`Mentoring is for members with fewer than ${MENTEE_MAX} completed trades`);
  if(Object.values(S.mentorships).some(x=>x.mentee===a&&(x.status==='asked'||x.status==='active')))fail('You already have a mentor or a request waiting');
  if(!SECTORS[d.area]||!M.mentor.areas.includes(d.area))fail('Pick one of the life areas this mentor covers');if(!str(d.goal,10,280))fail('Say what you would like help with in 10–280 characters');
  if(mentees(S,d.mentor)>=M.mentor.cap)fail(M.name+' has no free places right now');
  S.mentorships[tx.id]={id:tx.id,mentor:d.mentor,mentee:a,area:d.area,goal:d.goal.trim(),status:'asked',created:now,started:null,ended:null,checks:[],note:''};break}
 case 'MREPLY':{const X=S.mentorships[d.id];if(!X)fail('Mentorship not found');if(X.mentor!==a)fail('Only the mentor can answer');if(X.status!=='asked')fail('This request was already answered');
  if(!opt(d.note,200))fail('Keep the note under 200 characters');
  if(d.ok){if(mentees(S,a)>=((me.mentor&&me.mentor.cap)||0))fail('You have no free places. Raise your limit or end a mentorship first');const T=S.members[X.mentee];if(T.menteeOf)fail(T.name+' already has a mentor');
   X.status='active';X.started=now;T.menteeOf=X.id;S.stats.mentorships=(S.stats.mentorships||0)+1}
  else{X.status='declined';X.ended=now}
  X.note=clean(d.note,200);break}
 case 'MCHECK':{const X=S.mentorships[d.id];if(!X)fail('Mentorship not found');if(a!==X.mentor&&a!==X.mentee)fail('Not your mentorship');if(X.status!=='active')fail('This mentorship is not active');
  if(!str(d.note,3,280))fail('Write 3–280 characters about the session');if(X.checks.length>=200)fail('This mentorship has reached 200 sessions');
  X.checks.push({by:a,note:d.note.trim(),at:now});break}
 case 'MEND':{const X=S.mentorships[d.id];if(!X)fail('Mentorship not found');if(a!==X.mentor&&a!==X.mentee)fail('Not your mentorship');if(!opt(d.note,280))fail('Keep the note under 280 characters');
  if(X.status==='asked'){if(a!==X.mentee)fail('Accept or decline the request instead');X.status='withdrawn'}
  else if(X.status==='active'){const T=S.members[X.mentee];
   if(d.how==='graduated'){if(a!==X.mentor)fail('The mentor marks the graduation');if(X.checks.length<GRAD_CHECKS)fail(`Log at least ${GRAD_CHECKS} sessions first`);if(T.done<GRAD_T)fail(`${T.name} needs ${GRAD_T} completed trades to graduate`);
    X.status='graduated';me.graduates=(me.graduates||0)+1;S.stats.graduates=(S.stats.graduates||0)+1}
   else X.status='ended';
   if(T.menteeOf===X.id)delete T.menteeOf}
  else fail('This mentorship has already ended');
  X.ended=now;X.endedBy=a;X.endNote=clean(d.note,280);break}
 case 'FPOST':{if(!FBOARDS[d.board])fail('Pick a board');if(!str(d.title,5,100))fail('The title needs 5–100 characters');if(!str(d.body,10,4000))fail('Write 10–4000 characters');
  if(d.listing!=null&&!S.listings[d.listing])fail('Listing not found');
  const lim=me.done||me.vouches?10:3;if(Object.values(S.threads).filter(x=>x.by===a&&now-x.created<864e5).length>=lim)fail(`You can start ${lim} threads a day`);
  S.threads[tx.id]={id:tx.id,board:d.board,by:a,title:d.title.trim(),body:d.body.trim(),listing:d.listing||null,created:now,last:now,lastBy:a,replies:[],helpful:{},flags:{},hidden:false,solved:null,solvedAt:null};S.stats.threads=(S.stats.threads||0)+1;break}
 case 'FREPLY':{const T=S.threads[d.thread];if(!T)fail('Thread not found');if(T.hidden)fail('This thread is hidden after reports');if(!str(d.body,2,2000))fail('Write 2–2000 characters');if(T.replies.length>=500)fail('This thread is full. Start a new one');
  let n=0;for(const x of Object.values(S.threads))for(const r of x.replies)if(r.by===a&&now-r.at<864e5)n++;if(n>=40)fail('You can post 40 replies a day');
  T.replies.push({id:tx.id,by:a,body:d.body.trim(),at:now,helpful:{},flags:{},hidden:false});T.last=now;T.lastBy=a;S.stats.posts=(S.stats.posts||0)+1;break}
 case 'FVOTE':{const T=S.threads[d.thread];if(!T)fail('Thread not found');const P=fTarget(T,d.reply);if(!P)fail('Post not found');if(P.by===a)fail('You cannot mark your own post helpful');const W=S.members[P.by];
  if(d.on){if(P.helpful[a])fail('You already marked this helpful');P.helpful[a]=now;W.helpful=(W.helpful||0)+1}
  else{if(!P.helpful[a])fail('You had not marked this helpful');delete P.helpful[a];W.helpful=Math.max(0,(W.helpful||0)-1)}
  break}
 case 'FFLAG':{const T=S.threads[d.thread];if(!T)fail('Thread not found');const P=fTarget(T,d.reply);if(!P)fail('Post not found');if(P.by===a)fail('That is your own post');if(!FREASONS[d.reason])fail('Pick a reason');if(P.flags[a])fail('You already reported this');
  if(!(me.done>=1||me.vouches>=1||me.n<=10))fail('Members with a trade or a vouch can report');P.flags[a]=d.reason;if(Object.keys(P.flags).length>=3)P.hidden=true;break}
 case 'FSOLVE':{const T=S.threads[d.thread];if(!T)fail('Thread not found');if(T.by!==a)fail('Only the person who started the thread can pick the answer');
  const prev=T.solved&&T.replies.find(x=>x.id===T.solved),drop=()=>{if(prev){const pm=S.members[prev.by];pm.solved=Math.max(0,(pm.solved||0)-1)}};
  if(d.reply){const R=T.replies.find(x=>x.id===d.reply);if(!R)fail('Reply not found');if(R.by===a)fail('Pick a reply from someone else');if(R.hidden)fail('That reply is hidden');if(T.solved===R.id)fail('That is already the answer');
   drop();T.solved=R.id;T.solvedAt=now;const rm=S.members[R.by];rm.solved=(rm.solved||0)+1}
  else{if(!prev)fail('No answer is picked');drop();T.solved=null;T.solvedAt=null}
  break}
 case 'SALE':{
  if(!str(d.title,3,70))fail('Name must be 3–70 characters');if(!opt(d.desc,300)||!opt(d.where,60))fail('A field is too long');
  if(typeof d.start!=='number'||typeof d.end!=='number'||d.end<=d.start||d.end-d.start>14*864e5||d.end<=now||d.start>now+60*864e5)fail('A yard sale runs up to 14 days and must end in the future');
  if(d.cause!=null&&!(S.causes[d.cause]&&S.causes[d.cause].active))fail('Pick an active cause');
  S.sales[tx.id]={id:tx.id,host:a,title:d.title.trim(),desc:clean(d.desc,300),where:clean(d.where,60),country:me.country,start:d.start,end:d.end,open:!!d.open,cause:d.cause||null,items:[],created:now,pending:!conf};break}
 case 'BID':{const L=S.listings[d.listing],A=L&&L.auction;
  if(!A||!L.active)fail('This auction is closed');if(L.owner===a)fail('You cannot bid on your own auction');if(now>A.ends)fail('Bidding has ended');
  if(!hrs(d.hours))fail('Bid 0–40 hours in quarter-hour steps');if(!opt(d.note,200))fail('Note too long');
  let sw=null;
  if(d.swap!=null){if(!A.swaps)fail('This auction takes time credits only');sw=S.listings[d.swap];if(!sw||!sw.active||sw.kind!=='offer'||sw.owner!==a||sw.auction)fail('Swap one of your own active offers')}
  else{const top=topBid(A);if(d.hours<A.reserve)fail('The opening bid is '+fmt(A.reserve)+' h');if(A.bids.length&&d.hours<top+0.25)fail('Bid at least '+fmt(top+0.25)+' h, or offer a swap')}
  if(me.bal-d.hours< -limitOf(me)-1e-9)fail('That would pass your −'+limitOf(me)+' h credit limit');
  A.bids.push({id:tx.id,by:a,hours:d.hours,swap:sw?sw.id:null,swapHours:sw?sw.hours:0,note:clean(d.note,200),ts:now});
  if(A.ends-now<N.net.ext){A.ends=now+N.net.ext;A.ext++}
  S.stats.bids++;break}
 case 'AWARD':{const L=S.listings[d.listing],A=L&&L.auction;
  if(!A||L.owner!==a)fail('Not your auction');if(!L.active||A.awarded)fail('This auction is already closed');
  const b=A.bids.find(x=>x.id===d.bid);if(!b)fail('Bid not found');
  const W=b.swap&&S.listings[b.swap];if(b.swap&&(!W||!W.active))fail('The swap in that bid was withdrawn');
  const T={id:tx.id,listing:L.id,swap:W?W.id:null,hours:b.hours+(W?b.swapHours:0),swapHours:W?b.swapHours:0,provider:a,receiver:b.by,proposer:b.by,party:a,status:'accepted',msg:b.note,created:now,updated:now,confirms:{},kudos:{},notes:[],dispute:null,outcome:null,auction:true,pending:!conf};
  checkCredit(S,T);S.trades[tx.id]=T;A.awarded={bid:b.id,trade:tx.id,at:now};L.active=false;break}
 case 'GROUP':{
  if(!str(d.title,3,70))fail('Title must be 3–70 characters');if(!opt(d.desc,400))fail('Description too long');
  if(!Array.isArray(d.legs)||d.legs.length<2||d.legs.length>GLEGS)fail('A group trade has 2 to '+GLEGS+' parts');
  const legs=d.legs.map((l,i)=>{if(!l||typeof l!=='object')fail('Each part needs a giver and a receiver');
   if(!S.members[l.giver]||!S.members[l.receiver])fail('Every part needs two members');if(l.giver===l.receiver)fail('Nobody can trade with themselves');
   if(!hrs(l.hours)||l.hours<=0)fail('Each part is 0.25–40 hours in quarter-hour steps');if(!PILLARS[l.pillar])fail('Pick goods, a service or knowledge for each part');
   if(!str(l.what,2,60))fail('Say what each part is, in 2–60 characters');
   return{i,giver:l.giver,receiver:l.receiver,hours:l.hours,pillar:l.pillar,what:l.what.trim(),state:'open',note:'',ts:0,paid:0}});
  const ps=[...new Set(legs.flatMap(l=>[l.giver,l.receiver]))];
  if(ps.length>GMAX)fail('A group trade has up to '+GMAX+' members');if(!ps.includes(a))fail('You must take part in your own group trade');
  if(d.event!=null&&!S.events[d.event])fail('Event not found');
  S.groups[tx.id]={id:tx.id,org:a,title:d.title.trim(),desc:clean(d.desc,400),legs,members:ps,joined:{[a]:now},status:'forming',created:now,updated:now,active:0,skill:!!d.skill,event:d.event||null,resolvedBy:null,cancelledBy:null,pending:!conf};
  S.stats.groups++;break}
 case 'GJOIN':{const G=S.groups[d.group];if(!G)fail('Group trade not found');if(!G.members.includes(a))fail('You are not part of this group trade');
  if(G.status!=='forming')fail('This group trade is no longer forming');if(G.joined[a])fail('You already joined');
  const all=G.members.every(x=>x===a||G.joined[x]);
  if(all)for(const x of G.members){const m=S.members[x],n=gnet(G,x);if(m.bal+n< -limitOf(m)-1e-9)fail(m.name+' would pass their −'+limitOf(m)+' h credit limit')}
  G.joined[a]=now;G.updated=now;if(all){G.status='active';G.active=now}break}
 case 'GLEAVE':{const G=S.groups[d.group];if(!G||!G.members.includes(a))fail('Not your group trade');if(G.status!=='forming')fail('Only a forming group trade can be called off');
  G.status='cancelled';G.cancelledBy=a;G.updated=now;break}
 case 'GDONE':case 'GISSUE':case 'GVOID':{const G=S.groups[d.group];if(!G)fail('Group trade not found');if(G.status!=='active')fail('This group trade is not in progress');
  const l=G.legs[d.leg];if(!l)fail('Part not found');
  if(tx.type==='GVOID'){if(l.giver!==a)fail('Only the giver can withdraw a part');if(l.state==='done'||l.state==='void')fail('That part is already settled');l.state='void'}
  else{if(l.receiver!==a)fail('Only the receiver can confirm or report a part');
   if(tx.type==='GDONE'){if(l.state!=='open'&&l.state!=='issue')fail('That part is already settled');l.state='done'}
   else{if(l.state!=='open')fail('You can report a problem on an open part');if(!str(d.text,3,300))fail('Describe the problem in 3–300 characters');l.state='issue';l.note=d.text.trim()}}
  l.ts=now;G.updated=now;if(G.legs.every(x=>x.state==='done'||x.state==='void'))settleGroup(S,G,'all',now);break}
 case 'GCLOSE':{const G=S.groups[d.group];if(!G||!G.members.includes(a))fail('Not your group trade');if(G.status!=='active')fail('This group trade is not in progress');
  if(now-G.active<N.net.silence)fail('Members still have '+dur(N.net.silence-(now-G.active))+' to confirm their parts');
  settleGroup(S,G,'silence',now);break}
 case 'EVENT':{
  if(!str(d.title,3,70))fail('Title must be 3–70 characters');if(!opt(d.desc,500)||!opt(d.where,60))fail('A field is too long');
  if(!EVKINDS[d.kind])fail('Pick a kind of event');if(d.reach!=='local'&&d.reach!=='remote')fail('Pick in person or online');
  if(typeof d.start!=='number'||typeof d.end!=='number'||d.end<=d.start||d.end-d.start>3*864e5||d.start<now-3600e3||d.start>now+180*864e5)fail('An event lasts up to 3 days and starts within 6 months');
  if(!Number.isInteger(d.cap)||d.cap<0||d.cap>500)fail('Places are 0 (no limit) to 500');
  if(!hrs(d.hours)||d.hours>8)fail('A place costs 0–8 hours');
  let cause=null;if(d.cause!=null){cause=S.causes[d.cause];if(!cause||!cause.active)fail('Pick an active cause')}
  if(d.sector!=null&&!SECTORS[d.sector])fail('Pick a life area');
  S.events[tx.id]={id:tx.id,host:a,kind:d.kind,title:d.title.trim(),desc:clean(d.desc,500),where:clean(d.where,60),reach:d.reach,country:me.country,start:d.start,end:d.end,cap:d.cap,hours:d.hours,cause:cause?cause.id:null,sector:d.sector||null,going:[],wait:[],rsvp:{},checkins:{},status:'on',created:now,pending:!conf};
  S.stats.events++;break}
 case 'RSVP':{const E=S.events[d.event];if(!E||E.status!=='on')fail('This event is not taking replies');if(E.host===a)fail('You are hosting this event');
  if(now>E.end)fail('This event has ended');if(E.rsvp[a])fail('You already replied');if(!opt(d.note,140))fail('Note too long');
  if(E.hours&&me.bal-E.hours< -limitOf(me)-1e-9)fail('A place costs '+fmt(E.hours)+' h, which would pass your −'+limitOf(me)+' h credit limit');
  (E.cap&&E.going.length>=E.cap?E.wait:E.going).push(a);E.rsvp[a]={ts:now,note:clean(d.note,140)};break}
 case 'UNRSVP':{const E=S.events[d.event];if(!E||!E.rsvp[a])fail('You have not replied to this event');if(E.checkins[a])fail('You already checked in');
  if(now>E.start)fail('The event has already started');
  E.going=E.going.filter(x=>x!==a);E.wait=E.wait.filter(x=>x!==a);delete E.rsvp[a];
  while(E.wait.length&&(!E.cap||E.going.length<E.cap))E.going.push(E.wait.shift());break}
 case 'CHECKIN':{const E=S.events[d.event];if(!E||E.status!=='on')fail('Event not found');if(!E.going.includes(a))fail('Only people with a place can check in');
  if(E.checkins[a])fail('You already checked in');if(now<E.start-3600e3||now>E.end+864e5)fail('Check in from an hour before the start until a day after the end');
  const h=E.hours;
  if(h){if(me.bal-h< -limitOf(me)-1e-9)fail('That would pass your −'+limitOf(me)+' h credit limit');me.bal-=h;
   const C=E.cause&&S.causes[E.cause];
   if(C){C.bal+=h;C.raised+=h;C.donors[a]=(C.donors[a]||0)+h;me.donated+=h;S.stats.donated+=h;S.flows.push({id:tx.id,from:a,to:C.id,h,kind:'event',note:E.title,ts:now})}
   else{const H=S.members[E.host];H.bal+=h;H.gave+=h;me.got+=h;if(TEACHEV[E.kind]){H.knowledge+=h;S.stats.knowledge+=h}S.stats.hours+=h}}
  E.checkins[a]=now;me.events++;S.stats.checkins++;break}
 case 'ECANCEL':{const E=S.events[d.event];if(!E||E.host!==a)fail('Not your event');if(E.status!=='on')fail('Already cancelled');
  if(now>E.start)fail('The event has already started');E.status='cancelled';break}
 default:fail('Unknown transaction type')}
 S.txIndex[tx.id]=conf?-1:'pool';
}

// ================= blocks, fork choice, mining =================
const N={blocks:new Map(),best:[],state:emptyState(),view:emptyState(),pool:new Map(),poolErr:{},bad:new Set(),good:new Set(),dropped:new Set(),
 mode:store.get('mode','live'),net:NETS.live,storeImpl:null,db:undefined,user:null,isOwner:false,cu:null,loading:true,mining:false,auto:store.get('auto',true),
 genesis:null,msgs:new Map(),plain:new Map(),msgUn:null,assets:null,keys:store.get('keys',null)||[],demo:store.get('demo13',null)||[],me:null,lastTip:null,houseBrand:null};
const hdr=(b,root)=>sha([b.v,b.height,b.prev,b.ts,b.miner,root,b.nonce].join('|'));
const rootOf=txs=>sha(txs.map(t=>t.id).join('|'));
function chainTo(tip){const path=[];let b=tip;const guard=new Set();while(b){if(guard.has(b.hash)||path.length>1e6)return null;guard.add(b.hash);path.push(b);if(b.prev===N.genesis.hash)return path.reverse();b=N.blocks.get(b.prev)}return null}
async function checkBlock(b,prev){
 if(N.good.has(b.hash))return;
 if(b.v!==PROTO)fail('wrong protocol');
 if(!Number.isInteger(b.height)||b.height!==prev.height+1||b.prev!==prev.hash)fail('bad link');
 if(typeof b.ts!=='number'||b.ts<prev.ts)fail('bad time');
 if(b.ts>Date.now()+7200e3)throw new Error('future');
 if(typeof b.miner!=='string'||b.miner.length>64||!Number.isInteger(b.nonce)||!Array.isArray(b.txs)||!b.txs.length||b.txs.length>MAXTX)fail('bad shape');
 const h=await hdr(b,await rootOf(b.txs));if(h!==b.hash||!h.startsWith(DIFF))fail('bad proof of work');
 for(const tx of b.txs)if(!await verifyTx(tx))fail('bad signature');
 N.good.add(b.hash);
}
async function validate(path,base){
 let S,start,prev;
 if(base){S=structuredClone(base.S);start=base.from;prev=path[start-1]||N.genesis}else{S=emptyState();start=0;prev=N.genesis}
 for(let i=start;i<path.length;i++){const b=path[i];
  try{await checkBlock(b,prev);for(const tx of b.txs){const f0=S.flows.length;applyTx(S,tx,true,b.ts);S.txIndex[tx.id]=b.height;for(let i=f0;i<S.flows.length;i++){S.flows[i].blk=b.height;S.flows[i].tx=tx.id}}}
  catch(e){if(e.message!=='future')N.bad.add(b.hash);throw e}
  prev=b}
 return S}
async function resolve(){
 const tip=N.best.at(-1);
 const cands=[...N.blocks.values()].filter(b=>!N.bad.has(b.hash)).sort((x,y)=>y.height-x.height||(x.hash<y.hash?-1:1));
 let found=false;
 for(const c of cands){
  if(tip&&c.hash===tip.hash){found=true;break}
  const path=chainTo(c);if(!path)continue;
  const base=tip&&path.length>=N.best.length&&path[N.best.length-1].hash===tip.hash?{S:N.state,from:N.best.length}:null;
  try{N.state=await validate(path,base);N.best=path;found=true;break}catch(e){}
 }
 if(!found){N.best=[];N.state=emptyState()}
 // transactions stranded in losing forks go back to the pool
 const onBest=new Set(N.best.map(b=>b.hash)),tipH=N.best.length;
 for(const b of N.blocks.values())if(!onBest.has(b.hash)&&!N.bad.has(b.hash)&&b.height>tipH-8)for(const t of b.txs)if(!N.state.txIndex[t.id]&&!N.pool.has(t.id)&&goodTx.has(t.id))N.pool.set(t.id,t);
 recomputeView();
 if(N.mode==='live'&&N.best.length)store.set('cache.live2',N.best.slice(-400));
 pruneIncluded();
}
function recomputeView(){
 const V=structuredClone(N.state),now=Date.now();N.poolErr={};
 [...N.pool.values()].sort((a,b)=>a.ts-b.ts).forEach(tx=>{if(N.state.txIndex[tx.id])return;const f0=V.flows.length;try{applyTx(V,tx,false,now);for(let i=f0;i<V.flows.length;i++)V.flows[i].tx=tx.id}catch(e){N.poolErr[tx.id]=e.message;V.flows.length=f0}});
 N.view=V;
}
function pruneIncluded(){
 const tipH=N.best.length,drop=[];
 for(const [id] of N.pool){const h=N.state.txIndex[id];if(typeof h==='number'){N.pool.delete(id);if(tipH-h>=1&&!N.dropped.has(id)){N.dropped.add(id);drop.push(id)}}}
 store.set('mine.'+N.mode,(store.get('mine.'+N.mode,null)||[]).filter(t=>!N.state.txIndex[t.id]));
 if(drop.length&&N.storeImpl)N.storeImpl.dropTxs(drop).catch(()=>{});
}
let mineTimer=null;
function scheduleMine(){clearTimeout(mineTimer);if(!N.auto||N.mining||!N.storeImpl||needAcct())return;if(!readyTxs(Date.now()).length)return;mineTimer=setTimeout(()=>mine(),700+Math.random()*2300)}
function readyTxs(ts){const V=structuredClone(N.state),out=[];
 [...N.pool.values()].sort((a,b)=>a.ts-b.ts).forEach(tx=>{if(N.state.txIndex[tx.id]||out.length>=MAXTX)return;try{applyTx(V,tx,true,ts);out.push(tx)}catch(e){}});return out}
async function mine(given,at){
 if(N.mining)return;
 const tip=N.best.at(-1)||N.genesis,ts=Math.max(at||Date.now(),tip.ts);
 const txs=given||readyTxs(ts);if(!txs.length)return;
 N.mining=true;renderChain();
 try{
  const b={v:PROTO,height:tip.height+1,prev:tip.hash,ts,miner:N.me?N.me.addr:'anonymous-node',txs:txs.map(plain),nonce:0};
  const root=await rootOf(b.txs);let h;
  for(;;){h=await hdr(b,root);if(h.startsWith(DIFF))break;b.nonce++;
   if(b.nonce%200===0&&(N.best.at(-1)||N.genesis).hash!==tip.hash)return}
  b.hash=h;N.blocks.set(h,b);
  await resolve();
  try{await N.storeImpl.putBlock(b)}catch(e){toast('Block sealed here but not shared yet: '+e.message,'err')}
 }finally{N.mining=false;render();scheduleMine()}
}

// ================= storage: sandbox (this browser) or live (shared db) =================
function LocalStore(){
 const bc=('BroadcastChannel' in window)?new BroadcastChannel('barterbloc-sb6'):null;
 const load=k=>store.get('sb13.'+k,null)||[];
 return{name:'sandbox',
  start(onB,onT){onB(load('blocks'));onT(load('pool'));if(bc)bc.onmessage=e=>{if(e.data&&e.data.k==='b')onB(e.data.v);if(e.data&&e.data.k==='t')onT(e.data.v)}},
  async putBlock(b){const all=load('blocks');if(!all.some(x=>x.hash===b.hash)){all.push(b);if(!store.set('sb13.blocks',all))throw new Error('browser storage is full')}bc&&bc.postMessage({k:'b',v:[b]})},
  async putTx(t){const p=load('pool');if(!p.some(x=>x.id===t.id)){p.push(t);store.set('sb13.pool',p)}bc&&bc.postMessage({k:'t',v:[t]})},
  async dropTxs(ids){const s=new Set(ids);store.set('sb13.pool',load('pool').filter(x=>!s.has(x.id)))},
  watchMsgs(addr,cb){cb(load('msgs'));if(!bc)return()=>{};const h=e=>{if(e.data&&e.data.k==='m')cb(e.data.v)};bc.addEventListener('message',h);return()=>{try{bc.removeEventListener('message',h)}catch(e){}}},
  async putMsg(m){const all=load('msgs');if(!all.some(x=>x.id===m.id)){all.push(m);if(!store.set('sb13.msgs',all.slice(-1500)))throw new Error('browser storage is full')}bc&&bc.postMessage({k:'m',v:[m]})},
  stop(){bc&&bc.close()}}
}
// Static hosting (GitHub Pages): a Firebase Realtime Database, reached with Firebase's own web library,
// which keeps one WebSocket per tab for everything. The database only stores and relays: every browser
// still checks every signature, block and rule itself. Its rules (database.rules.json) make blocks,
// messages and photos write-once, so nobody can rewrite history there either.
// Settings come from firebase-config.js. Without an API key the live commons can be read but not joined.
const FBC=window.BARTERBLOC_FIREBASE||{},FB_URL=FBC.databaseURL||'https://barterbloc-ec5f1-default-rtdb.firebaseio.com',FB_ROOT='bb1',FB_SDK='https://www.gstatic.com/firebasejs/11.10.0/',FB_AUTH=/^AIza[\w-]{20,}$/.test(String(FBC.apiKey||'').trim());
let fbLib=null;
function fbLoad(){return fbLib||(fbLib=Promise.all([import(FB_SDK+'firebase-app.js'),import(FB_SDK+'firebase-database.js'),FB_AUTH?import(FB_SDK+'firebase-auth.js'):null]).then(([A,D,U])=>{
  const app=A.initializeApp(FB_AUTH?{apiKey:String(FBC.apiKey).trim(),authDomain:FBC.authDomain,databaseURL:FB_URL,projectId:FBC.projectId,appId:FBC.appId}:{databaseURL:FB_URL},'barterbloc');
  const auth=U?U.getAuth(app):null;return{D,U,auth,db:D.getDatabase(app)}},e=>{fbLib=null;throw new Error('Could not load the database library')}))}
async function fbGet(p){const {D,db}=await fbLoad();return(await D.get(D.ref(db,FB_ROOT+'/'+p))).val()}
async function fbPut(p,v){const {D,db}=await fbLoad();await D.set(D.ref(db,FB_ROOT+'/'+p),v)}

// ================= accounts (Firebase Auth) =================
// Anyone may read the live commons. Every write needs a signed-in account with a confirmed email,
// and the database accepts actions only for member identities (key pair addresses) that this
// account claimed first, in bb1/owners/<address>. The private keys still never leave the browser.
const signedIn=()=>!!(N.fbUser&&N.fbUser.emailVerified);
const needAcct=()=>N.mode==='live'&&!!N.fb&&!signedIn();
const permErr=e=>/permission/i.test(String(e&&(e.code||e.message)||''));
function acctError(msg,kind){const e=new Error(msg);e[kind||'acct']=true;return e}
const CLAIMED=new Map();
async function claimAddr(addr){
 if(!signedIn())throw acctError(!FB_AUTH?'Accounts are not switched on for this site yet':N.fbUser?'Confirm your email address first':'Sign in to take part in the live commons');
 const uid=N.fbUser.uid;if(CLAIMED.get(addr)===uid)return;
 const taken=()=>acctError('This identity is linked to a different account. Sign in with that account, or make a new identity in the Wallet.','owner');
 let cur;try{cur=await fbGet('owners/'+addr)}catch(e){if(permErr(e))throw taken();throw e}
 if(cur!==uid){try{await fbPut('owners/'+addr,uid)}catch(e){if(permErr(e))throw taken();throw e}}
 CLAIMED.set(addr,uid)}
function FireStore(){
 const open=[],inPool=new Set(),poolT=new Map();let poolIn,poolReady=new Promise(r=>poolIn=r);
 const dec=v=>{if(typeof v!=='string')return null;try{const o=JSON.parse(v);return o&&typeof o==='object'&&!Array.isArray(o)?o:null}catch(e){return null}};
 const at=(D,db,p)=>D.ref(db,FB_ROOT+'/'+p);
 // Children arrive one by one; they are handed on in small batches. The first batch is the whole
 // collection as it stood on arrival (possibly empty), so the caller knows the initial load is done.
 function stream(mk,on,onErr,meta){let stop=null,gone=false;
  fbLoad().then(({D,db})=>{if(gone)return;const q=mk(D,db);let buf=[],t=null,ready=false;
   const flush=()=>{clearTimeout(t);t=null;const l=buf;buf=[];on(l,false)};
   const fail=e=>{onErr&&onErr(new Error(/permission/i.test(e&&e.message||'')?'The shared ledger refused to share this':'The shared ledger connection failed'))};
   const u1=D.onChildAdded(q,s=>{const v=s.val(),o=dec(v&&v.j);if(meta)meta(s.key,v);if(!o)return;buf.push(o);if(ready&&!t)t=setTimeout(flush,40)},fail);
   const u2=D.onValue(q,()=>{ready=true;flush()},fail,{onlyOnce:true});
   stop=()=>{try{u1();u2()}catch(e){}}},e=>onErr&&onErr(e));
  const s=()=>{gone=true;stop&&stop()};open.push(s);return s}
 async function put(p,val){const {D,db}=await fbLoad();await D.set(at(D,db,p),typeof val==='function'?val(D):val)}
 async function get(p){const {D,db}=await fbLoad();return(await D.get(at(D,db,p))).val()}
 // Sealed actions leave the pool once they are 5 minutes old (the rules refuse earlier deletes).
 // Any visitor sweeps a few at a time, so the pool stays small without a server of our own.
 async function sweep(){if(N.storeImpl!==self||!signedIn())return;const {D,db}=await fbLoad();
  const off=await new Promise(r=>{try{D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>r(Number(s.val())||0),()=>r(0),{onlyOnce:true})}catch(e){r(0)}});
  const cut=Date.now()+off-330000;let n=0;
  for(const [id,t] of poolT){if(n>=40)break;if(t<cut&&typeof N.state.txIndex[id]==='number'){n++;poolT.delete(id);D.remove(at(D,db,'pool/'+id)).catch(()=>{})}}}
 // write-once paths refuse a second write; that is fine when the same thing is already there
 async function once(p,val,probe){try{await put(p,val)}catch(e){let have=null;try{have=await get(probe)}catch(x){}if(have!=null)return;throw new Error('The shared ledger refused this write')}}
 const self={name:'live',
  start(onB,onT,onErr){
   stream((D,db)=>at(D,db,'blocks'),onB,onErr);
   stream((D,db)=>at(D,db,'pool'),l=>{poolIn();onT(l)},null,(k,v)=>{inPool.add(k);if(v&&typeof v.t==='number')poolT.set(k,v.t)});
   const first=setTimeout(sweep,30000),every=setInterval(sweep,600000);open.push(()=>{clearTimeout(first);clearInterval(every)});
   get('config/brand').then(b=>{N.houseBrand=BRANDS[b]?b:null;applyAppearance()},()=>{})},
  putBlock:b=>once('blocks/'+b.hash,{j:JSON.stringify(plain(b))},'blocks/'+b.hash+'/j'),
  // pending actions are resent on every visit until sealed: skip the ones the pool already holds
  // each entry names its signer (f), so the rules can check that this account owns that identity
  putTx:async t=>{await Promise.race([poolReady,new Promise(r=>setTimeout(r,8000))]);if(inPool.has(t.id))return;inPool.add(t.id);
   try{await claimAddr(t.from);return await once('pool/'+t.id,D=>({j:JSON.stringify(plain(t)),t:D.serverTimestamp(),f:t.from}),'pool/'+t.id+'/j')}catch(e){inPool.delete(t.id);throw e}},
  dropTxs:ids=>!signedIn()?Promise.resolve():Promise.all(ids.map(id=>fbLoad().then(({D,db})=>D.remove(at(D,db,'pool/'+id))).catch(()=>{}))),
  watchMsgs(addr,cb){const by=k=>(D,db)=>D.query(at(D,db,'msgs'),D.orderByChild(k),D.equalTo(addr));const u=[stream(by('to'),cb,null),stream(by('from'),cb,null)];return()=>u.forEach(f=>f())},
  putMsg:async m=>{await claimAddr(m.from);return put('msgs/'+m.id,{j:JSON.stringify(plain(m)),to:m.to,from:m.from})},
  putPic:(h,url)=>once('pics/'+h,url,'pics/'+h),
  getPic:h=>get('pics/'+h),
  stop(){open.splice(0).forEach(f=>f())}};
 return self
}
function DbStore(db){
 const un=[];
 return{name:'live',
  start(onB,onT,onErr){
   un.push(db.collection('blocks').onSnapshot(s=>onB(s.docs.map(d=>d.data()),s.metadata&&s.metadata.fromCache),onErr));
   un.push(db.collection('pool').onSnapshot(s=>onT(s.docs.map(d=>d.data())),onErr));
   try{un.push(db.doc('config/brand').onSnapshot(s=>{const b=s.exists&&s.data().brand;N.houseBrand=BRANDS[b]?b:null;applyAppearance()},()=>{}))}catch(e){}},
  putBlock:b=>db.collection('blocks').doc(b.hash).set(plain(b)),
  putTx:t=>db.collection('pool').doc(t.id).set(plain(t)),
  dropTxs:ids=>Promise.all(ids.map(id=>db.collection('pool').doc(id).delete())),
  watchMsgs(addr,cb){const c=db.collection('msgs'),f=s=>cb(s.docs.map(d=>d.data())),u=[];try{u.push(c.where('to','==',addr).onSnapshot(f,()=>{}));u.push(c.where('from','==',addr).onSnapshot(f,()=>{}))}catch(e){}return()=>u.forEach(x=>{try{typeof x==='function'&&x()}catch(e){}})},
  putMsg:m=>db.collection('msgs').doc(m.id).set(plain(m)),
  stop(){un.forEach(u=>{try{typeof u==='function'&&u()}catch(e){}})}}
}
let bumpTimer=null;
function bump(){clearTimeout(bumpTimer);bumpTimer=setTimeout(async()=>{await resolve();render();scheduleMine();notify()},60)}
function ingestBlocks(list){let added=false;for(const b of list||[]){if(b&&typeof b.hash==='string'&&/^[0-9a-f]{64}$/.test(b.hash)&&!N.blocks.has(b.hash)){N.blocks.set(b.hash,b);added=true}}if(added)bump()}
function ingestTxs(list){(async()=>{let added=false;for(const t of list||[]){if(t&&!N.pool.has(t.id)&&!N.state.txIndex[t.id]&&await verifyTx(t)){N.pool.set(t.id,t);added=true}}if(added)bump()})()}
let repaired=false,loadTimer=null;
async function startMode(mode){
 if(N.storeImpl)N.storeImpl.stop();N.storeImpl=null;
 N.mode=mode;N.net=NETS[mode];store.set('mode',mode);
 if(N.msgUn){try{N.msgUn()}catch(e){}N.msgUn=null}
 Object.assign(N,{msgs:new Map(),blocks:new Map(),pool:new Map(),best:[],state:emptyState(),view:emptyState(),loading:true,lastTip:null,dbErr:null,slow:false});
 repaired=false;UI.netSel=null;
 pickMe();render();
 if(mode==='sandbox'){
  N.storeImpl=LocalStore();N.storeImpl.start(ingestBlocks,ingestTxs);
  await resolve();
  if(!N.best.length&&!(store.get('sb13.blocks',null)||[]).length){toast('Building a demo community…');['sb2.blocks','sb2.pool','demo2','sb3.blocks','sb3.pool','sb3.msgs','demo3','sb4.blocks','sb4.pool','sb4.msgs','demo4','sb5.blocks','sb5.pool','sb5.msgs','demo5','sb6.blocks','sb6.pool','sb6.msgs','demo6','sb7.blocks','sb7.pool','sb7.msgs','demo7','sb8.blocks','sb8.pool','sb8.msgs','demo8','sb9.blocks','sb9.pool','sb9.msgs','demo9','sb10.blocks','sb10.pool','sb10.msgs','demo10','sb11.blocks','sb11.pool','sb11.msgs','demo11','sb12.blocks','sb12.pool','sb12.msgs','demo12','mine.sandbox','me.sandbox'].forEach(k=>store.set(k,null));await seedSandbox()}
  N.loading=false;pickMe();watchMsgs();render();resubmitMine();primeAlerts();return}
 if(N.db===undefined)return; // still connecting
 if(N.db===null){N.loading=false;render();return}
 N.storeImpl=N.fb?FireStore():DbStore(N.db);watchMsgs();
 ingestBlocks(store.get('cache.live2',null)||[]);
 clearTimeout(loadTimer);loadTimer=setTimeout(()=>{if(N.loading){N.loading=false;N.slow=true;render()}},10000);
 N.storeImpl.start((blocks,fromCache)=>{ingestBlocks(blocks);if(!fromCache){clearTimeout(loadTimer);N.loading=false;N.slow=false;if(!repaired){repaired=true;repair(blocks)}render()}},ingestTxs,e=>{N.loading=false;N.dbErr=(e&&e.message)||'error';render()});
 resubmitMine();
}
async function repair(remote){const have=new Set(remote.map(b=>b&&b.hash));for(const b of store.get('cache.live2',null)||[])if(!have.has(b.hash)){try{await N.storeImpl.putBlock(b)}catch(e){break}}}
function resubmitMine(){for(const t of store.get('mine.'+N.mode,null)||[]){if(!N.pool.has(t.id))N.pool.set(t.id,t);N.storeImpl&&N.storeImpl.putTx(t).catch(()=>{})}bump()}

// ================= identity =================
const idList=()=>N.mode==='sandbox'?[...N.keys,...N.demo]:N.keys;
function pickMe(){const want=store.get('me.'+N.mode,null),L=idList();N.me=L.find(k=>k.addr===want)||L.find(k=>N.view.members[k.addr])||L[0]||null}
function setMe(addr){store.set('me.'+N.mode,addr);pickMe();UI.limit=PAGE;UI.thread=null;UI.msgRef=null;watchMsgs();render();primeAlerts()}
async function ensureKey(){if(N.me&&!N.view.members[N.me.addr])return N.me;const k=await newKey('Me');N.keys.push(k);if(!store.set('keys',N.keys))toast('This browser cannot save keys. Back up your key from the Wallet.','err');setMe(k.addr);return k}
async function act(type,data,key){
 key=key||N.me;if(!key){toast('Create an identity first','err');return null}
 if(N.mode==='live'&&N.fb){if(!signedIn()){acctBlock();return null}try{await claimAddr(key.addr)}catch(e){if(e.owner||e.acct){acctNote(e.message);return null}}}
 const tx=await makeTx(key,type,data);
 const V=structuredClone(N.view);
 try{applyTx(V,tx,false,Date.now())}catch(e){const de=dlg.open&&document.getElementById('derr');if(de)de.textContent=e.message;else toast(e.message,'err');return null}
 N.pool.set(tx.id,tx);recomputeView();
 const m=store.get('mine.'+N.mode,null)||[];m.push(tx);store.set('mine.'+N.mode,m);
 render();
 try{await N.storeImpl.putTx(tx)}catch(e){toast('Signed and kept on this device. It will be shared when the ledger is reachable.','err')}
 scheduleMine();return tx;
}

// ================= sandbox demo community =================
async function seedSandbox(){
 const P=[['Amara Osei','Agronomist. I teach composting and grow heirloom vegetables.','Accra','GH','English, Twi',['composting','soil','seeds'],['web design','spanish']],
  ['Jonas Weber','Bike mechanic and welder, learning piano.','Berlin','DE','German, English',['bike repair','welding'],['piano','sourdough bread']],
  ['Priya Nair','Web designer and block printer.','Kochi','IN','Malayalam, English, Hindi',['web design','printing'],['spanish','composting']],
  ['Teo Marín','Piano teacher and Spanish tutor.','Oaxaca','MX','Spanish, English',['piano','spanish','music theory'],['illustration','bike repair']],
  ['Mei Tan','Illustrator and Mandarin–English translator.','Singapore','SG','English, Mandarin',['illustration','translation'],['composting','sourdough']],
  ['Sofia Rossi','Baker. My starter is older than my oven.','Bologna','IT','Italian, English',['baking','sourdough'],['web design','welding']]];
 const K=[];for(const p of P)K.push(await newKey(p[0]));
 N.demo=K;store.set('demo13',K);
 let clock=0;const txs=[],add=async(k,t,d)=>{const x=await makeTx(k,t,d,clock||undefined);txs.push(x);return x};
 const [am,jo,pr,te,me,so]=K;
 clock=Date.now()-84*864e5;
 for(let i=0;i<6;i++)await add(K[i],'JOIN',{name:P[i][0],bio:P[i][1],where:P[i][2],country:P[i][3],langs:P[i][4],skills:P[i][5],learn:P[i][6],av:['5622601','0131326','3300414','2213700','1400242','1322035'][i],agreed:GUIDE});
 for(let i=0;i<6;i++){await add(K[i],'VOUCH',{to:K[(i+1)%6].addr});await add(K[i],'VOUCH',{to:K[(i+2)%6].addr})}
 const L=(k,kind,pillar,reach,title,desc,hours,wants,where)=>add(k,'LIST',{kind,pillar,reach,title,desc,hours,wants,where});
 await L(am,'offer','knowledge','remote','Soil and composting consultation','A video call to look at your soil, bins and beds, with a written plan afterwards.',1,'Website help, Spanish practice','Video call');
 const A2=await L(am,'offer','goods','ships','Heirloom okra and pepper seeds','Six packets saved from this season, posted in a padded envelope.',0.5,'Sourdough starter, a printed bag','Accra');
 const JB=await L(jo,'offer','service','local','Bike tune-up and brake check','Gears indexed, brakes adjusted, chain cleaned. Bring the bike to my workshop.',1.5,'Piano lessons','Kreuzberg, Berlin');
 await L(jo,'request','knowledge','remote','Beginner piano lessons','Total beginner with a keyboard at home. Evenings in Central European time suit me.',2,'','Video call');
 const P1=await L(pr,'offer','service','remote','Small-business website review','I look over your site and send a short list of fixes for speed, clarity and accessibility.',2,'Spanish lessons, seeds','Online');
 const P2=await L(pr,'offer','goods','ships','Hand block-printed tote bag','Cotton tote printed with my own carved blocks. Posted anywhere.',1,'Illustration, seeds','Kochi');
 const T1=await L(te,'offer','knowledge','remote','Piano for absolute beginners','Posture, reading simple notation and your first two pieces.',1,'Bike parts, a logo','Video call');
 const T2=await L(te,'offer','knowledge','remote','Conversational Spanish, one to one','Relaxed practice for any level. I bring topics and short readings.',1,'Website help','Video call');
 const T3=await L(te,'request','service','remote','Logo for my music school','A simple, finished logo I can use on signs and social media.',2,'','Online');
 await L(me,'offer','service','remote','Illustrated logo sketch','Two hand-drawn logo sketches to choose from, scanned in high resolution.',2,'Piano lessons, baking tips','Online');
 await L(me,'offer','knowledge','remote','Mandarin–English translation, one page','Careful translation of one page, either direction.',1,'','Online');
 const M3=await L(me,'request','knowledge','remote','Growing chillies on a balcony','Half an hour of advice on pots, soil and sun for a humid balcony.',0.5,'','Video call');
 const S1=await L(so,'offer','goods','ships','Dried sourdough starter, posted','Flakes of a twelve-year-old starter with revival instructions.',0.5,'Seeds, a tote bag','Bologna');
 const S2=await L(so,'request','service','remote','Website review for my bakery','Someone to look at my bakery site and tell me what to fix first.',1.5,'','Online');
 await mine(txs.splice(0),clock);
 // twelve weeks of earlier trading, so the analytics have a history to show
 {const t00=clock,H=36e5,D=864e5,core=[am,jo,pr,te,so],bal=new Map(core.map(k=>[k.addr,0])),ev=[];let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  const offs=k=>Object.values(N.state.listings).filter(L=>L.owner===k.addr&&L.kind==='offer'&&L.active&&!L.auction&&!L.cause&&!L.sale&&L.hours>0);
  for(const [w,k,kind,pillar,reach,title,desc,hours,wants,where] of [[2,jo,'offer','service','local','Small welding repairs','Gates, brackets and bike frames. Bring the part to my workshop.',1,'Piano lessons','Berlin'],
   [4,pr,'request','knowledge','remote','Proofreading a grant application','Two pages in English, checked for clarity before I submit.',1,'','Online'],
   [6,so,'offer','knowledge','remote','Focaccia baking class','A two-hour video class: dough, folds and toppings.',2,'Seeds, web help','Video call'],
   [7,am,'request','service','local','Help fitting a rain-water tank','A day of help to fit gutters and a tank at the school garden.',3,'','Accra'],
   [9,te,'offer','knowledge','remote','Music theory crash course','Scales, chords and reading rhythm in three short sessions.',1.5,'Bread, illustration','Video call']])
   ev.push({at:t00+(w*7+1.5+rnd()*3)*D,run:()=>L(k,kind,pillar,reach,title,desc,hours,wants,where)});
  const times=[];[1,2,2,3,2,3,4,3,4,5,4].forEach((n,w)=>{for(let j=0;j<n;j++)times.push(t00+(w*7+1+rnd()*5.5)*D)});times.sort((a,b)=>a-b);
  const notes=['Is this still available?','Could we do this next week?','I would love this.','Happy to fit your schedule.',''];
  times.forEach((p,i)=>{const lo=core.slice().sort((a,b)=>bal.get(a.addr)-bal.get(b.addr)),prov=lo[Math.floor(rnd()*2)],hi=core.filter(k=>k!==prov).sort((a,b)=>bal.get(b.addr)-bal.get(a.addr)),rec=hi[Math.floor(rnd()*2)];
   const os=offs(prov),Lx=os[Math.floor(rnd()*os.length)],hrs0=Lx.hours+(rnd()<.25?.5:0),tr={},msg=notes[i%notes.length];
   ev.push({at:p,run:async()=>{tr.x=await add(rec,'PROPOSE',msg?{listing:Lx.id,hours:hrs0,msg}:{listing:Lx.id,hours:hrs0})}});
   if(i%6===4){ev.push({at:p+(8+rnd()*20)*H,run:()=>add(prov,'CANCEL',{trade:tr.x.id})});return}
   bal.set(prov.addr,bal.get(prov.addr)+hrs0);bal.set(rec.addr,bal.get(rec.addr)-hrs0);
   const a=p+(8+rnd()*28)*H,c1=a+(1+rnd()*3)*D,c2=c1+(8+rnd()*16)*H;
   ev.push({at:a,run:()=>add(prov,'ACCEPT',{trade:tr.x.id})},{at:c1,run:()=>add(prov,'CONFIRM',{trade:tr.x.id})},{at:c2,run:()=>add(rec,'CONFIRM',{trade:tr.x.id})})});
  // settle up, so every member ends the history at exactly 0 h and the rest of the demo runs as before
  for(let g=0;g<6;g++){const ks=core.slice().sort((a,b)=>bal.get(a.addr)-bal.get(b.addr)),m=ks[0],M=ks.at(-1),h=Math.min(-bal.get(m.addr),bal.get(M.addr));if(!(h>0))break;
   const Lx=offs(m)[0],p=t00+(78+g*.4)*D,tr={};bal.set(m.addr,bal.get(m.addr)+h);bal.set(M.addr,bal.get(M.addr)-h);
   ev.push({at:p,run:async()=>{tr.x=await add(M,'PROPOSE',{listing:Lx.id,hours:h})}},{at:p+10*H,run:()=>add(m,'ACCEPT',{trade:tr.x.id})},{at:p+34*H,run:()=>add(m,'CONFIRM',{trade:tr.x.id})},{at:p+46*H,run:()=>add(M,'CONFIRM',{trade:tr.x.id})})}
  ev.sort((a,b)=>a.at-b.at);let end=0,last=0;
  for(const e of ev){if(txs.length&&e.at>end)await mine(txs.splice(0),last);if(!txs.length)end=e.at+6*H;clock=last=e.at;await e.run()}
  if(txs.length)await mine(txs.splice(0),last)}
 clock=0;
 const done=async(a,b,t)=>{await add(a,'CONFIRM',{trade:t.id});await add(b,'CONFIRM',{trade:t.id})};
 const tA=await add(te,'PROPOSE',{listing:P1.id,hours:2,swap:T2.id,swapHours:2,msg:'Even swap: a review of my school site for two Spanish sessions?'});
 await add(pr,'ACCEPT',{trade:tA.id});await done(pr,te,tA);
 const rvA=await add(te,'KUDOS',{trade:tA.id,stars:5,tags:['Skilled','Clear'],note:'A clear list of fixes, explained without jargon. My school site loads twice as fast.'});
 await add(pr,'KUDOS',{trade:tA.id,stars:5,tags:['Patient','Kind'],note:'My Spanish is finally moving.'});
 const tB=await add(jo,'PROPOSE',{listing:T1.id,hours:2,msg:'Two lessons, please. I can pay in hours.'});
 await add(te,'ACCEPT',{trade:tB.id});await add(te,'NOTE',{trade:tB.id,text:'Tuesday 18:00 your time works. Bring a keyboard stand.'});await done(te,jo,tB);
 await add(jo,'KUDOS',{trade:tB.id,stars:5,tags:['Patient','Punctual'],note:'Learned two pieces already.'});
 const rvB=await add(te,'KUDOS',{trade:tB.id,stars:4,tags:['Kind','Punctual'],note:'Keen and always on time. Practise the left hand between lessons and we will move faster.'});
 const tC=await add(am,'PROPOSE',{listing:M3.id,hours:0.5,msg:'Happy to help. Send photos of the balcony first.'});
 await add(me,'ACCEPT',{trade:tC.id});await done(am,me,tC);
 await add(me,'KUDOS',{trade:tC.id,stars:5,tags:['Generous','Skilled'],note:'Three chilli plants and counting.'});
 const tD=await add(me,'PROPOSE',{listing:T3.id,hours:2,msg:'I can draw this. Two sketches within a week.'});
 await add(te,'ACCEPT',{trade:tD.id});await add(me,'CONFIRM',{trade:tD.id});
 await add(te,'DISPUTE',{trade:tD.id,reason:'not-as-described',text:'I asked for a finished logo. I received one rough pencil sketch that I cannot use on a sign.'});
 await add(me,'STATEMENT',{trade:tD.id,text:'I sent two sketches as I wrote in my offer. A finished vector logo would be a bigger job.'});
 await add(jo,'VOTE',{trade:tD.id,outcome:'half',note:'Both read the request differently. Half seems fair.'});
 const tE=await add(pr,'PROPOSE',{listing:S2.id,hours:1.5,msg:'I can review it this week.'});
 await add(so,'ACCEPT',{trade:tE.id});await add(pr,'CONFIRM',{trade:tE.id});
 await add(so,'PROPOSE',{listing:A2.id,hours:0.5,swap:S1.id,swapHours:0.5,msg:'Seeds for starter? I will post it Monday.'});
 await mine(txs.splice(0));
 // giving, a yard sale, barter auctions and private messages
 const now=Date.now(),L2=(k,d)=>add(k,'LIST',{wants:'',desc:'',...d});
 const c1=await add(am,'CAUSE',{title:'Accra school garden',desc:'Raised beds, seeds and weekly lessons for forty pupils at a primary school in Accra. Grants thank volunteers and cover help from outside.',where:'Accra',goal:20});
 for(const k of [jo,pr,me])await add(k,'ENDORSE',{cause:c1.id});
 await add(te,'GIVE',{to:c1.id,hours:1.5,note:'For the seedlings.'});
 await add(am,'GRANT',{cause:c1.id,to:me.addr,hours:0.5,note:'Chilli seedlings and pots for the school balcony.'});
 const c2=await add(so,'CAUSE',{title:'Bologna courtyard bread oven',desc:'A shared wood-fired oven in our courtyard, open to anyone who bakes for a neighbour.',where:'Bologna',goal:10});
 await add(te,'ENDORSE',{cause:c2.id});
 await L2(pr,{kind:'offer',pillar:'knowledge',reach:'remote',title:'Block-printing workshop seat',desc:'Ninety minutes online: carve and print your first block. The hours go to the Accra school garden.',hours:1,where:'Online',cause:c1.id});
 await L2(jo,{kind:'offer',pillar:'goods',reach:'local',title:'Child’s bike helmet, size S',desc:'Outgrown after one summer. No knocks that I know of.',hours:0.5,where:'Kreuzberg, Berlin'});
 await L2(jo,{kind:'offer',pillar:'goods',reach:'local',title:'Spare bike inner tubes, 700c',desc:'Four new tubes I will never use. Free to anyone in Berlin.',hours:0,where:'Kreuzberg, Berlin'});
 const ys=await add(so,'SALE',{title:'Via del Pratello Saturday yard sale',desc:'Kitchen things, books and baking gear from my flat. Neighbours are welcome to add a table.',where:'Via del Pratello, Bologna',start:now-30*60e3,end:now+2*864e5,open:true});
 const Y=(k,title,desc,hours,reach,where)=>L2(k,{kind:'offer',pillar:'goods',reach:reach||'local',title,desc,hours,where:where||'Bologna',sale:ys.id});
 await Y(so,'Cast-iron bread pan','Seasoned and heavy. Bakes a perfect sandwich loaf.',1);
 await Y(so,'Italian cookbooks, set of three','Regional recipes from Emilia-Romagna, in Italian.',0.5);
 await Y(so,'Two cane proofing baskets','Round, 22 cm, lightly floured and ready to go.',0.5);
 await Y(me,'Ten illustrated postcards','Hand-drawn Singapore shophouses, printed on recycled card.',0.25,'ships','Singapore');
 const au=await L2(me,{kind:'offer',pillar:'goods',reach:'ships',title:'Original ink illustration, A3',desc:'A one-off drawing of your street or a place you love, posted flat.',hours:1,where:'Singapore',auction:{reserve:1,ends:now+864e5,swaps:true}});
 const au2=await L2(te,{kind:'offer',pillar:'goods',reach:'local',title:'Wooden metronome, 1970s',desc:'Wind-up metronome in working order. Collect in Oaxaca or I post it.',hours:0.5,where:'Oaxaca',auction:{reserve:0.5,ends:now+5*60e3,swaps:false}});
 await add(jo,'BID',{listing:au.id,hours:1.5,note:'For my workshop wall.'});
 await add(pr,'BID',{listing:au.id,hours:0,swap:P2.id,note:'My tote bag for your drawing?'});
 await add(te,'BID',{listing:au.id,hours:2,note:'The market in Oaxaca, please.'});
 await add(am,'BID',{listing:au2.id,hours:0.75,note:'For my nephew, who is learning music.'});
 await add(pr,'REPLY',{review:rvA.id,text:'Thank you, Teo. Your school site was a joy to work on.'});
 await add(jo,'REPLY',{review:rvB.id,text:'Fair point. I practise scales every evening now.'});
 const D=864e5,ds=ms=>{const t=new Date(ms);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
 await L2(jo,{kind:'offer',pillar:'service',reach:'local',sector:'housing',unit:'night',title:'Spare room in Kreuzberg',desc:'Quiet room with a desk, five minutes from the canal. Help in the workshop is welcome.',hours:1,where:'Berlin',spec:{kind:'room',from:ds(now+20*D),to:ds(now+80*D),guests:1}});
 await L2(pr,{kind:'offer',pillar:'service',reach:'local',sector:'housing',title:'Home swap: two weeks in my Kochi flat',desc:'Two bedrooms near the backwaters, with a bicycle and a tiffin service nearby.',hours:10,wants:'A home in Europe for the same dates',where:'Kochi',spec:{kind:'swap',from:ds(now+110*D),to:ds(now+124*D),guests:3}});
 await L2(me,{kind:'request',pillar:'service',reach:'local',sector:'housing',title:'House-sitter for my flat and two cats',desc:'Water the plants, feed Mochi and Bao, enjoy the view.',hours:3,where:'Singapore',spec:{kind:'sit',from:ds(now+60*D),to:ds(now+70*D)}});
 await L2(am,{kind:'offer',pillar:'service',reach:'local',sector:'property',unit:'month',title:'Garden plot share, 40 m²',desc:'Fenced plot with water on site. I will show you what grows well here.',hours:2,where:'Accra',spec:{kind:'plot',size:40,term:'12 months, renewable'}});
 await L2(so,{kind:'offer',pillar:'service',reach:'local',sector:'property',unit:'week',title:'Corner desk in my bakery, mornings',desc:'A quiet desk, good Wi-Fi and the smell of bread from 7 until noon.',hours:1.5,where:'Bologna',spec:{kind:'workspace',size:4,term:'Weekday mornings'}});
 await L2(te,{kind:'offer',pillar:'service',reach:'local',sector:'transport',unit:'seat',title:'Ride from Oaxaca to Mexico City',desc:'Leaving at 7 am with one stop for breakfast. Room for a small bag each.',hours:1.5,where:'Oaxaca',spec:{kind:'ride',from:'Oaxaca',to:'Mexico City',date:ds(now+9*D),seats:3}});
 await L2(jo,{kind:'request',pillar:'service',reach:'local',sector:'transport',title:'Van and a helper to move flats',desc:'One-bedroom flat, third floor, no lift. About four hours.',hours:4,where:'Berlin',spec:{kind:'moving',date:ds(now+30*D)}});
 await L2(so,{kind:'offer',pillar:'service',reach:'ships',sector:'shipping',unit:'kg',title:'Carry a parcel from Bologna to Berlin',desc:'Driving up for the holidays. Sealed, declared parcels only.',hours:0.5,where:'Bologna',spec:{from:'Bologna',to:'Berlin',by:ds(now+14*D),kg:5}});
 await L2(pr,{kind:'offer',pillar:'service',reach:'local',sector:'care',unit:'hour',title:'Evening childcare, ages 3 to 10',desc:'Stories, crafts and bedtime. I have two of my own.',hours:1,where:'Kochi',spec:{kind:'child'}});
 await L2(jo,{kind:'offer',pillar:'goods',reach:'local',sector:'tools',unit:'week',title:'Lend: MIG welder and safety gear',desc:'Welder, mask and gloves, with a short safety lesson before you take it.',hours:1,where:'Berlin',spec:{days:7}});
 await L2(am,{kind:'offer',pillar:'goods',reach:'local',sector:'food',unit:'week',title:'Weekly okra and pepper harvest box',desc:'Picked the morning you collect it, while the season lasts.',hours:0.5,where:'Accra',spec:{kind:'harvest'}});
 await mine(txs.splice(0));
 // skill swaps, group trades and community events
 const t4=Date.now(),Hr=3600e3,Dy=864e5,G=(k,d)=>add(k,'GROUP',d);
 const g1=await G(te,{title:'Three-way skill circle',desc:'Spanish for Amara, composting for Mei, a logo revision for my music school. Video calls, any evening this month.',skill:true,legs:[{giver:te.addr,receiver:am.addr,hours:1,pillar:'knowledge',what:'Spanish conversation hour'},{giver:am.addr,receiver:me.addr,hours:1,pillar:'knowledge',what:'Balcony composting lesson'},{giver:me.addr,receiver:te.addr,hours:1,pillar:'service',what:'Logo sketch revision'}]});
 await add(am,'GJOIN',{group:g1.id});await add(me,'GJOIN',{group:g1.id});await add(me,'GDONE',{group:g1.id,leg:1});
 const g2=await G(so,{title:'Courtyard oven build day',desc:'One Saturday in Bologna: Jonas welds the oven door, I bake for the school garden, Amara plans the planting beds by video.',legs:[{giver:jo.addr,receiver:so.addr,hours:2,pillar:'service',what:'Weld the oven door'},{giver:so.addr,receiver:am.addr,hours:1,pillar:'goods',what:'Bread for the school garden'},{giver:am.addr,receiver:jo.addr,hours:1,pillar:'knowledge',what:'Planting plan for the beds'}]});
 await add(jo,'GJOIN',{group:g2.id});
 const g3=await G(jo,{title:'Piano for bike repair',skill:true,legs:[{giver:te.addr,receiver:jo.addr,hours:1,pillar:'knowledge',what:'Piano lesson'},{giver:jo.addr,receiver:te.addr,hours:1,pillar:'knowledge',what:'Bike repair lesson'}]});
 await add(te,'GJOIN',{group:g3.id});await add(jo,'GDONE',{group:g3.id,leg:0});await add(te,'GDONE',{group:g3.id,leg:1});
 const e1=await add(jo,'EVENT',{kind:'repair',title:'Kreuzberg repair café',desc:'Bring a broken bike, lamp or toaster. We fix it together and show you how. Coffee from the bakery next door.',where:'Workshop, Kreuzberg',reach:'local',start:t4+2*Dy,end:t4+2*Dy+3*Hr,cap:12,hours:0,sector:'tools'});
 const e2=await add(te,'EVENT',{kind:'skillshare',title:'Skill-share evening on video',desc:'Five people, ten minutes each: teach one small thing you know. A good place to find your next skill swap.',where:'Video call',reach:'remote',start:t4-30*6e4,end:t4+2*Hr,cap:8,hours:0});
 const e3=await add(am,'EVENT',{kind:'swap',title:'Seed swap at the school garden',desc:'Bring seeds, cuttings or seedlings to swap. A place costs half an hour, which goes to the school garden.',where:'Primary school garden, Accra',reach:'local',start:t4+6*Dy,end:t4+6*Dy+4*Hr,cap:30,hours:0.5,cause:c1.id,sector:'food'});
 const e4=await add(me,'EVENT',{kind:'class',title:'Mandarin for travellers, small class',desc:'Greetings, numbers and ordering food. Three places, one hour.',where:'Video call',reach:'remote',start:t4+Dy,end:t4+Dy+Hr,cap:3,hours:1});
 await add(so,'RSVP',{event:e1.id,note:'Bringing my stand mixer.'});await add(pr,'RSVP',{event:e1.id});
 for(const k of [pr,me,jo])await add(k,'RSVP',{event:e2.id});await add(me,'CHECKIN',{event:e2.id});await add(pr,'CHECKIN',{event:e2.id});
 await add(pr,'RSVP',{event:e3.id,note:'Posting seeds from Kochi for the swap table.'});
 for(const k of [jo,te,pr,so])await add(k,'RSVP',{event:e4.id});
 await mine(txs.splice(0));
 // four more members around the world, so the leaderboard has a field
 const Q=[['Lucas Ferreira','Carpenter. I build furniture from salvaged wood.','Belo Horizonte','BR','Portuguese, Spanish, English',['woodworking','furniture repair'],['spanish','photography']],
  ['Wanjiru Kamau','Nurse and first-aid trainer.','Nairobi','KE','English, Swahili',['first aid','nutrition'],['web design','baking']],
  ['Haruto Sato','Photographer: product shots and portraits.','Osaka','JP','Japanese, English',['photography','photo editing'],['composting','bike repair']],
  ['Omar Haddad','Tile maker and Arabic teacher.','Marrakesh','MA','Arabic, French, English',['arabic','tilework'],['illustration','web design']]];
 const K2=[];for(const p of Q)K2.push(await newKey(p[0]));N.demo=K.concat(K2);store.set('demo13',N.demo);
 const [lu,wa,ha,om]=K2;
 for(let i=0;i<4;i++)await add(K2[i],'JOIN',{name:Q[i][0],bio:Q[i][1],where:Q[i][2],country:Q[i][3],langs:Q[i][4],skills:Q[i][5],learn:Q[i][6],av:['3102103','5503211','1101716','3003307'][i],ref:[jo,am,me,so][i].addr,agreed:GUIDE});
 await add(te,'VOUCH',{to:lu.addr});await add(am,'VOUCH',{to:wa.addr});await add(me,'VOUCH',{to:ha.addr});await add(pr,'VOUCH',{to:om.addr});
 const LU=await L(lu,'offer','knowledge','remote','Woodworking basics on video','Choosing wood, sharpening a chisel and cutting your first joint.',1,'Spanish practice, photos','Video call');
 const WA=await L(wa,'offer','knowledge','remote','First aid for families','Burns, choking, cuts and when to call for help. One hour on video, any time zone.',1,'Website help, bread','Video call');
 const HA=await L(ha,'offer','service','remote','Product photos edited for your shop','Send me your own photos and I return ten clean, colour-corrected shots.',1.5,'Seeds, bike advice','Online');
 const OM=await L(om,'offer','knowledge','remote','Arabic for beginners','The alphabet, greetings and your first conversation.',1,'Illustration, website help','Video call');
 await mine(txs.splice(0));
 const deal=async(buyer,seller,lst,hours,stars,tags,note)=>{const t=await add(buyer,'PROPOSE',{listing:lst.id,hours,msg:'Could we do this one?'});await add(seller,'ACCEPT',{trade:t.id});await done(seller,buyer,t);if(stars)await add(buyer,'KUDOS',{trade:t.id,stars,tags,note});return t};
 await deal(lu,te,T2,1,5,['Patient','Clear'],'Teo made Spanish feel easy.');
 await deal(jo,lu,LU,1,5,['Skilled','Generous'],'My first dovetail joint, and it fits.');
 await deal(am,wa,WA,1,5,['Clear','Kind'],'Every family should do this hour.');
 await deal(pr,wa,WA,1,5,['Patient','Skilled'],'Calm, practical and very clear.');
 await deal(so,wa,WA,1,5,['Kind','Clear'],'I feel ready for kitchen burns now.');
 await deal(so,ha,HA,1.5,4,['Skilled','Punctual'],'Beautiful photos of my loaves.');
 await deal(ha,so,S1,0.5,5,['Generous','Kind'],'The starter revived in two days.');
 await deal(me,om,OM,1,5,['Patient','Kind'],'I can write my name in Arabic now.');
 await deal(om,pr,P1,2,5,['Skilled','Clear'],'A short, useful list of fixes.');
 await add(wa,'GIVE',{to:c1.id,hours:2,note:'For the school garden.'});
 await mine(txs.splice(0));
 // philanthropy: two more causes, endorsements, paid sessions, then gifts and grants sized to real balances
 const c3=await add(wa,'CAUSE',{title:'First-aid kits for Nairobi schools',desc:'A stocked kit and a one-hour training for every class in six primary schools. Grants thank the trainers and the volunteers who pack the kits.',where:'Nairobi',goal:16});
 const c4=await add(lu,'CAUSE',{title:'Belo Horizonte tool library',desc:'Salvaged tools, repaired and lent free to neighbours. Grants thank the volunteers who fix and lend them.',where:'Belo Horizonte',goal:12});
 for(const k of [jo,ha])await add(k,'ENDORSE',{cause:c2.id});
 for(const k of [am,pr,so])await add(k,'ENDORSE',{cause:c3.id});
 for(const k of [te,om])await add(k,'ENDORSE',{cause:c4.id});
 await deal(ha,te,T1,1,5,['Patient','Kind'],'A lovely first lesson.');
 await deal(jo,ha,HA,1.5,5,['Skilled','Punctual'],'My workshop photos look professional now.');
 await deal(te,lu,LU,1,5,['Skilled','Clear'],'Sharp chisels at last.');
 await deal(me,pr,P1,2,5,['Clear','Skilled'],'Fast, useful advice.');
 await deal(pr,ha,HA,1.5,5,['Skilled','Kind'],'Lovely shots of my prints.');
 await deal(jo,om,OM,1,5,['Patient','Clear'],'Hard work, great fun.');
 await deal(me,lu,LU,1,4,['Clear'],'Good basics, well explained.');
 await mine(txs.splice(0));
 const bal={};for(const k of N.demo)bal[k.addr]=Math.floor(Math.max(0,(N.state.members[k.addr]||{}).bal||0)*4)/4;
 const gift=async(k,c,h,note)=>{h=Math.min(h,bal[k.addr]);if(h<0.25)return;bal[k.addr]-=h;await add(k,'GIVE',{to:c.id,hours:h,note})};
 await gift(ha,c3,1,'Gloves and bandages for the kits.');await gift(ha,c2,1,'Firewood for the first bake.');await gift(ha,c4,0.5,'Oil for the old hand planes.');
 await gift(pr,c3,1,'From my website reviews this month.');await gift(pr,c1,0.5,'Seeds and string for the beds.');
 await gift(lu,c3,1,'For the trainers.');await gift(lu,c1,0.5,'Hinges for the compost bins.');
 await gift(wa,c1,0.5,'More for the garden.');await gift(wa,c4,0.5,'For the tool library.');
 await gift(om,c2,0.5,'Bread for the neighbours.');await gift(om,c3,0.5,'For the school in Mathare.');
 await gift(te,c4,0.5,'A chisel set for the library.');
 await gift(pr,{id:so.addr},0.5,'Thank you for the bread on planting day.');await gift(ha,{id:me.addr},0.5,'For the seedlings you shared.');
 await mine(txs.splice(0));
 const cb={};for(const c of [c1,c2,c3,c4]){const s=N.state.causes[c.id];cb[c.id]=s&&s.verified?s.bal:0}
 const grant=async(k,c,to,h,note)=>{h=Math.min(h,Math.floor(cb[c.id]*4)/4);if(h<0.25)return;cb[c.id]-=h;await add(k,'GRANT',{cause:c.id,to:to.addr,hours:h,note})};
 await grant(wa,c3,pr,1,'Designed the printed first-aid poster for classrooms.');
 await grant(wa,c3,ha,0.5,'Photographed the training day for the school newsletter.');
 await grant(wa,c3,om,0.5,'Translated the kit leaflet into Arabic and French.');
 await grant(am,c1,lu,1,'Built two raised beds from salvaged wood.');
 await grant(am,c1,so,0.5,'Baked bread for the planting day.');
 await grant(so,c2,jo,1,'Welded the oven door.');
 await add(am,'IMPACT',{cause:c1.id,text:'Two raised beds are planted with okra, peppers and chillies. The pupils water them every morning before class.',people:35});
 await add(so,'IMPACT',{cause:c2.id,text:'The oven door is fixed, and the first community bake fed the whole courtyard on Saturday.',people:60});
 await add(wa,'IMPACT',{cause:c3.id,text:'Packed 24 first-aid kits and ran the first training for four classes at Mathare Primary.',people:110});
 await mine(txs.splice(0));
 await add(wa,'IMPACT',{cause:c3.id,text:'The classroom posters are up in all six schools, and the Arabic and French leaflets went home with every pupil.',people:240});
 await mine(txs.splice(0));
 // volunteer hours and two company teams
 const vday=n=>{const d=new Date(Date.now()-n*864e5);d.setHours(12,0,0,0);return d.getTime()};
 const co1=await add(pr,'COMPANY',{name:'Saltmarsh Software',desc:'A small remote web studio. Each of us gives a few hours a month to a cause on Barterbloc.',site:'',goal:60});
 const co2=await add(lu,'COMPANY',{name:'Tidewater Tools Co-op',desc:'A carpenters’ and fixers’ co-op. We repair what our neighbours lend and borrow.',site:'',goal:40});
 for(const k of [me,ha,te])await add(k,'CJOIN',{company:co1.id});for(const k of [jo,om])await add(k,'CJOIN',{company:co2.id});
 await mine(txs.splice(0));
 for(const k of [me,ha,te])await add(pr,'CADMIT',{company:co1.id,who:k.addr,ok:true});for(const k of [jo,om])await add(lu,'CADMIT',{company:co2.id,who:k.addr,ok:true});
 await add(am,'CJOIN',{company:co1.id});
 await mine(txs.splice(0));
 const V1=[[pr,c3,3,128,'Designed the first-aid posters for six classrooms',co1,wa],[me,c3,2.5,120,'Illustrated the step-by-step first-aid cards',co1,wa],[wa,c3,4,115,'Trained four classes at Mathare Primary',null,so],
  [lu,c4,4,110,'Repaired twelve donated hand drills',co2,te],[om,c4,3,100,'Sharpened and oiled the chisel set',co2,lu],[ha,c1,2,96,'Photographed the raised beds for the school newsletter',co1,am],
  [jo,c4,2.5,85,'Fixed the library’s three cargo bikes',co2,lu],[so,c2,3,75,'Fired the oven for the first neighbour bake',null,jo],[te,c2,1.5,70,'Played piano at the first community bake',co1,so],
  [pr,c1,2,64,'Built the sign-up page for parents',co1,am],[jo,c2,2,58,'Welded a new hinge for the oven door',co2,so],[am,c1,2,50,'Weeded and mulched the beds with the pupils',null,pr],
  [om,c4,2,45,'Tiled the lending counter',co2,lu],[me,c1,1.5,40,'Drew the seed-packet labels for the pupils',co1,am],[ha,c3,3,33,'Photographed the trainings for the kit packers’ guide',co1,wa],
  [lu,c4,3,27,'Built shelves from salvaged pallet wood',co2,om],[te,c2,2,18,'Ran a songs-and-sourdough afternoon at the oven',co1,so],[jo,c4,2,12,'Taught a bike-repair evening for borrowers',co2,lu],
  [pr,c3,2,9,'Updated the kit checklist and printed 24 copies',co1,wa],[om,c4,1.5,6,'Catalogued forty tools',co2,'no'],[me,c3,2,4,'Packed first-aid kits with the trainers',co1,null],
  [lu,c4,2,3,'Lent tools at the Saturday market',co2,null],[ha,c1,1,2,'Edited the photos from harvest day',co1,null]];
 const VL=[];for(const [k,c,h,n,task,co] of V1){const d={cause:c.id,hours:h,day:vday(n),task};if(co)d.company=co.id;VL.push(await add(k,'VLOG',d))}
 await mine(txs.splice(0));
 for(let i=0;i<V1.length;i++){const ck=V1[i][6];if(ck==='no')await add(lu,'VCHECK',{log:VL[i].id,ok:false,note:'Wrong day: the cataloguing was on Saturday. Please log it again.'});else if(ck)await add(ck,'VCHECK',{log:VL[i].id,ok:true})}
 await mine(txs.splice(0));
 await add(te,'MENTOR',{on:true,areas:['learning','services'],cap:2,note:'I help new members price lessons fairly and plan a first swap.'});
 await add(pr,'MENTOR',{on:true,areas:['services','goods','learning'],cap:2,note:'Let us write a listing people answer, with good photos and a fair number of hours.'});
 await add(jo,'MENTOR',{on:true,areas:['services','tools','transport'],cap:3,note:'First repairs, lending tools safely and meeting in person.'});
 await add(ha,'MENTOR',{on:true,areas:['services','goods'],cap:1,note:'Product photos that win a swap, and packing things safely to ship.'});
 const mo1=await add(om,'MASK',{mentor:pr.addr,area:'services',goal:'I want to offer tile-making workshops and need help pricing them and writing the listing.'});
 const mo2=await add(wa,'MASK',{mentor:te.addr,area:'learning',goal:'Help me plan first-aid classes as a swap for web design lessons.'});
 await add(me,'MASK',{mentor:jo.addr,area:'services',goal:'I would like to run illustration sessions in person and need help meeting safely and pricing them.'});
 await mine(txs.splice(0));
 await add(pr,'MREPLY',{id:mo1.id,ok:true,note:'Welcome, Omar! Let us start with the listing.'});
 await add(te,'MREPLY',{id:mo2.id,ok:true,note:'Happy to help, Wanjiru.'});
 await mine(txs.splice(0));
 await add(pr,'MCHECK',{id:mo1.id,note:'Rewrote the tile workshop listing and added photos of the finished tiles.'});
 await add(om,'MCHECK',{id:mo1.id,note:'Checked the value of the workshop together and agreed a swap with Lucas.'});
 await add(te,'MCHECK',{id:mo2.id,note:'Planned a first-aid class to swap for web design help.'});
 await mine(txs.splice(0));
 await add(pr,'MEND',{id:mo1.id,how:'graduated',note:'Three good trades and a confident listing. Congratulations, Omar!'});
 await mine(txs.splice(0));
 const f1=await add(om,'FPOST',{board:'intro',title:'Hello from Amman: tiles and Arabic lessons',body:'Hi everyone, I am Omar. I paint tiles by hand and teach Arabic to beginners online.\n\nI would happily swap lessons for help photographing my work, or for tips on growing herbs on a very small balcony.'});
 const f2=await add(pr,'FPOST',{board:'tips',title:'Three things that got my listings answered',body:'1. Show the result, not just the tools.\n2. Say exactly what is included and how long it takes.\n3. Name two or three things you would gladly swap for.\n\nWhat works for you?'});
 const f3=await add(wa,'FPOST',{board:'value',title:'How many hours for a two-hour first-aid class for six people?',body:'I teach first aid to families. A class takes two hours, plus about an hour to prepare. Should I ask per person or for the whole class?'});
 await add(me,'FPOST',{board:'wanted',title:'Anyone with a large-format scanner in Singapore?',body:'I need to scan a few A2 illustrations. Happy to swap a small portrait sketch or an hour of translation.'});
 const f5=await add(jo,'FPOST',{board:'local',title:'Berlin swap day, first Saturday of each month',body:'We meet at my workshop in Kreuzberg from 10 to 1. Bring things to swap or a skill to offer. I do quick bike checks on the day.',listing:JB.id});
 const f6=await add(ha,'FPOST',{board:'safety',title:'Shipping across borders: what do you put in the trade notes?',body:'I am about to post a print to Italy. What should I write in the trade notes so a jury could follow it if something went wrong?'});
 const f7=await add(te,'FPOST',{board:'mentoring',title:'Mentors: what do you cover in a first session?',body:'I usually start with the newcomer’s first listing and a fair number of hours. How do others begin?'});
 const f8=await add(am,'FPOST',{board:'ideas',title:'Could events show who lives nearby?',body:'Before I plan a seed swap in Accra it would help to see which members are within a short bus ride.'});
 await mine(txs.splice(0));
 const r1=await add(pr,'FREPLY',{thread:f1.id,body:'Welcome, Omar! Your tiles are lovely. I can help with photos over a video call.'});
 await add(so,'FREPLY',{thread:f1.id,body:'Benvenuto! I would love an Arabic lesson in exchange for sourdough coaching.'});
 await add(te,'FREPLY',{thread:f2.id,body:'Agree on number 2. When I added “includes a printed exercise sheet”, my piano lessons got twice the replies.'});
 await add(jo,'FREPLY',{thread:f2.id,body:'For repairs I add a before and after photo. People trust what they can see.'});
 const r3=await add(te,'FREPLY',{thread:f3.id,body:'Count your real time: two hours teaching plus one preparing makes three hours for the whole class. Shared by six families, that is half an hour each. The Value check page puts first aid a little above an average hour, so three hours is, if anything, modest.'});
 await add(lu,'FREPLY',{thread:f3.id,body:'I price my woodworking workshops for the whole group and let people split it. It keeps things simple.'});
 await add(so,'FREPLY',{thread:f5.id,body:'I will be in Berlin in March and will bring starter for the swap table!'});
 const r6=await add(so,'FREPLY',{thread:f6.id,body:'I write the tracking number, the date I posted it, and what is inside. I also take a photo of the parcel before sealing it and ask the other person to confirm when it arrives.'});
 await add(jo,'FREPLY',{thread:f6.id,body:'Check the customs rules for the country too. Some prints need a customs form with a value, even for a swap.'});
 await add(pr,'FREPLY',{thread:f7.id,body:'I ask them to open the Value check page with me and price their first listing together. Then we read the safety check on a listing they like.'});
 await add(te,'FREPLY',{thread:f8.id,body:'Yes please. Even a rough count of members by town would help.'});
 await mine(txs.splice(0));
 for(const k of [te,jo,so,am])await add(k,'FVOTE',{thread:f2.id,on:true});
 for(const k of [am,pr,so,wa])await add(k,'FVOTE',{thread:f3.id,reply:r3.id,on:true});
 await add(om,'FVOTE',{thread:f1.id,reply:r1.id,on:true});
 await add(ha,'FVOTE',{thread:f6.id,reply:r6.id,on:true});
 await add(wa,'FSOLVE',{thread:f3.id,reply:r3.id});
 await add(ha,'FSOLVE',{thread:f6.id,reply:r6.id});
 await mine(txs.splice(0));
 const say=async(a,b,text,ref,mins)=>{try{await N.storeImpl.putMsg(await sealMsg(a,b.addr,text,ref,Date.now()-mins*60e3))}catch(e){}};
 await say(pr,so,'Hi Sofia, the review of your bakery site is in your inbox. Could you confirm the trade when you have a moment?',tE.id,50);
 await say(so,pr,'Sorry, busy week at the bakery! Reading it tonight.',tE.id,42);
 await say(jo,me,'If I win, would you draw the bridge over the Landwehr canal?',au.id,30);
 await say(me,jo,'Yes, happily. Send me a photo of the view you like.',au.id,25);
 await say(am,te,'Thank you for the hours for the school garden. The pupils planted okra today.',c1.id,15);
 await say(te,me,'No hard feelings about the logo. I will go with whatever the jury decides.',tD.id,8);
}

// ================= matching: two-way barter finder =================
const STOP=new Set(['with','from','your','that','this','have','help','some','will','into','about','over','after','ready','fresh','small','first','beginner','lesson','people','check','page','posted','simple','finished','online','call','video']);
const toks=s=>new Set((String(s||'').toLowerCase().match(/[a-z]{4,}/g)||[]).map(w=>w.replace(/(ing|es|s)$/,'')).filter(w=>w.length>=4&&!STOP.has(w)));
const overlap=(a,b)=>[...a].filter(x=>b.has(x));
function matches(V,addr){
 const me=V.members[addr];if(!me)return[];
 const canGive=new Set(),need=new Set();
 Object.values(V.listings).filter(l=>l.active&&l.owner===addr).forEach(l=>{toks(l.title).forEach(x=>(l.kind==='offer'?canGive:need).add(x));toks(l.wants).forEach(x=>need.add(x))});
 me.skills.forEach(s=>toks(s).forEach(x=>canGive.add(x)));
 const out=[];
 Object.values(V.listings).forEach(L=>{if(!L.active||L.hidden||L.owner===addr||L.auction||!saleOk(L,V))return;
  const o=V.members[L.owner];if(L.reach==='local'&&o&&o.country!==me.country)return;
  const t=toks(L.title);
  if(L.kind==='offer'){const a=overlap(t,need),b=overlap(toks(L.wants),canGive);if(a.length)out.push({L,two:b.length>0,why:b.length?'You need this, and they would take what you offer':'You listed a need for this'})}
  else{if(overlap(t,canGive).length)out.push({L,two:false,why:'They need something you can give'})}});
 return out.sort((x,y)=>y.two-x.two).slice(0,6);
}

// ================= brands and colour modes =================
const UI={layout:store.get('layout','auto'),sector:'',thread:null,msgRef:null,msgDraft:{},saleOpen:null,q:'',kind:'all',pillar:'all',reach:'any',country:'',sort:'new',showHidden:false,limit:PAGE,pq:'',pcountry:'',drafts:{},netSel:null,netPillar:'all',netStatus:'all',
 brand:store.get('brand',null),cmode:store.get('cmode','system'),contrast:store.get('contrast','standard')};
const brandId=()=>BRANDS[UI.brand]?UI.brand:(N.houseBrand||'barterbloc');
const logo=rx=>`<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><rect x="2" y="9" width="15" height="15" rx="${rx}" style="fill:var(--sun)"/><rect x="19" y="12" width="15" height="15" rx="${rx}" style="fill:var(--onsea)"/><rect x="14" y="15" width="8" height="3" rx="1.5" style="fill:var(--hot)"/></svg>`;
function applyAppearance(){
 const id=brandId(),B=BRANDS[id],r=document.documentElement;
 r.dataset.brand=id;
 if(UI.cmode==='system')delete r.dataset.mode;else r.dataset.mode=UI.cmode;
 if(UI.contrast==='high')r.dataset.contrast='high';else delete r.dataset.contrast;
 const fl=$('#fontcss'),href='https://fonts.googleapis.com/css2?family='+B.fonts+'&display=swap';if(fl&&fl.getAttribute('href')!==href)fl.setAttribute('href',href);
 $('#logo').innerHTML=logo(B.rx);$('#brandName').textContent=B.name;$('#tagline').textContent=B.tag;document.title=B.name;
 if(NET.api)NET.api.refreshColors();
 applyLayout();
}

// ================= rendering =================
const nameOf=a=>{const m=N.view.members[a];return m?m.name:/^bb[0-9a-f]{38}$/.test(a)?short(a):'a node'};
const isMe=a=>!!N.me&&N.me.addr===a;
const meM=()=>N.me&&N.view.members[N.me.addr];
const VIEWNAMES=['market','life','skills','events','auctions','sales','give','funding','volunteer','mentors','value','analytics','safety','forum','invite','inbox','trades','network','wallet','people','leaders','ledger','guide'];
function route(){const v=(location.hash||'#market').slice(1).split('/')[0];return VIEWNAMES.includes(v)?v:'market'}
const subRoute=()=>{const p=(location.hash||'').slice(1).split('/');return p.length>=3&&p[2]?{k:p[1],id:p[2]}:null};
function render(){
 const f=document.activeElement,fid=f&&f.id,sel=f&&f.selectionStart;
 renderTop();renderChain();
 const v=route();
 document.querySelectorAll('#tabs a,#appbar a').forEach(a=>{if(a.dataset.v===v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const need=needsMe().length+juryDuty().length+groupNeeds().length;setN('trades',need);const mb=$('#moreBtn');if(mb)mb.setAttribute('aria-pressed',!['market','trades','inbox'].includes(v));$('#tabs a[data-v=trades]').innerHTML='My trades'+(need?`<span class="n">${need}</span>`:'');
 $('#main').innerHTML=(isApp()?appHead(v):'')+VIEWS[v]();
 if(v==='network')mountNet();
 if(v==='market')mountSquare();
 if(v==='value')wireValue();
 if(v==='forum')wireForum();
 if(v==='invite')wireInvite();
 if(v==='analytics')wireAnalytics();else aHideTip();
 if(v==='inbox'){const el=$('#msgs');if(el)el.scrollTop=el.scrollHeight}
 updateBadges();
 if(v==='funding')openFromHash();
 if(dlg.open&&dlg.live)dlg.live();
 if(fid&&fid!=='idsel'){const el=document.getElementById(fid);if(el&&el!==document.activeElement){el.focus();try{el.setSelectionRange(sel,sel)}catch(e){}}}
}
function renderTop(){
 $('#mLive').setAttribute('aria-pressed',N.mode==='live');$('#mSand').setAttribute('aria-pressed',N.mode==='sandbox');
 const s=$('#idsel'),L=idList();
 s.innerHTML=(L.length?'':'<option value="">No identity yet</option>')+L.map(k=>{const m=N.view.members[k.addr];return`<option value="${esc(k.addr)}" ${isMe(k.addr)?'selected':''}>${esc(m?m.name:(k.label||'Unnamed')+' (not joined)')}${N.demo.includes(k)?' · demo':''}</option>`}).join('')+'<option value="__new">+ New identity…</option>';
 const ab=$('#acctBtn');if(ab){const on=!!N.fb&&N.mode==='live';ab.hidden=!on||!N.acctReady;if(on){const u=N.fbUser,ok=signedIn(),t=ok?'Your account: '+(u.email||u.displayName||'signed in'):u?'Confirm your email':'Sign in';ab.className='acctb'+(ok?' in':'');ab.title=t;ab.setAttribute('aria-label',t);ab.textContent=ok?(String(u.displayName||u.email||'?').trim()[0]||'?').toUpperCase():u?'Confirm email':'Sign in'}}
 const m=meM();$('#bal').textContent=m?sfmt(m.bal)+' h':'0 h';$('#bal').title=m?`Time balance. Credit limit −${limitOf(m)} h.`:'Time balance';
 const V=N.view.stats,mem=Object.values(N.view.members),countries=new Set(mem.map(x=>x.country).filter(Boolean)).size;
 $('#stats').innerHTML=[[mem.length,'members'],[countries,'countries'],[fmt(V.hours),'hours exchanged'],[V.swaps,'direct swaps'],[V.kudos,'reviews'],[fmt(V.donated),'hours donated'],[N.best.length,'blocks']].map(([n,l])=>`<div><b>${esc(n)}</b>${l}</div>`).join('');
 $('#modeNote').textContent=N.mode==='sandbox'?'Sandbox: a demo community from ten countries, kept in this browser only. Switch identities to play every side of a trade, a dispute and a jury.':(N.db===null?(N.cu?'The shared ledger is not reachable in this view, so the sandbox is the place to try things.':'This copy is a static site with no shared server, so the live commons is off here. The sandbox works fully in your browser.'):'Every hour of help is worth the same hour. Swaps, time credits and courtesy are signed and sealed into a shared chain that every browser checks for itself.');
}
function renderChain(){
 const el=$('#chain'),last=N.best.slice(-7),tip=N.best.at(-1);
 const items=last.map(b=>`<button class="blk ${N.lastTip&&b.height>N.lastTip?'new':''}" data-act="block" data-h="${b.height}" aria-label="Block ${b.height}"><b>#${b.height}</b>${b.txs.length} tx · ${esc(nameOf(b.miner)).slice(0,12)}<br><code>${esc(b.hash.slice(0,10))}</code></button>`);
 if(N.mining)items.push('<div class="blk mining"><b>Sealing</b>finding proof of work…</div>');
 else if(N.pool.size)items.push(`<div class="blk" style="opacity:.75"><b>${N.pool.size}</b>waiting in the pool</div>`);
 if(!items.length)items.push('<div class="blk" style="opacity:.8"><b>#0</b>genesis</div>');
 el.innerHTML=items.join('');el.scrollLeft=el.scrollWidth;
 if(tip)N.lastTip=tip.height;
}
const badges=m=>m?`${m.vouches>=2?`<span class="badge v" title="Vouched for by ${m.vouches} members">Vouched ×${m.vouches}</span> `:''}<span class="badge rep" title="Reputation ${rep(m.addr).score} of 100">${esc(rep(m.addr).tier)} · ${rep(m.addr).score}</span>`:'';
function ticket(L){const V=N.view,own=isMe(L.owner),o=V.members[L.owner],mm=meM(),A=L.auction,now=Date.now(),sale=L.sale&&V.sales[L.sale],C=L.cause&&V.causes[L.cause],id=esc(L.id);
 const place=[REACH[L.reach],L.reach!=='remote'&&o&&o.country?regionName(o.country):'',L.where].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · ');
 const aLive=A&&L.active&&now<=A.ends,top=A?topBid(A):0,ss=sale&&saleState(sale,now);
 const stub=A?`<b>${esc(fmt(A.bids.length?top:A.reserve))}</b><span>${A.bids.length?'top bid, hours':'opening bid, hours'}</span><em>${aLive?'Auction':A.awarded?'Sold':'Ended'}</em>`:`<b>${L.hours?esc(fmt(L.hours)):'Free'}</b><span>${L.hours?(L.hours===1?'hour':'hours')+(L.unit&&L.unit!=='each'?' '+UNITS[L.unit]:''):L.kind==='offer'?'gift or swap':'or swap'}</span><em>${L.kind==='offer'?'Offering':'Looking for'}</em>`;
 const flags=[A?`<span class="mb ${aLive?'hotb':''}">${ICON.gavel}${aLive?'Ends in '+esc(dur(A.ends-now)):A.awarded?'Sold':'Bidding ended'}</span>`:'',sale?`<span class="mb">${ICON.tag}${ss==='soon'?'Yard sale opens in '+esc(dur(sale.start-now)):ss==='live'?'Yard sale · '+esc(dur(sale.end-now))+' left':'Yard sale ended'}</span>`:'',C?`<span class="mb">${ICON.gift}For ${esc(clip(C.title,30))}</span>`:'',L.imgs&&L.imgs.length>1?`<span class="mb">${L.imgs.length} photos</span>`:''].filter(Boolean).join('');
 const I=aggr(V).interest[L.id]||0;
 const chips=`<ul class="ichips"><li title="${esc(o?`${o.name}: reputation ${rep(o.addr).score} of 100, ${o.done} completed trades, ${o.revN} reviews`:'')}">${repChip(o)}</li><li title="${A?'Bids so far':'Open proposals on this listing'}">${ICON.users}<span>${A?A.bids.length+' bid'+(A.bids.length===1?'':'s'):I?I+' interested':'No asks yet'}</span></li><li title="${esc(place)}">${ICON[L.reach]}<span>${esc(L.reach==='remote'?'Online':L.reach==='ships'?'Ships worldwide':o&&o.country?regionName(o.country):'In person')}</span></li></ul>`;
 let acts;
 if(own)acts=`${A&&A.bids.length&&L.active?`<button class="btn sm sea" data-act="detail" data-id="${id}">Pick a winner</button>`:''}${L.active?`<button class="btn ghost sm" data-act="delist" data-id="${id}">Withdraw</button>`:''}${L.active&&(L.imgs||[]).length<MAXIMG&&(N.mode==='sandbox'||N.assets||N.fb)?`<button class="btn ghost sm" data-act="photos" data-id="${id}">Add photos</button>`:''}`;
 else acts=`${A?(aLive?`<button class="btn sm" data-act="bid" data-id="${id}">Place a bid</button>`:''):L.active&&ss!=='ended'?`<button class="btn sm" data-act="propose" data-id="${id}" ${ss==='soon'?'disabled title="Opens when the yard sale starts"':''}>${L.kind==='offer'?(L.hours?'Propose a trade':'Ask for it'):'Offer to help'}</button>`:''}<button class="btn ghost sm" data-act="msg" data-a="${esc(L.owner)}" data-ref="${id}">Message</button>${mm&&!L.reports[N.me.addr]?`<button class="lnk note" data-act="report" data-id="${id}">Report</button>`:''}`;
 return`<article class="tk ${L.kind} ${L.hidden?'flagged':''}">
 <div class="stub">${stub}</div>
 <div class="tb"><button class="media" data-act="detail" data-id="${id}" aria-label="Photos and details: ${esc(L.title)}">${mediaHTML(L)}${flags?`<span class="mbs">${flags}</span>`:''}</button>
 <div class="meta"><span class="${PCLS[L.pillar]}">${ICON[L.pillar]}</span>${PILLARS[L.pillar]}${L.sector&&!PDEF[L.sector]?' · '+SECTORS[L.sector].l:''}${L.done?` · ${L.done} traded`:''}${L.pending?' · <i class="pend">unconfirmed</i>':''}${L.hidden?' · <i class="pend">hidden after reports</i>':''}</div>
 <h3><button class="lnk tl" data-act="detail" data-id="${id}">${esc(L.title)}</button></h3>${L.desc?`<p>${esc(L.desc)}</p>`:''}
 ${L.wants?`<p class="wants"><span>Would take:</span> ${esc(L.wants)}</p>`:''}
 ${L.spec?`<p class="spec">${esc(specLine(L))}</p>`:''}<div class="info">${A?aucSpark(L):valueBar(L)}${chips}</div>
 <div class="who"><button class="lnk" data-act="person" data-a="${esc(L.owner)}">${esc(o?o.name:short(L.owner))}</button> ${badges(o)}</div>
 <div class="who">${esc(place)}</div>
 <div class="acts">${acts}</div></div></article>`}
function pillarsCard(){return`<div class="pillars">
 <div class="card"><h3>Time</h3><p>One hour of anyone's help is worth one hour. Everyone starts at 0 and can go into credit as trust grows, so the total across the commons is always zero.</p></div>
 <div class="card"><h3>Knowledge</h3><p>Teaching counts. Hours spent sharing know-how are tracked on your profile as knowledge shared.</p></div>
 <div class="card"><h3>Courtesy</h3><p>After each trade both sides leave a star review. Members vouch for people they trust. None of it can be bought or sold.</p></div>
 <div class="card"><h3>No middle-man</h3><p>No coin exists. Nodes seal blocks for no reward, and every browser re-checks every signature and seal.</p></div></div>`}
function connecting(){
 if(N.mode!=='live')return'';
 if(N.db===undefined)return`<div class="card" style="margin-bottom:20px"><h3>Connecting to the shared ledger…</h3><p class="note">You can <button class="lnk" data-act="mode" data-m="sandbox">explore the sandbox</button> meanwhile.</p></div>`;
 if(N.db===null)return`<div class="card join"><div><h3>The shared ledger is not available here</h3><p>${N.cu?'It needs a signed-in viewer of the published page.':'This copy of Barterbloc is a static site with no shared server, so the live commons is switched off.'} The sandbox works fully in this browser.</p></div><div><button class="btn" data-act="mode" data-m="sandbox">Open the sandbox</button></div></div>`;
 if(N.dbErr)return`<div class="card" style="margin-bottom:20px"><h3>The shared ledger refused a request</h3><p class="note">${esc(N.dbErr)}. ${N.fb?'Check your connection and reload the page.':'Ask the page owner for edit access.'}</p></div>`;
 if(N.loading)return'<p class="note">Loading blocks from the commons…</p>';
 if(N.slow)return'<p class="note">The shared ledger is slow to answer; showing what this node already knows.</p>';
 if(N.fb&&FB_AUTH&&N.acctReady&&!signedIn()&&meM())return`<div class="card acctnote"><p>${N.fbUser?'Confirm your email address to trade, post and send messages.':'You are signed out. Sign in to trade, post and send messages.'}</p><button class="btn sm" data-act="acct">${N.fbUser?'Confirm email':'Sign in'}</button></div>`;
 return'';
}
const countryOpts=(sel,anyLabel)=>`<option value="">${anyLabel}</option>`+COUNTRY_LIST.map(([c,n])=>`<option value="${c}" ${c===sel?'selected':''}>${esc(n)}</option>`).join('');
const usedCountryOpts=(sel,anyLabel)=>{const used=new Set(Object.values(N.view.members).map(m=>m.country).filter(Boolean));return`<option value="">${anyLabel}</option>`+COUNTRY_LIST.filter(([c])=>used.has(c)).map(([c,n])=>`<option value="${c}" ${c===sel?'selected':''}>${esc(n)}</option>`).join('')};
const VIEWS={
 market(){
  const V=N.view,m=meM();let h=connecting();
  if(!m&&!(N.mode==='live'&&!N.db))h+=`<section class="card join"><div><h2>Join this commons</h2><p>${N.mode==='sandbox'?'Create your own member, or pick a demo neighbour from the menu at the top to act as them.':N.fb&&!FB_AUTH?'Accounts are not switched on for this site yet, so the live commons is read-only for now. You can try everything in the sandbox meanwhile.':N.fb&&!signedIn()?'Sign in with Google or an email address, then pick a name. You get a key pair made in this browser, and your private key never leaves it.':'Pick a name and you get a key pair made in this browser. Your private key never leaves it.'}</p></div><div class="acts">${N.mode==='live'&&N.fb&&!FB_AUTH?'<button class="btn" data-act="mode" data-m="sandbox">Open the sandbox</button>':N.mode==='live'&&N.fb&&!signedIn()?'<button class="btn" data-act="join">Sign in to join</button>':'<button class="btn" data-act="join">Create my membership</button>'+(N.mode==='live'&&N.fb?'<button class="btn ghost" data-act="cloudload">Restore from my account</button>':'')}</div></section>`+pillarsCard();
  h+=squareCard();
  if(m){const ms=matches(V,N.me.addr);if(ms.length)h+=`<h2>Barter matches for you</h2><div class="mrow">${ms.map(x=>`<div class="match ${x.two?'two':''}"><b>${esc(x.L.title)}</b><small>${esc(x.why)} · ${esc(nameOf(x.L.owner))}</small><button class="btn sm ${x.two?'':'sea'}" data-act="propose" data-id="${esc(x.L.id)}">${x.L.kind==='offer'?'Propose a trade':'Offer to help'}</button></div>`).join('')}</div>`}
  const q=UI.q.toLowerCase(),myC=m&&m.country;
  let list=Object.values(V.listings).filter(L=>{if(!L.active)return false;if(UI.sector&&L.sector!==UI.sector)return false;if(L.auction&&Date.now()>L.auction.ends)return false;if(!saleOk(L,V))return false;if(L.hidden&&!UI.showHidden)return false;const o=V.members[L.owner]||{};
   if(UI.kind!=='all'&&L.kind!==UI.kind)return false;if(UI.pillar!=='all'&&L.pillar!==UI.pillar)return false;
   if(UI.reach==='near'&&!(myC&&o.country===myC))return false;if(UI.reach==='remote'&&L.reach!=='remote')return false;if(UI.reach==='ships'&&L.reach!=='ships')return false;
   if(UI.country&&o.country!==UI.country)return false;
   return!q||(L.title+' '+L.desc+' '+L.wants+' '+L.where+' '+(o.name||'')+' '+regionName(o.country)).toLowerCase().includes(q)});
  const hiddenN=Object.values(V.listings).filter(L=>L.active&&L.hidden).length;
  list.sort(UI.sort==='trusted'?(a,b)=>rep(b.owner).score-rep(a.owner).score:(a,b)=>b.created-a.created);
  const pb=(k,v,l)=>`<button data-act="filter" data-k="${k}" data-v="${v}" aria-pressed="${UI[k]===v}">${l}</button>`;
  h+=`<div class="bar"><input type="search" id="q" placeholder="Search listings, places, people" value="${esc(UI.q)}" aria-label="Search listings">
  <select id="fcountry" aria-label="Country">${usedCountryOpts(UI.country,'All countries')}</select>
  <select id="fsector" aria-label="Life area"><option value="">All life areas</option>${Object.entries(SECTORS).map(([k,x])=>`<option value="${k}" ${UI.sector===k?'selected':''}>${x.l}</option>`).join('')}</select><select id="fsort" aria-label="Sort"><option value="new" ${UI.sort==='new'?'selected':''}>Newest</option><option value="trusted" ${UI.sort==='trusted'?'selected':''}>Most trusted</option></select>
  ${m?'<button class="btn" data-act="newlist">+ New listing</button>':''}</div>
  <div class="bar"><div class="pills">${pb('kind','all','All')}${pb('kind','offer','Offers')}${pb('kind','request','Requests')}</div>
  <div class="pills">${pb('pillar','all','Everything')}${pb('pillar','goods','Goods')}${pb('pillar','service','Services')}${pb('pillar','knowledge','Knowledge')}</div>
  <div class="pills">${pb('reach','any','Anywhere')}${m&&m.country?pb('reach','near','In my country'):''}${pb('reach','remote','Online')}${pb('reach','ships','Ships')}</div></div>`;
  const shown=list.slice(0,UI.limit);
  h+=shown.length?`<div class="grid">${shown.map(ticket).join('')}</div>`:`<div class="empty">${Object.keys(V.listings).length?'Nothing matches those filters.':'No listings yet. '+(m?'Be the first: post something you can offer or something you need.':'Join, then post the first offer.')}</div>`;
  if(list.length>shown.length)h+=`<div class="more"><button class="btn ghost" data-act="more">Show more (${list.length-shown.length} left)</button></div>`;
  if(hiddenN)h+=`<p class="note" style="margin-top:14px">${hiddenN} listing${hiddenN>1?'s are':' is'} hidden after community reports. <button class="lnk" data-act="togglehidden">${UI.showHidden?'Hide them':'Show them'}</button></p>`;
  return h},
 trades(){
  const m=meM();if(!m)return connecting()+'<div class="empty">Join the commons to start trading.</div>';
  const a=N.me.addr,T=Object.values(N.view.trades).filter(t=>t.provider===a||t.receiver===a).sort((x,y)=>y.updated-x.updated);
  const needs=needsMe(),nids=new Set(needs.map(t=>t.id)),jury=juryDuty();
  const wait=T.filter(t=>!nids.has(t.id)&&['proposed','accepted','disputed'].includes(t.status));
  const done=T.filter(t=>!nids.has(t.id)&&['completed','cancelled','void'].includes(t.status));
  const sec=(t,l,e,j)=>`<section><h2>${t}</h2>${l.length?l.map(x=>tradeCard(x,j)).join(''):`<div class="empty">${e}</div>`}</section>`;
  const gs=groupsSection(),gf=groupNeeds().length>0;
  return(gf?gs:'')+`<div class="cols"${gf?' style="margin-top:20px"':''}>${sec('Needs you',needs,'Nothing waiting on you.')}${sec('Waiting on others',wait,'No open trades.')}</div>`+
   (jury.length?`<h2 style="margin-top:20px">Jury duty</h2><p class="note">You can help settle these disputes. Read both statements, then vote. Votes are public on the ledger.</p><div class="cols">${jury.map(x=>tradeCard(x,true)).join('')}</div>`:'')+
   (gf?'':'<div style="margin-top:24px">'+gs+'</div>')+(done.length?sec('History',done,''):'');
 },
 network(){
  return connecting()+`<div class="netwrap"><div><div id="netslot"></div>
  <div class="legend"><span><i style="background:var(--p-goods)"></i>Goods</span><span><i style="background:var(--p-service)"></i>Services</span><span><i style="background:var(--p-knowledge)"></i>Knowledge</span><span><i style="background:var(--p-gift)"></i>Gifts and grants</span><span><i style="background:var(--dispute)"></i>Disputed</span><span>Diamonds: causes · solid: completed · dashed: in progress · dots travel from giver to receiver · yellow ring: vouched</span></div>
  <p class="note">Drag to turn, scroll or use + and − to zoom, click a person to see what they traded. Arrow keys work when the network has focus.</p></div>
  <aside id="netside" class="card">${netSide()}</aside></div>`},
 wallet(){
  const m=meM(),k=N.me;let h=connecting();
  if(!k)return h+`<div class="empty">No identity in this browser yet. <button class="lnk" data-act="join">Create one</button> or <button class="lnk" data-act="importkey">import a key</button>.</div>`;
  const lim=m?limitOf(m):3,pct=m?Math.min(50,Math.abs(m.bal)/Math.max(lim,1)*50):0;
  h+=`<div class="cols"><section class="card"><p class="note">Time balance${m?'':' · not joined yet'}</p><div class="big">${m?esc(sfmt(m.bal)):'0'} h</div>
  <div class="meter" aria-hidden="true"><i class="${m&&m.bal<0?'neg':''}" style="${m&&m.bal<0?`right:50%;width:${pct}%`:`left:50%;width:${pct}%`}"></i><s></s></div>
  <p class="note">Your credit limit is −${lim} h: 3 h to start, plus 2 h for each vouch and 1 h for each completed trade${m&&m.menteeOf?', 2 h while you have a mentor':''}${m&&m.ref?', 1 h for joining with an invite':''}${m&&m.refQ?', '+Math.min(3,m.refQ)+' h for people you invited who made a first trade':''}, up to 20 h. <a class="lnk" href="#invite">Invite friends</a> to raise it.</p>
  ${m?`<div class="kv"><div><b>${esc(fmt(m.gave))}</b>hours given</div><div><b>${esc(fmt(m.got))}</b>hours received</div><div><b>${esc(fmt(m.knowledge))}</b>knowledge shared</div><div><b>${m.revN}</b>reviews received</div><div><b>${m.vouches}</b>vouches</div><div><b>${m.done}</b>trades</div><div><b>${m.jury}</b>jury votes</div><div><b>${esc(fmt(m.donated))}</b>hours donated</div><div><b>${esc(fmt(m.gifts))}</b>hours given to you</div></div>
  ${Object.keys(m.tags).length?`<p style="margin-top:14px">${Object.entries(m.tags).sort((a,b)=>b[1]-a[1]).map(([t,n])=>`<span class="badge">${esc(t)} × ${n}</span>`).join(' ')}</p>`:''}
  ${m.vouches?`<p class="note">Vouched for by ${Object.keys(m.vouchedBy).map(x=>esc(nameOf(x))).join(', ')}.</p>`:''}`:'<p><button class="btn" data-act="join">Join with this identity</button></p>'}
  </section>
  <section class="card"><div class="phead">${m?avatarOf(k.addr,56):''}<h2>${esc(m?m.name:k.label||'Unnamed identity')}</h2>${m&&k.addr===(N.me&&N.me.addr)?'<button class="btn ghost sm" data-act="avatar">Change avatar</button>':''}</div>${m?`<p>${esc(m.bio)||'<span class="note">No bio yet.</span>'}</p><p class="note">${esc([m.where,regionName(m.country)].filter(Boolean).join(', '))}${m.langs?' · speaks '+esc(m.langs):''}${m.skills.length?' · '+m.skills.map(esc).join(', '):''}</p><p><button class="btn ghost sm" data-act="profile">Edit profile</button></p>`:''}
  <p class="note">Address</p><p class="addr">${esc(k.addr)}</p>
  <h3 style="margin-top:14px">Keep your key safe</h3>
  <p class="note">Your private key lives only in this browser. Anyone holding it can act as you, and nobody can recover it for you.</p>
  <div class="acts"><button class="btn ghost sm" data-act="copykey">Copy key backup</button><button class="btn ghost sm" data-act="importkey">Import a key</button><button class="btn ghost sm" data-act="newid">New identity</button></div>
  ${N.mode==='live'&&(N.fb?FB_AUTH:N.db&&N.user)?(N.fb&&!signedIn()?`<p class="note"><button class="lnk" data-act="acct">Sign in</button> to keep an encrypted backup of your keys in your account.</p>`:`<div class="acts"><button class="btn sea sm" data-act="cloudsave">Save encrypted to my account</button><button class="btn ghost sm" data-act="cloudload">Restore from my account</button></div><p class="note">Encrypted in this browser with your passphrase before it is saved ${N.fb?'to your account':'in your private space'}. Nobody else, including the ${N.fb?'site':'page'} owner, can read it.</p>`):''}
  </section></div>`;
  if(m)h+=`<div class="cols" style="margin-top:24px">${repSection(k.addr,true)}${reviewsSection(k.addr,true)}</div><div style="margin-top:24px">${badgesSection(k.addr,true)}</div>`;
  h+=`<div class="cols" style="margin-top:24px">`;
  if(m){const mine=Object.values(N.view.listings).filter(l=>l.owner===k.addr&&l.active);h+=`<section><h2>My listings</h2>${mine.length?`<div class="grid">${mine.map(ticket).join('')}</div>`:'<div class="empty">No active listings.</div>'}</section>`}
  h+=`<section class="card"><h2>My account log</h2>${feedList(feed(40,k.addr))}</section></div>`;
  return h},
 leaders(){return viewLeaders()},
 people(){
  const q=UI.pq.toLowerCase();
  const P=Object.values(N.view.members).filter(m=>(!UI.pcountry||m.country===UI.pcountry)&&(!q||(m.name+' '+m.bio+' '+m.where+' '+m.langs+' '+regionName(m.country)+' '+m.skills.join(' ')).toLowerCase().includes(q))).sort((a,b)=>rep(b.addr).score-rep(a.addr).score);
  return connecting()+`<p class="note lbhint">${SICON.leaders} <a class="lnk" href="#leaders">See the leaderboard and achievement badges</a></p><div class="bar"><input type="search" id="pq" placeholder="Search people, skills, languages, places" value="${esc(UI.pq)}" aria-label="Search people"><select id="pcountry" aria-label="Country">${usedCountryOpts(UI.pcountry,'All countries')}</select></div>`+(P.length?`<div class="ppl">${P.slice(0,120).map(personCard).join('')}</div>`:'<div class="empty">No members yet.</div>')},
 ledger(){
  const sum=Object.values(N.state.members).reduce((s,m)=>s+m.bal,0)+Object.values(N.state.causes).reduce((s,c)=>s+c.bal,0),S=N.state.stats;
  let h=`<div class="cols"><section class="card"><h2>Your node</h2>
  <table><tbody>
  <tr><td>Ledger</td><td class="r">${N.mode==='live'?'Live commons (shared)':'Sandbox (this browser)'}</td></tr>
  <tr><td>Protocol</td><td class="r">v${PROTO} · guidelines ${GUIDE}</td></tr>
  <tr><td>Chain height</td><td class="r">${N.best.length}</td></tr>
  <tr><td>Blocks known / off the best chain</td><td class="r">${N.blocks.size} / ${N.blocks.size-N.best.length}</td></tr>
  <tr><td>Rejected blocks</td><td class="r">${N.bad.size}</td></tr>
  <tr><td>Transactions waiting</td><td class="r">${N.pool.size}</td></tr>
  <tr><td>Disputes opened / settled</td><td class="r">${S.disputes} / ${S.resolved}</td></tr>
  <tr><td>Hours donated / granted</td><td class="r">${esc(fmt(S.donated))} / ${esc(fmt(S.granted))}</td></tr>
  <tr><td>Auctions / bids</td><td class="r">${S.auctions} / ${S.bids}</td></tr>
  <tr><td>Sum of all balances (members and causes)</td><td class="r ${Math.abs(sum)<1e-9?'ok':'bad'}">${esc(fmt(sum))} h</td></tr>
  <tr><td>Proof of work</td><td class="r">hash starts with ${DIFF}</td></tr>
  <tr><td>Silence before finalizing</td><td class="r">${esc(N.net.silenceText)}</td></tr>
  </tbody></table>
  <div class="acts" style="margin-top:14px"><button class="btn sea sm" data-act="minenow" ${N.mining||!N.pool.size?'disabled':''}>${N.mining?'Sealing…':'Seal a block now'}</button>
  <button class="btn ghost sm" data-act="auto" aria-pressed="${N.auto}">Auto-seal: ${N.auto?'on':'off'}</button>
  <button class="btn ghost sm" data-act="verify">Re-verify everything</button></div>
  <p class="note" id="vres"></p>
  <div class="acts"><button class="btn ghost sm" data-act="copyledger">Copy ledger JSON</button><button class="btn ghost sm" data-act="pasteledger">Import blocks</button>${N.mode==='sandbox'?'<button class="btn ghost sm" data-act="resetsb">Reset sandbox</button>':''}</div>
  </section><section><h2>How the ledger works</h2>
  <p>Each action is a transaction signed with your private key. Nodes gather waiting transactions into a block, link it to the previous block's hash and search for a proof of work. Every browser replays the chain and rejects any block with a bad signature, a broken link, a missing proof or a move the rules forbid, such as passing a credit limit. When two chains compete, the longest valid one wins, and transactions from the losing branch return to the pool. Sealers earn nothing, because there is nothing to earn.</p>
  ${N.pool.size?`<h3 style="margin:16px 0 8px">Waiting transactions</h3><div class="scroll"><table><tbody>${[...N.pool.values()].map(t=>`<tr><td>${esc(t.type)}</td><td>${esc(nameOf(t.from))}</td><td class="r">${N.poolErr[t.id]?`<span class="bad">${esc(N.poolErr[t.id])}</span>`:'valid'}</td></tr>`).join('')}</tbody></table></div>`:''}
  </section></div><h2 style="margin-top:24px">Blocks</h2>`;
  h+=N.best.length?N.best.slice().reverse().slice(0,60).map(blockRow).join('')+(N.best.length>60?`<p class="note">Showing the latest 60 of ${N.best.length} blocks.</p>`:''):'<div class="empty">Only the genesis block so far. The first transaction will start the chain.</div>';
  return h},
 life(){return viewLife()},
 skills(){return viewSkills()},
 events(){return viewEvents()},
 auctions(){return viewAuctions()},
 sales(){return viewSales()},
 give(){return viewGive()},
 funding(){return viewFunding()},
 volunteer(){return viewVolunteer()},
 mentors(){return viewMentors()},value(){return viewValue()},analytics(){return viewAnalytics()},safety(){return viewSafety()},forum(){return viewForum()},invite(){return viewInvite()},
 inbox(){return viewInbox()},
 guide(){return GUIDE_HTML()}
};
function describeTx(t){const d=t.data||{},V=N.view,Cn=id=>V.causes[id]?'“'+V.causes[id].title+'”':'a cause';const L=id=>V.listings[id]?'“'+V.listings[id].title+'”':'a listing';const tr=id=>{const T=V.trades[id];return T?L(T.listing):'a trade'};
 switch(t.type){case'JOIN':return'joined'+(d.country?' from '+regionName(d.country):'')+(d.ref?' with '+nameOf(d.ref)+'’s invite':'');case'PROFILE':return'updated their profile';case'VOUCH':return'vouched for '+nameOf(d.to);
 case'LIST':return d.auction?'auctioned “'+d.title+'”, bids from '+fmt(d.auction.reserve)+' h':(d.sale?'added “'+d.title+'” to a yard sale · ':(d.kind==='offer'?'offered ':'asked for ')+'“'+d.title+'” · ')+fmt(d.hours)+' h';case'DELIST':return'withdrew '+L(d.id);case'REPORT':return'reported '+L(d.listing);
 case'PROPOSE':return'proposed a trade for '+L(d.listing)+(d.swap?' with a swap':'');case'ACCEPT':return'accepted the trade for '+tr(d.trade);case'CANCEL':return'cancelled the trade for '+tr(d.trade);
 case'CONFIRM':return'confirmed '+tr(d.trade)+' happened';case'FINALIZE':return'finalized '+tr(d.trade)+' after silence';case'DISPUTE':return'disputed '+tr(d.trade);
 case'STATEMENT':return'added a statement on '+tr(d.trade);case'SETTLE':return'offered a settlement on '+tr(d.trade)+': '+(OUTCOMES[d.outcome]||'').toLowerCase();case'AGREE':return'agreed to settle '+tr(d.trade);
 case'VOTE':return'voted '+(OUTCOMES[d.outcome]||'').toLowerCase()+' on '+tr(d.trade);case'KUDOS':return'reviewed '+tr(d.trade)+(d.stars?' · '+d.stars+' of 5 stars':'');case'REPLY':return'replied to a review';case'FLAGREVIEW':return'reported a review';case'NOTE':return'noted: '+d.text;
 case'PHOTOS':return'added photos to '+L(d.listing);case'CAUSE':return'started the cause “'+d.title+'”';case'ENDORSE':return'endorsed '+Cn(d.cause);
 case'GIVE':return'donated '+fmt(d.hours)+' h to '+(V.causes[d.to]?Cn(d.to):nameOf(d.to));case'GRANT':return'granted '+fmt(d.hours)+' h from '+Cn(d.cause)+' to '+nameOf(d.to);case'IMPACT':return'posted an impact update for '+Cn(d.cause)+(d.people?' · '+d.people+' people reached':'');
 case'SALE':return'is hosting the yard sale “'+d.title+'”';case'BID':return'bid '+fmt(d.hours)+' h'+(d.swap?' plus a swap':'')+' on '+L(d.listing);case'AWARD':return'accepted a bid on '+L(d.listing);
 case'GROUP':return'started the group trade “'+d.title+'” for '+new Set((d.legs||[]).flatMap(l=>[l.giver,l.receiver])).size+' members';
 case'GJOIN':case'GLEAVE':case'GDONE':case'GISSUE':case'GVOID':case'GCLOSE':{const g=V.groups[d.group],gt=g?'“'+g.title+'”':'a group trade';return{GJOIN:'joined ',GLEAVE:'called off ',GDONE:'confirmed their part of ',GISSUE:'reported a problem with a part of ',GVOID:'withdrew a part of ',GCLOSE:'closed and settled '}[t.type]+gt}
 case'EVENT':return'is hosting “'+d.title+'” · '+when(d.start);
 case'RSVP':case'UNRSVP':case'CHECKIN':case'ECANCEL':{const E=V.events[d.event],et=E?'“'+E.title+'”':'an event';return{RSVP:'saved a place at ',UNRSVP:'can no longer go to ',CHECKIN:'checked in at ',ECANCEL:'cancelled '}[t.type]+et}
 case'VLOG':return'logged '+fmt(d.hours)+' volunteer h for '+Cn(d.cause)+(d.task?': '+d.task:'');
 case'VCHECK':{const Lg=V.vlogs[d.log];return(d.ok?'confirmed ':'declined ')+(Lg?nameOf(Lg.by)+'’s '+fmt(Lg.hours)+' volunteer h for '+Cn(Lg.cause):'volunteer hours')}
 case'COMPANY':return'started the company team “'+d.name+'”';
 case'MENTOR':return d.on?'is mentoring newcomers in '+(d.areas||[]).map(x=>SECTORS[x]?SECTORS[x].l.toLowerCase():x).join(', '):'stopped taking new mentees';
 case'MASK':return'asked '+nameOf(d.mentor)+' to be their mentor';
 case'FPOST':return'started “'+clip(d.title,60)+'” in '+(FBOARDS[d.board]?FBOARDS[d.board].l:'the forum');
 case'FREPLY':case'FVOTE':case'FFLAG':case'FSOLVE':{const T=(V.threads||{})[d.thread],tt=T?'“'+clip(T.title,60)+'”':'a thread';
  if(t.type==='FREPLY')return'replied to '+tt;if(t.type==='FVOTE')return d.on?'found a post helpful in '+tt:'took back a helpful mark in '+tt;if(t.type==='FFLAG')return'reported a post in '+tt;return d.reply?'picked an answer in '+tt:'unmarked the answer in '+tt}
 case'MREPLY':case'MCHECK':case'MEND':{const X=(V.mentorships||{})[d.id],w=X?(t.from===X.mentor?nameOf(X.mentee):nameOf(X.mentor)):'';
  if(t.type==='MREPLY')return(d.ok?'agreed to mentor ':'could not mentor ')+(X?nameOf(X.mentee):'a newcomer');if(t.type==='MCHECK')return'logged a mentoring session'+(w?' with '+w:'');
  return d.how==='graduated'?'graduated '+(X?nameOf(X.mentee):'a newcomer')+' from mentoring':X&&X.status==='withdrawn'&&t.from===X.mentee?'withdrew a mentoring request':'ended mentoring'+(w?' with '+w:'')}
 case'CEDIT':case'CJOIN':case'CADMIT':case'CLEAVE':case'CADMIN':case'CREMOVE':{const co=V.companies[d.company],cn=co?'“'+co.name+'”':'a company team';return{CEDIT:'updated '+cn,CJOIN:'asked to join '+cn,CADMIT:d.ok?'let '+nameOf(d.who)+' into '+cn:'declined '+nameOf(d.who)+'’s request to join '+cn,CLEAVE:'left '+cn,CADMIN:'made '+nameOf(d.who)+' an admin of '+cn,CREMOVE:'removed '+nameOf(d.who)+' from '+cn}[t.type]}
 default:return t.type}}
function involves(t,addr){if(t.from===addr)return true;const d=t.data||{},V=N.view;
 if(['VOUCH','GIVE','GRANT'].includes(t.type)&&d.to===addr)return true;
 if(t.type==='JOIN'&&d.ref===addr)return true;
 if(['FREPLY','FVOTE','FSOLVE'].includes(t.type)){const T=(V.threads||{})[d.thread];if(T){
  if(t.type==='FREPLY'&&(T.by===addr||T.replies.some(r=>r.by===addr&&r.at<t.ts)))return true;
  if(t.type==='FVOTE'&&d.on){const P=fTarget(T,d.reply);if(P&&P.by===addr)return true}
  if(t.type==='FSOLVE'&&d.reply){const P=fTarget(T,d.reply);if(P&&P.by===addr)return true}}}
 if(t.type==='IMPACT'){const C=V.causes[d.cause];if(C&&C.donors[addr])return true}
 if(t.type==='VLOG'){const C=V.causes[d.cause];if(C&&(C.steward===addr||(t.from===C.steward&&C.endorsed[addr])))return true}
 if(t.type==='VCHECK'){const Lg=V.vlogs[d.log];if(Lg&&Lg.by===addr)return true}
 if(t.type==='MASK'&&d.mentor===addr)return true;
 if(['MREPLY','MCHECK','MEND'].includes(t.type)){const X=(V.mentorships||{})[d.id];if(X&&(X.mentor===addr||X.mentee===addr))return true}
 if(['CJOIN','CADMIT','CADMIN','CREMOVE'].includes(t.type)){const co=V.companies[d.company];if(t.type==='CJOIN'?co&&co.admins[addr]:d.who===addr)return true}
 const C=V.causes[d.cause||d.to];if(C&&C.steward===addr&&['ENDORSE','GIVE','GRANT'].includes(t.type))return true;
 if(t.type==='BID'||t.type==='AWARD'){const L=V.listings[d.listing];if(L&&L.owner===addr)return true;if(t.type==='AWARD'&&L&&L.auction){const b=L.auction.bids.find(x=>x.id===d.bid);if(b&&b.by===addr)return true}}
 if(t.type==='LIST'&&d.sale&&V.sales[d.sale]&&V.sales[d.sale].host===addr)return true;
 if(t.type==='REPLY'){const R=V.reviews[d.review];if(R&&R.by===addr)return true}
 if(/^G(ROUP|JOIN|LEAVE|DONE|ISSUE|VOID|CLOSE)$/.test(t.type)){const G=V.groups[t.type==='GROUP'?t.id:d.group];return!!G&&G.members.includes(addr)}
 if(['RSVP','UNRSVP','CHECKIN','ECANCEL'].includes(t.type)){const E=V.events[d.event];return!!E&&(E.host===addr||(t.type==='ECANCEL'&&!!E.rsvp[addr]))}
 const T=V.trades[d.trade||(t.type==='PROPOSE'||t.type==='AWARD'?t.id:'')];return!!T&&(T.provider===addr||T.receiver===addr)}
function feed(limit,addr){const out=[];
 for(const t of [...N.pool.values()].sort((a,b)=>b.ts-a.ts)){if(out.length>=limit)break;if(!addr||involves(t,addr))out.push({t,h:null})}
 for(let i=N.best.length-1;i>=0&&out.length<limit;i--){const b=N.best[i];for(let j=b.txs.length-1;j>=0&&out.length<limit;j--){const t=b.txs[j];if(!addr||involves(t,addr))out.push({t,h:b.height})}}
 return out}
const feedList=items=>items.length?`<ul class="feed">${items.map(({t,h})=>`<li><span class="hgt">${h==null?'pool':'#'+h}</span><span><b>${esc(nameOf(t.from))}</b> ${esc(describeTx(t))}</span></li>`).join('')}</ul>`:'<p class="note">Nothing yet.</p>';
function blockRow(b){return`<details class="bk" id="blk${b.height}"><summary><b>#${b.height}</b><span>${b.txs.length} transaction${b.txs.length>1?'s':''}</span><span class="note">${esc(when(b.ts))} · sealed by ${esc(nameOf(b.miner))}</span><code class="addr">${esc(b.hash.slice(0,16))}…</code></summary>
 <div class="in"><p class="addr">hash ${esc(b.hash)}<br>prev ${esc(b.prev)}<br>nonce ${b.nonce}</p><div class="scroll"><table><tbody>${b.txs.map(t=>`<tr><td>${esc(t.type)}</td><td>${esc(nameOf(t.from))} ${esc(describeTx(t))}</td><td class="addr">${esc(t.id.slice(0,10))}</td></tr>`).join('')}</tbody></table></div></div></details>`}
function canVouch(m){const me=meM();return me&&m.addr!==me.addr&&!m.vouchedBy[me.addr]&&(me.done>=1||me.n<=10)&&me.vouchGiven<10}
function personCard(m){const R=rep(m.addr);return`<div class="card"><div class="pchead">${avatarOf(m.addr,52)}${ring(R.score,52)}<div><h3>${esc(m.name)} ${isMe(m.addr)?'<span class="badge">you</span>':''}</h3><p class="note">${m.revN?starsHTML(Math.round(m.revSum/m.revN))+' '+(m.revSum/m.revN).toFixed(1)+' · '+m.revN+' review'+(m.revN>1?'s':''):'No reviews yet'}</p></div></div><p>${esc(m.bio)}</p><p>${esc([m.where,regionName(m.country)].filter(Boolean).join(', '))}${m.langs?' · speaks '+esc(m.langs):''}</p>${m.skills.length?`<p><b>Teaches</b> ${m.skills.map(esc).join(', ')}</p>`:''}${(m.learn||[]).length?`<p><b>Wants to learn</b> ${m.learn.map(esc).join(', ')}</p>`:''}
 <p style="margin-top:8px">${badges(m)} <span class="badge">${m.done} trade${m.done===1?'':'s'}</span> <span class="badge">${esc(fmt(m.knowledge))} h taught</span> <span class="badge">${esc(sfmt(m.bal))} h</span></p>${leadBadge(m.addr)||medalsRow(m.addr)?`<p class="mline">${leadBadge(m.addr)}${medalsRow(m.addr,6,24)}</p>`:''}
 ${Object.keys(m.tags).length?`<p>${Object.entries(m.tags).map(([t,n])=>esc(t)+' × '+n).join(' · ')}</p>`:''}
 <div class="acts"><button class="btn ghost sm" data-act="person" data-a="${esc(m.addr)}">Profile and log</button>${meM()&&!isMe(m.addr)?`<button class="btn ghost sm" data-act="msg" data-a="${esc(m.addr)}">Message</button>`:''}${canVouch(m)?`<button class="btn sea sm" data-act="vouch" data-a="${esc(m.addr)}">Vouch</button>`:''}</div></div>`}
const otherOf=(T,a)=>a===T.provider?T.receiver:T.provider;
const canFinalize=(T,a)=>T.status==='accepted'&&T.confirms[a]&&!T.confirms[otherOf(T,a)]&&Date.now()-T.confirms[a]>=N.net.silence;
function needsMe(){if(!meM())return[];const a=N.me.addr;return Object.values(N.view.trades).filter(t=>{if(t.provider!==a&&t.receiver!==a)return false;
 if(t.status==='proposed')return t.party===a;
 if(t.status==='accepted')return!t.confirms[a]||canFinalize(t,a);
 if(t.status==='disputed')return!t.dispute.statements[a]||(t.dispute.offer&&t.dispute.offer.by!==a);
 if(t.status==='completed')return!t.kudos[a]&&Date.now()-t.updated<REVIEW_DAYS*864e5;return false})}
function juryDuty(){const m=meM();if(!m)return[];return Object.values(N.view.trades).filter(t=>t.status==='disputed'&&eligibleJuror(m,t)&&!t.dispute.votes[m.addr]&&Object.keys(t.dispute.votes).length<t.dispute.jury)}
function outcomeText(T,o){const f=o==='full'?1:o==='half'?.5:0,q=x=>Math.round(x*f*4)/4,n=q(T.hours)-q(T.swapHours);
 if(!f)return'Nothing moves. The trade is void.';if(!n)return'Counts as done. No hours change hands.';
 return n>0?`${nameOf(T.receiver)} pays ${fmt(n)} h to ${nameOf(T.provider)}.`:`${nameOf(T.provider)} pays ${fmt(-n)} h to ${nameOf(T.receiver)}.`}
function tradeCard(T,juryMode){
 const V=N.view,L=V.listings[T.listing],W=T.swap&&V.listings[T.swap],a=N.me.addr,party=T.provider===a||T.receiver===a,other=party?otherOf(T,a):null;
 const n=net(T);const label={proposed:'Proposed',accepted:'In progress',completed:'Completed',cancelled:'Cancelled',disputed:'Disputed',void:'Void'}[T.status];
 const leg=(from,to,title,h)=>`<div class="leg"><b class="h">${esc(fmt(h))} h</b><span><b>${esc(nameOf(from))}</b> <span class="arrow">gives →</span> <b>${esc(nameOf(to))}</b>: ${esc(title)}</span></div>`;
 const id=esc(T.id);let acts='';
 if(juryMode)acts=Object.keys(OUTCOMES).map(o=>`<button class="btn sm ${o==='half'?'sea':o==='void'?'ghost':''}" data-act="vote" data-id="${id}" data-o="${o}">Vote: ${OUTCOMES[o].toLowerCase()}</button>`).join('');
 else if(T.status==='proposed'&&T.party===a)acts=`<button class="btn sm" data-act="accept" data-id="${id}">Accept</button><button class="btn ghost sm" data-act="cancel" data-id="${id}">Decline</button>`;
 else if(T.status==='proposed')acts=`<button class="btn ghost sm" data-act="cancel" data-id="${id}">Withdraw proposal</button>`;
 else if(T.status==='accepted'){
  if(!T.confirms[a])acts=`<button class="btn sm" data-act="confirm" data-id="${id}">It happened: confirm</button>`;
  else if(canFinalize(T,a))acts=`<button class="btn sm" data-act="finalize" data-id="${id}">Finalize: no reply in ${esc(N.net.silenceText.split(' (')[0])}</button>`;
  else acts=`<span class="note">You confirmed. ${esc(nameOf(other))} has ${esc(dur(N.net.silence-(Date.now()-T.confirms[a])))} to confirm or dispute, then you can finalize.</span>`;
  if(!Object.keys(T.confirms).length)acts+=`<button class="btn ghost sm" data-act="cancel" data-id="${id}">Call off</button>`;
  acts+=`<button class="btn ghost sm" data-act="dispute" data-id="${id}">Report a problem</button>`}
 else if(T.status==='disputed'){const D=T.dispute;
  acts=`<button class="btn ghost sm" data-act="statement" data-id="${id}">${D.statements[a]?'Update my statement':'Add my statement'}</button>`;
  if(D.offer&&D.offer.by!==a)acts=`<button class="btn sm" data-act="agree" data-id="${id}">Accept their settlement</button>`+acts;
  acts+=`<button class="btn ghost sm" data-act="settle" data-id="${id}">${D.offer&&D.offer.by===a?'Change my offer':'Offer a settlement'}</button>`}
 else if(T.status==='completed'&&party&&!T.kudos[a]&&Date.now()-T.updated<REVIEW_DAYS*864e5)acts=`<button class="btn sm sea" data-act="kudos" data-id="${id}">Write a review</button>`;
 const kd=Object.entries(T.kudos).map(([f,k])=>{const R=k.review&&V.reviews[k.review];return`<li><b>${esc(nameOf(f))}</b> ${k.stars?starsHTML(k.stars):''} ${k.tags.map(esc).join(', ')}${k.note&&!(R&&R.hidden)?' · “'+esc(k.note)+'”':''}${R&&R.reply?`<br><span class="note">${esc(nameOf(R.about))} replied: “${esc(R.reply.text)}”</span>`:''}</li>`}).join('');
 let dsp='';
 if(T.dispute){const D=T.dispute,nv=Object.keys(D.votes).length;
  dsp=`<div class="dsp"><h4>Dispute: ${esc(DREASONS[D.reason])} · opened by ${esc(nameOf(D.by))}</h4>
  ${Object.entries(D.statements).map(([f,s])=>`<p><b>${esc(nameOf(f))}:</b> ${esc(s)}</p>`).join('')}
  ${[T.provider,T.receiver].filter(x=>!D.statements[x]).map(x=>`<p class="note">${esc(nameOf(x))} has not given a statement yet.</p>`).join('')}
  ${D.offer?`<p><b>Settlement offer from ${esc(nameOf(D.offer.by))}:</b> ${esc(OUTCOMES[D.offer.outcome])}. ${esc(outcomeText(T,D.offer.outcome))}${D.offer.note?' “'+esc(D.offer.note)+'”':''}</p>`:''}
  ${D.jury?`<div class="votes" aria-label="${nv} of ${D.jury} jurors voted">${Array.from({length:D.jury},(_,i)=>`<i class="${i<nv?'on':''}"></i>`).join('')}</div><p class="note">${nv} of ${D.jury} jurors voted${nv?': '+Object.entries(D.votes).map(([f,v])=>esc(nameOf(f))+' '+esc(OUTCOMES[v.outcome].toLowerCase())+(v.note?' (“'+esc(v.note)+'”)':'')).join('; '):''}</p>`:'<p class="note">No eligible jurors yet, so this can only end by agreement.</p>'}
  ${T.outcome?`<p><b>Result:</b> ${esc(OUTCOMES[T.outcome])} by ${esc(T.resolvedBy==='jury'?'jury vote':'agreement')}. ${esc(outcomeText(T,T.outcome))}</p>`:''}</div>`}
 let netTxt='';
 if(T.status==='disputed')netTxt='Frozen while disputed. At full value: '+outcomeText(T,'full');
 else if(T.status!=='cancelled'&&T.status!=='void'){const done=T.status==='completed';
  if(done&&T.outcome&&T.outcome!=='full')netTxt=outcomeText(T,T.outcome);
  else netTxt=n===0?(done?'Even swap. No hours changed hands.':'Even swap. No hours change hands.'):`${done?'':'When both confirm, '}${n>0?nameOf(T.receiver):nameOf(T.provider)} ${done?'paid':'pays'} ${fmt(Math.abs(n))} h to ${n>0?nameOf(T.provider):nameOf(T.receiver)}.`;
  if(done&&T.resolvedBy==='silence')netTxt+=' Finalized after the other side stayed silent.'}
 const draft=UI.drafts[T.id]||'';
 return`<article class="trade ${juryMode?'jury':''}"><div class="th"><span class="st st-${T.status}">${label}${T.pending?' · unconfirmed':''}</span><span>${party?'with '+esc(nameOf(other)):esc(nameOf(T.provider))+' and '+esc(nameOf(T.receiver))} · ${esc(when(T.updated))}</span></div>
 ${leg(T.provider,T.receiver,L?L.title:'?',T.hours)}${W?leg(T.receiver,T.provider,W.title,T.swapHours):''}
 ${netTxt?`<div class="net">${esc(netTxt)}</div>`:''}${protectStrip(T)}
 ${T.msg?`<p style="margin:10px 0 0">“${esc(T.msg)}” <span class="note">· ${esc(nameOf(T.proposer))}</span></p>`:''}
 ${dsp}
 ${T.notes.length||kd?`<ul class="notes">${T.notes.map(x=>`<li><b>${esc(nameOf(x.from))}</b>: ${esc(x.text)}</li>`).join('')}${kd}</ul>`:''}
 ${party&&!juryMode&&['proposed','accepted','disputed'].includes(T.status)?`<form class="inline" data-submit="note" data-id="${id}"><input id="note-${id.slice(0,16)}" name="text" maxlength="280" value="${esc(draft)}" placeholder="Add a note (public on the ledger)" aria-label="Add a note"><button class="btn ghost sm">Add</button></form>`:''}
 <div class="acts" style="margin-top:10px">${acts}${party&&!juryMode?`<button class="btn ghost sm" data-act="msg" data-a="${esc(other)}" data-ref="${id}">Message</button>`:''}</div></article>`}

// ================= 3D network =================
const NET={el:null,api:null};
function netData(){
 const V=N.view;
 const ns=Object.values(V.members).map(m=>({id:m.addr,label:m.name,group:m.country||'',size:m.done+1,verified:m.vouches>=2,me:isMe(m.addr),tip:`${m.name} · ${regionName(m.country)||'Somewhere'} · ${m.done} trades · ${sfmt(m.bal)} h`}));
 Object.values(V.causes).forEach(c=>ns.push({id:c.id,label:c.title,group:c.country||'',size:2+Object.keys(c.donors).length,verified:c.verified,me:false,cause:true,tip:`${c.title} · cause · ${fmt(c.raised)} h raised`}));
 const es=Object.values(V.trades).filter(T=>['completed','accepted','disputed'].includes(T.status)).map(T=>{const L=V.listings[T.listing],W=T.swap&&V.listings[T.swap];
  return{id:T.id,a:T.provider,b:T.receiver,from:T.provider,to:T.receiver,pillar:L.pillar,swap:!!W,swapPillar:W&&W.pillar,status:T.status==='completed'?'done':T.status==='disputed'?'disputed':'active',w:Math.min(5,(T.hours+T.swapHours)/1.2)}});
 Object.values(V.groups).forEach(G=>{if(G.status!=='active'&&G.status!=='completed')return;G.legs.forEach((l,i)=>{if(l.state==='void')return;es.push({id:G.id+':'+i,a:l.giver,b:l.receiver,from:l.giver,to:l.receiver,pillar:l.pillar,swap:false,swapPillar:null,status:G.status==='completed'?'done':l.state==='issue'?'disputed':'active',w:Math.min(5,l.hours/1.2)})})});
 const ids=new Set(ns.map(n=>n.id));
 V.flows.forEach(f=>{if(ids.has(f.from)&&ids.has(f.to))es.push({id:f.id,a:f.from,b:f.to,from:f.from,to:f.to,pillar:'gift',swap:false,swapPillar:null,status:'done',w:Math.min(5,0.6+f.h/1.2)})});
 return[ns,es]}
function mountNet(){
 const slot=$('#netslot');if(!slot)return;
 if(!NET.el){
  NET.el=document.createElement('div');NET.el.className='fig';
  NET.el.innerHTML=`<canvas tabindex="0" role="img" aria-label="3D network of members and their trades"></canvas>
  <div class="figbar"><div class="pills" id="netp"></div><div class="pills" id="nets"></div></div>
  <div class="zoom"><button data-act="nzoom" data-f="1.2" aria-label="Zoom in">+</button><button data-act="nzoom" data-f="0.83" aria-label="Zoom out">−</button><button data-act="nreset" aria-label="Reset view">⟲</button></div>`;
  NET.api=window.BBNet?BBNet.create(NET.el.querySelector('canvas'),{onPick:id=>{UI.netSel=id;const s=$('#netside');if(s)s.innerHTML=netSide()}}):null;
 }
 slot.appendChild(NET.el);
 const pb=(k,v,l)=>`<button data-act="netfilter" data-k="${k}" data-v="${v}" aria-pressed="${UI[k]===v}">${l}</button>`;
 NET.el.querySelector('#netp').innerHTML=pb('netPillar','all','All')+pb('netPillar','goods','Goods')+pb('netPillar','service','Services')+pb('netPillar','knowledge','Knowledge')+pb('netPillar','gift','Gifts');
 NET.el.querySelector('#nets').innerHTML=pb('netStatus','all','Any')+pb('netStatus','done','Completed')+pb('netStatus','active','Open')+pb('netStatus','disputed','Disputed');
 if(!NET.api){NET.el.querySelector('canvas').replaceWith(Object.assign(document.createElement('p'),{className:'empty',textContent:'The 3D view could not load.'}));return}
 const [ns,es]=netData();NET.api.setData(ns,es);
 NET.api.setFilter(e=>(UI.netPillar==='all'||e.pillar===UI.netPillar||e.swapPillar===UI.netPillar)&&(UI.netStatus==='all'||e.status===UI.netStatus));
 NET.api.select(UI.netSel);
}
function netSide(){
 const V=N.view,id=UI.netSel,m=id&&V.members[id],cz=id&&V.causes[id];
 if(cz)return`<h2>${esc(cz.title)}</h2><p class="note">Cause · steward ${esc(nameOf(cz.steward))}${cz.country?' · '+esc(regionName(cz.country)):''}</p><p><span class="badge">${esc(fmt(cz.raised))} h raised</span> <span class="badge">${esc(fmt(cz.granted))} h granted</span> ${cz.verified?'<span class="badge v">Verified</span>':''}</p><h3 style="margin-top:12px">Gifts and grants</h3>${flowList(V.flows.filter(f=>f.from===id||f.to===id).slice().reverse())}<div class="acts"><button class="btn ghost sm" data-act="netclear">Back to overview</button></div>`;
 const tline=T=>{const L=V.listings[T.listing],W=T.swap&&V.listings[T.swap];return`<li><span class="hgt">${T.status==='completed'?'done':T.status==='disputed'?'dispute':'open'}</span><span><b>${esc(nameOf(T.provider))}</b> gave <b>${esc(nameOf(T.receiver))}</b> ${esc(L.title)} (${esc(fmt(T.hours))} h)${W?`; got back ${esc(W.title)} (${esc(fmt(T.swapHours))} h)`:''}${T.outcome&&T.outcome!=='full'?` · settled at ${esc(OUTCOMES[T.outcome].toLowerCase())} by ${T.resolvedBy==='jury'?'jury':'agreement'}`:''}</span></li>`};
 const live=Object.values(V.trades).filter(T=>['completed','accepted','disputed'].includes(T.status)).sort((a,b)=>b.updated-a.updated);
 if(m){const ts=live.filter(T=>T.provider===id||T.receiver===id);
  return`<h2>${esc(m.name)}</h2><p class="note">${esc([m.where,regionName(m.country)].filter(Boolean).join(', '))}${m.langs?' · speaks '+esc(m.langs):''}</p><p>${badges(m)} <span class="badge">${m.done} trade${m.done===1?'':'s'}</span> <span class="badge">${esc(sfmt(m.bal))} h</span></p>${leadBadge(id)||medalsRow(id)?`<p class="mline">${leadBadge(id)}${medalsRow(id,8,22)}</p>`:''}
  <h3 style="margin-top:12px">What they traded</h3>${ts.length?`<ul class="feed">${ts.map(tline).join('')}</ul>`:'<p class="note">No trades yet.</p>'}
  ${V.flows.some(f=>f.from===id||f.to===id)?`<h3 style="margin-top:12px">Gifts and grants</h3>${flowList(V.flows.filter(f=>f.from===id||f.to===id).slice().reverse())}`:''}<h3 style="margin-top:12px">Account log</h3>${feedList(feed(12,id))}
  <div class="acts"><button class="btn ghost sm" data-act="person" data-a="${esc(id)}">Full profile</button><button class="btn ghost sm" data-act="netclear">Back to overview</button></div>`}
 const by={goods:0,service:0,knowledge:0,gift:0};let tot=0;V.flows.forEach(f=>{by.gift+=f.h;tot+=f.h});
 Object.values(V.trades).filter(T=>T.status==='completed').forEach(T=>{const L=V.listings[T.listing],W=T.swap&&V.listings[T.swap],f=T.outcome==='half'?.5:1;by[L.pillar]+=T.hours*f;tot+=T.hours*f;if(W){by[W.pillar]+=T.swapHours*f;tot+=T.swapHours*f}});
 const top=Object.values(V.members).sort((a,b)=>b.done-a.done||b.gave-a.gave).slice(0,5).filter(x=>x.done);
 return`<h2>Who's trading what</h2>
 ${tot?Object.keys(by).map(k=>`<div style="margin:8px 0"><div class="th"><span>${k==='gift'?'Gifts and grants':PILLARS[k]}</span><span>${esc(fmt(by[k]))} h · ${Math.round(by[k]/tot*100)}%</span></div><div class="meter" style="margin:4px 0"><i style="left:0;width:${by[k]/tot*100}%;background:var(--p-${k})"></i></div></div>`).join(''):'<p class="note">No completed trades yet.</p>'}
 ${top.length?`<h3 style="margin-top:14px">Most active</h3><ul class="feed">${top.map(x=>`<li><span class="hgt">${x.done}</span><span><button class="lnk" data-act="netpick" data-a="${esc(x.addr)}">${esc(x.name)}</button> · ${esc(regionName(x.country))}</span></li>`).join('')}</ul>`:''}
 <h3 style="margin-top:14px">Latest trades</h3>${live.length?`<ul class="feed">${live.slice(0,8).map(tline).join('')}</ul>`:'<p class="note">None yet.</p>'}
 <h3 style="margin-top:14px">Live account log</h3>${feedList(feed(14))}`}

// ================= guide =================
function GUIDE_HTML(){const B=BRANDS[brandId()];return`<article class="guide">
 <div class="toc">${[['how','How it works'],['trust','Trust and credit'],['disputes','Disputes'],['life','Life areas'],['reviews','Reviews and reputation'],['app','Phone app'],['skills','Skill exchange'],['groups','Group trades'],['events','Events'],['leaders','Leaderboard and badges'],['msg','Messages and alerts'],['give','Giving'],['sales','Yard sales'],['auctions','Auctions'],['photos','Photos and graphics'],['mentor','Mentorship'],['forum','Forum'],['invite','Invites'],['analytics','Analytics'],['value','Value and safety'],['rules','Community guidelines'],['safety','Safety'],['privacy','What is public'],['run','Running a commons']].map(([i,l])=>`<button class="btn ghost sm" data-act="goto" data-to="g-${i}">${l}</button>`).join('')}</div>
 <h2 id="g-how">How ${esc(B.name)} works</h2>
 <p>You post what you can offer and what you are looking for: goods, services or knowledge. Each listing carries a value in hours. When two people agree, the one who receives pays in time credits, or you swap one listing for another and only the difference moves. Nobody ever pays or receives money.</p>
 ${pillarsCard()}
 <h2 id="g-trust">Trust and credit</h2>
 <ul><li>Everyone starts at 0 hours. Your balance can go below zero up to your credit limit.</li><li>Your limit is 3 hours, plus 2 for each member who vouches for you and 1 for each completed trade, up to 20.</li><li>Vouching means you believe someone is a real person who trades in good faith. Each member has 10 vouches. Founding members (the first ten) and anyone with a completed trade can vouch.</li><li>Kudos after a trade build a public record of courtesy: punctual, kind, patient, skilled, generous, clear.</li></ul>
 <h2 id="g-disputes">When a trade goes wrong</h2>
 <ol><li><b>Talk first.</b> Add notes to the trade. Most problems are timing.</li>
 <li><b>If one side goes silent.</b> Once you confirm, the other side has ${esc(N.net.silenceText)} to confirm or open a dispute. After that you can finalize the trade on your own.</li>
 <li><b>Open a dispute.</b> Either side can, while a trade is in progress. The trade freezes and each side writes a statement.</li>
 <li><b>Settle by agreement.</b> Either side can offer full value, half value or void. If the other accepts, it is done.</li>
 <li><b>Community jury.</b> Up to three members outside the trade, each with a completed trade or a vouch before the dispute opened, read both statements and vote. The majority wins; with no majority, half value applies. Votes are public and signed.</li></ol>
 <h2 id="g-life">Life areas</h2>
 <ul><li>Products, services and learning sit beside housing and stays, land and real estate, rides and transport, shipping and delivery, care, food and tools. Every area runs on the same hours, swaps, reviews and disputes.</li><li>Listings carry the details that matter in their area: dates and guests for a stay, size and term for land or a desk, route, date and seats for a ride, route, deadline and weight for a parcel.</li><li>Rates can be per night, week, month, seat or kilogram. Each trade covers one booking and settles when both sides confirm.</li><li>Big things work best as swaps, so only the difference in hours moves. One trade is capped at 40 hours.</li><li>The ledger records agreements, not deeds. Ownership, leases, tenancy and vehicle titles follow local law and need their own paperwork.</li></ul>
 <h2 id="g-reviews">Reviews and reputation</h2>
 <ul><li>Only the two people in a completed trade can review it, once each, within ${REVIEW_DAYS} days. A review has 1 to 5 stars, optional tags and text. It is signed and cannot be edited or deleted.</li><li>The person reviewed can reply once, in public.</li><li>When 3 members report a review its text is hidden but its stars still count, so a group cannot erase an honest low rating. A review that gets hidden costs its author 4 reputation points.</li><li>Reputation is a score out of 100 that every browser works out from the ledger. Ratings give up to 40 points (the average starts at 3.5 and moves toward a member's real average as reviews arrive). Experience gives up to 20, vouches up to 15, and reliability up to 15 (staying silent, losing a dispute or backing out after accepting lowers it). Community gives up to 10 for jury votes, donations, teaching, and hosting or attending events. A listing hidden after reports costs 8 points.</li><li>Levels: New member until a first trade, then Building, Reliable from 55, Trusted from 70 and Outstanding from 85. Reputation does not change your credit limit.</li></ul>
 <h2 id="g-app">Phone app</h2>
 <ul><li>On a phone the page becomes an app: a bottom bar with Market, Trades, Post, Messages and More, and forms that slide up from the bottom of the screen.</li><li>Open the link in the Claude app or your phone's browser. To keep an icon on your home screen, use the browser's share menu and choose Add to Home Screen.</li><li>Under Appearance, choose Automatic, Phone app or Full site. On a computer, Phone app shows the app in a phone-width column.</li></ul>
 <h2 id="g-skills">Skill exchange</h2>
 <ul><li>Add the skills you can teach and the ones you want to learn to your profile. Your knowledge listings count too.</li><li>Skills shows two-way swaps, where you each want what the other teaches, and swap circles of three, where each person teaches the next. It also lists people who can teach you, and people who want to learn from you. Matches that share a language or a country, or have a strong reputation, come first.</li><li>Proposing a swap starts a group trade of an hour for an hour, so no hours change hands.</li></ul>
 <h2 id="g-groups">Group trades</h2>
 <ul><li>A group trade has 2 to ${GLEGS} parts among up to ${GMAX} members. Each part says who gives what to whom, and how many hours it is worth.</li><li>Everyone joins with their own key. When the last person joins, the ledger checks that nobody would pass their credit limit, and the trade starts.</li><li>Each receiver confirms their part or reports a problem. A giver can withdraw a part. When every part is confirmed or withdrawn, hours move for everyone at once.</li><li>After ${esc(N.net.silenceText)}, anyone in it can close the trade. Parts nobody confirmed count as delivered, and parts with a reported problem settle at half value. A completed group trade counts as a completed trade for everyone in it.</li></ul>
 <h2 id="g-events">Events</h2>
 <ul><li>Any member can host a repair café, skill-share, swap meet, workshop, class, potluck, clean-up or meetup, in person or online, lasting up to 3 days.</li><li>Members save a place. When an event is full, new replies join a waitlist and move up automatically when someone cancels.</li><li>A place can be free or cost up to 8 hours, paid to the host or to a cause when you check in. Check-in opens an hour before the start and closes a day after the end.</li><li>Hosting an event people attend, and attending one, both add to your community score.</li></ul>
 <h2 id="g-leaders">Leaderboard and badges</h2>
 <ul><li>The leaderboard has seven boards: most trades, hours given, top teachers, most generous, volunteer hours, community and reputation. You can look at the last 7 days, this month or all time, for everyone, one country or one life area.</li><li>Fair play: only ${FAIR_T} trades and ${FAIR_H} hours with the same partner count on a board in each period, so two accounts trading back and forth cannot climb. Members appear once they have completed trades with ${BOARD_MIN} different people.</li><li>Seasons follow calendar months in UTC. Number 1 on a board when the month ends earns the Monthly champion badge, and the top 3 earn a Podium badge.</li><li>Badges have bronze, silver and gold levels for trading, giving time, teaching, partners, countries, life areas, swaps, group trades, five-star reviews, reliability, generosity, jury votes, hosting, attending events and vouches. The first ${FOUNDERS} members get a Founding member badge.</li><li>Every browser works out ranks and badges from the ledger. Nobody can buy, give or remove them, and a badge is never taken away.</li><li>If you would rather not appear on leaderboards, untick “Show me on leaderboards” in Edit profile. Your trades stay on the ledger and you keep your badges.</li></ul>
 <h2 id="g-msg">Messages and alerts</h2>
 <ul><li>Message any member from a listing, a trade, a yard sale, a cause or their profile. Each message is encrypted in your browser with a key only you and the other person can work out, then signed. Messages stay off the ledger, so they never become public.</li><li>The bell counts what needs you: proposals, bids, being outbid, gifts, grants, disputes, jury calls and new messages.</li><li>For system notifications, install ${esc(B.name)} as a desktop app from the Claude desktop app and turn notifications on from the bell. Browsers that allow it can also notify you while the page is in the background.</li></ul>
 <h2 id="g-give">Giving and causes</h2>
 <ul><li>Donate hours from a positive balance to a member or a cause. You cannot donate hours you have not earned, so nobody can give away debt.</li><li>Anyone with a trade or a vouch can start a cause. It becomes verified when ${ENDORSE_N} members endorse it, and only then can its steward make grants, never to themselves.</li><li>Give things away by posting an offer at 0 hours, or raise time for a cause: the hours a charity listing earns go straight to the cause.</li><li>Every gift and grant is on the ledger. Causes count in the zero sum just like members.</li></ul>
 <h2 id="g-sales">Yard sales</h2>
 <ul><li>Host a pop-up sale with a place, a start, an end and a set of items. Open sales let neighbours add their own items.</li><li>Items can be claimed only while the sale is open, with time credits or a swap. They leave the market when it ends.</li><li>A sale can send all its proceeds to a cause.</li></ul>
 <h2 id="g-auctions">Barter auctions</h2>
 <ul><li>Set an opening bid in hours and a closing time. Bidders offer time credits, or one of their own listings as a swap, with or without extra hours.</li><li>A time-only bid must beat the top bid by at least a quarter hour. A bid in the last ${esc(N.net.extText)} pushes the close back, so nobody wins by sniping.</li><li>The seller picks the winner, because a good swap can be worth more than the highest number. Accepting a bid starts a trade you both confirm, and disputes work as usual.</li><li>Bids are signed and cannot be withdrawn. Charity auctions take time credits only.</li></ul>
 <h2 id="g-photos">Photos and listing graphics</h2>
 <ul><li>Add up to ${MAXIMG} photos to a listing. They are resized in your browser before they are saved, and the ledger keeps a pointer to each one.</li><li>A listing without a photo gets an illustration drawn from its kind and title.</li><li>Every ticket shows how its value compares with similar offers, the owner's trust record, how many people are interested or bidding, and how it is delivered. Open a ticket for the full charts.</li></ul>
 <h2 id="g-mentor">Mentorship</h2>
 <ul><li>Members with at least ${MENTOR_MIN} completed trades and an average rating of 4 stars or more can mentor newcomers in the life areas they choose, up to 5 at a time.</li><li>Members with fewer than ${MENTEE_MAX} completed trades see their best mentor matches, weighed by life area, skills they want to learn, place, language and reputation, and can ask one mentor at a time.</li><li>Sessions are logged on the ledger. While a mentorship is active the newcomer’s credit limit is 2 hours higher. After ${GRAD_CHECKS} sessions and ${GRAD_T} completed trades the mentor can graduate them, which counts toward the Mentor badge. <a class="lnk" href="#mentors">Open Mentorship</a></li></ul>
 <h2 id="g-forum">Forum</h2>
 <ul><li>Eight boards: Introductions, Trading tips, Pricing and value, Looking for, Local groups, Safety and disputes, Mentoring corner, and Ideas for the commons. You can attach one of your listings to a thread.</li><li>Mark posts helpful, and pick the reply that answered your question. Picked answers count toward the Helper badge and your community score.</li><li>Posts are signed, public to members and permanent. Members with a trade or a vouch can report a post; three reports hide it. <a class="lnk" href="#forum">Open the forum</a></li></ul>
 <h2 id="g-invite">Invites</h2>
 <ul><li>Every member has a personal invite link. People who join with it start with 1 extra hour of credit.</li><li>When someone you invited completes a first trade with someone other than you, your credit limit rises by 1 hour, up to 3, and it counts toward the Ambassador badge.</li><li>Invite real people only. Rewards are credit, never money. <a class="lnk" href="#invite">Get your invite link</a></li></ul>
 <h2 id="g-analytics">Market analytics</h2>
 <ul><li>Hours traded over time, completed trades, active traders, new listings and how quickly trades finish, each compared with the previous period. Filter every chart by period, life area and country.</li><li>Find demand nobody is meeting: life areas where requests outnumber offers, and requests still waiting for a first offer.</li><li>See what trades were worth in hours in each life area, and where trading happens.</li><li>Your trading: hours you gave and received, how fast you answer proposals, and how your listings compare with the market middle. Every chart has a table view and a CSV download. <a class="lnk" href="#analytics">Open analytics</a></li></ul>
 <h2 id="g-value">Value check, protection and policies</h2>
 <ul><li>The value check compares a listing’s hours with similar offers and trades here, with equal time, and with a rough industry reference. New listings show the typical hours as you type. <a class="lnk" href="#value">Open the value check</a></li><li>Every listing shows a safety check, and every trade shows how far it is through its four protection steps. A policy check flags anything prohibited before you post.</li><li>Policies, the compliance scan and your downloadable barter record are on the <a class="lnk" href="#safety">Trust and safety</a> page.</li></ul>
 <h2 id="g-rules">Community guidelines ${GUIDE}</h2>
 <ul><li>Barter only. No money, cryptocurrency, gift cards, vouchers or anything used as currency.</li><li>Nothing illegal where either of you lives. No weapons, drugs, medicines, alcohol, tobacco, live animals, adult content, stolen goods or counterfeits.</li><li>Describe what you offer honestly, and value it in the time it really takes.</li><li>One identity per person. Do not vouch for accounts you do not know.</li><li>Be courteous. Harassment or discrimination gets listings reported and hidden.</li><li>Shipping across borders: check customs rules for seeds, food and plants before you post.</li></ul>
 <p>Three reports from members with trade history hide a listing for everyone. Hidden listings can still be viewed on request.</p>
 <h2 id="g-safety">Safety</h2>
 <ul><li>Meet in public places for in-person trades, and tell someone where you are going.</li><li>Prefer online sessions until you have traded with someone before.</li><li>Never share passwords, bank details or identity documents. Nobody on ${esc(B.name)} should ask for them.</li></ul>
 <h2 id="g-privacy">What is public</h2>
 <p>Everything you sign is on the ledger and readable by every member: your name, profile, listings, trades, notes, statements, votes and reviews. Keep personal details such as addresses and phone numbers out of notes. Your private key stays in your browser unless you choose an encrypted backup to your own account.</p><p>Private messages are the exception: they are encrypted end to end and kept off the ledger. Members can see that two addresses exchanged a message and when, but not what it says. Photos you add to listings can be seen by everyone who can open the page.</p>
 <h2 id="g-run">Running a commons</h2>
 <ol><li>Share the page and give members permission to interact, so they can sign and seal transactions.</li><li>Pick the house brand in Appearance. Members can still choose their own look.</li><li>Ask your first ten members to vouch for each other, so trust can grow from there.</li><li>Keep the sandbox for training: it is separate from the live ledger.</li><li>Members need contributor access to upload photos. Each member can install the page as a desktop app for system notifications.</li></ol></article>`}

// ================= dialogs =================
const dlg=$('#dlg');
function openDlg(html,onSubmit,onInput,okLabel,noCancel){
 dlg.live=null;dlg.innerHTML=`<form method="dialog" novalidate>${html}<p class="err" id="derr"></p><div class="dlg-acts">${noCancel?'':'<button type="button" class="btn ghost" data-act="close">Cancel</button>'}<button class="btn" id="dok">${esc(okLabel||'Save')}</button></div></form>`;
 const f=dlg.querySelector('form');
 f.onsubmit=async e=>{e.preventDefault();const ok=$('#dok');ok.disabled=true;$('#derr').textContent='';try{const r=await onSubmit(new FormData(f),f);if(r!==false)dlg.close()}catch(err){$('#derr').textContent=err.message}finally{ok.disabled=false}};
 if(onInput){f.oninput=()=>onInput(f);onInput(f)}
 if(!dlg.open)dlg.showModal();const first=f.querySelector('input:not([type=radio]):not([type=checkbox]),select,textarea');first&&first.focus()}
const fv=(fd,k)=>String(fd.get(k)||'').trim();
const radio=(n,v,l,c)=>`<label><input type="radio" name="${n}" value="${v}" ${c?'checked':''}> ${l}</label>`;
function joinDlg(){if(needAcct()){signInDlg(()=>{if(!meM())joinDlg()});return}openDlg(`<h2>Join the commons</h2><p class="note">This makes a key pair in your browser and records your membership on the ledger. Everything you sign is public to members.</p>${refJoinBox()}
 <label class="f">Name<input name="name" maxlength="40" required autocomplete="nickname"></label>
 <div class="row2"><label class="f">Country<select name="country">${countryOpts('','Choose…')}</select></label><label class="f">Town or area<input name="where" maxlength="60" placeholder="Optional"></label></div>
 <div class="row2"><label class="f">Languages<input name="langs" maxlength="80" placeholder="English, Swahili"></label><label class="f">Skills<input name="skills" placeholder="cooking, guitar, plumbing"></label></div>
 <label class="f">Want to learn<input name="learn" placeholder="Spanish, bread baking, bike repair"></label>
 <label class="f">About you<textarea name="bio" maxlength="280"></textarea></label>
 <div class="card" style="padding:12px 14px;font-size:14px"><b>Community guidelines ${GUIDE}</b><ul style="margin:6px 0 0;padding-left:18px"><li>Barter only: no money, crypto, gift cards or vouchers.</li><li>Nothing illegal, unsafe or prohibited.</li><li>One identity per person; vouch only for people you know.</li><li>Be honest and courteous; disputes go to settlement or a member jury.</li></ul></div>
 <label class="agree"><input type="checkbox" name="agree" value="1"> I agree to the community guidelines and understand my activity is public on the ledger.</label>`,async fd=>{
  if(fv(fd,'name').length<2)throw new Error('Name must be at least 2 characters');
  if(!fd.get('agree'))throw new Error('Please agree to the community guidelines');
  const k=await ensureKey();const tx=await act('JOIN',{name:fv(fd,'name'),country:fv(fd,'country'),where:fv(fd,'where'),langs:fv(fd,'langs'),bio:fv(fd,'bio'),skills:fv(fd,'skills').split(','),learn:fv(fd,'learn').split(','),agreed:GUIDE,...refData()},k);if(!tx)return false;store.set('ref',null);
  if(k.label==='Me'||k.label==='New identity'){k.label=fv(fd,'name');store.set('keys',N.keys)}toast('Welcome, '+fv(fd,'name')+'. Your membership is being sealed into the chain.')},null,'Join')}
function listDlg(opts){opts=opts||{};const m=meM(),V=N.view,sale=opts.sale&&V.sales[opts.sale],auc=!!opts.auction,fixed=auc||sale||opts.gift;
 const causes=Object.values(V.causes).filter(c=>c.active),canPics=N.mode==='sandbox'||!!N.assets||!!N.fb,pics=[];
 const durs=N.mode==='sandbox'?[[120e3,'2 minutes'],[600e3,'10 minutes'],[3600e3,'1 hour'],[864e5,'1 day']]:[[3600e3,'1 hour'],[864e5,'1 day'],[3*864e5,'3 days'],[7*864e5,'7 days']];
 openDlg(`<h2>${auc?'Start a barter auction':sale?'Add an item to '+esc(sale.title):opts.gift?'Give something away':'New listing'}</h2>
 <label class="f">Life area<select name="sector">${Object.entries(SECTORS).map(([k,x])=>`<option value="${k}" ${(opts.sector||(fixed?'goods':'services'))===k?'selected':''}>${x.l}</option>`).join('')}</select></label>
 ${fixed?'<input type="hidden" name="kind" value="offer">':`<div class="chk" role="radiogroup" aria-label="Type">${radio('kind','offer','I can offer',!opts.need)}${radio('kind','request','I am looking for',!!opts.need)}</div>`}
 <div class="chk" role="radiogroup" aria-label="Kind">${radio('pillar','service','Service',!fixed)}${radio('pillar','goods','Goods',!!fixed)}${radio('pillar','knowledge','Knowledge')}</div>
 <div class="chk" role="radiogroup" aria-label="Delivery">${radio('reach','remote','Online',!sale)}${radio('reach','local','In person',!!sale)}${radio('reach','ships','Ships worldwide')}</div>
 <label class="f">Title<input name="title" maxlength="70" required></label>
 <label class="f">Details<textarea name="desc" maxlength="500"></textarea></label>
 <div id="specf"></div>
 ${canPics?`<div class="f"><span>Photos <small>up to ${MAXIMG}; without one the ticket gets an illustration</small></span><div class="picprev" id="picprev"></div><label class="btn ghost sm pickbtn">Add photos<input type="file" id="pics" accept="image/*" multiple hidden></label></div>`:'<p class="note">Photo upload needs contributor access in the live commons. Your ticket gets an illustration.</p>'}
 <div class="row2">${auc?`<label class="f">Opening bid in hours<input name="hours" type="number" min="0" max="40" step="0.25" value="1"></label><label class="f">Runs for<select name="dur">${durs.map(([v,l],i)=>`<option value="${v}" ${i===1?'selected':''}>${l}</option>`).join('')}</select></label>`:`<label class="f">Value in hours<input name="hours" type="number" min="0" max="40" step="0.25" value="${opts.gift?0:1}"><small>0 = a free gift or swap only</small></label><label class="f">Rate<select name="unit">${Object.entries(UNITS).map(([k,l])=>`<option value="${k}">${k==='each'?'For the whole trade':l}</option>`).join('')}</select></label>`}<label class="f">Where<input name="where" maxlength="60" value="${esc(m&&m.where||'')}"></label></div>
 ${auc?'<label class="agree"><input type="checkbox" name="swaps" value="1" checked> Accept swap bids, where people offer one of their own listings</label>':'<label class="f">Would take in exchange<input name="wants" maxlength="120" placeholder="Optional: what you would gladly swap for"></label>'}
 ${causes.length&&!opts.gift?`<label class="f">Raise time for a cause<select name="cause"><option value="">No, the hours are mine</option>${causes.map(c=>`<option value="${esc(c.id)}" ${sale&&sale.cause===c.id?'selected':''}>${esc(c.title)}</option>`).join('')}</select><small>The hours this earns go to the cause. Offers only, time credits only.</small></label>`:''}
 <div id="lcheck" aria-live="polite"></div><p class="note">Listings asking for money, crypto or gift cards break the guidelines. The full policies are on the Trust and safety page.</p>`,async fd=>{
  const d={kind:fv(fd,'kind'),pillar:fv(fd,'pillar'),reach:fv(fd,'reach'),title:fv(fd,'title'),desc:fv(fd,'desc'),hours:Number(fd.get('hours')),where:fv(fd,'where'),wants:fv(fd,'wants')};
  d.sector=fv(fd,'sector');if(fd.get('unit'))d.unit=fv(fd,'unit');const spx=readSpec(fd,d.sector);if(spx)d.spec=spx;
  if(fv(fd,'cause'))d.cause=fv(fd,'cause');if(sale)d.sale=sale.id;
  if(auc)d.auction={reserve:d.hours,ends:Date.now()+Number(fd.get('dur')),swaps:!!fd.get('swaps')&&!d.cause};
  if(d.title.length<3)throw new Error('Title must be 3–70 characters');
  const blk=complianceOf(d).find(x=>x.lv==='block');if(blk)throw new Error(blk.msg+' Edit the listing to continue.');
  if(pics.length){$('#derr').textContent='Saving photos…';d.imgs=await savePics(pics);$('#derr').textContent=''}
  const tx=await act('LIST',d);if(!tx)return false;toast(auc?'Auction started':sale?'Added to the yard sale':'Listing posted')},listInput(secInput()),auc?'Start auction':'Post listing');
 if(canPics)wirePics(pics)}
function proposeDlg(id){
 const V=N.view,L=V.listings[id];if(!L)return;if(!meM()){joinDlg();return}
 const a=N.me.addr,iRecv=L.kind==='offer',swOwner=iRecv?a:L.owner;
 const swaps=Object.values(V.listings).filter(x=>x.active&&x.kind==='offer'&&x.owner===swOwner&&x.id!==L.id);
 openDlg(`<h2>${iRecv?'Propose a trade':'Offer to help'}</h2><p><b>${esc(L.title)}</b> · ${esc(nameOf(L.owner))} · ${esc(REACH[L.reach])}</p>${safetyBox(safetyCheck(L))}
 <label class="f">Hours for this<input name="hours" type="number" min="0" max="40" step="0.25" value="${esc(L.hours)}"></label>
 <label class="f">${iRecv?'Swap one of my offers in return':'Ask for one of their offers in return'}<select name="swap"><option value="">No swap: settle in time credits</option>${swaps.map(s=>`<option value="${esc(s.id)}" data-h="${esc(s.hours)}">${esc(s.title)} · ${esc(fmt(s.hours))} h</option>`).join('')}</select>${swaps.length?'':`<small>${iRecv?'You have':'They have'} no active offers to swap.</small>`}</label>
 <label class="f" id="swh" hidden>Hours for the swap<input name="swapHours" type="number" min="0" max="40" step="0.25" value="0"></label>
 <label class="f">Message<textarea name="msg" maxlength="280" placeholder="When could it happen? Any details?"></textarea></label>
 <div class="net" id="psum"></div>`,async fd=>{
  const d={listing:id,hours:Number(fd.get('hours')),msg:fv(fd,'msg')};if(fd.get('swap')){d.swap=String(fd.get('swap'));d.swapHours=Number(fd.get('swapHours'))}
  const tx=await act('PROPOSE',d);if(!tx)return false;toast('Proposal sent to '+nameOf(L.owner))},
 f=>{const sel=f.elements.swap,sw=sel.value;$('#swh').hidden=!sw;
  if(sw&&f.dataset.last!==sw)f.elements.swapHours.value=sel.selectedOptions[0].dataset.h;f.dataset.last=sw;
  const h=Number(f.elements.hours.value)||0,sh=sw?Number(f.elements.swapHours.value)||0:0,mine=iRecv?sh-h:h-sh,mm=meM(),b=mm.bal;
  $('#psum').innerHTML=(mine===0?'Even swap. No hours change hands.':`When it is done you ${mine>0?'gain':'spend'} <b>${esc(fmt(Math.abs(mine)))} h</b>. Your balance goes from ${esc(sfmt(b))} to ${esc(sfmt(b+mine))} h.`)+(b+mine< -limitOf(mm)?` <span class="bad">That is past your −${limitOf(mm)} h limit.</span>`:'')},'Send proposal')}
function kudosDlg(id){const T=N.view.trades[id];if(!T||!N.me)return;const o=otherOf(T,N.me.addr),L=N.view.listings[T.listing];
 openDlg(`<h2>Review ${esc(nameOf(o))}</h2><p class="note">For “${esc(L?L.title:'this trade')}”. Reviews are public, signed and permanent. Only the two people in a trade can review it, within ${REVIEW_DAYS} days.</p>
 <div class="f"><span>Rating</span><div class="starpick" role="radiogroup" aria-label="Rating">${[5,4,3,2,1].map(n=>`<input type="radio" name="stars" value="${n}" id="st${n}"><label for="st${n}" title="${n} star${n>1?'s':''}">${STAR}<span class="sr">${n} star${n>1?'s':''}</span></label>`).join('')}</div></div>
 <div class="chk">${TAGS.map(t=>`<label><input type="checkbox" name="tags" value="${t}"> ${t}</label>`).join('')}</div>
 <label class="f">Your review<textarea name="note" maxlength="600" placeholder="What went well? What could be better?"></textarea></label>`,
 async fd=>{const st=Number(fd.get('stars'));if(!st)throw new Error('Pick a star rating');const tx=await act('KUDOS',{trade:id,stars:st,tags:fd.getAll('tags').map(String),note:fv(fd,'note')});if(!tx)return false;toast('Review posted')},null,'Post review')}
function profileDlg(){const m=meM();openDlg(`<h2>Edit profile</h2><div class="row2"><label class="f">Country<select name="country">${countryOpts(m.country,'Choose…')}</select></label><label class="f">Town or area<input name="where" maxlength="60" value="${esc(m.where)}"></label></div>
 <div class="row2"><label class="f">Languages<input name="langs" maxlength="80" value="${esc(m.langs)}"></label><label class="f">Skills<input name="skills" value="${esc(m.skills.join(', '))}"></label></div><label class="f">Want to learn<input name="learn" value="${esc((m.learn||[]).join(', '))}"></label><label class="f">About you<textarea name="bio" maxlength="280">${esc(m.bio)}</textarea></label><label class="chk"><input type="checkbox" name="board" ${m.noboard?'':'checked'}> Show me on leaderboards</label><p class="note"><button type="button" class="lnk" data-act="avatar">Design your avatar</button></p>`,
 async fd=>{const tx=await act('PROFILE',{country:fv(fd,'country'),where:fv(fd,'where'),langs:fv(fd,'langs'),bio:fv(fd,'bio'),skills:fv(fd,'skills').split(','),learn:fv(fd,'learn').split(','),noboard:fd.get('board')!=='on'});if(!tx)return false})}
function disputeDlg(id){const T=N.view.trades[id];if(!T)return;
 openDlg(`<h2>Report a problem</h2><p class="note">Opening a dispute freezes this trade. You both write statements and can settle by agreement. If you cannot agree, up to ${JURY} members outside the trade vote on full value, half value or void.</p>
 <label class="f">What went wrong?<select name="reason">${Object.entries(DREASONS).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
 <label class="f">Your statement<textarea name="text" maxlength="600" placeholder="What was agreed, what happened, and what would make it right?"></textarea><small>Public to members. Leave out addresses and phone numbers.</small></label>`,
 async fd=>{const tx=await act('DISPUTE',{trade:id,reason:fv(fd,'reason'),text:fv(fd,'text')});if(!tx)return false;toast('Dispute opened. The trade is frozen.')},null,'Open dispute')}
function statementDlg(id){const T=N.view.trades[id];openDlg(`<h2>Your statement</h2><label class="f">Statement<textarea name="text" maxlength="600">${esc(T.dispute.statements[N.me.addr]||'')}</textarea><small>Public to members.</small></label>`,async fd=>{const tx=await act('STATEMENT',{trade:id,text:fv(fd,'text')});if(!tx)return false;toast('Statement added')},null,'Save statement')}
function settleDlg(id){const T=N.view.trades[id];
 openDlg(`<h2>Offer a settlement</h2><p class="note">If the other side accepts, the dispute closes with this outcome.</p>
 <div class="chk" style="flex-direction:column;align-items:stretch">${Object.entries(OUTCOMES).map(([k,v],i)=>`<label><input type="radio" name="outcome" value="${k}" ${i===1?'checked':''}> <span><b>${v}.</b> ${esc(outcomeText(T,k))}</span></label>`).join('')}</div>
 <label class="f">Note<input name="note" maxlength="200"></label>`,async fd=>{const tx=await act('SETTLE',{trade:id,outcome:fv(fd,'outcome'),note:fv(fd,'note')});if(!tx)return false;toast('Settlement offered')},null,'Send offer')}
function voteDlg(id,o){const T=N.view.trades[id];
 openDlg(`<h2>Your jury vote</h2><p><b>${esc(OUTCOMES[o])}.</b> ${esc(outcomeText(T,o))}</p><label class="f">Reason (public)<input name="note" maxlength="200"></label><p class="note">Your vote is signed and public. You cannot change it.</p>`,async fd=>{const tx=await act('VOTE',{trade:id,outcome:o,note:fv(fd,'note')});if(!tx)return false;toast('Vote cast')},null,'Cast vote')}
function reportDlg(id){const L=N.view.listings[id];openDlg(`<h2>Report a listing</h2><p><b>${esc(L.title)}</b> · ${esc(nameOf(L.owner))}</p><div class="chk" style="flex-direction:column;align-items:stretch">${Object.entries(RREASONS).map(([k,v],i)=>radio('reason',k,esc(v),i===0)).join('')}</div><p class="note">Three reports from members with trade history hide a listing for everyone.</p>`,
 async fd=>{const tx=await act('REPORT',{listing:id,reason:fv(fd,'reason')});if(!tx)return false;toast('Report recorded')},null,'Report')}
function vouchDlg(addr){const m=N.view.members[addr];openDlg(`<h2>Vouch for ${esc(m.name)}?</h2><p>Vouching says you believe ${esc(m.name)} is a real person who trades in good faith. It raises their credit limit by 2 hours and shows on both your records.</p><p class="note">You have ${10-meM().vouchGiven} vouches left. Vouches cannot be taken back.</p>`,async()=>{const tx=await act('VOUCH',{to:addr});if(!tx)return false;toast('You vouched for '+m.name)},null,'Vouch')}
function importKeyDlg(){openDlg(`<h2>Import a key</h2><p class="note">Paste a key backup copied from this app.</p><label class="f">Key backup<textarea name="k"></textarea></label>`,async fd=>{
 let k;try{k=JSON.parse(fv(fd,'k'))}catch(e){throw new Error('That is not a key backup')}
 await addKey(k);setMe(k.addr);toast('Key imported')},null,'Import')}
async function addKey(k){
 if(!k||!k.priv||!k.pub||typeof k.priv.d!=='string'||await addrOf(k.pub)!==k.addr)throw new Error('Key does not match its address');
 const probe='probe';if(!await verifySig(k.pub,probe,await signWith(k.priv,probe)))throw new Error('Key pair does not verify');
 if(!N.keys.some(x=>x.addr===k.addr)){N.keys.push({label:String(k.label||'Imported').slice(0,40),priv:{kty:'EC',crv:'P-256',x:k.priv.x,y:k.priv.y,d:k.priv.d},pub:{x:k.pub.x,y:k.pub.y},addr:k.addr});store.set('keys',N.keys)}}
function pasteLedgerDlg(){openDlg(`<h2>Import blocks</h2><p class="note">Paste ledger JSON from another node. Every block is checked before it counts.</p><label class="f">Ledger JSON<textarea name="j"></textarea></label>`,async fd=>{
 let arr;try{arr=JSON.parse(fv(fd,'j'))}catch(e){throw new Error('Not valid JSON')}if(!Array.isArray(arr))throw new Error('Expected a list of blocks');
 const before=N.best.length;ingestBlocks(arr);await resolve();for(const b of N.best)if(arr.some(x=>x&&x.hash===b.hash))N.storeImpl.putBlock(b).catch(()=>{});render();toast(`Chain height ${before} → ${N.best.length}`)},null,'Import')}
function personDlg(addr){const m=N.view.members[addr];if(!m)return;const L=Object.values(N.view.listings).filter(l=>l.owner===addr&&l.active&&!l.hidden);
 const K=Object.values(N.view.trades).filter(t=>t.status==='completed'&&(t.provider===addr||t.receiver===addr)).flatMap(t=>Object.entries(t.kudos).filter(([f])=>f!==addr).map(([f,k])=>({f,k})));
 openDlg(`<div class="phead">${avatarOf(addr,64)}<h2>${esc(m.name)}</h2></div><p>${esc(m.bio)}</p><p class="note">${esc([m.where,regionName(m.country)].filter(Boolean).join(', '))}${m.langs?' · speaks '+esc(m.langs):''} · member since ${esc(new Date(m.joined).toLocaleDateString())}</p>
 <p>${badges(m)} <span class="badge">${m.done} trade${m.done===1?'':'s'}</span> <span class="badge">${esc(fmt(m.knowledge))} h taught</span> <span class="badge">${m.disputes} disputes</span> <span class="badge">${m.jury} jury votes</span></p>
 <h3>Active listings</h3>${L.length?'<ul>'+L.map(l=>`<li>${l.kind==='offer'?'Offers':'Needs'}: ${esc(l.title)} · ${esc(fmt(l.hours))} h</li>`).join('')+'</ul>':'<p class="note">None.</p>'}
 ${repSection(addr,false,'inset')}${badgesSection(addr,false,'inset')}${reviewsSection(addr,false,'inset')}
 <h3>Account log</h3>${feedList(feed(15,addr))}
 ${meM()&&!isMe(addr)?`<p><button type="button" class="btn ghost sm" data-act="msg" data-a="${esc(addr)}">Message ${esc(m.name)}</button></p>`:''}
 ${canVouch(m)?`<p><button type="button" class="btn sea sm" data-act="vouch" data-a="${esc(addr)}">Vouch for ${esc(m.name)}</button></p>`:''}
 <p class="addr">${esc(addr)}</p>`,async()=>{},null,'Close',true)}
function appearanceDlg(){
 const cur=brandId();
 const html=()=>`<h2>Appearance</h2><h3>Brand</h3><div class="brands">${Object.entries(BRANDS).map(([id,B])=>`<button type="button" class="bcard" data-act="brand" data-b="${id}" aria-pressed="${brandId()===id}"><span class="sw">${B.sw.map(c=>`<i style="background:${c}"></i>`).join('')}</span><b>${esc(B.name)}</b><small>${esc(B.blurb)}</small></button>`).join('')}</div>
 ${UI.brand?`<p class="note">You picked your own brand. <button type="button" class="lnk" data-act="brand" data-b="">Use the commons default${N.houseBrand?' ('+esc(BRANDS[N.houseBrand].name)+')':''}</button></p>`:''}
 <h3>Colour mode</h3><div class="pills">${[['system','Match my device'],['light','Light'],['dark','Dark']].map(([v,l])=>`<button type="button" data-act="cmode" data-v="${v}" aria-pressed="${UI.cmode===v}">${l}</button>`).join('')}</div>
 <h3>Contrast</h3><div class="pills">${[['standard','Standard'],['high','High contrast']].map(([v,l])=>`<button type="button" data-act="contrast" data-v="${v}" aria-pressed="${UI.contrast===v}">${l}</button>`).join('')}</div>
 <h3>Layout</h3><div class="pills">${[['auto','Automatic'],['app','Phone app'],['site','Full site']].map(([v,l])=>`<button type="button" data-act="layout" data-v="${v}" aria-pressed="${UI.layout===v}">${l}</button>`).join('')}</div><p class="note">Automatic uses the phone app on small screens. On a computer, Phone app shows it in a phone-width column.</p>
 ${N.mode==='live'&&N.db&&N.isOwner?`<h3>Commons default</h3><p class="note">As the owner you can set the brand everyone sees unless they pick their own.</p><button type="button" class="btn sea sm" data-act="housebrand">Make ${esc(BRANDS[brandId()].name)} the default</button>`:''}`;
 openDlg(html(),async()=>{},null,'Done',true);dlg.refresh=()=>{const f=dlg.querySelector('form');if(f&&dlg.open){const err=f.querySelector('#derr');f.querySelectorAll(':scope > :not(.dlg-acts):not(#derr)').forEach(x=>x.remove());err.insertAdjacentHTML('beforebegin',html())}}}
async function deriveKey(pass,salt){const base=await crypto.subtle.importKey('raw',te.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function backupDoc(){const uid=await N.user.id();return N.db.collection('data/users/'+uid).doc('keys')}
async function backupGet(){if(N.fb){if(!signedIn())throw new Error('Sign in first');try{return await fbGet('users/'+N.fbUser.uid+'/keys')}catch(e){throw new Error(permErr(e)?'Your account could not open its backup. Sign out, sign in again and retry.':'Could not reach your account. Check your connection.')}}
 const s=await(await backupDoc()).get();return s.exists?s.data():null}
async function backupPut(d){if(N.fb){if(!signedIn())throw new Error('Sign in first');try{return await fbPut('users/'+N.fbUser.uid+'/keys',d)}catch(e){throw new Error(permErr(e)?'Your account refused the backup. Sign out, sign in again and retry.':'Could not reach your account. Check your connection.')}}
 return(await backupDoc()).set(d)}
function cloudSaveDlg(){openDlg(`<h2>Save encrypted backup</h2><p class="note">Your ${N.keys.length} key${N.keys.length===1?'':'s'} will be encrypted here with your passphrase, then saved in your private space. If you forget the passphrase, the backup cannot be opened.</p>
 <label class="f">Passphrase<input name="p1" type="password" minlength="10" autocomplete="new-password"></label><label class="f">Repeat passphrase<input name="p2" type="password" autocomplete="new-password"></label>`,async fd=>{
 const p=String(fd.get('p1')||'');if(p.length<10)throw new Error('Use at least 10 characters');if(p!==String(fd.get('p2')||''))throw new Error('The passphrases do not match');if(!N.keys.length)throw new Error('No keys to back up');
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await deriveKey(p,salt);
 const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,te.encode(JSON.stringify(N.keys)));
 await backupPut({v:1,salt:b64(salt),iv:b64(iv),ct:b64(ct),count:N.keys.length,at:Date.now()});toast('Encrypted backup saved')},null,'Encrypt and save')}
function cloudLoadDlg(then,intro){openDlg(`<h2>${intro?'Welcome back':'Restore from my account'}</h2>${intro?`<p>${esc(intro)}</p>`:''}<label class="f">Passphrase<input name="p" type="password" autocomplete="current-password"></label>`,async fd=>{
 const d=await backupGet();if(!d||!d.ct)throw new Error('No backup saved yet');
 let keys;try{const k=await deriveKey(String(fd.get('p')||''),unb64(d.salt));keys=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(d.iv)},k,unb64(d.ct))))}catch(e){throw new Error('Wrong passphrase')}
 let n=0;for(const k of keys){try{await addKey(k);n++}catch(e){}}pickMe();render();toast(`Restored ${n} key${n===1?'':'s'}`);if(typeof then==='function')setTimeout(then)},null,'Restore')}

// ----- sign-in, email confirmation, account menu -----
const GICON='<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
const EMAIL_RE=/^[^@\s]+@[^@\s]+\.[^@\s]+$/;
function authMsg(e){const c=String(e&&e.code||'').replace(/^auth\//,''),bad='That email and password do not match an account.',pop='The Google window closed before sign-in finished.',key='Sign-in is not set up correctly on this site: the API key is not valid.';
 const M={'invalid-credential':bad,'invalid-login-credentials':bad,'wrong-password':bad,'user-not-found':bad,
  'email-already-in-use':'There is already an account with this email. Choose "I have an account" to sign in.','weak-password':'Choose a longer password, at least 8 characters.','invalid-email':'Enter a valid email address.','missing-password':'Enter your password.',
  'popup-closed-by-user':pop,'cancelled-popup-request':pop,'popup-blocked':'Your browser blocked the Google window. Allow pop-ups for this site, then try again.',
  'too-many-requests':'Too many attempts. Wait a few minutes, then try again.','network-request-failed':'Could not reach the sign-in service. Check your connection.',
  'unauthorized-domain':'Sign-in is not allowed on this web address yet. The site owner can add it in Firebase under Authentication, Settings, Authorized domains.','operation-not-allowed':'This way of signing in is switched off for this site.',
  'account-exists-with-different-credential':'This email already has an account that signs in another way. Use that way instead.','user-disabled':'This account has been switched off.',
  'invalid-api-key':key,'api-key-not-valid.-please-pass-a-valid-api-key.':key,'requires-recent-login':'Please sign out and sign in again first.'};
 return M[c]||('Sign-in did not work'+(c?' ('+c+')':'')+'. Please try again.')}
function acctNote(msg){const de=dlg.open&&document.getElementById('derr');if(de)de.textContent=msg;else toast(msg,'err')}
function acctBlock(){const de=dlg.open&&document.getElementById('derr'),u=N.fbUser;
 const msg=!FB_AUTH?'Accounts are not switched on for this site yet, so the live commons is read-only.':u?'Confirm your email address to take part.':'Sign in to take part in the live commons.';
 if(de){de.innerHTML=esc(msg)+(FB_AUTH?` <button type="button" class="lnk" data-act="acct">${u?'Confirm email':'Sign in'}</button>`:'');return}
 if(FB_AUTH)ACT.acct();else toast(msg,'err')}
function acctLive(){if(N.mode==='live'&&N.storeImpl&&signedIn()){resubmitMine();scheduleMine()}}
function acctStart(){if(!FB_AUTH){N.acctReady=true;render();return}
 fbLoad().then(({U,auth})=>{let tried=false;U.onAuthStateChanged(auth,async u=>{const was=signedIn();N.fbUser=u||null;
  // a link confirmed in another tab only shows up after a reload of the account
  if(u&&!u.emailVerified&&!tried){tried=true;try{await U.reload(u);if(u.emailVerified)await u.getIdToken(true)}catch(e){}}
  N.acctReady=true;if(!was&&signedIn())acctLive();render()})},()=>{N.acctReady=true;render()})}
async function afterSignIn(next){const {auth}=await fbLoad();const u=auth.currentUser;N.fbUser=u||null;N.acctReady=true;render();
 if(!u)return;
 if(!u.emailVerified){verifyDlg(next);return}
 acctLive();
 if(N.mode==='live'&&!N.keys.some(k=>N.view.members[k.addr])){let d=null;try{d=await backupGet()}catch(e){}
  if(d&&d.ct){const c=Number(d.count)||0;cloudLoadDlg(next,`Your account holds an encrypted backup of ${c?c+' key'+(c===1?'':'s'):'your keys'}. Enter its passphrase to use your identity on this device, or cancel to skip.`);return}}
 toast('Signed in as '+(u.email||u.displayName||'your account'));
 if(next)next();else dlg.close()}
function signInDlg(next){
 if(!FB_AUTH){openDlg(`<h2>Accounts are not switched on yet</h2><p>You can look around the live commons, but nobody can sign in, join or trade on this copy of Barterbloc yet. Everything works in the sandbox, in this browser.</p><p class="note">Running this site? Add your Firebase web API key to firebase-config.js. The README explains how.</p>`,async()=>{},null,'Close',true);return}
 if(N.fbUser){if(!signedIn())verifyDlg(next);else if(next)next();else accountDlg();return}
 openDlg(`<h2>Sign in to take part</h2><p class="note">Anyone can look around. To join, post, trade or send messages in the live commons you need an account, so every action is tied to a person.</p>
 <button type="button" class="btn gbtn" id="gsign">${GICON}<span>Continue with Google</span></button>
 <div class="or">or with email</div>
 <div class="chk" role="radiogroup" aria-label="Email account">${radio('how','in','I have an account',true)}${radio('how','new','Create an account')}</div>
 <label class="f">Email<input name="email" type="email" maxlength="200" autocomplete="email"></label>
 <label class="f">Password<input name="pw" type="password" maxlength="200" autocomplete="current-password"></label>
 <label class="f" id="pw2w" hidden>Repeat password<input name="pw2" type="password" maxlength="200" autocomplete="new-password"></label>
 <p class="note" id="forgotw"><button type="button" class="lnk" id="forgot">Forgot your password?</button></p>
 <p class="note">Your Barterbloc identity is still a key pair made in this browser. Your account decides who may use it on this site. Barterbloc never sees your Google password.</p>`,
 async fd=>{const em=fv(fd,'email'),pw=String(fd.get('pw')||''),nw=fd.get('how')==='new';
  if(!EMAIL_RE.test(em))throw new Error('Enter a valid email address');
  if(nw){if(pw.length<8)throw new Error('Use at least 8 characters for your password');if(pw!==String(fd.get('pw2')||''))throw new Error('The passwords do not match')}else if(!pw)throw new Error('Enter your password');
  const {U,auth}=await fbLoad();
  try{if(nw){const c=await U.createUserWithEmailAndPassword(auth,em,pw);try{await U.sendEmailVerification(c.user)}catch(e){}}else await U.signInWithEmailAndPassword(auth,em,pw)}catch(e){throw new Error(authMsg(e))}
  await afterSignIn(next);return false},
 f=>{const nw=f.querySelector('[name=how]:checked').value==='new';f.querySelector('#pw2w').hidden=!nw;f.querySelector('#forgotw').hidden=nw;f.querySelector('[name=pw]').autocomplete=nw?'new-password':'current-password';$('#dok').textContent=nw?'Create account':'Sign in'},'Sign in');
 fbLoad().catch(()=>{});
 $('#gsign').onclick=async()=>{const de=$('#derr');de.textContent='';try{const {U,auth}=await fbLoad();await U.signInWithPopup(auth,new U.GoogleAuthProvider())}catch(e){de.textContent=authMsg(e);return}afterSignIn(next)};
 $('#forgot').onclick=async()=>{const de=$('#derr'),em=String(dlg.querySelector('[name=email]').value||'').trim();de.textContent='';if(!EMAIL_RE.test(em)){de.textContent='Type your email address above first.';return}
  try{const {U,auth}=await fbLoad();await U.sendPasswordResetEmail(auth,em);toast('If there is an account for that address, a reset link is on its way.')}catch(e){de.textContent=authMsg(e)}}}
function verifyDlg(next){const u=N.fbUser;if(!u){signInDlg(next);return}
 openDlg(`<h2>Confirm your email</h2><p>We sent a link to <b>${esc(u.email||'your email address')}</b>. Open it, then come back here and press <b>I have confirmed</b>.</p>
 <p class="note">Nothing there? Check your spam folder, or <button type="button" class="lnk" id="vresend">send the link again</button>. Wrong address? <button type="button" class="lnk" data-act="signout">Sign out</button> and create the account again.</p>`,
 async()=>{const {U,auth}=await fbLoad();const cu=auth.currentUser;if(!cu){signInDlg(next);return false}
  try{await U.reload(cu);if(cu.emailVerified)await cu.getIdToken(true)}catch(e){throw new Error(authMsg(e))}
  if(!cu.emailVerified)throw new Error('Not confirmed yet. Open the link in the email first, then try again.');
  await afterSignIn(next);return false},null,'I have confirmed');
 $('#vresend').onclick=async()=>{const de=$('#derr');de.textContent='';try{const {U,auth}=await fbLoad();await U.sendEmailVerification(auth.currentUser);toast('Sent again. Check your inbox.')}catch(e){de.textContent=authMsg(e)}}}
function accountDlg(){const u=N.fbUser;if(!u){signInDlg();return}if(!signedIn()){verifyDlg();return}
 const g=(u.providerData||[]).some(p=>p&&p.providerId==='google.com');
 openDlg(`<h2>Your account</h2><p>Signed in as <b>${esc(u.email||u.displayName||'you')}</b>${g?' with Google':''}.</p>
 <p class="note">Each identity you use in the live commons is linked to this account the first time you act with it. Nobody signed in to another account can post, trade or send messages as you here.</p>
 <h3>Key backup</h3><p class="note">Keep an encrypted copy of your keys in your account, so you can restore your identity on a new device. It is locked with a passphrase only you know. Nobody else, including the site owner, can open it.</p>
 <div class="acts"><button type="button" class="btn sea sm" data-act="cloudsave">Back up my keys</button><button type="button" class="btn ghost sm" data-act="cloudload">Restore keys</button></div>
 <h3>Sign out</h3><p class="note">Your keys stay in this browser. While you are signed out, nothing can be posted, traded or sent from it.</p>
 <div class="acts"><button type="button" class="btn ghost sm" data-act="signout">Sign out</button></div>`,async()=>{},null,'Close',true)}
async function signOutNow(){try{const {U,auth}=await fbLoad();if(U)await U.signOut(auth)}catch(e){}N.fbUser=null;if(dlg.open)dlg.close();render();toast('Signed out')}
function welcomeDlg(){openDlg(`<h2>Welcome to ${esc(BRANDS[brandId()].name)}</h2><p>A marketplace for goods, services and knowledge where nobody pays money. You trade time, swap one thing for another, and build a record of courtesy.</p>
 <ul><li><b>Sandbox</b> is a demo community from ten countries, kept in your browser. Play every side of a trade, a dispute and a jury vote.</li><li><b>Live commons</b> is the shared ledger for real members of this page.</li></ul><p class="note">Every action is signed by a key made in your browser and sealed into a chain that every member's browser checks.</p>`,
 async()=>{store.set('welcomed',true)},null,'Start exploring',true)}
async function copyText(t,what){try{await navigator.clipboard.writeText(t);toast(what+' copied')}catch(e){openDlg(`<h2>Copy ${esc(what.toLowerCase())}</h2><label class="f">Select all and copy<textarea id="cpy" readonly style="min-height:160px">${esc(t)}</textarea></label>`,async()=>{},null,'Done',true);setTimeout(()=>{const c=$('#cpy');c&&c.select()},50)}}

// ================= photos, cover art and ticket graphics =================
const clip=(s,n)=>{s=String(s??'');return s.length>n?s.slice(0,n-1)+'…':s};
const saleOk=(L,V)=>!L.sale||!V.sales[L.sale]||saleState(V.sales[L.sale],Date.now())!=='ended';
const nameOrCause=a=>N.view.causes[a]?N.view.causes[a].title:nameOf(a);
const PICS=new Map(),picWait=new Map();let picBump=null;
function loadPic(h){if(picWait.has(h)||!N.storeImpl||!N.storeImpl.getPic)return null;
 const p=N.storeImpl.getPic(h).then(async d=>{if(typeof d!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d))return;
  if(hex(await crypto.subtle.digest('SHA-256',unb64(d.slice(d.indexOf(',')+1))))!==h)return;
  PICS.set(h,d);clearTimeout(picBump);picBump=setTimeout(()=>{if(!dlg.open)render()},120)},()=>{setTimeout(()=>picWait.delete(h),30000)});
 picWait.set(h,p);return null}
async function picsReady(id){const L=N.view.listings[id];if(!L||!N.fb)return;
 const w=(L.imgs||[]).filter(r=>typeof r==='string'&&r.startsWith('f:')&&!PICS.has(r.slice(2))).map(r=>{const h=r.slice(2);loadPic(h);return picWait.get(h)}).filter(Boolean);
 if(w.length)await Promise.race([Promise.all(w),new Promise(r=>setTimeout(r,2500))])}
function imgSrc(ref){if(typeof ref!=='string'||!IMGRE.test(ref))return null;if(ref.startsWith('a:'))return'/_blob/'+ref.slice(2);const d=ref.startsWith('f:')?(PICS.get(ref.slice(2))||loadPic(ref.slice(2))):store.get('img.'+ref.slice(2),null);return typeof d==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d)?d:null}
async function shrink(file,max,q){let bm;try{bm=await createImageBitmap(file)}catch(e){throw new Error('That file is not an image this browser can read')}
 const s=Math.min(1,max/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bm.width*s));c.height=Math.max(1,Math.round(bm.height*s));
 const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(bm,0,0,c.width,c.height);if(bm.close)bm.close();
 const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(!blob)throw new Error('Could not prepare that photo');return{blob,url:c.toDataURL('image/jpeg',q)}}
async function savePics(pics){const out=[];
 for(const p of pics){
  if(N.mode==='live'&&N.fb){if(!signedIn())throw new Error(FB_AUTH?'Sign in to take part in the live commons':'Accounts are not switched on for this site yet');const h=hex(await crypto.subtle.digest('SHA-256',unb64(p.url.slice(p.url.indexOf(',')+1))));await N.storeImpl.putPic(h,p.url);PICS.set(h,p.url);out.push('f:'+h)}
  else if(N.mode==='live'){if(!N.assets)throw new Error('Photo upload needs contributor access to this page');const r=await N.assets.upload(p.blob);const id=r&&String(r.id||'');if(!/^[A-Za-z0-9_.\-]{1,160}$/.test(id))throw new Error('The photo upload failed');out.push('a:'+id)}
  else{const h=hex(await crypto.subtle.digest('SHA-256',await p.blob.arrayBuffer()));if(!store.set('img.'+h,p.url))throw new Error('Browser storage is full. Try fewer or smaller photos.');out.push('l:'+h)}}
 return out}
function wirePics(pics,keep){const inp=$('#pics'),pv=$('#picprev');if(!inp||!pv)return;keep=keep||[];
 const draw=()=>{pv.innerHTML=keep.map(r=>{const s=imgSrc(r);return s?`<span><img src="${esc(s)}" alt="Current photo"></span>`:''}).join('')+pics.map((p,i)=>`<span><img src="${esc(p.url)}" alt="New photo ${i+1}"><button type="button" class="x" data-i="${i}" aria-label="Remove photo ${i+1}">×</button></span>`).join('')};
 pv.onclick=e=>{const b=e.target.closest('.x');if(b){pics.splice(Number(b.dataset.i),1);draw()}};
 inp.onchange=async()=>{const room=MAXIMG-keep.length-pics.length,files=[...inp.files].slice(0,Math.max(0,room));inp.value='';if(!files.length&&room<=0){$('#derr').textContent='Up to '+MAXIMG+' photos';return}
  for(const f of files){try{pics.push(await shrink(f,N.mode==='live'?(N.fb?960:1280):720,N.mode==='live'?(N.fb?.76:.82):.7))}catch(e){$('#derr').textContent=e.message}}draw()};
 draw()}
function rng(seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}}
const ART_TAG='<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>';
const ART=[
 [/seed|plant|garden|chilli|okra|pepper|soil|compost|grow|herb|flower/i,'<path d="M12 21v-9"/><path d="M12 12c0-4 3-7 7-7 0 4-3 7-7 7z"/><path d="M12 15c0-3.5-2.5-6-6-6 0 3.5 2.5 6 6 6z"/>'],
 [/bike|bicycle|cycl|inner tube|brake/i,'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l3 7H6M14 6h3"/>'],
 [/metronome/i,'<path d="M8 20h8L13.5 4h-3z"/><path d="M12 16l4-8"/>'],
 [/illustrat|logo|draw|sketch|paint|postcard|poster|\bart\b/i,'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 7l3 3"/>'],
 [/piano|music|guitar|song|sing|drum|violin/i,'<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>'],
 [/spanish|mandarin|english|french|translat|language|convers/i,'<path d="M4 5h9v7H8l-4 3z"/><path d="M13 9h7v7l-3-2h-4v-2"/>'],
 [/web|site|code|\bapp\b|seo|computer|laptop/i,'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M10 11l-2 2.5 2 2.5M14 11l2 2.5-2 2.5"/>'],
 [/\bbooks?\b|cookbook|novel|\bread/i,'<path d="M12 6c-2-1.3-4.7-2-8-1.6v13c3.3-.4 6 .3 8 1.6 2-1.3 4.7-2 8-1.6v-13c-3.3-.4-6 .3-8 1.6zm0 0v13"/>'],
 [/basket|proof/i,'<path d="M4 10h16l-2 9H6z"/><path d="M8 10l4-6 4 6"/>'],
 [/bread|bak|sourdough|starter|cake|cook|meal|oven/i,'<path d="M5 12a7 5 0 0 1 14 0v7H5z"/><path d="M9 11v3M12 10v4M15 11v3"/>'],
 [/\bpan\b|\bpot\b|kitchen/i,'<circle cx="10" cy="13" r="6"/><path d="M16 13h5"/>'],
 [/tote|bag|print|shirt|cloth|sew|knit/i,'<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>'],
 [/repair|fix|weld|mechanic|tune|plumb/i,'<path d="M14.5 4a4 4 0 0 0-4.5 5.3L4 15.3A1.9 1.9 0 0 0 6.7 18l6-6A4 4 0 0 0 18 7.5l-2.4 2.4-2.3-.6-.6-2.3z"/>'],
 [/photo|camera/i,'<rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l2-3h4l2 3"/>']];
const ART_DEF={goods:'<path d="M3 8l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v9"/>',service:ART[12][1],knowledge:ART[7][1],gift:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'};
function coverArt(o,big){const r=rng(o.id),cls=o.pillar==='gift'?'pgift':(PCLS[o.pillar]||'ps');
 const hit=ART_LIFE.find(([re])=>re.test(o.title||''))||ART.find(([re])=>re.test(o.title||'')),icon=o.icon||(hit?hit[1]:SECART[o.sector]||ART_DEF[o.pillar]||ART_DEF.goods);
 const W=320,H=big?190:140,cx=W/2,cy=H/2,sc=big?2.9:2.3,n=9+Math.floor(r()*8),kind=Math.floor(r()*3);let deco='';
 for(let i=0;i<n;i++){const x=Math.round(r()*W),y=Math.round(r()*H),s=6+Math.round(r()*20),op=(0.08+r()*0.16).toFixed(2);
  deco+=kind===0?`<circle cx="${x}" cy="${y}" r="${s}" opacity="${op}"/>`:kind===1?`<rect x="${x}" y="${y}" width="${Math.round(s*1.6)}" height="${Math.round(s*1.6)}" rx="${Math.round(s/3)}" opacity="${op}" transform="rotate(${Math.round(r()*90)} ${x} ${y})"/>`:`<path d="M${x-s} ${y}h${s*2}M${x} ${y-s}v${s*2}" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="${op}"/>`}
 return`<svg class="art ${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration: ${esc(o.title)}"><rect width="${W}" height="${H}" class="artbg"/><rect width="${W}" height="${H}" fill="currentColor" opacity=".14"/><g fill="currentColor">${deco}</g><circle cx="${cx}" cy="${cy}" r="${Math.round(15*sc)}" class="artdisc"/><g transform="translate(${cx-12*sc} ${cy-12*sc}) scale(${sc})" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icon}</g></svg>`}
const mediaHTML=L=>{const s=L.imgs&&L.imgs.length?imgSrc(L.imgs[0]):null;return s?`<img src="${esc(s)}" alt="Photo: ${esc(L.title)}" loading="lazy">`:coverArt(L)};
function aggr(V){if(aggr.v===V)return aggr.r;const by={goods:[],service:[],knowledge:[]},med={},interest={};
 Object.values(V.listings).forEach(L=>{if(L.active&&!L.hidden&&L.kind==='offer'&&!L.auction&&L.hours>0)by[L.pillar].push(L.hours)});
 for(const k in by){const a=by[k].sort((x,y)=>x-y),n=a.length;med[k]=n?(n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2):0}
 Object.values(V.trades).forEach(T=>{if(T.status==='proposed'||T.status==='accepted')interest[T.listing]=(interest[T.listing]||0)+1});
 aggr.v=V;aggr.r={by,med,interest};return aggr.r}
function valueBar(L){const h=L.hours;
 if(!h)return`<div class="ival"><span>${L.kind==='offer'?'Free: a gift or an open swap':'Open to a swap or a gift'}</span></div>`;
 const t=aggr(N.view).med[L.pillar];if(!t)return`<div class="ival"><span>${esc(fmt(h))} h · no similar offers to compare yet</span></div>`;
 const W=110,max=Math.max(h,t)*1.25,x=v=>Math.round(v/max*W),rel=h<t*0.8?'below typical':h>t*1.25?'above typical':'about typical';
 return`<div class="ival" title="${esc(fmt(h))} h. The typical ${PILLARS[L.pillar].toLowerCase()} offer here is ${esc(fmt(t))} h."><svg class="${PCLS[L.pillar]}" width="${W}" height="14" viewBox="0 0 ${W} 14" role="img" aria-label="${esc(fmt(h))} hours, ${rel}"><rect x="0" y="4" width="${W}" height="6" rx="3" class="trk"/><rect x="0" y="4" width="${Math.max(6,x(h))}" height="6" rx="3" class="fil"/><rect x="${Math.min(W-2,x(t))}" y="0" width="2" height="14" class="tick"/></svg><span>${rel} · typical ${esc(fmt(t))} h</span></div>`}
function trustMeter(o){const lv=o?Math.min(5,Math.round((o.vouches*2+o.done+o.courtesy)/2)):0;return`<svg width="43" height="10" viewBox="0 0 43 10" aria-hidden="true">${[0,1,2,3,4].map(i=>`<rect x="${i*9}" y="0" width="7" height="10" rx="2" class="${i<lv?'on':'off'}"/>`).join('')}</svg>`}
function aucSpark(L){const A=L.auction,b=A.bids;
 if(!b.length)return`<div class="ival"><span>No bids yet · opens at ${esc(fmt(A.reserve))} h${A.swaps?' or a swap':''}</span></div>`;
 const W=110,H=24,max=Math.max(A.reserve,...b.map(x=>x.hours),0.25)*1.15,x=i=>b.length===1?W/2:4+i*(W-8)/(b.length-1),y=v=>H-4-(v/max)*(H-8),top=topBid(A);
 return`<div class="ival"><svg class="${PCLS[L.pillar]}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${b.length} bids, top ${esc(fmt(top))} hours"><line x1="0" x2="${W}" y1="${y(A.reserve).toFixed(1)}" y2="${y(A.reserve).toFixed(1)}" class="rsv"/>${b.length>1?`<polyline points="${b.map((v,i)=>x(i).toFixed(1)+','+y(v.hours).toFixed(1)).join(' ')}" class="ln"/>`:''}<circle cx="${x(b.length-1).toFixed(1)}" cy="${y(b[b.length-1].hours).toFixed(1)}" r="4" class="pt"/></svg><span>${b.length} bid${b.length>1?'s':''} · top ${esc(fmt(top))} h${b.some(v=>v.swap)?' · swaps offered':''}</span></div>`}
function aucChart(L){const A=L.auction,V=N.view,b=A.bids;if(!b.length)return`<p class="note">No bids yet. The opening bid is ${esc(fmt(A.reserve))} h${A.swaps?', or a swap':''}.</p>`;
 const W=320,H=150,pl=40,pr=14,pt=22,pb=24,max=Math.max(A.reserve,...b.map(x=>x.hours),0.5)*1.2;
 const x=i=>b.length<2?pl+(W-pl-pr)/2:pl+i*(W-pl-pr)/(b.length-1),y=v=>pt+(1-v/max)*(H-pt-pb),top=topBid(A),ti=top>0?b.findIndex(v=>v.hours===top):-1;
 const grid=[0,max/2,max].map(v=>`<line x1="${pl}" x2="${W-pr}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="gl"/><text x="${pl-6}" y="${(y(v)+4).toFixed(1)}" text-anchor="end">${esc(fmt(Math.round(v*4)/4))} h</text>`).join('');
 const marks=b.map((v,i)=>{const S=v.swap&&V.listings[v.swap],tt=`${nameOf(v.by)}: ${fmt(v.hours)} h${S?' plus '+S.title:''}`,cx=x(i).toFixed(1),cy=y(v.hours).toFixed(1);
  return v.swap?`<rect x="${cx-5}" y="${cy-5}" width="10" height="10" transform="rotate(45 ${cx} ${cy})" class="pt"><title>${esc(tt)}</title></rect>`:`<circle cx="${cx}" cy="${cy}" r="5" class="pt"><title>${esc(tt)}</title></circle>`}).join('');
 return`<svg viewBox="0 0 ${W} ${H}" class="${PCLS[L.pillar]}" role="img" aria-label="${b.length} bids. Opening bid ${esc(fmt(A.reserve))} hours, top bid ${esc(fmt(top))} hours">${grid}
 <line x1="${pl}" x2="${W-pr}" y1="${y(A.reserve).toFixed(1)}" y2="${y(A.reserve).toFixed(1)}" class="rsv"/><text x="${W-pr}" y="${(y(A.reserve)+13).toFixed(1)}" text-anchor="end">opening bid</text>
 ${b.length>1?`<polyline points="${b.map((v,i)=>x(i).toFixed(1)+','+y(v.hours).toFixed(1)).join(' ')}" class="ln"/>`:''}${marks}
 ${ti>=0?`<text x="${Math.min(W-60,Math.max(pl+40,x(ti))).toFixed(1)}" y="${(y(top)-10).toFixed(1)}" text-anchor="middle" class="lbl">top ${esc(fmt(top))} h · ${esc(clip(nameOf(b[ti].by),14))}</text>`:''}
 ${b.map((v,i)=>`<text x="${x(i).toFixed(1)}" y="${H-6}" text-anchor="middle">${i+1}</text>`).join('')}</svg>
 <ul class="lg"><li><i class="${PCLS[L.pillar]}"></i>Time-credit bid</li>${b.some(v=>v.swap)?`<li><i class="${PCLS[L.pillar]} dia"></i>Bid with a swap (hover for the item)</li>`:''}</ul>`}
function valueStrip(L){const V=N.view,{med}=aggr(V);if(!L.hours||L.auction)return'';
 const others=Object.values(V.listings).filter(x=>x.active&&!x.hidden&&x.kind==='offer'&&!x.auction&&x.pillar===L.pillar&&x.hours>0&&x.id!==L.id);if(!others.length)return'';
 const W=320,max=Math.max(L.hours,...others.map(x=>x.hours))*1.1,sx=v=>14+v/max*(W-28),t=med[L.pillar],me=sx(L.hours);
 const dots=others.map((x,i)=>`<circle cx="${sx(x.hours).toFixed(1)}" cy="${32+((i%3)-1)*7}" r="4.5" class="oth"><title>${esc(x.title)}: ${esc(fmt(x.hours))} h</title></circle>`).join('');
 return`<figure><figcaption>Value next to other ${PILLARS[L.pillar].toLowerCase()} offers</figcaption><svg viewBox="0 0 ${W} 68" class="${PCLS[L.pillar]}" role="img" aria-label="This listing is ${esc(fmt(L.hours))} hours. The typical ${PILLARS[L.pillar].toLowerCase()} offer is ${esc(fmt(t))} hours.">
 <line x1="14" x2="${W-14}" y1="32" y2="32" class="ax"/>${t?`<rect x="${(sx(t)-1).toFixed(1)}" y="16" width="2" height="32" class="mt"/><text x="${Math.min(W-40,Math.max(40,sx(t))).toFixed(1)}" y="11" text-anchor="middle">typical ${esc(fmt(t))} h</text>`:''}${dots}
 <circle cx="${me.toFixed(1)}" cy="32" r="7" class="me"><title>This listing: ${esc(fmt(L.hours))} h</title></circle><text x="${Math.min(W-36,Math.max(36,me)).toFixed(1)}" y="64" text-anchor="middle" class="lbl">this one ${esc(fmt(L.hours))} h</text>
 ${me<W-110?`<text x="${W-14}" y="64" text-anchor="end">${esc(fmt(Math.round(max*4)/4))} h</text>`:''}</svg><p class="note">Grey dots are other open offers; hover for their names.</p></figure>`}
function givenBy(addr){const V=N.view,r={goods:0,service:0,knowledge:0};Object.values(V.trades).forEach(T=>{if(T.status!=='completed')return;const f=T.outcome==='half'?.5:1,L=V.listings[T.listing],W=T.swap&&V.listings[T.swap];if(T.provider===addr&&L)r[L.pillar]+=T.hours*f;if(W&&T.receiver===addr)r[W.pillar]+=T.swapHours*f});return r}
function ownerRecord(o){if(!o)return'';const g=givenBy(o.addr),tot=g.goods+g.service+g.knowledge;
 const seg=Object.keys(g).filter(k=>g[k]>0).map(k=>`<i class="${PCLS[k]}" style="flex:${g[k]}" title="${PILLARS[k]}: ${esc(fmt(g[k]))} h"></i>`).join('');
 return`<figure><figcaption>What ${esc(o.name)} has given in trades</figcaption>${tot?`<div class="stack" role="img" aria-label="${Object.keys(g).map(k=>PILLARS[k]+' '+fmt(g[k])+' hours').join(', ')}">${seg}</div><ul class="lg">${Object.keys(g).map(k=>`<li><i class="${PCLS[k]}"></i>${PILLARS[k]} <b>${esc(fmt(g[k]))} h</b></li>`).join('')}</ul>`:'<p class="note">Nothing given in completed trades yet.</p>'}
 <div class="kv sm"><div><b>${o.vouches}</b>vouches</div><div><b>${o.done}</b>trades</div><div><b>${rep(o.addr).score}</b>reputation</div><div><b>${o.revN?(o.revSum/o.revN).toFixed(1):'–'}</b>stars · ${o.revN} review${o.revN===1?'':'s'}</div><div><b>${esc(fmt(o.donated))}</b>h donated</div></div></figure>`}
function balanceAfter(L){const m=meM();if(!m||isMe(L.owner)||L.auction||!L.hours)return'';
 const spend=L.kind==='offer',b=m.bal,a=b+(spend?-L.hours:L.hours),lim=limitOf(m),R=Math.max(lim,Math.abs(b),Math.abs(a),1),W=320,x=v=>14+(v+R)/(2*R)*(W-28),over=a< -lim-1e-9;
 return`<figure><figcaption>Your balance if this trade completes</figcaption><svg viewBox="0 0 ${W} 56" role="img" aria-label="Now ${esc(sfmt(b))} hours, afterwards ${esc(sfmt(a))} hours. Credit limit minus ${lim} hours.">
 <rect x="14" y="22" width="${W-28}" height="8" rx="4" class="trk"/><rect x="${x(-lim).toFixed(1)}" y="22" width="${(x(0)-x(-lim)).toFixed(1)}" height="8" class="crd"/>
 <rect x="${Math.min(x(b),x(a)).toFixed(1)}" y="22" width="${Math.abs(x(a)-x(b)).toFixed(1)}" height="8" rx="4" class="${spend?'spend':'earn'}"/>
 <line x1="${x(0).toFixed(1)}" x2="${x(0).toFixed(1)}" y1="14" y2="38" class="zero"/><text x="${x(0).toFixed(1)}" y="10" text-anchor="middle">0</text>
 <circle cx="${x(b).toFixed(1)}" cy="26" r="5" class="now"><title>Now ${esc(sfmt(b))} h</title></circle><circle cx="${x(a).toFixed(1)}" cy="26" r="6" class="after"><title>After ${esc(sfmt(a))} h</title></circle>
 <text x="${x(-lim).toFixed(1)}" y="52" text-anchor="start">−${lim} h limit</text></svg>
 <p class="note">Now <b>${esc(sfmt(b))} h</b> → after <b>${esc(sfmt(a))} h</b>. The shaded part left of 0 is the credit you can use.${over?' <span class="bad">This passes your limit.</span>':''}</p></figure>`}
function bidList(L,own){const A=L.auction,V=N.view;if(!A.bids.length)return'';
 return`<h3>Bids</h3><ul class="feed bids">${A.bids.slice().reverse().map(b=>{const S=b.swap&&V.listings[b.swap],win=A.awarded&&A.awarded.bid===b.id;return`<li><span class="hgt">${esc(fmt(b.hours))} h</span><span><b>${esc(nameOf(b.by))}</b>${S?` + swap: ${esc(S.title)} (${esc(fmt(b.swapHours))} h)`:''}${b.note?` · “${esc(b.note)}”`:''} <span class="note">${esc(when(b.ts))}</span>${win?' <span class="badge v">Winner</span>':''}</span>${own&&L.active?`<button type="button" class="btn sm sea" data-act="award" data-id="${esc(L.id)}" data-b="${esc(b.id)}">Accept</button>`:''}</li>`}).join('')}</ul>`}
const flowList=fl=>fl.length?`<ul class="feed">${fl.map(f=>`<li><span class="hgt">${esc(fmt(f.h))} h</span><span><b>${esc(nameOrCause(f.from))}</b> → <b>${esc(nameOrCause(f.to))}</b>${f.kind==='sale'?' · from a charity sale':f.kind==='grant'?' · grant':''}${f.note?' · “'+esc(f.note)+'”':''}</span></li>`).join('')}</ul>`:'<p class="note">Nothing yet.</p>';

// ================= views: auctions, yard sales, giving, messages =================
function viewAuctions(){const V=N.view,m=meM(),now=Date.now();let h=connecting();
 const all=Object.values(V.listings).filter(L=>L.auction&&!L.hidden&&(L.active||L.auction.awarded));
 const live=all.filter(L=>L.active&&now<=L.auction.ends).sort((a,b)=>a.auction.ends-b.auction.ends);
 const ended=all.filter(L=>!(L.active&&now<=L.auction.ends)).sort((a,b)=>b.auction.ends-a.auction.ends);
 h+=`<div class="bar"><div><h2 style="margin:0">Barter auctions</h2><p class="note" style="margin:4px 0 0">Bid time credits, or offer one of your own listings as a swap. The seller picks the winner, so a good swap can beat a higher number. A bid in the last ${esc(N.net.extText)} extends the auction.</p></div>${m?'<button class="btn" data-act="newauction">Start an auction</button>':''}</div>`;
 h+=live.length?`<div class="grid">${live.map(ticket).join('')}</div>`:'<div class="empty">No live auctions right now.</div>';
 if(ended.length)h+=`<h2 style="margin-top:28px">Ended</h2><div class="grid">${ended.slice(0,24).map(ticket).join('')}</div>`;
 return h}
function saleCard(s,st){const V=N.view,m=meM(),now=Date.now(),C=s.cause&&V.causes[s.cause],host=V.members[s.host];
 const items=s.items.map(i=>V.listings[i]).filter(L=>L&&(L.active||L.done)&&!L.hidden),canAdd=m&&st!=='ended'&&(isMe(s.host)||s.open),show=st!=='ended'||UI.saleOpen===s.id;
 const status=st==='soon'?'Opens in '+dur(s.start-now):st==='live'?'Open now · '+dur(s.end-now)+' left':'Ended '+when(s.end);
 return`<section class="sale card"><div class="salehd"><div class="saleart">${coverArt({id:s.id,title:s.title,pillar:'gift',icon:ART_TAG})}</div><div>
 <div class="meta"><span class="badge ${st==='live'?'v':''}">${esc(status)}</span>${s.open?'<span class="badge">Neighbours can add items</span>':''}${C?`<span class="badge">Proceeds to ${esc(C.title)}</span>`:''}<span class="badge">${items.length} item${items.length===1?'':'s'}</span></div>
 <h2>${esc(s.title)}</h2>${s.desc?`<p>${esc(s.desc)}</p>`:''}<p class="who">Hosted by <button class="lnk" data-act="person" data-a="${esc(s.host)}">${esc(host?host.name:'a member')}</button> · ${esc([s.where,regionName(s.country)].filter(Boolean).join(', '))} · ${esc(when(s.start))} to ${esc(when(s.end))}</p>
 <div class="acts">${canAdd?`<button class="btn sm" data-act="saleitem" data-id="${esc(s.id)}">Add an item</button>`:''}${m&&!isMe(s.host)?`<button class="btn ghost sm" data-act="msg" data-a="${esc(s.host)}" data-ref="${esc(s.id)}">Message the host</button>`:''}${st==='ended'?`<button class="btn ghost sm" data-act="saleopen" data-id="${esc(s.id)}">${show?'Hide':'Show'} items</button>`:''}</div></div></div>
 ${show?(items.length?`<div class="grid" style="margin-top:16px">${items.map(ticket).join('')}</div>`:'<p class="note" style="margin-top:12px">No items yet.</p>'):''}</section>`}
function viewSales(){const V=N.view,m=meM(),now=Date.now(),rank={live:0,soon:1,ended:2};let h=connecting();
 const S=Object.values(V.sales).map(s=>({s,st:saleState(s,now)})).sort((a,b)=>rank[a.st]-rank[b.st]||a.s.end-b.s.end);
 h+=`<div class="bar"><div><h2 style="margin:0">Yard sales</h2><p class="note" style="margin:4px 0 0">Pop-up sales with a place, a start and an end. Claim items with time credits or a swap while the sale is open.</p></div>${m?'<button class="btn" data-act="newsale">Host a yard sale</button>':''}</div>`;
 return h+(S.length?S.map(({s,st})=>saleCard(s,st)).join(''):'<div class="empty">No yard sales yet.</div>')}
function causeCard(c){const m=meM(),me=N.me&&N.me.addr,ne=Object.keys(c.endorsed).length,pct=Math.min(100,c.raised/c.goal*100),donors=Object.keys(c.donors).length;
 return`<article class="card cause"><div class="cart">${coverArt({id:c.id,title:c.title,pillar:'gift'})}</div>
 <div class="meta"><span class="pgift">${ICON.gift}</span>Cause · ${esc([c.where,regionName(c.country)].filter(Boolean).join(', '))} ${c.verified?'<span class="badge v">Verified</span>':`<span class="badge">${ne} of ${ENDORSE_N} endorsements</span>`}${c.pending?' <i class="pend">unconfirmed</i>':''}</div>
 <h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p>
 <div class="prog" role="img" aria-label="${esc(fmt(c.raised))} of ${c.goal} hours raised"><i style="width:${pct.toFixed(1)}%"></i></div>
 <div class="th"><span><b>${esc(fmt(c.raised))} h</b> raised of ${c.goal} h</span><span>${donors} donor${donors===1?'':'s'} · ${esc(fmt(c.bal))} h to grant</span></div>
 <p class="who">Steward <button class="lnk" data-act="person" data-a="${esc(c.steward)}">${esc(nameOf(c.steward))}</button>${c.granted?` · ${esc(fmt(c.granted))} h granted so far`:''}</p>
 ${c.grants.length?`<ul class="feed">${c.grants.slice(-3).reverse().map(g=>`<li><span class="hgt">${esc(fmt(g.h))} h</span><span>to <b>${esc(nameOf(g.to))}</b>: ${esc(g.note)}</span></li>`).join('')}</ul>`:''}
 <div class="acts">${m?`<button class="btn sm" data-act="give" data-to="${esc(c.id)}">Donate</button>${me===c.steward?`<button class="btn sea sm" data-act="grant" data-id="${esc(c.id)}" ${c.verified&&c.bal>0?'':`disabled title="${c.verified?'Nothing to grant yet':'Needs '+ENDORSE_N+' endorsements first'}"`}>Make a grant</button>`:`${!c.endorsed[me]&&trusted(m)?`<button class="btn ghost sm" data-act="endorse" data-id="${esc(c.id)}">Endorse</button>`:''}<button class="btn ghost sm" data-act="msg" data-a="${esc(c.steward)}" data-ref="${esc(c.id)}">Message the steward</button>`}`:''}${m&&me===c.steward?`<button class="btn ghost sm" data-act="impact" data-id="${esc(c.id)}">Post an update</button>`:''}${m&&c.active?`<button class="btn ghost sm" data-act="vlog" data-cause="${esc(c.id)}">Log volunteer hours</button>`:''}<a class="btn ghost sm" href="#funding/c/${esc(c.id)}">Impact report</a></div></article>`}
// ================= funding tracker: follow every hour from donor to receiver =================
// Causes keep their colour for good: it follows creation order, never rank. Past six causes, grey.
const FC=['var(--fc1)','var(--fc2)','var(--fc3)','var(--fc4)','var(--fc5)','var(--fc6)'];
const FKIND={give:'Donation',sale:'Charity sale',event:'Event for a cause',grant:'Grant'};
const agoTxt=ts=>{const a=ago(ts);return a==='now'?'just now':a+' ago'};
function fundModel(){const V=N.view,tip=N.best.at(-1);
 const all=Object.values(V.causes).sort((a,b)=>a.created-b.created||(a.id<b.id?-1:1)),col={};all.forEach((c,i)=>col[c.id]=FC[i]||'var(--mut)');
 const isC=a=>!!V.causes[a],sum=a=>a.reduce((s,f)=>s+f.h,0);
 const fl=V.flows.filter(f=>isC(f.to)||isC(f.from)||f.kind==='give');
 const inC=fl.filter(f=>isC(f.to)),out=fl.filter(f=>f.kind==='grant'&&isC(f.from)),direct=fl.filter(f=>f.kind==='give'&&!isC(f.to));
 // the books of each cause must agree three ways: its own counters, its flows, and raised = granted + held
 const audit=new Map(all.map(c=>{const i=sum(inC.filter(f=>f.to===c.id)),o=sum(out.filter(f=>f.from===c.id));return[c.id,Math.abs(i-c.raised)<1e-6&&Math.abs(o-c.granted)<1e-6&&Math.abs(c.raised-c.granted-c.bal)<1e-6]}));
 return{V,H:tip?tip.height:0,tip,all,col,fl,inC,out,direct,audit,donors:new Set(inC.map(f=>f.from)),
  raised:all.reduce((s,c)=>s+c.raised,0),granted:all.reduce((s,c)=>s+c.granted,0),held:all.reduce((s,c)=>s+c.bal,0),given:sum(direct),pending:fl.filter(f=>f.blk==null)}}
const fWho=(F,a)=>{const c=F.V.causes[a];return c?`<span class="fc" style="--cc:${F.col[c.id]}"><i></i>${esc(c.title)}</span>`:`<button class="lnk" data-act="person" data-a="${esc(a)}">${esc(nameOf(a))}</button>`};
function viewFunding(){const s=subRoute();if(s&&s.k==='c')return N.view.causes[s.id]?viewImpact(s.id):connecting()+`<div class="empty">${N.loading||(N.mode==='live'&&N.db===undefined)?'Looking for this cause on the ledger…':'This cause is not on this ledger.'} <a class="lnk" href="#funding">Back to the funding tracker</a></div>`;
 const F=fundModel(),m=meM(),live=N.mode==='live',nC=F.all.length,nV=F.all.filter(c=>c.verified).length,okN=[...F.audit.values()].filter(Boolean).length;let h=connecting();
 h+=`<section class="fhero card"><div><p class="fstat ${live&&N.db&&!N.dbErr?'on':''}"><i></i>${live?'Live commons, public: anyone can check it':'Sandbox: demo data kept in this browser'}</p>
 <h2>Follow every hour from donor to receiver</h2><p>Like a fundraiser page, except every gift is signed by the giver and sealed into the shared ledger. Hours leave a cause only as a grant to a named member, with a reason, after ${ENDORSE_N} members endorse the cause. No account is needed to check any of it.</p>
 <p class="note">${F.tip?`Latest block #${F.tip.height}, sealed ${esc(agoTxt(F.tip.ts))}`:'No blocks yet'}${F.pending.length?` · ${F.pending.length} waiting to be sealed`:''}</p></div>
 <div class="acts">${m?'<button class="btn" data-act="give">Donate hours</button><button class="btn sea" data-act="newcause">Start a cause</button>':live?'<button class="btn" data-act="join">Join to give</button>':''}</div></section>`;
 const nG=new Set(F.out.map(f=>f.to)).size;
 const tiles=[[fmt(F.raised)+' h','raised for causes',`from ${F.donors.size} donor${F.donors.size===1?'':'s'}`,''],
  [fmt(F.granted)+' h','granted to receivers',`${F.out.length} grant${F.out.length===1?'':'s'} to ${nG} member${nG===1?'':'s'}`,''],
  [fmt(F.held)+' h','held by causes','waiting for a grant',''],
  [fmt(F.given)+' h','given directly',`${F.direct.length} gift${F.direct.length===1?'':'s'}, member to member`,''],
  [`${nV} of ${nC}`,'causes verified',`${ENDORSE_N} endorsements each`,''],
  [`${okN} of ${nC}`,'causes balance',okN===nC?'raised = granted + held':'open a trace to see why',okN===nC?'ok':'bad']];
 h+=`<div class="ftiles">${tiles.map(([n,l,s,k])=>`<div class="card ftile ${k}"><b>${k?`<i>${k==='ok'?'✓':'✗'}</i> `:''}${esc(n)}</b><span>${esc(l)}</span><small>${esc(s)}</small></div>`).join('')}</div>`;
 const sealedIn=F.inC.filter(f=>f.blk!=null).length,waitIn=F.inC.length-sealedIn;
 const steps=[['Signed by the giver',`${F.inC.length} gift${F.inC.length===1?'':'s'} to causes`,'The giver signs with a private key that never leaves their browser.'],
  ['Sealed in a block',`${sealedIn} sealed${waitIn?` · ${waitIn} waiting`:''}`,'Every browser checks the signature and the balance before the gift joins the chain.'],
  ['Held by the cause',`${fmt(F.held)} h held now`,'Only the cause\'s steward can move these hours, and only as a grant.'],
  ['Cause verified',`${nV} of ${nC} causes`,`${ENDORSE_N} trusted members must endorse a cause before it can grant.`],
  ['Granted to a receiver',`${fmt(F.granted)} h in ${F.out.length} grant${F.out.length===1?'':'s'}`,'Each grant names a member who is not the steward, with a reason anyone can read.']];
 h+=`<section class="card"><h2>How an hour travels</h2><ol class="fsteps">${steps.map(([t,n,d],i)=>`<li><span class="fsn">${i+1}</span><b>${t}</b><em>${esc(n)}</em><small>${esc(d)}</small></li>`).join('')}</ol></section>`;
 h+=`<section class="card fmap"><div class="fmaphead"><div><h2>Where the hours went</h2><p class="note">Donors on the left, causes in the middle, receivers on the right. The width of each band is hours.</p></div><button class="btn ghost sm" data-act="ftable">${UI.fTable?'Show the map':'Show as a table'}</button></div>${UI.fTable?fundTable(F):fundSankey(F)}</section>`;
 const camps=F.all.slice().sort((a,b)=>(b.active-a.active)||(b.verified-a.verified)||(b.raised-a.raised));
 h+=`<h2>Campaigns</h2>${camps.length?`<div class="grid fgrid">${camps.map(c=>fundCard(c,F)).join('')}</div>`:'<div class="empty">No causes yet. Anyone with a trade or a vouch can start one.</div>'}`;
 h+=myGiving(F);
 h+=`<div class="cols fcols"><section class="card"><h2>Live record of gifts and grants</h2><p class="note">Newest first. Each line is one signed transaction, followed from signature to block.</p>${fundFeed(F)}</section>
 <section class="card"><h2>Who received help</h2><p class="note">Grants from causes and direct gifts, by receiver.</p>${fundReceivers(F)}</section></div>`;
 return h}
function fundSankey(F){
 if(!F.inC.length)return'<div class="empty">No gifts to causes yet. The map fills in as members donate.</div>';
 const top=(mp,n,other)=>{const e=[...mp.entries()].sort((a,b)=>b[1]-a[1]);if(e.length<=n)return e;return e.slice(0,n-1).concat([[other,e.slice(n-1).reduce((s,x)=>s+x[1],0)]])};
 const dm=new Map();F.inC.forEach(f=>dm.set(f.from,(dm.get(f.from)||0)+f.h));const Ld=top(dm,7,'~donors'),ls=new Set(Ld.map(x=>x[0])),dk=a=>ls.has(a)?a:'~donors';
 const Cm=F.all.filter(c=>c.raised>1e-9).map(c=>[c.id,c.raised]).sort((a,b)=>b[1]-a[1]);
 const rm=new Map();F.out.forEach(f=>rm.set(f.to,(rm.get(f.to)||0)+f.h));let Rr=top(rm,7,'~recv');const rs=new Set(Rr.map(x=>x[0])),rk=a=>rs.has(a)?a:'~recv';
 if(F.held>1e-9)Rr=Rr.concat([['~held',F.held]]);
 const lk=new Map(),addL=(s,t,hh,c)=>{const k=s+'>'+t,o=lk.get(k)||{s,t,h:0,c};o.h+=hh;lk.set(k,o)};
 F.inC.forEach(f=>addL('L:'+dk(f.from),'C:'+f.to,f.h,f.to));F.out.forEach(f=>addL('C:'+f.from,'R:'+rk(f.to),f.h,f.from));
 F.all.forEach(c=>{if(c.bal>1e-9)addL('C:'+c.id,'R:~held',c.bal,c.id)});
 const W=760,nw=12,gap=12,minH=18,X={L:160,C:Math.round(W/2-nw/2),R:W-160-nw};
 const cols={L:Ld,C:Cm,R:Rr},maxN=Math.max(Ld.length,Cm.length,Rr.length),tot=Math.max(...Object.values(cols).map(a=>a.reduce((s,x)=>s+x[1],0)));
 const k=(Math.max(240,maxN*34)-gap*(maxN-1))/tot,node={};let Hh=0;
 for(const c of ['L','C','R'])Hh=Math.max(Hh,cols[c].reduce((s,x)=>s+Math.max(minH,x[1]*k),0)+gap*(cols[c].length-1));
 for(const c of ['L','C','R']){const arr=cols[c],used=arr.reduce((s,x)=>s+Math.max(minH,x[1]*k),0)+gap*(arr.length-1);let y=8+(Hh-used)/2;
  for(const [id,v] of arr){const n={key:c+':'+id,col:c,id,v,x:X[c],y,h:Math.max(minH,v*k)};n.o=n.i=(n.h-v*k)/2;node[n.key]=n;y+=n.h+gap}}
 const links=[...lk.values()].filter(l=>node[l.s]&&node[l.t]);
 [...links].sort((a,b)=>node[a.t].y-node[b.t].y).forEach(l=>{const n=node[l.s];l.y0=n.y+n.o+l.h*k/2;n.o+=l.h*k});
 [...links].sort((a,b)=>node[a.s].y-node[b.s].y).forEach(l=>{const n=node[l.t];l.y1=n.y+n.i+l.h*k/2;n.i+=l.h*k});
 const label=n=>n.id==='~donors'?'Other donors':n.id==='~recv'?'Other receivers':n.id==='~held'?'Held, not yet granted':F.V.causes[n.id]?F.V.causes[n.id].title:nameOf(n.id);
 const cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s,f1=v=>v.toFixed(1);
 const paths=links.map(l=>{const a=node[l.s],b=node[l.t],x0=a.x+nw,x1=b.x,mx=(x0+x1)/2,t=`${label(a)} → ${label(b)}: ${fmt(l.h)} h`;
  return`<path d="M${x0},${f1(l.y0)}C${mx},${f1(l.y0)} ${mx},${f1(l.y1)} ${x1},${f1(l.y1)}" stroke="${F.col[l.c]||'var(--mut)'}" stroke-width="${f1(Math.max(1.5,l.h*k))}"><title>${esc(t)}</title></path>`}).join('');
 const nodes=Object.values(node).map(n=>{const isCause=n.col==='C',fill=isCause?F.col[n.id]:n.id==='~held'?'var(--mut)':'var(--ink)',left=n.col==='L',lx=left?n.x-8:n.x+nw+8,two=n.h>=30,nm=esc(cut(label(n),isCause?28:22)),t=`${label(n)}: ${fmt(n.v)} h`;
  return`<g class="fnode"><rect x="${n.x}" y="${f1(n.y)}" width="${nw}" height="${f1(n.h)}" rx="3" fill="${fill}"><title>${esc(t)}</title></rect><text x="${lx}" y="${f1(n.y+n.h/2+(two?-3:4))}" text-anchor="${left?'end':'start'}"><tspan class="fl1">${nm}${two?'':' · '+esc(fmt(n.v))+' h'}</tspan>${two?`<tspan class="fl2" x="${lx}" dy="15">${esc(fmt(n.v))} h</tspan>`:''}<title>${esc(t)}</title></text></g>`}).join('');
 const sum=`${fmt(F.raised)} hours from ${F.donors.size} donors to ${Cm.length} causes: ${fmt(F.granted)} hours granted on, ${fmt(F.held)} hours still held.`;
 return`<p class="fskhint">Swipe the map sideways to follow the hours, or show it as a table.</p><div class="fsk"><svg viewBox="0 0 ${W} ${Math.ceil(Hh+16)}" role="img" aria-label="${esc(sum)}"><g class="flinks">${paths}</g>${nodes}</svg></div>
 <div class="legend">${F.all.filter(c=>c.raised>1e-9).map(c=>`<span><i style="background:${F.col[c.id]}"></i>${esc(c.title)}</span>`).join('')}${F.held>1e-9?'<span><i style="background:var(--mut)"></i>Held, not yet granted</span>':''}</div>`}
function fundTable(F){const agg=new Map(),add=(a,b,hh,k)=>{const key=a+'>'+b,o=agg.get(key)||{a,b,h:0,k,n:0};o.h+=hh;o.n++;agg.set(key,o)};
 F.inC.forEach(f=>add(f.from,f.to,f.h,1));F.out.forEach(f=>add(f.from,f.to,f.h,2));
 F.all.forEach(c=>{if(c.bal>1e-9)agg.set(c.id+'>held',{a:c.id,b:'held',h:c.bal,k:3,n:0})});
 const list=[...agg.values()].sort((x,y)=>(x.k-y.k)||(y.h-x.h));
 if(!list.length)return'<div class="empty">No gifts to causes yet.</div>';
 return`<div class="fscroll"><table class="ftab"><thead><tr><th>From</th><th>To</th><th class="r">Hours</th><th class="r">Transactions</th></tr></thead><tbody>${list.map(r=>`<tr><td>${fWho(F,r.a)}</td><td>${r.b==='held'?'Held by the cause, not yet granted':fWho(F,r.b)}</td><td class="r">${esc(fmt(r.h))}</td><td class="r">${r.n||'–'}</td></tr>`).join('')}</tbody></table></div>`}
function fundCard(c,F){const m=meM(),me=N.me&&N.me.addr,ne=Object.keys(c.endorsed).length,donors=Object.keys(c.donors).length,goal=c.goal||1,gp=Math.min(100,c.granted/goal*100),hp=Math.min(100-gp,c.bal/goal*100),ok=F.audit.get(c.id);
 const last=F.fl.filter(f=>f.to===c.id||f.from===c.id).at(-1),up=(c.updates||[]).at(-1);
 return`<article class="card fcamp" style="--cc:${F.col[c.id]}"><div class="fchead"><span class="fdot"></span><div><h3>${esc(c.title)}</h3><p class="note">${c.where?esc(c.where)+' · ':''}steward <button class="lnk" data-act="person" data-a="${esc(c.steward)}">${esc(nameOf(c.steward))}</button>${c.active?'':' · closed'}</p></div></div>
 <p class="fbig"><b>${esc(fmt(c.raised))} h</b> raised of a ${esc(fmt(goal))} h goal</p>
 <div class="fbar" role="img" aria-label="${esc(`${fmt(c.granted)} hours granted and ${fmt(c.bal)} hours held, of a ${fmt(goal)} hour goal`)}"><s class="g" style="width:${gp.toFixed(1)}%"></s>${c.bal>1e-9?`<s class="h ${gp>0?'gap':''}" style="width:${hp.toFixed(1)}%"></s>`:''}</div>
 <div class="fkey"><span><i class="g"></i>${esc(fmt(c.granted))} h granted</span><span><i class="h"></i>${esc(fmt(c.bal))} h held</span><span>${Math.round(Math.min(100,c.raised/goal*100))}% of goal</span></div>
 <ul class="fchk"><li class="${c.verified?'ok':'wait'}"><i>${c.verified?'✓':'◌'}</i> ${c.verified?`Verified by ${ne} endorsements`:`${ne} of ${ENDORSE_N} endorsements, cannot grant yet`}</li>
 <li class="${ok?'ok':'bad'}"><i>${ok?'✓':'✗'}</i> ${ok?'Books balance: raised = granted + held':'Books do not balance'}</li>
 <li><i>·</i> ${donors} donor${donors===1?'':'s'} · ${c.grants.length} grant${c.grants.length===1?'':'s'}${last?' · last movement '+esc(agoTxt(last.ts)):''}</li>${c.vhours?`<li><i>·</i> ${esc(fmt(c.vhours))} volunteer h confirmed · <a class="lnk" href="#funding/c/${esc(c.id)}">see who helped</a></li>`:''}</ul>
 ${up?`<p class="fupd"><b>Latest update</b> · ${esc(agoTxt(up.ts))}<br>${esc(up.text.length>150?up.text.slice(0,149)+'…':up.text)}</p>`:''}
 <div class="acts"><a class="btn ghost sm" href="#funding/c/${esc(c.id)}">Impact report</a><button class="btn ghost sm" data-act="trace" data-id="${esc(c.id)}">Trace every hour</button>${m&&c.active?`<button class="btn sm" data-act="give" data-to="${esc(c.id)}">Donate</button>`:''}${m&&!c.verified&&c.steward!==me&&!c.endorsed[me]&&trusted(m)?`<button class="btn ghost sm" data-act="endorse" data-id="${esc(c.id)}">Endorse</button>`:''}${m&&c.steward===me?`<button class="btn ghost sm" data-act="impact" data-id="${esc(c.id)}">Post an update</button>`:''}</div></article>`}
function fundFeed(F){const list=F.fl.slice(-30).reverse(),st=(UI.fs=UI.fs||{})[N.mode]||(UI.fs[N.mode]={seen:new Set(),init:false});
 const rows=list.map(f=>{const fresh=st.init&&!st.seen.has(f.id),toC=F.V.causes[f.to],sealed=f.blk!=null,conf=sealed?F.H-f.blk+1:0,kind=f.kind==='give'&&!toC?'Gift to a member':FKIND[f.kind]||'Transfer',id=f.tx||f.id;
  return`<li class="${fresh?'fresh':''}${sealed?'':' fpend'}"><div class="frow"><span class="hgt">${esc(fmt(f.h))} h</span><div><p><b>${esc(kind)}</b> · ${fWho(F,f.from)} → ${fWho(F,f.to)}</p>${f.note?`<p class="note">“${esc(f.note)}”</p>`:''}
  <ol class="flife"><li class="ok">Signed</li><li class="${sealed?'ok':'now'}">${sealed?`Sealed in <button class="lnk" data-act="block" data-h="${f.blk}">block #${f.blk}</button>`:'Waiting for a block'}</li><li class="${sealed?'ok':''}">${sealed?`${conf} confirmation${conf===1?'':'s'}`:'Not final yet'}</li><li class="${sealed?'ok':''}">${toC?'Held by the cause':'Delivered to '+esc(nameOf(f.to))}</li></ol></div>
  <span class="fwhen">${esc(ago(f.ts))}<br><code title="${esc(id)}">${esc(id.slice(0,8))}</code><br><button class="lnk" data-act="receipt" data-id="${esc(f.id)}">${f.kind==='grant'?'Record':'Receipt'}</button></span></div></li>`}).join('');
 list.forEach(f=>st.seen.add(f.id));st.init=true;
 return list.length?`<ul class="ffeed">${rows}</ul>`:'<div class="empty">No gifts or grants yet.</div>'}
function fundReceivers(F){const R=new Map();F.out.concat(F.direct).forEach(f=>{const r=R.get(f.to)||{a:f.to,h:0,from:new Set(),note:''};r.h+=f.h;r.from.add(f.from);if(f.note)r.note=f.note;R.set(f.to,r)});
 const list=[...R.values()].sort((a,b)=>b.h-a.h);if(!list.length)return'<div class="empty">No grants yet. A steward can grant once the cause is verified.</div>';
 return`<div class="fscroll"><table class="ftab"><thead><tr><th>Receiver</th><th class="r">Hours</th><th>From</th><th>Latest reason</th></tr></thead><tbody>${list.map(r=>`<tr><td>${fWho(F,r.a)}</td><td class="r">${esc(fmt(r.h))}</td><td>${[...r.from].map(a=>fWho(F,a)).join(' ')}</td><td>${esc(r.note)}</td></tr>`).join('')}</tbody></table></div>`}
function traceDlg(id){const F=fundModel(),c=F.V.causes[id];if(!c)return;let run=0;
 const rows=F.fl.filter(f=>f.to===id||f.from===id).map(f=>{const inn=f.to===id;run+=inn?f.h:-f.h;return{f,inn,run}});
 const grants=rows.filter(r=>!r.inn),fair=grants.every(r=>r.f.to!==c.steward&&F.V.members[r.f.to]),en=Object.keys(c.endorsed).map(a=>nameOf(a));
 const when=ts=>new Date(ts).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
 openDlg(`<h2>Trace: ${esc(c.title)}</h2><p class="note">Every hour in and out of this cause, in ledger order. Each line is a transaction signed by its sender and checked by every browser on the network.</p>
 ${rows.length?`<div class="fscroll"><table class="ftab"><thead><tr><th>When</th><th>Movement</th><th class="r">In</th><th class="r">Out</th><th class="r">Balance</th><th>Proof</th></tr></thead><tbody>${rows.map(({f,inn,run})=>`<tr><td>${esc(when(f.ts))}</td><td>${inn?`${esc(FKIND[f.kind]||'Gift')} from ${esc(nameOf(f.from))}`:`Grant to ${esc(nameOf(f.to))}: ${esc(f.note)}`}</td><td class="r">${inn?esc(fmt(f.h)):''}</td><td class="r">${inn?'':esc(fmt(f.h))}</td><td class="r">${esc(fmt(run))}</td><td>${f.blk!=null?`block #${f.blk}`:'waiting'} · <button class="lnk" data-act="receipt" data-id="${esc(f.id)}">${esc(rcptNo(f))}</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Nothing has moved yet.</div>'}
 <ul class="fchk"><li class="${Math.abs(run-c.bal)<1e-6?'ok':'bad'}"><i>${Math.abs(run-c.bal)<1e-6?'✓':'✗'}</i> The statement ends at ${esc(fmt(run))} h; the ledger shows ${esc(fmt(c.bal))} h held</li>
 <li class="${c.verified?'ok':'wait'}"><i>${c.verified?'✓':'◌'}</i> ${en.length?'Endorsed by '+esc(en.join(', ')):'No endorsements yet'}${c.verified?'':` (${ENDORSE_N} needed before grants)`}</li>
 <li class="${fair?'ok':'bad'}"><i>${fair?'✓':'✗'}</i> ${grants.length?`${grants.length===1?'The grant':`All ${grants.length} grants`} went to ${grants.length===1?'a member':'members'} other than the steward`:'No grants yet'}</li></ul>`,async()=>{},null,'Close',true)}
// ================= receipts and impact reports =================
// Hours are interchangeable, so the ledger follows them first in, first out: each grant draws on the oldest hours a cause still holds.
function fifo(F,id){const q=[],alloc={},waits=[];
 for(const f of F.fl){
  if(f.to===id){q.push({f,rem:f.h});alloc[f.id]=[]}
  else if(f.from===id&&f.kind==='grant'){let need=f.h;
   while(need>1e-9&&q.length){const lot=q[0],take=Math.min(lot.rem,need);lot.rem-=take;need-=take;alloc[lot.f.id].push({g:f,h:take});waits.push([take,Math.max(0,f.ts-lot.f.ts)]);if(lot.rem<1e-9)q.shift()}}}
 const held={};q.forEach(l=>held[l.f.id]=l.rem);
 const wh=waits.reduce((s,w)=>s+w[0],0);
 return{alloc,held,avgWait:wh?waits.reduce((s,w)=>s+w[0]*w[1],0)/wh:null}}
const findFlow=id=>N.view.flows.find(f=>f.id===id)||N.view.flows.find(f=>f.tx===id);
const rcptNo=f=>{const s=String(f.id||'').replace(/[^0-9a-f]/g,'').toUpperCase();return'BB-'+s.slice(0,4)+'-'+s.slice(4,8)+'-'+s.slice(8,12)};
const shareUrl=h=>location.href.split('#')[0]+'#'+h;
const fileSlug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'barterbloc';
const flowKind=(F,f)=>f.kind==='give'&&!F.V.causes[f.to]?'Gift to a member':FKIND[f.kind]||'Transfer';
const fineTxt=many=>`Time credits are not money and have no cash value. ${many?'These are records of gifts':'This is a record of a gift'} on the ${BRANDS[brandId()].name} ledger, not ${many?'tax receipts':'a tax receipt'}.`;
const dLong=ts=>new Date(ts).toLocaleString([],{dateStyle:'long',timeStyle:'short'});
// Proof for one transaction, checked again here rather than trusted: its signature, and the block that holds it.
const proofs=new Map();
function proofKey(id){const h=N.state.txIndex[id],b=h!=null?N.best.find(x=>x.height===h):null;return{b,key:id+'@'+(b?b.hash:'pool')}}
async function txProof(id){const{b,key}=proofKey(id);if(proofs.has(key))return proofs.get(key);
 const tx=b?b.txs.find(t=>t.id===id):N.pool.get(id);if(!tx)return null;let sig=false,hashOk=false;
 try{const body={type:tx.type,from:tx.from,pub:{x:tx.pub.x,y:tx.pub.y},data:tx.data,ts:tx.ts,nonce:tx.nonce},msg=canon(body);sig=(await addrOf(body.pub))===tx.from&&(await sha(msg+tx.sig))===tx.id&&await verifySig(body.pub,msg,tx.sig)}catch(e){sig=false}
 if(b){try{hashOk=(await hdr(b,await rootOf(b.txs)))===b.hash}catch(e){hashOk=false}}
 const r={tx,b,sig,hashOk};if(b)proofs.set(key,r);return r}
function proofHtml(f,p){if(!p)return'<ul class="fchk"><li class="bad"><i>✗</i> The signed transaction is not in this browser’s copy of the ledger.</li></ul>';
 const H=(N.best.at(-1)||{height:0}).height,signer=p.tx.from,settle=f.kind==='sale'||f.kind==='event';
 return`<ul class="fchk"><li class="${p.sig?'ok':'bad'}"><i>${p.sig?'✓':'✗'}</i> ${p.sig?`Signature valid: signed with the key of ${esc(nameOf(signer))}${settle?(f.kind==='sale'?', which settled the sale':', at check-in'):''}`:'The signature does not check out'}</li>
 ${p.b?`<li class="${p.hashOk?'ok':'bad'}"><i>${p.hashOk?'✓':'✗'}</i> ${p.hashOk?`Block #${p.b.height} recomputed in this browser: its hash matches and covers this transaction`:`Block #${p.b.height} does not match its hash`}</li>
 <li class="ok"><i>✓</i> On the longest valid chain, <span id="rconf">${H-p.b.height+1} block${H-p.b.height+1===1?'':'s'} deep</span></li>`:'<li class="wait"><i>◌</i> Not in a block yet. This receipt updates by itself when one seals it.</li>'}</ul>
 <dl class="rgrid rsm"><dt>Transaction</dt><dd><code class="rid">${esc(p.tx.id)}</code></dd><dt>Signed by</dt><dd><code class="rid">${esc(signer)}</code></dd>${p.b?`<dt>Block hash</dt><dd><code class="rid">${esc(p.b.hash)}</code></dd><dt>Sealed</dt><dd>${esc(dLong(p.b.ts))}</dd>`:''}</dl>`}
function receiptDlg(id,keep){const f=findFlow(id);if(!f){toast('That receipt is not on this ledger yet','err');return}
 const F=fundModel(),V=F.V,C=V.causes[f.to],G=f.kind==='grant',src=G?V.causes[f.from]:null,B=BRANDS[brandId()],live=N.mode==='live';
 const H=F.H,sealed=f.blk!=null,conf=sealed?H-f.blk+1:0,title=G?'Grant record':C?'Donation receipt':'Gift receipt',txid=f.tx||f.id;
 const who=a=>{const c=V.causes[a];if(c)return`<b>${esc(c.title)}</b><br><small>A cause stewarded by ${esc(nameOf(c.steward))}${c.verified?' · verified':` · ${Object.keys(c.endorsed).length} of ${ENDORSE_N} endorsements`}</small>`;return`<b>${esc(nameOf(a))}</b><br><small><code>${esc(short(a))}</code></small>`};
 const what=f.kind==='sale'?`Hours from a charity sale of “${esc(f.note)}”`:f.kind==='event'?`A place at “${esc(f.note)}”`:f.note?`“${esc(f.note)}”`:'';
 let went='';
 if(C){const P=fifo(F,C.id),al=P.alloc[f.id]||[],left=P.held[f.id]||0;
  went=`<h3>Where these hours went</h3><p class="note">Hours are interchangeable, so the ledger follows them first in, first out: each grant draws on the oldest hours the cause holds.</p>
  <ul class="rwent">${al.map(x=>`<li><b>${esc(fmt(x.h))} h</b> to ${esc(nameOf(x.g.to))}: “${esc(x.g.note)}” · ${x.g.blk!=null?'block #'+x.g.blk:'waiting for a block'}</li>`).join('')}${left>1e-9?`<li><b>${esc(fmt(left))} h</b> still held by the cause${C.verified?' for its next grants':`, which can grant once it has ${ENDORSE_N} endorsements`}</li>`:''}</ul>`}
 else if(G&&src){const P=fifo(F,src.id),from=[];Object.entries(P.alloc).forEach(([lot,arr])=>arr.forEach(x=>{if(x.g.id===f.id){const l=F.fl.find(y=>y.id===lot);if(l)from.push({a:l.from,h:x.h})}}));
  went=`<h3>Where these hours came from</h3><p class="note">Followed first in, first out through the cause’s gifts.</p><ul class="rwent">${from.map(x=>`<li><b>${esc(fmt(x.h))} h</b> given by ${esc(nameOf(x.a))}</li>`).join('')||'<li>Not traceable to a single gift.</li>'}</ul>`}
 const imp=C||src;
 const st=keep&&dlg.open?dlg.scrollTop:0;
 openDlg(`<div class="rcpt"><div class="rhead" tabindex="-1"><div class="rbrand">${logo(B.rx)}<b>${esc(B.name)}</b></div><div class="rno"><small>${title}</small><b>${esc(rcptNo(f))}</b></div></div>
 <p class="ramt"><b>${esc(fmt(f.h))}</b>hour${f.h===1?'':'s'} of time credit</p>
 <p class="rstat ${sealed?'ok':'wait'}"><i>${sealed?'✓':'◌'}</i> ${sealed?`Sealed in block #${f.blk}`:'Signed, waiting for a block'}</p>
 <dl class="rgrid"><dt>Date</dt><dd>${esc(dLong(f.ts))}</dd><dt>${G?'Granted by':'From'}</dt><dd>${who(f.from)}</dd><dt>${G?'Granted to':'To'}</dt><dd>${who(f.to)}</dd><dt>Type</dt><dd>${esc(flowKind(F,f))}</dd>${what?`<dt>${G?'For':'Note'}</dt><dd>${what}</dd>`:''}</dl>
 <h3>Proof from the ledger</h3><div id="rproof" data-id="${esc(f.id)}"><p class="note">Checking the signature in this browser…</p></div>
 ${went}
 <p class="note rfine">${esc(fineTxt())} ${live?'Anyone can check it with the link below, without an account.':'This is sandbox demo data, kept in this browser only.'}</p>
 <div class="acts noprint"><button type="button" class="btn ghost sm" data-act="print">Print or save as PDF</button><button type="button" class="btn ghost sm" data-act="copylink" data-u="${esc(shareUrl('funding/r/'+f.id))}">Copy link</button>${imp?`<button type="button" class="btn ghost sm" data-act="go" data-go="funding/c/${esc(imp.id)}">Impact report</button>`:''}</div></div>`,async()=>{},null,'Close',true);
 if(!keep){const hd=dlg.querySelector('.rhead');if(hd)hd.focus({preventScroll:true})}dlg.scrollTop=keep?st:0;
 txProof(txid).then(p=>{const e=$('#rproof');if(e&&e.dataset.id===f.id)e.innerHTML=proofHtml(f,p)});
 const blk0=f.blk;
 dlg.live=()=>{const g=findFlow(id);if(!g){dlg.live=null;return}if(g.blk!==blk0){receiptDlg(id,true);return}
  const e=$('#rconf');if(e&&g.blk!=null){const n=(N.best.at(-1)||{height:0}).height-g.blk+1;e.textContent=n+' block'+(n===1?'':'s')+' deep'}}}
function openFromHash(){const s=subRoute();if(!s||s.k!=='r'||dlg.open)return;
 if(findFlow(s.id))receiptDlg(s.id);else if(UI.rMiss!==s.id&&!N.loading&&N.best.length){UI.rMiss=s.id;toast('That receipt is not on this ledger','err')}}
function myGiving(F){const m=meM();if(!m)return'';const a=m.addr,yr=new Date().getFullYear(),isC=x=>!!F.V.causes[x],sum=l=>l.reduce((s,f)=>s+f.h,0);
 const mine=F.fl.filter(f=>f.from===a||f.to===a),gave=mine.filter(f=>f.from===a),got=sum(mine.filter(f=>f.to===a));
 if(!mine.length)return`<section class="card fmine"><h2>Your receipts</h2><p class="note">Every gift you make gets a receipt with its proof from the ledger. Donate to a cause and it appears here.</p></section>`;
 const nc=new Set(gave.filter(f=>isC(f.to)).map(f=>f.to)).size,list=mine.slice(-8).reverse();
 return`<section class="card fmine"><div class="fmaphead"><div><h2>Your receipts</h2><p class="note">As ${esc(m.name)}. Each receipt carries its proof from the ledger.</p></div><div class="acts"><button class="btn ghost sm" data-act="stmt">Giving statement</button><button class="btn ghost sm" data-act="csvme">Download CSV</button></div></div>
 <div class="kv sm fmkv"><div><b>${esc(fmt(sum(gave.filter(f=>new Date(f.ts).getFullYear()===yr))))} h</b>given in ${yr}</div><div><b>${esc(fmt(sum(gave)))} h</b>given in all</div><div><b>${nc}</b>cause${nc===1?'':'s'} supported</div>${got?`<div><b>${esc(fmt(got))} h</b>received</div>`:''}</div>
 <ul class="fmlist">${list.map(f=>{const out=f.from===a;return`<li><span class="fmh">${esc(fmt(f.h))} h</span><span><b>${out?'Given to':'Received from'} ${esc(nameOrCause(out?f.to:f.from))}</b><small>${esc(flowKind(F,f))} · ${esc(new Date(f.ts).toLocaleDateString())} · ${f.blk!=null?'block #'+f.blk:'waiting for a block'}</small></span><button class="btn ghost sm" data-act="receipt" data-id="${esc(f.id)}">${out?'Receipt':'Record'}</button></li>`}).join('')}</ul>
 ${mine.length>8?`<p class="note">The latest 8 of ${mine.length}. The giving statement lists every gift.</p>`:''}</section>`}
function stmtDlg(){const m=meM();if(!m)return;const F=fundModel(),a=m.addr,gave=F.fl.filter(f=>f.from===a),B=BRANDS[brandId()],by=new Map();
 gave.forEach(f=>{const y=new Date(f.ts).getFullYear();if(!by.has(y))by.set(y,[]);by.get(y).push(f)});
 const years=[...by.keys()].sort((x,y)=>y-x);
 openDlg(`<div class="rcpt"><div class="rhead" tabindex="-1"><div class="rbrand">${logo(B.rx)}<b>${esc(B.name)}</b></div><div class="rno"><small>Giving statement</small><b>${esc(m.name)}</b></div></div>
 <p class="note">Every gift made from this identity (<code>${esc(short(a))}</code>), as the ledger records it. Issued ${esc(dLong(Date.now()))}.</p>
 ${years.length?years.map(y=>{const L=by.get(y);return`<h3>${y}: ${esc(fmt(L.reduce((s,f)=>s+f.h,0)))} h in ${L.length} gift${L.length===1?'':'s'}</h3><div class="fscroll"><table class="ftab"><thead><tr><th>Date</th><th>Receipt</th><th>To</th><th class="r">Hours</th><th>Block</th></tr></thead><tbody>${L.map(f=>`<tr><td>${esc(new Date(f.ts).toLocaleDateString())}</td><td><button class="lnk" data-act="receipt" data-id="${esc(f.id)}">${esc(rcptNo(f))}</button></td><td>${esc(nameOrCause(f.to))}</td><td class="r">${esc(fmt(f.h))}</td><td>${f.blk!=null?'#'+f.blk:'waiting'}</td></tr>`).join('')}</tbody></table></div>`}).join(''):'<div class="empty">No gifts yet.</div>'}
 <p class="note rfine">${esc(fineTxt(true))}</p><div class="acts noprint"><button type="button" class="btn ghost sm" data-act="print">Print or save as PDF</button><button type="button" class="btn ghost sm" data-act="csvme">Download CSV</button></div></div>`,async()=>{},null,'Close',true);
 {const hd=dlg.querySelector('.rhead');if(hd)hd.focus({preventScroll:true});dlg.scrollTop=0}}
function csvDl(name,rows){const cell=v=>{let s=v==null?'':String(v);if(typeof v!=='number'&&/^[=+\-@\t\r]/.test(s))s="'"+s;return/[",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
const r2=v=>Math.round(v*100)/100,csvTime=ts=>{const d=new Date(ts),p=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`};
function csvMine(){const m=meM();if(!m)return;const F=fundModel(),a=m.addr;
 csvDl(fileSlug(m.name)+'-receipts.csv',[['Date','Receipt','Direction','Type','From','To','Hours','Note','Block','Transaction'],...F.fl.filter(f=>f.from===a||f.to===a).map(f=>[csvTime(f.ts),rcptNo(f),f.from===a?'Given':'Received',flowKind(F,f),nameOrCause(f.from),nameOrCause(f.to),f.h,f.note||'',f.blk!=null?f.blk:'waiting',f.tx||f.id])])}
function csvCause(id){const F=fundModel(),c=F.V.causes[id];if(!c)return;let run=0;
 csvDl(fileSlug(c.title)+'-statement.csv',[['Date','Receipt','Movement','From','To','Hours in','Hours out','Balance','Note','Block','Transaction'],...F.fl.filter(f=>f.to===id||(f.from===id&&f.kind==='grant')).map(f=>{const inn=f.to===id;run+=inn?f.h:-f.h;
  return[csvTime(f.ts),rcptNo(f),inn?FKIND[f.kind]||'Gift':'Grant',nameOrCause(f.from),nameOrCause(f.to),inn?f.h:'',inn?'':f.h,r2(run),f.note||'',f.blk!=null?f.blk:'waiting',f.tx||f.id]})])}
function impactUpDlg(id){const C=N.view.causes[id];if(!C||!isMe(C.steward))return;
 openDlg(`<h2>Post an impact update</h2><p class="note">Tell donors what their hours made possible. Updates are signed by you and kept on the ledger for good. Donors see them in their bell. The ledger checks hours; your words and numbers are shown as reported by you.</p>
 <label class="f">What happened<textarea name="text" maxlength="400" placeholder="Packed 40 first-aid kits and trained two classes at Mathare Primary."></textarea></label>
 <label class="f">New people reached by this work (optional)<input name="people" type="number" min="0" max="100000" step="1" inputmode="numeric"></label>`,async fd=>{const p=fv(fd,'people'),d={cause:id,text:fv(fd,'text')};if(p!=='')d.people=Math.round(Number(p));const tx=await act('IMPACT',d);if(!tx)return false;toast('Update posted. Donors will see it.')},null,'Post update')}
const niceStep=v=>{const p=10**Math.floor(Math.log10(v||1)),m=v/p;return(m<=1?1:m<=2?2:m<=5?5:10)*p};
// Cumulative hours after each movement: solid = granted on, hatched = still held, so the top edge is all hours raised.
function impactChart(c,rows,col){
 if(!rows.length)return'<div class="empty">Nothing has moved yet. The chart fills in with the first gift.</div>';
 const n=rows.length;let R=0,G=0;const pts=rows.map(f=>{if(f.to===c.id)R+=f.h;else G+=f.h;return{f,R,G}});
 const mw=$('#main'),W=Math.round(Math.min(720,Math.max(300,(mw?mw.clientWidth:760)-42))),narrow=W<480;
 const ml=narrow?34:42,mr=narrow?78:104,mt=14,mb=30,pw=W-ml-mr,Hh=narrow?200:230,ph=Hh-mt-mb;
 const step=niceStep(Math.max(c.goal,R)*1.08/5),ymax=Math.ceil(Math.max(c.goal,R)*1.08/step)*step;
 const x=i=>ml+i/n*pw,y=v=>mt+ph-v/ymax*ph,f1=v=>v.toFixed(1);
 let gTop='',rTop='';pts.forEach((p,k)=>{gTop+=`L${f1(x(k))},${f1(y(p.G))}L${f1(x(k+1))},${f1(y(p.G))}`;rTop+=`L${f1(x(k))},${f1(y(p.R))}L${f1(x(k+1))},${f1(y(p.R))}`});
 const o=`M${f1(x(0))},${f1(y(0))}`,gBack=pts.map((p,k)=>`L${f1(x(k+1))},${f1(y(p.G))}L${f1(x(k))},${f1(y(p.G))}`).reverse().join('');
 const ticks=[];for(let v=0;v<=ymax+1e-9;v+=step)ticks.push(v);
 const grid=ticks.map(v=>`<line x1="${ml}" x2="${ml+pw}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text x="${ml-6}" y="${f1(y(v)+4)}" text-anchor="end">${esc(fmt(v))}${v?' h':''}</text>`).join('');
 let yR=y(R),yG=y(G);if(yG-yR<16)yG=Math.min(mt+ph-2,yR+16);if(yG-yR<16)yR=yG-16;
 const d=ts=>new Date(ts).toLocaleDateString([],{month:'short',day:'numeric'});
 const hits=pts.map((p,k)=>{const f=p.f,inn=f.to===c.id,t=`#${k+1} · ${d(f.ts)} · ${inn?(FKIND[f.kind]||'Gift')+' from '+nameOf(f.from)+', +':'Grant to '+nameOf(f.to)+', −'}${fmt(f.h)} h · raised ${fmt(p.R)} h, granted ${fmt(p.G)} h, held ${fmt(p.R-p.G)} h`;return`<rect class="hit" x="${f1(x(k))}" y="${mt}" width="${f1(Math.max(1,pw/n))}" height="${ph}"><title>${esc(t)}</title></rect>`}).join('');
 const goal=c.goal&&c.goal<=ymax?`<line class="igoal" x1="${ml}" x2="${ml+pw}" y1="${f1(y(c.goal))}" y2="${f1(y(c.goal))}"/><text class="ilab" x="${ml+6}" y="${f1(y(c.goal)-6)}">Goal ${esc(fmt(c.goal))} h</text>`:'';
 const sum=`${fmt(R)} hours raised in ${pts.filter(p=>p.f.to===c.id).length} gifts, ${fmt(G)} granted on and ${fmt(R-G)} held, against a goal of ${fmt(c.goal)} hours.`;
 return`<svg viewBox="0 0 ${W} ${Hh}" width="${W}" role="img" aria-label="${esc(sum)}" style="--cc:${col}"><defs><pattern id="ihatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" style="fill:${col};fill-opacity:.3"/><rect width="2.5" height="6" style="fill:${col}"/></pattern></defs>
 <g class="igrid">${grid}</g><path d="${o}${rTop}${gBack}Z" style="fill:url(#ihatch)"/><path d="${o}${gTop}L${f1(x(n))},${f1(y(0))}Z" style="fill:${col}"/>
 <path d="${o}${gTop}" class="isep"/><path d="${o}${rTop}" class="itop" style="stroke:${col}"/><line class="ibase" x1="${ml}" x2="${ml+pw}" y1="${f1(y(0))}" y2="${f1(y(0))}"/>${goal}
 <text class="ilab" x="${ml+pw+8}" y="${f1(yR+4)}">Raised ${esc(fmt(R))} h</text><text class="ilab" x="${ml+pw+8}" y="${f1(yG+4)}">Granted ${esc(fmt(G))} h</text>
 <text x="${ml}" y="${Hh-8}">${esc(d(rows[0].ts))}</text><text x="${ml+pw}" y="${Hh-8}" text-anchor="end">${esc(d(rows[n-1].ts))}</text>${narrow?'':`<text x="${f1(ml+pw/2)}" y="${Hh-8}" text-anchor="middle">Gifts and grants, in ledger order</text>`}
 ${hits}</svg>`}
let sigRun=0;
async function sigSweep(ids){const run=++sigRun;let ok=0,bad=0;for(const id of ids){const p=await txProof(id);if(run!==sigRun)return;if(!p)continue;if(p.sig&&(!p.b||p.hashOk))ok++;else bad++}
 const e=$('#isig');if(e){e.className=bad?'bad':'ok';e.innerHTML=sigLine(ok,bad)}}
const sigLine=(ok,bad)=>bad?`<i>✗</i> ${bad} of ${ok+bad} signatures failed the check`:`<i>✓</i> All ${ok} signatures, and the blocks that hold them, checked again in this browser`;
function viewImpact(id){const F=fundModel(),c=F.V.causes[id],m=meM(),me=N.me&&N.me.addr,col=F.col[id]||'var(--mut)',live=N.mode==='live',tip=F.tip;
 const rows=F.fl.filter(f=>f.to===id||(f.from===id&&f.kind==='grant')),ins=rows.filter(f=>f.to===id),outs=rows.filter(f=>f.from===id);
 const P=fifo(F,id),ok=F.audit.get(id),ne=Object.keys(c.endorsed).length,ups=(c.updates||[]).slice().reverse();
 const donors=new Map();ins.forEach(f=>{const o=donors.get(f.from)||{a:f.from,h:0,n:0};o.h+=f.h;o.n++;donors.set(f.from,o)});
 const recv=new Map();outs.forEach(f=>{const o=recv.get(f.to)||{a:f.to,h:0,g:[]};o.h+=f.h;o.g.push(f);recv.set(f.to,o)});
 const people=ups.reduce((s,u)=>s+(u.people||0),0),rep=[...donors.values()].filter(x=>x.n>1).length,goal=c.goal||1;
 const dt=ts=>new Date(ts).toLocaleDateString([],{dateStyle:'medium'}),wait=P.avgWait==null?null:P.avgWait<60e3?'< 1 min':dur(P.avgWait);
 let h=connecting()+`<div class="ibar noprint"><a class="lnk" href="#funding">← Funding tracker</a><div class="acts"><button class="btn ghost sm" data-act="print">Print or save as PDF</button><button class="btn ghost sm" data-act="copylink" data-u="${esc(shareUrl('funding/c/'+id))}">Copy link</button><button class="btn ghost sm" data-act="csvcause" data-id="${esc(id)}">Download CSV</button>${m&&me===c.steward?`<button class="btn sea sm" data-act="impact" data-id="${esc(id)}">Post an update</button>`:''}${m&&c.active?`<button class="btn sm" data-act="give" data-to="${esc(id)}">Donate</button>`:''}</div></div>`;
 h+=`<section class="card ihead" style="--cc:${col}"><p class="ieye"><span class="fdot"></span>Impact report${live?'':' · sandbox demo data'}</p><h2>${esc(c.title)}</h2>${c.desc?`<p>${esc(c.desc)}</p>`:''}
 <p class="note">${esc([c.where,regionName(c.country)].filter(Boolean).join(', '))}${c.where||c.country?' · ':''}Steward ${fWho(F,c.steward)} · started ${esc(dt(c.created))} ${c.verified?'<span class="badge v">Verified</span>':`<span class="badge">${ne} of ${ENDORSE_N} endorsements</span>`}${c.active?'':' <span class="badge">Closed</span>'}</p>
 <p class="note">Figures as of ${tip?`block #${tip.height}, sealed ${esc(agoTxt(tip.ts))}`:'an empty ledger'}${F.pending.length?`, with ${F.pending.length} movement${F.pending.length===1?'':'s'} still waiting for a block`:''}.</p></section>`;
 const tiles=[[fmt(c.raised)+' h','raised',`${Math.round(c.raised/goal*100)}% of the ${fmt(goal)} h goal`,''],
  [fmt(c.granted)+' h','granted to receivers',c.raised?`${Math.round(c.granted/c.raised*100)}% of what was raised`:'nothing raised yet',''],
  [String(recv.size),`member${recv.size===1?'':'s'} helped`,outs.length?`${outs.length} grant${outs.length===1?'':'s'}, ${fmt(c.granted/outs.length)} h on average`:'no grants yet',''],
  [String(donors.size),`donor${donors.size===1?'':'s'}`,rep?`${rep} gave more than once`:`${ins.length} gift${ins.length===1?'':'s'} in all`,''],
  [wait||'–','from gift to grant',wait?'average wait, first in, first out':'no grants yet','']];
 if(people)tiles.push([people.toLocaleString(),'people reached','reported by the steward','rep']);
 h+=`<div class="ftiles">${tiles.map(([n,l,s,k])=>`<div class="card ftile ${k}"><b>${esc(n)}</b><span>${esc(l)}</span><small>${esc(s)}</small></div>`).join('')}</div>`;
 h+=`<section class="card ichart" style="--cc:${col}"><h2>Hours raised and granted</h2><p class="note">Each step is one gift or grant, in ledger order. Point at a step for its details, or see the full statement below.</p>
 <div class="fkey"><span><i class="g"></i>Granted to receivers</span><span><i class="h"></i>Held by the cause</span>${c.goal?'<span><i class="gl"></i>Goal</span>':''}</div>${impactChart(c,rows,col)}</section>`;
 const rl=[...recv.values()].sort((a,b)=>b.h-a.h),base=c.raised||1,pc=v=>Math.max(1.5,v/base*100).toFixed(1);
 const bars=rl.length||c.bal>1e-9?`<ul class="ibars">${rl.map(r=>`<li><span class="inm">${fWho(F,r.a)}</span><i><s style="width:${pc(r.h)}%"></s></i><b>${esc(fmt(r.h))} h</b><small>${r.g.map(g=>`“${esc(g.note)}”`).join(' ')}</small></li>`).join('')}${c.bal>1e-9?`<li class="held"><span class="inm">Still held</span><i><s style="width:${pc(c.bal)}%"></s></i><b>${esc(fmt(c.bal))} h</b><small>Kept by the cause for future grants. ${c.verified?'Ready to grant.':`Grants start after ${ENDORSE_N} endorsements.`}</small></li>`:''}</ul>`:'<div class="empty">No grants yet.</div>';
 const upl=ups.length?`<ol class="iups">${ups.map(u=>{const hb=N.state.txIndex[u.id];return`<li><time>${esc(dt(u.ts))}</time><p>${esc(u.text)}</p><small>${u.people?`${esc(u.people.toLocaleString())} people reached · `:''}reported by the steward · ${hb!=null?'block #'+hb:'waiting for a block'}</small></li>`}).join('')}</ol>`:`<div class="empty">No updates yet.${m&&me===c.steward?' Tell donors what their hours made possible.':''}</div>`;
 h+=`<div class="cols icols" style="--cc:${col}"><section class="card"><h2>Where the hours went</h2><p class="note">Every grant names a member and says what it was for. Bars show each share of the ${esc(fmt(c.raised))} h raised.</p>${bars}</section>
 <section class="card"><h2>Updates from the steward</h2><p class="note">In ${esc(nameOf(c.steward))}’s own words, signed and kept on the ledger. The ledger checks the hours, not these reports.</p>${upl}</section></div>`;
 const dl=[...donors.values()].sort((a,b)=>b.h-a.h),ids=[...new Set([c.id,...rows.map(f=>f.tx||f.id),...(c.updates||[]).map(u=>u.id)])];
 const sealedN=rows.filter(f=>f.blk!=null).length,fair=outs.every(f=>f.to!==c.steward&&F.V.members[f.to]);
 const cached=ids.map(i=>proofs.get(proofKey(i).key)),done=cached.every(Boolean),bad=done?cached.filter(p=>!(p.sig&&p.hashOk)).length:0;
 h+=causeVol(id,F);
 h+=`<div class="cols icols"><section class="card"><h2>Who gave</h2><p class="note">${donors.size} donor${donors.size===1?'':'s'}, ${ins.length} gift${ins.length===1?'':'s'}. Every name links to a member’s public record.</p>${dl.length?`<ul class="idon">${dl.slice(0,40).map(x=>`<li>${fWho(F,x.a)}<span>${esc(fmt(x.h))} h${x.n>1?` · ${x.n} gifts`:''}</span></li>`).join('')}</ul>${dl.length>40?`<p class="note">And ${dl.length-40} more in the statement below.</p>`:''}`:'<div class="empty">No gifts yet.</div>'}</section>
 <section class="card"><h2>Checks anyone can repeat</h2><ul class="fchk ichk">
 <li class="${ok?'ok':'bad'}"><i>${ok?'✓':'✗'}</i> ${ok?`Books balance: ${esc(fmt(c.raised))} h raised = ${esc(fmt(c.granted))} h granted + ${esc(fmt(c.bal))} h held`:'The books do not balance'}</li>
 <li class="${c.verified?'ok':'wait'}"><i>${c.verified?'✓':'◌'}</i> ${ne?'Endorsed by '+esc(Object.keys(c.endorsed).map(nameOf).join(', ')):'No endorsements yet'}${c.verified?'':` (${ENDORSE_N} needed before grants)`}</li>
 <li class="${fair?'ok':'bad'}"><i>${fair?'✓':'✗'}</i> ${outs.length?`${outs.length===1?'The grant':`All ${outs.length} grants`} went to member${outs.length===1?'':'s'} other than the steward`:'No grants yet'}</li>
 <li class="${sealedN===rows.length?'ok':'wait'}"><i>${sealedN===rows.length?'✓':'◌'}</i> ${sealedN} of ${rows.length} movement${rows.length===1?'':'s'} sealed in blocks</li>
 <li id="isig" class="${done?(bad?'bad':'ok'):'wait'}">${done?sigLine(ids.length-bad,bad):`<i>◌</i> Checking ${ids.length} signatures in this browser…`}</li></ul></section></div>`;
 if(!done)setTimeout(()=>sigSweep(ids),0);
 let run=0;
 h+=`<section class="card istmt"><div class="fmaphead"><div><h2>Full statement</h2><p class="note">Every hour in and out, in ledger order. Open any receipt for its proof.</p></div><button class="btn ghost sm noprint" data-act="csvcause" data-id="${esc(id)}">Download CSV</button></div>${rows.length?`<div class="fscroll"><table class="ftab"><thead><tr><th>When</th><th>Movement</th><th class="r">In</th><th class="r">Out</th><th class="r">Balance</th><th>Block</th><th>Receipt</th></tr></thead><tbody>${rows.map(f=>{const inn=f.to===id;run+=inn?f.h:-f.h;return`<tr><td>${esc(dt(f.ts))}</td><td>${inn?`${esc(FKIND[f.kind]||'Gift')} from ${esc(nameOf(f.from))}`:`Grant to ${esc(nameOf(f.to))}: ${esc(f.note)}`}</td><td class="r">${inn?esc(fmt(f.h)):''}</td><td class="r">${inn?'':esc(fmt(f.h))}</td><td class="r">${esc(fmt(r2(run)))}</td><td>${f.blk!=null?'#'+f.blk:'waiting'}</td><td><button class="lnk" data-act="receipt" data-id="${esc(f.id)}">${esc(rcptNo(f))}</button></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Nothing has moved yet.</div>'}</section>`;
 h+=`<p class="note ifoot">Generated by ${esc(BRANDS[brandId()].name)} from ${tip?`block #${tip.height} (${esc(tip.hash.slice(0,16))}…)`:'an empty ledger'} on ${esc(dLong(Date.now()))}. Every figure in hours is recomputed in this browser from signed transactions, and anyone can check them in the Ledger. Updates and people counts are reported by the steward. Time credits are not money, and this is not a financial statement.</p>`;
 return h}
// ================= volunteer hours and company teams =================
// Volunteer hours are time given to a cause directly, in person or online. A cause's steward confirms them, and they never change anyone's time balance.
const dayTxt=ts=>new Date(ts).toLocaleDateString([],{dateStyle:'medium'});
const yearOf=ts=>new Date(ts).getFullYear();
const initials=s=>String(s).split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('');
const vsum=l=>l.reduce((s,x)=>s+x.hours,0);
function canCheck(L,a,V){const C=V.causes[L.cause];if(!C||!a||L.status!=='pending'||L.by===a)return false;return L.by===C.steward?!!C.endorsed[a]:C.steward===a}
const myTeams=a=>Object.values(N.view.companies).filter(c=>c.members[a]);
function vBadge(L,V){const C=V.causes[L.cause];
 if(L.status==='verified')return`<span class="vb ok" title="Confirmed by ${esc(nameOf(L.checker))}">✓ Confirmed</span>`;
 if(L.status==='declined')return`<span class="vb no" title="${esc(L.note?'Declined: '+L.note:'Declined')}">✗ Declined</span>`;
 return`<span class="vb wait">◌ ${C&&L.by===C.steward?'Waiting for an endorser':'Waiting for the steward'}</span>`}
function vRow(L,V,o){o=o||{};const C=V.causes[L.cause],co=L.company&&V.companies[L.company],can=canCheck(L,N.me&&N.me.addr,V);
 return`<li class="vrow ${L.status}"><span class="fmh">${esc(fmt(L.hours))} h</span><span><b>${o.noWho?'':esc(nameOf(L.by))+': '}${esc(L.task)}</b><small>${esc(dayTxt(L.day))}${o.noCause?'':' · '+esc(C?C.title:'a cause')}${co&&!o.noCo?' · '+esc(co.name):''}${L.status==='verified'&&L.checker?' · confirmed by '+esc(nameOf(L.checker)):''}${L.status==='declined'&&L.note?' · “'+esc(L.note)+'”':''}</small></span>
 <span class="vst">${vBadge(L,V)}${can?`<span class="vbtns"><button class="btn sm sea" data-act="vcheck" data-id="${esc(L.id)}" data-ok="1">Confirm</button><button class="btn ghost sm" data-act="vcheck" data-id="${esc(L.id)}" data-ok="0">Decline</button></span>`:''}</span></li>`}
function vlogDlg(cause,company){const m=meM();if(!m){joinDlg();return}const V=N.view,C=Object.values(V.causes).filter(c=>c.active).sort((a,b)=>a.title.localeCompare(b.title)),T=myTeams(m.addr);
 if(!C.length){toast('There are no active causes to volunteer for yet','err');return}
 const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,today=new Date();
 openDlg(`<h2>Log volunteer hours</h2><p class="note">Time you gave a cause yourself, in person or online, such as packing kits, teaching a class or designing posters. The cause’s steward confirms it, then it counts for you${T.length?' and your team':''}. Volunteer hours are public on the ledger and never change your time balance.</p>
 <label class="f">Cause<select name="cause">${C.map(c=>`<option value="${esc(c.id)}" ${cause===c.id?'selected':''}>${esc(c.title)}</option>`).join('')}</select></label>
 <div class="row2"><label class="f">Day<input name="day" type="date" value="${iso(today)}" max="${iso(today)}" min="${iso(new Date(Date.now()-90*864e5))}"></label><label class="f">Hours<input name="hours" type="number" min="0.25" max="12" step="0.25" value="2"></label></div>
 <label class="f">What you did (public)<input name="task" maxlength="140" placeholder="Packed 20 first-aid kits"></label>
 ${T.length?`<label class="f">Count it for a company team<select name="company"><option value="">No team</option>${T.map((c,i)=>`<option value="${esc(c.id)}" ${(company?c.id===company:i===0)?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>`:''}`,
 async fd=>{const p=fv(fd,'day').split('-').map(Number);if(p.length!==3||p.some(x=>!x))throw new Error('Pick a day');
  const d={cause:fv(fd,'cause'),hours:Number(fd.get('hours')),day:new Date(p[0],p[1]-1,p[2],12).getTime(),task:fv(fd,'task')};if(fv(fd,'company'))d.company=fv(fd,'company');
  const tx=await act('VLOG',d);if(!tx)return false;const C0=N.view.causes[d.cause];toast(C0&&C0.steward===m.addr?'Logged. An endorser of the cause will confirm it.':'Logged. The steward will confirm it.')},null,'Log hours')}
function vcheckAct(id,ok){const L=N.view.vlogs[id];if(!L)return;
 if(ok){act('VCHECK',{log:id,ok:true}).then(t=>t&&toast('Confirmed '+fmt(L.hours)+' h for '+nameOf(L.by)));return}
 openDlg(`<h2>Decline these hours?</h2><p>${esc(nameOf(L.by))} logged <b>${esc(fmt(L.hours))} h</b> on ${esc(dayTxt(L.day))}: “${esc(L.task)}”.</p><label class="f">Why (public, optional)<input name="note" maxlength="140" placeholder="Already logged for this shift"></label>`,
  async fd=>{const t=await act('VCHECK',{log:id,ok:false,note:fv(fd,'note')});if(!t)return false;toast('Declined')},null,'Decline')}
// Confirmed hours by month, stacked by cause in the causes' fixed colours.
function volMonths(logs,F){if(!logs.length)return'<div class="empty">No confirmed hours yet.</div>';
 const key=ts=>{const d=new Date(ts);return d.getFullYear()*12+d.getMonth()},now=key(Date.now()),first=Math.max(Math.min(...logs.map(x=>key(x.day))),now-11),months=[];for(let k=first;k<=now;k++)months.push(k);
 const by=new Map(months.map(k=>[k,new Map()]));logs.forEach(x=>{const b=by.get(key(x.day));if(b)b.set(x.cause,(b.get(x.cause)||0)+x.hours)});
 const tot=k=>[...by.get(k).values()].reduce((s,v)=>s+v,0),mx=Math.max(1,...months.map(tot)),step=niceStep(mx*1.1/4),ymax=Math.ceil(mx*1.1/step)*step;
 const mw=$('#main'),W=Math.round(Math.min(720,Math.max(300,(mw?mw.clientWidth:760)-42))),Hh=210,ml=40,mr=8,mt=14,mb=26,pw=W-ml-mr,ph=Hh-mt-mb,slot=pw/months.length,bw=Math.min(54,slot*.62),y=v=>mt+ph-v/ymax*ph,f1=v=>v.toFixed(1);
 const order=F.all.map(c=>c.id),lab=k=>new Date(Math.floor(k/12),k%12,1).toLocaleDateString([],{month:'short'})+(k%12===0||k===first?' '+Math.floor(k/12):''),every=slot<46?2:1;
 const ticks=[];for(let v=0;v<=ymax+1e-9;v+=step)ticks.push(v);
 const grid=ticks.map(v=>`<line x1="${ml}" x2="${ml+pw}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text x="${ml-6}" y="${f1(y(v)+4)}" text-anchor="end">${esc(fmt(v))}${v?' h':''}</text>`).join('');
 const bars=months.map((k,i)=>{const cx=ml+(i+.5)*slot,x0=cx-bw/2,b=by.get(k),T=tot(k),segs=order.filter(id=>b.get(id)),name=lab(k)+(k%12===0||k===first?'':' '+Math.floor(k/12));let acc=0;
  const r=segs.map((id,j)=>{const v=b.get(id),yt=y(acc+v),yb=y(acc),top=j===segs.length-1,hgt=Math.max(1,yb-yt),c=F.col[id]||'var(--mut)',t=`${name} · ${(F.V.causes[id]||{}).title||'A cause'}: ${fmt(v)} h of ${fmt(T)} h`;acc+=v;
   const shape=top&&hgt>4?`<path class="vseg" d="M${f1(x0)},${f1(yb)}V${f1(yt+4)}Q${f1(x0)},${f1(yt)} ${f1(x0+4)},${f1(yt)}H${f1(x0+bw-4)}Q${f1(x0+bw)},${f1(yt)} ${f1(x0+bw)},${f1(yt+4)}V${f1(yb)}Z" style="fill:${c}"><title>${esc(t)}</title></path>`:`<rect class="vseg" x="${f1(x0)}" y="${f1(yt)}" width="${f1(bw)}" height="${f1(hgt)}" style="fill:${c}"><title>${esc(t)}</title></rect>`;return shape}).join('');
  return r+(T&&months.length<=6?`<text class="ilab" x="${f1(cx)}" y="${f1(y(T)-6)}" text-anchor="middle">${esc(fmt(T))} h</text>`:'')+(i%every===0||i===months.length-1?`<text x="${f1(cx)}" y="${Hh-8}" text-anchor="middle">${esc(lab(k))}</text>`:'')}).join('');
 const used=order.filter(id=>logs.some(x=>x.cause===id)),sum=`${fmt(vsum(logs))} confirmed volunteer hours over ${months.length} month${months.length===1?'':'s'}, across ${used.length} cause${used.length===1?'':'s'}.`;
 return`${used.length>1?`<div class="legend">${used.map(id=>`<span><i style="background:${F.col[id]};height:10px;width:10px;border-radius:2px"></i>${esc(F.V.causes[id].title)}</span>`).join('')}</div>`:''}
 <svg viewBox="0 0 ${W} ${Hh}" width="${W}" role="img" aria-label="${esc(sum)}"><g class="igrid">${grid}</g>${bars}<line class="ibase" x1="${ml}" x2="${ml+pw}" y1="${f1(y(0))}" y2="${f1(y(0))}"/></svg>`}
// Horizontal bars of confirmed hours, one row per cause or per person.
function vBars(rows,dc,cls){if(!rows.length)return'<div class="empty">Nothing confirmed yet.</div>';const mx=Math.max(...rows.map(r=>r.h),1);
 return`<ul class="ibars ${cls||''}">${rows.map(r=>`<li style="--cc:${r.c||dc||'var(--ink)'}"><span class="inm">${r.label}</span><i><s style="width:${Math.max(1.5,r.h/mx*100).toFixed(1)}%"></s></i><b>${esc(fmt(r.h))} h</b>${r.sub?`<small>${r.sub}</small>`:''}</li>`).join('')}</ul>`}
function causeRows(logs,F,V){const m=new Map();logs.forEach(x=>{const o=m.get(x.cause)||{id:x.cause,h:0,p:new Set()};o.h+=x.hours;o.p.add(x.by);m.set(x.cause,o)});
 return[...m.values()].sort((a,b)=>b.h-a.h).map(o=>{const c=V.causes[o.id];return{h:o.h,c:F.col[o.id],label:c?`<a class="lnk" href="#funding/c/${esc(o.id)}">${esc(c.title)}</a>`:'A cause',sub:`${o.p.size} volunteer${o.p.size===1?'':'s'}`}})}
function personRows(logs,F){const m=new Map();logs.forEach(x=>{const o=m.get(x.by)||{a:x.by,h:0,n:0};o.h+=x.hours;o.n++;m.set(x.by,o)});
 return[...m.values()].sort((a,b)=>b.h-a.h).map(o=>({h:o.h,label:fWho(F,o.a),sub:`${o.n} log${o.n===1?'':'s'}`}))}
function coCard(co,V){const me=N.me&&N.me.addr,m=meM(),yr=new Date().getFullYear(),L=Object.values(V.vlogs).filter(x=>x.company===co.id&&x.status==='verified'),ytd=vsum(L.filter(x=>yearOf(x.day)===yr)),n=Object.keys(co.members).length,act=Object.keys(co.members).filter(a=>L.some(x=>x.by===a)).length,pct=co.goal?Math.min(100,ytd/co.goal*100):0;
 return`<article class="card cocard"><div class="cohead"><span class="coav" aria-hidden="true">${esc(initials(co.name))}</span><div><h3>${esc(co.name)}</h3><p class="note">${n} member${n===1?'':'s'} · ${act} volunteering${co.admins[me]?' · you are an admin':co.members[me]?' · you are a member':co.requests[me]?' · your request is waiting':''}</p></div></div>
 ${co.desc?`<p class="note">${esc(co.desc)}</p>`:''}<p class="fbig"><b>${esc(fmt(ytd))} h</b> confirmed in ${yr}${co.goal?` of a ${esc(fmt(co.goal))} h goal`:''}</p>
 ${co.goal?`<i class="cobar" role="img" aria-label="${esc(`${Math.round(pct)}% of the yearly goal`)}"><s style="width:${pct.toFixed(1)}%"></s></i>`:''}
 <div class="acts"><a class="btn ghost sm" href="#volunteer/co/${esc(co.id)}">Team dashboard</a>${m&&!co.members[me]&&!co.requests[me]?`<button class="btn sm" data-act="cjoin" data-id="${esc(co.id)}">Ask to join</button>`:''}</div></article>`}
function viewVolunteer(){const s=subRoute();
 if(s&&s.k==='co')return N.view.companies[s.id]?viewCompany(s.id):connecting()+`<div class="empty">${N.loading||(N.mode==='live'&&N.db===undefined)?'Looking for this team on the ledger…':'This company team is not on this ledger.'} <a class="lnk" href="#volunteer">Back to volunteering</a></div>`;
 const V=N.view,F=fundModel(),m=meM(),me=N.me&&N.me.addr,yr=new Date().getFullYear(),live=N.mode==='live';
 const logs=Object.values(V.vlogs).sort((a,b)=>b.day-a.day||b.ts-a.ts),ok=logs.filter(x=>x.status==='verified'),pend=logs.filter(x=>x.status==='pending'),cos=Object.values(V.companies).sort((a,b)=>b.vhours-a.vhours||a.created-b.created),todo=me?pend.filter(x=>canCheck(x,me,V)):[];
 let h=connecting()+`<section class="fhero card"><div><p class="fstat ${live&&N.db&&!N.dbErr?'on':''}"><i></i>${live?'Live commons, public: anyone can check it':'Sandbox: demo data kept in this browser'}</p>
 <h2>Volunteer hours tracker</h2><p>Log the time you give a cause yourself, in person or online. Its steward confirms it on the ledger, so every hour counted is one someone vouched for. Companies can form teams, set a yearly goal and share a report of their people’s volunteering. Volunteer hours never change anyone’s time balance.</p></div>
 <div class="acts">${m?'<button class="btn" data-act="vlog">Log volunteer hours</button><button class="btn sea" data-act="newcompany">Start a company team</button>':live?'<button class="btn" data-act="join">Join to volunteer</button>':''}</div></section>`;
 const vols=new Set(ok.map(x=>x.by)),onTeams=new Set(cos.flatMap(c=>Object.keys(c.members))).size;
 const tiles=[[fmt(vsum(ok))+' h','confirmed volunteer hours',`${ok.length} log${ok.length===1?'':'s'} by ${vols.size} volunteer${vols.size===1?'':'s'}`],
  [fmt(vsum(ok.filter(x=>yearOf(x.day)===yr)))+' h',`confirmed for ${yr}`,'counted by the day the work was done'],
  [String(new Set(ok.map(x=>x.cause)).size),'causes helped',`of ${Object.keys(V.causes).length} on the ledger`],
  [String(cos.length),`company team${cos.length===1?'':'s'}`,`${onTeams} ${onTeams===1?'person':'people'} on teams`],
  [fmt(vsum(pend))+' h','waiting to be confirmed',`${pend.length} log${pend.length===1?'':'s'}`]];
 h+=`<div class="ftiles">${tiles.map(([n,l,sm])=>`<div class="card ftile"><b>${esc(n)}</b><span>${esc(l)}</span><small>${esc(sm)}</small></div>`).join('')}</div>`;
 if(todo.length)h+=`<section class="card vtodo"><h2>Waiting for you to confirm</h2><p class="note">You steward these causes, or endorse a cause whose steward logged hours. Confirm only hours you can vouch for.</p><ul class="vlist">${todo.map(x=>vRow(x,V)).join('')}</ul></section>`;
 if(m){const mine=logs.filter(x=>x.by===me),mok=mine.filter(x=>x.status==='verified'),T=myTeams(me);
  h+=`<section class="card vmine"><div class="fmaphead"><div><h2>Your volunteering</h2><p class="note">As ${esc(m.name)}${T.length?' · team'+(T.length===1?' ':'s ')+T.map(c=>`<a class="lnk" href="#volunteer/co/${esc(c.id)}">${esc(c.name)}</a>`).join(', '):''}.</p></div><div class="acts"><button class="btn ghost sm" data-act="vrecord">Volunteer record</button><button class="btn ghost sm" data-act="csvvol">Download CSV</button></div></div>
  <div class="kv sm fmkv"><div><b>${esc(fmt(vsum(mok.filter(x=>yearOf(x.day)===yr))))} h</b>confirmed for ${yr}</div><div><b>${esc(fmt(vsum(mok)))} h</b>confirmed in all</div><div><b>${esc(fmt(vsum(mine.filter(x=>x.status==='pending'))))} h</b>waiting</div><div><b>${new Set(mok.map(x=>x.cause)).size}</b>causes helped</div></div>
  ${mine.length?`<ul class="vlist">${mine.slice(0,6).map(x=>vRow(x,V,{noWho:true})).join('')}</ul>${mine.length>6?`<p class="note">The latest 6 of ${mine.length}. Your volunteer record lists them all.</p>`:''}`:'<p class="note">Nothing logged yet. After you help a cause, in person or online, log the hours here and its steward confirms them.</p>'}</section>`}
 h+=`<section class="card ichart vchart"><h2>Confirmed hours by month</h2><p class="note">Stacked by cause, by the day the work was done. Point at a block for its hours.</p>${volMonths(ok,F)}</section>`;
 h+=`<div class="cols icols"><section class="card"><h2>By cause</h2><p class="note">Confirmed hours. Open a cause for its impact report.</p>${vBars(causeRows(ok,F,V),null,'vstk')}</section><section class="card"><h2>Most hours given</h2><p class="note">Confirmed hours, all time.</p>${vBars(personRows(ok,F).slice(0,8))}</section></div>`;
 h+=`<div class="bar"><div><h2 style="margin:0">Company teams</h2><p class="note" style="margin:4px 0 0">Teams count the confirmed hours their members give, against a yearly goal. Anyone can open a team’s report.</p></div>${m?'<button class="btn sea" data-act="newcompany">Start a company team</button>':''}</div>`;
 h+=cos.length?`<div class="grid cogrid">${cos.map(c=>coCard(c,V)).join('')}</div>`:'<div class="empty">No company teams yet.</div>';
 h+=`<section class="card"><h2>Latest volunteer logs</h2><p class="note">Newest first, with who confirmed them.</p>${logs.length?`<ul class="vlist">${logs.slice(0,15).map(x=>vRow(x,V)).join('')}</ul>`:'<div class="empty">No volunteer hours logged yet.</div>'}</section>`;
 return h}
function viewCompany(id){const V=N.view,F=fundModel(),co=V.companies[id],m=meM(),me=N.me&&N.me.addr,adm=!!(me&&co.admins[me]),mem=!!(me&&co.members[me]),yr=new Date().getFullYear(),tip=N.best.at(-1);
 const L=Object.values(V.vlogs).filter(x=>x.company===id).sort((a,b)=>b.day-a.day||b.ts-a.ts),ok=L.filter(x=>x.status==='verified'),pend=L.filter(x=>x.status==='pending');
 const ytd=vsum(ok.filter(x=>yearOf(x.day)===yr)),members=Object.keys(co.members),actv=members.filter(a=>ok.some(x=>x.by===a)).length,pct=co.goal?Math.round(ytd/co.goal*100):0,ppl=new Set(ok.map(x=>x.by)).size;
 let h=connecting()+`<div class="ibar noprint"><a class="lnk" href="#volunteer">← Volunteering</a><div class="acts"><button class="btn ghost sm" data-act="print">Print or save as PDF</button><button class="btn ghost sm" data-act="copylink" data-u="${esc(shareUrl('volunteer/co/'+id))}">Copy link</button><button class="btn ghost sm" data-act="csvco" data-id="${esc(id)}">Download CSV</button>${adm?`<button class="btn ghost sm" data-act="cedit" data-id="${esc(id)}">Edit team</button>`:''}${mem?`<button class="btn sm" data-act="vlog" data-co="${esc(id)}">Log volunteer hours</button><button class="btn ghost sm" data-act="cleave" data-id="${esc(id)}">Leave team</button>`:m?(co.requests[me]?'<span class="badge">Your request is waiting</span>':`<button class="btn sm" data-act="cjoin" data-id="${esc(id)}">Ask to join</button>`):''}</div></div>`;
 h+=`<section class="card ihead"><p class="ieye"><span class="coav sm" aria-hidden="true">${esc(initials(co.name))}</span>Company volunteering report${N.mode==='live'?'':' · sandbox demo data'}</p><h2>${esc(co.name)}</h2>${co.desc?`<p>${esc(co.desc)}</p>`:''}
 <p class="note">${co.site?`<a class="lnk" href="${esc(co.site)}" target="_blank" rel="noopener nofollow">${esc(co.site.replace(/^https:\/\//,''))}</a> · `:''}Started ${esc(dayTxt(co.created))} · admin${Object.keys(co.admins).length===1?'':'s'} ${Object.keys(co.admins).map(a=>fWho(F,a)).join(', ')}</p>
 ${co.goal?`<div class="cogoal"><p><b>${esc(fmt(ytd))} h</b> of the ${esc(fmt(co.goal))} h goal for ${yr} · ${pct}%</p><i class="cobar big" role="img" aria-label="${esc(`${pct}% of the ${yr} goal`)}"><s style="width:${Math.min(100,pct)}%"></s></i></div>`:''}
 <p class="note">Figures as of ${tip?`block #${tip.height}, sealed ${esc(agoTxt(tip.ts))}`:'an empty ledger'}. Hours count once the cause’s steward confirms them.</p></section>`;
 const tiles=[[fmt(ytd)+' h',`confirmed for ${yr}`,`${co.goal?`${pct}% of the ${fmt(co.goal)} h goal · `:''}${fmt(vsum(ok))} h in all`],
  [`${actv} of ${members.length}`,'members volunteering',members.length?`${Math.round(actv/members.length*100)}% of the team`:''],[String(new Set(ok.map(x=>x.cause)).size),'causes helped',''],
  [fmt(ppl?Math.round(vsum(ok)/ppl*10)/10:0)+' h','per volunteer',`average over ${ok.length} confirmed log${ok.length===1?'':'s'}`],[fmt(vsum(pend))+' h','waiting to be confirmed',`${pend.length} log${pend.length===1?'':'s'} with stewards`]];
 h+=`<div class="ftiles">${tiles.map(([n,l,sm])=>`<div class="card ftile"><b>${esc(n)}</b><span>${esc(l)}</span>${sm?`<small>${esc(sm)}</small>`:''}</div>`).join('')}</div>`;
 h+=`<section class="card ichart vchart"><h2>Confirmed hours by month</h2><p class="note">Stacked by cause, by the day the work was done.</p>${volMonths(ok,F)}</section>`;
 h+=`<div class="cols icols"><section class="card"><h2>Causes the team helped</h2>${vBars(causeRows(ok,F,V),null,'vstk')}</section><section class="card"><h2>Hours by person</h2>${vBars(personRows(ok,F))}</section></div>`;
 const reqs=Object.keys(co.requests);
 const rowsM=members.map(a=>{const mine=L.filter(x=>x.by===a);return{a,ok:vsum(mine.filter(x=>x.status==='verified')),p:vsum(mine.filter(x=>x.status==='pending')),n:mine.length,last:mine[0]}}).sort((x,y)=>y.ok-x.ok);
 h+=`<section class="card cotm"><div class="fmaphead"><div><h2>Team</h2><p class="note">${members.length} member${members.length===1?'':'s'}${reqs.length?` · ${reqs.length} asking to join`:''}. Membership is public on the ledger.</p></div></div>
 ${adm&&reqs.length?`<h3>Asking to join</h3><ul class="vlist">${reqs.map(a=>`<li class="vrow"><span class="coav sm" aria-hidden="true">${esc(initials(nameOf(a)))}</span><span><b>${fWho(F,a)}</b><small>Asked ${esc(agoTxt(co.requests[a]))}</small></span><span class="vbtns"><button class="btn sm sea" data-act="cadmit" data-id="${esc(id)}" data-a="${esc(a)}" data-ok="1">Let in</button><button class="btn ghost sm" data-act="cadmit" data-id="${esc(id)}" data-a="${esc(a)}" data-ok="0">Decline</button></span></li>`).join('')}</ul>`:''}
 <div class="fscroll"><table class="ftab"><thead><tr><th>Member</th><th>Role</th><th class="r">Confirmed</th><th class="r">Waiting</th><th>Last log</th>${adm?'<th class="noprint"></th>':''}</tr></thead><tbody>${rowsM.map(r=>`<tr><td>${fWho(F,r.a)}</td><td>${co.admins[r.a]?'Admin':'Member'}</td><td class="r">${esc(fmt(r.ok))} h</td><td class="r">${r.p?esc(fmt(r.p))+' h':'–'}</td><td>${r.last?esc(dayTxt(r.last.day)):'–'}</td>${adm?`<td class="noprint">${r.a!==me?`${co.admins[r.a]?'':`<button class="lnk" data-act="cadmin" data-id="${esc(id)}" data-a="${esc(r.a)}">Make admin</button> · `}<button class="lnk" data-act="cremove" data-id="${esc(id)}" data-a="${esc(r.a)}">Remove</button>`:'You'}</td>`:''}</tr>`).join('')}</tbody></table></div></section>`;
 h+=`<section class="card istmt"><div class="fmaphead"><div><h2>Every log for this team</h2><p class="note">Newest first. Hours stay on the team’s record if the volunteer later leaves.</p></div><button class="btn ghost sm noprint" data-act="csvco" data-id="${esc(id)}">Download CSV</button></div>${L.length?`<ul class="vlist">${L.map(x=>vRow(x,V,{noCo:true})).join('')}</ul>`:'<div class="empty">No volunteer hours logged for this team yet.</div>'}</section>`;
 h+=`<p class="note ifoot">Generated by ${esc(BRANDS[brandId()].name)} from ${tip?`block #${tip.height} (${esc(tip.hash.slice(0,16))}…)`:'an empty ledger'} on ${esc(dLong(Date.now()))}. Each hour was logged and signed by the volunteer and confirmed by the steward of the cause, and anyone can check both in the Ledger. Volunteer hours are not time credits and are not money.</p>`;
 return h}
function companyDlg(id){const m=meM();if(!m){joinDlg();return}const co=id&&N.view.companies[id];
 openDlg(`<h2>${co?'Edit '+esc(co.name):'Start a company team'}</h2><p class="note">${co?'Changes are signed by you and kept on the ledger.':'A team lets your people count the volunteer hours they give to causes, against a yearly goal, on a public report anyone can check. You become its admin. Colleagues ask to join and an admin lets them in.'}</p>
 ${co?'':'<label class="f">Company or organisation<input name="name" maxlength="60" placeholder="Your company or organisation"></label>'}
 <label class="f">About the team (public)<textarea name="desc" maxlength="300">${co?esc(co.desc):''}</textarea></label>
 <div class="row2"><label class="f">Website (optional)<input name="site" maxlength="80" placeholder="https://" value="${co?esc(co.site):''}"></label><label class="f">Yearly goal, volunteer hours<input name="goal" type="number" min="0" max="100000" step="1" value="${co?co.goal:100}"></label></div>`,
 async fd=>{const d={desc:fv(fd,'desc'),site:fv(fd,'site'),goal:Math.round(Number(fd.get('goal')))};if(d.site==='https://')d.site='';
  if(co){d.company=id;const t=await act('CEDIT',d);if(!t)return false;toast('Team updated');return}
  d.name=fv(fd,'name');const t=await act('COMPANY',d);if(!t)return false;toast('Team started. Share its dashboard so colleagues can ask to join.');setTimeout(()=>{location.hash='#volunteer/co/'+t.id},60)},null,co?'Save':'Start team')}
function cjoinDlg(id){const co=N.view.companies[id];if(!co)return;if(!meM()){joinDlg();return}
 confirmDlg('Ask to join '+esc(co.name)+'?','A team admin lets you in. Once you are on the team, hours you log for it appear on its public report.','Ask to join',()=>act('CJOIN',{company:id}).then(t=>{if(!t)return false;toast('Request sent to the team admins')}))}
function vrecordDlg(){const m=meM();if(!m)return;const V=N.view,B=BRANDS[brandId()],mine=Object.values(V.vlogs).filter(x=>x.by===m.addr).sort((a,b)=>a.day-b.day),ok=mine.filter(x=>x.status==='verified'),by=new Map();
 ok.forEach(x=>{const y=yearOf(x.day);if(!by.has(y))by.set(y,[]);by.get(y).push(x)});const years=[...by.keys()].sort((a,b)=>b-a),pend=mine.filter(x=>x.status==='pending');
 openDlg(`<div class="rcpt"><div class="rhead" tabindex="-1"><div class="rbrand">${logo(B.rx)}<b>${esc(B.name)}</b></div><div class="rno"><small>Volunteer record</small><b>${esc(m.name)}</b></div></div>
 <p class="ramt"><b>${esc(fmt(vsum(ok)))}</b>confirmed volunteer hour${vsum(ok)===1?'':'s'}</p>
 <p class="note">Hours ${esc(m.name)} logged from this identity (<code>${esc(short(m.addr))}</code>) and each cause’s steward confirmed on the ledger. Issued ${esc(dLong(Date.now()))}.</p>
 ${years.length?years.map(y=>{const l=by.get(y);return`<h3>${y}: ${esc(fmt(vsum(l)))} h</h3><div class="fscroll"><table class="ftab"><thead><tr><th>Day</th><th>Cause</th><th>What</th><th class="r">Hours</th><th>Confirmed by</th></tr></thead><tbody>${l.map(x=>`<tr><td>${esc(dayTxt(x.day))}</td><td>${esc((V.causes[x.cause]||{}).title||'')}</td><td>${esc(x.task)}</td><td class="r">${esc(fmt(x.hours))}</td><td>${esc(nameOf(x.checker))}</td></tr>`).join('')}</tbody></table></div>`}).join(''):'<div class="empty">No confirmed hours yet.</div>'}
 ${pend.length?`<p class="note">${esc(fmt(vsum(pend)))} more hour${vsum(pend)===1?' is':'s are'} waiting for a steward and not counted here.</p>`:''}
 <p class="note rfine">Volunteer hours are time given to a cause directly, in person or online. They are not time credits and are not money. Anyone can check each entry against the ${esc(B.name)} ledger.</p><div class="acts noprint"><button type="button" class="btn ghost sm" data-act="print">Print or save as PDF</button><button type="button" class="btn ghost sm" data-act="csvvol">Download CSV</button></div></div>`,async()=>{},null,'Close',true);
 {const hd=dlg.querySelector('.rhead');if(hd)hd.focus({preventScroll:true});dlg.scrollTop=0}}
const VST={verified:'Confirmed',declined:'Declined',pending:'Waiting'},vCsvRows=(L,V)=>L.map(x=>[csvTime(x.day).slice(0,10),nameOf(x.by),(V.causes[x.cause]||{}).title||'',x.task,x.hours,VST[x.status]||x.status,x.checker?nameOf(x.checker):'',x.note||'',x.company&&V.companies[x.company]?V.companies[x.company].name:'',N.state.txIndex[x.id]!=null?N.state.txIndex[x.id]:'waiting',x.ctx&&N.state.txIndex[x.ctx]!=null?N.state.txIndex[x.ctx]:'',x.id]);
const VCSVH=['Day','Volunteer','Cause','What they did','Hours','Status','Confirmed by','Note','Team','Logged in block','Confirmed in block','Transaction'];
function csvCompany(id){const V=N.view,co=V.companies[id];if(!co)return;csvDl(fileSlug(co.name)+'-volunteer-hours.csv',[VCSVH,...vCsvRows(Object.values(V.vlogs).filter(x=>x.company===id).sort((a,b)=>a.day-b.day),V)])}
function csvVolMine(){const m=meM();if(!m)return;const V=N.view;csvDl(fileSlug(m.name)+'-volunteer-hours.csv',[VCSVH,...vCsvRows(Object.values(V.vlogs).filter(x=>x.by===m.addr).sort((a,b)=>a.day-b.day),V)])}
function causeVol(id,F){const V=N.view,c=V.causes[id],m=meM(),col=F.col[id],L=Object.values(V.vlogs).filter(x=>x.cause===id).sort((a,b)=>b.day-a.day||b.ts-a.ts),ok=L.filter(x=>x.status==='verified'),pend=L.filter(x=>x.status==='pending'),ppl=new Set(ok.map(x=>x.by)),cos=[...new Set(ok.filter(x=>x.company&&V.companies[x.company]).map(x=>x.company))];
 return`<section class="card ivol" style="--cc:${col}"><div class="fmaphead"><div><h2>Volunteer hours</h2><p class="note">Time people gave this cause themselves, in person or online. Each log is signed by the volunteer and confirmed by ${esc(nameOf(c.steward))}, the steward; the steward’s own hours are confirmed by an endorser. These are counted apart from the hours raised and never change anyone’s balance.</p></div><div class="acts noprint">${m&&c.active?`<button class="btn sm" data-act="vlog" data-cause="${esc(id)}">Log volunteer hours</button>`:''}${L.length?`<button class="btn ghost sm" data-act="csvcvol" data-id="${esc(id)}">Download CSV</button>`:''}</div></div>
 <div class="kv sm fmkv"><div><b>${esc(fmt(vsum(ok)))} h</b>confirmed</div><div><b>${ppl.size}</b>volunteer${ppl.size===1?'':'s'}</div><div><b>${cos.length}</b>company team${cos.length===1?'':'s'}</div><div><b>${esc(fmt(vsum(pend)))} h</b>waiting</div></div>
 ${ok.length?`<div class="ichart">${volMonths(ok,F)}</div>`:''}
 <div class="cols icols"><div><h3>Hours by person</h3>${vBars(personRows(ok,F).slice(0,8),col)}${cos.length?`<p class="note">Company teams: ${cos.map(k=>`<a class="lnk" href="#volunteer/co/${esc(k)}">${esc(V.companies[k].name)}</a> ${esc(fmt(vsum(ok.filter(x=>x.company===k))))} h`).join(' · ')}</p>`:''}</div>
 <div><h3>Latest logs</h3>${L.length?`<ul class="vlist">${L.slice(0,8).map(x=>vRow(x,V,{noCause:true})).join('')}</ul>${L.length>8?`<p class="note">The latest 8 of ${L.length}. The CSV has them all.</p>`:''}`:'<div class="empty">No volunteer hours logged yet.</div>'}</div></div></section>`}
function csvCauseVol(id){const V=N.view,c=V.causes[id];if(!c)return;csvDl(fileSlug(c.title)+'-volunteer-hours.csv',[VCSVH,...vCsvRows(Object.values(V.vlogs).filter(x=>x.cause===id).sort((a,b)=>a.day-b.day),V)])}
function teamAct(kind,id,a){const co=N.view.companies[id];if(!co)return;const nm=esc(nameOf(a)),cn=esc(co.name);
 if(kind==='admit')return act('CADMIT',{company:id,who:a,ok:true}).then(t=>t&&toast(nameOf(a)+' is on the team'));
 if(kind==='decline')return act('CADMIT',{company:id,who:a,ok:false}).then(t=>t&&toast('Request declined'));
 if(kind==='admin')return confirmDlg('Make '+nm+' an admin?',nm+' will be able to let people in, remove members and edit '+cn+'.','Make admin',()=>act('CADMIN',{company:id,who:a}).then(t=>{if(!t)return false;toast(nameOf(a)+' is now an admin')}));
 if(kind==='remove')return confirmDlg('Remove '+nm+' from '+cn+'?','Hours '+nm+' already logged for the team stay on its record. They can ask to join again.','Remove',()=>act('CREMOVE',{company:id,who:a}).then(t=>{if(!t)return false;toast(nameOf(a)+' was removed')}));
 if(kind==='leave')return confirmDlg('Leave '+cn+'?','Hours you already logged for the team stay on its record. New hours will not count for it.','Leave team',()=>act('CLEAVE',{company:id}).then(t=>{if(!t)return false;toast('You left '+co.name)}))}
// ================= personal avatars =================
// A member's avatar is seven digits on the ledger: skin, hair style, hair colour, outfit, outfit colour, accessory, background.
// Members who never chose one get one worked out from their address, so everybody has a face from the start.
const AVP={skin:['#f7d7bc','#eab991','#cf9468','#a8704a','#7c4c2e','#52321f'],hair:['#1f1b1a','#4b2f20','#8f3e1d','#d9ac5c','#bdb7af','#2a9d8f'],
 wear:['#e4572e','#f2a541','#2a9d8f','#3d5a80','#8e5ad6','#d64c8a','#4c956c','#2b2d42'],bg:['#ffd6a5','#caffbf','#9bf6ff','#bdb2ff','#ffc6ff','#fdffb6','#a0c4ff','#ffadad'],
 hairN:['Shaved','Short','Curly','Long','Bun','Afro','Head wrap'],wearN:['T-shirt','Hoodie','Apron','Jacket'],accN:['None','Glasses','Cap','Flower','Headphones'],
 skinN:['Very light','Light','Medium light','Medium','Medium dark','Dark'],hairCN:['Black','Dark brown','Auburn','Blond','Grey','Teal'],
 wearCN:['Tomato','Marigold','Teal','Navy','Violet','Magenta','Green','Charcoal'],bgN:['Peach','Mint','Sky','Lavender','Pink','Lemon','Blue','Rose']};
const AV_LEN=[6,7,6,4,8,5,8];
const avDefault=a=>{const h=String(a).replace(/^bb/,'')+'0000000000000000';return AV_LEN.map((n,i)=>parseInt(h.slice(i*2,i*2+2),16)%n).join('')};
const avCode=a=>{const m=N.view.members[a],s=m&&m.av;return s&&AVRE.test(s)?s:avDefault(a)};
const avParse=s=>({sk:+s[0],hs:+s[1],hc:+s[2],ws:+s[3],wc:+s[4],ac:+s[5],bg:+s[6]});
// The head and its hair, in a 64-unit box with the face centred at (32,28).
function avHead(v){const S=AVP.skin[v.sk],Hc=AVP.hair[v.hc],Wc=AVP.wear[v.wc],wrap=AVP.wear[(v.hc+3)%8],ink='#2b2b2b';let back='',front='';
 if(v.hs===2)back=[[20,22,6],[26,15,6],[34,13,6],[42,16,6],[45,24,5],[19,29,5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${Hc}"/>`).join('');
 if(v.hs===3)back=`<path d="M17 30Q17 12 32 12Q47 12 47 30L48 47Q40 45 32 45Q24 45 16 47Z" fill="${Hc}"/>`;
 if(v.hs===4)back=`<circle cx="32" cy="10" r="6" fill="${Hc}"/>`;
 if(v.hs===5)back=`<circle cx="32" cy="25" r="17" fill="${Hc}"/>`;
 front=[`<path d="M21 25Q22 14.5 32 14.5Q42 14.5 43 25Q38 19 32 19Q26 19 21 25Z" fill="${Hc}" opacity=".55"/>`,
  `<path d="M20.5 27Q19.5 13 32 13Q45 13 43.5 27Q41 19.5 33 19Q29 22 20.5 27Z" fill="${Hc}"/>`,
  [[25,18,4.5],[31,16.5,4.5],[37,17,4.5],[41.5,21,3.8],[22,22,3.8]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${Hc}"/>`).join(''),
  `<path d="M20.5 28Q20 13 32 13Q44 13 43.5 28Q40 18 32 18.5Q24 18 20.5 28Z" fill="${Hc}"/>`,
  `<path d="M20.5 26Q21 14 32 14Q43 14 43.5 26Q38 18.5 32 18.5Q26 18.5 20.5 26Z" fill="${Hc}"/>`,
  `<path d="M21 24Q32 12 43 24Q38 19 32 19Q26 19 21 24Z" fill="${Hc}"/>`,
  `<path d="M19.5 27Q18 11 32 11Q46 11 44.5 27Q40 20 32 20Q24 20 19.5 27Z" fill="${wrap}"/><circle cx="41.5" cy="12.5" r="4" fill="${wrap}"/>`][v.hs];
 const acc=['',`<g fill="none" stroke="${ink}" stroke-width="1.3"><circle cx="27.5" cy="29" r="3.6"/><circle cx="36.5" cy="29" r="3.6"/><path d="M31.1 29h1.8"/></g>`,
  `<path d="M20 24Q21 12 32 12Q43 12 44 24Z" fill="${Wc}"/><path d="M31 23Q43 20.5 51 25Q43 25.6 31 25Z" fill="${Wc}" opacity=".8"/>`,
  `<g transform="translate(41 17)">${[0,72,144,216,288].map(a=>`<circle cx="${(2.4*Math.cos(a*Math.PI/180)).toFixed(2)}" cy="${(2.4*Math.sin(a*Math.PI/180)).toFixed(2)}" r="2.2" fill="#ff7aa2"/>`).join('')}<circle r="1.4" fill="#ffd166"/></g>`,
  `<path d="M19 28Q19 11 32 11Q45 11 45 28" fill="none" stroke="#2b2d42" stroke-width="2.6"/><rect x="16.5" y="25" width="5" height="9" rx="2" fill="#2b2d42"/><rect x="42.5" y="25" width="5" height="9" rx="2" fill="#2b2d42"/>`][v.ac];
 return back+`<rect x="28" y="37" width="8" height="10" rx="3" fill="${S}"/><ellipse cx="32" cy="39.5" rx="5.5" ry="2" fill="#000" opacity=".14"/>
 <circle cx="20.8" cy="29.5" r="2.4" fill="${S}"/><circle cx="43.2" cy="29.5" r="2.4" fill="${S}"/><ellipse cx="32" cy="28" rx="11" ry="12.5" fill="${S}"/>
 <circle cx="28" cy="29" r="1.4" fill="${ink}"/><circle cx="36" cy="29" r="1.4" fill="${ink}"/><path d="M28.5 34Q32 36.8 35.5 34" fill="none" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/>`+front+acc}
function avTorso(v,full){const S=AVP.skin[v.sk],Wc=AVP.wear[v.wc];
 if(!full){const det=[`<path d="M27 45.5Q32 51 37 45.5" fill="${S}"/>`,`<path d="M22 46Q32 55 42 46" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="2"/><path d="M29.5 50v6M34.5 50v6" stroke="#fff" stroke-opacity=".8" stroke-width="1.2"/>`,
  `<path d="M24 53h16v11H24z" fill="#fff" opacity=".85"/><path d="M24 53l-2-7M40 53l2-7" stroke="#fff" stroke-opacity=".85" stroke-width="1.5"/>`,`<path d="M28 45.5L32 57L36 45.5Z" fill="#f4f4f4"/><path d="M28 45.5L32 57L25 50ZM36 45.5L32 57L39 50Z" fill="#000" opacity=".18"/>`][v.ws];
  return`<path d="M10 64Q12 47 32 45Q52 47 54 64Z" fill="${Wc}"/>`+det}
 // full figure in a 40 by 80 box: legs, arms, body, then the head scaled into place
 const det=[`<path d="M17 21.5Q20 25 23 21.5" fill="${S}"/>`,`<path d="M13 22Q20 28 27 22" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1.5"/>`,
  `<path d="M13.5 30h13v21h-13z" fill="#fff" opacity=".85"/>`,`<path d="M17.5 21L20 32L22.5 21Z" fill="#f4f4f4"/><path d="M17.5 21L20 32L14.5 25ZM22.5 21L20 32L25.5 25Z" fill="#000" opacity=".18"/>`][v.ws];
 return`<rect x="13" y="49" width="6" height="25" rx="2.6" fill="#33364a"/><rect x="21" y="49" width="6" height="25" rx="2.6" fill="#33364a"/>
 <ellipse cx="15.6" cy="75.4" rx="4.3" ry="2.3" fill="#1d1d22"/><ellipse cx="24.4" cy="75.4" rx="4.3" ry="2.3" fill="#1d1d22"/>
 <rect x="6.6" y="23" width="6" height="21" rx="3" fill="${Wc}" transform="rotate(8 9.6 23)"/><rect x="27.4" y="23" width="6" height="21" rx="3" fill="${Wc}" transform="rotate(-8 30.4 23)"/>
 <circle cx="7.4" cy="44.2" r="2.8" fill="${S}"/><circle cx="32.6" cy="44.2" r="2.8" fill="${S}"/>
 <path d="M10 26Q10 20.5 20 20.5Q30 20.5 30 26L29 52L11 52Z" fill="${Wc}"/><path d="M10 26Q10 20.5 20 20.5Q30 20.5 30 26L29 52L11 52Z" fill="#000" opacity=".06"/>`+det}
let avN=0;
function avatarSvg(code,size,label){const v=avParse(code),id='avc'+(++avN),s=size||40;
 return`<svg class="avatar" width="${s}" height="${s}" viewBox="0 0 64 64" ${label?`role="img" aria-label="${esc(label)}"`:'aria-hidden="true"'}><defs><clipPath id="${id}"><circle cx="32" cy="32" r="32"/></clipPath></defs><g clip-path="url(#${id})"><rect width="64" height="64" fill="${AVP.bg[v.bg]}"/>${avTorso(v,false)}<g transform="translate(0 2)">${avHead(v)}</g></g></svg>`}
const avatarOf=(a,size,label)=>avatarSvg(avCode(a),size,label);
const AVIMG=new Map();
function avSprite(code){let im=AVIMG.get(code);if(im)return im;const v=avParse(code);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="160" viewBox="0 0 40 80">${avTorso(v,true)}<g transform="translate(4 -2.6) scale(.5)">${avHead(v)}</g></svg>`;
 im=new Image();im.decoding='async';im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);AVIMG.set(code,im);if(AVIMG.size>400)AVIMG.delete(AVIMG.keys().next().value);return im}
function avPicker(code){const v=avParse(code);
 const sw=(name,list,names,cur)=>`<div class="avsw" role="radiogroup" aria-label="${name}">${list.map((c,i)=>`<label title="${esc(names[i])}"><input type="radio" name="av_${name}" value="${i}" ${i===cur?'checked':''}><i style="background:${c}"></i><span class="sr">${esc(names[i])}</span></label>`).join('')}</div>`;
 const sel=(name,names,cur)=>`<select name="av_${name}">${names.map((n,i)=>`<option value="${i}" ${i===cur?'selected':''}>${esc(n)}</option>`).join('')}</select>`;
 return`<fieldset class="avpick"><legend>Your avatar</legend><div class="avprev" id="avprev">${avatarSvg(code,88)}</div><div class="avopts">
 <div class="avrow"><span>Skin</span><div class="avctl">${sw('skin',AVP.skin,AVP.skinN,v.sk)}</div></div>
 <div class="avrow"><span>Hair</span><div class="avctl">${sel('hs',AVP.hairN,v.hs)}${sw('hc',AVP.hair,AVP.hairCN,v.hc)}</div></div>
 <div class="avrow"><span>Outfit</span><div class="avctl">${sel('ws',AVP.wearN,v.ws)}${sw('wc',AVP.wear,AVP.wearCN,v.wc)}</div></div>
 <div class="avrow"><span>Extra</span><div class="avctl">${sel('ac',AVP.accN,v.ac)}</div></div>
 <div class="avrow"><span>Backdrop</span><div class="avctl">${sw('bg',AVP.bg,AVP.bgN,v.bg)}</div></div>
 <div class="avrow"><span></span><div class="avctl"><button type="button" class="btn ghost sm" data-act="avshuffle">Shuffle</button></div></div></div><input type="hidden" name="av" value="${code}"></fieldset>`}
function avFromForm(f){const g=n=>{const el=f.querySelector(`[name="av_${n}"]:checked`)||f.querySelector(`select[name="av_${n}"]`);return el?+el.value:0};return[g('skin'),g('hs'),g('hc'),g('ws'),g('wc'),g('ac'),g('bg')].join('')}
function avWire(){const f=dlg.querySelector('form')||dlg,pv=dlg.querySelector('#avprev'),h=dlg.querySelector('input[name="av"]');if(!pv||!h)return;
 const up=()=>{const c=avFromForm(f);h.value=c;pv.innerHTML=avatarSvg(c,88)};f.addEventListener('input',up);f.addEventListener('change',up)}
function avShuffle(){const f=dlg.querySelector('form')||dlg;const r=n=>Math.floor(Math.random()*n);
 [['skin',6],['hc',6],['wc',8],['bg',8]].forEach(([n,k])=>{const i=r(k),el=f.querySelector(`[name="av_${n}"][value="${i}"]`);if(el)el.checked=true});
 [['hs',7],['ws',4],['ac',5]].forEach(([n,k])=>{const el=f.querySelector(`select[name="av_${n}"]`);if(el)el.value=String(r(k))});f.dispatchEvent(new Event('change'))}

// ================= 3D market square =================
const SQ={el:null,api:null};
function squareData(){const V=N.view,M=V.members,me=N.me&&N.me.addr,score={},pil={};
 const bump=(a,p,w)=>{if(!M[a])return;score[a]=(score[a]||0)+w;const o=pil[a]||(pil[a]={});if(p)o[p]=(o[p]||0)+w};
 for(const L of Object.values(V.listings))if(L.active&&!L.hidden&&L.kind==='offer')bump(L.owner,L.pillar,1);
 const T=Object.values(V.trades).filter(t=>['completed','accepted'].includes(t.status)&&M[t.provider]&&M[t.receiver]).sort((a,b)=>(b.updated||b.ts)-(a.updated||a.ts));
 for(const t of T){const L=V.listings[t.listing];bump(t.provider,L&&L.pillar,2);bump(t.receiver,null,1.5)}
 for(const f of V.flows)if(f.kind==='give'&&M[f.from])bump(f.from,'gift',1.2);
 for(const a in M)if(!(a in score))score[a]=0;
 const ids=Object.keys(M).sort((a,b)=>score[b]-score[a]||M[a].n-M[b].n).slice(0,isPhone()?28:44);if(me&&M[me]&&!ids.includes(me))ids.push(me);
 const people=ids.map(a=>{const m=M[a],o=pil[a]||{},top=Object.keys(o).sort((x,y)=>o[y]-o[x])[0]||null;
  return{id:a,label:m.name,code:avCode(a),me:a===me,pillar:top,tip:`${m.name}${m.where||m.country?' · '+[m.where,regionName(m.country)].filter(Boolean).join(', '):''} · ${m.done} trade${m.done===1?'':'s'}${m.vhours?` · ${fmt(m.vhours)} volunteer h`:''}`}});
 const inSq=new Set(ids),trades=T.filter(t=>inSq.has(t.provider)&&inSq.has(t.receiver)).slice(0,36).map(t=>{const L=V.listings[t.listing],W=t.swap&&V.listings[t.swap];return{id:t.id,a:t.provider,b:t.receiver,pillar:L?L.pillar:'goods',swapPillar:W?W.pillar:null}});
 V.flows.filter(f=>f.kind==='give'&&inSq.has(f.from)&&inSq.has(f.to)).slice(-12).forEach(f=>trades.push({id:f.id,a:f.from,b:f.to,pillar:'gift',swapPillar:null}));
 const tip=N.best.at(-1);return{people,trades,height:tip?tip.height:0}}
const isPhone=()=>document.documentElement.dataset.app==='phone'||matchMedia('(max-width: 600px)').matches;
function squareCard(){const on=store.get('square',true);
 if(!on)return`<p class="note sqoff"><button class="lnk" data-act="sqtoggle">Show the 3D market square</button></p>`;
 return`<section class="card sqcard"><div class="sqhead"><div><h2>Market square</h2><p class="note">Everyone here is a member, shown as the avatar they designed. When two people trade, they meet and hand their parcels across, coloured by what changed hands. Click someone to see their profile, or a stall to show its listings.</p></div>
 <div class="acts"><button class="btn ghost sm" data-act="avatar">${meM()?'Design your avatar':'Avatars'}</button><button class="btn ghost sm" data-act="sqtoggle">Hide square</button></div></div>
 <div id="sqslot"></div><div class="legend"><span><i style="background:var(--p-goods)"></i>Goods</span><span><i style="background:var(--p-service)"></i>Services</span><span><i style="background:var(--p-knowledge)"></i>Knowledge</span><span><i style="background:var(--p-gift)"></i>Gifts</span></div></section>`}
function mountSquare(){const slot=$('#sqslot');if(!slot)return;
 if(!SQ.el){SQ.el=document.createElement('div');SQ.el.className='fig sqfig';
  SQ.el.innerHTML=`<canvas tabindex="0" role="img" aria-label="3D market square"></canvas><div class="zoom"><button data-act="sqzoom" data-f="1.2" aria-label="Zoom in">+</button><button data-act="sqzoom" data-f="0.83" aria-label="Zoom out">−</button><button data-act="sqreset" aria-label="Reset view">⟲</button><button data-act="sqauto" aria-label="Pause turning" aria-pressed="false">❚❚</button></div><p class="sqempty" hidden>The square fills up as people join and trade.</p>`;
  SQ.api=window.BBMarket?BBMarket.create(SQ.el.querySelector('canvas'),{sprite:avSprite,onPick:a=>personDlg(a),onStall:p=>{if(p==='gift'){location.hash='#give';return}UI.pillar=p;render();const g=$('#main .grid');if(g)g.scrollIntoView({behavior:'smooth',block:'start'});toast('Showing '+String(PILLARS[p]||p).toLowerCase()+' listings')},empty:''}):null}
 slot.appendChild(SQ.el);
 if(!SQ.api){SQ.el.querySelector('canvas').replaceWith(Object.assign(document.createElement('p'),{className:'empty',textContent:'The 3D square could not load.'}));return}
 const d=squareData();SQ.api.setData(d);SQ.el.querySelector('.sqempty').hidden=d.people.length>0;
 SQ.el.querySelector('canvas').setAttribute('aria-label',`3D market square with ${d.people.length} member avatar${d.people.length===1?'':'s'} and ${d.trades.length} recent trade${d.trades.length===1?'':'s'} played out between them. The listings below have the same information.`);
 const ab=SQ.el.querySelector('[data-act=sqauto]');if(ab){const st=!SQ.api.auto;ab.setAttribute('aria-pressed',String(st));ab.setAttribute('aria-label',st?'Turn the square':'Pause turning');ab.textContent=st?'▶':'❚❚'}}
function avatarDlg(){const m=meM();if(!m){openDlg(`<h2>Avatars</h2><p>Every member has an avatar. It appears in the market square, on the leaderboard and on their profile. Join to design your own.</p>`,async()=>{},null,'Close',true);return}
 openDlg(`<h2>Design your avatar</h2><p class="note">It shows in the market square, on the leaderboard and on your profile. Saving signs a profile update on the ledger.</p>${avPicker(avCode(m.addr))}`,
  async fd=>{const tx=await act('PROFILE',{country:m.country,where:m.where,langs:m.langs,bio:m.bio,skills:m.skills,learn:m.learn||[],noboard:!!m.noboard,av:fv(fd,'av')});if(!tx)return false;toast('Avatar saved')},null,'Save avatar');avWire()}
UI.vq={sector:'services',unit:'hour',q:'',hours:1,work:1,skill:'',cond:'good',price:''};UI.marea='';
// ================= mentorship =================
const MSTAT={asked:'Waiting for an answer',active:'Active',declined:'Declined',withdrawn:'Withdrawn',graduated:'Graduated',ended:'Ended'};
const myMentorships=(V,a)=>Object.values(V.mentorships||{}).filter(x=>x.mentor===a||x.mentee===a).sort((x,y)=>(y.started||y.created)-(x.started||x.created));
const activeMentor=(V,a)=>Object.values(V.mentorships||{}).find(x=>x.mentee===a&&x.status==='active');
function topArea(V,a){const c={};for(const L of Object.values(V.listings))if(L.owner===a&&!L.hidden)c[L.sector]=(c[L.sector]||0)+1;return Object.keys(c).sort((x,y)=>c[y]-c[x])[0]||null}
function mentorMatches(a,area){const V=N.view,me=V.members[a];if(!me)return[];const R=reps(V),myL=new Set(langsOf(me)),want=new Set((me.learn||[]).map(s=>s.toLowerCase()));
 const mine={};for(const L of Object.values(V.listings))if(L.owner===a&&!L.hidden)mine[L.sector]=1;
 return Object.values(V.members).filter(m=>m.addr!==a&&m.mentor&&m.mentor.on).map(m=>{const why=[];let s=0;const free=m.mentor.cap-mentees(V,m.addr);
  if(area&&m.mentor.areas.includes(area)){s+=30;why.push('Mentors in '+SECTORS[area].l.toLowerCase())}
  const sh=m.mentor.areas.filter(x=>mine[x]&&x!==area);if(sh.length){s+=Math.min(20,10*sh.length);why.push('Knows '+sh.map(x=>SECTORS[x].l.toLowerCase()).join(' and ')+', where you trade too')}
  const ml=langsOf(m),teach=(m.skills||[]).filter(x=>want.has(x.toLowerCase())).map(x=>ml.includes(x.toLowerCase())?cap1(x):x);if(teach.length){s+=Math.min(30,15*teach.length);why.push('Teaches '+teach.join(', ')+', which you want to learn')}
  if(me.country&&m.country===me.country){s+=12;why.push('Also in '+regionName(m.country))}
  const lang=langsOf(m).filter(x=>myL.has(x));if(lang.length){s+=10;why.push('Speaks '+lang.map(cap1).join(', '))}else if(myL.size&&langsOf(m).length)why.push('No shared language listed');
  const r=R[m.addr]||{score:0};s+=r.score*0.2;if(m.graduates){s+=Math.min(8,m.graduates*4);why.push(m.graduates+' newcomer'+(m.graduates>1?'s':'')+' graduated')}
  return{m,score:Math.round(Math.min(100,s)),why,free,rep:r.score}}).sort((x,y)=>(y.free>0)-(x.free>0)||y.score-x.score)}
const mstep=(l,v,need)=>`<div><span>${l}</span><i class="pbar"><s style="width:${Math.min(100,v/need*100).toFixed(0)}%"></s></i><small>${Math.min(v,need)} of ${need}</small></div>`;
function mentorCard(X,a){const V=N.view,isM=X.mentor===a,o=isM?X.mentee:X.mentor,T=V.members[X.mentee],id=esc(X.id);let acts='';
 if(X.status==='asked'&&isM)acts=`<button class="btn sm" data-act="mreply" data-id="${id}" data-ok="1">Accept</button><button class="btn ghost sm" data-act="mreply" data-id="${id}">Decline</button>`;
 else if(X.status==='asked')acts=`<button class="btn ghost sm" data-act="mend" data-id="${id}">Withdraw request</button>`;
 else if(X.status==='active'){const ready=X.checks.length>=GRAD_CHECKS&&T&&T.done>=GRAD_T;
  acts=`<button class="btn sm" data-act="mcheck" data-id="${id}">Log a session</button><button class="btn ghost sm" data-act="msg" data-a="${esc(o)}">Message</button>`;
  if(isM)acts+=`<button class="btn sea sm" data-act="mgrad" data-id="${id}" ${ready?'':'disabled'} title="${ready?'Graduate this newcomer':`Needs ${GRAD_CHECKS} sessions and ${GRAD_T} completed trades`}">Graduate</button>`;
  acts+=`<button class="btn ghost sm" data-act="mend" data-id="${id}">End</button>`}
 const prog=X.status==='active'||X.status==='graduated'?`<div class="mprog">${mstep('Sessions',X.checks.length,GRAD_CHECKS)}${mstep('Completed trades',T?T.done:0,GRAD_T)}</div>`:'';
 return`<article class="card mcard"><div class="mhead">${avatarOf(o,44)}<div><h3>${isM?'Mentoring':'Mentor:'} <button class="lnk" data-act="person" data-a="${esc(o)}">${esc(nameOf(o))}</button></h3><small>${esc(SECTORS[X.area]?SECTORS[X.area].l:'')} · <span class="mst mst-${X.status}">${MSTAT[X.status]}</span> · ${esc(when(X.started||X.created))}</small></div></div>
 <p class="mgoal">“${esc(X.goal)}”</p>${X.note?`<p class="note">${esc(nameOf(X.mentor))}: “${esc(X.note)}”</p>`:''}${prog}
 ${X.checks.length?`<ol class="mlog" aria-label="Sessions">${X.checks.slice(-3).reverse().map(c=>`<li><b>${esc(nameOf(c.by))}</b> · ${esc(when(c.at))}<br>${esc(c.note)}</li>`).join('')}</ol>${X.checks.length>3?`<p class="note">and ${X.checks.length-3} earlier session${X.checks.length-3>1?'s':''}</p>`:''}`:''}
 ${X.endNote?`<p class="note">${esc(nameOf(X.endedBy))}: “${esc(X.endNote)}”</p>`:''}${acts?`<div class="acts">${acts}</div>`:''}</article>`}
const matchRow=(r,area)=>`<li class="mmatch">${avatarOf(r.m.addr,48)}<div class="mw"><b><button class="lnk" data-act="person" data-a="${esc(r.m.addr)}">${esc(r.m.name)}</button></b><small>${esc([r.m.where,regionName(r.m.country)].filter(Boolean).join(', '))} · reputation ${r.rep} · ${r.m.done} trades</small>
 <ul class="mwhy">${r.why.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>${r.m.mentor.note?`<p class="note">“${esc(r.m.mentor.note)}”</p>`:''}</div>
 <div class="mscore"><b>${r.score}</b><small>match score</small><small>${r.free>0?`${r.free} of ${r.m.mentor.cap} place${r.m.mentor.cap>1?'s':''} free`:'Full right now'}</small>${r.free>0?`<button class="btn sm" data-act="mask" data-a="${esc(r.m.addr)}" data-area="${area}">Ask</button>`:''}</div></li>`;
function dirCard(x){const free=x.mentor.cap-mentees(N.view,x.addr),r=rep(x.addr);
 return`<article class="card mcard"><div class="mhead">${avatarOf(x.addr,44)}<div><h3><button class="lnk" data-act="person" data-a="${esc(x.addr)}">${esc(x.name)}</button>${isMe(x.addr)?' <span class="badge">you</span>':''}</h3><small>${esc([x.where,regionName(x.country)].filter(Boolean).join(', '))} · reputation ${r.score} · ${x.done} trades</small></div></div>
 <p class="mareas">${x.mentor.areas.map(k=>`<span class="mtag">${esc(SECTORS[k].l)}</span>`).join('')}</p>${x.mentor.note?`<p>“${esc(x.mentor.note)}”</p>`:''}
 <p class="note">${free>0?`${free} of ${x.mentor.cap} place${x.mentor.cap>1?'s':''} free`:'Full right now'}${x.graduates?` · ${x.graduates} graduated`:''}${x.langs?' · speaks '+esc(x.langs):''}</p></article>`}
function newcomersFor(m){const V=N.view,sk=new Set((m.skills||[]).map(s=>s.toLowerCase())),taken=new Set(Object.values(V.mentorships||{}).filter(x=>x.status==='active'||x.status==='asked').map(x=>x.mentee));
 const list=Object.values(V.members).filter(x=>x.addr!==m.addr&&x.done<MENTEE_MAX&&!taken.has(x.addr)&&!(x.mentor&&x.mentor.on)).map(x=>{const w=(x.learn||[]).filter(s=>sk.has(s.toLowerCase())),ta=topArea(V,x.addr);return{x,w,s:w.length*2+(ta&&m.mentor.areas.includes(ta)?1:0)+(x.country===m.country?1:0)}}).filter(o=>o.s>0).sort((p,q)=>q.s-p.s).slice(0,4);
 if(!list.length)return'';
 return`<h3>Newcomers you could help</h3><p class="note">Newcomers send the request, so a friendly message is a good way to start.</p><ul class="mnew">${list.map(o=>`<li>${avatarOf(o.x.addr,32)}<span><button class="lnk" data-act="person" data-a="${esc(o.x.addr)}">${esc(o.x.name)}</button><small>${o.x.done} trade${o.x.done===1?'':'s'}${o.w.length?' · wants to learn '+esc(o.w.join(', ')):''}</small></span><button class="btn ghost sm" data-act="msg" data-a="${esc(o.x.addr)}">Message</button></li>`).join('')}</ul>`}
function mentorPanel(m){const on=m.mentor&&m.mentor.on,n=mentees(N.view,m.addr);
 if(!canMentor(m)&&!on)return`<section class="card"><h2>Become a mentor</h2><p class="note">Mentors have at least ${MENTOR_MIN} completed trades and an average rating of 4 stars or more. You have ${m.done} completed trade${m.done===1?'':'s'}${m.revN?`, averaging ${(m.revSum/m.revN).toFixed(1)} stars`:''}.</p><div class="mprog">${mstep('Completed trades',m.done,MENTOR_MIN)}</div></section>`;
 return`<section class="card"><h2>${on?'You are mentoring':'Become a mentor'}</h2><p class="note">${on?`In ${m.mentor.areas.map(x=>SECTORS[x].l.toLowerCase()).join(', ')} · ${n} of ${m.mentor.cap} place${m.mentor.cap>1?'s':''} taken${m.graduates?' · '+m.graduates+' graduated':''}`:'You can guide newcomers through their first trades. You choose the life areas and how many people you take on.'}</p>
 <div class="acts"><button class="btn sm" data-act="mentoron">${on?'Edit':'Start mentoring'}</button>${on?'<button class="btn ghost sm" data-act="mentoroff">Stop taking newcomers</button>':''}</div>${on?newcomersFor(m):''}</section>`}
function viewMentors(){const V=N.view,m=meM(),a=N.me&&N.me.addr,all=Object.values(V.mentorships||{});let h=connecting();
 const mentors=Object.values(V.members).filter(x=>x.mentor&&x.mentor.on),act=all.filter(x=>x.status==='active').length,grads=all.filter(x=>x.status==='graduated').length,sess=all.reduce((s,x)=>s+x.checks.length,0);
 h+=`<section class="card mhero"><h2>Learn the ropes from someone who has traded before</h2><p>Experienced traders help newcomers through their first trades: writing a listing people answer, pricing it fairly, staying safe and sorting out a problem. Mentoring is free. Requests, sessions and graduations are signed on the ledger.</p>
 <div class="kv"><div><b>${mentors.length}</b>mentor${mentors.length===1?'':'s'} taking newcomers</div><div><b>${act}</b>active mentorship${act===1?'':'s'}</div><div><b>${sess}</b>session${sess===1?'':'s'} logged</div><div><b>${grads}</b>graduate${grads===1?'':'s'}</div></div></section>`;
 if(!m)h+=`<div class="empty">Join to find a mentor or become one. <button class="lnk" data-act="join">Join the commons</button></div>`;
 else{const mine=myMentorships(V,a),open=mine.filter(x=>x.status==='asked'||x.status==='active'),asMentee=open.find(x=>x.mentee===a),asks=open.filter(x=>x.mentor===a&&x.status==='asked');
  if(open.length)h+=`<h2 class="msec">Your mentoring${asks.length?` <span class="badge">${asks.length} request${asks.length>1?'s':''} waiting</span>`:''}</h2><div class="mgrid">${open.map(x=>mentorCard(x,a)).join('')}</div>`;
  if(!asMentee&&m.done<MENTEE_MAX&&!(m.mentor&&m.mentor.on)){const area=SECTORS[UI.marea]?UI.marea:(topArea(V,a)||'services'),ms=mentorMatches(a,area).slice(0,5);
   h+=`<section class="card"><div class="sqhead"><div><h2>Your best mentor matches</h2><p class="note">You have ${m.done} completed trade${m.done===1?'':'s'}, so you can ask for a mentor until you reach ${MENTEE_MAX}. The match score weighs the life area you pick, skills you want to learn, where you live, shared languages and reputation. While a mentorship is active your credit limit is 2 hours higher.</p></div>
   <label class="f minl">Help with<select id="marea">${Object.entries(SECTORS).map(([k,x])=>`<option value="${k}" ${k===area?'selected':''}>${x.l}</option>`).join('')}</select></label></div>
   ${ms.length?`<ol class="mlist">${ms.map(r=>matchRow(r,area)).join('')}</ol>`:'<div class="empty">No mentors are taking newcomers yet.</div>'}</section>`}
  h+=mentorPanel(m)}
 h+=`<h2 class="msec">Mentors</h2>${mentors.length?`<div class="mgrid">${mentors.sort((x,y)=>rep(y.addr).score-rep(x.addr).score).map(dirCard).join('')}</div>`:'<div class="empty">Nobody is mentoring yet.</div>'}`;
 if(m){const past=myMentorships(V,a).filter(x=>!['asked','active'].includes(x.status));if(past.length)h+=`<h2 class="msec">Past mentoring</h2><div class="mgrid">${past.map(x=>mentorCard(x,a)).join('')}</div>`}
 h+=`<section class="card mrules"><h2>How mentoring works</h2><ol>
 <li><b>Mentors</b> have at least ${MENTOR_MIN} completed trades and an average rating of 4 stars or more. They choose the life areas they know and take on up to 5 newcomers.</li>
 <li><b>Newcomers</b> with fewer than ${MENTEE_MAX} completed trades can ask one mentor at a time. The mentor accepts or declines.</li>
 <li><b>Sessions.</b> Either of you logs each session with a short note, so progress is on the record. Keep private details out of notes.</li>
 <li><b>Backing.</b> While a mentorship is active, the newcomer’s credit limit is 2 hours higher.</li>
 <li><b>Graduation.</b> After ${GRAD_CHECKS} sessions and ${GRAD_T} completed trades the mentor can graduate the newcomer. Graduations count toward the Mentor badge and the mentor’s community score.</li>
 <li><b>Either of you can end it</b> at any time. Mentors never ask for anything in return: see the <a class="lnk" href="#safety">mentorship code</a>.</li></ol></section>`;
 return h}
function mentorOnDlg(){const m=meM();if(!m){joinDlg();return}const cur=m.mentor||{areas:[],cap:2,note:''};
 openDlg(`<h2>${m.mentor&&m.mentor.on?'Your mentoring':'Start mentoring'}</h2><p class="note">Newcomers see the life areas you pick and how many places you have free. You can change this or stop at any time.</p>
 <div class="f"><span>Life areas you know well <small>pick 1 to 4</small></span><div class="chk mchk">${Object.entries(SECTORS).map(([k,x])=>`<label><input type="checkbox" name="areas" value="${k}" ${cur.areas.includes(k)?'checked':''}> ${x.l}</label>`).join('')}</div></div>
 <label class="f">Newcomers at a time<select name="cap">${[1,2,3,4,5].map(n=>`<option ${n===cur.cap?'selected':''}>${n}</option>`).join('')}</select></label>
 <label class="f">A note for newcomers<textarea name="note" maxlength="200" placeholder="What you can help with, and when you are free">${esc(cur.note||'')}</textarea></label>`,
 async fd=>{const tx=await act('MENTOR',{on:true,areas:fd.getAll('areas').map(String),cap:Number(fd.get('cap')),note:fv(fd,'note')});if(!tx)return false;toast(m.mentor&&m.mentor.on?'Mentoring updated':'You are now a mentor')},null,'Save')}
function maskDlg(addr,area){const M=N.view.members[addr];if(!M||!M.mentor)return;if(!meM()){joinDlg();return}
 openDlg(`<h2>Ask ${esc(M.name)} to mentor you</h2><div class="mhead">${avatarOf(addr,44)}<p class="note">${esc(M.mentor.note||'')}</p></div>
 <label class="f">Help with<select name="area">${M.mentor.areas.map(k=>`<option value="${k}" ${k===area?'selected':''}>${esc(SECTORS[k].l)}</option>`).join('')}</select></label>
 <label class="f">What would you like help with?<textarea name="goal" maxlength="280" placeholder="For example: pricing my first listing, meeting safely, my first swap"></textarea></label>
 <p class="note">Your request and the answer are signed on the ledger. Mentors never ask for anything in return.</p>`,
 async fd=>{const tx=await act('MASK',{mentor:addr,area:fv(fd,'area'),goal:fv(fd,'goal')});if(!tx)return false;toast('Request sent to '+M.name)},null,'Send request')}
function mreplyDlg(id,ok){const X=N.view.mentorships[id];if(!X)return;
 openDlg(`<h2>${ok?'Mentor':'Decline'} ${esc(nameOf(X.mentee))}</h2><p>“${esc(X.goal)}”</p><label class="f">${ok?'A welcome note':'A kind word'} <small>optional</small><textarea name="note" maxlength="200"></textarea></label>`,
 async fd=>{const tx=await act('MREPLY',{id,ok:!!ok,note:fv(fd,'note')});if(!tx)return false;toast(ok?'Mentorship started':'Request declined')},null,ok?'Start mentoring':'Decline')}
function mcheckDlg(id){const X=N.view.mentorships[id];if(!X)return;
 openDlg(`<h2>Log a session</h2><p class="note">With ${esc(nameOf(isMe(X.mentor)?X.mentee:X.mentor))}. Session notes are public on the ledger, so keep private details out.</p><label class="f">What did you cover?<textarea name="note" maxlength="280" placeholder="For example: priced the composting consultation and rewrote the listing together"></textarea></label>`,
 async fd=>{const tx=await act('MCHECK',{id,note:fv(fd,'note')});if(!tx)return false;toast('Session logged')},null,'Log session')}
function mendDlg(id,grad){const X=N.view.mentorships[id];if(!X)return;const asked=X.status==='asked',T=N.view.members[X.mentee]||{done:0};
 openDlg(`<h2>${grad?'Graduate '+esc(nameOf(X.mentee)):asked?'Withdraw your request':'End this mentorship'}</h2><p>${grad?`${esc(nameOf(X.mentee))} has ${X.checks.length} sessions and ${T.done} completed trades. Graduating ends the mentorship on a high note and counts toward your Mentor badge.`:asked?'Your request to '+esc(nameOf(X.mentor))+' will be withdrawn.':'Either of you can end a mentorship at any time. The extra 2 hours of credit stop when it ends.'}</p><label class="f">A note for the record <small>optional</small><textarea name="note" maxlength="280"></textarea></label>`,
 async fd=>{const tx=await act('MEND',{id,how:grad?'graduated':'ended',note:fv(fd,'note')});if(!tx)return false;toast(grad?'Graduated. Well done!':asked?'Request withdrawn':'Mentorship ended')},null,grad?'Graduate':asked?'Withdraw':'End mentorship')}

// ================= trade protection =================
const SHIELD='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.3-4.4" stroke-linecap="round"/></svg>';
function protectText(T){const a=N.me.addr,st=T.status,c=Object.keys(T.confirms);
 if(st==='proposed')return'Nothing moves until you both agree, and then both confirm it happened.';
 if(st==='accepted'&&!c.length)return'Protected: no hours move until you both confirm it happened. Either of you can report a problem.';
 if(st==='accepted'){const by=c[0],left=N.net.silence-(Date.now()-T.confirms[by]);return isMe(by)?`You confirmed. ${nameOf(otherOf(T,a))} has ${dur(left)} to confirm or report a problem; after that you can finalize.`:`${nameOf(by)} confirmed. You have ${dur(left)} to confirm or report a problem.`}
 if(st==='disputed')return'Frozen: no hours move until you agree a settlement or the jury decides.';
 return T.resolvedBy==='jury'?'Settled by a community jury.':T.resolvedBy==='agreement'?'Settled by agreement.':T.resolvedBy==='silence'?'Finalized after the other side stayed silent.':'Settled: you both confirmed it happened.'}
function protectStrip(T){if(!N.me)return'';const a=N.me.addr,st=T.status;if((T.provider!==a&&T.receiver!==a)||st==='cancelled'||st==='void')return'';
 const c=Object.keys(T.confirms).length,at=st==='proposed'?0:st==='accepted'?(c?2:1):st==='disputed'?2:4;
 return`<div class="prot${st==='disputed'?' frz':''}"><span class="pshield">${SHIELD}</span><div><ol class="psteps" aria-label="Trade protection, step ${Math.min(at+1,4)} of 4">${['Agreed','Hours held','Both confirm','Settled'].map((s,i)=>`<li class="${i<at?'done':i===at?'now':''}">${s}</li>`).join('')}</ol><p>${esc(protectText(T))} <a class="lnk" href="#safety">How you are protected</a></p></div></div>`}
function safetyCheck(L){const V=N.view,o=V.members[L.owner],a=N.me&&N.me.addr,out=[],add=(lv,t)=>out.push({lv,t});if(!o)return{lv:'ok',items:[]};const R=rep(L.owner);
 if(!o.done&&!o.vouches)add('warn',`${o.name} has no completed trades or vouches yet. Start with something small.`);
 else add('ok',`${o.name}: ${R.tier.toLowerCase()}, reputation ${R.score}, ${o.done} completed trade${o.done===1?'':'s'}, ${o.vouches} vouch${o.vouches===1?'':'es'}.`);
 if(R.bad>=1)add('warn',`${o.name} has ${fmt(R.bad)} broken or lost trade${R.bad===1?'':'s'} on the record.`);
 if(R.n>=2&&R.mean<3.5)add('warn',`${o.name}’s reviews average ${R.mean.toFixed(1)} stars.`);
 if(L.flags){const why=[...new Set(Object.values(L.reports||{}))].map(r=>RREASONS[r]?RREASONS[r].toLowerCase():r);add('warn',`Reported by ${L.flags} member${L.flags>1?'s':''}${why.length?': '+why.join(', '):''}.`)}
 for(const c of complianceOf(L))if(c.k!=='area'&&c.k!=='ship')add(c.lv==='block'?'high':c.lv,c.msg);
 if(SAFE[L.sector])add('info',SAFE[L.sector]);
 if(L.reach==='ships')add('info','Add tracking numbers to the trade notes, so a jury can see them if something goes wrong.');
 if(L.reach==='local')add('info','The first time, meet somewhere public or tell a friend where you are going.');
 if(a&&V.members[a]){const X=activeMentor(V,a);if(X&&X.mentor!==L.owner)add('info',`Your mentor ${nameOf(X.mentor)} can look this over with you before you agree.`);
  if(Object.values(V.mentorships||{}).some(x=>x.status==='active'&&((x.mentor===a&&x.mentee===L.owner)||(x.mentee===a&&x.mentor===L.owner))))add('info','You are in a mentorship together. Mention it in your message so the trade stays transparent.')}
 add('ok','Protected: no hours move until you both confirm, and either of you can open a dispute.');
 const w=out.filter(x=>x.lv==='warn').length,hi=out.some(x=>x.lv==='high');return{lv:hi||w>=2?'high':w?'warn':'ok',items:out}}
const SCL={ok:'looks fine',warn:'take care',high:'be careful'};
function safetyBox(s){if(!s.items.length)return'';const ord={high:0,warn:1,info:2,ok:3};
 return`<details class="scheck lv-${s.lv}" ${s.lv!=='ok'?'open':''}><summary>${SHIELD}<b>Safety check: ${SCL[s.lv]}</b><small>${s.items.filter(x=>x.lv==='warn'||x.lv==='high').length||'no'} warning${s.items.filter(x=>x.lv==='warn'||x.lv==='high').length===1?'':'s'}</small></summary><ul>${s.items.slice().sort((x,y)=>ord[x.lv]-ord[y.lv]).map(x=>`<li class="si-${x.lv}">${esc(x.t)}</li>`).join('')}</ul></details>`}

// ================= policies and compliance =================
const POLICY_V='1.0',POLICY_FROM=Date.UTC(2026,11,14);
const CRULES=[
 {k:'money',lv:'block',l:'Money and payment requests',re:/\b(pay ?pal|venmo|zelle|cash ?app|revolut|western union|moneygram|wire transfer|bank transfer|iban|bitcoin|btc|ethereum|crypto(currency|currencies)?|usdt|tether|gift ?cards?|e-?transfer|vouchers?)\b/i,msg:'Mentions a payment method. Trades here are settled in hours or swaps only.'},
 {k:'price',lv:'warn',l:'Prices in money',re:/[$€£¥₹₦₵]\s?\d|\b\d+(?:[.,]\d+)?\s?(?:usd|eur|gbp|inr|ngn|ghs|kes|dollars?|euros?|rupees?)\b|\bcash\b/i,msg:'Looks like a money price. Value it in hours instead.'},
 {k:'weapons',lv:'block',l:'Weapons, ammunition and explosives',re:/(?<!\b(glue|nail|staple|heat|caulk|caulking|grease|spray|paint|water|nerf|toy|massage|squirt|foam|label|price|soldering|airbrush|hot glue) )\b(guns?\b|firearms?|pistols?|rifles?|shotguns?|ammo\b|ammunition|switchblades?|tasers?|pepper spray|explosives?)/i,msg:'Weapons, ammunition and explosives are not allowed.'},
 {k:'drugs',lv:'block',l:'Drugs and medicines',re:/\b(cocaine|heroin|mdma|ecstasy pills|meth|methamphetamine|lsd|opioids?|oxycodone|fentanyl|xanax|adderall|cannabis|marijuana|thc|psilocybin|magic mushrooms|prescription (drugs?|medicines?|meds|pills)|antibiotics|insulin|steroids|painkillers|medications?|medicines)\b/i,msg:'Drugs and medicines, including prescription medicines, are not allowed.'},
 {k:'alcohol',lv:'block',l:'Alcohol and tobacco',re:/\b(alcohol(?!-free)|wines?(?! ?(glass|glasses|rack|racks|crate|crates|making kit))|beers?(?! ?(glass|glasses|garden|brewing kit))|vodka|whiske?y|liquor|liqueurs?|cigarettes?|cigars?|tobacco|vapes?|vaping|e-?cigs?|e-?cigarettes?)\b/i,msg:'Alcohol and tobacco are not allowed.'},
 {k:'animals',lv:'block',l:'Live animals',re:/\b(livestock|live (animals?|chickens|hens|fish|birds?)|(puppy|puppies|kittens?|dogs?|cats?|rabbits?|chickens?|hens?|goats?) (for|to) (adoption|adopt|rehome|rehoming|sale|swap|trade|a good home))\b/i,msg:'Live animals cannot be traded. Pet care and dog walking are fine.'},
 {k:'fake',lv:'block',l:'Counterfeit, pirated or stolen goods',re:/\b(counterfeit|knock-?offs?|fake (designer|brand|branded|id)|stolen goods|cracked software|pirated)\b/i,msg:'Counterfeit, pirated or stolen goods are not allowed.'},
 {k:'adult',lv:'block',l:'Adult content and services',re:/\b(adult (content|services|entertainment)|xxx|porn\w*|sexual services?)\b/i,msg:'Adult content and services are not allowed.'},
 {k:'personal',lv:'block',l:'Identity documents and accounts',re:/\b(passports?|national id( cards?)?|identity cards?|id cards?|social security (numbers?|cards?)|bank (account )?details|login details|account logins?|account credentials)\b(?!\s*(photo|photos|picture|pictures|renewal|application))/i,msg:'Identity documents, accounts and personal data cannot be traded.'},
 {k:'hazard',lv:'warn',l:'Hazardous materials',re:/\b(fireworks?|gasoline|petrol|propane|pesticides?|herbicides?|asbestos|lithium batter(y|ies))\b/i,msg:'Hazardous materials: check local rules. Most cannot be shipped.'},
 {k:'recall',lv:'warn',l:'Safety equipment',re:/\b(car seats?|cribs?|cots?|helmets?|smoke alarms?)\b/i,msg:'Safety equipment: check it is not recalled, expired or damaged.'},
 {k:'licence',lv:'info',l:'Licensed work',re:/\b(medical|diagnos\w*|therapy|therapist|nurs(e|ing)|legal advice|lawyer|solicitor|tax advice|financial advice|investments?|electrical wiring|electrician|gas (fitting|boiler)|plumbing)\b/i,msg:'This kind of work can need a licence or insurance where you live. Say whether you hold one.'}];
function complianceOf(o){const txt=[o.title,o.desc,o.wants].filter(Boolean).join(' '),out=[];
 for(const r of CRULES)if(r.re.test(txt))out.push({k:r.k,lv:r.lv,msg:r.msg});
 if(o.sector&&SAFE[o.sector])out.push({k:'area',lv:'info',msg:SAFE[o.sector]});
 if(o.reach==='ships')out.push({k:'ship',lv:'info',msg:'Shipping: declare the contents, follow customs rules and put tracking in the trade notes.'});
 if(o.hours>0&&o.kind==='offer'&&!o.auction){const s=marketStats(o);if(s.n>=3&&o.hours>s.q3*2&&o.hours>s.med*2.5)out.push({k:'value',lv:'warn',msg:`Asks ${fmt(o.hours)} h, far above the ${fmt(r4(s.med))} h that is typical for similar offers. Explain why, or try the value check.`})}
 return out}
const r4=v=>Math.round(v*4)/4;
const listInput=si=>f=>{si(f);const box=$('#lcheck');if(!box)return;const E=f.elements,g=n=>E[n]?E[n].value:'';box.innerHTML=listHints({title:g('title'),desc:g('desc'),wants:g('wants'),sector:g('sector'),reach:g('reach'),kind:g('kind')||'offer',hours:Number(g('hours'))||0,unit:g('unit')||'each',auction:!!E.dur})};
function listHints(o){const c=complianceOf(o).filter(x=>x.k!=='area'),s=o.hours>0&&!o.auction?marketStats(o):null;let h='';
 if(s&&s.n)h+=`<p class="vhint">${SICON.value}<span>Similar offers${SECTORS[o.sector]?' in '+esc(SECTORS[o.sector].l.toLowerCase()):''} usually ask <b>${esc(fmt(r4(s.med)))} h</b>${s.n>=4?`, most between ${esc(fmt(r4(s.q1)))} and ${esc(fmt(r4(s.q3)))} h`:''} (${s.n} compared${s.mixed?', mixed rates':''}). The Value check page compares it with industry rates too.</span></p>`;
 if(c.length)h+=`<ul class="lchk">${c.map(x=>`<li class="si-${x.lv==='block'?'high':x.lv}">${esc(x.msg)}</li>`).join('')}</ul>`;
 return h}
function listingScan(){const out=[];for(const L of Object.values(N.view.listings)){if(!L.active||L.hidden)continue;const c=complianceOf(L).filter(x=>x.lv!=='info');if(c.length)out.push({L,c})}return out.sort((a,b)=>(b.c.some(x=>x.lv==='block'))-(a.c.some(x=>x.lv==='block')))}
function myProtection(m){const V=N.view,a=m.addr,T=Object.values(V.trades).filter(t=>(t.provider===a||t.receiver===a)&&['proposed','accepted','disputed'].includes(t.status)).sort((x,y)=>y.updated-x.updated);
 return`<section class="card"><h3>Your protection right now</h3><div class="kv sm"><div><b>${esc(sfmt(m.bal))} h</b>balance</div><div><b>−${limitOf(m)} h</b>credit limit${m.menteeOf?', with 2 h mentor backing':''}</div><div><b>${T.length}</b>open trade${T.length===1?'':'s'}</div><div><b>${T.filter(t=>t.status==='disputed').length}</b>in dispute</div></div>
 ${T.length?`<ul class="plist">${T.slice(0,6).map(t=>{const L=V.listings[t.listing];return`<li><b>${esc(L?L.title:'A trade')}</b> <span class="note">with ${esc(nameOf(otherOf(t,a)))}</span>${protectStrip(t)}</li>`}).join('')}</ul>${T.length>6?`<p class="note">and ${T.length-6} more in <a class="lnk" href="#trades">My trades</a></p>`:''}`:'<p class="note">No open trades right now.</p>'}</section>`}
function myChecklist(m){const V=N.view,a=m.addr,mine=Object.values(V.listings).filter(L=>L.owner===a&&L.active),flag=mine.filter(L=>complianceOf(L).some(x=>x.lv==='block'||x.lv==='warn'));
 const hid=Object.values(V.listings).filter(L=>L.owner===a&&L.hidden).length,need=needsMe().length,stm=Object.values(V.trades).filter(t=>t.status==='disputed'&&(t.provider===a||t.receiver===a)&&!t.dispute.statements[a]).length;
 const row=(ok,t,s)=>`<li class="${ok?'rc-ok':'rc-todo'}"><span aria-hidden="true">${ok?'✓':'!'}</span><div><b>${t}</b>${s?`<small>${s}</small>`:''}</div></li>`;
 return`<section class="card"><h3>Your checklist</h3><ul class="rcheck">
 ${row(true,'Agreed to the community guidelines '+GUIDE,'When you joined. Signed on the ledger.')}
 ${row(!!m.country,m.country?'Country set: '+esc(regionName(m.country)):'Add your country','Local law notices and matches depend on it.'+(m.country?'':' <button class="lnk" data-act="profile">Edit profile</button>'))}
 ${row(!flag.length,flag.length?`${flag.length} of your listings need attention`:'Your listings pass the policy check',flag.length?flag.map(L=>esc(L.title)).join(', '):`${mine.length} active listing${mine.length===1?'':'s'} checked`)}
 ${row(!hid,hid?`${hid} listing${hid>1?'s were':' was'} hidden after reports`:'No listings hidden after reports','')}
 ${row(!need,need?`${need} trade${need>1?'s need':' needs'} your reply or a review`:'No trades waiting for your reply or a review',need?'<a class="lnk" href="#trades">Open My trades</a>':'')}
 ${row(!stm,stm?`Add your statement to ${stm} dispute${stm>1?'s':''}`:'No disputes waiting for your statement','')}</ul></section>`}
function viewSafety(){const V=N.view,m=meM(),B=BRANDS[brandId()],ref=refHour();let h=connecting();
 const scan=listingScan(),act=Object.values(V.listings).filter(L=>L.active&&!L.hidden).length,hid=Object.values(V.listings).filter(L=>L.hidden).length,disp=Object.values(V.trades).filter(t=>t.status==='disputed').length;
 const blocks=CRULES.filter(r=>r.lv==='block'),warns=CRULES.filter(r=>r.lv==='warn');
 h+=`<article class="guide safety"><div class="toc">${[['protect','Trade protection'],['checks','Safety checks'],['policies','Policies'],['compliance','Compliance'],['record','Your barter record']].map(([i,l])=>`<button class="btn ghost sm" data-act="goto" data-to="s-${i}">${l}</button>`).join('')}</div>
 <h2 id="s-protect">Trade protection</h2>
 <p>${esc(B.name)} never holds money, so there is no balance anyone can steal. What can go wrong is a trade that does not happen as agreed. Every trade on the ledger goes through four protected steps:</p>
 <ol class="pflow"><li><b>Agreed</b><span>A signed proposal and a signed acceptance. Nothing moves yet, and either side can call it off.</span></li><li><b>Hours held</b><span>The ledger checks both credit limits at acceptance, so nobody can promise hours they cannot cover.</span></li><li><b>Both confirm</b><span>Hours move only when both confirm it happened. If one side goes silent for ${esc(N.net.silenceText)}, the other can finalize.</span></li><li><b>Dispute</b><span>Until then either side can freeze the trade, offer a settlement or ask a community jury of ${JURY}.</span></li></ol>
 <table class="cover"><caption>What is covered</caption><thead><tr><th scope="col">Problem</th><th scope="col">What happens</th></tr></thead><tbody>
 <tr><th scope="row">${esc(DREASONS['not-received'])}</th><td>Dispute it. It is usually settled as void, so no hours move.</td></tr>
 <tr><th scope="row">${esc(DREASONS['not-as-described'])}</th><td>Dispute it. Full, half or void value, by agreement or by the jury.</td></tr>
 <tr><th scope="row">${esc(DREASONS.partial)}</th><td>Half value is the usual settlement.</td></tr>
 <tr><th scope="row">${esc(DREASONS['no-response'])}</th><td>After ${esc(N.net.silenceText)} you can finalize on your own, or open a dispute.</td></tr>
 <tr><th scope="row">Money, crypto or gift cards, or a deal made off the ledger</th><td class="bad">Not covered. Report the listing: it breaks the no-money policy.</td></tr>
 <tr><th scope="row">A problem after the trade settled</th><td>Leave an honest review within ${REVIEW_DAYS} days. The other person can reply once.</td></tr></tbody></table>
 ${m?myProtection(m):''}
 <h2 id="s-checks">Safety checks</h2>
 <p>Before you propose a trade, the listing shows a safety check worked out from the ledger. It looks at:</p>
 <ul><li>The other person’s record: completed trades, vouches, reputation, broken or lost trades and low ratings.</li><li>Reports from other members, and what they were for.</li><li>The listing’s text against the policies below, and whether it asks far more hours than similar offers.</li><li>Life-area advice, for example for housing, care, rides and shipping.</li><li>Your mentor, if you have one, so you can ask them first.</li></ul>
 <p>The same policy check runs while you write a listing. Anything on the prohibited list has to be removed before it can be posted. Questions? Ask in <a class="lnk" href="#forum/b/safety">Safety and disputes</a> in the forum.</p>
 <h2 id="s-policies">Policies</h2>
 <p class="note">Policies version ${POLICY_V}, in effect from ${esc(new Date(POLICY_FROM).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}))}. Joining means agreeing to the community guidelines; the other policies explain how they are applied.</p>
 <div class="polacc">
 <details open><summary>Community guidelines ${GUIDE}</summary><ul><li>Barter only: no money, cryptocurrency, gift cards, vouchers or anything used as currency.</li><li>Nothing illegal where either of you lives.</li><li>Describe what you offer honestly and value it in the time it really takes.</li><li>One identity per person. Vouch only for people you know.</li><li>Be courteous. Harassment and discrimination are not allowed.</li></ul></details>
 <details><summary>No-money policy</summary><p>Trades settle in hours or by swapping listings. Asking for money, crypto, gift cards or a payment app, or moving a deal off the ledger to pay for it, breaks the guidelines. Those deals are not protected, and the listing can be reported and hidden.</p></details>
 <details><summary>Prohibited and restricted items</summary><p><b>Not allowed:</b></p><ul>${blocks.map(r=>`<li>${esc(r.l)}</li>`).join('')}</ul><p><b>Allowed with care:</b></p><ul>${warns.filter(r=>r.k!=='price').map(r=>`<li>${esc(r.l)}: ${esc(r.msg.split(': ').slice(1).join(': ')||r.msg)}</li>`).join('')}<li>Licensed work such as health, legal, financial or electrical work: say whether you hold the licence or insurance it needs.</li></ul></details>
 <details><summary>Life areas with extra rules</summary><ul>${Object.entries(SAFE).map(([k,t])=>`<li><b>${esc(SECTORS[k].l)}.</b> ${esc(t)}</li>`).join('')}</ul></details>
 <details><summary>Trade protection and disputes</summary><p>Hours move only when both sides confirm. A silent side has ${esc(N.net.silenceText)} before the other can finalize. Either side can dispute a trade in progress; disputes settle by agreement or by a jury of up to ${JURY} members outside the trade who had a completed trade or a vouch before the dispute opened. With no majority, half value applies. Votes are public and signed.</p></details>
 <details><summary>Reviews and reports</summary><p>Only the two people in a completed trade can review it, once each, within ${REVIEW_DAYS} days. Reviews cannot be edited or deleted; the person reviewed can reply once. Members with trade history or a vouch can report a listing; three reports hide it for everyone and lower the owner’s reputation.</p></details>
 <details><summary>Mentorship code</summary><ul><li>Mentoring is free. Mentors never ask for hours, gifts or favours in return.</li><li>Never pressure a newcomer to trade with you. If you do trade together, say so in the trade message.</li><li>Keep session notes on the ledger short and free of private details.</li><li>Either side can end a mentorship at any time, and report a problem like any other.</li></ul></details>
 <details><summary>Forum</summary><ul><li>Posts and replies are signed, public to members and permanent. Keep addresses, phone numbers and payment details out of them.</li><li>No paid deals, no advertising outside barter, no harassment. Asking about the rules is always fine.</li><li>Members with a trade or a vouch can report a post; three reports hide it for everyone.</li><li>New members can start 3 threads a day and others 10. Everyone can post up to 40 replies a day.</li></ul></details>
 <details><summary>Invites and referrals</summary><ul><li>Invite real people you know. One identity per person: inviting your own second account breaks the guidelines.</li><li>Rewards are credit, never money: 1 extra hour for the new member, and 1 hour of credit limit for the person who invited them once they complete a first trade with someone else, up to 3 hours.</li><li>Nobody may charge, pay or ask for favours in return for an invite.</li></ul></details>
 <details><summary>Privacy and the public ledger</summary><p>Everything you sign is public and permanent: your name, profile, listings, trades, notes, statements, votes, reviews and mentoring sessions. Keep addresses and phone numbers out of them. Private messages are encrypted end to end and kept off the ledger. Nobody on ${esc(B.name)} should ever ask for your passwords, bank details or identity documents.</p></details>
 <details><summary>Taxes and local law</summary><p>Bartering is not tax-free everywhere. In some countries, including the United States, the fair value of goods and services you receive through barter can count as income. Keep a record of your trades (download it below) and ask a local tax adviser if you are unsure. Contracts, leases, licences and insurance follow the law where you live. This page is not legal or tax advice.</p></details>
 <details><summary>How the rules are enforced</summary><p>There is no central administrator who can edit or delete the ledger. Rules are enforced by the ledger itself (credit limits, confirmations, dispute windows), by member reports that hide listings, by juries, and by reputation, which falls with hidden listings, broken trades and lost disputes.</p></details></div>
 <h2 id="s-compliance">Compliance</h2>
 <p>Every open listing is checked against the policies in your browser. The results are the same for everyone, because they come from the public ledger.</p>
 <div class="kv"><div><b>${act}</b>open listing${act===1?'':'s'} checked</div><div><b>${scan.length}</b>need${scan.length===1?'s':''} attention</div><div><b>${hid}</b>hidden after reports</div><div><b>${disp}</b>open dispute${disp===1?'':'s'}</div></div>
 ${scan.length?`<ul class="cscan">${scan.slice(0,12).map(({L,c})=>`<li><div><button class="lnk" data-act="detail" data-id="${esc(L.id)}">${esc(L.title)}</button> <span class="note">· ${esc(nameOf(L.owner))}</span><ul>${c.map(x=>`<li class="si-${x.lv==='block'?'high':x.lv}">${esc(x.msg)}</li>`).join('')}</ul></div>${isMe(L.owner)?`<button class="btn ghost sm" data-act="delist" data-id="${esc(L.id)}">Withdraw</button>`:''}</li>`).join('')}</ul>`:'<p class="note">Every open listing passes the policy check.</p>'}
 ${m?myChecklist(m):''}
 <h2 id="s-record">Your barter record</h2>
 <p>A spreadsheet of your completed trades: date, who with, what each of you gave, the value in hours, and the time credits that moved. Some countries treat barter as income, so it is worth keeping.</p>
 ${refForm(ref)}
 ${m?recordSummary(m,ref)+`<div class="acts"><button class="btn" data-act="csvrecord">Download my barter record (CSV)</button></div>`:'<p class="note">Join to keep a record of your trades.</p>'}
 </article>`;
 return h}
const refHour=()=>{const r=store.get('refhour',null);return r&&Number(r.rate)>0?{cur:String(r.cur||''),rate:Number(r.rate)}:null};
const refForm=ref=>`<fieldset class="vref"><legend>Reference hour <small>optional</small></legend><p class="note">To turn hours into a local price for your records or the value check, enter roughly what an hour of average paid work earns where you live. It stays in this browser and never creates a payment.</p><div class="row2"><label class="f">Currency<input id="refcur" maxlength="6" value="${esc(ref?ref.cur:'')}" placeholder="€, GHS, ₹…"></label><label class="f">Hourly pay<input id="refrate" type="number" min="0" step="any" value="${esc(ref?ref.rate:'')}"></label></div></fieldset>`;
const money=(v,ref)=>ref?`${ref.cur?ref.cur+' ':''}${(Math.round(v*ref.rate*100)/100).toLocaleString()}`:'';
function recordRows(a){const V=N.view,out=[];
 for(const T of Object.values(V.trades)){if(T.status!=='completed'||(T.provider!==a&&T.receiver!==a))continue;const f=T.outcome==='half'?.5:1,L=V.listings[T.listing],W=T.swap&&V.listings[T.swap],iP=T.provider===a,cr=r2((T.hours-T.swapHours)*f);
  out.push({ts:T.updated,id:T.id,with:otherOf(T,a),gave:iP?(L?L.title:'Listing'):(W?W.title+(cr>0?' + time credits':''):'Time credits'),got:iP?(W?W.title+(cr>0?' + time credits':''):'Time credits'):(L?L.title:'Listing'),
   area:L&&SECTORS[L.sector]?SECTORS[L.sector].l:'',value:r2(T.hours*f),credits:iP?cr:-cr,how:{both:'Both confirmed',silence:'Finalized after silence',agreement:'Dispute settled by agreement',jury:'Dispute decided by jury'}[T.resolvedBy]||'Completed',outcome:OUTCOMES[T.outcome||'full']})}
 return out.sort((x,y)=>x.ts-y.ts)}
function recordSummary(m,ref){const R=recordRows(m.addr),y=new Date().getFullYear(),Y=R.filter(r=>new Date(r.ts).getFullYear()===y),val=Y.reduce((s,r)=>s+r.value,0),cin=Y.reduce((s,r)=>s+Math.max(0,r.credits),0),cout=Y.reduce((s,r)=>s+Math.max(0,-r.credits),0);
 return`<div class="kv sm"><div><b>${Y.length}</b>trade${Y.length===1?'':'s'} in ${y}</div><div><b>${esc(fmt(r2(val)))} h</b>value received${ref?' · about '+esc(money(val,ref)):''}</div><div><b>${esc(fmt(r2(cin)))} h</b>time credits earned</div><div><b>${esc(fmt(r2(cout)))} h</b>time credits spent</div></div>${R.length>Y.length?`<p class="note">${R.length} trades in all; the download includes every year.</p>`:''}`}
function csvRecord(){const m=meM();if(!m)return;const ref=refHour(),R=recordRows(m.addr);
 const head=['Date','Trade','With','You gave','You received','Life area','Value (hours)','Time credits (hours, + earned / − spent)','Outcome','Settled by'];if(ref)head.push('Reference value'+(ref.cur?' ('+ref.cur+')':''));
 csvDl(fileSlug(m.name)+'-barter-record.csv',[head,...R.map(r=>{const row=[csvTime(r.ts),r.id,nameOf(r.with),r.gave,r.got,r.area,r.value,r.credits,r.outcome,r.how];if(ref)row.push(Math.round(r.value*ref.rate*100)/100);return row})]);toast('Barter record downloaded')}

// ================= value check =================
// Rough pay ratios between kinds of work, relative to an average hour of paid work. Rounded from typical national wage
// statistics; real rates vary a lot from place to place, which the page says.
const VINDEX=[['web','Websites and web development',1.7,'website|\\bweb\\b|wordpress|html|\\bcss\\b|\\bseo\\b'],['software','Software and IT support',2.5,'software|coding|programm|developer|\\bit support|computer|\\bapps?\\b'],
 ['translation','Translation and interpreting',1.15,'translat|interpret'],['legal','Legal help',3,'legal|lawyer|contract|solicitor'],['accounting','Accounting and tax',1.6,'accounting|accountant|\\btax'],
 ['health','Nursing and health care',1.7,'nurs|first aid|physio|medical|health'],['massage','Massage and bodywork',1,'massage|bodywork|reflexolog'],['fitness','Fitness and yoga coaching',1,'fitness|yoga|personal train|pilates|workout'],
 ['music','Music lessons',1,'piano|guitar|music|singing|violin|drum'],['language','Language lessons and practice',1,'spanish|english|french|german|mandarin|arabic|language|conversation'],['tutoring','Tutoring and homework help',1,'tutor|homework|\\bmaths?\\b|science|exam'],
 ['writing','Writing and editing',1.4,'writing|editing|proofread|copywrit'],['photo','Photography and video',0.85,'photo|video|film'],['design','Graphic design and illustration',1.2,'design|illustrat|logo|poster|branding|printing'],
 ['admin','Admin and bookkeeping',0.95,'admin|bookkeep|data entry|filing|spreadsheet'],['childcare','Childcare and babysitting',0.65,'child|babysit|nanny|\\bkids?\\b'],['care','Elder and personal care',0.7,'elder|carer|caregiv|personal care|companion'],
 ['pets','Pet care and dog walking',0.65,'\\bpets?\\b|\\bdogs?\\b|\\bcats?\\b|puppy'],['cleaning','Cleaning and housekeeping',0.7,'cleaning|housekeep|laundry|ironing|tidy'],['garden','Gardening and yard work',0.8,'garden|weeding|mowing|lawn|compost|pruning|landscap|soil'],
 ['cooking','Cooking and baking',0.75,'cook|baking|bake|\\bmeals?\\b|bread|sourdough|cater'],['bike','Bike repair',0.8,'\\bbikes?\\b|bicycle|cycling'],['auto','Car repair',1,'\\bcars?\\b|mechanic|engine|vehicle'],
 ['building','Electrical, plumbing and building trades',1.3,'electric|plumb|wiring|builder|roofing|\\btil(e|es|ing)\\b|weld'],['carpentry','Carpentry and furniture',1.15,'carpent|furniture|woodwork|shelv'],['sewing','Sewing and alterations',0.75,'sewing|tailor|alteration|knit|stitch'],
 ['beauty','Hair and beauty',0.75,'\\bhair|barber|\\bnails?\\b|makeup|beauty'],['moving','Moving and heavy lifting',0.8,'moving|removal|lifting|haul'],['coaching','Business advice and coaching',2,'business|consult|strategy|marketing|coaching'],
 ['crafts','Crafts and making',0.8,'craft|pottery|candle|\\bsoap|jewel'],['handy','Handyman and small repairs',1,'repair|\\bfix|handyman|assembl|mend'],['general','General help',1,'']];
const VCOND={new:['New',1],likenew:['Like new',0.7],good:['Good, used',0.5],fair:['Fair, worn',0.3],parts:['For parts or repair',0.1]};
const WORKSECT={services:1,learning:1,care:1};
const PRICEQ={goods:'Price to buy it new where you live',tools:'Price to buy it new (lending a week is worth about an eighth of that)',food:'Shop price for the same amount',housing:'Typical local price per night',property:'Typical local rent per month',transport:'Typical fare or hire price',shipping:'Typical courier price for this parcel'};
const vskill=q=>{const s=' '+String(q||'').toLowerCase()+' ';for(const v of VINDEX)if(v[3]&&new RegExp(v[3],'i').test(s))return v[0];return'general'};
function marketStats(o){const V=N.view,q=toks((o.title||'')+' '+(o.q||'')),sec=o.sector||PSECT[o.pillar]||'services',unit=o.unit||'each';
 const pick=strict=>{const comps=[];
  for(const L of Object.values(V.listings)){if(L.hidden||!L.active||L.kind!=='offer'||L.auction||L.id===o.id||L.sector!==sec||(strict&&(L.unit||'each')!==unit)||!(L.hours>0))continue;comps.push({t:L.title,h:L.hours,sim:q.size?overlap(q,toks(L.title+' '+L.desc)).length:0,who:L.owner,id:L.id,src:'offer',ts:L.created})}
  for(const T of Object.values(V.trades)){if(T.status!=='completed'||(T.outcome&&T.outcome!=='full'))continue;const L=V.listings[T.listing];if(!L||L.id===o.id||L.sector!==sec||(strict&&(L.unit||'each')!==unit)||!(T.hours>0))continue;comps.push({t:L.title,h:T.hours,sim:q.size?overlap(q,toks(L.title+' '+L.desc)).length:0,who:T.provider,id:L.id,src:'trade',ts:T.updated})}
  return comps};
 let comps=pick(true),mixed=false;if(comps.length<3){const all=pick(false);if(all.length>comps.length){comps=all;mixed=true}}
 const vals=comps.flatMap(c=>c.sim?[c.h,c.h]:[c.h]).sort((a,b)=>a-b),qt=p=>{if(!vals.length)return 0;const i=(vals.length-1)*p,lo=Math.floor(i),hi=Math.ceil(i);return vals[lo]+(vals[hi]-vals[lo])*(i-lo)};
 return{n:comps.length,med:qt(.5),q1:qt(.25),q3:qt(.75),mixed,comps:comps.sort((a,b)=>b.sim-a.sim||b.ts-a.ts)}}
function valueOf(q){const sec=SECTORS[q.sector]?q.sector:'services',work=!!WORKSECT[sec],ref=refHour(),ask=Math.max(0,Number(q.hours)||0),ms=marketStats({sector:sec,unit:q.unit,title:q.q,id:q.id});
 const r={sec,work,ask,ms,eq:null,ind:null,indLo:null,indHi:null,skill:null,indNote:'',need:''};
 if(work){const w=q.unit==='hour'?1:Math.max(0,Number(q.work)||0);r.skill=VINDEX.find(v=>v[0]===(q.skill||vskill(q.q)))||VINDEX[VINDEX.length-1];
  r.eq=w;r.ind=w*r.skill[2];r.indLo=r.ind*0.8;r.indHi=r.ind*1.2;r.indNote=`${r.skill[1]}: about ${r.skill[2]}× an average hour`}
 else{const p=Number(q.price)||0,f=sec==='goods'?VCOND[q.cond||'good'][1]:sec==='tools'?0.125:1;
  if(p>0&&ref){r.ind=p/ref.rate*f;r.indLo=r.ind*0.8;r.indHi=r.ind*1.2;r.indNote=`${money(p,{cur:ref.cur,rate:1})}${sec==='goods'?` new × ${f} for ${VCOND[q.cond||'good'][0].toLowerCase()}`:sec==='tools'?' new ÷ 8 for a week':''} ÷ ${money(1,ref)} an hour`}
  else r.need=!ref?'Add your reference hour below to compare with local prices.':'Add a local price to compare with the industry.'}
 const lo=[r.eq,r.indLo,r.ms.n>=3?r.ms.q1:null].filter(v=>v!=null),hi=[r.eq,r.indHi,r.ms.n>=3?r.ms.q3:null].filter(v=>v!=null);
 r.lo=lo.length?Math.min(...lo):null;r.hi=hi.length?Math.max(...hi):null;
 const mids=[r.eq,r.ind,r.ms.n>=3?r.ms.med:null].filter(v=>v!=null).sort((a,b)=>a-b);r.sugg=mids.length?r4(mids[Math.floor((mids.length-1)/2)]+(mids.length%2?0:(mids[mids.length/2]-mids[mids.length/2-1])/2)):null;
 r.spread=mids.length>1&&mids[0]>0?mids[mids.length-1]/mids[0]:1;const ratio=r.sugg?ask/r.sugg:1;
 const inBand=(r.ms.n>=3&&ask>=r.ms.q1&&ask<=r.ms.q3)||(r.ind!=null&&ask>=r.indLo&&ask<=r.indHi)||(r.eq!=null&&Math.abs(ask-r.eq)<=r.eq*0.1);
 r.verdict=r.sugg==null?'unknown':ask===0?'gift':inBand||(ratio>=0.7&&ratio<=1.4)?'fair':ratio<0.7?'low':'high';return r}
const VVERD={fair:['Fair','Your ask is close to the suggested value from the market and the references.'],low:['Generous','You are asking well under the suggested value. That is fine for a favour or a first trade.'],high:['On the high side','You are asking well over the suggested value. Explain why (materials, travel, expertise) or ask less.'],gift:['A gift','Zero hours: a gift or a swap only.'],unknown:['Not enough to compare','There are too few similar offers, and no reference yet. Fill in the details on the left.']};
function vchart(r){const rows=[];
 if(r.ms.n)rows.push({l:'Market here',s:`${r.ms.n} compared${r.ms.mixed?', mixed rates':''}`,band:r.ms.n>=3?[r.ms.q1,r.ms.q3]:null,tick:r.ms.med,dots:r.ms.comps.slice(0,40).map(c=>({v:c.h,t:`${c.t}: ${fmt(c.h)} h${c.src==='trade'?', traded':', open offer'}`}))});
 if(r.eq!=null)rows.push({l:'Equal time',s:'an hour is an hour',tick:r.eq});
 if(r.ind!=null)rows.push({l:'Industry reference',s:r.work?r.skill[1]:'local price in hours',band:[r.indLo,r.indHi],tick:r.ind});
 if(!rows.length)return'';
 const box=$('#vres'),cw=box&&box.clientWidth?box.clientWidth-48:0,W=cw?Math.max(300,Math.min(680,Math.round(cw))):(isPhone()?340:620),ph=W<460,L0=ph?100:140,R0=ph?14:22,T0=30,RH=48,H=T0+rows.length*RH+28,max=Math.max(r.ask,...rows.flatMap(x=>[x.tick||0,...(x.band||[]),...(x.dots||[]).map(d=>d.v)]),0.5)*1.12,sx=v=>L0+v/max*(W-L0-R0);
 const step=[0.25,0.5,1,2,5,10,20,50].find(s=>max/s<=(ph?4:6))||100,ticks=[];for(let v=0;v<=max;v+=step)ticks.push(v);
 let s=`<svg class="vchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Your ask of ${fmt(r.ask)} hours compared with ${rows.map(x=>x.l.toLowerCase()+' '+fmt(r4(x.tick))+' hours').join(', ')}">`;
 s+=ticks.map(v=>`<line x1="${sx(v).toFixed(1)}" x2="${sx(v).toFixed(1)}" y1="${T0-6}" y2="${H-24}" class="vgrid"/><text x="${sx(v).toFixed(1)}" y="${H-8}" text-anchor="middle" class="vax">${fmt(v)} h</text>`).join('');
 rows.forEach((x,i)=>{const y=T0+i*RH+RH/2;s+=`<text x="0" y="${y-3}" class="vlab">${esc(x.l)}</text><text x="0" y="${y+13}" class="vsub">${esc(clip(x.s,ph?16:24))}</text>`;
  if(x.band)s+=`<rect x="${sx(x.band[0]).toFixed(1)}" y="${y-8}" width="${Math.max(3,sx(x.band[1])-sx(x.band[0])).toFixed(1)}" height="16" rx="4" class="vband"><title>${esc(x.l)}: ${fmt(r4(x.band[0]))} to ${fmt(r4(x.band[1]))} h</title></rect>`;
  if(x.dots)s+=x.dots.map((d,j)=>`<circle cx="${sx(d.v).toFixed(1)}" cy="${y+((j%3)-1)*5}" r="3.5" class="vdot"><title>${esc(d.t)}</title></circle>`).join('');
  s+=`<rect x="${(sx(x.tick)-1.5).toFixed(1)}" y="${y-13}" width="3" height="26" rx="1.5" class="vtick"><title>${esc(x.l)}: ${fmt(r4(x.tick))} h</title></rect>`});
 const ax=sx(r.ask);s+=`<line x1="${ax.toFixed(1)}" x2="${ax.toFixed(1)}" y1="${T0-12}" y2="${H-24}" class="vask"/><text x="${Math.min(W-50,Math.max(L0+40,ax)).toFixed(1)}" y="${T0-16}" text-anchor="middle" class="vlab">your ask ${fmt(r.ask)} h</text></svg>`;
 return s+`<ul class="vleg"><li><i class="b"></i>Typical range</li><li><i class="t"></i>Middle value</li>${r.ms.n?'<li><i class="d"></i>Similar offers and trades (hover for names)</li>':''}<li><i class="a"></i>Your ask</li></ul>`}
function valueResult(q){const r=valueOf(q),V=VVERD[r.verdict],ref=refHour(),um={};for(const c of r.ms.comps){const u=um[c.id]||(um[c.id]={id:c.id,t:c.t,who:c.who,sim:c.sim,h:c.h,hs:[],tr:0,open:false});u.hs.push(c.h);if(c.src==='trade')u.tr++;else u.open=true}
 const uniq=Object.values(um).map(u=>Object.assign(u,{hs:[...new Set(u.hs)]})).sort((a,b)=>b.sim-a.sim||b.tr-a.tr);
 const nums=[r.ms.n?[`Market here (${r.ms.n})`,r.ms.n>=3?(r4(r.ms.q1)===r4(r.ms.q3)?`almost all about ${fmt(r4(r.ms.med))} h`:`${fmt(r4(r.ms.q1))}–${fmt(r4(r.ms.q3))} h, middle ${fmt(r4(r.ms.med))} h`):`middle ${fmt(r4(r.ms.med))} h, too few for a range`]:['Market here','No similar offers yet'],
  r.eq!=null?['Equal time',`${fmt(r.eq)} h of work = ${fmt(r.eq)} h`]:null,r.ind!=null?['Industry reference',`about ${fmt(r4(r.ind))} h (${fmt(r4(r.indLo))}–${fmt(r4(r.indHi))} h) · ${r.indNote}`]:['Industry reference',r.need||'Pick the kind of work'],
  r.sugg!=null?['Suggested',`${fmt(r.sugg)} h${ref?' · about '+money(r.sugg,ref)+' in local terms':''}`]:null].filter(Boolean);
 return`<section class="card vverdict v-${r.verdict}"><p class="vtag">${V[0]}</p><h2>${r.ask?esc(fmt(r.ask))+' h':'0 h'}${r.sugg!=null&&r.verdict!=='gift'?` <small>suggested ${esc(fmt(r.sugg))} h</small>`:''}</h2><p>${V[1]}${r.spread>=2.5?' The references disagree a lot here, so treat the suggestion loosely.':''}</p>
 ${vchart(r)}<dl class="vnums">${nums.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>
 ${r.ms.n?`<section class="card"><h3>${uniq.some(c=>c.sim)?'Closest matches here':'Compared with'}</h3><ul class="vcomp">${uniq.slice(0,6).map(c=>`<li><button class="lnk" data-act="detail" data-id="${esc(c.id)}">${esc(c.t)}</button><span>${c.hs.length>1?esc(fmt(Math.min(...c.hs)))+'–'+esc(fmt(Math.max(...c.hs))):esc(fmt(c.h))} h · ${c.tr?`traded ${c.tr===1?'once':c.tr+' times'}${c.open?', still open':''}`:'open offer'} · ${esc(nameOf(c.who))}</span></li>`).join('')}</ul></section>`:''}
 <section class="card vhow"><h3>How this works</h3><ul><li><b>Market here</b> uses open offers and full-value completed trades in the same life area, counting the ones whose words match yours twice. The typical range is the middle half.</li>
 <li><b>Equal time</b> is the time-bank rule: an hour of anyone’s work is worth an hour.</li>
 <li><b>Industry reference</b> for work uses rough pay ratios between kinds of work, rounded from typical national wage figures. For things, it turns a local price into hours with your reference hour; used goods are scaled by condition. Real rates vary a lot from place to place, so treat it as a guide.</li>
 <li>The suggestion is the middle of the values available. An ask inside a typical range, or within about a third of the suggestion, counts as fair. Nothing here is binding: you and the other person agree the hours.</li></ul></section>`}
function viewValue(){const q=UI.vq,sec=SECTORS[q.sector]?q.sector:'services',work=!!WORKSECT[sec],auto=VINDEX.find(v=>v[0]===vskill(q.q));let h=connecting();
 h+=`<section class="card vintro"><h2>Is it worth the hours?</h2><p>Is a listing worth the hours asked? This compares it three ways: what similar things go for on ${esc(BRANDS[brandId()].name)}, equal time, and a rough industry reference. Nothing here handles money. Not sure? Ask other traders in <a class="lnk" href="#forum/b/value">Pricing and value</a>, or compare life areas in <a class="lnk" href="#analytics">Market analytics</a>.</p></section>
 <div class="vwrap"><form id="vform" class="card vform" autocomplete="off" novalidate>
 <label class="f">Life area<select id="vsector" name="sector">${Object.entries(SECTORS).map(([k,x])=>`<option value="${k}" ${k===sec?'selected':''}>${x.l}</option>`).join('')}</select></label>
 <label class="f">What is it?<input id="vq" name="q" maxlength="80" value="${esc(q.q)}" placeholder="for example bike tune-up, piano lesson, armchair"></label>
 <div class="row2"><label class="f">Hours asked<input id="vhours" name="hours" type="number" min="0" max="40" step="0.25" value="${esc(q.hours)}"></label><label class="f">Rate<select id="vunit" name="unit">${Object.entries(UNITS).map(([k,l])=>`<option value="${k}" ${k===q.unit?'selected':''}>${k==='each'?'Whole trade':l}</option>`).join('')}</select></label></div>
 <div id="vwork" ${work?'':'hidden'}><label class="f">Kind of work<select id="vskill" name="skill"><option value="">Pick for me (${esc(auto?auto[1]:'General help')})</option>${VINDEX.map(v=>`<option value="${v[0]}" ${v[0]===q.skill?'selected':''}>${esc(v[1])}</option>`).join('')}</select></label><label class="f" id="vworkh" ${q.unit==='hour'?'hidden':''}>Hours of work it takes<input id="vwork2" name="work" type="number" min="0" max="200" step="0.25" value="${esc(q.work)}"></label></div>
 <div id="vprice" ${work?'hidden':''}><label class="f" id="vcond" ${sec==='goods'?'':'hidden'}>Condition<select id="vcondsel" name="cond">${Object.entries(VCOND).map(([k,x])=>`<option value="${k}" ${k===(q.cond||'good')?'selected':''}>${x[0]}</option>`).join('')}</select></label><label class="f"><span id="vpq">${esc(PRICEQ[sec]||'Local price')}</span><input id="vprice2" name="price" type="number" min="0" step="any" value="${esc(q.price)}"></label></div>
 ${refForm(refHour())}</form><div id="vres" aria-live="polite">${valueResult(q)}</div></div>`;
 return h}
function wireValue(){const f=$('#vform');if(!f||f.dataset.w)return;f.dataset.w='1';
 const up=e=>{const g=n=>f.elements[n]?f.elements[n].value:'',prev=UI.vq.sector;
  Object.assign(UI.vq,{sector:g('sector'),q:g('q'),hours:g('hours'),unit:g('unit'),skill:g('skill'),work:g('work'),cond:g('cond'),price:g('price')});
  const sec=UI.vq.sector;if(sec!==prev){UI.vq.unit=SECTORS[sec].u;f.elements.unit.value=UI.vq.unit}
  saveRef();const work=!!WORKSECT[sec],auto=VINDEX.find(v=>v[0]===vskill(UI.vq.q));
  $('#vwork').hidden=!work;$('#vprice').hidden=work;$('#vworkh').hidden=UI.vq.unit==='hour';$('#vcond').hidden=sec!=='goods';$('#vpq').textContent=PRICEQ[sec]||'Local price';f.elements.skill.options[0].textContent='Pick for me ('+(auto?auto[1]:'General help')+')';
  $('#vres').innerHTML=valueResult(UI.vq)};
 f.addEventListener('input',up);f.addEventListener('change',up);f.addEventListener('submit',e=>e.preventDefault());$('#vres').innerHTML=valueResult(UI.vq)}
function saveRef(){const c=$('#refcur'),r=$('#refrate');if(!c||!r)return;const o=store.get('refhour',null)||{},cur=c.value.trim().slice(0,6),rate=Number(r.value)||0;if(cur!==(o.cur||'')||rate!==(Number(o.rate)||0))store.set('refhour',{cur,rate})}
UI.fq='';UI.fsort='latest';UI.fdraft={};
// ================= referrals =================
const REF_MAX=3;
const refCode=a=>String(a||'').slice(2,12);
const inviteUrl=a=>location.origin+location.pathname+'?ref='+refCode(a)+'#invite';
const refByCode=c=>c?Object.values(N.view.members).find(m=>refCode(m.addr)===c)||null:null;
const pendingRef=()=>{const r=store.get('ref',null);if(!r||!r.code||Date.now()-r.at>30*864e5)return null;const m=refByCode(r.code);return m&&!(N.me&&m.addr===N.me.addr)?m:null};
const refData=()=>{const p=pendingRef();return p?{ref:p.addr}:{}};
const refJoinBox=()=>{const p=pendingRef();return p?`<p class="rjoin">${avatarOf(p.addr,32)}<span>Invited by <b>${esc(p.name)}</b>. You start with 1 extra hour of credit.</span></p>`:''};
const invitees=a=>Object.values(N.view.members).filter(m=>m.ref===a).sort((x,y)=>y.joined-x.joined);
const inviteMsg=()=>store.get('rmsg','')||`Join me on ${BRANDS[brandId()].name}, where people trade skills, goods and time instead of money. Join with my link and you start with an extra hour of credit:`;
const mailInvite=(msg,url)=>'mailto:?subject='+encodeURIComponent('Join me on '+BRANDS[brandId()].name)+'&body='+encodeURIComponent(msg+'\n\n'+url);
{const c=new URLSearchParams(location.search).get('ref');if(c&&/^[0-9a-f]{10}$/.test(c)){store.set('ref',{code:c,at:Date.now()});history.replaceState(null,'',location.pathname+(location.hash||'#invite'))}}
function viewInvite(){const V=N.view,m=meM(),B=BRANDS[brandId()];let h=connecting();
 const top=Object.values(V.members).filter(x=>x.refQ).sort((a,b)=>b.refQ-a.refQ||a.n-b.n).slice(0,5);
 const rules=`<section class="card"><h2>How invites work</h2><ol class="rrules">
 <li><b>Share your link</b> with people you know. When they join with it, the ledger records who invited them.</li>
 <li><b>They start ahead.</b> Members who join with an invite get 1 extra hour of credit.</li>
 <li><b>You are rewarded when they trade.</b> Once someone you invited completes a first trade with someone other than you, your credit limit goes up by 1 hour, up to ${REF_MAX} hours, and it counts toward the Ambassador badge.</li>
 <li><b>Fair play.</b> Invite real people only: one identity per person, so inviting your own second account breaks the guidelines. Nobody pays or is paid to join, and no hours move for an invite. See the <a class="lnk" href="#safety">invite policy</a>.</li></ol></section>`;
 if(!m){const p=pendingRef();
  h+=p?`<section class="card rhero rwelcome"><div class="mhead">${avatarOf(p.addr,64)}<div><p class="vtag">You are invited</p><h2>${esc(p.name)} invited you to ${esc(B.name)}</h2></div></div><p>${esc(B.name)} is a marketplace where people trade goods, skills and time without money. ${esc(p.name)}${p.where?' trades from '+esc(p.where)+' and':''} has completed ${p.done} trade${p.done===1?'':'s'} here. Join with this invite and you start with 1 extra hour of credit.</p><div class="acts"><button class="btn" data-act="join">Join the commons</button><button class="btn ghost" data-act="person" data-a="${esc(p.addr)}">About ${esc(p.name)}</button></div></section>`
   :`<section class="card rhero"><h2>Invite people you trust</h2><p>Every member gets a personal invite link. Join the commons to get yours.</p><div class="acts"><button class="btn" data-act="join">Join the commons</button></div></section>`;
  return h+rules}
 const url=inviteUrl(m.addr),mine=invitees(m.addr),q=mine.filter(x=>x.refAt).length,earned=Math.min(REF_MAX,m.refQ||0),msg=inviteMsg();
 const lv=[1,5,15].filter(t=>q>=t).length,nextT=[1,5,15].find(t=>q<t);
 h+=`<section class="card rhero"><h2>Invite people you trust</h2><p>Share your link. People who join with it start with 1 extra hour of credit, and each one who completes a first trade raises your credit limit by 1 hour, up to ${REF_MAX}.</p>
 <div class="rlink"><input id="rlink" readonly value="${esc(url)}" aria-label="Your invite link"><button class="btn" data-act="copylink" data-u="${esc(url)}">Copy link</button></div>
 <label class="f">Message to send with it<textarea id="rmsg" maxlength="400">${esc(msg)}</textarea></label>
 <div class="acts">${navigator.share?'<button class="btn sea" data-act="rshare">Share…</button>':''}<a class="btn ghost" id="rmail" href="${esc(mailInvite(msg,url))}">Email it</a><button class="btn ghost" data-act="rcopymsg">Copy message and link</button></div>
 <p class="note">Your invite code is <b>${esc(refCode(m.addr))}</b>. It works on ${N.mode==='live'?'the live commons':'this sandbox'} only.</p>
 <div class="kv"><div><b>${mine.length}</b>joined with your link</div><div><b>${q}</b>made a first trade</div><div><b>+${earned} h</b>credit earned, of ${REF_MAX}</div><div><b>${lv?['Bronze','Silver','Gold'][lv-1]:'Not yet'}</b>Ambassador badge${nextT?` · ${nextT-q} more for ${['bronze','silver','gold'][lv]}`:''}</div></div></section>`;
 h+=`<h2 class="msec">People you invited</h2>${mine.length?`<ul class="rlist">${mine.map(x=>`<li>${avatarOf(x.addr,40)}<div><button class="lnk" data-act="person" data-a="${esc(x.addr)}">${esc(x.name)}</button><small>Joined ${esc(when(x.joined))}${x.where?' · '+esc(x.where):''}</small></div><span class="mst ${x.refAt?'mst-active':'mst-asked'}">${x.refAt?'First trade done':'No trade yet'}</span><button class="btn ghost sm" data-act="msg" data-a="${esc(x.addr)}">Message</button></li>`).join('')}</ul>${mine.some(x=>!x.refAt)?'<p class="note">Help them get started: point them to a listing they might like, a <a class="lnk" href="#mentors">mentor</a>, or <a class="lnk" href="#forum/b/intro">Introductions</a> in the forum.</p>':''}`:'<div class="empty">Nobody has joined with your link yet.</div>'}`;
 if(top.length)h+=`<section class="card"><h2>Top ambassadors</h2><p class="note">Counted by invited members who went on to trade, not by sign-ups.</p><ol class="rtop">${top.map(x=>`<li>${avatarOf(x.addr,32)}<span class="rname"><button class="lnk" data-act="person" data-a="${esc(x.addr)}">${esc(x.name)}</button>${isMe(x.addr)?' <span class="badge">you</span>':''}</span><b>${x.refQ}</b></li>`).join('')}</ol></section>`;
 return h+rules}
function wireInvite(){const t=$('#rmsg');if(!t||t.dataset.w)return;t.dataset.w='1';t.addEventListener('input',()=>{store.set('rmsg',t.value);const a=$('#rmail');if(a&&N.me)a.href=mailInvite(t.value,inviteUrl(N.me.addr))})}

// ================= forum =================
const FBICON={intro:'<circle cx="12" cy="12" r="8.5"/><path d="M8.8 14c1.6 1.7 4.8 1.7 6.4 0M9.5 10h.01M14.5 10h.01"/>',tips:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',value:'<path d="M12 4v16M7 20h10M5 7h14"/><path d="M7 7l-3 6a3 3 0 0 0 6 0zM17 7l-3 6a3 3 0 0 0 6 0z"/>',wanted:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',local:'<path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',safety:'<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.3-4.4"/>',mentoring:'<circle cx="8.5" cy="7.5" r="2.8"/><path d="M3.5 20v-1.5a5 5 0 0 1 10 0V20"/><circle cx="17" cy="10" r="2.2"/><path d="M14.5 20v-.8a3 3 0 0 1 6 0v.8"/>',ideas:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="2.5"/>'};
const fIcon=b=>`<span class="ficon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FBICON[b]||''}</svg></span>`;
const FSORT={latest:'Latest',top:'Most helpful',open:'Unanswered',solved:'Answered'};
const FLINKV=/(^|[\s(])#(market|life|skills|events|auctions|sales|give|funding|volunteer|mentors|value|safety|forum|invite|trades|wallet|people|leaders|guide)\b/g;
const fInline=s=>String(s).split(/(\bhttps?:\/\/[^\s<>"']*[^\s<>"'.,;:!?)\]])/g).map((x,i)=>i%2?`<a href="${esc(x)}" target="_blank" rel="noopener nofollow ugc">${esc(x)}</a>`:esc(x).replace(FLINKV,(m0,pre,v)=>`${pre}<a class="lnk" href="#${v}">#${v}</a>`)).join('');
const fText=s=>String(s||'').trim().split(/\n{2,}/).map(p=>'<p>'+p.split('\n').map(fInline).join('<br>')+'</p>').join('');
const fThreads=()=>Object.values(N.view.threads||{});
const fHelp=P=>Object.keys(P.helpful||{}).length;
const fScore=T=>fHelp(T)+T.replies.reduce((s,r)=>s+fHelp(r),0);
const fMatch=(T,q)=>[T.title,T.body,...T.replies.map(r=>r.body)].some(x=>x.toLowerCase().includes(q));
function fFilter(list,mode){list=list.slice();if(mode==='open')list=list.filter(T=>!T.solved&&!T.replies.length);if(mode==='solved')list=list.filter(T=>T.solved);
 return mode==='top'?list.sort((a,b)=>fScore(b)-fScore(a)||b.last-a.last):list.sort((a,b)=>b.last-a.last)}
function fRow(T,board){const n=T.replies.filter(r=>!r.hidden).length,hp=fScore(T);
 return`<li class="fthr">${avatarOf(T.by,40)}<div class="fmain"><a class="ftitle" href="#forum/t/${esc(T.id)}">${esc(T.title)}</a>${T.solved?' <span class="mst mst-active">Answered</span>':''}<small>${board?`<a class="lnk" href="#forum/b/${T.board}">${esc(FBOARDS[T.board].l)}</a> · `:''}${esc(nameOf(T.by))} · ${esc(when(T.created))}</small></div><div class="fstats"><span><b>${n}</b> repl${n===1?'y':'ies'}</span><span><b>${hp}</b> helpful</span><small>${T.last>T.created?'Latest from '+esc(nameOf(T.lastBy))+' · ':''}${esc(when(T.last))}</small></div></li>`}
function fHints(t){const B=BRANDS[brandId()],items=[];
 for(const r of CRULES){if(r.lv==='info'||!r.re.test(t))continue;items.push({lv:r.lv==='block'?'high':'warn',t:r.k==='money'||r.k==='price'?`Trades on ${B.name} never use money or payment apps. Asking about the rule is fine; offering a paid deal is not.`:r.lv==='block'?`${r.l} cannot be offered here. Talking about the rules is fine.`:r.msg})}
 if((t.match(/\+?\d[\d\s().-]{7,}\d/g)||[]).some(x=>x.replace(/\D/g,'').length>=9)||/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(t))items.push({lv:'warn',t:'This looks like a phone number or email address. Posts are public, so share contact details in a private message instead.'});
 const uq=items.filter((x,i)=>items.findIndex(y=>y.t===x.t)===i);return uq.length?`<ul class="lchk">${uq.map(x=>`<li class="si-${x.lv}">${esc(x.t)}</li>`).join('')}</ul>`:''}
function viewForum(){const s=subRoute();if(s&&s.k==='t')return viewThread(s.id);if(s&&s.k==='b'&&FBOARDS[s.id])return viewBoard(s.id);
 const vis=fThreads().filter(T=>!T.hidden);let h=connecting();
 const replies=vis.reduce((n,T)=>n+T.replies.length,0),people=new Set(vis.flatMap(T=>[T.by,...T.replies.map(r=>r.by)])).size,ans=vis.filter(T=>T.solved).length;
 h+=`<section class="card fohero"><h2>Talk with other traders</h2><p>Ask questions, share what works and find people near you. Every post is signed on the ledger and public to members. Members report posts that break the guidelines, and three reports hide a post.</p>
 <div class="kv"><div><b>${vis.length}</b>thread${vis.length===1?'':'s'}</div><div><b>${replies}</b>repl${replies===1?'y':'ies'}</div><div><b>${people}</b>member${people===1?'':'s'} posting</div><div><b>${ans}</b>answered</div></div></section>
 <div class="fotools"><label class="fsearch"><span class="sr">Search the forum</span><input id="fq" type="search" placeholder="Search the forum" value="${esc(UI.fq)}"></label><button class="btn" data-act="fnew">Start a thread</button></div>
 <div id="fres">${forumHome()}</div>`;
 return h}
function forumHome(){const all=fThreads().filter(T=>!T.hidden),q=UI.fq.trim().toLowerCase(),m=meM();
 if(q){const r=fFilter(all.filter(T=>fMatch(T,q)),'latest');return`<h2 class="msec">${r.length} result${r.length===1?'':'s'} for “${esc(UI.fq.trim())}”</h2>${r.length?`<ul class="flist">${r.map(T=>fRow(T,true)).join('')}</ul>`:'<div class="empty">No threads match. Try other words, or start a thread.</div>'}`}
 let h=`<div class="fboards">${Object.entries(FBOARDS).map(([k,b])=>{const L=all.filter(T=>T.board===k).sort((x,y)=>y.last-x.last),n=L.reduce((s,T)=>s+T.replies.length,0);return`<a class="card fboard" href="#forum/b/${k}">${fIcon(k)}<span><b>${esc(b.l)}</b><small>${esc(b.d)}</small><span class="note">${L.length} thread${L.length===1?'':'s'} · ${n} repl${n===1?'y':'ies'}${L[0]?' · latest '+esc(when(L[0].last)):''}</span></span></a>`}).join('')}</div>`;
 const latest=fFilter(all,'latest').slice(0,8);
 h+=`<h2 class="msec">Latest threads</h2>${latest.length?`<ul class="flist">${latest.map(T=>fRow(T,true)).join('')}</ul>`:'<div class="empty">No threads yet. Start the first one.</div>'}`;
 if(m){const mine=all.filter(T=>T.by===m.addr||T.replies.some(r=>r.by===m.addr));if(mine.length)h+=`<h2 class="msec">Threads you are in</h2><ul class="flist">${fFilter(mine,'latest').slice(0,6).map(T=>fRow(T,true)).join('')}</ul>`}
 return h}
function viewBoard(b){const B=FBOARDS[b],all=fThreads().filter(T=>T.board===b),vis=all.filter(T=>!T.hidden),hid=all.length-vis.length,mode=FSORT[UI.fsort]?UI.fsort:'latest';let h=connecting();
 h+=`<nav class="crumb" aria-label="Breadcrumb"><a class="lnk" href="#forum">Forum</a> <span aria-hidden="true">›</span> ${esc(B.l)}</nav>
 <section class="card fbhead">${fIcon(b)}<div><h2>${esc(B.l)}</h2><p>${esc(B.d)}</p></div><button class="btn" data-act="fnew" data-board="${b}">Start a thread</button></section>
 <div class="fsorts" role="group" aria-label="Sort threads">${Object.entries(FSORT).map(([k,l])=>`<button class="btn ${k===mode?'':'ghost '}sm" data-act="fsort" data-s="${k}" aria-pressed="${k===mode}">${l}</button>`).join('')}</div>`;
 const list=fFilter(vis,mode);
 h+=list.length?`<ul class="flist">${list.map(T=>fRow(T,false)).join('')}</ul>`:`<div class="empty">${mode==='latest'?'No threads here yet. Start the first one.':'No threads match this filter.'}</div>`;
 if(hid)h+=`<p class="note">${hid} thread${hid>1?'s are':' is'} hidden after reports from members.</p>`;
 return h}
function fPost(T,P,op){const me=N.me&&N.me.addr,m=meM(),R=rep(P.by),hp=fHelp(P),mine=P.by===me,voted=!!(me&&P.helpful[me]),sol=!op&&T.solved===P.id,id=esc(T.id),rid=op?'':esc(P.id),L=op&&T.listing&&N.view.listings[T.listing];
 const body=P.hidden?`<details class="fhid"><summary>Hidden after reports from members. Show anyway</summary>${fText(P.body)}</details>`:fText(P.body);
 let acts='';
 if(m&&!mine&&!P.hidden)acts+=`<button class="btn ${voted?'sea':'ghost'} sm" data-act="fvote" data-t="${id}" data-r="${rid}" ${voted?'':'data-on="1"'} aria-pressed="${voted}">${voted?'Helpful ✓':'Helpful'}${hp?' · '+hp:''}</button>`;
 else if(hp)acts+=`<span class="note">${hp} found this helpful</span>`;
 if(!op&&m&&T.by===me&&!mine&&!P.hidden&&!T.hidden)acts+=sol?`<button class="btn ghost sm" data-act="fsolve" data-t="${id}">Unmark answer</button>`:`<button class="btn ghost sm" data-act="fsolve" data-t="${id}" data-r="${rid}">Mark as the answer</button>`;
 if(m&&!mine&&!P.flags[me])acts+=`<button class="btn ghost sm" data-act="fflag" data-t="${id}" data-r="${rid}">Report</button>`;
 if(op)acts+=`<button class="btn ghost sm" data-act="copylink" data-u="${esc(location.origin+location.pathname+'#forum/t/'+T.id)}">Copy link</button>`;
 return`<div class="fpost${op?' fop':''}${sol?' fsol':''}">${avatarOf(P.by,op?48:40)}<div class="fbody"><div class="fwho"><button class="lnk" data-act="person" data-a="${esc(P.by)}">${esc(nameOf(P.by))}</button>${T.by===P.by&&!op?' <span class="badge">started the thread</span>':''}${sol?' <span class="mst mst-active">Answer</span>':''}<small>${esc(R.tier)} · reputation ${R.score} · ${esc(when(op?T.created:P.at))}</small></div>${body}
 ${L?`<button type="button" class="flisting" data-act="detail" data-id="${esc(L.id)}"><span class="vtag">Attached listing</span><b>${esc(L.title)}</b><small>${esc(nameOf(L.owner))} · ${esc(fmt(L.hours))} h${SECTORS[L.sector]?' · '+esc(SECTORS[L.sector].l):''}${L.active?'':' · no longer open'}</small></button>`:''}${acts?`<div class="acts">${acts}</div>`:''}</div></div>`}
function viewThread(id){const V=N.view,T=(V.threads||{})[id],m=meM();let h=connecting();
 if(!T)return h+`<div class="empty">${N.loading?'Looking for this thread on the ledger…':'This thread is not on this ledger.'} <a class="lnk" href="#forum">Back to the forum</a></div>`;
 const B=FBOARDS[T.board],n=T.replies.length;
 h+=`<nav class="crumb" aria-label="Breadcrumb"><a class="lnk" href="#forum">Forum</a> <span aria-hidden="true">›</span> <a class="lnk" href="#forum/b/${T.board}">${esc(B.l)}</a></nav>
 <article class="fthread"><header class="fth"><h2>${esc(T.title)}</h2><p class="note">${n} repl${n===1?'y':'ies'} · started ${esc(when(T.created))}${T.solved?' · <span class="mst mst-active">Answered</span>':''}</p></header>
 ${T.hidden?'<p class="note">This thread is hidden after reports from members.</p>':''}${fPost(T,T,true)}
 ${n?`<h3 class="msec">${n} repl${n===1?'y':'ies'}</h3><ol class="freplies">${T.replies.map(R=>`<li id="p-${esc(R.id)}">${fPost(T,R,false)}</li>`).join('')}</ol>`:'<p class="note">No replies yet.</p>'}
 ${T.hidden?'':m?`<form id="freply" class="card freply"><label class="f">Your reply<textarea name="body" maxlength="2000" rows="4" placeholder="Be kind and specific. Posts are public, so keep addresses and phone numbers out.">${esc(UI.fdraft[T.id]||'')}</textarea></label><div id="fchk" aria-live="polite">${fHints(UI.fdraft[T.id]||'')}</div><div class="acts"><button class="btn">Post reply</button></div></form>`:`<div class="empty">Join to reply. <button class="lnk" data-act="join">Join the commons</button></div>`}
 </article>`;
 return h}
function wireForum(){const q=$('#fq');if(q&&!q.dataset.w){q.dataset.w='1';q.addEventListener('input',()=>{UI.fq=q.value;const r=$('#fres');if(r)r.innerHTML=forumHome()})}
 const f=$('#freply');if(!f||f.dataset.w)return;f.dataset.w='1';const ta=f.elements.body,id=subRoute().id;
 ta.addEventListener('input',()=>{UI.fdraft[id]=ta.value;$('#fchk').innerHTML=fHints(ta.value)});
 f.addEventListener('submit',async e=>{e.preventDefault();const body=ta.value.trim();if(body.length<2){toast('Write a little more first','err');return}const btn=f.querySelector('button');btn.disabled=true;
  try{const tx=await act('FREPLY',{thread:id,body});if(tx){delete UI.fdraft[id];toast('Reply posted');render();requestAnimationFrame(()=>{const el=document.getElementById('p-'+tx.id);if(el)el.scrollIntoView({block:'center'})})}}finally{if(btn.isConnected)btn.disabled=false}})}
function fpostDlg(board){if(!meM()){joinDlg();return}const me=N.me.addr,b0=FBOARDS[board]?board:'intro',mineL=Object.values(N.view.listings).filter(L=>L.owner===me&&L.active&&!L.hidden);
 openDlg(`<h2>Start a thread</h2>
 <label class="f">Board<select name="board">${Object.entries(FBOARDS).map(([k,b])=>`<option value="${k}" ${k===b0?'selected':''}>${esc(b.l)}</option>`).join('')}</select></label>
 <p class="note" id="fbdesc">${esc(FBOARDS[b0].d)}</p>
 <label class="f">Title<input name="title" maxlength="100" placeholder="A clear question or topic"></label>
 <label class="f">Post<textarea name="body" maxlength="4000" rows="7"></textarea></label>
 ${mineL.length?`<label class="f">Attach one of your listings <small>optional</small><select name="listing"><option value="">None</option>${mineL.map(L=>`<option value="${esc(L.id)}">${esc(L.title)}</option>`).join('')}</select></label>`:''}
 <div id="fchk" aria-live="polite"></div>
 <p class="note">Posts are signed, public to members and permanent. Keep addresses, phone numbers and payment details out.</p>`,
 async fd=>{const d={board:fv(fd,'board'),title:fv(fd,'title'),body:fv(fd,'body')},l=fv(fd,'listing');if(l)d.listing=l;
  if(d.title.length<5)throw new Error('The title needs at least 5 characters');if(d.body.length<10)throw new Error('Write at least 10 characters');
  const tx=await act('FPOST',d);if(!tx)return false;toast('Thread started');setTimeout(()=>{location.hash='#forum/t/'+tx.id},0)},
 f=>{const E=f.elements;$('#fbdesc').textContent=FBOARDS[E.board.value].d;$('#fchk').innerHTML=fHints(E.title.value+'\n'+E.body.value)},'Post thread')}
function fflagDlg(t,r){openDlg(`<h2>Report this post</h2><p class="note">Reports are signed on the ledger. When three members report a post it is hidden for everyone.</p><div class="chk">${Object.entries(FREASONS).map(([k,l],i)=>radio('reason',k,esc(l),!i)).join('')}</div>`,
 async fd=>{const tx=await act('FFLAG',{thread:t,reply:r||null,reason:fv(fd,'reason')});if(!tx)return false;toast('Report recorded')},null,'Report')}
// ================= market analytics =================
const APER={'7':{s:'7 days',d:7},'30':{s:'30 days',d:30},'90':{s:'90 days',d:90},'365':{s:'12 months',d:365},all:{s:'All time',d:0}};
const ADAY=864e5;
let ATIP={},ACSV={},ATN=0,AWW=0,aWired=false,aRT=0;
UI.af={per:'90',sec:'',reg:''};UI.atab={};
const aPl=(n,w,ws)=>`${n} ${n===1?w:(ws||w+'s')}`;
const aMed=a=>{if(!a.length)return null;const v=a.slice().sort((x,y)=>x-y),i=(v.length-1)/2;return(v[Math.floor(i)]+v[Math.ceil(i)])/2};
const aQt=(a,p)=>{const v=a.slice().sort((x,y)=>x-y);if(!v.length)return 0;const i=(v.length-1)*p,lo=Math.floor(i),hi=Math.ceil(i);return v[lo]+(v[hi]-v[lo])*(i-lo)};
const aH=x=>fmt(x)+' h';
const aDur=ms=>ms==null?'–':ms<36e5?aPl(Math.max(1,Math.round(ms/6e4)),'minute'):ms<2*ADAY?aPl(Math.round(ms/36e5*10)/10,'hour'):aPl(Math.round(ms/ADAY*10)/10,'day');
const a1=v=>Math.round(v*10)/10;
const aStep=(max,n)=>[0.25,0.5,1,2,2.5,5,10,20,25,50,100,200,250,500,1000,2000,2500,5000].find(s=>max/s<=n)||10000;
const aTip=(t,rows)=>{const k='t'+(ATN++);ATIP[k]={t,rows};return k};
const aUp=(x,y,w,h)=>{const r=a1(Math.min(4,w/2,h));return`M${a1(x)} ${a1(y+h)}V${a1(y+r)}A${r} ${r} 0 0 1 ${a1(x+r)} ${a1(y)}H${a1(x+w-r)}A${r} ${r} 0 0 1 ${a1(x+w)} ${a1(y+r)}V${a1(y+h)}Z`};
const aDown=(x,y,w,h)=>{const r=a1(Math.min(4,w/2,h));return`M${a1(x)} ${a1(y)}H${a1(x+w)}V${a1(y+h-r)}A${r} ${r} 0 0 1 ${a1(x+w-r)} ${a1(y+h)}H${a1(x+r)}A${r} ${r} 0 0 1 ${a1(x)} ${a1(y+h-r)}Z`};
const aRight=(x,y,w,h)=>{const r=a1(Math.min(4,h/2,w));return`M${a1(x)} ${a1(y)}H${a1(x+w-r)}A${r} ${r} 0 0 1 ${a1(x+w)} ${a1(y+r)}V${a1(y+h-r)}A${r} ${r} 0 0 1 ${a1(x+w-r)} ${a1(y+h)}H${a1(x)}Z`};
function aW(half){const m=$('#main');let w=900;if(m&&m.clientWidth){const cs=getComputedStyle(m);w=m.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)}if(half&&w>=856)w=(w-16)/2;return Math.max(260,Math.round(w-40))}
function aBuckets(t0,t1,unit){const d=new Date(t0),out=[];d.setHours(0,0,0,0);if(unit==='week')d.setDate(d.getDate()-((d.getDay()+6)%7));if(unit==='month')d.setDate(1);
 while(d.getTime()<t1&&out.length<400){const s=d.getTime(),D=new Date(s);if(unit==='day')d.setDate(d.getDate()+1);else if(unit==='week')d.setDate(d.getDate()+7);else d.setMonth(d.getMonth()+1);const e=d.getTime();
  out.push({s,e,l:D.toLocaleDateString(undefined,unit==='month'?{month:'short'}:{month:'short',day:'numeric'}),
   long:(unit==='month'?D.toLocaleDateString(undefined,{month:'long',year:'numeric'}):unit==='week'?'Week of '+D.toLocaleDateString(undefined,{month:'long',day:'numeric'}):D.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}))+(e>t1?' (so far)':s<t0?' (from '+new Date(t0).toLocaleDateString(undefined,{month:'short',day:'numeric'})+')':'')})}
 return out}
function aCtx(){const f=UI.af,V=N.view,now=Date.now(),P=APER[f.per]||APER['90'];let first=now;for(const m of Object.values(V.members))if(m.joined)first=Math.min(first,m.joined);
 const span=P.d?P.d*ADAY:Math.max(ADAY,now-first+36e5),t0=now-span,p0=P.d?t0-span:null,unit=P.d?(P.d<=30?'day':P.d<=90?'week':'month'):(span<=45*ADAY?'day':span<=400*ADAY?'week':'month');
 const ctry=a=>(V.members[a]||{}).country||'';
 return{f,V,now,t0,p0,unit,per:P.d?P.s:null,cmp:!!P.d&&first<=p0,ctry,secOk:s=>!f.sec||s===f.sec,regOk:(...as)=>!f.reg||as.some(a=>ctry(a)===f.reg),buckets:aBuckets(t0,now+1,unit)}}
function aMarket(c){const{V,t0,p0,secOk,regOk,ctry}=c,done=[],ended=[],props=[];
 for(const T of Object.values(V.trades)){const L=V.listings[T.listing];if(!L||!secOk(L.sector)||!regOk(T.provider,T.receiver))continue;
  props.push({at:T.created,lid:L.id,ok:T.status==='completed',a:T.proposer,b:T.party});
  if(T.status==='completed'){const fq=T.outcome==='half'?.5:1,q=x=>Math.round((x||0)*fq*4)/4,at=T.doneAt||T.updated,hl=q(T.hours);done.push({tid:T.id,at,took:at-T.created,h:hl+q(T.swapHours),hl,sec:L.sector,a:T.provider,b:T.receiver})}
  if(T.status==='completed'||T.status==='void'||(T.status==='cancelled'&&T.cancelledFrom==='accepted'))ended.push({at:T.endedAt||T.doneAt||T.updated,ok:T.status==='completed'})}
 for(const G of Object.values(V.groups||{})){if(G.status!=='completed')continue;for(const l of G.legs){const sec=PSECT[l.pillar];if(!l.paid||!secOk(sec)||!regOk(l.giver,l.receiver))continue;done.push({tid:G.id,g:1,at:G.updated,took:null,h:l.paid,hl:l.paid,sec,a:l.giver,b:l.receiver})}}
 const win=(a,s,e)=>a.filter(x=>x.at>=s&&(e==null||x.at<e)),cur=win(done,t0),prv=p0==null?null:win(done,p0,t0);
 const hours=a=>a.reduce((s,x)=>s+x.h,0),cnt=a=>new Set(a.map(x=>x.tid)).size;
 const lists=Object.values(V.listings).filter(L=>!L.hidden&&secOk(L.sector)&&regOk(L.owner)),lw=(s,e)=>lists.filter(L=>L.created>=s&&(e==null||L.created<e));
 const lc=lw(t0),lp=p0==null?null:lw(p0,t0),pc=win(props,t0),pp=p0==null?null:win(props,p0,t0),ec=win(ended,t0),ep=p0==null?null:win(ended,p0,t0);
 const traders=(a,l,p)=>{const s=new Set();for(const x of a){s.add(x.a);s.add(x.b)}for(const L of l)s.add(L.owner);for(const x of p){s.add(x.a);s.add(x.b)}return s.size};
 const rate=a=>a.length?a.filter(x=>x.ok).length/a.length:null,took=a=>aMed(a.filter(x=>x.took!=null).map(x=>x.took));
 const xb=a=>{let both=0,cross=0;for(const x of a){if(x.g)continue;const A=ctry(x.a),B=ctry(x.b);if(A&&B){both++;if(A!==B)cross++}}return both?cross/both:null};
 const K={hours:[hours(cur),prv&&hours(prv)],trades:[cnt(cur),prv&&cnt(prv)],traders:[traders(cur,lc,pc),prv&&traders(prv,lp,pp)],listings:[lc.length,lp&&lp.length],rate:[rate(ec),ep&&rate(ep)],took:[took(cur),prv&&took(prv)],cross:[xb(cur),prv&&xb(prv)]};
 const series=c.buckets.map(b=>{const xs=cur.filter(x=>x.at>=b.s&&x.at<b.e);return{b,h:hours(xs),n:cnt(xs)}});
 const sd={};for(const L of lc){const r=sd[L.sector]||(sd[L.sector]={o:0,r:0,oo:0,ro:0});if(L.kind==='offer'){r.o++;if(L.active)r.oo++}else{r.r++;if(L.active)r.ro++}}
 const th={},sh={};for(const x of cur){(th[x.sec]||(th[x.sec]=[])).push(x.hl);const r=sh[x.sec]||(sh[x.sec]={h:0,t:new Set()});r.h+=x.h;r.t.add(x.tid)}
 const cy={};for(const x of cur){const A=ctry(x.a),B=ctry(x.b);for(const k of new Set([A,B].filter(Boolean))){const r=cy[k]||(cy[k]={h:0,t:new Set(),m:new Set()});r.h+=x.h;r.t.add(x.tid);for(const a of[x.a,x.b])if(ctry(a)===k)r.m.add(a)}}
 const pop={};for(const p of pc){const r=pop[p.lid]||(pop[p.lid]={n:0,ok:0});r.n++;if(p.ok)r.ok++}
 const busy=new Set(Object.values(V.trades).filter(T=>['proposed','accepted','disputed','completed'].includes(T.status)).map(T=>T.listing));
 const waiting=lc.filter(L=>L.kind==='request'&&L.active&&!busy.has(L.id)).sort((a,b)=>a.created-b.created);
 // highlights, in plain words
 const hl=[],per=c.per;
 const topS=Object.entries(sh).sort((a,b)=>b[1].h-a[1].h)[0];
 if(topS)hl.push(`<b>${esc(SECTORS[topS[0]].l)}</b> had the most hours traded: ${esc(aH(topS[1].h))} across ${aPl(topS[1].t.size,'trade')}.`);
 const gap=Object.entries(sd).filter(([,r])=>r.r>r.o).sort((a,b)=>(b[1].r-b[1].o)-(a[1].r-a[1].o)||b[1].r-a[1].r)[0];
 if(gap)hl.push(`Requests outnumber offers in <b>${esc(SECTORS[gap[0]].l)}</b> (${gap[1].r} to ${gap[1].o}). An offer there is likely to be taken up.`);
 if(K.took[0]!=null)hl.push(`Half of all trades were completed within <b>${esc(aDur(K.took[0]))}</b> of the first proposal.`);
 if(per&&K.hours[1]>0&&K.hours[0]>0){const d=Math.round((K.hours[0]-K.hours[1])/K.hours[1]*100);if(Math.abs(d)>=5)hl.push(`Hours traded are <b>${d>0?'up':'down'} ${Math.abs(d)}%</b> on the previous ${esc(per)}.`)}
 if(waiting.length)hl.push(`${aPl(waiting.length,'request is','requests are')} still waiting for a first offer. See the list below.`);
 return{cur,K,series,sd,th,sh,cy,pop,waiting,hl}}
function aDelta(c,p,o){if(c==null||p==null||!o.per)return'';const lbl=`<span> vs previous ${esc(o.per)}</span>`;
 const d=o.kind==='pp'?Math.round((c-p)*100):p?Math.round((c-p)/p*100):null;
 if(d===null)return c?`<span class="adelta">New<span>: none in the previous ${esc(o.per)}</span></span>`:'';
 if(!d)return`<span class="adelta">No change${lbl}</span>`;
 const up=d>0,good=(o.good||'up')==='up'?up:!up;
 return`<span class="adelta ${good?'good':'bad'}"><i aria-hidden="true">${up?'▲':'▼'}</i> ${up?'Up':'Down'} ${Math.abs(d)}${o.kind==='pp'?(Math.abs(d)===1?' point':' points'):'%'}${lbl}</span>`}
const aTile=(l,v,delta,hero)=>`<div class="atile${hero?' ahero':''}"><span class="al">${l}</span><b>${esc(String(v))}</b>${delta||''}</div>`;
function aXLabels(rows,x0,slot,y){const n=rows.length,every=Math.max(1,Math.ceil(n/Math.max(1,Math.floor(n*slot/58))));let s='';rows.forEach((r,i)=>{if((n-1-i)%every===0)s+=`<text x="${a1(x0+i*slot+slot/2)}" y="${y}" text-anchor="middle" class="vax">${esc(r.l)}</text>`});return s}
function aCols(rows,o){const W=o.w,H=o.h||210,L0=38,R0=6,T0=20,B0=26,n=rows.length,max=Math.max(...rows.map(r=>r.v),0)||1,step=aStep(max,4),top=Math.ceil(max/step-1e-9)*step,pw=W-L0-R0,ph=H-T0-B0,sy=v=>T0+ph-v/top*ph,slot=pw/n,bw=Math.max(2,Math.min(24,slot-Math.max(2,slot*.3)));
 let s=`<svg class="achart" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(o.aria)}">`;
 for(let v=0;v<=top+1e-9;v+=step){const y=a1(sy(v));s+=`<line x1="${L0}" x2="${W-R0}" y1="${y}" y2="${y}" class="${v?'vgrid':'azero'}"/><text x="${L0-6}" y="${a1(y+4)}" text-anchor="end" class="vax">${fmt(v)}</text>`}
 const mi=rows.reduce((b,r,i)=>r.v>rows[b].v?i:b,0),lab=new Set([mi,n-1]);
 rows.forEach((r,i)=>{const x=L0+i*slot,bx=x+(slot-bw)/2,y=sy(r.v),h=T0+ph-y;
  s+=`<g class="acol" tabindex="0" data-tip="${r.tip}" aria-label="${esc(r.aria)}"><rect class="ahit" x="${a1(x)}" y="${T0}" width="${a1(slot)}" height="${ph}"/>${r.v>0?`<path class="abar" d="${aUp(bx,y,bw,h)}"/>`:''}</g>`;
  if(r.v>0&&lab.has(i))s+=`<text x="${a1(bx+bw/2)}" y="${a1(y-6)}" text-anchor="middle" class="alab">${esc(o.fv(r.v))}</text>`});
 return s+aXLabels(rows,L0,slot,H-8)+'</svg>'}
function aDiv(rows,o){const W=o.w,H=o.h||230,L0=38,R0=6,T0=14,B0=26,n=rows.length,max=Math.max(.25,...rows.flatMap(r=>[r.a,r.b])),step=aStep(max*1.2,2),top=Math.ceil(max*1.2/step-1e-9)*step,pw=W-L0-R0,ph=H-T0-B0,mid=a1(T0+ph/2),sc=v=>v/top*(ph/2-1),slot=pw/n,bw=Math.max(2,Math.min(24,slot-Math.max(2,slot*.3)));
 let s=`<svg class="achart" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(o.aria)}">`;
 for(let v=step;v<=top+1e-9;v+=step)for(const sg of[1,-1]){const y=a1(mid-sg*(sc(v)+1));s+=`<line x1="${L0}" x2="${W-R0}" y1="${y}" y2="${y}" class="vgrid"/><text x="${L0-6}" y="${a1(y+4)}" text-anchor="end" class="vax">${fmt(v)}</text>`}
 s+=`<line x1="${L0}" x2="${W-R0}" y1="${mid}" y2="${mid}" class="azero"/><text x="${L0-6}" y="${a1(mid+4)}" text-anchor="end" class="vax">0</text>`;
 const ma=rows.reduce((b,r,i)=>r.a>rows[b].a?i:b,0),mb=rows.reduce((b,r,i)=>r.b>rows[b].b?i:b,0);
 rows.forEach((r,i)=>{const x=L0+i*slot,bx=x+(slot-bw)/2;
  s+=`<g class="acol" tabindex="0" data-tip="${r.tip}" aria-label="${esc(r.aria)}"><rect class="ahit" x="${a1(x)}" y="${T0}" width="${a1(slot)}" height="${ph}"/>${r.a>0?`<path class="as1" d="${aUp(bx,mid-1-sc(r.a),bw,sc(r.a))}"/>`:''}${r.b>0?`<path class="as2" d="${aDown(bx,mid+1,bw,sc(r.b))}"/>`:''}</g>`;
  if(i===ma&&r.a>0)s+=`<text x="${a1(bx+bw/2)}" y="${a1(mid-1-sc(r.a)-6)}" text-anchor="middle" class="alab">${esc(fmt(r.a))}</text>`;
  if(i===mb&&r.b>0)s+=`<text x="${a1(bx+bw/2)}" y="${a1(mid+1+sc(r.b)+14)}" text-anchor="middle" class="alab">${esc(fmt(r.b))}</text>`});
 return s+aXLabels(rows,L0,slot,H-8)+'</svg>'}
function aHBars(rows,ser,o){const W=o.w,ph=W<520,LW=ph?0:Math.min(170,Math.round(W*.32)),R0=48,bh=ser.length>1?10:14,bars=ser.length*bh+(ser.length-1)*2,LH=ph?20:0,RH=LH+bars+16,H=rows.length*RH+4,max=Math.max(1e-9,...rows.flatMap(r=>ser.map(q=>r[q.k]))),sx=v=>v/max*(W-LW-R0);
 let s=`<svg class="achart" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(o.aria)}"><line x1="${LW}" x2="${LW}" y1="2" y2="${H-6}" class="azero"/>`;
 rows.forEach((r,i)=>{const y0=i*RH+4,yb=y0+LH;
  s+=`<g class="arow" tabindex="0" data-tip="${r.tip}" aria-label="${esc(r.aria)}"><rect class="ahit" x="0" y="${y0-4}" width="${W}" height="${RH}"/>`;
  s+=ph?`<text x="2" y="${y0+12}" class="vlab">${esc(r.l)}</text>`:`<text x="${LW-10}" y="${a1(yb+bars/2+4.5)}" text-anchor="end" class="vlab">${esc(clip(r.l,22))}</text>`;
  ser.forEach((q,j)=>{const v=r[q.k],y=yb+j*(bh+2),w=sx(v);if(v>0)s+=`<path class="${q.c}" d="${aRight(LW+1,y,w,bh)}"/>`;s+=`<text x="${a1(LW+1+w+6)}" y="${a1(y+bh-1)}" class="alab">${esc(o.fv(v))}</text>`});
  s+='</g>'});
 return s+'</svg>'}
function aRange(rows,o){const W=o.w,ph=W<520,LW=ph?0:Math.min(170,Math.round(W*.32)),R0=16,LH=ph?32:0,RH=LH+38,T0=6,AX=24,H=T0+rows.length*RH+AX,max=Math.max(.5,...rows.flatMap(r=>r.vals))*1.08,step=aStep(max,ph?4:6),top=Math.ceil(max/step-1e-9)*step,sx=v=>LW+4+v/top*(W-LW-R0-4);
 let s=`<svg class="achart" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(o.aria)}">`;
 for(let v=0;v<=top+1e-9;v+=step){const x=a1(sx(v));s+=`<line x1="${x}" x2="${x}" y1="${T0}" y2="${H-AX+2}" class="vgrid"/><text x="${x}" y="${H-6}" text-anchor="middle" class="vax">${fmt(v)} h</text>`}
 rows.forEach((r,i)=>{const y0=T0+i*RH,yc=y0+LH+19,n=r.vals.length,md=aMed(r.vals),q1=aQt(r.vals,.25),q3=aQt(r.vals,.75);
  s+=`<g class="arow" tabindex="0" data-tip="${r.tip}" aria-label="${esc(r.aria)}"><rect class="ahit" x="0" y="${y0}" width="${W}" height="${RH}"/>`;
  s+=ph?`<text x="2" y="${y0+13}" class="vlab">${esc(r.l)}</text><text x="2" y="${y0+27}" class="vsub">${esc(r.sub)}</text>`:`<text x="${LW-10}" y="${yc-2}" text-anchor="end" class="vlab">${esc(clip(r.l,22))}</text><text x="${LW-10}" y="${yc+12}" text-anchor="end" class="vsub">${esc(r.sub)}</text>`;
  if(n>=3)s+=`<rect x="${a1(sx(q1))}" y="${yc-8}" width="${a1(Math.max(3,sx(q3)-sx(q1)))}" height="16" rx="4" class="vband"/>`;
  s+=r.vals.slice(0,60).map((v,j)=>`<circle cx="${a1(sx(v))}" cy="${yc+((j%3)-1)*5}" r="4" class="vdot"/>`).join('');
  s+=`<rect x="${a1(sx(md)-1.5)}" y="${yc-13}" width="3" height="26" rx="1.5" class="vtick"/></g>`});
 return s+'</svg>'}
function aTable(k,name,head,rows){ACSV[k]={name,rows:[head,...rows]};
 return`<div class="atblw"><table class="atbl"><thead><tr>${head.map((h,i)=>`<th scope="col"${i?' class="n"':''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((v,i)=>i?`<td class="n">${esc(typeof v==='number'?fmt(v):v)}</td>`:`<th scope="row">${esc(v)}</th>`).join('')}</tr>`).join('')}</tbody></table></div><button type="button" class="btn ghost sm" data-act="acsv" data-k="${k}">Download CSV</button>`}
function aCard(k,title,sub,chart,table,legend){const t=!!UI.atab[k]&&!!table;
 return`<section class="card acard" id="ac-${k}"><div class="ahead"><h3>${title}</h3>${table?`<button type="button" class="btn ghost sm" data-act="atab" data-k="${k}" aria-pressed="${t}">${t?'Show chart':'Show table'}</button>`:''}</div>${sub?`<p class="note">${sub}</p>`:''}<div class="abody">${t?table:(table?legend||'':'')+chart}</div></section>`}
const aLeg=(a,b)=>`<ul class="aleg"><li><i class="k1"></i>${a}</li><li><i class="k2"></i>${b}</li></ul>`;
function viewAnalytics(){ATIP={};ACSV={};ATN=0;const c=aCtx(),M=aMarket(c),{f,V,per,unit}=c,K=M.K,W=aW(false),W2=aW(true);AWW=W;let h=connecting();
 const scope=[per?'Last '+per:'All time',f.sec?SECTORS[f.sec].l:'all life areas',f.reg?regionName(f.reg):'everywhere'].join(' · '),none=`<div class="empty">No completed trades in this period${f.sec||f.reg?' for these filters':''} yet.</div>`;
 const cs=[...new Set(Object.values(V.members).map(m=>m.country).filter(Boolean))].sort((a,b)=>regionName(a).localeCompare(regionName(b)));
 h+=`<div class="afilters" role="group" aria-label="Filters for every chart on this page"><div class="aseg" role="group" aria-label="Period">${Object.entries(APER).map(([k,p])=>`<button type="button" class="${k===f.per?'on':''}" data-act="aper" data-p="${k}" aria-pressed="${k===f.per}">${p.s}</button>`).join('')}</div>
 <label class="asel"><span class="sr">Life area</span><select id="asec"><option value="">All life areas</option>${Object.entries(SECTORS).map(([k,s])=>`<option value="${k}" ${k===f.sec?'selected':''}>${esc(s.l)}</option>`).join('')}</select></label>
 <label class="asel"><span class="sr">Region</span><select id="areg"><option value="">Everywhere</option>${cs.map(k=>`<option value="${esc(k)}" ${k===f.reg?'selected':''}>${esc(regionName(k))}</option>`).join('')}</select></label>
 ${meM()?'<button type="button" class="lnk ajump" data-act="ajump">Jump to your trading</button>':''}</div>`;
 const pd=(i,o)=>c.cmp?aDelta(K[i][0],K[i][1],{...(o||{}),per}):'';
 h+=`<h2 class="msec">The market</h2><section class="card aglance"><div class="akpi">${aTile('Hours traded',aH(K.hours[0]),pd('hours'),true)}${aTile('Trades completed',K.trades[0],pd('trades'))}${aTile('Active traders',K.traders[0],pd('traders'))}${aTile('New listings',K.listings[0],pd('listings'))}${aTile('Agreed trades completed',K.rate[0]==null?'–':Math.round(K.rate[0]*100)+'%',pd('rate',{kind:'pp'}))}${aTile('Median time to complete',aDur(K.took[0]),pd('took',{good:'down'}))}${aTile('Trades across borders',K.cross[0]==null?'–':Math.round(K.cross[0]*100)+'%',pd('cross',{kind:'pp'}))}</div>
 ${M.hl.length?`<h3 class="ahlh">Highlights</h3><ul class="ahl">${M.hl.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<p class="note">${esc(scope)}. Counts completed trades between members, including group trades, from the public ledger.${per&&!c.cmp?` There is no comparison with the previous ${esc(per)} yet, because the ledger is younger than that.`:''}</p></section>`;
 const U={day:'day',week:'week',month:'month'}[unit];
 const hrows=M.series.map(x=>({l:x.b.l,v:x.h,tip:aTip(x.b.long,[[aH(x.h),'traded'],[String(x.n),x.n===1?'trade completed':'trades completed']]),aria:`${x.b.long}: ${fmt(x.h)} hours, ${aPl(x.n,'trade')}`}));
 h+=aCard('hours','Hours traded',`Hours from completed trades, per ${U}.`,M.cur.length?aCols(hrows,{w:W,fv:aH,aria:`Hours traded per ${U}, ${scope}`}):none,M.cur.length?aTable('hours',`barterbloc-hours-${f.per}.csv`,[U[0].toUpperCase()+U.slice(1),'Hours traded','Trades completed'],M.series.map(x=>[x.b.long,x.h,x.n])):'');
 const sdr=Object.entries(M.sd).sort((a,b)=>(b[1].o+b[1].r)-(a[1].o+a[1].r));
 const sdRows=sdr.map(([k,r])=>({l:SECTORS[k].l,a:r.o,b:r.r,tip:aTip(SECTORS[k].l,[[String(r.o),`${r.o===1?'offer':'offers'} (${r.oo} still open)`,'var(--fc1)'],[String(r.r),`${r.r===1?'request':'requests'} (${r.ro} still open)`,'var(--fc2)']]),aria:`${SECTORS[k].l}: ${aPl(r.o,'offer')}, ${aPl(r.r,'request')}`}));
 const thr=Object.entries(M.th).sort((a,b)=>b[1].length-a[1].length);
 const thRows=thr.map(([k,v])=>({l:SECTORS[k].l,sub:aPl(v.length,'trade'),vals:v,tip:aTip(SECTORS[k].l,[[aH(aMed(v)),'median per trade'],...(v.length>=3?[[`${fmt(Math.round(aQt(v,.25)*100)/100)}–${fmt(Math.round(aQt(v,.75)*100)/100)} h`,'middle half of trades']]:[]),[String(v.length),v.length===1?'trade':'trades']]),aria:`${SECTORS[k].l}: median ${fmt(aMed(v))} hours over ${aPl(v.length,'trade')}`}));
 h+=`<div class="agrid2">${aCard('supply','Offers and requests by life area','New listings posted in this period. Where requests outnumber offers, there is demand nobody is meeting yet.',sdRows.length?aHBars(sdRows,[{k:'a',c:'as1'},{k:'b',c:'as2'}],{w:W2,fv:v=>String(v),aria:`Offers and requests by life area, ${scope}`}):'<div class="empty">No new listings in this period.</div>',sdRows.length?aTable('supply',`barterbloc-supply-${f.per}.csv`,['Life area','Offers','Offers still open','Requests','Requests still open'],sdr.map(([k,r])=>[SECTORS[k].l,r.o,r.oo,r.r,r.ro])):'',aLeg('Offers','Requests'))}
 ${aCard('typical','Hours per trade by life area','What completed trades were worth in hours. Set your price with the <a class="lnk" href="#value">Value check</a>.',thRows.length?aRange(thRows,{w:W2,aria:`Hours per completed trade by life area, ${scope}`}):none,thRows.length?aTable('typical',`barterbloc-typical-hours-${f.per}.csv`,['Life area','Trades','Median hours','Lower quartile','Upper quartile'],thr.map(([k,v])=>[SECTORS[k].l,v.length,aMed(v),Math.round(aQt(v,.25)*100)/100,Math.round(aQt(v,.75)*100)/100])):'','<ul class="vleg"><li><i class="b"></i>Middle half of trades</li><li><i class="t"></i>Median</li><li><i class="d"></i>One trade</li></ul>')}</div>`;
 const cyr=Object.entries(M.cy).sort((a,b)=>b[1].h-a[1].h),cTop=cyr.slice(0,7),cRest=cyr.slice(7);
 const cRows=cTop.map(([k,r])=>({l:regionName(k),v:r.h,tip:aTip(regionName(k),[[aH(r.h),'traded'],[String(r.t.size),r.t.size===1?'trade':'trades'],[String(r.m.size),r.m.size===1?'member trading':'members trading']]),aria:`${regionName(k)}: ${fmt(r.h)} hours, ${aPl(r.t.size,'trade')}`}));
 if(cRest.length){const hh=cRest.reduce((s,[,r])=>s+r.h,0);cRows.push({l:`Other (${cRest.length})`,v:hh,tip:aTip(`${aPl(cRest.length,'other country','other countries')}`,[[aH(hh),'traded']]),aria:`Other countries: ${fmt(hh)} hours`})}
 const popRows=Object.entries(M.pop).map(([id,r])=>({L:V.listings[id],...r})).filter(x=>x.L&&!x.L.hidden).sort((a,b)=>b.n-a.n||b.ok-a.ok).slice(0,6);
 h+=`<div class="agrid2">${aCard('where','Where trading happens',`Hours from completed trades, counted for each member’s country. A trade between two countries counts for both.${K.cross[0]!=null?` ${Math.round(K.cross[0]*100)}% of trades crossed a border.`:''}`,cRows.length?aHBars(cRows,[{k:'v',c:'abar'}],{w:W2,fv:aH,aria:`Hours traded by country, ${scope}`}):none,cRows.length?aTable('where',`barterbloc-countries-${f.per}.csv`,['Country','Hours traded','Trades','Members trading'],cyr.map(([k,r])=>[regionName(k),r.h,r.t.size,r.m.size])):'')}
 <section class="card acard"><div class="ahead"><h3>Most popular listings</h3></div><p class="note">Listings that drew the most proposals in this period.</p>${popRows.length?`<div class="atblw"><table class="atbl"><thead><tr><th scope="col">Listing</th><th scope="col" class="n">Asking</th><th scope="col" class="n">Proposals</th><th scope="col" class="n">Completed</th></tr></thead><tbody>${popRows.map(x=>`<tr><th scope="row"><button type="button" class="lnk" data-act="detail" data-id="${esc(x.L.id)}">${esc(x.L.title)}</button><small>${esc(SECTORS[x.L.sector].l)} · ${esc(nameOf(x.L.owner))}</small></th><td class="n">${esc(aH(x.L.hours))}</td><td class="n">${x.n}</td><td class="n">${x.ok}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No proposals in this period yet.</div>'}</section></div>`;
 h+=`<section class="card acard"><div class="ahead"><h3>Requests waiting for an offer</h3></div><p class="note">Open requests posted in this period that nobody has offered on yet, longest waiting first.</p>${M.waiting.length?`<ul class="alist">${M.waiting.slice(0,6).map(L=>`<li><div><button type="button" class="lnk" data-act="detail" data-id="${esc(L.id)}">${esc(L.title)}</button><small>${esc(SECTORS[L.sector].l)} · asks ${esc(aH(L.hours))} · ${esc(nameOf(L.owner))} · waiting ${esc(aDur(Date.now()-L.created))}</small></div>${isMe(L.owner)?'<span class="badge">yours</span>':'<button type="button" class="btn ghost sm" data-act="detail" data-id="'+esc(L.id)+'">Make an offer</button>'}</li>`).join('')}</ul>${M.waiting.length>6?`<p class="note">And ${M.waiting.length-6} more in the <a class="lnk" href="#market">market</a>.</p>`:''}`:'<div class="empty">Every request in this period has at least one offer.</div>'}</section>`;
 return h+aMine(c)}
function aMine(c){const m=meM();
 if(!m)return`<h2 class="msec" id="amine">Your trading</h2><section class="card"><p>Join the commons to see your own numbers here: hours you gave and received, how quickly you answer proposals, and how your listings compare with the market.</p><div class="acts"><button class="btn" data-act="join">Join the commons</button></div></section>`;
 const{V,t0,p0,per,unit,secOk,f}=c,me=m.addr,recs=[];
 for(const T of Object.values(V.trades)){if(T.status!=='completed'||(T.provider!==me&&T.receiver!==me))continue;const L=V.listings[T.listing];if(!L||!secOk(L.sector))continue;
  const fq=T.outcome==='half'?.5:1,q=x=>Math.round((x||0)*fq*4)/4,hh=q(T.hours),sh=q(T.swapHours),iP=T.provider===me;recs.push({at:T.doneAt||T.updated,gave:iP?hh:sh,got:iP?sh:hh})}
 for(const G of Object.values(V.groups||{})){if(G.status!=='completed'||!G.members.includes(me))continue;let g=0,r=0,any=false;for(const l of G.legs){if(!l.paid||!secOk(PSECT[l.pillar]))continue;if(l.giver===me){g+=l.paid;any=true}if(l.receiver===me){r+=l.paid;any=true}}if(any)recs.push({at:G.updated,gave:g,got:r})}
 const cur=recs.filter(x=>x.at>=t0),prv=p0==null?null:recs.filter(x=>x.at>=p0&&x.at<t0),sg=a=>a.reduce((s,x)=>s+x.gave,0),sr=a=>a.reduce((s,x)=>s+x.got,0);
 const recv=Object.values(V.trades).filter(T=>T.party===me&&T.proposer!==me&&V.listings[T.listing]&&secOk(V.listings[T.listing].sector)),inW=recv.filter(T=>T.created>=t0);
 const acc=T=>!!T.acceptedAt||['accepted','completed','disputed','void'].includes(T.status)||(T.status==='cancelled'&&T.cancelledFrom==='accepted'),dec=T=>T.status==='cancelled'&&T.cancelledFrom==='proposed'&&T.cancelledBy===me;
 const ans=inW.filter(T=>acc(T)||dec(T)),rt=aMed(ans.map(T=>T.acceptedAt?T.acceptedAt-T.created:dec(T)?T.updated-T.created:null).filter(x=>x!=null)),ar=ans.length?Math.round(ans.filter(acc).length/ans.length*100)+'%':'–',wait=recv.filter(T=>T.status==='proposed').length;
 const pd=(a,b,o)=>c.cmp?aDelta(a,b,{...(o||{}),per}):'';
 let h=`<h2 class="msec" id="amine">Your trading</h2><section class="card"><div class="akpi amine">${aTile('Hours you gave',aH(sg(cur)),prv&&pd(sg(cur),sg(prv)))}${aTile('Hours you received',aH(sr(cur)),prv&&pd(sr(cur),sr(prv)))}${aTile('Trades completed',cur.length,prv&&pd(cur.length,prv.length))}${aTile('Median reply to proposals',aDur(rt))}${aTile('Proposals you accepted',ar)}${aTile('Balance now',(m.bal>0?'+':m.bal<0?'−':'')+aH(Math.abs(m.bal)))}</div>
 ${wait?`<p class="note">${aPl(wait,'proposal is','proposals are')} waiting for your answer. <a class="lnk" href="#trades">Open My trades</a></p>`:''}<p class="note">Reply time counts from a proposal on one of your listings to your accepting or declining it.</p></section>`;
 const U={day:'day',week:'week',month:'month'}[unit];
 const rows=c.buckets.map(b=>{const xs=cur.filter(x=>x.at>=b.s&&x.at<b.e),g=sg(xs),r=sr(xs);return{l:b.l,a:g,b:r,long:b.long,tip:aTip(b.long,[[aH(g),'you gave','var(--fc1)'],[aH(r),'you received','var(--fc2)'],[(g-r>0?'+':g-r<0?'−':'')+aH(Math.abs(g-r)),'net']]),aria:`${b.long}: gave ${fmt(g)} hours, received ${fmt(r)} hours`}});
 h+=aCard('mine','Hours you gave and received',`Per ${U}. Hours you gave raise your balance; hours you received lower it.`,cur.length?aDiv(rows,{w:aW(false),aria:`Hours you gave and received per ${U}`}):`<div class="empty">You have no completed trades in this period${f.sec?' in this life area':''}.</div>`,cur.length?aTable('mine',`barterbloc-my-hours-${f.per}.csv`,[U[0].toUpperCase()+U.slice(1),'Hours given','Hours received','Net'],rows.map(r=>[r.long,r.a,r.b,Math.round((r.a-r.b)*100)/100])):'',aLeg('You gave','You received'));
 const mine=Object.values(V.listings).filter(L=>L.owner===me&&!L.hidden&&secOk(L.sector)&&(L.active||L.created>=t0)).sort((a,b)=>b.active-a.active||b.created-a.created).slice(0,12);
 const pc={};for(const T of Object.values(V.trades))if(T.listing&&T.created>=t0)pc[T.listing]=(pc[T.listing]||0)+1;
 h+=`<section class="card acard"><div class="ahead"><h3>Your listings</h3></div><p class="note">Proposals are counted for this period. The market middle compares all similar open offers and completed trades.</p>${mine.length?`<div class="atblw"><table class="atbl"><thead><tr><th scope="col">Listing</th><th scope="col" class="n">You ask</th><th scope="col" class="n">Market middle</th><th scope="col" class="n">Proposals</th><th scope="col" class="n">Traded</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>${mine.map(L=>{const ms=L.kind==='offer'&&!L.auction?marketStats({id:L.id,title:L.title,sector:L.sector,unit:L.unit}):null,mid=ms&&ms.n?ms.med:null,d=mid?L.hours/mid:null;
  return`<tr><th scope="row"><button type="button" class="lnk" data-act="detail" data-id="${esc(L.id)}">${esc(L.title)}</button><small>${L.kind==='offer'?'Offer':'Request'} · ${esc(SECTORS[L.sector].l)}${L.active?'':' · closed'}</small></th><td class="n">${esc(aH(L.hours))}</td><td class="n">${mid==null?'–':esc(aH(Math.round(mid*4)/4))}${d&&(d>1.4||d<0.7)?`<small>${d>1?'above':'below'} the middle</small>`:''}</td><td class="n">${pc[L.id]||0}</td><td class="n">${L.done?aPl(L.done,'time'):'Not yet'}</td><td>${L.kind==='offer'&&L.active&&!L.auction?`<button type="button" class="btn ghost sm" data-act="vfrom" data-id="${esc(L.id)}">Check value</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">You have no listings here yet. <button type="button" class="lnk" data-act="post">Post a listing</button></div>'}</section>`;
 const mySec=new Set(Object.values(V.listings).filter(L=>L.owner===me&&L.active&&L.kind==='offer').map(L=>L.sector)),sk=(m.skills||[]).map(s=>String(s).toLowerCase()).filter(s=>s.length>2);
 const asked=new Set(Object.values(V.trades).filter(T=>T.proposer===me&&T.status!=='cancelled').map(T=>T.listing));
 const fit=Object.values(V.listings).filter(L=>L.kind==='request'&&L.active&&!L.hidden&&L.owner!==me&&secOk(L.sector)&&!asked.has(L.id)).map(L=>{const t=(L.title+' '+L.desc).toLowerCase(),hit=sk.find(s=>t.includes(s));return{L,hit,sc:(hit?2:0)+(mySec.has(L.sector)?1:0)}}).filter(x=>x.sc).sort((a,b)=>b.sc-a.sc||b.L.created-a.L.created).slice(0,4);
 h+=`<section class="card acard"><div class="ahead"><h3>Requests you could answer</h3></div><p class="note">Open requests that mention your skills or fall in a life area you offer in.</p>${fit.length?`<ul class="alist">${fit.map(({L,hit})=>`<li><div><button type="button" class="lnk" data-act="detail" data-id="${esc(L.id)}">${esc(L.title)}</button><small>${esc(SECTORS[L.sector].l)} · asks ${esc(aH(L.hours))} · ${esc(nameOf(L.owner))}${hit?` · mentions “${esc(hit)}”`:''}</small></div><button type="button" class="btn ghost sm" data-act="detail" data-id="${esc(L.id)}">Make an offer</button></li>`).join('')}</ul>`:'<div class="empty">No open requests match your skills right now. Add skills to your profile in the <a class="lnk" href="#wallet">wallet</a> to see more.</div>'}</section>`;
 return h}
function aHideTip(){const t=$('#atip');if(t){t.hidden=true;t.dataset.k=''}}
function aShowTip(el,x,y){const d=ATIP[el.dataset.tip];if(!d)return;let t=$('#atip');if(!t){t=document.createElement('div');t.id='atip';t.setAttribute('role','tooltip');t.hidden=true;document.body.appendChild(t)}
 if(t.dataset.k!==el.dataset.tip){t.dataset.k=el.dataset.tip;t.replaceChildren();const p0=document.createElement('p');p0.className='att';p0.textContent=d.t;t.appendChild(p0);
  for(const [v,l,col] of d.rows){const p=document.createElement('p');if(col){const i=document.createElement('i');i.style.background=col;p.appendChild(i)}const b=document.createElement('b');b.textContent=v;p.append(b,document.createTextNode(' '+l));t.appendChild(p)}}
 t.hidden=false;const r=t.getBoundingClientRect();let L=x+14,T=y-r.height-12;if(L+r.width>innerWidth-8)L=x-r.width-14;if(L<8)L=8;if(T<8)T=y+18;t.style.left=L+'px';t.style.top=T+'px'}
function wireAnalytics(){aHideTip();
 for(const [id,k] of [['asec','sec'],['areg','reg']]){const s=$('#'+id);if(s&&!s.dataset.w){s.dataset.w='1';s.addEventListener('change',()=>{UI.af[k]=s.value;render()})}}
 if(aWired)return;aWired=true;const pick=e=>e.target&&e.target.closest?e.target.closest('#main .achart [data-tip]'):null;
 document.addEventListener('pointermove',e=>{const el=pick(e);if(el)aShowTip(el,e.clientX,e.clientY);else if($('#atip')&&!$('#atip').hidden)aHideTip()},{passive:true});
 document.addEventListener('pointerdown',e=>{const el=pick(e);if(el)aShowTip(el,e.clientX,e.clientY);else aHideTip()},{passive:true});
 document.addEventListener('focusin',e=>{const el=pick(e);if(el){const r=el.getBoundingClientRect();aShowTip(el,r.left+r.width/2,r.top+8)}else aHideTip()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')aHideTip()});
 addEventListener('scroll',()=>{const a=document.activeElement,el=a&&a.closest?a.closest('#main .achart [data-tip]'):null;if(el){const r=el.getBoundingClientRect();aShowTip(el,r.left+r.width/2,r.top+8)}else aHideTip()},{passive:true});
 addEventListener('resize',()=>{clearTimeout(aRT);aRT=setTimeout(()=>{if(route()==='analytics'&&Math.abs(aW(false)-AWW)>24)render()},200)})}
function viewGive(){const V=N.view,m=meM(),S=V.stats;let h=connecting();
 const C=Object.values(V.causes).filter(c=>c.active).sort((a,b)=>(b.verified-a.verified)||(b.raised-a.raised));
 const gifts=Object.values(V.listings).filter(L=>L.active&&!L.hidden&&L.kind==='offer'&&!L.auction&&(L.hours===0||L.cause)&&saleOk(L,V));
 const givers=Object.values(V.members).filter(x=>x.donated>0).sort((a,b)=>b.donated-a.donated).slice(0,6),gmax=givers.length?givers[0].donated:1;
 h+=`<section class="givehero card"><div><h2>Give time, goods and know-how</h2><p>Donate hours you have earned, give things away, or sell for a cause so the hours reach people who need them. Every gift and grant is on the ledger, so anyone can follow where the hours went.</p>
 <div class="kv"><div><b>${esc(fmt(S.donated))}</b>hours donated</div><div><b>${esc(fmt(S.granted))}</b>hours granted</div><div><b>${C.length}</b>cause${C.length===1?'':'s'}</div><div><b>${gifts.length}</b>gifts and charity offers</div></div></div>
 <div class="acts">${m?`<button class="btn" data-act="give">Donate hours</button><button class="btn sea" data-act="newcause">Start a cause</button><button class="btn ghost" data-act="newlist" data-gift="1">Give something away</button>`:'<button class="btn" data-act="join">Join to give</button>'}<a class="btn ghost" href="#funding">Open the funding tracker</a></div></section>
 <h2>Causes</h2>${C.length?`<div class="grid">${C.map(causeCard).join('')}</div>`:'<div class="empty">No causes yet. Anyone with a trade or a vouch can start one.</div>'}
 <div class="cols" style="margin-top:28px"><section><h2>Free gifts and charity offers</h2>${gifts.length?`<div class="grid">${gifts.map(ticket).join('')}</div>`:'<div class="empty">Nothing on offer right now.</div>'}</section>
 <section class="card"><h2>Most generous</h2>${givers.length?givers.map(x=>`<div class="hb"><span>${esc(x.name)}</span><i><s style="width:${(x.donated/gmax*100).toFixed(1)}%"></s></i><b>${esc(fmt(x.donated))} h</b></div>`).join(''):'<p class="note">No donations yet.</p>'}
 <h3 style="margin-top:16px">Recent gifts and grants</h3>${flowList(V.flows.slice(-10).reverse())}</section></div>`;
 return h}

// ================= private messages: end-to-end encrypted, kept off the ledger =================
const EC={name:'ECDH',namedCurve:'P-256'},chatKeys=new Map();
async function chatKey(priv,pub){const id=priv.d+'|'+pub.x+pub.y;let k=chatKeys.get(id);if(k)return k;
 const a=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:priv.x,y:priv.y,d:priv.d,ext:true},EC,false,['deriveBits']);
 const b=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:pub.x,y:pub.y,ext:true},EC,false,[]);
 const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:b},a,256)),tag=te.encode('barterbloc-msg-v1'),buf=new Uint8Array(bits.length+tag.length);buf.set(bits);buf.set(tag,bits.length);
 k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',buf),{name:'AES-GCM'},false,['encrypt','decrypt']);chatKeys.set(id,k);return k}
const msgBody=m=>({v:m.v,from:m.from,to:m.to,ts:m.ts,ref:m.ref||null,iv:m.iv,ct:m.ct,pub:{x:m.pub.x,y:m.pub.y}});
async function sealMsg(key,toAddr,text,ref,ts){const P=N.view.members[toAddr];if(!P||!P.pub)throw new Error('That member cannot receive messages yet');
 const iv=crypto.getRandomValues(new Uint8Array(12)),k=await chatKey(key.priv,P.pub);
 const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,te.encode(JSON.stringify({text})));
 const m={v:1,from:key.addr,to:toAddr,ts:ts||Date.now(),ref:ref||null,iv:b64(iv),ct:b64(ct),pub:{x:key.pub.x,y:key.pub.y}};
 const msg=canon(msgBody(m));m.sig=await signWith(key.priv,msg);m.id=await sha(msg+m.sig);return m}
async function checkMsg(m){try{
 if(!m||m.v!==1||typeof m.id!=='string'||typeof m.from!=='string'||typeof m.to!=='string'||m.from===m.to||typeof m.ts!=='number'||typeof m.iv!=='string'||typeof m.ct!=='string'||m.ct.length>6000||!m.pub||typeof m.pub.x!=='string'||typeof m.pub.y!=='string'||typeof m.sig!=='string')return false;
 if(m.ref!=null&&(typeof m.ref!=='string'||m.ref.length>80))return false;
 const msg=canon(msgBody(m));if(await addrOf(m.pub)!==m.from)return false;if(await sha(msg+m.sig)!==m.id)return false;return await verifySig(m.pub,msg,m.sig)}catch(e){return false}}
async function openMsg(m){if(N.plain.has(m.id))return false;const ids=idList(),mine=ids.find(k=>k.addr===m.to)||ids.find(k=>k.addr===m.from);if(!mine)return false;
 const pub=mine.addr===m.to?m.pub:(N.view.members[m.to]||{}).pub;if(!pub)return false;
 let t=null;try{const k=await chatKey(mine.priv,pub);const o=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(m.iv)},k,unb64(m.ct))));t=typeof o.text==='string'?o.text.slice(0,1000):null}catch(e){t=null}
 N.plain.set(m.id,t);return true}
async function decryptAll(){let n=0;for(const m of N.msgs.values())if(!N.plain.has(m.id)&&await openMsg(m))n++;return n}
let msgBump=null;
function ingestMsgs(list){(async()=>{let added=false;for(const m of list||[]){if(m&&typeof m.id==='string'&&!N.msgs.has(m.id)&&await checkMsg(m)){N.msgs.set(m.id,m);added=true}}
 if(added){await decryptAll();clearTimeout(msgBump);msgBump=setTimeout(()=>{if(!(dlg.open&&route()!=='inbox'))render();else updateBadges();notify()},80)}})()}
function watchMsgs(){if(N.msgUn){try{N.msgUn()}catch(e){}N.msgUn=null}if(!N.storeImpl||!N.me||!N.storeImpl.watchMsgs)return;N.msgUn=N.storeImpl.watchMsgs(N.me.addr,ingestMsgs)}
async function sendMsg(to,text,ref){if(!meM())throw new Error('Join the commons first');if(N.mode==='live'&&N.fb){if(!signedIn())throw new Error(!FB_AUTH?'Accounts are not switched on for this site yet':N.fbUser?'Confirm your email address to send messages':'Sign in to send messages');await claimAddr(N.me.addr)}const t=String(text||'').trim();if(!t)return;if(t.length>1000)throw new Error('Keep messages under 1000 characters');
 const m=await sealMsg(N.me,to,t,ref);N.msgs.set(m.id,m);N.plain.set(m.id,t);render();
 try{await N.storeImpl.putMsg(m)}catch(e){toast('Message not delivered: '+e.message,'err')}}
function threads(){const me=N.me&&N.me.addr;if(!me)return[];const T=new Map();
 for(const m of N.msgs.values()){if(m.from!==me&&m.to!==me)continue;const p=m.from===me?m.to:m.from;const t=T.get(p)||{peer:p,msgs:[],last:0,unread:0};t.msgs.push(m);t.last=Math.max(t.last,m.ts);T.set(p,t)}
 const rd=store.get('read.'+N.mode+'.'+me,{})||{};
 for(const t of T.values()){t.msgs.sort((a,b)=>a.ts-b.ts);t.unread=t.msgs.filter(m=>m.from===t.peer&&m.ts>(rd[t.peer]||0)).length}
 return[...T.values()].sort((a,b)=>b.last-a.last)}
const unreadMsgs=()=>threads().reduce((s,t)=>s+t.unread,0);
function markRead(peer){const k='read.'+N.mode+'.'+N.me.addr,rd=store.get(k,{})||{};rd[peer]=Date.now();store.set(k,rd)}
function refLabel(r){const V=N.view;if(V.listings[r])return'About: '+V.listings[r].title;if(V.trades[r]){const L=V.listings[V.trades[r].listing];return'About the trade: '+(L?L.title:'')}if(V.causes[r])return'About: '+V.causes[r].title;if(V.sales[r])return'About: '+V.sales[r].title;return null}
function viewInbox(){const m=meM();if(!m)return connecting()+'<div class="empty">Join the commons to message other traders.</div>';
 const me=N.me.addr,th=threads(),sel=UI.thread&&N.view.members[UI.thread]&&UI.thread!==me?UI.thread:(th[0]&&th[0].peer)||null;UI.thread=sel;
 const cur=th.find(t=>t.peer===sel);if(cur&&cur.unread){markRead(sel);cur.unread=0}
 if(!N.decrypting&&[...N.msgs.values()].some(x=>!N.plain.has(x.id))){N.decrypting=true;decryptAll().then(n=>{N.decrypting=false;if(n&&route()==='inbox')render()})}
 const list=th.map(t=>{const last=t.msgs[t.msgs.length-1],txt=N.plain.get(last.id);return`<button class="thr" data-act="thread" data-a="${esc(t.peer)}" aria-pressed="${t.peer===sel}"><b>${esc(nameOf(t.peer))}</b>${t.unread?`<span class="n">${t.unread}</span>`:'<span></span>'}<small>${esc(clip(txt==null?'Encrypted message':(last.from===me?'You: ':'')+txt,80))}</small><time>${esc(when(t.last))}</time></button>`}).join('');
 let conv='<div class="empty">Pick a conversation, or start one from any listing, trade, yard sale or profile.</div>';
 if(sel){const P=N.view.members[sel],ms=cur?cur.msgs:[],ref=UI.msgRef&&refLabel(UI.msgRef);
  conv=`<div class="convh"><b>${esc(P.name)}</b><span class="note">${esc([P.where,regionName(P.country)].filter(Boolean).join(', '))}</span><button class="lnk" data-act="person" data-a="${esc(sel)}">Profile</button></div>
  <div class="msgs" id="msgs" aria-live="polite">${ms.length?ms.map(x=>{const t=N.plain.get(x.id),mine=x.from===me,rl=x.ref&&refLabel(x.ref);return`<div class="bub ${mine?'me':''}">${rl?`<small class="ref">${esc(rl)}</small>`:''}${t==null?'<i>Could not decrypt this message</i>':esc(t)}<time>${esc(when(x.ts))}</time></div>`}).join(''):`<p class="note">Say hello. Messages are end-to-end encrypted: only you and ${esc(P.name)} can read them.</p>`}</div>
  ${ref?`<div class="refchip">${esc(ref)}<button class="lnk" data-act="clearref" aria-label="Remove the topic">×</button></div>`:''}
  <form class="compose" data-submit="msg" data-a="${esc(sel)}"><input id="msgtext" name="text" maxlength="1000" autocomplete="off" placeholder="Write to ${esc(P.name)}" value="${esc(UI.msgDraft[sel]||'')}" aria-label="Message to ${esc(P.name)}"><button class="btn sm">Send</button></form>`}
 return connecting()+`<div class="inbox"><aside class="threads card"><button class="btn sm sea" data-act="newmsg">New message</button>${list||'<p class="note">No conversations yet.</p>'}</aside><section class="conv card">${conv}</section></div>
 <p class="note" style="margin-top:12px">Messages are encrypted in your browser and kept off the ledger. Other members can see that two addresses exchanged a message, not what it says.</p>`}

// ================= alerts: bell, desktop and browser notifications =================
const AL={mark:Date.now(),pushed:new Set(),desktop:null,install:'unavailable',deskPerm:'unavailable',on:store.get('alerts',true)};
const seenKey=()=>'seen.'+N.mode+'.'+(N.me?N.me.addr:'');
const ago=ts=>{const s=Math.max(0,(Date.now()-ts)/1000);return s<60?'now':s<3600?Math.floor(s/60)+'m':s<86400?Math.floor(s/3600)+'h':Math.floor(s/86400)+'d'};
function goFor(t){if(/^F(POST|REPLY|VOTE|FLAG|SOLVE)$/.test(t.type))return'forum/t/'+(t.type==='FPOST'?t.id:(t.data||{}).thread);if(t.type==='JOIN'&&(t.data||{}).ref)return'invite';if(/^M(ENTOR|ASK|REPLY|CHECK|END)$/.test(t.type))return'mentors';if(t.type==='VLOG'||t.type==='VCHECK')return'volunteer';if(/^C(OMPANY|EDIT|JOIN|ADMIT|LEAVE|ADMIN|REMOVE)$/.test(t.type))return'volunteer/co/'+(t.type==='COMPANY'?t.id:(t.data||{}).company);if(t.type==='KUDOS')return'wallet';if(/^G(ROUP|JOIN|LEAVE|DONE|ISSUE|VOID|CLOSE)$/.test(t.type))return'trades';if(['EVENT','RSVP','UNRSVP','CHECKIN','ECANCEL'].includes(t.type))return'events';if(['PROPOSE','ACCEPT','CANCEL','CONFIRM','FINALIZE','DISPUTE','STATEMENT','SETTLE','AGREE','VOTE','NOTE','AWARD','REPLY'].includes(t.type))return'trades';if(t.type==='BID')return'auctions';if(t.type==='GIVE'||t.type==='GRANT')return'funding/r/'+t.id;if(t.type==='IMPACT')return'funding/c/'+(t.data||{}).cause;if(t.type==='ENDORSE')return'give';if(t.type==='LIST'&&t.data&&t.data.sale)return'sales';if(t.type==='VOUCH')return'wallet';return'market'}
function notifs(){const me=N.me&&N.me.addr,V=N.view;if(!me||!V.members[me])return[];const out=[],now=Date.now();let n=0;
 const scan=t=>{if(t.from===me)return;const d=t.data||{};
  if(involves(t,me)){out.push({id:t.id,ts:t.ts,text:nameOf(t.from)+' '+describeTx(t),go:goFor(t)});return}
  if(t.type==='BID'){const L=V.listings[d.listing];if(L&&L.auction&&L.auction.bids.some(b=>b.by===me&&b.ts<=t.ts&&b.id!==t.id))out.push({id:t.id,ts:t.ts,text:'You were outbid on “'+L.title+'” by '+nameOf(t.from),go:'auctions'});return}
  if(t.type==='DISPUTE'){const T=V.trades[d.trade];if(T&&T.status==='disputed'&&eligibleJuror(V.members[me],T)&&!T.dispute.votes[me]&&Object.keys(T.dispute.votes).length<T.dispute.jury)out.push({id:t.id,ts:t.ts,text:'A dispute needs jurors: '+describeTx(t).replace(/^disputed /,''),go:'trades'})}};
 for(const t of N.pool.values())scan(t);
 for(let i=N.best.length-1;i>=0&&n<1200;i--){const b=N.best[i];for(let j=b.txs.length-1;j>=0;j--){scan(b.txs[j]);n++}}
 Object.values(V.listings).forEach(L=>{const A=L.auction;if(A&&L.owner===me&&L.active&&!A.awarded&&now>A.ends&&A.bids.length)out.push({id:'end:'+L.id,ts:A.ends,text:'Your auction “'+L.title+'” has closed with '+A.bids.length+' bid'+(A.bids.length>1?'s':'')+'. Pick a winner.',go:'auctions'})});
 Object.values(V.events).forEach(E=>{if(E.status==='on'&&(E.host===me||E.going.includes(me))&&now>=E.start-864e5&&now<E.start)out.push({id:'evs:'+E.id,ts:E.start-864e5,text:'“'+E.title+'” starts '+when(E.start),go:'events'})});
 {const B=lbBadges(V).by[me];if(B)B.list.forEach(e=>e.all.forEach((t,i)=>out.push({id:'bdg:'+e.b.k+':'+(i+1),ts:t,text:'You earned the '+e.b.name+' badge'+(e.b.t.length>1?' · '+TIERN[i]:''),go:'wallet'})))}
 for(const m of N.msgs.values())if(m.to===me)out.push({id:'m:'+m.id,ts:m.ts,text:'New message from '+nameOf(m.from),go:'inbox:'+m.from});
 return out.sort((a,b)=>b.ts-a.ts).slice(0,80)}
function primeAlerts(){try{for(const x of notifs())AL.pushed.add(x.id)}catch(e){}}
function notify(){if(!N.me||N.loading)return;let list;try{list=notifs()}catch(e){return}
 const fresh=list.filter(x=>x.ts>AL.mark-5000&&!AL.pushed.has(x.id));fresh.forEach(x=>AL.pushed.add(x.id));
 if(fresh.length&&AL.on){const body=fresh[0].text+(fresh.length>1?' (and '+(fresh.length-1)+' more)':'');toast(body,'info');if(!document.hasFocus()||document.visibilityState==='hidden')sysNotify(body)}
 updateBadges(list)}
async function sysNotify(body){const name=BRANDS[brandId()].name;
 if(AL.desktop&&AL.desktop.notification&&AL.deskPerm==='granted'){try{await AL.desktop.notification.show({body:clip(name+': '+body,300)})}catch(e){}return}
 if('Notification' in window&&Notification.permission==='granted'){try{new Notification(name,{body:clip(body,300)})}catch(e){}}}
function updateBadges(list){let n=0;try{if(N.me&&meM()){const s=store.get(seenKey(),0)||0;n=(list||notifs()).filter(x=>x.ts>s).length}}catch(e){}
 const b=$('#bellN');if(b){b.textContent=n>99?'99+':String(n);b.hidden=!n}$('#bellBtn')&&$('#bellBtn').setAttribute('aria-label',n?`Notifications, ${n} new`:'Notifications');
 document.title=(n?'('+n+') ':'')+BRANDS[brandId()].name;
 if(AL.desktop&&AL.desktop.app&&AL.desktop.app.dock)AL.desktop.app.dock.setBadge(n?String(n):'').catch(()=>{});
 const um=meM()?unreadMsgs():0,a=$('#tabs a[data-v=inbox]');setN('inbox',um);if(a)a.innerHTML='Messages'+(um?`<span class="n">${um}</span>`:'')}
function alertSettings(){const D=AL.desktop,B=BRANDS[brandId()].name;let h=`<p class="note">The bell and the counts on the tabs are always on.</p>`;
 if(D&&D.notification){h+=AL.deskPerm==='granted'?'<p class="ok">Desktop notifications are on for this app.</p>':AL.deskPerm==='denied'?'<p class="note">Desktop notifications are off. <button type="button" class="lnk" data-act="deskmanage">Change permissions</button></p>':'<p><button type="button" class="btn sea sm" data-act="deskperm">Turn on desktop notifications</button></p>'}
 else if(AL.install==='available')h+=`<p>Get system notifications even when ${esc(B)} is in the background: install it as a desktop app.</p><p><button type="button" class="btn sea sm" data-act="install">Install as desktop app</button></p>`;
 else if(AL.install==='installed')h+=`<p class="note">${esc(B)} is installed as a desktop app on this computer. Open it there for system notifications.</p>${D&&D.install&&D.install.open?'<p><button type="button" class="btn ghost sm" data-act="openapp">Open the app</button></p>':''}`;
 else if('Notification' in window)h+=Notification.permission==='granted'?'<p class="ok">Browser notifications are on while this page is open in the background.</p>':'<p><button type="button" class="btn ghost sm" data-act="browserperm">Turn on browser notifications</button></p><p class="note">Some browsers block notifications from embedded pages. Installed as a desktop app from Claude, it always can.</p>';
 return h+`<p><button type="button" class="btn ghost sm" data-act="alerttoggle" aria-pressed="${AL.on}">Pop-up alerts: ${AL.on?'on':'off'}</button></p>`}
const refreshAlerts=()=>{const el=$('#alertset');if(el)el.innerHTML=alertSettings()};
function bellDlg(){const list=notifs(),s=store.get(seenKey(),0)||0;
 openDlg(`<h2>Notifications</h2>${list.length?`<ul class="feed nlist">${list.slice(0,40).map(x=>`<li class="${x.ts>s?'unread':''}"><span class="hgt">${esc(ago(x.ts))}</span><button type="button" class="lnk" data-act="go" data-go="${esc(x.go)}">${esc(x.text)}</button></li>`).join('')}</ul>`:`<p class="note">${meM()?'Nothing yet. Proposals, bids, messages, gifts and disputes that involve you show up here.':'Join the commons to get notifications.'}</p>`}
 <h3 style="margin-top:16px">Alerts</h3><div id="alertset">${alertSettings()}</div>`,async()=>{},null,'Done',true);
 if(meM()){store.set(seenKey(),Date.now());updateBadges(list)}}
function appIcon(){const B=BRANDS[brandId()],c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 const rr=(x,y,w,h,r,col)=>{g.fillStyle=col;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()};
 rr(0,0,256,256,56,B.sw[0]);rr(34,70,96,96,B.rx*4,B.sw[1]);rr(126,92,96,96,B.rx*4,'#f2fbf8');rr(104,114,48,20,10,B.sw[2]);return c.toDataURL('image/png')}
async function setupDesktop(D){AL.desktop=D||null;if(!D)return;
 try{AL.install=D.install?await D.install.state():'unavailable'}catch(e){AL.install='unavailable'}
 if(D.notification){try{AL.deskPerm=await D.permissions.state('notifications')}catch(e){}}
 if(D.app&&D.app.dock){try{await D.app.dock.setIcon(appIcon())}catch(e){}}
 updateBadges()}

// ================= dialogs: listing details, bids, giving, yard sales, messages =================
function detailDlg(id){const V=N.view,L=V.listings[id];if(!L)return;const o=V.members[L.owner],A=L.auction,own=isMe(L.owner),m=meM(),now=Date.now(),sale=L.sale&&V.sales[L.sale],C=L.cause&&V.causes[L.cause];
 const srcs=(L.imgs||[]).map(imgSrc).filter(Boolean);
 const gal=srcs.length?`<div class="gal"><img id="galmain" src="${esc(srcs[0])}" alt="Photo: ${esc(L.title)}">${srcs.length>1?`<div class="thumbs">${srcs.map((s,i)=>`<button type="button" data-act="galpick" aria-label="Show photo ${i+1}"><img src="${esc(s)}" alt=""></button>`).join('')}</div>`:''}</div>`:`<div class="gal">${coverArt(L,true)}</div>`;
 const place=[REACH[L.reach],L.reach!=='remote'&&o&&o.country?regionName(o.country):'',L.where].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · ');
 const aLive=A&&L.active&&now<=A.ends;let acts='';
 if(!own&&m){if(A){if(aLive)acts+=`<button type="button" class="btn" data-act="bid" data-id="${esc(id)}">Place a bid</button>`}else if(L.active&&saleOk(L,V))acts+=`<button type="button" class="btn" data-act="propose" data-id="${esc(id)}">${L.kind==='offer'?(L.hours?'Propose a trade':'Ask for it'):'Offer to help'}</button>`;
  acts+=`<button type="button" class="btn ghost" data-act="msg" data-a="${esc(L.owner)}" data-ref="${esc(id)}">Message ${esc(o?o.name:'the owner')}</button>`}
 if(own&&L.active&&(L.imgs||[]).length<MAXIMG&&(N.mode==='sandbox'||N.assets||N.fb))acts+=`<button type="button" class="btn ghost" data-act="photos" data-id="${esc(id)}">Add photos</button>`;
 openDlg(`${gal}<div class="meta"><span class="${PCLS[L.pillar]}">${ICON[L.pillar]}</span>${PILLARS[L.pillar]} · ${L.kind==='offer'?'Offering':'Looking for'}${A?` · ${aLive?'auction closes '+esc(when(A.ends)):A.awarded?'sold at auction':'bidding closed'}`:''}${sale?` · ${esc(sale.title)}`:''}${C?` · hours go to ${esc(C.title)}`:''}</div>
 <h2>${esc(L.title)}</h2>${L.desc?`<p>${esc(L.desc)}</p>`:''}${L.spec?`<p class="spec">${esc(specLine(L))}${L.unit&&L.unit!=='each'?' · '+esc(fmt(L.hours))+' h '+UNITS[L.unit]:''}</p>`:''}${SAFE[L.sector]?`<p class="note safe">${esc(SAFE[L.sector])}</p>`:''}${L.wants?`<p class="wants"><span>Would take:</span> ${esc(L.wants)}</p>`:''}
 <p class="note"><button type="button" class="lnk" data-act="person" data-a="${esc(L.owner)}">${esc(o?o.name:short(L.owner))}</button> · ${esc(place)}</p>
 <div class="figs">${A?`<figure><figcaption>Bids in order${A.ext?` · extended ${A.ext} time${A.ext>1?'s':''} by late bids`:''}</figcaption>${aucChart(L)}</figure>`:valueStrip(L)}${ownerRecord(o)}${balanceAfter(L)}</div>${!own&&m&&L.active?safetyBox(safetyCheck(L)):''}${!A&&L.hours>0?`<p class="note"><button type="button" class="lnk" data-act="vfrom" data-id="${esc(id)}">Check this value against the market and industry rates</button></p>`:''}
 ${A?bidList(L,own):''}${acts?`<div class="acts">${acts}</div>`:''}`,async()=>{},null,'Close',true)}
function bidDlg(id){const V=N.view,L=V.listings[id],A=L&&L.auction;if(!A)return;if(!meM()){joinDlg();return}
 const top=topBid(A),min=A.bids.length?Math.max(A.reserve,top+0.25):A.reserve,mm=meM();
 const swaps=A.swaps?Object.values(V.listings).filter(x=>x.active&&x.kind==='offer'&&x.owner===N.me.addr&&!x.auction):[];
 openDlg(`<h2>Place a bid</h2><p><b>${esc(L.title)}</b> · ${esc(nameOf(L.owner))} · closes ${esc(when(A.ends))}</p>
 <div class="figs"><figure><figcaption>Bids so far</figcaption>${aucChart(L)}</figure></div>
 <div class="row2"><label class="f">Time credits<input name="hours" type="number" min="0" max="40" step="0.25" value="${esc(min)}"><small>At least ${esc(fmt(min))} h without a swap</small></label>
 ${A.swaps?`<label class="f">Add a swap<select name="swap"><option value="">No swap</option>${swaps.map(s=>`<option value="${esc(s.id)}">${esc(s.title)} · ${esc(fmt(s.hours))} h</option>`).join('')}</select>${swaps.length?'<small>With a swap, any number of hours is fine</small>':'<small>You have no offers to swap</small>'}</label>`:'<p class="note">This auction takes time credits only.</p>'}</div>
 <label class="f">Note to the seller<input name="note" maxlength="200"></label><div class="net" id="bsum"></div><p class="note">Bids are signed and cannot be withdrawn. If the seller accepts yours, it becomes a trade you both confirm.</p>`,
 async fd=>{const d={listing:id,hours:Number(fd.get('hours')),note:fv(fd,'note')};if(fd.get('swap'))d.swap=String(fd.get('swap'));const tx=await act('BID',d);if(!tx)return false;toast('Bid placed')},
 f=>{const h=Number(f.elements.hours.value)||0,b=mm.bal,sw=f.elements.swap&&f.elements.swap.value;$('#bsum').innerHTML=`If you win you spend <b>${esc(fmt(h))} h</b>${sw?' and swap the listing you picked':''}. Your balance would go from ${esc(sfmt(b))} to ${esc(sfmt(b-h))} h.`+(b-h< -limitOf(mm)?` <span class="bad">That is past your −${limitOf(mm)} h limit.</span>`:'')},'Place bid')}
function awardDlg(lid,bid){const L=N.view.listings[lid];if(!L||!L.auction)return;const b=L.auction.bids.find(x=>x.id===bid);if(!b)return;const W=b.swap&&N.view.listings[b.swap];
 openDlg(`<h2>Accept this bid?</h2><p><b>${esc(nameOf(b.by))}</b> offers ${b.hours?`<b>${esc(fmt(b.hours))} h</b>`:''}${b.hours&&W?' and ':''}${W?`a swap: <b>${esc(W.title)}</b>`:''}${!b.hours&&!W?'nothing':''} for <b>${esc(L.title)}</b>.</p>${b.note?`<p>“${esc(b.note)}”</p>`:''}<p class="note">This closes the auction and starts a trade in progress. You both confirm when it is done, and disputes work as usual.</p>`,
 async()=>{const tx=await act('AWARD',{listing:lid,bid});if(!tx)return false;toast('Bid accepted. The trade is in My trades.')},null,'Accept bid')}
function photosDlg(id){const L=N.view.listings[id];if(!L)return;const pics=[];
 openDlg(`<h2>Photos for ${esc(L.title)}</h2><div class="picprev" id="picprev"></div><label class="btn ghost sm pickbtn">Choose photos<input type="file" id="pics" accept="image/*" multiple hidden></label><p class="note">Up to ${MAXIMG} photos. They are resized in this browser before they are saved.</p>`,
 async()=>{if(!pics.length)return;$('#derr').textContent='Saving photos…';const imgs=await savePics(pics);const tx=await act('PHOTOS',{listing:id,imgs:[...(L.imgs||[]),...imgs].slice(0,MAXIMG)});if(!tx)return false;toast('Photos added')},null,'Save photos');
 wirePics(pics,L.imgs||[])}
function saleDlg(){const m=meM(),causes=Object.values(N.view.causes).filter(c=>c.active),local=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16);
 const durs=N.mode==='sandbox'?[[600e3,'10 minutes'],[3600e3,'1 hour'],[864e5,'1 day'],[2*864e5,'2 days']]:[[3*3600e3,'3 hours'],[864e5,'1 day'],[2*864e5,'2 days'],[7*864e5,'1 week']];
 openDlg(`<h2>Host a yard sale</h2><p class="note">A pop-up sale with a place, a start and an end. People claim items with time credits or a swap while it is open.</p>
 <label class="f">Name<input name="title" maxlength="70" placeholder="Saturday clear-out on Elm Street"></label>
 <label class="f">What to expect<textarea name="desc" maxlength="300"></textarea></label>
 <div class="row2"><label class="f">Where<input name="where" maxlength="60" value="${esc(m.where||'')}"></label><label class="f">Starts<input name="start" type="datetime-local" value="${local}"></label></div>
 <label class="f">Runs for<select name="dur">${durs.map(([v,l],i)=>`<option value="${v}" ${i===2?'selected':''}>${l}</option>`).join('')}</select></label>
 <label class="agree"><input type="checkbox" name="open" value="1" checked> Neighbours can add their own items</label>
 ${causes.length?`<label class="f">Proceeds<select name="cause"><option value="">Each seller keeps their hours</option>${causes.map(c=>`<option value="${esc(c.id)}">All go to ${esc(c.title)}</option>`).join('')}</select></label>`:''}`,
 async fd=>{const st=new Date(fv(fd,'start')).getTime(),start=Number.isFinite(st)?st:Date.now(),d={title:fv(fd,'title'),desc:fv(fd,'desc'),where:fv(fd,'where'),start,end:start+Number(fd.get('dur')),open:!!fd.get('open')};if(fv(fd,'cause'))d.cause=fv(fd,'cause');
  const tx=await act('SALE',d);if(!tx)return false;toast('Yard sale created. Add your first item.');setTimeout(()=>listDlg({sale:tx.id}),60)},null,'Create yard sale')}
function giveDlg(to){const m=meM();if(!m){joinDlg();return}const V=N.view,C=Object.values(V.causes).filter(c=>c.active),M=Object.values(V.members).filter(x=>x.addr!==N.me.addr).sort((a,b)=>a.name.localeCompare(b.name));
 openDlg(`<h2>Donate hours</h2><p class="note">You can give from a positive balance. You have <b>${esc(sfmt(m.bal))} h</b>. Gifts are public on the ledger and cannot be taken back.</p>
 <label class="f">To<select name="to">${C.length?`<optgroup label="Causes">${C.map(c=>`<option value="${esc(c.id)}" ${to===c.id?'selected':''}>${esc(c.title)}${c.verified?' · verified':''}</option>`).join('')}</optgroup>`:''}<optgroup label="Members">${M.map(x=>`<option value="${esc(x.addr)}" ${to===x.addr?'selected':''}>${esc(x.name)}</option>`).join('')}</optgroup></select></label>
 <label class="f">Hours<input name="hours" type="number" min="0.25" max="40" step="0.25" value="${esc(Math.max(0.25,Math.min(1,Math.floor(m.bal*4)/4)))}"></label>
 <label class="f">Note (public)<input name="note" maxlength="200"></label>`,async fd=>{const tx=await act('GIVE',{to:fv(fd,'to'),hours:Number(fd.get('hours')),note:fv(fd,'note')});if(!tx)return false;toast('Thank you. Your gift is being sealed.');setTimeout(()=>receiptDlg(tx.id),80)},null,'Donate')}
function causeDlg(){if(!meM()){joinDlg();return}
 openDlg(`<h2>Start a cause</h2><p class="note">A cause collects donated hours and grants them to people who need help. It is verified, and can make grants, once ${ENDORSE_N} members with trade history endorse it. Stewards cannot grant to themselves.</p>
 <label class="f">Name<input name="title" maxlength="70" placeholder="Winter coats for the night shelter"></label>
 <label class="f">What it does<textarea name="desc" maxlength="500"></textarea></label>
 <div class="row2"><label class="f">Where<input name="where" maxlength="60" value="${esc(meM().where||'')}"></label><label class="f">Goal in hours<input name="goal" type="number" min="1" max="1000" step="1" value="10"></label></div>`,
 async fd=>{const tx=await act('CAUSE',{title:fv(fd,'title'),desc:fv(fd,'desc'),where:fv(fd,'where'),goal:Math.round(Number(fd.get('goal')))});if(!tx)return false;toast('Cause created. Ask members to endorse it.')},null,'Start cause')}
function grantDlg(id){const C=N.view.causes[id];if(!C)return;const M=Object.values(N.view.members).filter(x=>x.addr!==C.steward).sort((a,b)=>a.name.localeCompare(b.name));
 openDlg(`<h2>Grant from ${esc(C.title)}</h2><p class="note">The cause holds <b>${esc(fmt(C.bal))} h</b>. Grants are public and cannot be taken back.</p>
 <label class="f">To<select name="to">${M.map(x=>`<option value="${esc(x.addr)}">${esc(x.name)} · ${esc(regionName(x.country))}</option>`).join('')}</select></label>
 <label class="f">Hours<input name="hours" type="number" min="0.25" max="40" step="0.25" value="${esc(Math.max(0.25,Math.min(1,Math.floor(C.bal*4)/4)))}"></label>
 <label class="f">What it is for (public)<input name="note" maxlength="200"></label>`,async fd=>{const tx=await act('GRANT',{cause:id,to:fv(fd,'to'),hours:Number(fd.get('hours')),note:fv(fd,'note')});if(!tx)return false;toast('Grant made')},null,'Make grant')}
function newMsgDlg(){const M=Object.values(N.view.members).filter(x=>x.addr!==N.me.addr).sort((a,b)=>a.name.localeCompare(b.name));
 openDlg(`<h2>New message</h2><label class="f">To<select name="to">${M.map(x=>`<option value="${esc(x.addr)}">${esc(x.name)}${x.country?' · '+esc(regionName(x.country)):''}</option>`).join('')}</select></label>`,
 async fd=>{UI.thread=fv(fd,'to');UI.msgRef=null;if(location.hash==='#inbox')render();else location.hash='#inbox';setTimeout(()=>{const i=$('#msgtext');i&&i.focus()},80)},null,'Start')}

// ================= reviews and reputation =================
const STAR='<svg class="stx" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
const starsHTML=n=>`<span class="stars" role="img" aria-label="${n} of 5 stars">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}">${STAR}</i>`).join('')}</span>`;
const REPW={rating:40,exp:20,vouch:15,rel:15,comm:10};
const TIPS={rating:'Ask the people you trade with to leave a review.',exp:'Complete more trades, even small ones.',vouch:'Ask members who know you well to vouch for you.',rel:'Confirm trades promptly and settle disagreements early.',comm:'Serve on a jury, teach, host or attend an event, or donate hours to a cause.'};
function reps(V){if(reps.v===V)return reps.r;const r={},M=V.members;
 for(const a in M)r[a]={good:0,bad:0,pen:0,hosted:0,attended:0};
 for(const T of Object.values(V.trades)){const P=r[T.provider],R=r[T.receiver];if(!P||!R)continue;
  if(T.status==='completed'){P.good++;R.good++}
  if(T.resolvedBy==='silence')(T.confirms[T.provider]?R:P).bad+=1;
  if(T.dispute&&T.outcome){const w=T.resolvedBy==='jury'?1:.5;if(T.outcome==='full')R.bad+=w;else if(T.outcome==='none')P.bad+=w;else{P.bad+=w/2;R.bad+=w/2}}
  if(T.status==='cancelled'&&T.cancelledFrom==='accepted'&&r[T.cancelledBy])r[T.cancelledBy].bad+=.5}
 for(const G of Object.values(V.groups||{})){if(G.status!=='completed')continue;G.members.forEach(x=>{if(r[x])r[x].good++});
  if(G.resolvedBy==='silence')G.legs.forEach(l=>{if(l.state==='open'&&r[l.receiver])r[l.receiver].bad+=.5;if(l.state==='issue'){if(r[l.giver])r[l.giver].bad+=.25;if(r[l.receiver])r[l.receiver].bad+=.25}})}
 for(const E of Object.values(V.events||{})){if(Object.keys(E.checkins).length&&r[E.host])r[E.host].hosted++;for(const x in E.checkins)if(r[x])r[x].attended++}
 for(const L of Object.values(V.listings))if(L.hidden&&r[L.owner])r[L.owner].pen+=8;
 for(const v of Object.values(V.reviews||{}))if(v.hidden&&r[v.by])r[v.by].pen+=4;
 for(const a in M){const m=M[a],x=r[a],n=m.revN||0,mean=n?m.revSum/n:0,bayes=((m.revSum||0)+3*3.5)/(n+3);
  const parts=[
   {k:'rating',label:'Ratings',v:REPW.rating*(bayes-1)/4,max:REPW.rating,note:n?`${mean.toFixed(1)} stars from ${n} review${n>1?'s':''}`:'No reviews yet, so this starts in the middle'},
   {k:'exp',label:'Experience',v:REPW.exp*Math.min(1,Math.log(1+m.done)/Math.log(21)),max:REPW.exp,note:`${m.done} completed trade${m.done===1?'':'s'}`},
   {k:'vouch',label:'Vouches',v:REPW.vouch*Math.min(m.vouches,5)/5,max:REPW.vouch,note:`${m.vouches} member${m.vouches===1?'':'s'} vouched`},
   {k:'rel',label:'Reliability',v:REPW.rel*(x.good+1)/(x.good+x.bad+1),max:REPW.rel,note:x.bad?`${fmt(x.bad)} broken or lost trade${x.bad===1?'':'s'}`:'No broken trades'},
   {k:'comm',label:'Community',v:Math.min(REPW.comm,2*m.jury+m.donated+0.5*m.knowledge+1.5*x.hosted+0.5*x.attended+3*(m.graduates||0)+Math.min(10,2*(m.solved||0))+Math.min(5,0.25*(m.helpful||0))),max:REPW.comm,note:`${m.jury} jury vote${m.jury===1?'':'s'} · ${fmt(m.donated)} h donated · ${fmt(m.knowledge)} h taught${x.hosted?' · '+x.hosted+' event'+(x.hosted>1?'s':'')+' hosted':''}${x.attended?' · '+x.attended+' attended':''}${m.graduates?' · '+m.graduates+' mentee'+(m.graduates>1?'s':'')+' graduated':''}${m.solved?' · '+m.solved+' forum answer'+(m.solved>1?'s':''):''}`}];
  const score=Math.max(0,Math.min(100,Math.round(parts.reduce((s,p)=>s+p.v,0)-x.pen)));
  const tier=!m.done?'New member':score>=85?'Outstanding':score>=70?'Trusted':score>=55?'Reliable':'Building';
  Object.assign(x,{score,tier,parts,n,mean,hist:m.hist||[0,0,0,0,0]})}
 reps.v=V;reps.r=r;return r}
const rep=a=>reps(N.view)[a]||{score:0,tier:'New member',parts:[],n:0,mean:0,pen:0,hist:[0,0,0,0,0],good:0,bad:0};
function ring(score,size){size=size||72;const h=size/2,r=h-6,c=2*Math.PI*r;
 return`<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Reputation ${score} of 100"><circle cx="${h}" cy="${h}" r="${r}" class="rt"/><circle cx="${h}" cy="${h}" r="${r}" class="rv" stroke-dasharray="${(score/100*c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${h} ${h})"/><text x="${h}" y="${h}" dy=".36em" text-anchor="middle" style="font-size:${Math.round(size*.3)}px">${score}</text></svg>`}
function repChip(o){if(!o)return'';const n=o.revN||0;return`${STAR}<span>${n?`${(o.revSum/n).toFixed(1)} (${n})`:'No reviews'} · ${o.done} trade${o.done===1?'':'s'}</span>`}
function repSection(addr,mine,cls){const R=rep(addr);if(!R.parts.length)return'';
 const weak=R.parts.slice().sort((a,b)=>a.v/a.max-b.v/b.max).slice(0,2);
 return`<section class="${cls||'card'} rep"><h2>${mine?'Your reputation':'Reputation'}</h2>
 <div class="rephd">${ring(R.score,84)}<div><b class="tier">${esc(R.tier)}</b><p class="note">Out of 100. Every browser works it out from the ledger, so nobody can buy or edit it.</p></div></div>
 <div class="rbars">${R.parts.map(p=>`<div class="rb"><span>${p.label}</span><i><s style="width:${(p.v/p.max*100).toFixed(1)}%"></s></i><b>${Math.round(p.v)} / ${p.max}</b><small>${esc(p.note)}</small></div>`).join('')}
 ${R.pen?`<div class="rb"><span>Penalties</span><i></i><b class="bad">−${R.pen}</b><small>Listings or reviews hidden after reports</small></div>`:''}</div>
 ${mine?`<h3 style="margin-top:14px">How to raise it</h3><ul class="tips">${weak.map(p=>`<li>${TIPS[p.k]}</li>`).join('')}</ul>`:''}</section>`}
const reviewsAbout=addr=>Object.values(N.view.reviews).filter(r=>r.about===addr).sort((a,b)=>b.ts-a.ts);
function revItem(r){const me=N.me&&N.me.addr,L=N.view.listings[r.listing],mm=meM(),canReply=me===r.about&&!r.reply,canFlag=mm&&me!==r.by&&!r.flags[me]&&trusted(mm);
 return`<article class="rev"><div class="revh">${r.stars?starsHTML(r.stars):''}<b><button type="button" class="lnk" data-act="person" data-a="${esc(r.by)}">${esc(nameOf(r.by))}</button></b><span class="note">${r.role==='receiver'?'received':'gave'} “${esc(L?clip(L.title,40):'a listing')}” · ${esc(when(r.ts))} · verified trade${r.pending?' · <i class="pend">unconfirmed</i>':''}</span></div>
 ${r.tags.length?`<p class="tags">${r.tags.map(t=>`<span class="badge">${esc(t)}</span>`).join(' ')}</p>`:''}
 ${r.hidden?'<p class="note">Text hidden after reports from 3 members. The rating still counts.</p>':r.text?`<p>${esc(r.text)}</p>`:''}
 ${r.reply?`<div class="reply"><b>${esc(nameOf(r.about))} replied</b><p>${esc(r.reply.text)}</p></div>`:''}
 ${canReply||canFlag?`<div class="acts">${canReply?`<button type="button" class="btn ghost sm" data-act="reply" data-id="${esc(r.id)}">Reply</button>`:''}${canFlag?`<button type="button" class="lnk note" data-act="flagrev" data-id="${esc(r.id)}">Report</button>`:''}</div>`:''}</article>`}
function reviewsSection(addr,mine,cls){const m=N.view.members[addr];if(!m)return'';const R=rep(addr),list=reviewsAbout(addr),max=Math.max(1,...R.hist),n=m.revN||0;
 const hist=[5,4,3,2,1].map(s=>`<div class="hrow"><span>${s} ${STAR}</span><i><s style="width:${(R.hist[s-1]/max*100).toFixed(1)}%"></s></i><b>${R.hist[s-1]}</b></div>`).join('');
 return`<section class="${cls||'card'} revs"><h2>${mine?'Reviews about you':'Reviews'}</h2>
 ${n?`<div class="revtop"><div class="avgbox"><b class="avg">${(m.revSum/n).toFixed(1)}</b>${starsHTML(Math.round(m.revSum/n))}<small>${n} review${n>1?'s':''} from verified trades</small></div><div class="hist" role="img" aria-label="${[5,4,3,2,1].map(s=>R.hist[s-1]+' at '+s+' stars').join(', ')}">${hist}</div></div>`:'<p class="note">No reviews yet. Only people who complete a trade with this member can review them.</p>'}
 ${list.slice(0,30).map(revItem).join('')}</section>`}
function replyDlg(id){const r=N.view.reviews[id];if(!r)return;
 openDlg(`<h2>Reply to ${esc(nameOf(r.by))}</h2>${r.stars?`<p>${starsHTML(r.stars)}</p>`:''}${r.text&&!r.hidden?`<p>“${esc(r.text)}”</p>`:''}<label class="f">Your reply (public, one per review)<textarea name="text" maxlength="400"></textarea></label>`,
 async fd=>{const tx=await act('REPLY',{review:id,text:fv(fd,'text')});if(!tx)return false;toast('Reply posted')},null,'Post reply')}
function flagRevDlg(id){openDlg(`<h2>Report this review</h2><p class="note">When 3 members report a review its text is hidden. The rating still counts, so a group cannot erase an honest low rating.</p><div class="chk" role="radiogroup" aria-label="Reason">${Object.entries(RVREASONS).map(([k,l],i)=>radio('reason',k,l,!i)).join('')}</div>`,
 async fd=>{const tx=await act('FLAGREVIEW',{review:id,reason:fv(fd,'reason')});if(!tx)return false;toast('Report recorded')},null,'Report')}

// ================= phone app layout =================
const isApp=()=>'app' in document.documentElement.dataset;
function applyLayout(){const r=document.documentElement,small=matchMedia('(max-width: 720px)').matches,l=UI.layout;
 if(l==='site'||(l==='auto'&&!small))delete r.dataset.app;else r.dataset.app=small?'phone':'wide'}
const TITLES={market:'Market',life:'Life areas',skills:'Skill exchange',events:'Events',auctions:'Auctions',sales:'Yard sales',give:'Give',funding:'Funding tracker',volunteer:'Volunteer hours',mentors:'Mentorship',value:'Value check',analytics:'Market analytics',safety:'Trust and safety',forum:'Forum',invite:'Invite friends',inbox:'Messages',trades:'My trades',network:'Network',wallet:'Wallet',people:'Community',leaders:'Leaderboard',ledger:'Ledger',guide:'Guide'};
function appHead(v){return`<div class="apphead"><h2 class="vt">${v==='funding'&&(subRoute()||{}).k==='c'?'Impact report':v==='volunteer'&&(subRoute()||{}).k==='co'?'Team report':TITLES[v]}</h2>${v==='market'&&N.mode==='sandbox'?'<p class="note">Sandbox: demo data kept in this browser. Switch to the live commons under More.</p>':''}</div>${v==='market'?`<nav class="quick" aria-label="Shortcuts">${[['life','Life areas'],['skills','Skills'],['events','Events'],['auctions','Auctions'],['sales','Yard sales'],['give','Give'],['network','Network'],['people','Community'],['leaders','Leaderboard'],['mentors','Mentors'],['value','Value check'],['safety','Safety']].map(([k,l])=>`<a href="#${k}">${l}</a>`).join('')}</nav>`:''}`}
function setN(v,n){const e=document.querySelector('#appbar [data-v='+v+'] .n');if(e){e.textContent=n>99?'99+':String(n);e.hidden=!n}}
const SICON={analytics:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 20.5h17M6.5 20.5v-6M11 20.5V8M15.5 20.5v-9M20 20.5V4.5"/></svg>',forum:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 4.5h12v8.5H8l-4.5 3.5z"/><path d="M15.5 8.5h5v8.5l-3-2.2h-6.5V13"/></svg>',
 invite:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 19.5v-1a5.5 5.5 0 0 1 11 0v1M18.5 8v6M15.5 11h6"/></svg>',mentors:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8.5" cy="7.5" r="2.8"/><path d="M3.5 20v-1.5a5 5 0 0 1 10 0V20"/><circle cx="17" cy="10" r="2.2"/><path d="M14.5 20v-.8a3 3 0 0 1 6 0v.8"/></svg>',
 value:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M7 20h10M5 7h14"/><path d="M7 7l-3 6a3 3 0 0 0 6 0zM17 7l-3 6a3 3 0 0 0 6 0z"/></svg>',
 safety:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.3-4.4" stroke-linecap="round"/></svg>',volunteer:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/><path d="M4 20.5l3-3"/></svg>',funding:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h3c6 0 6 12 12 12h3M3 18h3c6 0 6-12 12-12h3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',leaders:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5.5a4 4 0 0 1-8 0zM8 6H5v1.2A3 3 0 0 0 8 10.2M16 6h3v1.2a3 3 0 0 1-3 3M12 13.5V17M8.5 20h7M10 17h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',network:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="7" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M7 7l10 0M6.5 8l4.5 8M17.5 9l-4.5 7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
 wallet:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h16v12H3zM3 7l12-3v3M15 13h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
 ledger:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="14" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 7.5h4v5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
 guide:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17.2v.1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'};
function moreDlg(){const v=route(),ids=idList();
 const sec=[['life','Life areas',SECICON.housing],['skills','Skills',SICON.skills],['events','Events',SICON.events],['auctions','Auctions',ICON.gavel],['sales','Yard sales',ICON.tag],['give','Give',ICON.gift],['funding','Funding',SICON.funding],['volunteer','Volunteer hours',SICON.volunteer],['mentors','Mentorship',SICON.mentors],['value','Value check',SICON.value],['analytics','Market analytics',SICON.analytics],['safety','Trust and safety',SICON.safety],['forum','Forum',SICON.forum],['invite','Invite friends',SICON.invite],['network','Network',SICON.network],['wallet','Wallet',SICON.wallet],['leaders','Leaderboard',SICON.leaders],['people','Community',ICON.users],['ledger','Ledger',SICON.ledger],['guide','Guide',SICON.guide]];
 openDlg(`<h2>More</h2><div class="sheetgrid">${sec.map(([k,l,i])=>`<button type="button" class="sheetbtn" data-act="go" data-go="${k}" ${v===k?'aria-current="page"':''}>${i}<span>${l}</span></button>`).join('')}</div>
 <h3>Acting as</h3><div class="sheetlist">${ids.map(k=>{const mm=N.view.members[k.addr];return`<button type="button" class="sheetrow" data-act="setme" data-a="${esc(k.addr)}" aria-pressed="${isMe(k.addr)}"><b>${esc(mm?mm.name:(k.label||'Unnamed')+' (not joined)')}</b><small>${mm?esc(sfmt(mm.bal))+' h · reputation '+rep(k.addr).score+' · '+esc(rep(k.addr).tier):'Not joined yet'}${N.demo.includes(k)?' · demo':''}</small></button>`}).join('')}<button type="button" class="sheetrow" data-act="sheetnew"><b>+ New identity</b><small>Make another key in this browser</small></button></div>
 <h3>Ledger</h3><div class="pills">${[['live','Live commons'],['sandbox','Sandbox']].map(([k,l])=>`<button type="button" data-act="sheetmode" data-m="${k}" aria-pressed="${N.mode===k}">${l}</button>`).join('')}</div>
 ${N.fb&&N.mode==='live'?`<h3>Account</h3><div class="acts"><button type="button" class="btn ghost sm" data-act="acct">${signedIn()?'Your account':N.fbUser?'Confirm your email':'Sign in'}</button></div>`:''}
 <h3>Look and layout</h3><div class="acts"><button type="button" class="btn ghost sm" data-act="appearance">Brand, colours and layout</button></div>`,async()=>{},null,'Close',true)}
function postDlg(){if(!meM()){joinDlg();return}
 const it=[['newlist','New listing','Offer or ask for goods, a service or know-how'],['newauction','Start an auction','Take bids in hours or swaps'],['newsale','Host a yard sale','A pop-up sale with a start and an end'],['newlist','Give something away','Post a free gift','1'],['give','Donate hours','To a member or a cause'],['newcause','Start a cause','Collect hours for people who need help'],['vlog','Log volunteer hours','Time you gave a cause, in person or online'],['newcompany','Start a company team','Track your people’s volunteer hours'],['newgroup','Start a group trade','Several people trading in a circle'],['newevent','Host an event','A repair café, skill-share or swap meet']];
 openDlg(`<h2>Post</h2><div class="sheetlist">${it.map(([a,l,s,g])=>`<button type="button" class="sheetrow" data-act="${a}" ${g?'data-gift="1"':''}><b>${l}</b><small>${s}</small></button>`).join('')}</div>`,async()=>{},null,'Close',true)}

// ================= life areas: housing, land, transport, shipping, care, food, tools =================
const LP={house:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 car:'<path d="M3 16v-4l2-5h14l2 5v4z"/><path d="M3 12h18"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>',
 truck:'<path d="M2 6h11v10H2zM13 9h4l3 3.5V16h-7"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
 desk:'<path d="M3 11h18M5 11v9M19 11v9M14 11v5h5"/><rect x="7" y="4" width="7" height="5" rx="1"/>',
 plot:'<path d="M3 20l3-8h12l3 8z"/><path d="M9.5 12L8 20M14.5 12l1.5 8M4.5 16h15"/><path d="M12 12V7M12 8.5c0-2 1.5-3.5 4-3.5"/>',
 hammer:'<path d="M13 5l6 6-2.5 2.5-6-6z"/><path d="M11.8 9.2L4 17l3 3 7.8-7.8"/>',
 plant:'<path d="M12 21v-9"/><path d="M12 12c0-4 3-7 7-7 0 4-3 7-7 7z"/><path d="M12 15c0-3.5-2.5-6-6-6 0 3.5 2.5 6 6 6z"/>',
 heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
 wrench:'<path d="M14.5 4a4 4 0 0 0-4.5 5.3L4 15.3A1.9 1.9 0 0 0 6.7 18l6-6A4 4 0 0 0 18 7.5l-2.4 2.4-2.3-.6-.6-2.3z"/>',
 book:'<path d="M12 6c-2-1.3-4.7-2-8-1.6v13c3.3-.4 6 .3 8 1.6 2-1.3 4.7-2 8-1.6v-13c-3.3-.4-6 .3-8 1.6zm0 0v13"/>',
 box:'<path d="M3 8l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v9"/>'};
const ART_LIFE=[[/home swap|\broom\b|\bflat\b|apartment|house|\bstay|cabin/i,LP.house],[/\bride\b|\bcar\b|\bvan\b|truck|\bdrive|\blift\b/i,LP.car],[/parcel|shipping|deliver|courier/i,LP.truck],
 [/workspace|\bdesk\b|office|co-?working/i,LP.desk],[/\bland\b|\bplot\b|acre|\bfield/i,LP.plot],[/childcare|babysit|elder|\bcare\b/i,LP.heart],[/welder|drill|\bsaw\b|\btools?\b|ladder/i,LP.hammer]];
const SECART={housing:LP.house,property:LP.plot,transport:LP.car,shipping:LP.truck,care:LP.heart,tools:LP.hammer,food:LP.plant};
const SECICON=Object.fromEntries(Object.entries({goods:LP.box,services:LP.wrench,learning:LP.book,food:LP.plant,housing:LP.house,property:LP.plot,transport:LP.car,shipping:LP.truck,care:LP.heart,tools:LP.hammer}).map(([k,p])=>[k,`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`]));
const SLAB={kind:'Type',from:'From',to:'To',guests:'Guests',size:'Size in m²',term:'Term',date:'Date',seats:'Seats',by:'Deliver by',kg:'Up to (kg)',days:'Lend for up to (days)'};
function specFields(s){const S=SPEC[s];const lab=k=>s==='housing'&&k==='from'?'Arrive':s==='housing'&&k==='to'?'Leave':SLAB[k];
 return(S?`<div class="specgrid">${Object.entries(S).map(([k,t])=>`<label class="f">${lab(k)}${Array.isArray(t)?`<select name="sp_${k}">${t.map(v=>`<option value="${v}">${esc(KINDS[s][v])}</option>`).join('')}</select>`:`<input name="sp_${k}" ${t==='date'?'type="date"':t==='text'?'maxlength="40"':`type="number" min="0" step="${t==='num'?'0.5':'1'}"`}>`}</label>`).join('')}</div>`:'')+(SAFE[s]?`<p class="note safe">${esc(SAFE[s])}</p>`:'')}
function readSpec(fd,s){const S=SPEC[s];if(!S)return null;const o={};for(const[k,t]of Object.entries(S)){const v=fd.get('sp_'+k);if(v==null||String(v).trim()==='')continue;o[k]=t==='int'?Math.round(Number(v)):t==='num'?Number(v):String(v).trim()}return Object.keys(o).length?o:null}
function secInput(){let last=null;return f=>{const s=f.elements.sector&&f.elements.sector.value;if(!s||s===last)return;last=s;const box=$('#specf');if(box)box.innerHTML=specFields(s);
 const r=f.querySelector(`input[name=pillar][value=${SECTORS[s].p}]`);if(r)r.checked=true;const u=f.elements.unit;if(u)u.value=SECTORS[s].u;
 const rc={housing:'local',property:'local',transport:'local',shipping:'ships',care:'local',food:'local',tools:'local'}[s],rr=rc&&f.querySelector(`input[name=reach][value=${rc}]`);if(rr)rr.checked=true}}
const fdate=s=>{const d=new Date(s+'T12:00:00');return isNaN(d)?s:d.toLocaleDateString(undefined,{month:'short',day:'numeric'})};
function specLine(L){const p=L.spec||{},s=L.sector,a=[p.kind&&KINDS[s]?KINDS[s][p.kind]:''];
 if(p.from&&p.to)a.push(s==='housing'?fdate(p.from)+' – '+fdate(p.to):p.from+' → '+p.to);else if(p.from)a.push('from '+(s==='housing'?fdate(p.from):p.from));
 if(p.date)a.push(fdate(p.date));if(p.by)a.push('by '+fdate(p.by));
 if(p.guests)a.push(p.guests+' guest'+(p.guests>1?'s':''));if(p.seats)a.push(p.seats+' seat'+(p.seats>1?'s':''));if(p.size)a.push(p.size+' m²');if(p.kg)a.push('up to '+p.kg+' kg');if(p.term)a.push(p.term);if(p.days)a.push('lend up to '+p.days+' day'+(p.days>1?'s':''));
 return a.filter(Boolean).join(' · ')}
function viewLife(){const V=N.view,m=meM(),me=N.me&&N.me.addr,live=Object.values(V.listings).filter(L=>L.active&&!L.hidden&&!L.auction&&saleOk(L,V));
 const by={};for(const k in SECTORS)by[k]={o:0,r:0,mo:0,mr:0};
 live.forEach(L=>{const b=by[L.sector];if(!b)return;if(L.kind==='offer')b.o++;else b.r++;if(L.owner===me){if(L.kind==='offer')b.mo++;else b.mr++}});
 const nO=live.filter(L=>L.kind==='offer').length,nR=live.length-nO,nA=Object.values(by).filter(b=>b.o+b.r).length;
 let h=connecting()+`<section class="lifehero card"><div><h2>Your whole life, traded fairly</h2><p>Housing, land, food, rides, shipping, care, tools and skills all run on the same rules: an hour of anyone's time is worth the same, swaps settle directly, and every deal is signed on the ledger and reviewed by the people in it.</p></div>
 <div class="kv"><div><b>${nO}</b>offers</div><div><b>${nR}</b>needs</div><div><b>${nA} of ${Object.keys(SECTORS).length}</b>areas active</div></div></section>
 <div class="lifegrid">${Object.entries(SECTORS).map(([k,s])=>`<article class="card life"><div class="lhd"><span class="licon">${SECICON[k]}</span><div><h3>${s.l}</h3><p class="note">${s.d}</p></div></div><p class="lcount"><b>${by[k].o}</b> offer${by[k].o===1?'':'s'} · <b>${by[k].r}</b> need${by[k].r===1?'':'s'}</p><div class="acts"><button class="btn ghost sm" data-act="lifebrowse" data-s="${k}">Browse</button>${m?`<button class="btn sm" data-act="lifepost" data-s="${k}">Post</button>`:''}</div></article>`).join('')}</div>`;
 if(m)h+=`<section class="card" style="margin-top:24px"><h2>Your life board</h2><p class="note">What you offer and what you need, area by area. Needs you post here show up in other members' barter matches.</p><div class="scroll"><table><thead><tr><th>Area</th><th class="r">You offer</th><th class="r">You need</th><th class="r">Others offer</th><th></th></tr></thead><tbody>${Object.entries(SECTORS).map(([k,s])=>`<tr><td>${s.l}</td><td class="r">${by[k].mo}</td><td class="r">${by[k].mr}</td><td class="r">${by[k].o-by[k].mo}</td><td class="r"><button class="lnk" data-act="lifeneed" data-s="${k}">Add a need</button></td></tr>`).join('')}</tbody></table></div></section>`;
 return h+`<section class="card" style="margin-top:24px"><h2>How big deals work</h2><ul class="tips"><li><b>Swap first.</b> A home swap, a land-use swap or a car for a van settles directly, so only the difference in hours moves. One trade is capped at 40 hours.</li><li><b>Book by the period.</b> Stays, desks, plots, rides and parcels list a rate per night, week, month, seat or kilogram. Each trade covers one booking and settles when both sides confirm.</li><li><b>Ownership stays off the ledger.</b> Deeds, leases, tenancy and vehicle titles follow local law and need their own signed paperwork. The ledger keeps the agreement and the reviews.</li><li><b>Trust grows with the stakes.</b> Check reputation and reviews before a stay, a ride or a parcel, and message first.</li></ul></section>`}

try{matchMedia('(max-width: 720px)').addEventListener('change',()=>{applyLayout();try{render()}catch(e){}})}catch(e){}

// ================= skill exchange matching =================
const ini=n=>String(n||'?').trim().split(/\s+/).map(w=>w[0]||'').join('').slice(0,2).toUpperCase();
const langsOf=m=>String((m&&m.langs)||'').toLowerCase().split(/[,;/]+|\s+and\s+/).map(s=>s.trim()).filter(Boolean);
const sharedLangs=(a,b)=>{const B=new Set(langsOf(b));return langsOf(a).filter(x=>B.has(x))};
const cap1=s=>s?s[0].toUpperCase()+s.slice(1):s;
function skillGraph(V){if(skillGraph.v===V)return skillGraph.g;
 const T={},W={},put=(o,a,label)=>{const t=toks(label);if(t.size)(o[a]=o[a]||[]).push({label:clip(String(label).trim(),48),t})};
 Object.values(V.members).forEach(m=>{(m.skills||[]).forEach(s=>put(T,m.addr,s));(m.learn||[]).forEach(s=>put(W,m.addr,s))});
 Object.values(V.listings).forEach(L=>{if(L.active&&!L.hidden&&!L.auction&&L.pillar==='knowledge')put(L.kind==='offer'?T:W,L.owner,L.title)});
 const idx={};for(const b in W)W[b].forEach(w=>w.t.forEach(t=>(idx[t]=idx[t]||[]).push([b,w.label])));
 const E={};for(const a in T)for(const s of T[a])for(const t of s.t)for(const[b,lab]of idx[t]||[]){if(b===a)continue;const ea=E[a]=E[a]||{};if(!ea[b])ea[b]={what:s.label,want:lab}}
 skillGraph.v=V;skillGraph.g={T,W,E};return skillGraph.g}
function skillMatches(addr){const V=N.view,g=skillGraph(V),me=V.members[addr],z={pairs:[],circles:[],learn:[],teach:[]};if(!me)return z;
 const out=g.E[addr]||{},inn={};for(const a in g.E)if(g.E[a][addr])inn[a]=g.E[a][addr];
 const sc=b=>{const m=V.members[b];return m?1+sharedLangs(me,m).length*.6+(m.country&&m.country===me.country?.5:0)+rep(b).score/100:0};
 const by=(x,y)=>y.s-x.s;
 z.pairs=Object.keys(out).filter(b=>inn[b]).map(b=>({b,give:out[b],get:inn[b],s:sc(b)})).sort(by).slice(0,12);
 for(const b in out)for(const c in inn)if(b!==c&&g.E[b]&&g.E[b][c])z.circles.push({b,c,ab:out[b],bc:g.E[b][c],ca:inn[c],s:sc(b)+sc(c)});
 z.circles=z.circles.sort(by).slice(0,6);
 z.learn=Object.keys(inn).filter(c=>!out[c]).map(c=>({a:c,e:inn[c],s:sc(c)})).sort(by).slice(0,12);
 z.teach=Object.keys(out).filter(b=>!inn[b]).map(b=>({a:b,e:out[b],s:sc(b)})).sort(by).slice(0,12);
 return z}
function whoLine(b){const V=N.view,m=V.members[b],me=meM();if(!m)return'';const sl=me?sharedLangs(me,m):[];
 return`<div class="who">${ring(rep(b).score,40)}<div><b><button type="button" class="lnk" data-act="person" data-a="${esc(b)}">${esc(m.name)}</button></b><small>${esc([regionName(m.country),sl.length?'both speak '+sl.map(cap1).join(', '):'' ].filter(Boolean).join(' · '))}</small></div></div>`}
function skillChart(V){const sk={};const norm=s=>String(s).toLowerCase().trim();
 Object.values(V.members).forEach(m=>{new Set((m.skills||[]).map(norm)).forEach(s=>{if(s)(sk[s]=sk[s]||{t:0,w:0}).t++});new Set((m.learn||[]).map(norm)).forEach(s=>{if(s)(sk[s]=sk[s]||{t:0,w:0}).w++})});
 const top=Object.entries(sk).sort((x,y)=>(y[1].t+y[1].w)-(x[1].t+x[1].w)||x[0].localeCompare(y[0])).slice(0,10);if(!top.length)return'';
 const mx=Math.max(1,...top.map(([,v])=>Math.max(v.t,v.w)));
 return`<section class="card"><h2>Skills in this commons</h2><p class="note">How many members can teach each skill and how many want to learn it, from member profiles. The 10 most listed skills.</p>
 <div class="glg"><span><i class="sw pk"></i>Can teach</span><span><i class="sw ps"></i>Want to learn</span></div>
 <div class="sd" role="table" aria-label="Skills: members who can teach and who want to learn">${top.map(([k,v])=>`<div class="sdrow" role="row"><span role="rowheader">${esc(cap1(k))}</span><div role="cell"><i class="t" style="width:${(v.t/mx*100).toFixed(1)}%"></i><b>${v.t}</b></div><div role="cell"><i class="w" style="width:${(v.w/mx*100).toFixed(1)}%"></i><b>${v.w}</b></div></div>`).join('')}</div></section>`}
function viewSkills(){const V=N.view,m=meM(),a=N.me&&N.me.addr;let h=connecting();
 if(!m)return h+`<section class="card join"><div><h2>Swap what you know</h2><p>List the skills you can teach and the ones you want to learn. Barterbloc finds people who want each other's skills, and circles of three where nobody owes anyone.</p></div><div><button class="btn" data-act="join">Join to get matches</button></div></section>`+skillChart(V);
 const z=skillMatches(a),learn=m.learn||[];
 h+=`<section class="card skillhd"><div><h2>Your skills</h2><p class="chips">${m.skills.length?m.skills.map(s=>`<span class="badge">${esc(s)}</span>`).join(' '):'<span class="note">None yet</span>'}</p>
 <h3>You want to learn</h3><p class="chips">${learn.length?learn.map(s=>`<span class="badge hl">${esc(s)}</span>`).join(' '):'<span class="note">Nothing yet. Add a few things to get matches.</span>'}</p></div>
 <div class="acts"><button class="btn ghost sm" data-act="profile">Edit skills</button><button class="btn sm" data-act="newgroup">Start a group trade</button></div></section>`;
 h+=`<h2 style="margin-top:24px">Two-way skill swaps</h2>`+(z.pairs.length?`<div class="mrow">${z.pairs.map(p=>`<article class="card swap">${whoLine(p.b)}
  <p class="sline"><span class="sw pk"></span><span>You teach <b>${esc(p.give.what)}</b></span><small>they want “${esc(p.give.want)}”</small></p>
  <p class="sline"><span class="sw ps"></span><span>They teach <b>${esc(p.get.what)}</b></span><small>you want “${esc(p.get.want)}”</small></p>
  <div class="acts"><button class="btn sm" data-act="skillswap" data-b="${esc(p.b)}">Propose a swap</button><button class="btn ghost sm" data-act="msg" data-a="${esc(p.b)}">Message</button></div></article>`).join('')}</div>`:`<div class="empty">No two-way swaps yet. ${learn.length?'Check back as more members join.':'Add what you want to learn to your profile.'}</div>`);
 if(z.circles.length)h+=`<h2 style="margin-top:24px">Swap circles</h2><p class="note">Three people, each teaching the next. Everyone gives an hour and gets an hour, so no hours change hands.</p><div class="mrow">${z.circles.map(c=>{const G={members:[a,c.b,c.c],joined:{},legs:[{giver:a,receiver:c.b,hours:1,pillar:'knowledge',state:'open'},{giver:c.b,receiver:c.c,hours:1,pillar:'knowledge',state:'open'},{giver:c.c,receiver:a,hours:1,pillar:'knowledge',state:'open'}]};
  return`<article class="card swap circle"><div class="gfig sm">${groupFig(G,210,true)}</div>
  <ol class="clist"><li>You teach ${esc(nameOf(c.b))} <b>${esc(c.ab.what)}</b></li><li>${esc(nameOf(c.b))} teaches ${esc(nameOf(c.c))} <b>${esc(c.bc.what)}</b></li><li>${esc(nameOf(c.c))} teaches you <b>${esc(c.ca.what)}</b></li></ol>
  <div class="acts"><button class="btn sm" data-act="skillcircle" data-b="${esc(c.b)}" data-c="${esc(c.c)}">Propose this circle</button></div></article>`}).join('')}</div>`;
 const one=(l,t,e,mine)=>`<section class="card"><h2>${t}</h2>${l.length?`<ul class="plain">${l.map(x=>`<li class="orow">${whoLine(x.a)}<span class="note">${mine?`wants “${esc(x.e.want)}”`:`teaches <b>${esc(x.e.what)}</b>`}</span><button class="btn ghost sm" data-act="msg" data-a="${esc(x.a)}">Message</button></li>`).join('')}</ul>`:`<p class="note">${e}</p>`}</section>`;
 h+=`<div class="cols" style="margin-top:24px">${one(z.learn,'Can teach you','Nobody yet for what you want to learn.')}${one(z.teach,'Want to learn from you','Nobody has asked for your skills yet.',true)}</div>`;
 const sw=Object.values(V.groups).filter(G=>G.skill&&G.members.includes(a)).sort((x,y)=>y.updated-x.updated);
 if(sw.length)h+=`<h2 style="margin-top:24px">Your skill swaps</h2><div class="cols">${sw.slice(0,4).map(groupCard).join('')}</div>`;
 return h+`<div style="margin-top:24px">${skillChart(V)}</div>`}

// ================= group trades =================
function groupFig(G,W,plain){W=W||260;const n=G.members.length,cx=W/2,cy=W/2,R=W*(n===2?.27:.31),NR=W<240?15:17,me=N.me&&N.me.addr,P={};
 G.members.forEach((x,i)=>{const t=-Math.PI/2+i*2*Math.PI/n;P[x]={x:cx+R*Math.cos(t),y:cy+R*Math.sin(t),c:Math.cos(t),s:Math.sin(t)}});
 const u=(p,q)=>{const dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1;return{x:dx/l,y:dy/l}};
 const lines=G.legs.map(l=>{const a=P[l.giver],b=P[l.receiver];if(!a||!b)return'';const d=u(a,b),off=n===2?W*.09:W*.05;
  const c={x:(a.x+b.x)/2-d.y*off,y:(a.y+b.y)/2+d.x*off},ua=u(a,c),ub=u(b,c),s={x:a.x+ua.x*NR,y:a.y+ua.y*NR},tip={x:b.x+ub.x*(NR+2),y:b.y+ub.y*(NR+2)},v=u(c,tip),base={x:tip.x-v.x*8,y:tip.y-v.y*8};
  const m={x:.25*s.x+.5*c.x+.25*base.x,y:.25*s.y+.5*c.y+.25*base.y},cls=`p-${l.pillar} s-${l.state||'open'}`;
  return`<path class="gl ${cls}" d="M${s.x.toFixed(1)} ${s.y.toFixed(1)}Q${c.x.toFixed(1)} ${c.y.toFixed(1)} ${base.x.toFixed(1)} ${base.y.toFixed(1)}"/><path class="ga ${cls}" d="M${tip.x.toFixed(1)} ${tip.y.toFixed(1)}L${(base.x-v.y*4.5).toFixed(1)} ${(base.y+v.x*4.5).toFixed(1)}L${(base.x+v.y*4.5).toFixed(1)} ${(base.y-v.x*4.5).toFixed(1)}z"/>${plain?'':`<text class="gh" x="${m.x.toFixed(1)}" y="${m.y.toFixed(1)}" dy=".35em" text-anchor="middle">${esc(fmt(l.hours))} h</text>`}`}).join('');
 const nodes=G.members.map(x=>{const p=P[x],nm=nameOf(x),j=plain||G.joined[x],lx=p.x+p.c*(NR+6),ly=p.y+p.s*(NR+6),anc=p.c>.35?'start':p.c<-.35?'end':'middle',dy=p.s>.35?'.9em':p.s<-.35?'-.35em':'.35em';
  return`<g class="gn${x===me?' me':''}${j?'':' wait'}"><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${NR}"/><text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" dy=".35em" text-anchor="middle">${esc(ini(nm))}</text><text class="gname" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" dy="${dy}" text-anchor="${anc}">${esc(clip(x===me?'You':nm.split(' ')[0],14))}</text></g>`}).join('');
 const lab=G.legs.map(l=>nameOf(l.giver)+' gives '+nameOf(l.receiver)+' '+fmt(l.hours)+' h').join('; ');
 return`<svg viewBox="-34 -6 ${W+68} ${W+12}" role="img" aria-label="${esc(lab)}">${lines}${nodes}</svg>`}
const LEGST={open:'Waiting',done:'Done',issue:'Problem reported',void:'Withdrawn'},GST={forming:'Forming',active:'In progress',completed:'Completed',void:'Void',cancelled:'Called off'};
function groupNeeds(){const me=N.me&&N.me.addr;if(!me||!meM())return[];const now=Date.now();
 return Object.values(N.view.groups).filter(G=>G.members.includes(me)&&((G.status==='forming'&&!G.joined[me])||(G.status==='active'&&(G.legs.some(l=>l.receiver===me&&l.state==='open')||(now-G.active>=N.net.silence&&G.legs.some(l=>l.state==='open'||l.state==='issue'))))))}
function groupCard(G){const me=N.me&&N.me.addr,now=Date.now(),act=G.status==='active',jn=G.members.filter(x=>G.joined[x]).length,need=groupNeeds().includes(G);
 const legs=G.legs.map((l,i)=>{let b='';
  if(act&&l.receiver===me&&l.state==='open')b=`<button class="btn sm" data-act="gdone" data-id="${G.id}" data-leg="${i}">It happened</button><button class="lnk" data-act="gissue" data-id="${G.id}" data-leg="${i}">Report a problem</button>`;
  else if(act&&l.receiver===me&&l.state==='issue')b=`<button class="btn sm" data-act="gdone" data-id="${G.id}" data-leg="${i}">It happened after all</button>`;
  if(act&&l.giver===me&&(l.state==='open'||l.state==='issue'))b+=`<button class="lnk" data-act="gvoid" data-id="${G.id}" data-leg="${i}">Withdraw my part</button>`;
  return`<li class="leg-${l.state}"><span class="${PCLS[l.pillar]}">${ICON[l.pillar]}</span><div><b>${esc(nameOf(l.giver))}</b> → <b>${esc(nameOf(l.receiver))}</b>: ${esc(l.what)} · ${esc(fmt(l.hours))} h <span class="badge st-${l.state}">${G.status==='completed'&&l.state!=='void'?(l.paid!==l.hours?esc(fmt(l.paid))+' h paid':l.state==='open'?'Counted as done':LEGST[l.state]):LEGST[l.state]}</span>${l.note?`<small>“${esc(l.note)}”</small>`:''}${b?`<div class="acts">${b}</div>`:''}</div></li>`}).join('');
 const nets=G.members.map(x=>{const n=gnet(G,x);return`<span class="badge${x===me?' hl':''}">${esc(x===me?'You':nameOf(x))} ${n>0?'+':''}${esc(fmt(n))} h</span>`}).join(' ');
 let acts='';
 if(G.status==='forming')acts=G.joined[me]?`<span class="note">Waiting for ${G.members.length-jn} more to join.</span><button class="lnk" data-act="gleave" data-id="${G.id}">Call it off</button>`:G.members.includes(me)?`<button class="btn sm" data-act="gjoin" data-id="${G.id}">Join</button><button class="btn ghost sm" data-act="gleave" data-id="${G.id}">Decline</button>`:'';
 else if(act){const left=N.net.silence-(now-G.active);acts=left<=0&&G.legs.some(l=>l.state==='open'||l.state==='issue')&&G.members.includes(me)?`<button class="btn sm sea" data-act="gclose" data-id="${G.id}">Close and settle</button>`:`<span class="note">Receivers confirm their parts. ${left>0?'In '+esc(dur(left))+' anyone in it can close it.':''}</span>`}
 const E=G.event&&N.view.events[G.event];
 return`<article class="card gcard${need?' needs':''}"><div class="ghd"><div><h3>${esc(G.title)}</h3><p class="note">${G.skill?'Skill swap':'Group trade'} · ${G.members.length} members · started by ${esc(nameOf(G.org))} · ${esc(when(G.created))}${E?' · for “'+esc(E.title)+'”':''}</p></div><span class="badge gs-${G.status}">${GST[G.status]}</span></div>
 ${G.desc?`<p>${esc(G.desc)}</p>`:''}<div class="gbody"><div class="gfig">${groupFig(G)}</div><ul class="legs">${legs}</ul></div>
 <p class="gnet">${nets}</p>${G.status==='forming'?`<p class="note">Joined: ${G.members.map(x=>esc(nameOf(x))+(G.joined[x]?' ✓':' …')).join(', ')}</p>`:''}<div class="acts">${acts}</div></article>`}
function groupsSection(){const me=N.me&&N.me.addr,G=Object.values(N.view.groups).filter(g=>g.members.includes(me)),nd=new Set(groupNeeds());
 const open=G.filter(g=>g.status==='forming'||g.status==='active').sort((x,y)=>nd.has(y)-nd.has(x)||y.updated-x.updated),old=G.filter(g=>!['forming','active'].includes(g.status)).sort((x,y)=>y.updated-x.updated).slice(0,4);
 return`<section class="gsec"><div class="bar"><h2 style="margin:0">Group trades</h2><button class="btn sm" data-act="newgroup">Start a group trade</button></div>
 ${open.length?`<div class="cols">${open.map(groupCard).join('')}</div>`:'<div class="empty">No open group trades. Start one for three or more people trading in a circle, or find a skill swap under Skills.</div>'}
 ${old.length?`<details class="past"><summary>Past group trades (${old.length})</summary><div class="cols">${old.map(groupCard).join('')}</div></details>`:''}</section>`}
function legRow(l,ms){const me=N.me.addr,o=sel=>ms.map(m=>`<option value="${esc(m.addr)}" ${m.addr===sel?'selected':''}>${esc(m.name)}${m.addr===me?' (you)':''}</option>`).join('');
 return`<div class="gleg"><label class="lg"><span class="sr">Gives</span><select name="lg">${o(l.giver)}</select></label><span class="arr" aria-hidden="true">→</span><label class="lr"><span class="sr">Receives</span><select name="lr">${o(l.receiver)}</select></label>
 <label class="lw"><span class="sr">What is given</span><input name="lw" maxlength="60" placeholder="What, e.g. a Spanish lesson" value="${esc(l.what||'')}"></label>
 <label class="lp"><span class="sr">Kind</span><select name="lp">${Object.entries(PILLARS).map(([k,v])=>`<option value="${k}" ${l.pillar===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class="lh"><span class="sr">Hours</span><input name="lh" type="number" min="0.25" max="40" step="0.25" value="${l.hours||1}"></label><button type="button" class="lnk" data-act="gdel">Remove</button></div>`}
const readLegs=f=>[...f.querySelectorAll('.gleg')].map(r=>({giver:r.querySelector('[name=lg]').value,receiver:r.querySelector('[name=lr]').value,what:r.querySelector('[name=lw]').value.trim(),pillar:r.querySelector('[name=lp]').value,hours:Number(r.querySelector('[name=lh]').value)}));
function gsum(f){const box=f&&f.querySelector('#gsum');if(!box)return;const legs=readLegs(f).filter(l=>l.giver&&l.receiver&&l.giver!==l.receiver),V=N.view;
 const ms=[...new Set(legs.flatMap(l=>[l.giver,l.receiver]))],G={members:ms,legs:legs.map(l=>({...l,hours:l.hours>0?l.hours:0,state:'open'})),joined:{}};
 if(!ms.length){box.innerHTML='';return}
 const warn=ms.map(x=>{const m=V.members[x],n=gnet(G,x);return m&&m.bal+n< -limitOf(m)-1e-9?`${m.name} would pass their −${limitOf(m)} h credit limit.`:''}).filter(Boolean);
 box.innerHTML=`<div class="gbody"><div class="gfig sm">${groupFig(G,220,true)}</div><div><p class="note">What each member ends up with</p><p class="gnet">${ms.map(x=>{const n=gnet(G,x);return`<span class="badge">${esc(isMe(x)?'You':nameOf(x))} ${n>0?'+':''}${esc(fmt(n))} h</span>`}).join(' ')}</p>${ms.length>GMAX?`<p class="bad">Up to ${GMAX} members.</p>`:''}${warn.map(w=>`<p class="bad">${esc(w)}</p>`).join('')}</div></div>`}
function groupDlg(pre){pre=pre||{};if(!meM()){joinDlg();return}const V=N.view,me=N.me.addr,ms=Object.values(V.members).sort((x,y)=>x.name.localeCompare(y.name)),oth=ms.filter(m=>m.addr!==me);
 const legs=pre.legs||[{giver:me,receiver:(oth[0]||{}).addr,pillar:'service',hours:1},{giver:(oth[0]||{}).addr,receiver:(oth[1]||oth[0]||{}).addr,pillar:'service',hours:1},{giver:(oth[1]||oth[0]||{}).addr,receiver:me,pillar:'service',hours:1}];
 groupDlg.ms=ms;
 openDlg(`<h2>${pre.skill?'Propose a skill swap':'Start a group trade'}</h2><p class="note">Everyone in it joins with their own key. Each receiver confirms their part, and hours move only when the whole group is done, so a circle of equal parts moves no hours at all.</p>
 <label class="f">Title<input name="title" maxlength="70" value="${esc(pre.title||'')}" placeholder="e.g. Saturday garden circle"></label>
 <label class="f">Details<textarea name="desc" maxlength="400" placeholder="Optional: dates, place, anything to agree">${esc(pre.desc||'')}</textarea></label>
 <div class="f"><span>Parts <small>who gives what to whom</small></span><div id="legs">${legs.map(l=>legRow(l,ms)).join('')}</div><div><button type="button" class="btn ghost sm" data-act="gadd">+ Add a part</button></div></div>
 <div id="gsum"></div>`,async fd=>{const f=dlg.querySelector('form'),L=readLegs(f);
  if(fv(fd,'title').length<3)throw new Error('Give it a title of at least 3 characters');if(L.some(l=>!l.what))throw new Error('Say what each part is');
  const tx=await act('GROUP',{title:fv(fd,'title'),desc:fv(fd,'desc'),legs:L,skill:!!pre.skill,...(pre.event?{event:pre.event}:{})});if(!tx)return false;
  toast('Group trade proposed. Each member joins from My trades.');if(location.hash!=='#trades')location.hash='#trades'},f=>gsum(f),'Propose')}
function skillPre(parts){const me=N.me.addr;return{skill:true,title:'Skill swap: '+parts.map(p=>p[2]).join(' · ').slice(0,58),legs:parts.map(([g,r,w])=>({giver:g,receiver:r,what:clip(w,60),pillar:'knowledge',hours:1}))}}
function confirmDlg(title,body,label,fn){openDlg(`<h2>${title}</h2><p>${body}</p>`,async()=>{const r=await fn();if(r===false)return false},null,label)}

// ================= community events =================
const EVICON='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
SICON.events=EVICON;SICON.skills='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/><circle cx="4" cy="16" r="1.5"/><circle cx="20" cy="8" r="1.5"/></svg>';
const evState=(E,now)=>E.status!=='on'?'cancelled':now<E.start?'soon':now<=E.end?'live':'ended';
function evCost(E){if(!E.hours)return'Free';const C=E.cause&&N.view.causes[E.cause];return`${fmt(E.hours)} h a place, to ${C?'the cause “'+C.title+'”':nameOf(E.host)}`}
function eventCard(E){const me=N.me&&N.me.addr,m=meM(),now=Date.now(),st=evState(E,now),d=new Date(E.start),going=E.going.length,ci=Object.keys(E.checkins).length;
 const pct=E.cap?Math.min(100,going/E.cap*100):0,full=E.cap&&going>=E.cap,wpos=E.wait.indexOf(me);
 let acts='';
 if(m&&E.host===me){acts=st==='soon'?`<span class="note">You are hosting.</span><button class="lnk" data-act="ecancel" data-id="${E.id}">Cancel event</button>`:'<span class="note">You are hosting.</span>'}
 else if(m&&st!=='cancelled'&&st!=='ended'||m&&st==='ended'&&E.going.includes(me)&&!E.checkins[me]&&now<=E.end+864e5){
  if(!E.rsvp[me])acts=st==='ended'?'':`<button class="btn sm" data-act="rsvp" data-id="${E.id}">${full?'Join the waitlist':'Save my place'}</button>`;
  else if(wpos>=0)acts=`<span class="note">You are number ${wpos+1} on the waitlist.</span>${st==='soon'?`<button class="lnk" data-act="unrsvp" data-id="${E.id}">Leave the waitlist</button>`:''}`;
  else if(E.checkins[me])acts='<span class="ok">Checked in ✓</span>';
  else if(now>=E.start-3600e3)acts=`<button class="btn sm sea" data-act="checkin" data-id="${E.id}">Check in</button>`;
  else acts=`<span class="ok">You have a place ✓</span><button class="lnk" data-act="unrsvp" data-id="${E.id}">I can't go</button>`}
 if(m&&E.host!==me)acts+=`<button class="btn ghost sm" data-act="msg" data-a="${esc(E.host)}">Message host</button>`;
 if(!m&&st!=='ended'&&st!=='cancelled')acts=`<button class="btn sm" data-act="join">Join to save a place</button>`;
 return`<article class="card ev ev-${st}"><div class="evd" aria-hidden="true"><small>${esc(d.toLocaleDateString(undefined,{month:'short'}))}</small><b>${d.getDate()}</b><small>${esc(d.toLocaleDateString(undefined,{weekday:'short'}))}</small></div>
 <div class="evb"><p class="note evk">${esc(EVKINDS[E.kind])}${E.sector&&SECTORS[E.sector]?' · '+esc(SECTORS[E.sector].l):''}${st==='live'?' · <b class="live">Happening now</b>':st==='cancelled'?' · <b class="bad">Cancelled</b>':st==='ended'?' · Ended':''}</p>
 <h3>${esc(E.title)}</h3><p class="note">${esc(when(E.start))} – ${esc(new Date(E.end).toDateString()===d.toDateString()?new Date(E.end).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}):when(E.end))} · ${E.reach==='remote'?'Online':esc([E.where,regionName(E.country)].filter((v,i,a)=>v&&a.indexOf(v)===i).join(', '))}</p>
 ${E.desc?`<p>${esc(clip(E.desc,180))}</p>`:''}
 <p class="note">Hosted by <button class="lnk" data-act="person" data-a="${esc(E.host)}">${esc(nameOf(E.host))}</button> · ${esc(evCost(E))}</p>
 <div class="capbar" role="img" aria-label="${going} going${E.cap?' of '+E.cap+' places':''}${E.wait.length?', '+E.wait.length+' on the waitlist':''}"><i><s style="width:${E.cap?pct.toFixed(1):Math.min(100,going*10)}%"></s></i><span>${going} going${E.cap?' · '+(full?'full':(E.cap-going)+' place'+(E.cap-going===1?'':'s')+' left'):''}${E.wait.length?' · '+E.wait.length+' waiting':''}${ci?' · '+ci+' checked in':''}</span></div>
 <div class="acts">${acts}</div></div></article>`}
function calStrip(list){const days=[],t0=new Date();t0.setHours(0,0,0,0);
 for(let i=0;i<14;i++){const a=t0.getTime()+i*864e5,b=a+864e5,n=list.filter(E=>E.start<b&&E.end>=a).length,d=new Date(a);days.push(`<div class="${i?'':'today'}${n?' has':''}"><small>${esc(d.toLocaleDateString(undefined,{weekday:'narrow'}))}</small><b>${d.getDate()}</b><span>${n?'●'.repeat(Math.min(3,n)):''}</span></div>`)}
 const tot=list.filter(E=>E.start<t0.getTime()+14*864e5&&E.end>=t0.getTime()).length;
 return`<div class="scroll"><div class="cal" role="img" aria-label="${tot} event${tot===1?'':'s'} in the next 14 days">${days.join('')}</div></div>`}
function viewEvents(){const V=N.view,m=meM(),me=N.me&&N.me.addr,now=Date.now(),f=UI.evf||'upcoming';let h=connecting();
 const on=Object.values(V.events).filter(E=>E.status==='on'||E.host===me),up=on.filter(E=>E.status==='on'&&E.end>=now);
 let list=f==='past'?on.filter(E=>E.end<now).sort((a,b)=>b.start-a.start):on.filter(E=>E.end>=now).sort((a,b)=>a.start-b.start);
 if(f==='online')list=list.filter(E=>E.reach==='remote');if(f==='near')list=list.filter(E=>m&&E.reach==='local'&&E.country===m.country);if(f==='mine')list=list.filter(E=>E.host===me||E.rsvp[me]);
 const wk=up.filter(E=>E.start<now+7*864e5).length,places=up.reduce((s,E)=>s+E.going.length,0);
 h+=`<section class="card evhero"><div><h2>Meet, learn and swap</h2><p>Repair cafés, skill-shares, swap meets and classes, in person or online. Save a place, then check in on the day. Paid places settle in hours when you check in.</p>${m?'<div class="acts"><button class="btn" data-act="newevent">Host an event</button></div>':''}</div>
 <div class="kv"><div><b>${up.length}</b>upcoming</div><div><b>${wk}</b>in the next 7 days</div><div><b>${places}</b>places taken</div></div></section>${calStrip(up)}`;
 const pb=(v,l)=>`<button data-act="filter" data-k="evf" data-v="${v}" aria-pressed="${f===v}">${l}</button>`;
 h+=`<div class="bar" style="margin-top:14px"><div class="pills">${pb('upcoming','Upcoming')}${m?pb('mine','Mine'):''}${pb('online','Online')}${m&&m.country?pb('near','In my country'):''}${pb('past','Past')}</div></div>`;
 return h+(list.length?`<div class="evgrid">${list.map(eventCard).join('')}</div>`:`<div class="empty">${f==='past'?'No past events yet.':'No events here yet.'+(m?' Host the first one.':'')}</div>`)}
const localISO=t=>{const d=new Date(t);return new Date(t-d.getTimezoneOffset()*6e4).toISOString().slice(0,16)};
function eventDlg(){const m=meM();if(!m){joinDlg();return}const V=N.view,causes=Object.values(V.causes).filter(c=>c.active);
 const def=N.mode==='sandbox'?Date.now()+10*6e4:(()=>{const d=new Date(Date.now()+864e5);d.setHours(18,0,0,0);return d.getTime()})();
 const durs=[[3600e3,'1 hour'],[2*3600e3,'2 hours'],[3*3600e3,'3 hours'],[4*3600e3,'4 hours'],[6*3600e3,'6 hours'],[864e5,'1 day'],[2*864e5,'2 days'],[3*864e5,'3 days']];
 openDlg(`<h2>Host an event</h2>
 <div class="row2"><label class="f">Kind<select name="kind">${Object.entries(EVKINDS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><label class="f">Life area<select name="sector"><option value="">Any</option>${Object.entries(SECTORS).map(([k,x])=>`<option value="${k}">${x.l}</option>`).join('')}</select></label></div>
 <label class="f">Title<input name="title" maxlength="70" placeholder="e.g. Saturday repair café"></label>
 <div class="chk" role="radiogroup" aria-label="Where">${radio('reach','local','In person',1)}${radio('reach','remote','Online')}</div>
 <label class="f">Place<input name="where" maxlength="60" value="${esc(m.where||'')}" placeholder="Address or video call"></label>
 <div class="row2"><label class="f">Starts<input name="start" type="datetime-local" value="${localISO(def)}"></label><label class="f">Lasts<select name="dur">${durs.map(([v,l],i)=>`<option value="${v}" ${i===1?'selected':''}>${l}</option>`).join('')}</select></label></div>
 <div class="row2"><label class="f">Places<input name="cap" type="number" min="0" max="500" step="1" value="20"><small>0 = no limit</small></label><label class="f">Cost of a place in hours<input name="hours" type="number" min="0" max="8" step="0.25" value="0"><small>0 = free. Paid at check-in.</small></label></div>
 ${causes.length?`<label class="f">Send the hours to a cause<select name="cause"><option value="">No, to me as host</option>${causes.map(c=>`<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}</select></label>`:''}
 <label class="f">Details<textarea name="desc" maxlength="500" placeholder="What to bring, who it suits, how to find you"></textarea></label>`,
 async fd=>{const st=new Date(String(fd.get('start'))).getTime();if(!isFinite(st))throw new Error('Pick a start date and time');
  const d={kind:fv(fd,'kind'),title:fv(fd,'title'),reach:fv(fd,'reach'),where:fv(fd,'where'),start:st,end:st+Number(fd.get('dur')),cap:Math.round(Number(fd.get('cap'))||0),hours:Number(fd.get('hours'))||0,desc:fv(fd,'desc')};
  if(fv(fd,'sector'))d.sector=fv(fd,'sector');if(fv(fd,'cause'))d.cause=fv(fd,'cause');
  const tx=await act('EVENT',d);if(!tx)return false;toast('Event posted');UI.evf='upcoming';if(location.hash!=='#events')location.hash='#events'},null,'Post event')}

// ================= leaderboard and achievement badges =================
// Everything here is worked out from the ledger in every browser, so nobody can buy or edit a rank or a badge.
const FAIR_T=3,FAIR_H=10,BOARD_MIN=2,FOUNDERS=50,TIERN=['Bronze','Silver','Gold'];
const MONTHN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const BOARDS={
 trades:{l:'Most trades',d:`Completed trades and group trades. Only ${FAIR_T} trades with the same partner count in each period.`},
 given:{l:'Hours given',d:`Hours of help, goods and teaching given in completed trades. Only ${FAIR_H} h with the same partner count in each period.`},
 taught:{l:'Top teachers',d:`Hours of knowledge shared in trades, classes and skill swaps. Only ${FAIR_H} h with the same partner count in each period.`},
 giving:{l:'Most generous',d:`Hours donated to causes or given to members. Only ${FAIR_H} h to the same cause or member count in each period.`},
 volunteer:{l:'Volunteer hours',d:`Volunteer hours a cause’s steward confirmed, counted when they were confirmed. Only ${FAIR_H} h for the same cause count in each period. Members appear once two different stewards have confirmed their hours, or once they have traded with ${BOARD_MIN} people.`},
 community:{l:'Community',d:'2 points for each jury vote, 3 for each event you hosted that people came to, 1 for each event you checked in at and 1 for each review you wrote.'},
 rep:{l:'Reputation',d:'Reputation score out of 100, from ratings, completed trades, vouches, reliability and community work. Always all-time.'}};
const SEASON_BOARDS=['trades','given','taught','giving','volunteer','community'];
const PERIODS=[['week','Last 7 days'],['month','This month'],['all','All time']];
const BI=p=>`<path d="${p}"/>`;
const BADGES=[
 {k:'trader',name:'Trader',m:'trades',t:[1,10,50],what:'completed trades',i:BI('M4 9h13l-3.5-3.5M20 15H7l3.5 3.5')},
 {k:'giver',name:'Time giver',m:'given',t:[5,25,100],what:'hours given in trades',i:'<circle cx="12" cy="12" r="8"/>'+BI('M12 7.5V12l3 2')},
 {k:'teacher',name:'Teacher',m:'taught',t:[3,15,50],what:'hours of knowledge shared',i:BI('M3.5 6.5c3-1 6-.8 8.5 1 2.5-1.8 5.5-2 8.5-1v11.5c-3-1-6-.8-8.5 1-2.5-1.8-5.5-2-8.5-1zM12 7.5V19')},
 {k:'connector',name:'Connector',m:'partners',t:[3,10,25],what:'different trading partners',i:'<circle cx="6" cy="7" r="2.3"/><circle cx="18" cy="7" r="2.3"/><circle cx="12" cy="18" r="2.3"/>'+BI('M8.3 7h7.4M7.2 9l3.6 7M16.8 9l-3.6 7')},
 {k:'globe',name:'Globetrotter',m:'countries',t:[2,4,8],what:'countries among your trading partners',i:'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="3.5" ry="8"/>'+BI('M4 12h16')},
 {k:'architect',name:'Life architect',m:'areas',t:[3,6,10],what:'life areas traded in',i:BI('M4 11.5 12 5l8 6.5V20H4zM10 20v-5h4v5')},
 {k:'swapper',name:'Swapper',m:'swaps',t:[1,5,20],what:'two-way swaps and skill swaps',i:BI('M6.5 9A6.5 6.5 0 0 1 18 8M17.5 15A6.5 6.5 0 0 1 6 16M18 4v4.5h-4.5M6 20v-4.5h4.5')},
 {k:'circle',name:'Circle maker',m:'groups',t:[1,5,15],what:'completed group trades',i:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="5" r="2" class="mfill"/><circle cx="6" cy="15.5" r="2" class="mfill"/><circle cx="18" cy="15.5" r="2" class="mfill"/>'},
 {k:'star',name:'Five stars',m:'five',t:[3,10,30],what:'five-star reviews',i:BI('M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z')},
 {k:'steady',name:'Dependable',m:'streak',t:[5,20,50],what:'completed trades in a row with none broken',i:BI('M12 3.5l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9v-5zM9 12l2.2 2.2L15.5 10')},
 {k:'generous',name:'Generous',m:'giving',t:[2,10,40],what:'hours donated or given',i:BI('M12 19.5s-7-4.3-7-9.7A3.9 3.9 0 0 1 12 7.4a3.9 3.9 0 0 1 7 2.4c0 5.4-7 9.7-7 9.7z')},
 {k:'volunteer',name:'Volunteer',m:'vhours',t:[5,25,100],what:'confirmed volunteer hours',i:BI('M4 14.5h3.5l4 2.5h4.2a1.6 1.6 0 0 1 0 3.2H10M7.5 14.5v6.5H4M12 11.5s-3.6-2.2-3.6-5A2 2 0 0 1 12 5.6a2 2 0 0 1 3.6.9c0 2.8-3.6 5-3.6 5z')},
 {k:'neighbour',name:'Good neighbour',m:'vcauses',t:[2,4,8],what:'different causes volunteered for',i:BI('M4 11.5 12 5l8 6.5V20H4z')+BI('M12 17.5s-2.6-1.6-2.6-3.4a1.4 1.4 0 0 1 2.6-.7 1.4 1.4 0 0 1 2.6.7c0 1.8-2.6 3.4-2.6 3.4z')},
 {k:'teamplayer',name:'Team player',m:'vteam',t:[5,25,100],what:'confirmed volunteer hours logged for a company team',i:'<circle cx="8" cy="8.5" r="2.4"/><circle cx="16" cy="8.5" r="2.4"/>'+BI('M3.5 18c0-2.8 2-4.6 4.5-4.6s4.5 1.8 4.5 4.6M11.5 18c0-2.8 2-4.6 4.5-4.6s4.5 1.8 4.5 4.6')},
 {k:'verifier',name:'Verifier',m:'vchecks',t:[3,15,50],what:'volunteer logs confirmed for others',i:'<rect x="5.5" y="4.5" width="13" height="16" rx="2"/>'+BI('M9 4.5h6v2.5H9zM8.8 13.2l2.2 2.2 4.4-4.4')},
 {k:'juror',name:'Juror',m:'jury',t:[1,5,15],what:'jury votes',i:BI('M12 4v15M7 19h10M5 8h14M7 8l-2.7 6h5.4zM17 8l-2.7 6h5.4z')},
 {k:'host',name:'Host',m:'hosted',t:[1,5,15],what:'events hosted that people came to',i:'<rect x="4" y="5.5" width="16" height="14" rx="2"/>'+BI('M4 10h16M8.5 3.5v4M15.5 3.5v4M9 14.5l2 2 4-4')},
 {k:'regular',name:'Regular',m:'attended',t:[1,5,20],what:'events checked in at',i:BI('M4 8h16v2.8a2 2 0 0 0 0 4V18H4v-3.2a2 2 0 0 0 0-4zM14 8v10')},
 {k:'vouched',name:'Vouched',m:'vouches',t:[2,5,10],what:'vouches from other members',i:'<circle cx="9" cy="8.5" r="3"/>'+BI('M3.5 19c0-3.2 2.5-5.3 5.5-5.3s5.5 2.1 5.5 5.3M15.5 6a2.7 2.7 0 0 1 0 5.2M17 13.9c2 .6 3.5 2.4 3.5 5.1')},
 {k:'mentor',name:'Mentor',m:'grads',t:[1,3,10],what:'newcomers mentored to graduation',i:'<circle cx="8.5" cy="7.5" r="2.6"/>'+BI('M4 19.5v-1.8a4.5 4.5 0 0 1 9 0v1.8')+BI('M15 13.5l3-3 3 3M18 10.5v8')},
 {k:'helper',name:'Helper',m:'answers',t:[1,5,20],what:'forum replies picked as the answer',i:BI('M4.5 5h15v10.5H9.5L5 19.5V15.5H4.5z')+BI('M9 10.3l2.1 2.1 4-4')},
 {k:'ambassador',name:'Ambassador',m:'refs',t:[1,5,15],what:'invited members who made a first trade',i:'<circle cx="9" cy="8" r="3"/>'+BI('M3.5 19.5v-1a5.5 5.5 0 0 1 11 0v1')+BI('M18.5 8v6M15.5 11h6')},
 {k:'champ',name:'Monthly champion',m:'champ',t:[1,3,12],what:'months finished at number 1 on a leaderboard',i:BI('M8 4h8v5.5a4 4 0 0 1-8 0zM8 6H5v1.2A3 3 0 0 0 8 10.2M16 6h3v1.2a3 3 0 0 1-3 3M12 13.5V17M8.5 20h7M10 17h4')},
 {k:'podium',name:'Podium',m:'podium',t:[1,5,20],what:'months finished in the top 3 of a leaderboard',i:BI('M3.5 20v-6.5h5.5V20M9 20V9h6v11M15 20v-4.5h5.5V20M12 5.5v.1')},
 {k:'founder',name:'Founding member',m:'founder',t:[1],what:`one of the first ${FOUNDERS} members of this commons`,i:BI('M12 20v-8M12 12c0-4-3-6.5-7-6.5 0 4 3 6.5 7 6.5zM12 12c0-3.3 2.4-5.5 6.5-5.5 0 3.3-2.4 5.5-6.5 5.5')}];
const BADGE_BY=Object.fromEntries(BADGES.map(b=>[b.k,b]));
const BCATS=[['Trading',['trader','giver','teacher','connector','globe','architect','swapper','circle','star','steady']],['Volunteering',['volunteer','neighbour','teamplayer','verifier']],['Giving and community',['generous','mentor','helper','ambassador','juror','host','regular','vouched']],['Seasons',['champ','podium','founder']]];
const tierLabel=(b,t)=>b.t.length>1?TIERN[t-1]:'Special';
const badgeLine=(b,t)=>b.t.length>1?`${fmt(b.t[t-1])} ${b.what}`:b.what;
const ladder=b=>b.t.length>1?b.t.map((n,i)=>`${TIERN[i]} ${fmt(n)}`).join(' · ')+' '+b.what:cap1(b.what);
function lbActs(V){if(lbActs.v===V)return lbActs.r;
 const E=[],M=V.members,q4=x=>Math.round(x*4)/4,areaOf=L=>L?(L.sector||PSECT[L.pillar]||''):'';
 const badOf=T=>{const s=new Set();if(T.resolvedBy==='silence')s.add(T.confirms&&T.confirms[T.provider]?T.receiver:T.provider);
  if(T.dispute&&T.outcome&&T.resolvedBy==='jury'){if(T.outcome==='full')s.add(T.receiver);else if(T.outcome==='none')s.add(T.provider);else{s.add(T.provider);s.add(T.receiver)}}
  if(T.status==='cancelled'&&T.cancelledFrom==='accepted'&&T.cancelledBy)s.add(T.cancelledBy);return s};
 for(const T of Object.values(V.trades)){const P=T.provider,R=T.receiver;if(!M[P]||!M[R])continue;const bad=badOf(T),ts=T.updated||T.ts||0;
  if(T.status==='completed'){const f=T.outcome==='half'?.5:1,L=V.listings[T.listing],W=T.swap&&V.listings[T.swap],ar=[areaOf(L),areaOf(W)].filter(Boolean);
   E.push({a:P,ts,k:'trade',p:R,ps:[R],h:q4(T.hours*f),kh:L&&L.pillar==='knowledge'?q4(T.hours*f):0,ar,sw:!!W,bad:bad.has(P)});
   E.push({a:R,ts,k:'trade',p:P,ps:[P],h:q4((T.swapHours||0)*f),kh:W&&W.pillar==='knowledge'?q4((T.swapHours||0)*f):0,ar,sw:!!W,bad:bad.has(R)})}
  else bad.forEach(a=>E.push({a,ts,k:'bad'}));
  if(T.dispute)for(const[x,v]of Object.entries(T.dispute.votes||{}))E.push({a:x,ts:v.at||ts,k:'jury'})}
 for(const G of Object.values(V.groups||{})){if(G.status!=='completed')continue;const ts=G.updated||G.ts||0,late=new Set();
  if(G.resolvedBy==='silence')G.legs.forEach(l=>{if(l.state==='open')late.add(l.receiver)});
  G.members.forEach(x=>{const o=G.members.filter(y=>y!==x);E.push({a:x,ts,k:'trade',p:'g:'+o.slice().sort().join(','),ps:o,h:0,kh:0,ar:[],sw:!!G.skill,g:true,bad:late.has(x)})});
  G.legs.forEach(l=>{if(l.paid)E.push({a:l.giver,ts,k:'leg',p:l.receiver,h:l.paid,kh:l.pillar==='knowledge'?l.paid:0})})}
 for(const f of V.flows)if(M[f.from]&&(f.kind==='give'||f.kind==='sale'||f.kind==='event'))E.push({a:f.from,ts:f.ts,k:'gift',p:f.to,h:f.h});
 for(const Ev of Object.values(V.events||{})){const cs=Object.entries(Ev.checkins||{});if(!cs.length)continue;
  E.push({a:Ev.host,ts:Math.min(...cs.map(c=>c[1])),k:'host'});cs.forEach(([x,t])=>E.push({a:x,ts:t,k:'attend'}))}
 for(const r of Object.values(V.reviews||{})){E.push({a:r.by,ts:r.ts,k:'review'});if(r.stars===5)E.push({a:r.about,ts:r.ts,k:'five'})}
 for(const x of Object.values(M))if(x.ref&&x.refAt&&M[x.ref])E.push({a:x.ref,ts:x.refAt,k:'ref'});
 for(const T of Object.values(V.threads||{}))if(T.solved&&!T.hidden){const R=T.replies.find(r=>r.id===T.solved);if(R&&M[R.by])E.push({a:R.by,ts:T.solvedAt,k:'ans'})}
 for(const X of Object.values(V.mentorships||{}))if(X.status==='graduated'&&M[X.mentor])E.push({a:X.mentor,ts:X.ended,k:'grad'});
 for(const L of Object.values(V.vlogs||{})){if(L.status!=='verified')continue;const ts=L.checked||L.ts;E.push({a:L.by,ts,k:'vol',h:L.hours,c:L.cause,co:L.company,by:L.checker});if(L.checker)E.push({a:L.checker,ts,k:'vcheck'})}
 for(const m of Object.values(M)){for(const[x,t]of Object.entries(m.vouchedBy||{}))E.push({a:m.addr,ts:t,k:'vouch'});if(m.n<=FOUNDERS)E.push({a:m.addr,ts:m.joined,k:'founder'})}
 E.sort((x,y)=>x.ts-y.ts);
 const seen={},eligAt={};for(const e of E)if(e.k==='trade'&&!(e.a in eligAt)){const s=seen[e.a]||(seen[e.a]=new Set());e.ps.forEach(p=>s.add(p));if(s.size>=BOARD_MIN)eligAt[e.a]=e.ts}
 const vby={},veligAt={};for(const e of E)if(e.k==='vol'&&e.by&&!(e.a in veligAt)){const s=vby[e.a]||(vby[e.a]=new Set());s.add(e.by);if(s.size>=2)veligAt[e.a]=e.ts}
 lbActs.v=V;lbActs.r={E,eligAt,veligAt};lbActs.memo=new Map();return lbActs.r}
function board(V,k,from,to,scope,area){const A=lbActs(V),key=[k,from,to,scope||'',area||''].join('|');if(lbActs.memo.has(key))return lbActs.memo.get(key);
 const M=V.members,val={},used=new Map(),add=(a,v)=>{if(v>0)val[a]=(val[a]||0)+v};
 const capped=(key,v,max)=>{const u=used.get(key)||0,w=Math.max(0,Math.min(v,max-u));used.set(key,u+w);return w};
 const byArea=area&&['trades','given','taught'].includes(k);
 if(k==='rep'){for(const a in M)val[a]=rep(a).score}
 else for(const e of A.E){if(e.ts<from||e.ts>=to)continue;if(byArea&&!(e.ar&&e.ar.includes(area)))continue;
  if(k==='trades'){if(e.k==='trade')add(e.a,capped(e.a+'|'+e.p,1,FAIR_T))}
  else if(k==='given'){if((e.k==='trade'||e.k==='leg')&&e.h)add(e.a,capped(e.a+'|'+e.p,e.h,FAIR_H))}
  else if(k==='taught'){if((e.k==='trade'||e.k==='leg')&&e.kh)add(e.a,capped(e.a+'|'+e.p,e.kh,FAIR_H))}
  else if(k==='giving'){if(e.k==='gift')add(e.a,capped(e.a+'|'+e.p,e.h,FAIR_H))}
  else if(k==='volunteer'){if(e.k==='vol')add(e.a,capped(e.a+'|v|'+e.c,e.h,FAIR_H))}
  else if(k==='community')add(e.a,{jury:2,host:3,attend:1,review:1}[e.k]||0)}
 const rows=Object.entries(val).filter(([a,v])=>v>0&&M[a]&&!M[a].noboard&&Math.min(A.eligAt[a]==null?Infinity:A.eligAt[a],k==='volunteer'&&A.veligAt[a]!=null?A.veligAt[a]:Infinity)<to&&(!scope||M[a].country===scope))
  .map(([a,v])=>({a,v:Math.round(v*100)/100})).sort((x,y)=>y.v-x.v||rep(y.a).score-rep(x.a).score||M[x.a].name.localeCompare(M[y.a].name));
 rows.forEach((r,i)=>{r.rank=i&&rows[i-1].v===r.v?rows[i-1].rank:i+1});
 lbActs.memo.set(key,rows);return rows}
const monthSpan=(y,m)=>[Date.UTC(y,m,1),Date.UTC(y,m+1,1)];
function lbSeasons(V){if(lbSeasons.v===V&&lbSeasons.day===Math.floor(Date.now()/36e5))return lbSeasons.r;
 const A=lbActs(V),out=[],ev=[],now=new Date(),cy=now.getUTCFullYear(),cm=now.getUTCMonth(),floor=Date.UTC(cy,cm-36,1),first=Math.max(floor,(A.E.find(e=>e.ts>floor)||{ts:Date.now()}).ts);
 let y=new Date(first).getUTCFullYear(),m=new Date(first).getUTCMonth();
 while(y<cy||(y===cy&&m<cm)){const[from,to]=monthSpan(y,m),boards={};
  for(const k of SEASON_BOARDS){const rows=board(V,k,from,to,'','');boards[k]=rows.filter(r=>r.rank<=3);
   rows.forEach(r=>{if(r.rank===1)ev.push({a:r.a,ts:to-1,k:'champ'});if(r.rank<=3)ev.push({a:r.a,ts:to-1,k:'podium'})})}
  out.push({y,m,to,boards});m++;if(m>11){m=0;y++}}
 lbSeasons.v=V;lbSeasons.day=Math.floor(Date.now()/36e5);lbSeasons.r={list:out.reverse(),ev};return lbSeasons.r}
function bval(b,s){const v=s[b.m];return v instanceof Set?v.size:v||0}
function lbBadges(V){const S=lbSeasons(V);if(lbBadges.v===V&&lbBadges.s===S)return lbBadges.r;
 const A=lbActs(V),M=V.members,st={},earned={},recent=[];
 const ev=A.E.concat(S.ev).sort((x,y)=>x.ts-y.ts);
 const get=a=>st[a]||(st[a]={trades:0,given:0,taught:0,partners:new Set(),countries:new Set(),areas:new Set(),swaps:0,groups:0,five:0,streak:0,best:0,giving:0,vhours:0,vcauses:new Set(),vteam:0,vchecks:0,grads:0,refs:0,answers:0,jury:0,hosted:0,attended:0,vouches:0,champ:0,podium:0,founder:0});
 for(const e of ev){if(!M[e.a])continue;const s=get(e.a);
  switch(e.k){
   case'trade':s.trades++;s.given+=e.h;s.taught+=e.kh;e.ps.forEach(p=>{s.partners.add(p);const c=M[p]&&M[p].country;if(c)s.countries.add(c)});e.ar.forEach(x=>s.areas.add(x));if(e.sw)s.swaps++;if(e.g)s.groups++;s.streak=e.bad?0:s.streak+1;s.best=Math.max(s.best,s.streak);break;
   case'leg':s.given+=e.h;s.taught+=e.kh;break;
   case'bad':s.streak=0;break;
   case'gift':s.giving+=e.h;break;
   case'vol':s.vhours+=e.h;s.vcauses.add(e.c);if(e.co)s.vteam+=e.h;break;case'vcheck':s.vchecks++;break;case'grad':s.grads++;break;case'ref':s.refs++;break;case'ans':s.answers++;break;
   case'jury':s.jury++;break;case'host':s.hosted++;break;case'attend':s.attended++;break;case'five':s.five++;break;case'vouch':s.vouches++;break;
   case'champ':s.champ++;break;case'podium':s.podium++;break;case'founder':s.founder=1;break;
   default:continue}
  const E=earned[e.a]||(earned[e.a]={});
  for(const b of BADGES){const v=bval(b,s),got=E[b.k]||(E[b.k]=[]);while(got.length<b.t.length&&v>=b.t[got.length]-1e-9){got.push(e.ts);recent.push({a:e.a,b,tier:got.length,ts:e.ts})}}}
 const by={};for(const a in M){const E=earned[a]||{},s=get(a);
  const list=BADGES.filter(b=>(E[b.k]||[]).length).map(b=>({b,tier:E[b.k].length,ts:E[b.k][E[b.k].length-1],all:E[b.k]})).sort((x,y)=>y.tier-x.tier||y.ts-x.ts);
  const next=BADGES.filter(b=>(E[b.k]||[]).length<b.t.length&&!['champ','podium','founder'].includes(b.k)).map(b=>{const t=(E[b.k]||[]).length,v=bval(b,s);return{b,tier:t+1,v,need:b.t[t],p:Math.min(1,v/b.t[t])}}).sort((x,y)=>y.p-x.p);
  by[a]={list,next,s}}
 lbBadges.v=V;lbBadges.s=S;lbBadges.r={by,recent:recent.sort((x,y)=>y.ts-x.ts)};return lbBadges.r}
const myBadges=a=>lbBadges(N.view).by[a]||{list:[],next:[],s:{}};
function medal(b,tier,size,locked){const s=size||36,c=s/2,r=c-1.6,t=locked?0:tier,k=s*.56/24,o=c-12*k;
 const pips=b.t.length>1&&!locked&&s>=30?Array.from({length:tier},(_,i)=>`<circle cx="${(c+(i-(tier-1)/2)*s*.12).toFixed(1)}" cy="${(s*.87).toFixed(1)}" r="${(s*.04).toFixed(1)}" class="mpip"/>`).join(''):'';
 return`<svg class="medal t${t}" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" role="img" aria-label="${esc(b.name)}${locked?', not earned yet':b.t.length>1?', '+TIERN[tier-1]:''}"><circle cx="${c}" cy="${c}" r="${r.toFixed(1)}" class="mf"/><g class="mi" transform="translate(${o.toFixed(2)} ${(o-(pips?s*.04:0)).toFixed(2)}) scale(${k.toFixed(4)})">${b.i}</g>${pips}</svg>`}
const medalTip=(e)=>`${e.b.name} · ${tierLabel(e.b,e.tier)}: ${badgeLine(e.b,e.tier)}`;
function medalsRow(a,n,size){const L=myBadges(a).list;if(!L.length)return'';n=n||4;
 return`<span class="medrow">${L.slice(0,n).map(e=>`<span class="mtip" title="${esc(medalTip(e))}">${medal(e.b,e.tier,size||22)}</span>`).join('')}${L.length>n?`<small>+${L.length-n}</small>`:''}</span>`}
function leadsOf(a){const V=N.view,[from,to]=monthSpan(new Date().getUTCFullYear(),new Date().getUTCMonth()),out=[];
 for(const k of SEASON_BOARDS){const r=board(V,k,from,to,'','').find(x=>x.a===a);if(r&&r.rank<=3)out.push({k,rank:r.rank})}return out.sort((x,y)=>x.rank-y.rank)}
function leadBadge(a){const L=leadsOf(a);if(!L.length)return'';const x=L[0];
 return`<span class="badge lead" title="Rank on this month's leaderboard">#${x.rank} ${esc(BOARDS[x.k].l.toLowerCase())} · ${MONTHN[new Date().getUTCMonth()]}</span>`}
const lbVal=(k,v)=>k==='rep'?String(v):k==='trades'?`${fmt(v)} trade${v===1?'':'s'}`:k==='community'?`${fmt(v)} pt${v===1?'':'s'}`:`${fmt(v)} h`;
function lbPeriod(p){const now=Date.now(),d=new Date(now);return p==='week'?[now-now%6e4-7*864e5,Infinity]:p==='month'?monthSpan(d.getUTCFullYear(),d.getUTCMonth()):[0,Infinity]}
function whyOff(a,k,p,area){const m=N.view.members[a];if(!m)return'Join to appear on the leaderboard.';if(m.noboard)return'You chose not to appear on leaderboards. Change it in Edit profile.';
 const A0=lbActs(N.view);if(k==='volunteer'&&A0.eligAt[a]==null&&A0.veligAt[a]==null)return'You appear once two different stewards have confirmed your volunteer hours.';
 if(k!=='volunteer'&&A0.eligAt[a]==null)return`You appear once you have completed trades with ${BOARD_MIN} different members.`;
 return`Nothing counts for you on this board ${p==='week'?'in the last 7 days':p==='month'?'this month':'yet'}${area?' in '+SECTORS[area].l.toLowerCase():''}.`}
function myRanks(a){const[from,to]=lbPeriod('month');return Object.keys(BOARDS).map(k=>{const rows=k==='rep'?board(N.view,k,0,Infinity,'',''):board(N.view,k,from,to,'',''),r=rows.find(x=>x.a===a);return{k,r,n:rows.length}})}
function viewLeaders(){const V=N.view,me=N.me&&N.me.addr,mm=meM(),k=BOARDS[UI.lbk]?UI.lbk:'trades',p=k==='rep'?'all':(UI.lbp||'month'),sc=UI.lbs||'',areaOK=['trades','given','taught'].includes(k),ar=areaOK?(UI.lba||''):'';
 const[from,to]=lbPeriod(p),rows=board(V,k,from,to,sc,ar),top=rows.length?rows[0].v:1,d=new Date(),days=Math.max(1,Math.ceil((monthSpan(d.getUTCFullYear(),d.getUTCMonth())[1]-Date.now())/864e5));
 const mine=me&&rows.find(r=>r.a===me);let h=connecting();
 h+=`<section class="card lbhero"><div><h2>Leaderboard</h2><p>Every browser ranks members from the ledger, so nobody can buy a place. Fair-play rules stop anyone climbing by trading with a second account.</p>
 <p class="note"><b>${MONTHN[d.getUTCMonth()]} season</b> · ends in ${days} day${days===1?'':'s'}. Whoever is number 1 on a board when the month ends earns the Monthly champion badge, and the top 3 earn a Podium badge. Seasons follow calendar months in UTC so every browser agrees.</p></div>
 ${mm?`<div class="lbme"><p class="note">Your ranks this month</p><ul>${myRanks(me).map(x=>`<li><span>${BOARDS[x.k].l}</span><b>${x.r?'#'+x.r.rank+' <small>of '+x.n+'</small>':'–'}</b></li>`).join('')}</ul></div>`:''}</section>`;
 const pb=(key,val,l)=>`<button data-act="filter" data-k="${key}" data-v="${val}" aria-pressed="${(key==='lbk'?k:p)===val}">${l}</button>`;
 h+=`<div class="lbctl"><div class="pills" role="group" aria-label="Board">${Object.entries(BOARDS).map(([key,b])=>pb('lbk',key,b.l)).join('')}</div>
 <div class="bar">${k!=='rep'?`<div class="pills" role="group" aria-label="Period">${PERIODS.map(([v,l])=>pb('lbp',v,l)).join('')}</div>`:''}<select id="lbscope" aria-label="Where">${usedCountryOpts(sc,'Everywhere')}</select>${areaOK?`<select id="lbarea" aria-label="Life area"><option value="">All life areas</option>${Object.entries(SECTORS).map(([key,x])=>`<option value="${key}" ${ar===key?'selected':''}>${x.l}</option>`).join('')}</select>`:''}</div></div>
 <p class="note lbdesc">${esc(BOARDS[k].d)}</p>`;
 if(!rows.length)h+=`<div class="empty">Nobody is on this board ${p==='week'?'for the last 7 days':p==='month'?'this month':'yet'}${sc?' in '+esc(regionName(sc)):''}${ar?' for '+esc(SECTORS[ar].l.toLowerCase()):''}.</div>`;
 else{const pod=rows.slice(0,3);
  h+=`<div class="podium">${[1,0,2].filter(i=>pod[i]).map(i=>{const r=pod[i],m=V.members[r.a];return`<button type="button" class="pod r${Math.min(r.rank,3)}${r.a===me?' me':''}" data-act="person" data-a="${esc(r.a)}" aria-label="Number ${r.rank}: ${esc(m.name)}, ${esc(lbVal(k,r.v))}">
   <span class="pmed" aria-hidden="true">${r.rank}</span><span class="pav av" aria-hidden="true">${avatarOf(r.a,48)}</span><b>${esc(m.name)}${r.a===me?' <span class="badge">you</span>':''}</b><small>${esc(regionName(m.country)||'')}</small><span class="pv">${esc(lbVal(k,r.v))}</span>${medalsRow(r.a,3,20)}<span class="pstep" aria-hidden="true"></span></button>`}).join('')}</div>`;
  const row=r=>{const m=V.members[r.a];return`<li class="lbr${r.a===me?' me':''}"><span class="lbn">${r.rank}</span><span class="pav sm av" aria-hidden="true">${avatarOf(r.a,32)}</span><span class="lbw"><span class="lbnm"><button type="button" class="lnk" data-act="person" data-a="${esc(r.a)}">${esc(m.name)}</button>${r.a===me?' <span class="badge">you</span>':''}</span><small>${esc(regionName(m.country)||'')}</small></span><span class="lbm">${medalsRow(r.a,3,18)}</span><span class="lbbar" aria-hidden="true"><s style="width:${Math.max(2,r.v/top*100).toFixed(1)}%"></s></span><b class="lbv">${esc(lbVal(k,r.v))}</b></li>`};
  const rest=rows.slice(3,30);
  if(rest.length||(mine&&rows.indexOf(mine)>=30))h+=`<ol class="lbl">${rest.map(row).join('')}${mine&&rows.indexOf(mine)>=30?'<li class="lbsep" aria-hidden="true">…</li>'+row(mine):''}</ol>`;
  if(rows.length>30)h+=`<p class="note">Showing the top 30 of ${rows.length}.</p>`}
 if(mm&&!mine)h+=`<p class="note lboff">${esc(whyOff(me,k,p,ar))}</p>`;
 if(k==='volunteer'){const tm={};for(const L of Object.values(V.vlogs||{})){const t=L.checked||L.ts;if(L.status==='verified'&&L.company&&V.companies[L.company]&&t>=from&&t<to&&(!sc||(V.members[L.by]||{}).country===sc))tm[L.company]=(tm[L.company]||0)+L.hours}
  const tr=Object.entries(tm).sort((x,y)=>y[1]-x[1]).slice(0,10),tt=tr.length?tr[0][1]:1;
  h+=`<section class="card lbteams"><h2>Company teams</h2><p class="note">Confirmed volunteer hours members logged for their team ${p==='week'?'in the last 7 days':p==='month'?'this month':'so far'}. <a class="lnk" href="#volunteer">All teams</a></p>${tr.length?`<ol class="lbl">${tr.map(([id,v],i)=>{const co=V.companies[id];return`<li class="lbr"><span class="lbn">${i+1}</span><span class="coav sm" aria-hidden="true">${esc(initials(co.name))}</span><span class="lbw"><span class="lbnm"><a class="lnk" href="#volunteer/co/${esc(id)}">${esc(co.name)}</a></span><small>${Object.keys(co.members).length} member${Object.keys(co.members).length===1?'':'s'}</small></span><span class="lbm"></span><span class="lbbar" aria-hidden="true"><s style="width:${Math.max(2,v/tt*100).toFixed(1)}%"></s></span><b class="lbv">${esc(fmt(v))} h</b></li>`}).join('')}</ol>`:'<div class="empty">No team hours in this period.</div>'}</section>`}
 const R=lbBadges(V).recent.filter(x=>V.members[x.a]).slice(0,8),S=lbSeasons(V).list.slice(0,6);
 h+=`<div class="cols" style="margin-top:24px"><section class="card"><h2>Recently earned badges</h2>${R.length?`<ul class="blist">${R.map(x=>`<li>${medal(x.b,x.tier,30)}<span><button type="button" class="lnk" data-act="person" data-a="${esc(x.a)}">${esc(nameOf(x.a))}</button> earned <b>${esc(x.b.name)}</b>${x.b.t.length>1?' · '+TIERN[x.tier-1]:''}<small>${esc(cap1(badgeLine(x.b,x.tier)))} · ${esc(when(x.ts))}</small></span></li>`).join('')}</ul>`:'<p class="note">No badges yet. A first trade earns one.</p>'}</section>
 <section class="card"><h2>Monthly champions</h2>${S.length?S.map(s=>`<h3>${MONTHN[s.m]} ${s.y}</h3><ul class="plain champs">${SEASON_BOARDS.map(kk=>{const w=s.boards[kk].filter(r=>r.rank===1);return`<li><span>${BOARDS[kk].l}</span><b>${w.length?w.map(r=>esc(nameOf(r.a))).join(', ')+' · '+esc(lbVal(kk,w[0].v)):'–'}</b></li>`}).join('')}</ul>`).join(''):`<p class="note">The first season ends on ${esc(new Date(monthSpan(d.getUTCFullYear(),d.getUTCMonth())[1]-1).toLocaleDateString(undefined,{day:'numeric',month:'long',timeZone:'UTC'}))}. Champions for each board appear here.</p>`}</section></div>`;
 const B=mm?myBadges(me):null,hold=BADGES.map(b=>Object.keys(V.members).filter(a=>myBadges(a).list.some(e=>e.b===b)).length);
 h+=`<section class="lbcat"><h2>Achievement badges</h2><p class="note">Badges come from the ledger too, so nobody can buy, give or remove them. Most have bronze, silver and gold levels. Badges count everything you do; the fair-play limits apply only to the leaderboard.</p>
 ${BCATS.map(([cat,ks])=>`<h3 class="bcat">${cat}</h3><div class="bgrid">${BADGES.map((b,i)=>{if(!ks.includes(b.k))return'';const e=B&&B.list.find(x=>x.b===b),n=B&&B.next.find(x=>x.b===b);
  return`<article class="bcard${e?' got':''}">${medal(b,e?e.tier:b.t.length,44,!e)}<div><h3>${esc(b.name)}${e?` <span class="badge">${tierLabel(b,e.tier)}</span>`:''}</h3><p>${esc(ladder(b))}</p>
  ${n?`<div class="pbar" role="img" aria-label="${esc(fmt(n.v))} of ${n.need}"><s style="width:${(n.p*100).toFixed(1)}%"></s></div><small>${esc(fmt(n.v))} of ${n.need} for ${b.t.length>1?TIERN[n.tier-1].toLowerCase():'this badge'}</small>`:''}
  <small class="note">${hold[i]?`Held by ${hold[i]} member${hold[i]===1?'':'s'}`:'Nobody has this yet'}</small></div></article>`}).join('')}</div>`).join('')}</section>`;
 return h}
function badgesSection(a,mine,cls){const B=myBadges(a),L=B.list;
 const ranks=mine?myRanks(a).filter(x=>x.r):[];
 return`<section class="${cls||'card'} mybadges"><h2>${mine?'Your badges':'Badges'}</h2>${leadBadge(a)?`<p>${leadBadge(a)}</p>`:''}
 ${L.length?`<div class="mygrid">${L.map(e=>`<div class="myb" title="${esc(medalTip(e))}">${medal(e.b,e.tier,40)}<b>${esc(e.b.name)}</b><small>${tierLabel(e.b,e.tier)} · ${esc(new Date(e.ts).toLocaleDateString())}</small></div>`).join('')}</div>`:`<p class="note">${mine?'No badges yet. Your first completed trade earns one.':'No badges yet.'}</p>`}
 ${mine&&B.next.length?`<h3 style="margin-top:14px">Next up</h3><ul class="nextb">${B.next.slice(0,3).map(n=>`<li>${medal(n.b,n.tier,28,true)}<span><b>${esc(n.b.name)}</b>${n.b.t.length>1?' · '+TIERN[n.tier-1]:''}<small>${esc(fmt(n.v))} of ${n.need} ${esc(n.b.what)}</small><i class="pbar"><s style="width:${(n.p*100).toFixed(1)}%"></s></i></span></li>`).join('')}</ul>`:''}
 ${mine?`<p class="note">${ranks.length?'This month: '+ranks.map(x=>`${esc(BOARDS[x.k].l)} #${x.r.rank}`).join(' · ')+'. ':''}<a class="lnk" href="#leaders">See the leaderboard</a></p>`:''}</section>`}

// ================= events =================
const ACT={
 mode:d=>{if(d.m!==N.mode)startMode(d.m)},
 filter:d=>{UI[d.k]=d.v;UI.limit=PAGE;render()},
 more:()=>{UI.limit+=PAGE;render()},togglehidden:()=>{UI.showHidden=!UI.showHidden;render()},
 join:()=>joinDlg(),newlist:d=>listDlg({gift:!!(d&&d.gift)}),propose:d=>proposeDlg(d.id),kudos:d=>kudosDlg(d.id),profile:()=>profileDlg(),person:d=>personDlg(d.a),
 dispute:d=>disputeDlg(d.id),statement:d=>statementDlg(d.id),settle:d=>settleDlg(d.id),vote:d=>voteDlg(d.id,d.o),report:d=>reportDlg(d.id),vouch:d=>vouchDlg(d.a),
 agree:d=>act('AGREE',{trade:d.id}).then(t=>t&&toast('Settled by agreement')),
 finalize:d=>act('FINALIZE',{trade:d.id}).then(t=>t&&toast('Trade finalized')),
 importkey:()=>importKeyDlg(),pasteledger:()=>pasteLedgerDlg(),close:()=>dlg.close(),
 appearance:()=>appearanceDlg(),cloudsave:()=>cloudSaveDlg(),cloudload:()=>cloudLoadDlg(),
 acct:()=>N.fbUser?(signedIn()?accountDlg():verifyDlg()):signInDlg(),signin:()=>signInDlg(),signout:()=>signOutNow(),
 brand:d=>{UI.brand=d.b||null;store.set('brand',UI.brand);applyAppearance();dlg.refresh&&dlg.refresh();render()},
 cmode:d=>{UI.cmode=d.v;store.set('cmode',d.v);applyAppearance();dlg.refresh&&dlg.refresh()},
 contrast:d=>{UI.contrast=d.v;store.set('contrast',d.v);applyAppearance();dlg.refresh&&dlg.refresh()},
 housebrand:async()=>{try{await N.db.doc('config/brand').set({brand:brandId()});UI.brand=null;store.set('brand',null);toast('Default brand saved for everyone')}catch(e){toast('Could not save: '+e.message,'err')}},
 newid:async()=>{const k=await newKey('New identity');N.keys.push(k);store.set('keys',N.keys);setMe(k.addr);joinDlg()},
 delist:d=>act('DELIST',{id:d.id}).then(t=>t&&toast('Listing withdrawn')),
 accept:d=>act('ACCEPT',{trade:d.id}).then(t=>t&&toast('Accepted. Arrange the details, then both confirm.')),
 cancel:d=>act('CANCEL',{trade:d.id}).then(t=>t&&toast('Trade closed')),
 confirm:d=>act('CONFIRM',{trade:d.id}).then(t=>t&&toast('Confirmed. Hours move when both sides confirm.')),
 minenow:()=>mine(),
 auto:()=>{N.auto=!N.auto;store.set('auto',N.auto);render();scheduleMine()},
 verify:async()=>{const t=performance.now();N.good.clear();goodTx.clear();N.bad.clear();N.best=[];N.state=emptyState();await resolve();render();const el=$('#vres');if(el)el.innerHTML=`<span class="ok">Verified ${N.best.length} blocks and ${N.best.reduce((s,b)=>s+b.txs.length,0)} signatures</span> in ${Math.round(performance.now()-t)} ms.${N.bad.size?` <span class="bad">${N.bad.size} invalid blocks rejected.</span>`:''}`},
 resetsb:()=>{['sb13.blocks','sb13.pool','sb13.msgs','demo13','mine.sandbox','me.sandbox'].forEach(k=>store.set(k,null));N.demo=[];N.bad.clear();startMode('sandbox')},
 copykey:()=>{const k=N.me;if(k)copyText(JSON.stringify({label:k.label,addr:k.addr,pub:k.pub,priv:k.priv}),'Key backup')},
 copyledger:()=>copyText(JSON.stringify(N.best),'Ledger JSON'),
 block:d=>{location.hash='#ledger';setTimeout(()=>{const e=document.getElementById('blk'+d.h);if(e){e.open=true;e.scrollIntoView({block:'center'})}},30)},
 goto:d=>{const e=document.getElementById(d.to);e&&e.scrollIntoView({block:'start'})},
 netfilter:d=>{UI[d.k]=d.v;mountNet()},
 nzoom:d=>NET.api&&NET.api.zoomBy(Number(d.f)),nreset:()=>NET.api&&NET.api.reset(),
 netpick:d=>{UI.netSel=d.a;NET.api&&NET.api.select(d.a);const s=$('#netside');if(s)s.innerHTML=netSide()},
 netclear:()=>{UI.netSel=null;NET.api&&NET.api.select(null);const s=$('#netside');if(s)s.innerHTML=netSide()},
 detail:async d=>{await picsReady(d.id);detailDlg(d.id)},bid:d=>bidDlg(d.id),award:d=>awardDlg(d.id,d.b),photos:d=>photosDlg(d.id),
 galpick:(d,el)=>{const im=$('#galmain'),s=el.querySelector('img');if(im&&s)im.src=s.src},
 newauction:()=>meM()?listDlg({auction:true}):joinDlg(),newsale:()=>meM()?saleDlg():joinDlg(),saleitem:d=>listDlg({sale:d.id}),saleopen:d=>{UI.saleOpen=UI.saleOpen===d.id?null:d.id;render()},
 receipt:d=>receiptDlg(d.id),impact:d=>impactUpDlg(d.id),print:()=>window.print(),copylink:async(d,el)=>{await copyText(d.u,'Link');if(el&&el.isConnected){const t=el.textContent;el.textContent='Link copied';setTimeout(()=>{if(el.isConnected)el.textContent=t},1600)}},stmt:()=>stmtDlg(),csvme:()=>csvMine(),csvcause:d=>csvCause(d.id),
 vlog:d=>vlogDlg(d.cause,d.co),vcheck:d=>vcheckAct(d.id,d.ok==='1'),newcompany:()=>companyDlg(),cedit:d=>companyDlg(d.id),cjoin:d=>cjoinDlg(d.id),cadmit:d=>teamAct(d.ok==='1'?'admit':'decline',d.id,d.a),cadmin:d=>teamAct('admin',d.id,d.a),cremove:d=>teamAct('remove',d.id,d.a),cleave:d=>teamAct('leave',d.id),vrecord:()=>vrecordDlg(),csvvol:()=>csvVolMine(),csvco:d=>csvCompany(d.id),csvcvol:d=>csvCauseVol(d.id),
 aper:d=>{UI.af.per=d.p;render()},
 atab:d=>{UI.atab[d.k]=!UI.atab[d.k];render();requestAnimationFrame(()=>{const b=document.querySelector(`#ac-${d.k} [data-act="atab"]`);if(b)b.focus()})},
 acsv:d=>{const c=ACSV[d.k];if(c)csvDl(c.name,c.rows)},
 ajump:()=>{const e=$('#amine');if(e)e.scrollIntoView({behavior:'smooth',block:'start'})},
 fnew:d=>fpostDlg(d.board),fsort:d=>{UI.fsort=d.s;render()},fflag:d=>fflagDlg(d.t,d.r),
 fvote:d=>act('FVOTE',{thread:d.t,reply:d.r||null,on:!!d.on}).then(t=>{if(t)toast(d.on?'Marked helpful':'Helpful mark removed')}),
 fsolve:d=>act('FSOLVE',{thread:d.t,reply:d.r||null}).then(t=>{if(t)toast(d.r?'Marked as the answer':'Answer unmarked')}),
 rshare:()=>{const m=meM();if(m&&navigator.share)navigator.share({title:'Join me on '+BRANDS[brandId()].name,text:inviteMsg(),url:inviteUrl(m.addr)}).catch(()=>{})},
 rcopymsg:()=>{const m=meM();if(m)copyText(inviteMsg()+'\n\n'+inviteUrl(m.addr),'Invite')},
 mentoron:()=>mentorOnDlg(),mentoroff:()=>confirmDlg('Stop taking newcomers?','Your current mentorships carry on. You will not get new requests until you start again.','Stop',()=>act('MENTOR',{on:false}).then(t=>{if(t)toast('You are no longer taking newcomers');return t?undefined:false})),
 mask:d=>maskDlg(d.a,d.area),mreply:d=>mreplyDlg(d.id,!!d.ok),mcheck:d=>mcheckDlg(d.id),mgrad:d=>mendDlg(d.id,true),mend:d=>mendDlg(d.id,false),csvrecord:()=>csvRecord(),
 vfrom:d=>{const L=N.view.listings[d.id];if(!L)return;Object.assign(UI.vq,{id:L.id,sector:L.sector,unit:L.unit||'each',q:L.title,hours:L.hours,work:L.hours,skill:'',price:''});if(dlg.open)dlg.close();location.hash='#value'},
 avatar:()=>avatarDlg(),avshuffle:()=>avShuffle(),sqtoggle:()=>{store.set('square',!store.get('square',true));render()},sqzoom:d=>SQ.api&&SQ.api.zoomBy(+d.f),sqreset:()=>SQ.api&&SQ.api.reset(),sqauto:()=>{if(SQ.api){SQ.api.setAuto(!SQ.api.auto);mountSquare()}},
 give:d=>giveDlg(d.to),trace:d=>traceDlg(d.id),ftable:()=>{UI.fTable=!UI.fTable;render()},newcause:()=>causeDlg(),grant:d=>grantDlg(d.id),endorse:d=>act('ENDORSE',{cause:d.id}).then(t=>t&&toast('Endorsement recorded')),
 msg:d=>{if(!meM()){joinDlg();return}if(isMe(d.a))return;UI.thread=d.a;UI.msgRef=d.ref||null;if(dlg.open)dlg.close();if(location.hash==='#inbox')render();else location.hash='#inbox';setTimeout(()=>{const i=$('#msgtext');i&&i.focus()},80)},
 thread:d=>{UI.thread=d.a;UI.msgRef=null;render();setTimeout(()=>{const i=$('#msgtext');i&&i.focus()},30)},newmsg:()=>newMsgDlg(),clearref:()=>{UI.msgRef=null;render()},
 bell:()=>bellDlg(),
 go:d=>{dlg.close();let g=d.go||'market';if(g.startsWith('inbox:')){UI.thread=g.slice(6);UI.msgRef=null;g='inbox'}if(location.hash==='#'+g)render();else location.hash='#'+g},
 deskperm:async()=>{try{const r=await AL.desktop.permissions.request(['notifications']);AL.deskPerm=r.notifications}catch(e){toast('Could not turn on notifications: '+e.message,'err')}refreshAlerts()},
 deskmanage:async()=>{try{await AL.desktop.permissions.manage();AL.deskPerm=await AL.desktop.permissions.state('notifications')}catch(e){}refreshAlerts()},
 install:async()=>{try{const r=await AL.desktop.install.request();if(r==='installed')AL.install='installed'}catch(e){toast('The install did not start: '+e.message,'err')}refreshAlerts()},
 openapp:()=>{AL.desktop&&AL.desktop.install&&AL.desktop.install.open&&AL.desktop.install.open().catch(()=>{})},
 browserperm:async()=>{try{await Notification.requestPermission()}catch(e){}if(!('Notification' in window)||Notification.permission!=='granted')toast('This browser did not allow notifications here. The bell still keeps count.','err');refreshAlerts()},
 alerttoggle:()=>{AL.on=!AL.on;store.set('alerts',AL.on);refreshAlerts()},
 reply:d=>replyDlg(d.id),flagrev:d=>flagRevDlg(d.id),post:()=>postDlg(),appmore:()=>moreDlg(),
 setme:d=>{dlg.close();setMe(d.a)},sheetnew:()=>{dlg.close();ACT.newid()},sheetmode:d=>{dlg.close();ACT.mode(d)},
 layout:d=>{UI.layout=d.v;store.set('layout',d.v);applyLayout();render();dlg.refresh&&dlg.refresh()},
 lifebrowse:d=>{UI.sector=d.s;UI.kind='all';UI.limit=PAGE;if(location.hash==='#market')render();else location.hash='#market'},
 lifepost:d=>meM()?listDlg({sector:d.s}):joinDlg(),lifeneed:d=>meM()?listDlg({sector:d.s,need:true}):joinDlg(),
 newgroup:()=>groupDlg(),newevent:()=>eventDlg(),
 gadd:()=>{const box=$('#legs');if(!box)return;if(box.children.length>=GLEGS){$('#derr').textContent='Up to '+GLEGS+' parts';return}box.insertAdjacentHTML('beforeend',legRow({giver:N.me.addr,receiver:'',pillar:'service',hours:1},groupDlg.ms||[]));gsum(dlg.querySelector('form'))},
 gdel:(d,el)=>{const box=$('#legs');if(!box)return;if(box.children.length<=2){$('#derr').textContent='A group trade needs at least 2 parts';return}el.closest('.gleg').remove();gsum(dlg.querySelector('form'))},
 gjoin:d=>{const G=N.view.groups[d.id];if(!G)return;const n=gnet(G,N.me.addr),k=G.legs.filter(l=>l.giver===N.me.addr).length;
  confirmDlg('Join “'+esc(G.title)+'”?',`You have ${k} part${k===1?'':'s'} to give. When everyone has joined and every part is settled, your balance changes by <b>${n>0?'+':''}${esc(fmt(n))} h</b>.`,'Join',()=>act('GJOIN',{group:d.id}).then(t=>{if(!t)return false;toast('Joined')}))},
 gleave:d=>confirmDlg('Call off this group trade?','It closes for everyone. No hours have moved yet, so nobody loses anything.','Call it off',()=>act('GLEAVE',{group:d.id}).then(t=>{if(!t)return false;toast('Group trade called off')})),
 gdone:d=>act('GDONE',{group:d.id,leg:Number(d.leg)}).then(t=>t&&toast('Confirmed')),
 gissue:d=>openDlg(`<h2>Report a problem</h2><p class="note">The giver sees your note. They can withdraw the part, or you can confirm it later. If it is still open when the group closes, it settles at half value.</p><label class="f">What went wrong<textarea name="text" maxlength="300"></textarea></label>`,async fd=>{const t=await act('GISSUE',{group:d.id,leg:Number(d.leg),text:fv(fd,'text')});if(!t)return false;toast('Problem reported')},null,'Report'),
 gvoid:d=>confirmDlg('Withdraw your part?','You will not receive hours for it. The rest of the group trade carries on.','Withdraw',()=>act('GVOID',{group:d.id,leg:Number(d.leg)}).then(t=>{if(!t)return false;toast('Part withdrawn')})),
 gclose:d=>confirmDlg('Close and settle?','Parts nobody confirmed count as delivered. Parts with a reported problem settle at half value. Then hours move for everyone.','Close and settle',()=>act('GCLOSE',{group:d.id}).then(t=>{if(!t)return false;toast('Group trade settled')})),
 skillswap:d=>{const z=skillMatches(N.me.addr).pairs.find(p=>p.b===d.b);if(z)groupDlg(skillPre([[N.me.addr,d.b,z.give.what],[d.b,N.me.addr,z.get.what]]))},
 skillcircle:d=>{const z=skillMatches(N.me.addr).circles.find(c=>c.b===d.b&&c.c===d.c);if(z)groupDlg(skillPre([[N.me.addr,d.b,z.ab.what],[d.b,d.c,z.bc.what],[d.c,N.me.addr,z.ca.what]]))},
 rsvp:d=>{const E=N.view.events[d.id];if(!E)return;if(!meM()){joinDlg();return}const full=E.cap&&E.going.length>=E.cap;
  openDlg(`<h2>${full?'Join the waitlist':'Save a place'}</h2><p>${esc(E.title)} · ${esc(when(E.start))}</p><p class="note">${E.hours?'A place costs '+esc(fmt(E.hours))+' h, paid when you check in. ':'Free. '}${full?'You move up automatically when someone cancels.':'Check in on the day so the host knows you came.'}</p><label class="f">Note for the host<input name="note" maxlength="140" placeholder="Optional"></label>`,async fd=>{const t=await act('RSVP',{event:d.id,note:fv(fd,'note')});if(!t)return false;toast(full?'You are on the waitlist':'Place saved')},null,full?'Join waitlist':'Save my place')},
 unrsvp:d=>act('UNRSVP',{event:d.id}).then(t=>t&&toast('Your place is released')),
 checkin:d=>{const E=N.view.events[d.id];if(!E)return;const go=()=>act('CHECKIN',{event:d.id}).then(t=>{if(!t)return false;toast('Checked in')});if(E.hours)confirmDlg('Check in?','This pays '+esc(evCost(E))+'.','Check in',go);else go()},
 ecancel:d=>confirmDlg('Cancel this event?','Everyone with a place sees it as cancelled. This cannot be undone.','Cancel event',()=>act('ECANCEL',{event:d.id}).then(t=>{if(!t)return false;toast('Event cancelled')}))
};
// Home: the logo and the Home tab go back to the market, close any dialog and return to the top of the page
document.addEventListener('click',e=>{const a=e.target.closest('a.homelink');if(!a||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();
 const top=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 if(dlg.open)dlg.close();
 if(route()==='market'&&!subRoute()&&(location.hash||'#market')==='#market')top();else{addEventListener('hashchange',()=>requestAnimationFrame(top),{once:true});location.hash='#market'}});
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const f=ACT[el.dataset.act];if(f){e.preventDefault();if(el.closest('dialog')&&['person','vouch'].includes(el.dataset.act))dlg.close();f(el.dataset,el)}});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='q'){UI.q=t.value;UI.limit=PAGE;render()}else if(t.id==='pq'){UI.pq=t.value;render()}
 else if(t.id==='msgtext')UI.msgDraft[UI.thread]=t.value;
 else if(t.name==='text'&&t.form&&t.form.dataset.submit==='note')UI.drafts[t.form.dataset.id]=t.value});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='marea'){UI.marea=t.value;render();return}if(t.id==='refcur'||t.id==='refrate'){saveRef();if(route()==='safety')render();return}if(t.id==='lbscope'||t.id==='lbarea'){UI[t.id==='lbscope'?'lbs':'lba']=t.value;render();return}if(t.id==='fcountry'){UI.country=t.value;UI.limit=PAGE;render()}else if(t.id==='fsort'){UI.sort=t.value;render()}else if(t.id==='fsector'){UI.sector=t.value;UI.limit=PAGE;render()}else if(t.id==='pcountry'){UI.pcountry=t.value;render()}});
document.addEventListener('submit',e=>{const g=e.target.closest('[data-submit=msg]');if(g){e.preventDefault();const v=g.elements.text.value.trim();if(!v)return;const to=g.dataset.a,ref=UI.msgRef;UI.msgDraft[to]='';UI.msgRef=null;sendMsg(to,v,ref).catch(err=>toast(err.message,'err'));return}
 const f=e.target.closest('[data-submit=note]');if(!f)return;e.preventDefault();const v=f.elements.text.value.trim();if(v)act('NOTE',{trade:f.dataset.id,text:v}).then(t=>{if(t){delete UI.drafts[f.dataset.id];render()}})});
$('#idsel').addEventListener('change',e=>{const v=e.target.value;if(v==='__new')ACT.newid();else if(v)setMe(v)});
$('#appBtn').addEventListener('click',()=>appearanceDlg());
dlg.addEventListener('close',()=>{dlg.refresh=null;if(!dlg.open)dlg.live=null;if(/^#funding\/r\//.test(location.hash))history.replaceState(null,'',location.pathname+location.search+'#funding')});
// print in light colours whatever the screen mode, so receipts and reports read well on paper
let prePrint=null;
window.addEventListener('beforeprint',()=>{const r=document.documentElement;prePrint={mode:r.dataset.mode||null};r.dataset.mode='light'});
window.addEventListener('afterprint',()=>{if(!prePrint)return;const r=document.documentElement;if(prePrint.mode)r.dataset.mode=prePrint.mode;else delete r.dataset.mode;prePrint=null});
window.addEventListener('hashchange',e=>{render();const nav=document.querySelector('nav.tabs'),s=subRoute();
 if((s&&['c','co','t','b'].includes(s.k))||/#(funding\/c|volunteer\/co|forum\/[tb])\//.test(e.oldURL||''))window.scrollTo({top:Math.max(0,document.querySelector('main').offsetTop-nav.offsetHeight)});
 else window.scrollTo({top:Math.min(window.scrollY,nav.offsetTop)})});
setInterval(()=>{const v=route(),a=document.activeElement;if(!dlg.open&&['auctions','sales','funding'].includes(v)&&!(a&&a.matches&&a.matches('input,textarea,select')))render()},10000);
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>NET.api&&NET.api.refreshColors());
setInterval(()=>{if(route()==='trades'&&!dlg.open&&meM()&&Object.values(N.view.trades).some(T=>T.status==='accepted'&&T.confirms[N.me.addr]&&!T.confirms[otherOf(T,N.me.addr)])){recomputeView();render();scheduleMine()}},5000);

// ================= boot =================
(async()=>{
 applyAppearance();
 const g={v:PROTO,height:0,prev:'0'.repeat(64),ts:GEN_TS,miner:'genesis',txs:[],nonce:0};g.hash=await hdr(g,await rootOf([]));N.genesis=g;
 N.cu=window.claude&&typeof window.claude.use==='function'?window.claude.use:null;
 if(!N.cu){if(FB_URL){N.fb=true;N.db=true}else{N.db=null;if(N.mode==='live')N.mode='sandbox'}}
 if(!store.get('welcomed',false))welcomeDlg();
 await startMode(N.mode);
 if(N.fb)acctStart();
 if(N.cu){
  try{Promise.resolve(N.cu('assets')).then(a=>{N.assets=a||null;render()},()=>{})}catch(e){}
  try{Promise.resolve(N.cu('desktop')).then(setupDesktop,()=>{})}catch(e){}
  try{N.user=await N.cu('user')}catch(e){N.user=null}
  try{N.isOwner=!!(N.user&&await N.user.isOwner())}catch(e){N.isOwner=false}
  try{N.db=await N.cu('db')}catch(e){N.db=null}
  if(N.mode==='live')startMode('live');else render()}
})();
}
