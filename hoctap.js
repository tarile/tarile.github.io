/* HỌC TẬP: toàn bộ chuyển động viết bằng JavaScript thuần (không GSAP, không Lenis, không Three.js) nên không phụ thuộc giấy phép hay CDN.
   Gồm: màn chuyển cảnh, chữ giải mã + chữ động từng ký tự, khối cầu lưới 3D (canvas), marquee ngược chiều theo cuộn,
   bento "từ tính" + vùng sáng nở từ điểm chạm, thẻ xếp lớp khi cuộn, đồ thị nút tự vẽ, con trỏ Cobalt, nút Discord có vòng chữ. */
(function(){
/* ====== CẤU HÌNH: dán link Discord của bạn vào đây ====== */
var DISCORD_URL='';

var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,
 FINE=!!(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches)&&!RM,
 CH='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>_',
 $=function(i){return document.getElementById(i)},
 Q=function(s,r){return[].slice.call((r||document).querySelectorAll(s))},
 clamp=function(v,a,b){return Math.min(b,Math.max(a,v))},
 ticks=[];
function M(f){try{f()}catch(e){if(window.console)console.warn('hoctap:',e)}}

/* ----- chữ giải mã (Scramble) ----- */
function scr(el,done){
 var o=el.getAttribute('data-scr')||el.textContent,k=0,id;
 if(RM){el.textContent=o;if(done)done();return}
 id=setInterval(function(){
  el.textContent=o.split('').map(function(c,i){return(i<k||/[\s—·.,&]/.test(c))?c:CH.charAt(Math.random()*CH.length|0)}).join('');
  if(k>=o.length){clearInterval(id);el.textContent=o;if(done)done()}
  k+=Math.max(.6,o.length/14)},34)}

/* ----- tách chữ: từ -> ký tự, mỗi ký tự có bản sao Cobalt trượt lên khi rê chuột ----- */
function split(el){
 var t=el.textContent.trim(),words=t.split(/\s+/),i=+(el.getAttribute('data-o')||0),h='';
 if(/^H[1-6]$/.test(el.tagName))el.setAttribute('aria-label',t);
 words.forEach(function(w,wi){
  h+='<span class="wd" aria-hidden="true">';
  w.split('').forEach(function(c){h+='<span class="ch"><i data-c="'+c+'" style="--i:'+(i++)+'">'+c+'</i></span>'});
  h+='</span>'+(wi<words.length-1?' ':'')});
 el.innerHTML=h}

/* ----- chữ chạy theo cuộn (scrub): từng từ sáng dần ----- */
function prepScrub(){
 Q('[data-scrub]').forEach(function(el){
  var t=el.textContent.trim();el.setAttribute('aria-label',t);
  el.innerHTML=t.split(/\s+/).map(function(x){return'<span class="sw" aria-hidden="true">'+x+'</span>'}).join(' ');
  el._w=Q('.sw',el)});
 var els=Q('[data-scrub]');
 ticks.push(function(){
  var vh=innerHeight;
  els.forEach(function(el){
   var r=el.getBoundingClientRect(),p=RM?1:clamp((vh*.84-r.top)/(vh*.42+r.height*.45),0,1),n=Math.round(p*el._w.length);
   el._w.forEach(function(s,i){var on=i<n;if(s._on!==on){s._on=on;s.classList.toggle('on',on)}})})})}

/* ====== 1. KHỞI ĐỘNG + MÀN CHUYỂN CẢNH + REVEAL ====== */
M(function(){
 /* logo đổi WSB <-> WASABI giống các trang khác */
 var logo=document.querySelector('.logo'),bT=$('brandTitle'),bS=$('brandSub'),isW=false;
 if(logo&&bT&&bS)setInterval(function(){
  bT.classList.add('glitch-active');bS.classList.add('glitch-active');
  setTimeout(function(){isW=!isW;logo.classList.toggle('is-wasabi',isW);bS.textContent=isW?'WASABI':'WSB';bS.setAttribute('data-text',bS.textContent)},170);
  setTimeout(function(){bT.classList.remove('glitch-active');bS.classList.remove('glitch-active')},400)},4000);

 Q('[data-k]').forEach(split);
 prepScrub();

 var hero=$('intro'),cur=$('htCur'),started=false;
 function start(){
  if(started)return;started=true;window.__htOK=1;
  Q('[data-k]',hero).forEach(function(e){e.classList.add('go')});
  Q('[data-scr]',hero).forEach(function(e){scr(e)});
  Q('[data-rv]',hero).forEach(function(e,i){setTimeout(function(){e.classList.add('in')},500+i*140)})}
 window.__htOK=1;
 if(RM||!cur){if(cur)cur.remove();start()}
 else{
  scr(cur.querySelector('b'));
  setTimeout(function(){cur.classList.add('out');setTimeout(start,380);setTimeout(function(){cur.remove()},1200)},1000)}

 if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){var n=0;es.forEach(function(x){
   if(!x.isIntersecting)return;var el=x.target;io.unobserve(el);
   if(el.hasAttribute('data-k'))el.classList.add('go');
   if(el.hasAttribute('data-scr'))scr(el);
   if(el.hasAttribute('data-rv')){var d=Math.min(n++,6)*90;el.style.transitionDelay=d+'ms';el.classList.add('in');setTimeout(function(){el.style.transitionDelay=''},d+1100)}
   if(el.classList.contains('ht-st'))el.classList.add('in')})},{threshold:.16,rootMargin:'0px 0px -6% 0px'});
  Q('[data-k],[data-scr],[data-rv],.ht-st').forEach(function(el){if(!hero.contains(el)&&!(cur&&cur.contains(el)))io.observe(el)})}
 else{Q('[data-k]').forEach(function(e){e.classList.add('go')});Q('[data-rv],.ht-st').forEach(function(e){e.classList.add('in')})}
});

