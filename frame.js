// Masaüstü hizalama: sağdaki içerik (yazı, 3D/çizim, galeri) boşluksuz üst üste dizilir;
// soldaki bina görseli bu kümenin yüksekliğine göre büyütülür; ikisi ekranda dikey ortalanır.
(function(){
var GAP=22,busy=false;
function vis(e){if(!e)return false;var cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return false;var r=e.getBoundingClientRect();return r.width>4&&r.height>4}
function sp(e,k,v){e.style.setProperty(k,v,'important')}
function run(){
 if(busy)return;var L=window.__lay||{};
 if(innerWidth<=820||document.body.classList.contains('yed')||L['.bd']){window.__frameOn=false;return}
 var bd=document.getElementById('bd'),im=document.getElementById('im');if(!bd)return;var r=bd.getBoundingClientRect();if(r.height<50||r.width<50)return;
 busy=true;window.__frameOn=true;
 var vh=innerHeight,vw=innerWidth,asp=r.height/r.width;
 var pn=document.getElementById('pn'),g=document.getElementById('gal'),dr=document.getElementById('drs'),iso=document.getElementById('iso'),fd=document.getElementById('fitd'),ck=document.getElementById('clk3');
 if(iso&&!L['#iso'])iso.style.removeProperty('height');
 // 1) yazı yüksekliği
 var ft=null,lb=null;if(pn)[].forEach.call(pn.querySelectorAll('.m,.h,p,.meta'),function(x){if(!vis(x))return;var q=x.getBoundingClientRect();if(ft===null||q.top<ft)ft=q.top;if(lb===null||q.bottom>lb)lb=q.bottom});
 var textH=ft===null?0:lb-ft;
 // 2) orta sıra: 3D + yanındaki çizim/saat
 var mids=[],midH=0;if(iso&&vis(iso)&&iso.querySelector('.on'))mids.push(iso);[fd,ck].forEach(function(e){if(e&&vis(e)&&getComputedStyle(e).display!=='none')mids.push(e)});
 var isoc=document.getElementById('isoc');mids.forEach(function(e){var h=e.getBoundingClientRect().height;if(e===iso&&isoc&&vis(isoc))h=Math.max(h,isoc.getBoundingClientRect().bottom-e.getBoundingClientRect().top);midH=Math.max(midH,h)});
 // 3) galeri: sabit, yatay oranlı yükseklik
 var hasG=g&&g.children.length>0&&getComputedStyle(g).display!=='none',galH=hasG?Math.round(Math.min(vh*.25,(g.getBoundingClientRect().width||vw*.27)*.6)):0;
 
 // 4) görsel: görünen bant (yüksekliğin %80'i) = sağ küme
 var pg=location.pathname,BF=/shore/.test(pg)?.44:/fashion/.test(pg)?.62:.64,H=Math.min(BF*vh/.8,vh*.85),W=H/asp,maxW=vw*.58;if(W>maxW){W=maxW;H=W*asp}
 var band=.8*H,T=Math.max(vh*.15+.1*H,(vh-band)/2+vh*.02),B=T+band;
 var rf=bd.dataset.rf?+bd.dataset.rf:.93;
 var left=Math.max(-vw*.04,Math.min(vw*.25-.5*W,vw*.545-rf*W));
 bd.style.width=W+'px';bd.style.height=H+'px';bd.style.left=left+'px';bd.style.top=(T-.1*H)+'px';if(typeof rep==='function')try{rep()}catch(e){}
 // orta yazı (3D'si olmayan katta)
 var mt=document.getElementById('midt'),key=window.selG,useMt=!!(mt&&key&&window.MIDTXT&&window.MIDTXT[key]&&!(iso&&iso.querySelector('.on')));
 if(mt){mt.classList.toggle('on',useMt)}
 if(useMt){mids=[mt];midH=mt.getBoundingClientRect().height}
 function setPn(y){if(pn&&ft!==null&&!L['#pn']){var pr=pn.getBoundingClientRect();sp(pn,'top',(pr.top+(y-ft))+'px')}}
 function setG(y){if(galH&&!L['#gal']){sp(g,'top',y+'px');sp(g,'bottom',(vh-y-galH)+'px');sp(g,'height',galH+'px');if(dr&&!L['#drs']){sp(dr,'top','auto');sp(dr,'bottom',(vh-y-galH)+'px')}}}
 function setMid(y){mids.forEach(function(e){if(!L['#'+e.id]){sp(e,'top',y+'px');sp(e,'bottom','auto')}})}
 var need=textH+(midH?GAP+midH:0)+(galH?GAP+galH:0);
 if(!galH){var y0=T+Math.max(0,(band-need)/2);setPn(y0);if(midH)setMid(y0+textH+GAP)}
 else if(need<=band){setPn(T);setG(B-galH);if(midH){var a=T+textH+GAP,b=B-galH-GAP;setMid(a+Math.max(0,(b-a-midH)/2))}}
 else{setPn(T);setG(B-galH);if(midH){var a2=T+textH+GAP,room=B-galH-GAP-a2;if(iso&&mids.indexOf(iso)>=0&&!L['#iso']){var ih=iso.getBoundingClientRect().height,ex=midH-ih;sp(iso,'height',Math.max(90,room-ex)+'px')}setMid(a2)}}
 busy=false}
var t;function q(){clearTimeout(t);t=setTimeout(run,60)}
window.__frame=q;addEventListener('load',function(){q();setTimeout(run,600);setTimeout(run,1500)});
document.addEventListener('click',function(){setTimeout(run,80);setTimeout(run,500);setTimeout(run,1200)},true);
setTimeout(run,300);
setInterval(function(){var tl=document.querySelector('.title');if(!tl)return;if(innerWidth<=820){tl.style.translate='';return}var cur=parseFloat((tl.style.translate||'0').split(' ')[0])||0,x=tl.getBoundingClientRect().left-cur,want=x<18?18-x:0;if(Math.abs(want-cur)>1)tl.style.translate=want?want+'px 0':''},200);
})();
