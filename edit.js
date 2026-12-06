// Düzenleme modu: sol alttaki "Düzenle" düğmesi, Shift+E ya da adres sonuna #duzenle.
// Büyük bloklar (logo, panel, izometrik...) ve her parça (butonlar, başlıklar, yazılar, numaralar) ayrı ayrı taşınır/boyutlanır.
(function(){
var PAGE=location.pathname.split('/').pop()||'index.html', KEY='yaren_lay_'+PAGE;
// Bloklar: konum + genişlik (eski sistem)
var SEL={'.title':'Logo','#pn':'Yazı paneli','#iso':'İzometrik','#gal':'Görseller','#fitd':'Fitting day','#mood':'Moodboard','#clk3':'Saat','.corner.tl':'Logolar','a.f[href^="rare"]':'Rare Works görseli','a.f[href^="fashion"]':'Fashionworks görseli','a.f[href^="shoreline"]':'Shoreline görseli','#obj3':'Taş'};
// Parçalar: her eşleşen öğe ayrı (kaydırma + ölçek)
var PARTS=[
 ['.rw .l2','About butonu'],['#ctBtn','Contact butonu'],['.sg','Yaren yazısı'],['.yw>img.yl','Harf'],
 ['a.f>b','Numara'],['i.pl','Artı işareti'],
 ['.nav','All projects butonu'],['.cn','Contact butonu'],['.cap','Alt yazı'],
 ['#pn .m','Kat / m² yazısı'],['#pn .h','Başlık'],['#pn p','Açıklama'],['#pn .meta','Yazı'],['#pn .fx','Mobilya görseli'],
 ['#mag','Büyüteç butonu'],['#isoc','İzometrik yazısı'],['#mood>span','Moodboard yazısı'],['#fitd>span','Fitting yazısı'],
 ['#drs>*','Çekmece'],['#midt','Orta yazı'],['.lng','Dil butonu'],['.lang','Dil butonu']
];
var BASE=window.YAREN_LAYOUT||{};
function FK(){var g=window.selG;return (PAGE!=='index.html'&&g)?KEY+'@'+g:KEY}
function rd(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function load(){var k=FK(),v=rd(k);if(v||k===KEY)return v;var last=null;try{last=localStorage.getItem(KEY+'@last')}catch(e){}return (last&&rd(KEY+'@'+last))||rd(KEY)}
var HK=KEY+'_h';function hist(){try{return JSON.parse(sessionStorage.getItem(HK)||'[]')}catch(e){return[]}}function setHist(h){try{sessionStorage.setItem(HK,JSON.stringify(h.slice(-60)))}catch(e){}}
function freeze(d){if(!desk()||PAGE==='index.html'||PAGE==='')return d;var bd=document.getElementById('bd');if(bd&&!d['.bd']){var r=bd.getBoundingClientRect();if(r.width>50)d['.bd']={w:+(r.width/innerWidth*100).toFixed(3),l:+(r.left/innerWidth*100).toFixed(3),t:+(r.top/innerHeight*100).toFixed(3)}}
 for(var s in SEL){if(d[s]||/^a\.f|#obj3|#clk3$/.test(s))continue;var e=document.querySelector(s);if(!e)continue;var cs=getComputedStyle(e);if(cs.display==='none')continue;var q=e.getBoundingClientRect();if(q.width<4||q.height<4)continue;var v={left:vw(q.left),top:vh(q.top),width:vw(q.width)};if(/iso|gal/.test(s))v.height=vh(q.height);d[s]=v}return d}
function save(d){d=freeze(d);var k=FK();try{var h=hist();h.push([k,localStorage.getItem(k)]);setHist(h);localStorage.setItem(k,JSON.stringify(d));try{localStorage.setItem(KEY+'#ts',String(Date.now()))}catch(e){}pushDb();if(k!==KEY){var shn=rd(SHK)||{},ch=false;for(var q in d)if(SHARED.test(q)){shn[q]=d[q];ch=true}if(ch)localStorage.setItem(SHK,JSON.stringify(shn))}if(k!==KEY)localStorage.setItem(KEY+'@last',window.selG)}catch(e){}}
function undo(){var h=hist();if(!h.length){msg('Geri alınacak bir şey yok');return}var it=h.pop();setHist(h);var k=Array.isArray(it)?it[0]:KEY,prev=Array.isArray(it)?it[1]:it;try{if(prev==null)localStorage.removeItem(k);else localStorage.setItem(k,prev);localStorage.setItem(KEY+'#ts',String(Date.now()))}catch(e){}pushDb();location.hash='duzenle';setTimeout(function(){location.reload()},1400)}
var SHK=KEY+'@shared',SHARED=/^#drs|^~#drs|^\.title$|^\.bd$/;
function cur(){var d={};for(var k in BASE)d[k]=BASE[k];var l=load();if(l)for(var k2 in l)d[k2]=l[k2];var sh=rd(SHK);if(!sh){var lastF=null;try{lastF=localStorage.getItem(KEY+'@last')}catch(e){}var src=(lastF&&rd(KEY+'@'+lastF))||l;if(src){sh={};for(var q in src)if(SHARED.test(q))sh[q]=src[q];try{localStorage.setItem(SHK,JSON.stringify(sh))}catch(e){}}}if(sh){var ff=rd(KEY+'@f'),ch2=false;['.title','.bd'].forEach(function(q){if(!sh[q]){var v=(ff&&ff[q])||(l&&l[q]);if(v){sh[q]=v;ch2=true}}});if(ch2)try{localStorage.setItem(SHK,JSON.stringify(sh))}catch(e){}}
 if(sh)for(var q2 in sh)d[q2]=sh[q2];delete d['#drs'];
 for(var k3 in d){var m=/^~(.+)\|(.*)$/.exec(k3);if(m&&SAME.test(m[1])&&m[2].charAt(0)!=='#'){var ik='~'+m[1]+'|#0';if(!(l&&l[ik])&&!(BASE[ik]))d[ik]=d[k3]}}return d}
function put(e,v){['left','top','width','height'].forEach(function(k){if(v[k]!=null)e.style.setProperty(k,v[k],'important')});e.style.setProperty('right','auto','important');if(v.height!=null)e.style.setProperty('bottom','auto','important')}
function desk(){return innerWidth>820}
// parça anahtarı: seçici + yazısı (yoksa sırası)
var SAME=/^#pn |^#isoc|^#mag|^#midt|^#drs>/;
function pkey(sel,e,i){if(SAME.test(sel))return '~'+sel+'|#'+i;var t=(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,28);if(!t){var im=e.querySelector&&e.querySelector('img');t=(e.getAttribute('src')||(im&&im.getAttribute('src'))||'').split('/').pop().split('?')[0]}return '~'+sel+'|'+(t||i)}
function eachPart(fn){PARTS.forEach(function(p){var els=document.querySelectorAll(p[0]);for(var i=0;i<els.length;i++){var e=els[i];if(e.closest('#yedbar'))continue;fn(e,pkey(p[0],e,i),p[1],p[0])}})}
var TXTSEL=/^~?(#pn |#midt|#isoc)/;
function setW(e,w){if(w){e.style.setProperty('max-width',w,'important');e.style.setProperty('width',w,'important')}else{e.style.removeProperty('max-width');e.style.removeProperty('width')}}
function setPart(e,v){setW(e,v&&v.w);var x=v&&v.x||'0px',y=v&&v.y||'0px',s=v&&v.s||1;var tr=(x==='0px'&&y==='0px')?'':x+' '+y,sc=s==1?'':String(s);
 [e].concat(e.matches&&e.matches('img.yl')&&e.nextElementSibling&&e.nextElementSibling.classList.contains('ysh')?[e.nextElementSibling]:[]).forEach(function(t){t.style.translate=tr;t.style.scale=sc;if(sc)t.style.transformOrigin=t.matches('#drs>*')?'100% 100%':'0 0'})}
var applying=false;
(function(){if(PAGE!=='rare33.html')return;try{if(localStorage.getItem(KEY+'#t3'))return;Object.keys(localStorage).forEach(function(k){if(k===KEY||k.indexOf(KEY+'@')===0){var v=rd(k);if(v&&typeof v==='object'&&v['.title']){delete v['.title'];localStorage.setItem(k,JSON.stringify(v))}}});localStorage.setItem(KEY+'#t3','1')}catch(e){}})();
(function(){var S=window.YAREN_SEED;if(!S||!S.o)return;var lt=0;try{lt=+localStorage.getItem(KEY+'#ts')||0}catch(e){}if(lt>=S.ts)return;try{Object.keys(localStorage).forEach(function(k){if(k===KEY||k.indexOf(KEY+'@')===0)localStorage.removeItem(k)});for(var kk in S.o){if(kk==='#ts')continue;var val=S.o[kk];if(val==null)continue;localStorage.setItem(kk==='_'?KEY:KEY+kk,val)}localStorage.setItem(KEY+'#ts',String(S.ts));localStorage.setItem(KEY+'#t3','1');window.__seeded=1}catch(e){}})();
(function(){if(PAGE!=='fashion15.html')return;try{if(localStorage.getItem(KEY+'#up1'))return;var ch=false;Object.keys(localStorage).forEach(function(k){if(!(k===KEY||k.indexOf(KEY+'@')===0))return;var v=rd(k);if(!v||typeof v!=='object')return;for(var q in v){var o=v[q];if(!o||typeof o!=='object')continue;if(q==='.bd'&&typeof o.t==='number'){o.t=+(o.t-6).toFixed(3);ch=true}else if(q.charAt(0)!=='~'&&typeof o.top==='string'&&/vh$/.test(o.top)){o.top=(parseFloat(o.top)-6).toFixed(2)+'vh';ch=true}}localStorage.setItem(k,JSON.stringify(v))});localStorage.setItem(KEY+'#up1','1');if(ch){localStorage.setItem(KEY+'#ts',String(Date.now()));window.__seeded=1}}catch(e){}})();
var APPLIED=[],LASTK=null;
function clearApplied(){APPLIED.forEach(function(e){['left','top','width','height','right','bottom'].forEach(function(k){e.style.removeProperty(k)})});APPLIED=[];eachPart(function(e){e.style.translate='';e.style.scale=''})}
function apply(){if(!desk())return;applying=true;var k=FK();if(LASTK!==null&&LASTK!==k)clearApplied();LASTK=k;var d=cur();window.__lay=d;
 if(d['.bd']){var drx=document.getElementById('drs');if(drx){drx.style.removeProperty('top');drx.style.removeProperty('bottom')}}
 if(d['.bd']){var bd=document.getElementById('bd');if(bd){var r=bd.getBoundingClientRect(),asp=r.width?r.height/r.width:.75,W=d['.bd'].w/100*innerWidth;bd.style.width=W+'px';bd.style.height=W*asp+'px';bd.style.left=d['.bd'].l/100*innerWidth+'px';bd.style.top=d['.bd'].t/100*innerHeight+'px';if(typeof rep==='function')try{rep()}catch(e){}}}
 for(var s in d){if(s.charAt(0)==='~'||s==='.bd')continue;var e=document.querySelector(s);if(e){put(e,d[s]);if(APPLIED.indexOf(e)<0)APPLIED.push(e)}}
 eachPart(function(e,k){if(d[k])setPart(e,d[k])});applying=false}
apply();addEventListener('load',apply);
// panel yazıları değişince (kat seçilince) yeniden uygula
function ours(n){return n.nodeType!==1||n instanceof SVGElement||/^yed/.test(n.id||'')||/\byed/.test(n.className||'')}
var mo=new MutationObserver(function(ms){if(applying)return;var real=ms.some(function(m){return !(m.target.id==='yedbar'||(m.target.closest&&m.target.closest('#yedbar')))&&([].slice.call(m.addedNodes).concat([].slice.call(m.removedNodes))).some(function(n){return !ours(n)})});if(!real)return;clearTimeout(mo.t);mo.t=setTimeout(function(){apply();if(on){rebuild();clearTimeout(mo.t2);mo.t2=setTimeout(rebuild,900)}},60)});
function obs(){if(document.body)mo.observe(document.body,{childList:true,subtree:true})}
if(document.body)obs();else addEventListener('DOMContentLoaded',obs);
var on=false,ui=null,boxes=[];
function vw(px){return (px/innerWidth*100).toFixed(2)+'vw'}function vh(px){return (px/innerHeight*100).toFixed(2)+'vh'}
function rec(e,s,sizeH){var r=e.getBoundingClientRect(),v={left:vw(r.left),top:vh(r.top),width:vw(r.width)};if(sizeH)v.height=vh(r.height);var d=load()||{};d[s]=v;save(d);window.__lay=cur()}
function visible(e){if(e.id==='iso'&&!e.querySelector('.on'))return false;if(e.id==='clk3'&&!document.body.classList.contains('f1'))return false;if(e.checkVisibility&&!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))return false;var cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return false;if(cs.opacity==='0'&&!e.classList.contains('on'))return false;var r=e.getBoundingClientRect();return r.width>2&&r.height>2&&r.bottom>0&&r.top<innerHeight}
function start(){if(on)return;on=true;if(btn)btn.style.display='none';document.body.classList.add('yed');
 ui=document.createElement('div');ui.id='yedbar';ui.innerHTML='<b>Düzenleme</b><span>Sürükle · köşeden boyutlandır · çift tık: o kutuyu eski yerine al</span><label><input type="checkbox" id="yedpo" checked> Parçalar</label><button data-a="undo">↶ Geri al</button><button data-a="copy">Kopyala</button><button data-a="reset">Hepsini sıfırla</button><button data-a="close">Bitti</button>';document.body.appendChild(ui);
 ui.addEventListener('click',function(ev){var a=ev.target.dataset.a;if(a==='close')stop();if(a==='undo')undo();if(a==='reset'){if(confirmReset()){try{Object.keys(localStorage).forEach(function(k){if(k===KEY||k.indexOf(KEY+'@')===0)localStorage.removeItem(k)});localStorage.setItem(KEY+'#ts',String(Date.now()))}catch(e){}pushDb();setTimeout(function(){location.reload()},1400)}}if(a==='copy'){var all={};try{Object.keys(localStorage).forEach(function(k){if(k===KEY||k.indexOf(KEY+'@')===0)all[k.replace(KEY,'')||'all']=rd(k)})}catch(e){}var j=JSON.stringify({page:PAGE,layouts:all});(navigator.clipboard?navigator.clipboard.writeText(j):Promise.reject()).then(function(){msg('Kopyalandı, bana yapıştırman yeterli')},function(){window.prompt('Bunu kopyala:',j)})}});
 ui.querySelector('#yedpo').addEventListener('change',rebuild);
 if(typeof window.pick==='function'){var seen={},fl=document.createElement('span');fl.className='yedfl';fl.innerHTML='Kat:';[].forEach.call(document.querySelectorAll('.mk'),function(m){var g=m.dataset.g;if(!g||seen[g])return;seen[g]=1;var bt=document.createElement('button');bt.textContent=(m.querySelector('b')||m).textContent.trim();bt.dataset.g=g;bt.onclick=function(){window.pick(g);setTimeout(function(){apply();rebuild();mark()},120)};fl.appendChild(bt)});ui.insertBefore(fl,ui.querySelector('[data-a="undo"]'));function mark(){[].forEach.call(fl.querySelectorAll('button'),function(x){x.classList.toggle('on',x.dataset.g===window.selG)})}mark()}
 rebuild()}
function confirmReset(){return true}
function clearBoxes(){boxes.forEach(function(o){o.b.remove()});boxes=[]}
function rebuild(){if(!on)return;clearBoxes();for(var s in SEL){var e=document.querySelector(s);if(!e||!visible(e))continue;mkBlock(e,s)}
 var po=ui&&ui.querySelector('#yedpo');if(po&&po.checked)eachPart(function(e,k,name){if(visible(e))mkPart(e,k,name)})}
function frame(e,b){var r=e.getBoundingClientRect();b.style.left=r.left+'px';b.style.top=r.top+'px';b.style.width=r.width+'px';b.style.height=r.height+'px'}
function mkBlock(e,s){var b=document.createElement('div');b.className='yedbox';b.innerHTML='<i>'+SEL[s]+'</i><u></u>';document.body.appendChild(b);
 function sync(){frame(e,b)}sync();boxes.push({b:b,sync:sync});
 var sizeH=/iso|gal/.test(s);
 b.addEventListener('dblclick',function(ev){ev.preventDefault();var d=load()||{};if(!d[s])return;delete d[s];save(d);location.hash='duzenle';setTimeout(function(){location.reload()},1400)});
 b.addEventListener('pointerdown',function(ev){ev.preventDefault();ev.stopPropagation();var rz=ev.target.tagName==='U',x0=ev.clientX,y0=ev.clientY,r0=e.getBoundingClientRect();b.setPointerCapture(ev.pointerId);
  function mv(m){var dx=m.clientX-x0,dy=m.clientY-y0;if(rz){var w=Math.max(40,r0.width+dx),v={width:vw(w)};if(sizeH)v.height=vh(Math.max(40,r0.height+dy));put(e,v)}else put(e,{left:vw(r0.left+dx),top:vh(r0.top+dy)});sync()}
  function up(){b.removeEventListener('pointermove',mv);b.removeEventListener('pointerup',up);rec(e,s,sizeH)}
  b.addEventListener('pointermove',mv);b.addEventListener('pointerup',up)})}
function num(v){return parseFloat(v)||0}
function mkPart(e,k,name){var b=document.createElement('div');b.className='yedbox yedp';b.innerHTML='<i>'+name+'</i><u></u>';document.body.appendChild(b);
 function sync(){frame(e,b)}sync();boxes.push({b:b,sync:sync});
 b.addEventListener('dblclick',function(ev){ev.preventDefault();var d=load()||{};delete d[k];save(d);setPart(e,null);msg(name+' sıfırlandı')});
 b.addEventListener('pointerdown',function(ev){if(ev.button!==0)return;ev.preventDefault();ev.stopPropagation();var rz=ev.target.tagName==='U',isT=TXTSEL.test(k),x0=ev.clientX,y0=ev.clientY,d=load()||{},v0=cur()[k]||d[k]||{},px=num(v0.x)*innerWidth/100,py=num(v0.y)*innerHeight/100,s0=v0.s||1,w0=e.getBoundingClientRect().width/(isT?1:1),nv={x:v0.x,y:v0.y,s:s0,w:v0.w};b.setPointerCapture(ev.pointerId);
  function mv(m){var dx=m.clientX-x0,dy=m.clientY-y0;if(rz){if(isT){nv.w=vw(Math.max(60,w0/s0+dx))}else nv.s=+Math.max(.2,Math.min(5,s0*(w0+dx)/w0)).toFixed(3)}else{nv.x=vw(px+dx);nv.y=vh(py+dy)}setPart(e,nv);sync()}
  function up(){b.removeEventListener('pointermove',mv);b.removeEventListener('pointerup',up);var d2=load()||{};d2[k]={x:nv.x||'0vw',y:nv.y||'0vh',s:nv.s||1};if(nv.w)d2[k].w=nv.w;save(d2);window.__lay=cur()}
  b.addEventListener('pointermove',mv);b.addEventListener('pointerup',up)})}
function stop(){on=false;if(btn)btn.style.display='';document.body.classList.remove('yed');if(ui)ui.remove();ui=null;clearBoxes()}
function msg(t){var m=document.createElement('div');m.className='yedmsg';m.textContent=t;document.body.appendChild(m);setTimeout(function(){m.remove()},2600)}
(function loop(){boxes.forEach(function(o){o.sync()});requestAnimationFrame(loop)})();
var btn=null;function mkBtn(){if(!desk()||btn)return;if(!(window.claude&&typeof window.claude.use==='function')&&!/duzenle|edit/.test(location.hash+location.search))return;btn=document.createElement('button');btn.id='yedbtn';btn.textContent='Düzenle ✎';btn.style.cssText='position:fixed;left:14px;bottom:12px;z-index:99999;font:500 10px/1 sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#7d3f48;background:rgba(255,255,255,.8);padding:8px 11px;border-radius:99px;border:1px solid rgba(125,63,72,.3);cursor:pointer';btn.onclick=start;document.body.appendChild(btn)}
if(document.body)mkBtn();else addEventListener('DOMContentLoaded',mkBtn);
addEventListener('keydown',function(ev){if(on&&(ev.ctrlKey||ev.metaKey)&&(ev.key==='z'||ev.key==='Z')){ev.preventDefault();undo();return}if(ev.shiftKey&&(ev.key==='E'||ev.key==='e')&&!/input|textarea/i.test(ev.target.tagName)){on?stop():start()}});
if(/duzenle/.test(location.hash))addEventListener('load',function(){setTimeout(start,800)});
var st=document.createElement('style');st.textContent='#yedbar{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:100000;display:flex;gap:8px;align-items:center;background:#171313;color:#fff;padding:8px 12px;border-radius:10px;font:12px "Inter Tight",Arial,sans-serif;white-space:nowrap}#yedbar span{opacity:.6;font-size:11px;margin-right:6px}#yedbar label{font-size:11px;display:flex;gap:4px;align-items:center;margin-right:4px;cursor:pointer}#yedbar button{all:unset;cursor:pointer;padding:6px 11px;border-radius:7px;background:#3a3233}#yedbar button:hover{background:#b16e77}#yedbar .yedfl{display:flex;gap:4px;align-items:center;opacity:1;font-size:11px;margin-right:6px}#yedbar .yedfl button{padding:5px 9px}#yedbar .yedfl button.on{background:#b16e77}.yedbox{position:fixed;z-index:99990;border:1.5px dashed #b16e77;background:rgba(177,110,119,.05);cursor:move;touch-action:none}.yedbox.yedp{z-index:99995;border:1.5px solid #5b7fa6;background:rgba(91,127,166,.08)}.yedbox:not(.yedp)>i{pointer-events:auto!important;cursor:move}.yedbox i{position:absolute;left:0;top:-18px;font:10px/1 "Inter Tight",Arial;font-style:normal;background:#b16e77;color:#fff;padding:3px 6px;border-radius:4px;white-space:nowrap;pointer-events:none}.yedbox.yedp i{background:#5b7fa6;top:auto;bottom:-17px}.yedbox u{position:absolute;right:-6px;bottom:-6px;width:12px;height:12px;background:#b16e77;border-radius:3px;cursor:nwse-resize}.yedbox.yedp u{background:#5b7fa6}.yedmsg{position:fixed;right:16px;bottom:16px;z-index:100001;background:#171313;color:#fff;padding:10px 14px;border-radius:8px;font:12px "Inter Tight",Arial}';document.head.appendChild(st);

// --- Bulut senkronu: düzen sahibinin tarayıcısından sitenin ortak deposuna yazılır, herkes oradan okur ---
var DBDOC='layouts/'+PAGE.replace(/[^A-Za-z0-9_\-]/g,'_'),dbP=null;
var STATIC=!(window.claude&&typeof window.claude.use==='function');
function staticDb(){return fetch('layouts.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(all){return {doc:function(p){var id=p.split('/').pop();return {get:function(){var d=all[id];return Promise.resolve({exists:!!d,data:function(){return d}})},set:function(){return Promise.resolve()}}}}}).catch(function(){return null})}
function getDb(){if(!dbP)dbP=STATIC?staticDb():window.claude.use('db').catch(function(){return null});return dbP}
function localAll(){var o={};try{Object.keys(localStorage).forEach(function(k){if(k===KEY||(k.indexOf(KEY+'@')===0)||k===KEY+'#ts')o[k.slice(KEY.length)||'_']=localStorage.getItem(k)})}catch(e){}return o}
var pushing=false,again=false;
function pushDb(){clearTimeout(pushDb.t);pushDb.t=setTimeout(function(){if(pushing){again=true;return}getDb().then(function(db){if(!db)return;pushing=true;var o=localAll();return db.doc(DBDOC).set({v:JSON.stringify(o),t:Date.now()}).catch(function(){}).then(function(){pushing=false;if(again){again=false;pushDb()}})})},700)}
function pullDb(){getDb().then(function(db){if(!db)return;return db.doc(DBDOC).get().then(function(sn){
 var lt=0;try{lt=+localStorage.getItem(KEY+'#ts')||0}catch(e){}
 var hasLocal=Object.keys(localAll()).length>0;
 if(!sn||!sn.exists){if(hasLocal)pushDb();return}
 var d=sn.data()||{},rt=+d.t||0,o={};try{o=JSON.parse(d.v||'{}')}catch(e){return}
 if(hasLocal&&lt>=rt){if(lt>rt)pushDb();return}
 try{Object.keys(localStorage).forEach(function(k){if(k===KEY||k.indexOf(KEY+'@')===0)localStorage.removeItem(k)});for(var kk in o){localStorage.setItem(kk==='_'?KEY:KEY+kk,o[kk])}localStorage.setItem(KEY+'#ts',String(rt))}catch(e){}
 LASTK=null;clearApplied();apply();if(window.__frame)window.__frame()
})}).catch(function(){})}
if(window.__seeded)setTimeout(pushDb,1500);
if(document.readyState==='complete')setTimeout(pullDb,50);else addEventListener('load',function(){setTimeout(pullDb,50)});
})();
