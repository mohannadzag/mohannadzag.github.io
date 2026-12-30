(()=>{
const M=MENU,S=Store,all=S.items,SEC=['mezze','grill','sweet','drink'];
const HOME=['hummus','labneh','mhammara','qara','jazar','khubz','syakh'];
const $=(q,r=document)=>r.querySelector(q),src=i=>`img/${i}.webp`,jd=x=>x.toFixed(2)+' د',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num2=s=>s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776);
const app=$('#app'),stage=$('#stage'),table=$('#table'),spin=$('#spin'),flip=$('#flip'),page=$('#page');
let view='',sec='mezze',ids=HOME,r=0,goal=null,vel=0,drag=null,top0=-1,els=[],scale=1,busy=false,timer=0;
// السفرة: كل سطر صحن مع تعديلاته
let cart=[];try{const c=JSON.parse(localStorage.getItem('sabe3-cart2'));if(Array.isArray(c))cart=c.filter(l=>all[l.id]&&l.q>0&&Array.isArray(l.no)&&Array.isArray(l.plus)&&l.plus.every(k=>M.plus[k]))}catch(e){}
const key=l=>[l.id,...l.no,'+',...l.plus].join('|'),have=id=>cart.filter(l=>l.id===id).reduce((a,l)=>a+l.q,0),gone=id=>S.out.includes(id);
const WHY={net:'النت قطع. جرّب كمان مرة.',taken:'في حدا سبقك على كرسي منهم. اختار غيره.',phone:'رقم التلفون مش كامل.',name:'اكتب اسمك.',area:'اكتب المنطقة.',address:'اكتب العنوان.',seats:'اختار كرسي أول.',slow:'طلبات كتير ورا بعض. استنى شوي وجرّب.',password:'كلمة السر غلط.',setup:'لسا ما في كلمة سر. حطها بملف config.php.',day:'هاد الموعد فات. اختار موعد تاني.'};
const why=e=>WHY[e.why]||'صار خطأ. جرّب كمان مرة.';

// ——— الطاولة
const R=325,size=n=>Math.min(262,2*R*Math.sin(Math.PI/n)*.92);
const plates=list=>{const s=size(Math.max(list.length,4));return list.map((id,i)=>`<div class="dish" data-i="${i}"><button style="left:${-s/2}px;top:${-s/2}px;width:${s}px;height:${s}px" aria-label="${all[id].n}"><img src="${src(id)}" alt="" draggable="false"></button></div>`).join('')};
const step=()=>360/(ids.length||1);
const pose=()=>{const st=step();els.forEach((e,i)=>{const a=i*st+r;e.style.transform=`rotate(${a}deg) translateY(${-R}px) rotate(${-a}deg)`});
 const t=((Math.round(-r/st)%ids.length)+ids.length)%ids.length;if(t!==top0){top0=t;els.forEach((e,i)=>e.classList.toggle('top',i===t));tell()}};
const build=(list,from=0)=>{ids=list;spin.innerHTML=plates(list);els=[...spin.children];r=from;goal=null;vel=0;top0=-1;pose()};
const land=(d=0)=>{if(calm)return;els.forEach((e,i)=>e.firstChild.animate([{opacity:0,transform:'translateY(120px) scale(2.1)'},{opacity:1,transform:'scale(.95)',offset:.75},{opacity:1,transform:'none'}],{duration:480,delay:d+i*85,easing:'cubic-bezier(.4,0,.6,1)',fill:'backwards'}))};
$('#seats').innerHTML=Array.from({length:7},(_,i)=>{const a=(i+1)*360/7+180;return`<div class="seat${i==6?' mine':''}" style="transform:rotate(${a}deg) translateY(-618px) rotate(180deg)"><i></i></div>`}).join('');

const fit=()=>{const wide=innerWidth>=900,m=view==='menu',W=m&&wide?innerWidth*1.15/2.15:document.documentElement.clientWidth,vh=innerHeight;let H,D,y;
 if(m&&wide){H=vh;D=Math.min(W*.88,H-250);y=132+D/2+20;stage.style.height=''}
 else if(m){H=Math.max(500,Math.min(vh*.8,620));D=Math.min(W*1.42,H*1.12,700);y=146+D/2;stage.style.height=H+'px'}
 else{H=Math.max(vh,560);const nm=$('#name').offsetHeight+$('#name').offsetTop,b=$('#sit').offsetHeight+18;D=Math.min(W*.7,(H-nm-b)*.69,620);y=nm+(H-nm-b)/2;stage.style.height=''}
 scale=D/1000;table.style.transform=`translate(${W/2}px,${y}px) scale(${scale})`;table.cx=W/2;table.cy=y;$('#mid').style.top=y+'px';$('#mid').style.width=D*(m&&wide?.36:.4)+'px';
 const nm=$('#name'),k=m?42/nm.offsetHeight*1.25:1;nm.style.transform=m?`translate(${W-nm.offsetLeft-nm.offsetWidth-16}px,${14-nm.offsetTop}px) scale(${k})`:''};

// ——— الدوران
const near=()=>Math.round(r/step())*step();
const to=i=>{const st=step();let d=((-i*st-r)%360+540)%360-180;goal=r+d;vel=0};
const turn=n=>to(((top0+n)%ids.length+ids.length)%ids.length);
let last=performance.now();
const tick=now=>{const dt=Math.min(50,now-last);last=now;
 if(!drag){if(goal!==null){const d=goal-r;r+=d*(calm?1:1-Math.exp(-dt/110));if(Math.abs(d)<.05){r=goal;goal=null}pose()}
  else if(view==='home'&&!calm){r-=dt*.006;pose()}}
 requestAnimationFrame(tick)};
const ang=e=>{const b=stage.getBoundingClientRect();return Math.atan2(e.clientY-b.top-table.cy,e.clientX-b.left-table.cx)*180/Math.PI};
table.addEventListener('pointerdown',e=>{if(e.button)return;drag={a:ang(e),x:e.clientX,y:e.clientY,moved:0,t:e.timeStamp,id:e.pointerId,hit:e.target.closest('.dish')};goal=null;vel=0});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const a=ang(e);let d=((a-drag.a)%360+540)%360-180;drag.a=a;drag.moved=Math.max(drag.moved,Math.hypot(e.clientX-drag.x,e.clientY-drag.y));if(drag.moved<6)return;const dt=Math.max(1,e.timeStamp-drag.t);drag.t=e.timeStamp;vel=vel*.6+d/dt*.4;r+=d;pose()});
const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const g=drag;drag=null;if(g.moved<6&&e.type==='pointerup'){if(g.hit){view==='home'?go('dish/'+ids[+g.hit.dataset.i]):+g.hit.dataset.i===top0?go('dish/'+ids[top0]):to(+g.hit.dataset.i)}else if(view==='home')go('menu');return}
 if(view==='menu'){const st=step();goal=Math.round((r+Math.max(-140,Math.min(140,vel*170)))/st)*st}};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
