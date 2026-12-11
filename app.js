{
/* ---------- constants ---------- */
const LS='ocheLive.state.v1';
const CLIENT=Math.random().toString(36).slice(2,10);
const IMPOSSIBLE=new Set([163,166,169,172,173,175,176,178,179]);
const QUICK=[0,26,41,45,60,81,85,100,140,180];
const tri=(a,b,c,vert)=>vert
  ?`<rect width="20" height="40" fill="${a}"/><rect x="20" width="20" height="40" fill="${b}"/><rect x="40" width="20" height="40" fill="${c}"/>`
  :`<rect width="60" height="14" fill="${a}"/><rect y="13.33" width="60" height="14" fill="${b}"/><rect y="26.66" width="60" height="13.34" fill="${c}"/>`;
const FLAGS={
  '':{n:'No flag',s:''},
  ENG:{n:'England',s:'<rect width="60" height="40" fill="#fff"/><rect x="25" width="10" height="40" fill="#ce1124"/><rect y="15" width="60" height="10" fill="#ce1124"/>'},
  SCO:{n:'Scotland',s:'<rect width="60" height="40" fill="#005eb8"/><path d="M0 0L60 40M60 0L0 40" stroke="#fff" stroke-width="7"/>'},
  WAL:{n:'Wales (simple)',s:'<rect width="60" height="20" fill="#fff"/><rect y="20" width="60" height="20" fill="#00b140"/>'},
  NIR:{n:'Northern Ireland (St Patrick)',s:'<rect width="60" height="40" fill="#fff"/><path d="M0 0L60 40M60 0L0 40" stroke="#c8102e" stroke-width="6"/>'},
  IRL:{n:'Ireland',s:tri('#169b62','#fff','#ff883e',1)},
  NED:{n:'Netherlands',s:tri('#ae1c28','#fff','#21468b')},
  BEL:{n:'Belgium',s:tri('#000','#fdda24','#ef3340',1)},
  GER:{n:'Germany',s:tri('#000','#dd0000','#ffce00')},
  AUT:{n:'Austria',s:tri('#ed2939','#fff','#ed2939')},
  POL:{n:'Poland',s:'<rect width="60" height="20" fill="#fff"/><rect y="20" width="60" height="20" fill="#dc143c"/>'},
  SWE:{n:'Sweden',s:'<rect width="60" height="40" fill="#006aa7"/><rect x="17" width="8" height="40" fill="#fecc00"/><rect y="16" width="60" height="8" fill="#fecc00"/>'},
  DEN:{n:'Denmark',s:'<rect width="60" height="40" fill="#c8102e"/><rect x="17" width="7" height="40" fill="#fff"/><rect y="16.5" width="60" height="7" fill="#fff"/>'},
  FRA:{n:'France',s:tri('#0055a4','#fff','#ef4135',1)},
  ITA:{n:'Italy',s:tri('#009246','#fff','#ce2b37',1)},
  LTU:{n:'Lithuania',s:tri('#fdb913','#006a44','#c1272d')},
  HUN:{n:'Hungary',s:tri('#ce2939','#fff','#477050')},
  JPN:{n:'Japan',s:'<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="12" fill="#bc002d"/>'},
  GBR:{n:'United Kingdom',s:'<rect width="60" height="40" fill="#012169"/><path d="M0 0L60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0L60 40M60 0L0 40" stroke="#c8102e" stroke-width="3"/><path d="M30 0V40M0 20H60" stroke="#fff" stroke-width="12"/><path d="M30 0V40M0 20H60" stroke="#c8102e" stroke-width="7"/>'},
  CZE:{n:'Czechia',s:'<rect width="60" height="20" fill="#fff"/><rect y="20" width="60" height="20" fill="#d7141a"/><path d="M0 0L30 20L0 40Z" fill="#11457e"/>'},
  FIN:{n:'Finland',s:'<rect width="60" height="40" fill="#fff"/><rect x="16" width="10" height="40" fill="#002f6c"/><rect y="15" width="60" height="10" fill="#002f6c"/>'},
  USA:{n:'USA',s:Array.from({length:13},(_,i)=>`<rect y="${(i*40/13).toFixed(2)}" width="60" height="${(40/13+.05).toFixed(2)}" fill="${i%2?'#fff':'#b22234'}"/>`).join('')+'<rect width="26" height="21.6" fill="#3c3b6e"/>'}
};
const flagSVG=c=>{
  const m=/^dc:([a-z]{2,4})$/.exec(c||''); // any other country: DartCounter's own flag picture
  if(m)return`<img src="https://app.dartcounter.net/assets/images/flags/rect/${m[1]}.png" alt="" style="width:100%;height:100%;object-fit:cover">`;
  return FLAGS[c]&&FLAGS[c].s?`<svg viewBox="0 0 60 40" preserveAspectRatio="none">${FLAGS[c].s}</svg>`:'';
};

/* ---------- checkout routes 2–170 ---------- */
const ROUTES=(()=>{
  const RANK={20:0,16:1,18:2,12:3,10:4,8:5,14:6,6:7,4:8,2:9,1:15};
  const dbl=[];for(let v=1;v<=20;v++)dbl.push({l:'D'+v,v:2*v,r:RANK[v]??12});dbl.push({l:'BULL',v:50,r:10});
  const setup=[];
  for(let v=20;v>=1;v--)setup.push({l:'T'+v,v:3*v,c:20-v});
  for(let v=20;v>=1;v--)setup.push({l:String(v),v,c:10+(20-v)*.4});
  setup.push({l:'25',v:25,c:14},{l:'BULL',v:50,c:16});
  for(let v=20;v>=1;v--)setup.push({l:'D'+v,v:2*v,c:15+(RANK[v]??12)});
  const cost={};setup.forEach(s=>{if(cost[s.l]==null)cost[s.l]=s.c});
  const b1=[],b2=[],b3=[];
  for(const d of dbl){const c=1000+d.r*3;if(!b1[d.v]||c<b1[d.v].c)b1[d.v]={c,d:[d.l]}}
  const ext=(prev,next)=>{for(let n=2;n<=170;n++)for(const s of setup){const r=n-s.v;if(r>=2&&prev[r]){const c=1000+s.c+prev[r].c;if(!next[n]||c<next[n].c)next[n]={c,d:[s.l,...prev[r].d]}}}};
  ext(b1,b2);ext(b2,b3);
  const out={};
  for(let n=2;n<=170;n++){
    const best=[b1[n],b2[n],b3[n]].filter(Boolean).sort((a,b)=>a.c-b.c)[0];
    if(best){const d=best.d.slice(),fin=d.pop();d.sort((a,b)=>cost[a]-cost[b]);out[n]={darts:best.d.length,route:[...d,fin]}}
  }
  return out;
})();

/* ---------- view + elements ---------- */
const qs=new URLSearchParams(location.search);
const VIEW=qs.get('view')||(/\/overlay\/?$/.test(location.pathname)?'overlay':/\/control\/?$/.test(location.pathname)?'control':'both');
document.body.classList.add('view-'+VIEW);
const $=id=>document.getElementById(id);
const stage=$('stage');
if(VIEW==='both')$('pvIn').appendChild(stage);
if(VIEW==='control'||VIEW==='cam')stage.remove();
const VERT=qs.get('layout')==='vertical'; // portrait 1080x1920 for Instagram / TikTok
const SW=VERT?1080:1920,SH=VERT?1920:1080;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- state ---------- */
function defaults(){return{players:[{name:'Player 1',flag:'ENG'},{name:'Player 2',flag:'NED'}],start:501,format:'legs',ftl:6,fts:3,lps:3,first:0,
  title:'',footer:'Live from the oche',brand:'OCHE LIVE',logo:'',pos:'br',scale:1,green:'#b9f227',dot:'#a43cff',anim:true,speed:'fast',lastTab:true,source:'auto',theme:'broadcast'}}
function newMatch(set,seq=0){
  return{settings:set,seq,thrower:set.first,legStarter:set.first,setStarter:set.first,winner:null,event:null,last:null,ui:{stats:false,hidden:false},
    players:set.players.map(()=>({rem:set.start,legs:0,sets:0,darts:0,scored:0,legDarts:0,t180:0,t140:0,t100:0,hiCo:0}))}
}
let state=newMatch(defaults());
let history=[];
let entry='';
let pending=null;

/* ---------- sync: extension | OBS WebSocket | server | local ---------- */
const HASH=new URLSearchParams(location.hash.slice(1));
const IS_EXT=location.protocol==='chrome-extension:';
const Sync={mode:'local',server:false,bc:null,obs:null,obsStatus:'',
  async init(){
    if(IS_EXT){this.mode='ext';
      try{const port=chrome.runtime.connect({name:'app'});setInterval(()=>{try{port.postMessage({ping:1})}catch(_){}},20000)}catch(_){}
      try{const r=await chrome.runtime.sendMessage({type:'getState'});this.obsStatus=r&&r.obs||'';this.cfg=r&&r.cfg||{};return r&&r.state}catch(e){return null}
    }
    if((VIEW==='overlay'||VIEW==='soon')&&(HASH.has('pw')||HASH.has('obs'))){this.mode='obs';
      try{const raw=localStorage.getItem(LS);if(raw)return JSON.parse(raw)}catch(e){}
      return null;
    }
    if(location.protocol.startsWith('http')){
      try{const r=await fetch('/api/state',{cache:'no-store'});
        if(r.ok&&r.headers.get('X-Darts-Server')){this.mode='server';this.server=true;const j=await r.json();return j.state}}catch(e){}
    }
    try{this.bc=new BroadcastChannel('oche-live')}catch(e){}
    try{const raw=localStorage.getItem(LS);if(raw)return JSON.parse(raw)}catch(e){}
    return null;
  },
  publish(s){s.from=CLIENT;
    if(this.mode==='ext'){try{chrome.runtime.sendMessage({type:'setState',state:s}).catch(()=>{})}catch(_){}return}
    const body=JSON.stringify(s);
    if(this.mode==='server'){fetch('/api/state',{method:'POST',headers:{'Content-Type':'application/json'},body}).catch(()=>toast('Lost connection to server'));return}
    try{localStorage.setItem(LS,body)}catch(e){}
    try{this.bc&&this.bc.postMessage(body)}catch(e){}
  },
  subscribe(cb,onStatus){
    if(this.mode==='ext'){chrome.runtime.onMessage.addListener(m=>{if(!m)return;if(m.type==='stateUpdate'&&m.state)cb(m.state);if(m.type==='obsStatus'){this.obsStatus=m.status;onStatus&&onStatus(m.status,m.detail)}});return}
    if(this.mode==='obs'){
      const c=new OBSClient({host:HASH.get('host')||'127.0.0.1',port:+(HASH.get('port')||4455),password:HASH.get('pw')||'',
        onEvent:d=>{if(d&&d.app==='oche-live'&&d.kind==='state'&&d.state){try{localStorage.setItem(LS,JSON.stringify(d.state))}catch(_){}cb(d.state)}},
        onStatus:st=>{this.obsStatus=st;onStatus&&onStatus(st);if(st==='connected')c.broadcast({app:'oche-live',kind:'hello'}).catch(()=>{})}});
      this.obs=c;c.connect();return}
    if(this.mode==='server'){const es=new EventSource('/api/events');es.onmessage=e=>{try{cb(JSON.parse(e.data))}catch(_){}};return}
    if(this.bc)this.bc.onmessage=e=>{try{cb(JSON.parse(e.data))}catch(_){}};
    addEventListener('storage',e=>{if(e.key===LS&&e.newValue){try{cb(JSON.parse(e.newValue))}catch(_){}}});
  }
};

/* ---------- game logic ---------- */
const P=()=>state.players[state.thrower];
const name=i=>state.settings.players[i].name||('Player '+(i+1));
const avg=p=>p.avgText||(p.darts?(p.scored/p.darts*3).toFixed(2):'0.00');
const nid=()=>++state.seq;

function act(fn){
  history.push(JSON.stringify(state));if(history.length>400)history.shift();
  fn();state.src='manual';entry='';save();render();
}
function save(){Sync.publish(state)}
function nextThrower(){state.thrower=1-state.thrower}
function tally(p,score){if(score===180)p.t180++;else if(score>=140)p.t140++;else if(score>=100)p.t100++}

function submit(score,opt={}){
  if(state.winner!=null)return toast('Match finished – start a rematch');
  score=Number(score);
  if(!Number.isInteger(score)||score<0||score>180)return toast('Enter a score from 0 to 180');
  if(IMPOSSIBLE.has(score))return toast(score+' isn’t possible with three darts');
  const i=state.thrower,p=P(),left=p.rem-score;
  if(left===0&&ROUTES[p.rem]){
    const min=ROUTES[p.rem].darts;
    if(!opt.darts&&min<3){askDarts(score,min);return}
    return act(()=>checkout(i,score,opt.darts||3));
  }
  if(left<2)return bust();
  act(()=>{
    p.rem=left;p.scored+=score;p.darts+=3;p.legDarts+=3;tally(p,score);
    state.last={id:nid(),player:i,value:score};
    if(score>=100)state.event={id:nid(),type:score===180?'180':'ton',player:i,value:score};
    nextThrower();
  });
}
function bust(){
  if(state.winner!=null)return;
  act(()=>{const i=state.thrower,p=P();p.darts+=3;p.legDarts+=3;
    state.last={id:nid(),player:i,value:'BUST',bust:true};
    state.event={id:nid(),type:'bust',player:i};nextThrower();});
}
function checkout(i,score,darts){
  const s=state.settings,p=state.players[i];
  p.scored+=score;p.darts+=darts;p.legDarts+=darts;tally(p,score);p.hiCo=Math.max(p.hiCo,score);p.rem=0;p.legs++;
  let type='leg';
  if(s.format==='sets'){
    if(p.legs>=s.lps){p.sets++;type='set';state.players.forEach(x=>x.legs=0);if(p.sets>=s.fts){type='match';state.winner=i}}
  }else if(p.legs>=s.ftl){type='match';state.winner=i}
  state.event={id:nid(),type,player:i,value:score,darts:p.legDarts,nine:s.start===501&&p.legDarts===9};
  state.last=null;
  if(state.winner==null){
    state.players.forEach(x=>{x.rem=s.start;x.legDarts=0});
    if(type==='set'){state.setStarter=1-state.setStarter;state.legStarter=state.setStarter}
    else state.legStarter=1-state.legStarter;
    state.thrower=state.legStarter;
  }
}
function undo(){
  if(!history.length)return toast('Nothing to undo');
  const seq=state.seq;state=JSON.parse(history.pop());state.seq=Math.max(state.seq,seq);entry='';save();render();
}

/* ---------- control UI ---------- */
function buildControls(){
  $('quick').innerHTML=QUICK.map(v=>`<button class="btn" data-q="${v}">${v===0?'No score':v}</button>`).join('');
  $('pad').innerHTML=[1,2,3,4,5,6,7,8,9,'⌫',0,'OK'].map(k=>`<button class="btn${k==='OK'?' go':''}" data-k="${k}">${k}</button>`).join('');
  const opts=Object.entries(FLAGS).map(([k,f])=>`<option value="${k}">${esc(f.n)}</option>`).join('');
  $('sF0').innerHTML=opts;$('sF1').innerHTML=opts;
  $('quick').onclick=e=>{const b=e.target.closest('[data-q]');if(b)submit(+b.dataset.q)};
  $('pad').onclick=e=>{const b=e.target.closest('[data-k]');if(b)key(b.dataset.k)};
  $('btnCo').onclick=()=>submit(P().rem);
  $('btnBust').onclick=bust;
  $('btnUndo').onclick=undo;
  $('btnRematch').onclick=()=>{act(()=>{state=newMatch(state.settings,state.seq)});history=[]};
  $('tStats').onchange=e=>{state.ui.stats=e.target.checked;save();render()};
  $('tHide').onchange=e=>{state.ui.hidden=e.target.checked;save();render()};
  $('mCancel').onclick=()=>{$('modal').classList.remove('on');pending=null};
  $('mOpts').onclick=e=>{const b=e.target.closest('[data-d]');if(!b||!pending)return;$('modal').classList.remove('on');const sc=pending;pending=null;submit(sc,{darts:+b.dataset.d})};
  document.addEventListener('keydown',e=>{
    if(e.target.closest('input,select,textarea')||e.ctrlKey&&e.key!=='z'||e.metaKey||e.altKey)return;
    if($('modal').classList.contains('on')){if(/^[123]$/.test(e.key)){const b=$('mOpts').querySelector(`[data-d="${e.key}"]`);if(b)b.click()}if(e.key==='Escape')$('mCancel').click();return}
    if(/^\d$/.test(e.key))key(e.key);
    else if(e.key==='Backspace'){key('⌫');e.preventDefault()}
    else if(e.key==='Enter'){key('OK');e.preventDefault()}
    else if(e.key.toLowerCase()==='u'||(e.ctrlKey&&e.key==='z'))undo();
    else if(e.key.toLowerCase()==='b')bust();
  });
  bindSettings();
}
function key(k){
  if(state.winner!=null)return;
  if(k==='⌫')entry=entry.slice(0,-1);
  else if(k==='OK'){if(entry==='')return toast('Type a score first');submit(+entry);return}
  else if(entry.length<3)entry=(entry+k).replace(/^0+(?=\d)/,'');
  renderControl();
}
function askDarts(score,min){
  pending=score;$('mT').textContent=`Checkout ${score}!`;
  $('mOpts').innerHTML=[1,2,3].map(d=>`<button class="btn${d===min?' go':''}" data-d="${d}" ${d<min?'disabled':''}>${d}</button>`).join('');
  $('modal').classList.add('on');
}
let toastT;function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200)}

