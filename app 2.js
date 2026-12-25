const $=i=>document.getElementById(i),F=['table','client','phone','address','items','notes'],TYPES=['SUR PLACE','À EMPORTER','LIVRAISON'];
let db={s:{name:'LECARNIVORE',ip:'192.168.1.21',model:'TM-T20II',width:'80',show:'1'},next:1,orders:[],draft:{type:TYPES[0]},pending:null};
let broken=false;
try{const v=localStorage.getItem('lc');if(v)db=JSON.parse(v)}catch(e){broken=true;alert('Données illisibles : impression bloquée pour ne rien écraser.')}
const store=()=>{if(broken)return false;try{localStorage.setItem('lc',JSON.stringify(db));return true}catch(e){alert('Échec de l’enregistrement : stockage plein ou bloqué.');return false}};
const num=n=>String(n).padStart(3,'0'),find=n=>db.orders.find(o=>o.id===n);
function ui(){const d=db.draft;$('name').textContent=db.s.name;$('info').textContent='N° '+num(d.id?find(d.id).n:db.next)+', '+new Date().toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'});
[...$('types').children].forEach(b=>b.className=b.textContent==d.type?'on':'');$('tableBox').hidden=d.type!=TYPES[0];$('delivery').hidden=d.type!=TYPES[2];
$('confirm').hidden=!db.pending;$('print').textContent=db.pending?'RELANCER L’IMPRESSION':'IMPRIMER LA COMMANDE';
if(db.pending)$('ask').textContent='Le bon N° '+num(find(db.pending.id).n)+' est-il sorti de l’imprimante ?'}
function fill(){F.forEach(k=>$(k).value=db.draft[k]||'')}
function send(o,copy){db.pending={id:o.id,copy};if(!store())return;ui();
location.href='tmprintassistant://tmprintassistant.epson.com/print?ver=1&data-type=eposprintxml&data='+encodeURIComponent(xml(lines(o,db.s,copy)))}
TYPES.forEach(t=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{db.draft.type=t;store();ui()};$('types').append(b)});
F.forEach(k=>$(k).oninput=()=>{db.draft[k]=$(k).value;store()});
$('print').onclick=()=>{if(db.pending)return send(find(db.pending.id),db.pending.copy);
const d=db.draft;if(!(d.items||'').trim())return alert('Écrivez la commande avant d’imprimer.');
let o=d.id&&find(d.id);if(!o){o={id:Date.now(),n:db.next++,at:Date.now()};db.orders.push(o);d.id=o.id}
F.forEach(k=>o[k]=d[k]||'');o.type=d.type;send(o,false)};
function reset(){db.draft={type:TYPES[0]};fill()}
$('yes').onclick=()=>{const p=db.pending;find(p.id).ok=true;db.pending=null;if(db.draft.id===p.id)reset();store();ui();list()};
$('no').onclick=()=>{db.pending=null;store();ui();list()};
$('new').onclick=()=>{if(confirm('Vider la saisie ?')){reset();db.pending=null;store();ui()}};
function list(){const q=$('q').value.trim().toLowerCase();$('list').textContent='';
[...db.orders].reverse().filter(o=>!q||num(o.n).includes(q)||o.client.toLowerCase().includes(q)).forEach(o=>{const x=document.createElement('details'),h=document.createElement('summary'),p=document.createElement('pre'),b=document.createElement('button');
h.textContent=`N° ${num(o.n)}, ${o.type}, ${o.client}, ${new Date(o.at).toLocaleString('fr-FR')}, ${o.ok?'sortie confirmée':'NON CONFIRMÉE'}`;h.style.padding='14px 0';
p.textContent=lines(o,db.s).map(l=>l.t).join('\n');b.textContent='Réimprimer';b.onclick=()=>send(o,!!o.ok);x.append(h,p,b);$('list').append(x)})}
$('q').oninput=list;
const S=['name','ip','model','width','show'];
[...$('tabs').children].forEach(b=>b.onclick=()=>{[...$('tabs').children].forEach(x=>{x.className=x==b?'on':'';$(x.dataset.v).hidden=x!=b});$('print').parentNode.hidden=b.dataset.v!='order';
if(b.dataset.v=='history')list();if(b.dataset.v=='settings'){S.forEach(k=>$('s_'+k).value=db.s[k]);$('s_next').value=db.next}});
$('save').onclick=()=>{S.forEach(k=>db.s[k]=$('s_'+k).value);db.next=Math.max(1,parseInt($('s_next').value)||db.next);if(store()){ui();alert('Réglages enregistrés.')}};
$('backup').onclick=()=>{const f=new File([JSON.stringify(db)],'lecarnivore.json',{type:'application/json'});navigator.share?navigator.share({files:[f]}).catch(()=>{}):alert('Partage non disponible.')};
fill();ui();setInterval(ui,30000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');navigator.storage?.persist?.();