table.addEventListener('click',e=>{if(e.detail===0){const d=e.target.closest('.dish');if(d)view==='home'||+d.dataset.i===top0?go('dish/'+ids[+d.dataset.i]):to(+d.dataset.i)}});
addEventListener('keydown',e=>{if(view!=='menu'||$('#sheet').open)return;if(e.key==='ArrowRight')turn(-1);if(e.key==='ArrowLeft')turn(1)});

// ——— النص بنص الطاولة
const tell=()=>{if(view!=='menu')return;const d=all[ids[top0]],m=$('#mid');m.children[0].textContent=d.n;m.children[1].textContent=d.t;m.children[2].textContent=jd(d.p);
 if(!calm)m.animate([{opacity:.1,transform:'translate(-50%,-38%)'},{opacity:1,transform:'translate(-50%,-50%)'}],{duration:260,easing:'ease-out'});
 document.querySelectorAll('#list .row').forEach(x=>x.classList.toggle('top',x.dataset.id===d.id));label()};
const label=()=>{const d=all[ids[top0]],n=d&&have(d.id);$('#add').disabled=!!d&&gone(d.id);$('#add').textContent=d&&gone(d.id)?'خلص اليوم':n?`كمان واحد (عندك ${n})`:'ضيفه لسفرتك'};