function renderControl(){
  const s=state.settings,w=state.winner;
  $('pcs').innerHTML=state.players.map((p,i)=>{
    const on=w==null&&state.thrower===i,r=ROUTES[p.rem];
    const fmt=s.format==='sets'?`Sets ${p.sets} · Legs ${p.legs}`:`Legs ${p.legs}`;
    return`<div class="pc${on?' on':''}"><div class="n">${flagSVG(s.players[i].flag)}<span>${esc(name(i))}</span></div>
      <div class="r">${p.rem}</div><div class="co">${on&&r?r.route.join(' '):''}</div>
      <div class="m"><span>${fmt}</span><span>Avg ${avg(p)}</span></div></div>`}).join('');
  const dc=state.src==='dc'&&s.source!=='manual';$('dcNote').classList.toggle('on',dc);
  $('win').classList.toggle('on',w!=null&&!dc);$('scoring').style.display=(w!=null||dc)?'none':'grid';
  if(w!=null){$('winName').textContent=`🏆 ${name(w)} wins`;const a=state.players[w],b=state.players[1-w];
    $('winSub').textContent=s.format==='sets'?`${a.sets}–${b.sets} in sets`:`${a.legs}–${b.legs} in legs`}
  const p=P();
  $('entryL').innerHTML=`<b>${esc(name(state.thrower))} to throw</b>${p.rem} remaining`;
  $('entryV').textContent=entry||'0';
  $('btnCo').disabled=!ROUTES[p.rem];
  $('btnUndo').disabled=!history.length;
  $('tStats').checked=state.ui.stats;$('tHide').checked=state.ui.hidden;
}