/* ====== 2. KHỐI CẦU LƯỚI 3D (canvas, tự viết) ====== */
M(function(){
 var cv=$('htSph');if(!cv)return;
 var c=cv.getContext('2d'),W=0,H=0,dpr=1,ry=.7,rx=-.32,vy=.004,vyT=.004,rxT=-.32,vis=false,raf=0,last=0,t=0,
 NV='244,243,239',CB='96,140,255',
 ND=[['EDUCATION',24,-75],['RESEARCH',50,15],['CAREER',-8,70],['GAMING',-38,-25],['GROWTH',12,155],['IDEAS',-52,105]];
 function P3(x,y,z,R){var x1=x*Math.cos(ry)+z*Math.sin(ry),z1=-x*Math.sin(ry)+z*Math.cos(ry),y1=y*Math.cos(rx)-z1*Math.sin(rx),z2=y*Math.sin(rx)+z1*Math.cos(rx);return[W/2+x1*R,H/2-y1*R,z2]}
 function LL(lat,lon,R){var la=lat*Math.PI/180,lo=lon*Math.PI/180;return P3(Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo),R)}
 function size(){dpr=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);c.setTransform(dpr,0,0,dpr,0,0);draw(0)}
 function poly(pts,front,back){
  for(var i=1;i<pts.length;i++){var a=pts[i-1],b=pts[i],tgt=(a[2]+b[2])>0?front:back;tgt.push(a[0],a[1],b[0],b[1])}}
 function stroke(arr,col,w){c.beginPath();for(var i=0;i<arr.length;i+=4){c.moveTo(arr[i],arr[i+1]);c.lineTo(arr[i+2],arr[i+3])}c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function draw(dt){
  t+=dt;ry+=vy*(dt?dt*60:0);rx+=(rxT-rx)*Math.min(1,dt*4);vy+=(vyT-vy)*Math.min(1,dt*3);
  c.clearRect(0,0,W,H);var R=Math.min(W,H)*.36,fr=[],bk=[],i,j,pts,la,lo;
  /* vĩ tuyến + kinh tuyến */
  for(la=-75;la<=75;la+=15){pts=[];for(lo=0;lo<=360;lo+=6)pts.push(LL(la,lo,R));poly(pts,fr,bk)}
  for(lo=0;lo<360;lo+=15){pts=[];for(la=-90;la<=90;la+=6)pts.push(LL(la,lo,R));poly(pts,fr,bk)}
  stroke(bk,'rgba('+NV+',.08)',1);stroke(fr,'rgba('+NV+',.34)',1);
  /* vành đai quỹ đạo nghiêng + vệ tinh Cobalt */
  var orb=[],tilt=.5,a;
  for(a=0;a<=360;a+=4){var r=a*Math.PI/180;orb.push(P3(Math.cos(r)*1.34,Math.sin(r)*.5,Math.sin(r)*1.34*Math.cos(tilt)*.86,R))}
  var of=[],ob=[];poly(orb,of,ob);stroke(ob,'rgba('+CB+',.18)',1);stroke(of,'rgba('+CB+',.65)',1.4);
  var sa=t*.9,sp=P3(Math.cos(sa)*1.34,Math.sin(sa)*.5,Math.sin(sa)*1.34*Math.cos(tilt)*.86,R);
  c.fillStyle='rgba('+CB+','+(sp[2]>0?1:.35)+')';c.beginPath();c.arc(sp[0],sp[1],4.5,0,6.283);c.fill();
  /* sáu nút lĩnh vực */
  var nodes=ND.map(function(n){var p=LL(n[1],n[2],R);return{n:n[0],x:p[0],y:p[1],z:p[2]}});
  c.lineWidth=1;
  for(i=0;i<nodes.length;i++)for(j=i+1;j<nodes.length;j++){var A=nodes[i],B=nodes[j];if(A.z>0&&B.z>0){c.strokeStyle='rgba('+CB+',.28)';c.beginPath();c.moveTo(A.x,A.y);c.lineTo(B.x,B.y);c.stroke()}}
  c.font='700 10.5px "JetBrains Mono",monospace';c.textBaseline='middle';
  nodes.sort(function(p,q){return p.z-q.z}).forEach(function(n){
   var al=n.z>0?1:.22,pu=1+.25*Math.sin(t*2.4+n.x);
   c.fillStyle='rgba('+CB+','+(.16*al)+')';c.beginPath();c.arc(n.x,n.y,13*pu,0,6.283);c.fill();
   c.fillStyle='rgba('+CB+','+al+')';c.beginPath();c.arc(n.x,n.y,4.6,0,6.283);c.fill();
   if(n.z>.12){var left=n.x<W/2,tx=n.x+(left?-18:18),w=c.measureText(n.n).width;
    c.strokeStyle='rgba('+NV+',.5)';c.beginPath();c.moveTo(n.x,n.y);c.lineTo(n.x+(left?-12:12),n.y);c.stroke();
    c.fillStyle='rgba(244,243,239,.92)';c.fillRect(left?tx-w-6:tx-4,n.y-9,w+10,18);
    c.fillStyle='#0D1B2A';c.textAlign=left?'right':'left';c.fillText(n.n,tx,n.y+.5)}})}
 function loop(n){raf=requestAnimationFrame(loop);var dt=Math.min((n-last)/1000||0,.05);last=n;if(vis&&!document.hidden)draw(dt)}
 var host=cv.parentNode;
 if(FINE)host.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;vyT=.004+px*.022;rxT=-.32+py*.7});
 host.addEventListener('pointerleave',function(){vyT=.004;rxT=-.32});
 size();if(window.ResizeObserver)new ResizeObserver(size).observe(cv);else addEventListener('resize',size);
 if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting},{threshold:0}).observe(cv);else vis=true;
 if(!RM)raf=requestAnimationFrame(function(n){last=n;loop(n)})});