// ——— القائمة
const row=id=>{const d=all[id],n=have(id);return`<div class="row${gone(id)?' gone':''}" data-id="${id}"><button data-go="dish/${id}" aria-label="افتح ${d.n}"><img src="${src(id)}" alt=""></button><div><h4>${d.n}</h4><p>${d.t}</p>${gone(id)?'<span class="soldtag">خلص اليوم</span>':`<strong>${jd(d.p)}</strong>`}</div><div class="qty">${n?`<b style="padding:0 12px">${n}</b>`:''}<button class="plus" data-put="${id}" aria-label="ضيف ${d.n}">+</button></div></div>`};
const live=s=>M[s].items.filter(d=>!gone(d.id));
let shown=[];
const list=()=>{const m=M[sec];shown=[...S.out];$('#list').innerHTML=`<h3>كل ال${m.name}</h3>${live(sec).map(d=>row(d.id)).join('')||'<p>خلص كل القسم اليوم.</p>'}<p class="foot">سابع كرسي مطعم وهمي للتجربة · الأسعار مثال<br>${again()}${by}</p>`;document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.s===sec))};
$('#tabs').innerHTML=SEC.map(s=>`<button role="tab" data-s="${s}">${M[s].name}</button>`).join('');
const section=(s,pick=0)=>{if(busy)return;sec=s;list();if(!live(s).length){ids=[];spin.innerHTML='';els=[];top0=-1;return}const l=live(s).map(d=>d.id),fill=()=>{build(l,-pick*360/l.length);land(120)};
 if(calm){fill();return}busy=true;const o={duration:260,fill:'forwards'};
 flip.animate([{transform:'perspective(2400px) rotateX(0)'},{transform:'perspective(2400px) rotateX(90deg)'}],{...o,easing:'ease-in'}).finished.then(a=>{fill();const b=flip.animate([{transform:'perspective(2400px) rotateX(-90deg)'},{transform:'perspective(2400px) rotateX(0)'}],{...o,duration:380,easing:'cubic-bezier(.2,.9,.3,1.1)'});a.cancel();b.finished.then(()=>{b.cancel();busy=false})})};

// ——— التنقل
const go=h=>{if(location.hash==='#'+h)route();else location.hash=h};
const head=on=>`<header class="head"><button class="logo" data-go="home">سابع كرسي</button><button data-go="menu">المنيو</button><button data-go="book" class="${on==='book'?'on':''}">الحجز</button><button data-cart>سفرتك <b>${num()}</b></button></header>`;
const by='<a href="https://ig.me/m/aiwithmohannad" target="_blank" rel="noopener">برمجة مهند · بدّك موقع زيه؟</a>';
let mine0='';try{mine0=localStorage.getItem('sabe3-last')||''}catch(e){}
const again=()=>mine0?`<button data-go="track/${esc(mine0)}">تابع طلبك</button>`:'';
const foot=()=>`<footer class="site">سابع كرسي مطعم وهمي للتجربة · الأسعار مثال<br>${again()}${by}<br><button data-go="admin">دخول صاحب المطعم</button></footer>`;
const route=()=>{clearInterval(timer);if($('#sheet').open)$('#sheet').close();const [v,x]=(location.hash.slice(1)||'home').split('/'),old=view;
 view=['home','menu','dish','book','track','admin'].includes(v)?v:'home';if(view==='dish'&&!all[x])view='menu';
 const st=view==='home'||view==='menu';stage.hidden=!st;page.hidden=st;app.classList.toggle('on-menu',view==='menu');$('#list').hidden=view!=='menu';scrollTo(0,0);
 if(view==='menu'){fit();if(old==='dish'&&last0)sec=all[last0].s;busy=false;section(sec,Math.max(0,live(sec).findIndex(d=>d.id===last0)))}
 else if(view==='home'){$('#homeby').innerHTML=again()+by;fit();build(HOME);land(250)}
 else({dish,book,track,admin})[view](x);
 if(view==='menu')timer=setInterval(vanish,8000);
 document.title={home:'سابع كرسي',menu:'المنيو · سابع كرسي',dish:(all[x]||{}).n+' · سابع كرسي',book:'احجز كرسيك · سابع كرسي',track:'طلبك · سابع كرسي',admin:'لوحة المطعم · سابع كرسي'}[view];count()};
let last0=null;
const vanish=async()=>{const was=shown;await S.refresh();if(S.out.join()===was.join()||view!=='menu')return;const hit=[...document.querySelectorAll('#list .row')].filter(e=>gone(e.dataset.id)&&!was.includes(e.dataset.id));
 if(!calm)await Promise.all(hit.map(e=>{const h=e.offsetHeight;e.style.overflow='hidden';return e.animate([{height:h+'px',opacity:1},{height:h+'px',opacity:0,transform:'translateX(-60px)',offset:.55},{height:0,opacity:0,padding:0}],{duration:620,easing:'ease-in-out',fill:'forwards'}).finished}));if(view==='menu')section(sec)};