/* ---------- settings ---------- */
const LIVE={sTheme:'theme',sSource:'source',sTitle:'title',sFoot:'footer',sBrand:'brand',sLogo:'logo',sPos:'pos',sScale:'scale',sGreen:'green',sDot:'dot',sSpeed:'speed'};
function fillSettings(){
  const s=state.settings,ae=document.activeElement;const setv=(id,v)=>{if($(id)!==ae)$(id).value=v};
  [0,1].forEach(i=>{const f=s.players[i].flag||'',sel=$('sF'+i);
    if(f&&![...sel.options].some(o=>o.value===f)){const o=document.createElement('option');o.value=f;o.textContent='From DartCounter ('+f.replace('dc:','').toUpperCase()+')';sel.appendChild(o)}
    setv('sN'+i,s.players[i].name);setv('sF'+i,f)});
  $('sStart').value=s.start;$('sFmt').value=s.format;$('sFTL').value=s.ftl;$('sFTS').value=s.fts;$('sLPS').value=s.lps;$('sFirst').value=s.first;
  for(const[id,k]of Object.entries(LIVE))setv(id,s[k]??'');
  $('sAnim').checked=s.anim;$('sLast').checked=s.lastTab;
}
function bindSettings(){
  const live=()=>{const s=state.settings;
    [0,1].forEach(i=>{s.players[i].name=$('sN'+i).value.trim();s.players[i].flag=$('sF'+i).value});
    for(const[id,k]of Object.entries(LIVE))s[k]=k==='scale'?+$(id).value:$(id).value.trim();
    s.anim=$('sAnim').checked;s.lastTab=$('sLast').checked;if(s.source==='manual')state.src='manual';save();render()};
  ['sN0','sN1','sF0','sF1','sAnim','sLast',...Object.keys(LIVE)].forEach(id=>$(id).addEventListener('input',live));
  let armed=0;
  $('btnNew').onclick=()=>{
    const busy=state.winner==null&&state.players.some(p=>p.darts>0);
    if(busy&&Date.now()-armed>3000){armed=Date.now();$('btnNew').textContent='Tap again to confirm';setTimeout(()=>$('btnNew').textContent='Start new match',3000);return}
    $('btnNew').textContent='Start new match';
    const s={...state.settings,players:state.settings.players.map(p=>({...p}))};
    const n=(id,lo,hi,d)=>{const v=parseInt($(id).value,10);return isNaN(v)?d:Math.min(hi,Math.max(lo,v))};
    s.start=+$('sStart').value;s.format=$('sFmt').value;s.ftl=n('sFTL',1,30,6);s.fts=n('sFTS',1,15,3);s.lps=n('sLPS',1,10,3);s.first=+$('sFirst').value;
    history=[];state=newMatch(s,state.seq);entry='';fillSettings();save();render();toast('New match started');
  };
}
function renderLinks(){
  const L=$('links');
  if(Sync.mode==='ext'){L.style.display='none';return}
  if(Sync.server){
    const o=location.origin;
    L.innerHTML=`<h3>Connected to your scoreboard server</h3>
      <p>OBS Browser Source (1920 × 1080): <code>${esc(o)}/overlay</code></p>
      <p>Phone or tablet scorer: <code>${esc(o)}/control</code> – from another device use the network address the server printed when it started.</p>
      <p>DartCounter: install the Oche Live extension in Chrome and play on <code>app.dartcounter.net</code>. Scores feed straight in.</p>`;
  }else{
    L.innerHTML=`<h3>Using it on stream</h3>
      <p>This page is a working preview. On stream, the Oche Live Chrome extension runs the scoreboard: it connects to OBS's built-in WebSocket server, adds the scoreboard to your scene in one click and follows your DartCounter match automatically.</p>`;
  }
}