/* ====== 3. MARQUEE NGƯỢC CHIỀU, TĂNG TỐC / ĐẢO CHIỀU THEO CUỘN ====== */
M(function(){
 var rows=Q('.ht-mq .row');if(!rows.length||RM)return;
 var st=rows.map(function(r){var base=r.innerHTML,w0;r.style.width='max-content';r.innerHTML=base;w0=r.offsetWidth||1;r.innerHTML=base.repeat(Math.ceil(innerWidth/w0)+2);r.setAttribute('data-ready','1');return{el:r,base:base,x:Math.random()*w0,w0:w0,dir:+r.getAttribute('data-dir')||1}}),vel=0,y0=scrollY;
 addEventListener('resize',function(){st.forEach(function(s){s.el.innerHTML=s.base;s.w0=s.el.offsetWidth||1;s.el.innerHTML=s.base.repeat(Math.ceil(innerWidth/s.w0)+2)})});
 ticks.push(function(dt){
  var y=scrollY;vel+=((y-y0)/Math.max(dt,.008)-vel)*.12;y0=y;
  st.forEach(function(s){s.x+=(58+clamp(vel,-2400,2400)*.22)*s.dir*dt;var m=((s.x%s.w0)+s.w0)%s.w0;s.el.style.transform='translate3d('+(-m)+'px,0,0)'})})});

/* ====== 4. BENTO TỪ TÍNH + VÙNG SÁNG NỞ TỪ ĐIỂM CHẠM ====== */
M(function(){
 Q('[data-mag]').forEach(function(el){
  var k=parseFloat(el.getAttribute('data-mag'))||.2;
  if(!FINE)return;
  el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),m=el.classList.contains('bn')?7:40;
   el.style.transform='translate3d('+clamp(dx*k,-m,m)+'px,'+clamp(dy*k,-m,m)+'px,0)'});
  el.addEventListener('pointerleave',function(){el.style.transform=''})});
 Q('.bn').forEach(function(el){
  function pos(e){var r=el.getBoundingClientRect();el.style.setProperty('--px',(e.clientX-r.left)+'px');el.style.setProperty('--py',(e.clientY-r.top)+'px')}
  el.addEventListener('pointerenter',pos);el.addEventListener('pointerleave',pos);
  el.addEventListener('focusin',function(){el.style.setProperty('--px','50%');el.style.setProperty('--py','50%')})})
 /* hero: đèn pha Cobalt theo con trỏ */
 var hero=$('intro');
 if(hero&&FINE)hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();hero.style.setProperty('--sx',(e.clientX-r.left)+'px');hero.style.setProperty('--sy',(e.clientY-r.top)+'px')})});