// ——— صفحة الصحن
const dish=id=>{last0=id;const d=all[id],l={id,no:[],plus:[],q:1};let shown=d.p;
 page.className='page';page.innerHTML=head()+`<div class="dish2"><div class="hero"><div class="wood"></div><div id="plate">${id==='steak'?`<img src="${src('p_empty')}" alt=""><img class="part" src="${src('p_meat')}" alt="${d.n}"><img class="part" data-part="fries" src="${src('p_fries')}" alt="">`:`<img src="${src(id)}" alt="${d.n}">`}</div><div id="sides"></div></div>
 <div class="cream"><div class="wrap"><div class="title"><h2>${d.n}</h2><strong id="pz" aria-live="polite">${jd(d.p)}</strong></div><p class="lead">${d.t}</p>
 ${d.no.length?`<h3>بتشيل إشي؟</h3><div class="opts">${d.no.map(o=>`<button class="opt" data-no="${o[0]}" aria-pressed="false">بدون ${o[1].replace(/^ال/,'ال')}${o[2]?`<small>−${o[2].toFixed(2)}</small>`:''}</button>`).join('')}</div>`:''}
 ${d.plus.length?`<h3>بتزيد إشي؟</h3><div class="opts">${d.plus.map(k=>`<button class="opt" data-plus="${k}" aria-pressed="false">${M.plus[k][0]}<small>+${M.plus[k][1].toFixed(2)}</small></button>`).join('')}</div>`:''}
 <div class="buy"><div class="qty"><button class="plus" data-q="1" aria-label="زيد">+</button><b id="qn" style="padding:0 8px">1</b><button data-q="-1" aria-label="نقّص">−</button></div><button class="big" id="take"></button></div></div></div></div>`;
 const pz=$('#pz'),take=$('#take');
 const draw=()=>{const to=S.price(l)*l.q,from=shown;shown=to;take.disabled=gone(id);take.textContent=gone(id)?'خلص اليوم':'ضيفه لسفرتك';$('#qn').textContent=l.q;
  if(calm||from===to){pz.textContent=jd(to);return}const t0=performance.now(),f=n=>{if(shown!==to)return;const k=Math.min(1,(n-t0)/380);pz.textContent=jd(from+(to-from)*k*(2-k));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);pz.animate([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:380})};
 page.onclick=e=>{const b=e.target.closest('button');if(!b)return;const {no,plus,q}=b.dataset;
  if(no||plus){const a=no?l.no:l.plus,k=no||plus,i=a.indexOf(k);i<0?a.push(k):a.splice(i,1);b.setAttribute('aria-pressed',i<0);
   const part=no&&$(`[data-part="${no}"]`);if(part)part.classList.toggle('away',i<0);
   if(plus){const box=$('#sides');if(i<0){const m=new Image();m.src=src(M.plus[k][2]);m.alt='';m.dataset.k=k;m.className='fall';box.append(m)}else $(`[data-k="${k}"]`,box).remove()}draw()}
  else if(q){l.q=Math.max(1,Math.min(20,l.q+ +q));draw()}
  else if(b===take){const o=d.no.map(x=>x[0]).filter(x=>l.no.includes(x)),pl=d.plus.filter(x=>l.plus.includes(x));change({id,no:o,plus:pl},l.q);take.textContent='صار بسفرتك';setTimeout(()=>{if(take.isConnected)draw()},1300)}};
 draw()};