/* ---------- overlay ---------- */
let seenEv=-1,seenLast=-1,firstPaint=true,lastT,fxT;
const GRID_THEMES=['broadcast','retro','neon','gold'];
const DEF_GREEN='#b9f227';
const HIST=[];
function buildOverlay(){
  stage.innerHTML=`<div class="wrap"><div class="sb" id="sb">
    <div class="st glass" id="st"></div>
    <div class="bn glass" id="bn"><div class="b"></div><div class="s"></div></div>
    <div class="fp" id="fp"></div>
    <div class="sbody">
    <div class="hd glass gr"><div class="h-title" id="hT"></div><div class="h-col h-sets">Sets</div><div class="h-col">Legs</div><div></div></div>
    ${[0,1].map(i=>`<div class="row gr" id="r${i}"><div class="co glass"></div><div class="nm"><span class="t"></span><span class="dot"></span><span class="flag"></span></div><div class="num c-sets"></div><div class="num c-legs"></div><div class="num sc"></div><div class="last"></div></div><div class="fs" id="fs${i}"></div>`).join('')}
    <div class="ft glass"><div class="tx" id="fT"></div><div class="brand" id="fB"></div></div>
    </div>
  </div><div class="alt" id="alt"></div></div><div class="fx" id="fx"></div>`;
}
// animation speed: Snappy runs every overlay animation and transition 1.7× faster
const RATE=()=>(state&&state.settings&&state.settings.speed==='normal')?1:1.7;
function speedUp(root){try{for(const a of root.getAnimations({subtree:true}))if(a.playbackRate!==RATE())a.playbackRate=RATE()}catch(_){}}
document.addEventListener('transitionrun',e=>speedUp(e.target));
document.addEventListener('animationstart',e=>speedUp(e.target));
function tween(el,val){
  const from=+el.dataset.v;el.dataset.v=val;cancelAnimationFrame(el._r);
  if(isNaN(from)||val>=from||!state.settings.anim){el.textContent=val;return}
  const t0=performance.now(),d=700/RATE();
  const step=t=>{const k=Math.min(1,(t-t0)/d),e=1-(1-k)**3;el.textContent=Math.round(from+(val-from)*e);if(k<1)el._r=requestAnimationFrame(step)};
  el._r=requestAnimationFrame(step);
}
function setText(el,v){v=String(v);if(el.textContent!==v)el.textContent=v}
function setHTML(el,html){if(el.dataset.k!==html){el.dataset.k=html;el.innerHTML=html}}
const pname=(set,i)=>set.players[i].name||('Player '+(i+1));
const headTitle=set=>set.title||set.dcTitle||(set.format==='sets'?`First to ${set.fts} Sets`:`First to ${set.ftl} Legs`);
// what the player in throw needs, if they're on a finish
function finishOf(s){
  if(s.winner!=null)return null;
  const i=s.thrower,p=s.players[i],r=ROUTES[p.rem];
  return r?{i,rem:p.rem,route:r.route,darts:r.darts,fish:p.rem===170}:null;
}
// crossed-out score history for the chalkboard
function trackHist(s){
  s.players.forEach((p,i)=>{
    const nm=pname(s.settings,i),h=HIST[i]||(HIST[i]={});
    if(h.legs!==p.legs||h.sets!==p.sets||h.name!==nm){Object.assign(h,{legs:p.legs,sets:p.sets,name:nm,list:[],cur:p.rem});return}
    if(p.rem<h.cur)h.list.push(h.cur);else if(p.rem>h.cur)h.list=[];
    h.cur=p.rem;
  });
}
function renderOverlay(s){
  if(!stage.isConnected)return;
  const set=s.settings,sb=stage.querySelector('#sb'),theme=set.theme||'broadcast';
  stage.className=`stage ${VERT?'vert':'p-'+(set.pos||'br')} t-${theme}`;
  if(set.green&&set.green.toLowerCase()!==DEF_GREEN)stage.style.setProperty('--g',set.green);else stage.style.removeProperty('--g');
  stage.style.setProperty('--dot',set.dot||'#a43cff');
  stage.querySelector('.wrap').style.setProperty('--s',set.scale||1);
  sb.classList.toggle('sets',set.format==='sets');
  sb.classList.toggle('off',!!s.ui.hidden);
  const alt=stage.querySelector('#alt');alt.style.display=s.ui.hidden?'none':'';
  trackHist(s);
  const fin=finishOf(s);
  if(GRID_THEMES.includes(theme))renderBoard(s,set,theme,fin);
  else setHTML(alt,theme==='minimal'?minimalHTML(s,set,fin):chalkHTML(s,set,fin));
  if(VERT)fitPortrait(set,theme);
  // stats card
  const st=stage.querySelector('#st');st.classList.toggle('on',!!s.ui.stats);
  if(s.ui.stats){const [a,b]=s.players;
    const rows=[['3-Dart Average',avg(a),avg(b)],['180s',a.t180,b.t180],['140+',a.t140,b.t140],['100+',a.t100,b.t100],['Highest Checkout',a.hiCo||'–',b.hiCo||'–']];
    setHTML(st,`<div class="r hr"><b>${esc(set.players[0].name)}</b><span>Match Stats</span><b>${esc(set.players[1].name)}</b></div>`+
      rows.map(r=>`<div class="r"><b>${r[1]}</b><span>${r[0]}</span><b>${r[2]}</b></div>`).join(''))}
  // events
  if(firstPaint){firstPaint=false;seenEv=s.event?s.event.id:-1;seenLast=s.last?s.last.id:-1;return}
  if(s.last&&s.last.id>seenLast){seenLast=s.last.id;if(set.lastTab&&GRID_THEMES.includes(theme))showLast(s.last)}
  if(s.event&&s.event.id>seenEv){seenEv=s.event.id;if(set.anim)playEvent(s,s.event)}
}
function fitPortrait(set,theme){
  const wrap=stage.querySelector('.wrap'),el=GRID_THEMES.includes(theme)?stage.querySelector('#sb'):stage.querySelector('#alt').firstElementChild;
  if(!el)return;
  const w=el.offsetWidth||660,room=GRID_THEMES.includes(theme)?820:1000; // leave room for the last-score tab on board themes
  const s=Math.min((set.scale||1)*1.4,room/w,292/(el.offsetHeight||200)); // fit the strip between the cameras
  wrap.style.setProperty('--s',s.toFixed(3));
  wrap.style.top=Math.round(1156-(el.offsetHeight||200)*s/2)+'px'; // middle of the strip between the two cameras
}
function renderBoard(s,set,theme,fin){
  setText(stage.querySelector('#hT'),headTitle(set));
  setText(stage.querySelector('#fT'),set.footer||'');
  const fb=stage.querySelector('#fB'),bk=set.logo+'|'+set.brand;
  if(fb.dataset.k!==bk){fb.dataset.k=bk;fb.innerHTML='';
    if(set.logo){const im=new Image();im.src=set.logo;im.alt='';im.onerror=()=>{fb.innerHTML='';if(set.brand){const sp=document.createElement('span');sp.textContent=set.brand;fb.appendChild(sp)}};fb.appendChild(im)}
    else if(set.brand){const sp=document.createElement('span');sp.textContent=set.brand;fb.appendChild(sp)}}
  s.players.forEach((p,i)=>{
    const row=stage.querySelector('#r'+i),on=s.winner==null&&s.thrower===i;
    row.classList.toggle('on',on);
    setText(row.querySelector('.t'),pname(set,i));
    const fl=row.querySelector('.flag');if(fl.dataset.f!==set.players[i].flag){fl.dataset.f=set.players[i].flag;fl.innerHTML=flagSVG(set.players[i].flag)}
    setText(row.querySelector('.c-sets'),p.sets);setText(row.querySelector('.c-legs'),p.legs);
    const sc=row.querySelector('.sc');if(+sc.dataset.v!==p.rem)tween(sc,p.rem);
    const mine=fin&&fin.i===i;
    // Broadcast: tab beside the row
    const co=row.querySelector('.co');
    if(mine)setHTML(co,fin.route.map(x=>`<span>${x}</span>`).join(''));
    co.classList.toggle('on',!!mine);co.classList.toggle('fish',!!(mine&&fin.fish));
    // Retro: strip under the row
    const fs=stage.querySelector('#fs'+i);
    if(mine)setHTML(fs,`<span>${esc(pname(set,i))} requires ${fin.rem}${fin.fish?' · the big fish':''}</span><i></i>${fin.route.map(x=>`<span>${x}</span>`).join('')}`);
    fs.classList.toggle('on',!!mine);fs.classList.toggle('fish',!!(mine&&fin.fish));
  });
  // Neon and Gold: panel above the board
  const fp=stage.querySelector('#fp'),showFp=!!fin&&!s.ui.stats;
  if(fin){
    const dart='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 21l9-9M12 12l3-1 6-6-4 0 0-4-6 6-1 3z"/></svg>';
    setHTML(fp,theme==='gold'
      ?`<em>${fin.fish?'The big fish':'Checkout'}<strong>${fin.rem}</strong></em><div>${fin.route.map(x=>`<span>${x}</span>`).join('')}</div>`
      :`<b>${fin.fish?'The big fish':fin.darts+'-dart finish'}</b>${fin.route.map(x=>`<span>${dart}${x}</span>`).join('')}`);
  }
  fp.classList.toggle('on',showFp);fp.classList.toggle('fish',!!(fin&&fin.fish));
}
function legDots(n,target,right){
  if(!target||target>9)return`<span class="mn-l">Legs ${n}</span>`;
  const d=Array.from({length:target},(_,k)=>`<i class="${(right?k>=target-n:k<n)?'f':''}"></i>`).join('');
  return`<span class="mn-d" aria-label="${n} of ${target}">${d}</span>`;
}
function minimalHTML(s,set,fin){
  const target=set.format==='sets'?set.fts:set.ftl;
  const side=i=>{
    const p=s.players[i],on=s.winner==null&&s.thrower===i,right=i===1;
    const marks=set.format==='sets'?`<span class="mn-l">Sets ${p.sets} · Legs ${p.legs}</span>`:legDots(p.legs,target,right);
    const who=`<div><span class="mn-n">${esc(pname(set,i))}</span>${marks}</div>`,flag=flagSVG(set.players[i].flag);
    return`<div class="mn-p ${right?'r':''} ${on?'':'off'}">${right?who+flag:flag+who}</div>`;
  };
  const score=i=>{const on=s.winner==null&&s.thrower===i,f=fin&&fin.i===i;
    return`<div class="mn-s ${on?'on':''}"><b>${s.players[i].rem}</b>${f?`<small class="${fin.fish?'fish':''}">${fin.route.join(' · ')}</small>`:''}</div>`};
  return`<div class="mn">${side(0)}${score(0)}<div class="mn-m"><span>${esc(headTitle(set))}</span><i></i><span>${esc(set.footer||set.brand||'')}</span></div>${score(1)}${side(1)}</div>`;
}
function chalkHTML(s,set,fin){
  const tally=n=>n?Array.from({length:Math.ceil(n/5)},(_,k)=>'I'.repeat(Math.min(5,n-k*5))).join(' '):'–';
  const col=i=>{
    const p=s.players[i],f=fin&&fin.i===i,h=(HIST[i]&&HIST[i].list||[]).slice(-4);
    const marks=set.format==='sets'?`S${p.sets} · ${tally(p.legs)}`:tally(p.legs);
    return`<div class="ck-p"><div class="ck-n"><span>${esc(pname(set,i))}</span><span>${marks}</span></div>
      <div class="ck-o">${h.join(' · ')}</div>
      <div class="ck-s"><b>${p.rem}</b>${f?`<svg viewBox="0 0 124 68" aria-hidden="true"><ellipse cx="50" cy="34" rx="46" ry="28" fill="none" stroke="${fin.fish?'#f6dc8e':'#ffe98a'}" stroke-width="3.5"/></svg><em>${fin.route.join(' → ')}</em>`:''}</div></div>`;
  };
  return`<div class="ck"><div class="ck-in"><div class="ck-h"><span>${esc(headTitle(set))}</span><span>legs</span></div>
    <div class="ck-g">${col(0)}<i></i>${col(1)}</div><div class="ck-f">${esc(set.footer||'')}</div></div></div>`;
}
function showLast(l){
  stage.querySelectorAll('.last').forEach(e=>e.classList.remove('on'));
  const el=stage.querySelector('#r'+l.player+' .last');el.textContent=l.value;el.classList.toggle('bust',!!l.bust);
  void el.offsetWidth;el.classList.add('on');clearTimeout(lastT);lastT=setTimeout(()=>el.classList.remove('on'),RATE()>1?2800:3500);
}
// whole-screen moments
function fx(html,ms,cls=''){
  const box=stage.querySelector('#fx');clearTimeout(fxT);
  box.innerHTML=`<div class="${cls}" style="--d:${ms}ms">${html}</div>`;speedUp(box);
  fxT=setTimeout(()=>{box.innerHTML=''},ms/RATE()+50);
}
const FISH='<svg class="fx-fish" viewBox="0 0 64 32" aria-hidden="true"><path d="M4 16C14 4 34 2 46 16C34 30 14 28 4 16Z" fill="#f6dc8e"/><path d="M46 16L60 6V26Z" fill="#c9a24d"/><circle cx="14" cy="14" r="2.5" fill="#100e09"/></svg>';
function confetti(n){
  const cols=['#b9f227','#ff3df2','#19f0ff','#f6dc8e','#ffffff'];
  return Array.from({length:n},(_,k)=>`<i class="fx-conf" style="left:${(k*97)%100}%;background:${cols[k%5]};animation-duration:${2.4+(k*37%20)/10}s;animation-delay:${(k*53%30)/10}s"></i>`).join('');
}
function playEvent(s,ev){
  const set=s.settings,theme=set.theme||'broadcast',grid=GRID_THEMES.includes(theme);
  const nm=esc(pname(set,ev.player)),sb=stage.querySelector('#sb');
  const banner=(k,b,sub,ms)=>{const bn=stage.querySelector('#bn');bn.className='bn glass '+k;
    bn.querySelector('.b').textContent=b;bn.querySelector('.s').textContent=sub;
    bn.style.setProperty('--d',ms+'ms');void bn.offsetWidth;bn.classList.add('play')};
  const flash=()=>{sb.classList.remove('flash');void sb.offsetWidth;sb.classList.add('flash')};
  clearTimeout(fxT);stage.querySelector('#fx').innerHTML=''; // a new moment replaces the last one
  switch(ev.type){
    case '180':
      flash();
      return fx(`<div class="fx-rays"></div><div class="fx-big">180</div><div class="fx-sub">One hundred and eighty · ${nm}</div>`,3800,'fx-glow');
    case 'ton':{
      const sub=(ev.value>=140?'Ton-forty plus · ':'Ton plus · ')+pname(set,ev.player);
      if(grid)return banner('kton',ev.value,sub,2600);
      return fx(`<div class="fx-pill">${ev.value} <span style="font-weight:600;font-size:34px;opacity:.8">${nm}</span></div>`,2600);
    }
    case 'bust':
      if(grid){sb.classList.remove('bust');void sb.offsetWidth;sb.classList.add('bust');return banner('kbust','BUST',pname(set,ev.player),2200)}
      {const a=stage.querySelector('#alt');a.classList.remove('shake');void a.offsetWidth;a.classList.add('shake')}
      return fx(`<div class="fx-pill bust">BUST <span style="font-weight:600;font-size:34px;color:#fff;opacity:.8">${nm}</span></div>`,2400);
    case 'leg': case 'set': case 'match':{
      if(ev.nine)return fx(`<div class="fx-pips">${'<i></i>'.repeat(9).replace(/<i><\/i>/g,(m,o)=>`<i style="animation-delay:${(o/7)*0.3}s"></i>`)}</div><div class="fx-big fx-perfect" style="animation-delay:2.8s,0s">PERFECT LEG</div><div class="fx-sub" style="animation-delay:3.2s">Nine-darter · ${nm}</div>`,7500,'fx-glow');
      if(ev.type==='match'){
        const P=s.players[ev.player],O=s.players[1-ev.player],score=set.format==='sets'?`${P.sets} – ${O.sets}`:`${P.legs} – ${O.legs}`;
        return fx(`${confetti(48)}<div class="fx-card"><small>Winner</small><strong>${nm}</strong><span>${score}</span><p>Avg ${avg(P)} · 180s ${P.t180} · High checkout ${P.hiCo||'–'}</p></div>`,9000);
      }
      if(ev.value===170)return fx(`${FISH}<div class="fx-big">170</div><div class="fx-sub">The big fish · ${nm}</div>`,5200,'fx-gold');
      return fx(`<div class="fx-band"><div class="fx-gs">GAME SHOT</div><div class="fx-l1">and the ${ev.type} · ${nm}</div><div class="fx-l2">${ev.value} checkout</div></div>`,4200);
    }
  }
}