/* ====== 5. THẺ XẾP LỚP + ĐỒ THỊ NÚT TỰ VẼ ====== */
M(function(){
 Q('.st-art').forEach(function(el){
  var n=+el.getAttribute('data-n'),R=62,pts=[],i,j,k=0,s='<svg viewBox="0 0 160 160" focusable="false">';
  for(i=0;i<n;i++){var a=-Math.PI/2+i*2*Math.PI/n;pts.push(n===1?[80,80]:[80+Math.cos(a)*R,80+Math.sin(a)*R])}
  for(i=0;i<n;i++)for(j=i+1;j<n;j++)s+='<line pathLength="1" x1="'+pts[i][0].toFixed(1)+'" y1="'+pts[i][1].toFixed(1)+'" x2="'+pts[j][0].toFixed(1)+'" y2="'+pts[j][1].toFixed(1)+'" style="--k:'+(k++)+'"/>';
  pts.forEach(function(p,q){s+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(n===1?9:5.5)+'" style="--k:'+q+'"/>'});
  s+='<circle class="rg" cx="80" cy="80" r="74"/></svg>';el.innerHTML=s});
 var cards=Q('.ht-st');if(RM||cards.length<2)return;
 ticks.push(function(){
  cards.forEach(function(c,i){var nx=cards[i+1];if(!nx)return;
   var top=parseFloat(getComputedStyle(c).top)||100,d=nx.getBoundingClientRect().top-(top+22),h=c.offsetHeight||400,k=clamp(1-d/h,0,1);
   c.style.setProperty('--s',(1-k*.05).toFixed(4));c.style.setProperty('--v',(k*.45).toFixed(3))})})});

/* ====== 6. THANH TIẾN TRÌNH + CON TRỎ COBALT ====== */
M(function(){
 var pg=$('htPg');
 ticks.push(function(){var h=document.documentElement.scrollHeight-innerHeight;if(pg)pg.style.transform='scaleX('+(h>0?clamp(scrollY/h,0,1):0)+')'});
 if(!FINE)return;
 document.documentElement.classList.add('fine');
 var dot=$('htDot'),ring=$('htRing'),mx=-100,my=-100,rx=-100,ry=-100;
 addEventListener('pointermove',function(e){
  mx=e.clientX;my=e.clientY;var t=e.target,hot=!!(t.closest&&t.closest('a,button,.bn,[data-mag]')),dk=!!(t.closest&&t.closest('[data-dark],#hd,.sb'));
  dot.classList.toggle('hot',hot);ring.classList.toggle('hot',hot);dot.classList.toggle('on-dark',dk);ring.classList.toggle('on-dark',dk);ring._s=hot?1.7:1});
 ticks.push(function(dt){
  rx+=(mx-rx)*Math.min(1,dt*14);ry+=(my-ry)*Math.min(1,dt*14);
  dot.style.transform='translate3d('+mx+'px,'+my+'px,0)';
  ring.style.transform='translate3d('+rx+'px,'+ry+'px,0) scale('+(ring._s||1)+')'})});

/* ====== 7. NÚT DISCORD ====== */
M(function(){
 var a=$('htJoin'),msg=$('htMsg');if(!a)return;
 if(DISCORD_URL){a.href=DISCORD_URL;a.target='_blank';a.rel='noopener noreferrer';return}
 a.addEventListener('click',function(e){e.preventDefault();if(msg){msg.textContent='Cổng Discord sắp mở. Hãy quay lại sớm nhé!';clearTimeout(msg._t);msg._t=setTimeout(function(){msg.textContent=''},3600)}})});

/* ====== VÒNG LẶP CHUNG ====== */
var last=0;
function frame(t){requestAnimationFrame(frame);var dt=Math.min((t-last)/1000||0,.05);last=t;if(document.hidden)return;ticks.forEach(function(f){M(function(){f(dt)})})}
requestAnimationFrame(function(t){last=t;frame(t)});
})();