// ——— الحجز
const DAY=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],MON=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
const days=()=>Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return{v:S.iso(d),n:i===0?'اليوم':i===1?'بكرا':DAY[d.getDay()],t:`${d.getDate()} ${MON[d.getMonth()]}`}});
const hour=t=>{const h=+t.slice(0,2);return`${h>12?h-12:h}:${t.slice(3)}`},chairs=(n)=>n===1?'كرسي واحد':n===2?'كرسيين':n<11?n+' كراسي':n+' كرسي';
const dayName=v=>{const d=new Date(v+'T12:00');return`${DAY[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`};
const around=(cls,lab)=>Array.from({length:7},(_,i)=>{const a=(i+1)*2*Math.PI/7+Math.PI,x=50+42*Math.sin(a),y=50-42*Math.cos(a);return`<button class="ch ${cls(i+1)}" data-seat="${i+1}" style="left:${x}%;top:${y}%;--a:${a*180/Math.PI+180}deg" aria-label="${lab(i+1)}"><i></i><b>${i+1}</b></button>`}).join('');
const now=()=>{const d=new Date();return d.toTimeString().slice(0,5)};
const book=()=>{const D=days(),live=d=>M.times.filter(t=>d!==D[0].v||t>now());
 const b={day:live(D[0].v).length?D[0].v:D[1].v,table:M.tables[0][0],seats:[7],time:''};b.time=live(b.day).includes('19:00')?'19:00':live(b.day)[0];let taken={},form={name:'',phone:''};
 page.className='page';page.innerHTML=head('book')+`<div class="cream"><div class="wrap bookwrap"><h2>اختار كرسيك</h2><p class="lead">اكبس عالكرسي اللي بدّك ياه، والسابع إلك.</p><div class="bk"><div><div class="strip" id="ds"></div><div class="strip" id="ts"></div><div class="strip" id="bs"></div><div id="floor"></div><div class="key"><span style="--k:#f0c9a4">فاضي</span><span style="--k:var(--sun)">إلك</span><span style="--k:#b9a79b">محجوز</span></div></div>
 <form id="bf" novalidate><label class="f">الاسم<input name="name" autocomplete="name" maxlength="60"></label><label class="f">رقم التلفون<input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" dir="ltr" style="text-align:right"></label>${S.server?'':'<p class="note">تجربة: الحجز بيضل على جهازك، وما بيوصل لحدا.</p>'}<p class="err" role="alert"></p><button class="big" id="bgo"></button></form></div></div></div>`+foot();
 const err=$('#bf .err');
 const paint=()=>{const T=live(b.day);
  $('#ds').innerHTML=D.map(d=>`<button class="opt" data-day="${d.v}" aria-pressed="${d.v===b.day}"${live(d.v).length?'':' disabled'}>${d.n}<small>${d.t}</small></button>`).join('');
  $('#ts').innerHTML=T.map(t=>`<button class="opt" data-time="${t}" aria-pressed="${t===b.time}">${hour(t)}</button>`).join('');
  $('#bs').innerHTML=M.tables.map(([k,n])=>`<button class="opt" data-table="${k}" aria-pressed="${k===b.table}">${n}</button>`).join('');
  const f=taken[b.table]||[];b.seats=b.seats.filter(n=>!f.includes(n));
  $('#floor').innerHTML=`<div class="top">${esc(M.tables.find(x=>x[0]===b.table)[1])}<small>${7-f.length?'فاضي '+(7-f.length)+' من 7':'مليانة'}</small></div>`+around(n=>f.includes(n)?'full':b.seats.includes(n)?'mine':'',n=>`كرسي ${n}، ${f.includes(n)?'محجوز':b.seats.includes(n)?'إلك':'فاضي'}`);btn()};
 const btn=()=>{const g=$('#bgo');g.disabled=!b.seats.length;g.textContent=b.seats.length?`احجز ${chairs(b.seats.length)}، ${hour(b.time)}`:'اختار كرسي'};
 let ask=0;const load=async()=>{const n=++ask;try{const t=await S.seats(b.day,b.time);if(n!==ask||view!=='book')return;taken=t;paint()}catch(e){err.textContent=why(e)}};
 page.onclick=e=>{const x=e.target.closest('button');if(!x)return;const {day,time,table,seat}=x.dataset;
  if(day){b.day=day;if(!live(day).includes(b.time))b.time=live(day)[0];paint();load()}else if(time){b.time=time;paint();load()}else if(table){b.table=table;b.seats=(taken[table]||[]).includes(7)?[]:[7];paint()}
  else if(seat){const n=+seat;if(x.classList.contains('full')){x.classList.remove('no');void x.offsetWidth;x.classList.add('no');return}const i=b.seats.indexOf(n);i<0?b.seats.push(n):b.seats.splice(i,1);x.classList.toggle('mine',i<0);x.setAttribute('aria-label',`كرسي ${n}، ${i<0?'إلك':'فاضي'}`);btn()}};
 $('#bf').onsubmit=async e=>{e.preventDefault();err.textContent='';const f=e.target,name=f.name.value.trim(),phone=num2(f.phone.value.trim());
  if(!name){err.textContent=WHY.name;f.elements.name.focus();return}if(phone.replace(/\D/g,'').length<9){err.textContent=WHY.phone;f.phone.focus();return}
  $('#bgo').disabled=true;try{const j=await S.book({...b,seats:[...b.seats].sort(),name,phone});
   page.onclick=null;$('.bookwrap').innerHTML=`<div style="max-width:460px;margin:auto"><h2>كرسيك محجوز</h2><div class="ticket"><h3>${esc(dayName(b.day))}</h3><p>الساعة ${hour(b.time)} · ${esc(M.tables.find(x=>x[0]===b.table)[1])}</p><p>${b.seats.length>1?'الكراسي':'الكرسي'} ${b.seats.sort().join(' و')} · ${esc(name)}</p><div class="code">${esc(j.code)}</div></div><p class="lead" style="text-align:center;margin-top:14px">ورجي الرقم لما توصل.</p><button class="big" data-go="menu">شوف المنيو</button></div>`;scrollTo(0,0)}
  catch(e2){err.textContent=why(e2);$('#bgo').disabled=false;if(e2.why==='taken')load()}};
 paint();load();timer=setInterval(load,8000)};

