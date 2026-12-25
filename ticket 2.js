function wrap(s,n){return String(s).split('\n').flatMap(line=>{const out=[];let c='';for(let w of line.trim().split(/\s+/)){while(w.length>n){if(c){out.push(c);c=''}out.push(w.slice(0,n));w=w.slice(n)}if(c&&(c+' '+w).length>n){out.push(c);c=w}else c=c?c+' '+w:w}out.push(c);return out})}
function lines(o,s,copy){const W=s.width=='58'?32:48,L=[],d=new Date(o.at),sep=()=>L.push({t:'-'.repeat(W),w:1});
const add=(t,w=1,b=false,c=false,r=false)=>wrap(t,Math.floor(W/w)).forEach(x=>L.push({t:x,w,b,c,r}));
add(s.name,2,true,true);add('BON DE CUISINE',2,true,true);if(copy)add('RÉIMPRESSION',2,true,true,true);
add('COMMANDE N° '+String(o.n).padStart(3,'0'),2,true,true);
add(o.type+(o.type=='SUR PLACE'&&o.table?' - TABLE '+o.table.padStart(2,'0'):''),2,true,true,true);
add('DATE : '+d.toLocaleDateString('fr-FR'));add('HEURE : '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}));
if(s.show!='0'){if(o.client)add('CLIENT : '+o.client,1,true);if(o.type=='LIVRAISON'){if(o.phone)add('TÉL : '+o.phone,1,true);if(o.address)add(o.address,1,true)}}
sep();add('COMMANDES',1,true);o.items.split('\n').filter(x=>x.trim()).forEach(x=>{add(x.toLocaleUpperCase('fr-FR'),2,true);L.push({t:'',w:1})});
if(o.notes.trim()){sep();add('INSTRUCTIONS CUISINE',2,true,true,true);add(o.notes.toLocaleUpperCase('fr-FR'),2,true)}
sep();return L}
function xml(L){const e=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
return '<epos-print xmlns="http://www.epson-pos.com/schemas/2011/03/epos-print"><text lang="en" smooth="true"/>'+L.map(l=>`<text align="${l.c?'center':'left'}" width="${l.w}" height="${l.w}" em="${!!l.b}" reverse="${!!l.r}">${e(l.t)}&#10;</text>`).join('')+'<feed line="3"/><cut type="feed"/></epos-print>'}
if(typeof module!='undefined')module.exports={lines,xml};