/* ---------- preview scaling ---------- */
function fitPreview(){const box=$('pvIn');const k=box.clientWidth/1920;stage.style.transform=`scale(${k})`;box.style.height=(1080*k)+'px'}
function fitOverlay(){const k=Math.min(innerWidth/SW,innerHeight/SH);stage.style.transform=k===1?'':`scale(${k})`}

function render(){if(VIEW!=='overlay')renderControl();if(VIEW!=='control')renderOverlay(state)}

/* ---------- OBS settings (extension) ---------- */
const OBS_TEXT={connected:['live','Connected to OBS'],connecting:['','Connecting to OBS…'],offline:['','OBS not found – is OBS open with the WebSocket server on?'],
  'wrong-password':['bad','OBS rejected the password'],'needs-password':['bad','OBS needs the WebSocket password'],disabled:['','OBS link off'],'':['','']};
function showObs(st,detail){
  const t=OBS_TEXT[st]||['',st];
  $('conn').className='conn '+(t[0]==='live'?'live':'');$('conn').querySelector('span').textContent=t[1]||'Not connected to OBS';
  if($('oStatus')){$('oStatus').textContent=detail||t[1];$('oStatus').className='ostat '+t[0]}
  if($('btnSetup'))$('btnSetup').disabled=st!=='connected';
}
function bindObs(){
  $('obsCard').style.display='';
  const c=Sync.cfg||{};$('oPort').value=c.port||4455;$('oPw').value=c.password||'';$('oUrl').value=c.overlayUrl||'';
  $('btnObs').onclick=async()=>{
    const cfg={port:+$('oPort').value||4455,password:$('oPw').value,overlayUrl:$('oUrl').value.trim()};
    showObs('connecting');try{await chrome.runtime.sendMessage({type:'setCfg',cfg})}catch(_){}
  };
  $('btnSetup').onclick=async()=>{
    $('btnSetup').disabled=true;
    try{const r=await chrome.runtime.sendMessage({type:'setupOBS'});
      if(r&&r.ok){toast('Scoreboard added to “'+r.scene+'” in OBS');showObs('connected','Scoreboard added to the “'+r.scene+'” scene')}
      else toast((r&&r.error)||'Could not set up OBS')}
    catch(e){toast('Could not set up OBS')}
    $('btnSetup').disabled=Sync.obsStatus!=='connected';
  };
  showObs(Sync.obsStatus);
}
function overlayHint(st){
  const h=stage.querySelector('#ovHint');if(!h)return;
  if(st==='connected'){h.remove();return}
  const msg={'wrong-password':'Oche Live: OBS rejected the WebSocket password – click “Add scoreboard to OBS” in the extension again.',
    'needs-password':'Oche Live: OBS needs a WebSocket password – set it in the extension.'}[st]||'Oche Live: waiting for OBS WebSocket (Tools → WebSocket Server Settings → Enable).';
  h.textContent=msg;
}

