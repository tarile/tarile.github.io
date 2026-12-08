/* KÊNH: JavaScript thuần, không thư viện.
   Gồm: chữ NETWORK đổi độ đậm theo khoảng cách con trỏ (variable font), đồng hồ VN, hàng kênh có lớp quét theo hướng chuột,
   thẻ xem trước bay theo chuột (lerp + nghiêng theo tốc độ), mũi tên từ tính, nút sao chép liên kết + thông báo trượt. */
(function(){
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,
 FINE=!!(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches),
 $=function(i){return document.getElementById(i)},
 Q=function(s,r){return[].slice.call((r||document).querySelectorAll(s))},
 clamp=function(v,a,b){return Math.min(b,Math.max(a,v))},
 tk=[];
function M(f){try{f()}catch(e){if(window.console)console.warn('kenh:',e)}}

/* logo đổi WSB <-> WASABI giống các trang khác */
M(function(){
 var logo=document.querySelector('.logo'),bT=$('brandTitle'),bS=$('brandSub'),isW=false;
 if(!(logo&&bT&&bS))return;
 setInterval(function(){
  bT.classList.add('glitch-active');bS.classList.add('glitch-active');
  setTimeout(function(){isW=!isW;logo.classList.toggle('is-wasabi',isW);bS.textContent=isW?'WASABI':'WSB';bS.setAttribute('data-text',bS.textContent)},170);
  setTimeout(function(){bT.classList.remove('glitch-active');bS.classList.remove('glitch-active')},400)},4000)});

/* đồng hồ giờ Việt Nam */
M(function(){
 var el=$('knClock');if(!el)return;
 var f=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Ho_Chi_Minh',hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit'});
 function t(){el.textContent=f.format(new Date())}t();setInterval(t,1000)});

/* ánh sáng acid theo con trỏ */
M(function(){
 var g=$('knGlow');if(!g||!FINE)return;
 addEventListener('pointermove',function(e){g.style.setProperty('--gx',e.clientX+'px');g.style.setProperty('--gy',e.clientY+'px')},{passive:true})});

/* NETWORK: độ đậm từng chữ đổi theo khoảng cách tới con trỏ; khi không có con trỏ thì sóng đậm-nhạt tự chạy */
M(function(){
 var h=$('knH1');if(!h)return;
 var txt=h.getAttribute('data-t')||'NETWORK',dot=h.querySelector('.dot');
 h.setAttribute('aria-label',txt);
 h.innerHTML=txt.split('').map(function(c){return'<span class="l" aria-hidden="true">'+c+'</span>'}).join('');
 if(dot){dot.setAttribute('aria-hidden','true');h.appendChild(dot)}
 var ls=Q('.l',h),W=ls.map(function(){return 700}),px=-1e4,py=-1e4,last=0;
 if(RM)return;
 function fit(){ls.forEach(function(l){l.style.minWidth='';l.style.fontWeight=700});
  ls.forEach(function(l){l._w=l.getBoundingClientRect().width});
  ls.forEach(function(l){l.style.minWidth=l._w+'px'})}
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);else fit();
 addEventListener('resize',fit);
 if(FINE)addEventListener('pointermove',function(e){px=e.clientX;py=e.clientY;last=performance.now()},{passive:true});
 tk.push(function(t){
  var act=FINE&&(performance.now()-last<2600),T=t/1000;
  ls.forEach(function(l,i){
   var w;
   if(act){var r=l.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-px,r.top+r.height/2-py);w=300+400*clamp(1-d/360,0,1)}
   else w=330+370*(.5+.5*Math.sin(T*1.5-i*.62));
   W[i]+=(w-W[i])*.14;var v=Math.round(W[i]);if(l._v!==v){l._v=v;l.style.fontWeight=v}})})});

/* các hàng kênh */
var card=$('knCard'),cur=null,cx=0,cy=0,mx=-400,my=-400,pxv=0,tilt=0,sh=false;
function domain(u){try{return new URL(u).host.replace(/^www\./,'')}catch(e){return u}}
function show(r){
 if(!card||!FINE)return;cur=r;
 $('kcIx').textContent=r.querySelector('.kn-ix').firstChild.textContent;
 $('kcTag').textContent=r.getAttribute('data-tag')||'';
 $('kcNm').textContent=r.querySelector('.kn-nm').textContent;
 $('kcDs').textContent=r.getAttribute('data-desc')||'';
 $('kcDm').textContent='↗ '+domain(r.querySelector('.kn-a').href);
 if(!sh){cx=mx+28;cy=my-40;sh=true}card.classList.add('on')}