// ——— متابعة الطلب
const STEP=['وصلنا طلبك','عم ينطبخ','عالطريق','وصل، صحتين'],STEP2=['وصلنا طلبك','عم ينطبخ','جاهز، تعال خده','استلمته، صحتين'];
const lineText=l=>{const d=all[l.id],x=[...l.no.map(k=>'بدون '+(d.no.find(o=>o[0]===k)||[,''])[1]),...l.plus.map(k=>'مع '+M.plus[k][0])];return{n:`${l.q>1?l.q+' × ':''}${d.n}`,x:x.join('، ')}};
const track=c=>{page.className='page';page.innerHTML=head()+`<div class="cream"><div class="wrap"><h2>طلبك</h2><div id="tk"><p class="lead">لحظة…</p></div></div></div>`+foot();page.onclick=null;let was=-1;
 const load=async()=>{try{const o=await S.track(c);if(view!=='track'||o.status===was)return;was=o.status;const T=o.kind==='pickup'?STEP2:STEP;$('#tk').innerHTML=`<p class="lead">رقم الطلب <b dir="ltr">${esc(o.code)}</b> · ${jd(+o.total)} · الدفع عند الاستلام</p><ol class="road">${T.map((t,i)=>`<li class="${i<=o.status?'ok':''} ${i===+o.status?'now':''}">${t}</li>`).join('')}</ol>${o.lines.map(l=>{const t=lineText(l);return`<div class="card"><header><span>${t.n}</span></header>${t.x?`<p>${t.x}</p>`:''}</div>`}).join('')}`}
  catch(e){if(was<0)$('#tk').innerHTML=`<p class="lead">${e.why==='none'?'ما لقينا طلب بهاد الرقم.':why(e)}</p><button class="big" data-go="menu">ارجع للمنيو</button>`}};load();timer=setInterval(load,4000)};

