// المخزن: إذا في سيرفر (api.php) بيستعمله، وإذا ما في بيحفظ على هاد الجهاز بس.
window.Store=(()=>{
 const M=window.MENU,items={};for(const s of['mezze','grill','sweet','drink'])M[s].items.forEach(d=>items[d.id]={...d,s});
 const price=l=>{const d=items[l.id];return d.p-d.no.filter(o=>l.no.includes(o[0])).reduce((a,o)=>a+o[2],0)+l.plus.reduce((a,k)=>a+M.plus[k][1],0)};
 const pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
 const fail=(m,x)=>Object.assign(new Error(m),{why:m,...x});
 let server=false,out=[];
 // ——— السيرفر
 const call=async(a,body,q='')=>{let r;try{r=await fetch(`api.php?a=${a}${q}`,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})}catch(e){throw fail('net')}
  let j;try{j=await r.json()}catch(e){throw fail('net')}if(!r.ok)throw fail(j.error||'net',j);return j};
 // ——— هاد الجهاز
 let mem={bookings:[],orders:[],out:[]};
 const get=()=>{try{const x=JSON.parse(localStorage.getItem('sabe3-db'));if(x&&x.orders)mem=x}catch(e){}return mem},put=x=>{mem=x;try{localStorage.setItem('sabe3-db',JSON.stringify(x))}catch(e){}};
 const code=p=>p+Array.from({length:5},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');
 // أول مرة: طلبين وحجزين مثال، عشان لوحة المطعم ما تفتح فاضية
 const first=()=>{try{if(localStorage.getItem('sabe3-db'))return}catch(e){return}const day=iso(new Date),L=(id,q,no=[],plus=[])=>({id,q,no,plus}),O=(code,name,kind,area,lines,status)=>({code,day,kind,name,phone:'079 000 0000',area,address:area?'شارع تجربة 7':'',note:'',lines,status,total:lines.reduce((a,l)=>a+price(l)*l.q,0)+(area?M.delivery:0),created:new Date().toISOString()});
  put({bookings:[{code:'KM2LN',day,time:'21:00',tbl:'middle',seats:[6,7],name:'لينا (مثال)',phone:'079 000 0000'},{code:'KS4AM',day,time:'21:00',tbl:'terrace',seats:[2,3,4],name:'سامر (مثال)',phone:'079 000 0000'}],orders:[O('TX7RA','رنا (مثال)','delivery','الرابية',[L('steak',1,['fries'],['sauce','bread']),L('hummus',1)],0),O('TY3ZN','يزن (مثال)','pickup','',[L('knafeh',2)],1)],out:[]})};
 // بالتجربة في كراسي محجوزة كمثال، والسابع دايماً فاضي
 const sample=(d,t,tb)=>tb==='window'&&t==='19:00'?[1,2,3,4,5,6]:[1,2,3,4,5,6].filter(n=>{let h=7;for(const c of d+t+tb+n)h=(h*31+c.charCodeAt(0))>>>0;return h%7<3});
 return{items,price,iso,
  get server(){return server},get out(){return server?out:mem.out},
  async start(){get();try{const j=await call('ping');server=j.ok===1;out=j.out||[]}catch(e){}if(!server)first();return server},
  async refresh(){if(server)try{out=(await call('ping')).out||[]}catch(e){}else get()},
  async seats(day,time){if(server)return(await call('seats',null,`&day=${day}&time=${time}`)).taken;const r={};for(const [k]of M.tables)r[k]=[...sample(day,time,k),...get().bookings.filter(b=>b.day===day&&b.time===time&&b.tbl===k).flatMap(b=>b.seats)];return r},
  async book(b){if(server)return call('book',b);const tk=(await this.seats(b.day,b.time))[b.table];if(b.seats.some(s=>tk.includes(s)))throw fail('taken');const x=get(),c=code('K');x.bookings.push({code:c,day:b.day,time:b.time,tbl:b.table,seats:b.seats,name:b.name,phone:b.phone});put(x);return{code:c}},
  async order(o){if(server)return call('order',o);const x=get(),g=o.lines.find(l=>x.out.includes(l.id));if(g)throw fail('soldout',{id:g.id});const total=o.lines.reduce((a,l)=>a+price(l)*l.q,0)+(o.kind==='delivery'?M.delivery:0),c=code('T');x.orders.unshift({...o,code:c,total,status:0,day:iso(new Date),created:new Date().toISOString()});put(x);return{code:c,total}},
  async track(c){if(server)return call('track',null,'&code='+encodeURIComponent(c));const o=get().orders.find(o=>o.code===c);if(!o)throw fail('none');return o},
  async me(){return server?(await call('me')).owner:true},
  login:p=>call('login',{password:p}),logout:()=>call('logout',{}),
  async all(day){if(server)return call('all',null,'&day='+day);const x=get();return{bookings:[...x.bookings.filter(b=>b.day===day)],orders:x.orders.filter(o=>o.day===day)}},
  sample:(d,t,tb)=>server?[]:sample(d,t,tb),
  async status(c,s){if(server)return call('status',{code:c,status:s});const x=get(),o=x.orders.find(o=>o.code===c);if(o)o.status=s;put(x)},
  async cancel(c){if(server)return call('cancel',{code:c});const x=get();x.bookings=x.bookings.filter(b=>b.code!==c);put(x)},
  async soldout(id,on){if(server){await call('soldout',{id,on});out=on?[...new Set([...out,id])]:out.filter(i=>i!==id);return}const x=get();x.out=x.out.filter(i=>i!==id);if(on)x.out.push(id);put(x)}
 }})();