/* ---------- camera page (a DartCounter feed inside OBS) ---------- */
function camView(){
  const which=qs.get('cam')==='player'?'player':'board',rid=Math.random().toString(36).slice(2,12);
  // the whole picture, fitted without cropping, over a blurred copy that fills the widescreen edges
  const mk=c=>{const e=document.createElement('video');e.className=c;e.autoplay=true;e.muted=true;e.playsInline=true;document.body.appendChild(e);return e};
  const bg=mk('camv bg'),v=mk('camv');
  const show=st=>{v.srcObject=st;bg.srcObject=st;if(st){v.play().catch(()=>{});bg.play().catch(()=>{})}};
  let pc=null,live=false,helloT;
  const c=new OBSClient({host:HASH.get('host')||'127.0.0.1',port:+(HASH.get('port')||4455),password:HASH.get('pw')||'',
    onStatus:st=>{if(st==='connected')hello()},
    onEvent:async d=>{
      if(!d||d.app!=='oche-live'||d.kind!=='rtc'||d.rid!==rid)return;
      if(d.type==='offer'){
        try{pc&&pc.close()}catch(_){}
        pc=new RTCPeerConnection({iceServers:[]});
        pc.ontrack=e=>show(e.streams[0]||new MediaStream([e.track]));
        pc.onicecandidate=e=>{if(e.candidate)c.broadcast({app:'oche-live',kind:'rtc-up',rid,type:'ice',cand:e.candidate.toJSON()}).catch(()=>{})};
        pc.onconnectionstatechange=()=>{live=pc.connectionState==='connected';if(['failed','disconnected','closed'].includes(pc.connectionState)){show(null);later(2000)}};
        await pc.setRemoteDescription(d.sdp);await pc.setLocalDescription(await pc.createAnswer());
        c.broadcast({app:'oche-live',kind:'rtc-up',rid,type:'answer',sdp:pc.localDescription.toJSON()}).catch(()=>{});
      }else if(d.type==='ice'&&pc)pc.addIceCandidate(d.cand).catch(()=>{});
      else if(d.type==='nostream'||d.type==='blocked'){show(null);later(4000)}
    }});
  function later(ms){clearTimeout(helloT);helloT=setTimeout(hello,ms)}
  // watchdog: if the picture stops moving for 4 seconds, ask for a fresh connection
  let lastFrame=performance.now();
  const onFrame=()=>{lastFrame=performance.now();v.requestVideoFrameCallback(onFrame)};
  if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(onFrame);
  setInterval(()=>{if(live&&v.srcObject&&performance.now()-lastFrame>4000){live=false;lastFrame=performance.now();hello()}},1000);
  function hello(){if(live)return;c.broadcast({app:'oche-live',kind:'cam-hello',cam:which,rid}).catch(()=>{});later(5000)}
  c.connect();
}
/* ---------- starting soon screen ---------- */
function renderSoon(s){
  const set=s.settings,theme=set.theme||'broadcast';
  stage.className=`stage t-${theme}${VERT?' vert':''}`;
  const p=i=>`<span>${flagSVG(set.players[i].flag)}${esc(set.players[i].name||('Player '+(i+1)))}</span>`;
  const html=`<div class="soon"><p>${esc(set.footer||'')}</p><h1>STARTING SOON</h1><div class="vs">${p(0)}<i>v</i>${p(1)}</div><p>${esc(headTitle(set))}</p><div class="dots"><b></b><b></b><b></b></div></div>`;
  if(stage.dataset.k!==html){stage.dataset.k=html;stage.innerHTML=html}
}
/* ---------- cameras & scenes controls (extension page) ---------- */
function bindCams(){
  $('camCard').style.display='';
  const ask=m=>chrome.runtime.sendMessage(m).catch(()=>null);
  const st=t=>{$('camStatus').textContent=t||''};
  let loaded=false;
  async function load(){
    const r=await ask({type:'listCams'});if(!r||!r.items)return;
    const opts=r.items.map(i=>`<option value="${esc(i.value)}">${esc(i.label)}</option>`).join('');
    $('cBoard').innerHTML=opts;$('cPlayer').innerHTML=opts;
    $('cBoard').value=r.cams.board;$('cPlayer').value=r.cams.player;
    $('cAuto').checked=r.cams.auto;$('cZoom').checked=r.cams.zoom!==false;$('cSeg').checked=r.cams.seg!==false;$('cReplay').checked=r.cams.replays;$('cDc').checked=r.cams.dcCams!==false;$('cSpec').checked=!!r.cams.spectate;$('cFormat').value=r.cams.portrait?'portrait':'landscape';
    $('phones').innerHTML=r.phones.map(ph=>{
      let svg='';try{const q=qrcode(0,'M');q.addData(ph.push);q.make();svg=q.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(_){}
      return`<div class="phone"><div class="qr">${svg}</div><div><b>Phone camera ${ph.n}</b><a href="${esc(ph.push)}" target="_blank" rel="noopener">${esc(ph.push)}</a></div></div>`}).join('');
    st(r.note||'');loaded=true;
  }
  const save=()=>loaded?ask({type:'setCams',cams:{board:$('cBoard').value,player:$('cPlayer').value,auto:$('cAuto').checked,zoom:$('cZoom').checked,seg:$('cSeg').checked,replays:$('cReplay').checked,dcCams:$('cDc').checked,spectate:$('cSpec').checked}}):Promise.resolve();
  ['cBoard','cPlayer','cAuto','cZoom','cSeg','cReplay','cDc','cSpec'].forEach(id=>$(id).addEventListener('change',save));
  $('btnCamList').onclick=()=>load();
  $('btnBoard').onclick=async()=>{
    const msg=$('boardMsg');msg.textContent='Looking at the board camera…';$('btnBoard').disabled=true;
    const r=await ask({type:'checkBoard'});$('btnBoard').disabled=false;
    if(!r||!r.ok){msg.textContent=(r&&r.error)||'Not connected to OBS';return}
    const cv=$('boardView'),im=new Image();
    im.onload=()=>{cv.width=r.w;cv.height=r.h;const g=cv.getContext('2d');g.drawImage(im,0,0);cv.style.display='block';
      const u=r.w/640;if(r.rings){g.lineWidth=2*u;r.rings.forEach((ring,i)=>{g.strokeStyle=i<2?'#19f0ff':i<4?'#ff3df2':'#b9f227';g.beginPath();ring.forEach((p,j)=>j?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke()});
        g.font=`bold ${15*u}px sans-serif`;g.textAlign='center';g.textBaseline='middle';
        r.nums.forEach(p=>{g.fillStyle='rgba(0,0,0,.65)';g.beginPath();g.arc(p.x,p.y,12*u,0,7);g.fill();g.fillStyle=p.n===20?'#b9f227':'#fff';g.fillText(p.n,p.x,p.y)});
        g.strokeStyle='#b9f227';g.lineWidth=3*u;g.beginPath();g.arc(r.d20.x,r.d20.y,14*u,0,7);g.stroke()}};
    im.src=r.img;
    msg.textContent=r.found?'Board found. The numbers should sit over the real ones; double 20 is circled.':'Couldn\'t find the board clearly ('+(r.why||'')+'). The camera needs to see the whole board with the red and green rings. Close-ups get the normal zoom instead.';
  };
  $('btnFormat').onclick=async()=>{
    const portrait=$('cFormat').value==='portrait';
    $('btnFormat').disabled=true;if(!loaded)await load();await save();st(portrait?'Switching OBS to portrait 1080×1920…':'Switching OBS to landscape 1920×1080…');
    const r=await ask({type:'setOrientation',portrait});$('btnFormat').disabled=false;
    if(r&&r.ok){st(portrait?`OBS is now portrait with ${r.scenes} portrait scenes. Add your Instagram or TikTok stream key in OBS → Settings → Stream.`:`OBS is back to landscape with ${r.scenes} scenes.`);toast(portrait?'Portrait mode on':'Landscape mode on')}
    else st((r&&r.error)||'Could not change format');
  };
  $('btnScenes').onclick=async()=>{
    $('btnScenes').disabled=true;if(!loaded)await load();st('Building scenes in OBS…');await save();
    const r=await ask({type:'buildScenes'});$('btnScenes').disabled=false;
    if(r&&r.ok){st(`Done: ${r.scenes} scenes added to OBS. ${r.replayNote||''}`);toast('Scenes built in OBS')}else st('Could not build scenes: '+((r&&r.error)||'not connected to OBS'));
  };
  $('sceneBtns').onclick=async e=>{const b=e.target.closest('[data-k]');if(!b)return;await ask({type:'switchScene',key:b.dataset.k});tick()};
  chrome.runtime.onMessage.addListener(m=>{if(m&&m.type==='camStatus')st(m.text);if(m&&m.type==='obsStatus'&&m.status==='connected'&&!loaded)load()});
  const NAMES={board:'Oche Live · Board',duo:'Oche Live · Board + Player',split:'Oche Live · Split',player:'Oche Live · Player',zoom:'Oche Live · Board Zoom',soon:'Oche Live · Starting Soon'};
  async function tick(){
    if(document.hidden||Sync.obsStatus!=='connected')return;
    if(!loaded)load();
    const r=await ask({type:'preview'});
    if(r&&r.ok){$('obsPrev').src=r.img;$('prevLabel').textContent=r.scene+(r.paused?' · auto switching paused for a minute':'');
      document.querySelectorAll('#sceneBtns [data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k==='auto'?!r.paused:(r.key?b.dataset.k===r.key:NAMES[b.dataset.k]===r.scene)))}
  }
  setInterval(tick,1500);tick();
}

/* ---------- boot ---------- */
(async()=>{
  if(VIEW==='cam')return camView();
  if(VIEW!=='control'&&VIEW!=='soon')buildOverlay();
  const saved=await Sync.init();
  if(saved&&saved.players&&saved.settings){state=saved;state.settings={...defaults(),...saved.settings}}
  $('conn').classList.toggle('live',Sync.server);
  $('conn').querySelector('span').textContent=Sync.server?'Live sync to server':'Local mode';
  if(VIEW==='soon'){
    fitOverlay();addEventListener('resize',fitOverlay);
    renderSoon(state);Sync.subscribe(s=>{state=s;state.settings={...defaults(),...s.settings};renderSoon(state)});return;
  }
  if(VIEW==='overlay'){
    fitOverlay();addEventListener('resize',fitOverlay);
    if(Sync.mode==='obs'){const h=document.createElement('div');h.id='ovHint';h.className='ovhint';stage.appendChild(h);
      setTimeout(()=>{if(Sync.obsStatus!=='connected')overlayHint(Sync.obsStatus)},4000)}
    renderOverlay(state);Sync.subscribe(s=>{state=s;renderOverlay(s)},st=>{if(st==='connected'||stage.querySelector('#ovHint')?.textContent)overlayHint(st)});return;
  }
  buildControls();fillSettings();renderLinks();
  if(Sync.mode==='ext'){bindObs();bindCams()}
  if(Sync.mode==='server'||Sync.mode==='ext')Sync.subscribe(s=>{if(s.from===CLIENT||!s.settings)return;state=s;state.settings={...defaults(),...s.settings};history=[];render();fillSettings()},showObs);
  if(VIEW==='both'){const ro=new ResizeObserver(fitPreview);ro.observe($('pvIn'));fitPreview()}
  render();
})();
}