// ——— لوحة صاحب المطعم
const admin=async()=>{page.className='page boss';page.onclick=null;page.innerHTML=head()+'<div class="cream"><div class="wrap" id="bx"></div></div>';const bx=$('#bx');let ok=false;try{ok=await S.me()}catch(e){}if(view!=='admin')return;
 if(!ok){bx.innerHTML=`<form style="max-width:380px"><h2>لوحة المطعم</h2><label class="f">كلمة السر<input id="passw" type="password" autocomplete="current-password"></label><p class="err" role="alert"></p><button class="big">ادخل</button></form>`;$('form',bx).onsubmit=async e=>{e.preventDefault();try{await S.login($('#passw').value);admin()}catch(x){$('.err',bx).textContent=why(x)}};return}
 const D=days();let day=D[0].v,time=M.times.find(t=>t>now())||'19:00',data={orders:[],bookings:[]},seen=null,pick=null;
 bx.innerHTML=`<div class="title"><h2>لوحة المطعم</h2>${S.server?'<button class="ghost" data-x="out" style="min-height:44px">اطلع</button>':''}</div>${S.server?'':'<p class="note">نسخة تجربة: الحجوزات والطلبات محفوظة على هاد الجهاز بس. الكراسي الرمادية مثال.</p>'}<div class="strip" id="ds"></div><div class="stats" id="sts"></div><div class="cols"><section><h3>الطاولات</h3><div class="strip" id="ts"></div><div class="tables" id="tb"></div><div id="who"></div></section><section><h3>الطلبات</h3><div id="os"></div></section></div><h3>شو خلص من المطبخ؟</h3><div class="toggles" id="tg"></div>`;
 const paint=()=>{const B=data.bookings.filter(b=>b.time===time),O=data.orders;
  $('#ds').innerHTML=D.map(d=>`<button class="opt" data-day="${d.v}" aria-pressed="${d.v===day}">${d.n}<small>${d.t}</small></button>`).join('');
  $('#ts').innerHTML=M.times.map(t=>{const n=data.bookings.filter(b=>b.time===t).reduce((a,b)=>a+b.seats.length,0);return`<button class="opt" data-time="${t}" aria-pressed="${t===time}"><span>${hour(t)}</span>${n?`<small>${chairs(n)}</small>`:''}</button>`}).join('');
  $('#sts').innerHTML=`<div><b>${jd(O.reduce((a,o)=>a+ +o.total,0))}</b>مبيعات الطلبات</div><div><b>${O.length}</b>طلبات</div><div><b>${data.bookings.reduce((a,b)=>a+b.seats.length,0)}</b>${data.bookings.reduce((a,b)=>a+b.seats.length,0)>10?'كرسي محجوز':'كراسي محجوزة'}</div>`;
  $('#tb').innerHTML=M.tables.map(([k,n])=>{const s={};B.filter(b=>b.tbl===k).forEach(b=>b.seats.forEach(i=>s[i]=b)),x=S.sample(day,time,k);return`<div class="mini" data-t="${k}"><div class="top">${n}</div>${around(i=>s[i]?'busy':x.includes(i)?'full':'',i=>s[i]?`كرسي ${i}، ${esc(s[i].name)}`:`كرسي ${i}`)}</div>`}).join('');
  const w=pick&&data.bookings.find(b=>b.code===pick);$('#who').innerHTML=w?`<div class="card"><header><span>${esc(w.name)}</span><span dir="ltr">${esc(w.phone)}</span></header><p>${hour(w.time)} · ${chairs(w.seats.length)} · <span dir="ltr">${esc(w.code)}</span></p><button class="cut" data-cut="${esc(w.code)}">الغي الحجز</button></div>`:'<p class="lead">اكبس على كرسي أحمر عشان تشوف الاسم.</p>';
  $('#os').innerHTML=O.length?O.map(o=>{const T=o.kind==='pickup'?STEP2:STEP,s=+o.status;return`<div class="card${seen&&!seen.has(o.code)?' new':''}"><header><span>${esc(o.name)}</span><span>${jd(+o.total)}</span></header><p>${o.kind==='pickup'?'استلام من المطعم':esc(o.area)+'، '+esc(o.address)} · <span dir="ltr">${esc(o.phone)}</span></p>${o.lines.map(l=>{const t=lineText(l);return`<p><b style="color:var(--ink)">${t.n}</b>${t.x?' · '+t.x:''}</p>`}).join('')}${o.note?`<p>ملاحظة: ${esc(o.note)}</p>`:''}${s<3?`<button class="big" data-next="${esc(o.code)}" data-s="${s+1}">${['ابدأ الطبخ',o.kind==='pickup'?'صار جاهز':'طلع عالطريق','وصل'][s]}</button>`:`<p style="margin-top:8px;color:#1f7a4d;font-weight:700">${T[3]}</p>`}</div>`}).join(''):'<p class="lead">لسا ما في طلبات لهاد اليوم.</p>';
  seen=new Set(O.map(o=>o.code));
  $('#tg').innerHTML=SEC.flatMap(s=>M[s].items).map(d=>`<button class="tg" data-off="${d.id}" aria-pressed="${gone(d.id)}"><img src="${src(d.id)}" alt="">${d.n}<span>${gone(d.id)?'خلص':'موجود'}</span></button>`).join('')};
 let sig='';const load=async f=>{try{const x=await S.all(day);if(view!=='admin')return;const g=JSON.stringify(x);if(f||g!==sig){sig=g;data=x;paint()}}catch(e){if(e.why==='login')admin()}};
 page.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;
  if(x.day){day=x.day;pick=null;seen=null;load(1)}else if(x.time){time=x.time;pick=null;paint()}else if(x.seat){const t=b.closest('.mini').dataset.t,w=data.bookings.find(q=>q.time===time&&q.tbl===t&&q.seats.includes(+x.seat));pick=w?w.code:null;paint()}
  else if(x.next){await S.status(x.next,+x.s);load(1)}else if(x.cut){if(b.dataset.sure){await S.cancel(x.cut);pick=null;load(1)}else{b.dataset.sure=1;b.textContent='أكيد؟ اكبس كمان مرة'}}
  else if(x.off){await S.soldout(x.off,!gone(x.off));paint()}else if(x.x==='out'){await S.logout();admin()}};
 load(1);timer=setInterval(load,4000)};

// ——— السفرة والطلب
const save=()=>{try{localStorage.setItem('sabe3-cart2',JSON.stringify(cart))}catch(e){}};
const num=()=>cart.reduce((a,l)=>a+l.q,0),total=()=>cart.reduce((a,l)=>a+S.price(l)*l.q,0);
const pic=l=>src(l.id==='steak'&&l.no.includes('fries')?'steak_no':l.id);
const words=n=>n===1?'صحن واحد':n===2?'صحنين':n<11?n+' صحون':n+' صحن';
const count=()=>{const n=num();document.querySelectorAll('#cart b,[data-cart] b').forEach(b=>b.textContent=n);const f=$('#float');f.classList.toggle('off',!n||view!=='menu');f.children[0].textContent='سفرتك: '+words(n);f.children[1].textContent=jd(total());if(view==='menu')label()};
const change=(l,d,from)=>{const i=cart.findIndex(x=>key(x)===key(l));if(i<0){if(d>0)cart.push({...l,q:d})}else{cart[i].q=Math.min(30,cart[i].q+d);if(cart[i].q<=0)cart.splice(i,1)}save();count();if($('#sheet').open)sheet();if(view==='menu'){const e=$(`#list .row[data-id="${l.id}"]`);if(e){const t=e.classList.contains('top');e.outerHTML=row(l.id);if(t)$(`#list .row[data-id="${l.id}"]`).classList.add('top')}}
 if(d>0&&from&&!calm){const a=from.getBoundingClientRect(),b=$('#float').getBoundingClientRect(),m=new Image();m.src=src(l.id);m.className='fly';m.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;document.body.append(m);const y=innerHeight-44-a.top-a.height/2,z=b.left+b.width/2-a.left-a.width/2;m.animate([{transform:'none'},{transform:`translate(${z*.5}px,${y*.35-60}px) scale(.8)`,offset:.45},{transform:`translate(${z}px,${y}px) scale(.18)`}],{duration:620,easing:'ease-in'}).finished.then(()=>m.remove())}};