function hide(){if(card)card.classList.remove('on');cur=null;sh=false}
M(function(){
 Q('.kn-row').forEach(function(r){
  var ar=r.querySelector('.kn-ar');
  function side(e){var b=r.getBoundingClientRect();return e.clientY<b.top+b.height/2?'50% 0':'50% 100%'}
  r.addEventListener('pointerenter',function(e){
   if(e.pointerType==='touch')return;
   r.style.setProperty('--o',side(e));r.classList.add('on');mx=e.clientX;my=e.clientY;show(r)});
  r.addEventListener('pointerleave',function(e){
   if(e.pointerType==='touch')return;
   r.style.setProperty('--o',side(e));r.classList.remove('on');r.style.removeProperty('--mx');r.style.removeProperty('--my');hide()});
  r.addEventListener('pointermove',function(e){
   if(e.pointerType==='touch'||RM)return;
   var b=ar.getBoundingClientRect(),dx=e.clientX-(b.left+b.width/2),dy=e.clientY-(b.top+b.height/2),d=Math.hypot(dx,dy)||1,k=clamp(1-d/420,0,1)*14;
   r.style.setProperty('--mx',(dx/d*k).toFixed(1)+'px');r.style.setProperty('--my',(dy/d*k).toFixed(1)+'px')});
  /* cảm ứng: chạm là đổi màu tức thì */
  r.addEventListener('pointerdown',function(e){if(e.pointerType==='touch'){r.style.setProperty('--o','50% 100%');r.classList.add('on')}});
  ['pointerup','pointercancel'].forEach(function(n){r.addEventListener(n,function(e){if(e.pointerType==='touch')setTimeout(function(){r.classList.remove('on')},260)})});
  /* bàn phím */
  r.addEventListener('focusin',function(){r.style.setProperty('--o','50% 100%');r.classList.add('on')});
  r.addEventListener('focusout',function(){r.classList.remove('on')})})});

/* thẻ xem trước: lerp theo chuột, nghiêng theo vận tốc ngang */
M(function(){
 if(!card||!FINE)return;
 addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY},{passive:true});
 tk.push(function(){
  if(!sh)return;
  var w=card.offsetWidth||272,tx=mx+28;if(tx+w>innerWidth-14)tx=mx-28-w;
  var ty=clamp(my-46,12,innerHeight-card.offsetHeight-12);
  cx+=(tx-cx)*.16;cy+=(ty-cy)*.16;
  var v=mx-pxv;pxv=mx;tilt+=(clamp(v*.35,-9,9)-tilt)*.18;
  card.style.transform='translate3d('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px,0) rotate('+(RM?0:tilt.toFixed(2))+'deg)'})});

/* sao chép liên kết + thông báo */
M(function(){
 var ts=$('knToast'),tm;
 function toast(m){ts.textContent=m;ts.classList.add('show');clearTimeout(tm);tm=setTimeout(function(){ts.classList.remove('show')},2200)}
 function copy(s){
  if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(s);
  return new Promise(function(ok,no){var a=document.createElement('textarea');a.value=s;a.setAttribute('readonly','');a.style.cssText='position:fixed;left:-999px;top:0';document.body.appendChild(a);a.select();
   try{document.execCommand('copy')?ok():no()}catch(e){no(e)}document.body.removeChild(a)})}
 Q('.kn-cp').forEach(function(b){
  b.addEventListener('click',function(e){
   e.preventDefault();e.stopPropagation();
   copy(b.getAttribute('data-url')).then(function(){
    b.classList.add('ok');b.textContent='COPIED';toast('COPIED TO CLIPBOARD // READY');
    setTimeout(function(){b.classList.remove('ok');b.textContent='COPY'},1500)
   },function(){toast('KHÔNG SAO CHÉP ĐƯỢC // HÃY SAO CHÉP THỦ CÔNG')})})})});

/* vòng lặp chung */
function frame(t){requestAnimationFrame(frame);if(document.hidden)return;tk.forEach(function(f){M(function(){f(t)})})}
requestAnimationFrame(frame);
})();