let kind='delivery',who={};
const sheet=()=>{const n=cart.length,s=size(Math.max(n,5));$('#mine').innerHTML='<div class="wood"></div>'+cart.map((l,i)=>{const a=i*360/n;return`<div class="dish" style="transform:rotate(${a}deg) translateY(${n===1?0:-R}px) rotate(${-a}deg)"><button tabindex="-1" style="left:${-s/2}px;top:${-s/2}px;width:${s}px;height:${s}px"><img src="${pic(l)}" alt=""></button></div>`}).join('');
 $('#lines').innerHTML=cart.map((l,i)=>{const t=lineText({...l,q:1});return`<div class="row"><img src="${pic(l)}" alt=""><div><h4>${t.n}</h4>${t.x?`<p class="with">${t.x}</p>`:''}<strong>${jd(S.price(l)*l.q)}</strong></div><div class="qty"><button class="plus" data-i="${i}" data-d="1" aria-label="زيد">+</button><b style="padding:0 8px">${l.q}</b><button data-i="${i}" data-d="-1" aria-label="نقّص">−</button></div></div>`}).join('');
 $('#empty').hidden=!!n;$('#sum').hidden=$('#pay').hidden=!n;const del=kind==='delivery';$('#fee').hidden=!n||!del;$('#fee').lastChild.textContent=jd(M.delivery);$('#sum').lastChild.textContent=jd(total()+(del?M.delivery:0));
 document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));document.querySelectorAll('.del').forEach(x=>x.hidden=!del)};
const open=()=>{$('#pay .note').hidden=S.server;$('#pay .err').textContent='';sheet();$('#sheet').showModal()};
$('#of').onsubmit=async e=>{e.preventDefault();const f=e.target.elements,er=$('#pay .err');er.textContent='';const v=k=>k==='phone'?num2(f[k].value.trim()):f[k].value.trim(),need=['name','phone',...(kind==='delivery'?['area','address']:[])];
 for(const k of need)if(!v(k)||(k==='phone'&&v(k).replace(/\D/g,'').length<9)){er.textContent=WHY[k];f[k].focus();return}
 const b=$('#order');b.disabled=true;try{const j=await S.order({kind,name:v('name'),phone:v('phone'),area:v('area'),address:v('address'),note:v('note'),lines:cart.map(({id,no,plus,q})=>({id,no,plus,q}))});cart=[];save();mine0=j.code;try{localStorage.setItem('sabe3-last',mine0)}catch(e){}$('#sheet').close();go('track/'+j.code)}
 catch(x){er.textContent=x.why==='soldout'?`${(all[x.id]||{}).n||'صنف'} خلص اليوم. شيله من السفرة.`:why(x)}b.disabled=false};

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;
 if(x.go)go(x.go);else if('cart'in x||b.id==='cart'||b.id==='float')open();else if(x.put)change({id:x.put,no:[],plus:[]},1,$('img',b.closest('.row')));
 else if(x.d)change(cart[+x.i],+x.d);else if(x.kind){kind=x.kind;sheet()}else if(b.closest('#tabs')&&x.s!==sec)section(x.s)});
$('#home').onclick=()=>go('home');$('#prev').onclick=()=>turn(-1);$('#next').onclick=()=>turn(1);$('#see').onclick=()=>go('dish/'+ids[top0]);
$('#add').onclick=()=>change({id:ids[top0],no:[],plus:[]},1,$('img',els[top0]));
$('#close').onclick=()=>$('#sheet').close();$('#back').onclick=()=>{$('#sheet').close();go('menu')};$('#sheet').onclick=e=>{if(e.target===$('#sheet'))$('#sheet').close()};
addEventListener('resize',()=>{if(!stage.hidden)fit()});addEventListener('hashchange',route);document.fonts&&document.fonts.ready.then(()=>{if(!stage.hidden)fit()});
S.start().then(()=>{if(view==='menu'){list();label()}else if(['book','track','admin'].includes(view))route()});
route();requestAnimationFrame(tick);
})();
