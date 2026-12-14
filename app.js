const VERSION='1.11.36',DB_VERSION=7,DB='spravaNemovitostiDB';let db,S={p:null,u:null,l:null,form:null};const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],E=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),today=()=>new Date().toISOString().slice(0,10),fmt=v=>{if(!v)return'—';let[y,m,d]=v.split('-');return`${d}.${m}.${y}`},cash=v=>v?Number(v).toLocaleString('cs-CZ')+' Kč':'—',uid=()=>crypto.randomUUID?.()||Date.now()+'';
const C={propertyTypes:['Bytový dům','Rodinný dům','Samostatný byt','Jiná'],unitTypes:['Byt','Nebytový prostor','Garáž','Parkovací stání','Jiná'],unitLayouts:['1+kk','1+1','2+kk','2+1','3+kk','3+1','4+kk','4+1','Jiná'],unitStatuses:['Volná','Obsazená','Rezervovaná','Připravuje se'],leaseStatuses:['Připravovaný','Budoucí','Aktivní','Končící','Ukončený','Zrušený','Archivovaný'],roles:['Hlavní nájemník','Společný nájemník','Další uživatel','Ručitel'],deadlineTypes:['Konec smlouvy','Revize','Vyúčtování','Pojištění','Kontrola','Jiné'],floors:['Suterén','Přízemí','1. patro','2. patro','3. patro','4. patro','5. patro','Podkroví'],meterTypes:['Vodoměr – studená voda','Vodoměr – teplá voda','Vodoměr – společný','Plynoměr','Elektroměr','Měřič tepla','Jiné měřidlo']};
const F={property:[['name','Název','text',1],['type','Typ','cat:propertyTypes'],['street','Ulice','text'],['city','Obec','text'],['postalCode','PSČ','text'],['acquisitionDate','Datum nabytí','date'],['owner','Vlastník / spoluvlastník','text'],['note','Poznámka','textarea']],unit:[['name','Označení jednotky','text',1],['type','Typ','cat:unitTypes'],['floor','Podlaží','cat:floors'],['layout','Dispozice bytu','cat:unitLayouts'],['area','Plocha m²','number'],['status','Stav','cat:unitStatuses'],['usualRent','Obvyklé nájemné','number'],['note','Poznámka','textarea']],lease:[['tenantFirstName','Jméno hlavního nájemníka','text',1],['tenantLastName','Příjmení hlavního nájemníka','text',1],['tenantPhone','Telefon nájemníka','tel'],['tenantEmail','E-mail nájemníka','email'],['tenantRole','Role v nájmu','cat:roles'],['startDate','Začátek nájmu','date',1],['endDate','Konec nájmu','date'],['signatureDate','Datum podpisu','date'],['dueDay','Den splatnosti v měsíci','positiveInt'],['rentAmount','Nájemné','number'],['servicesAmount','Zálohy na služby','number'],['depositRequired','Kauce','number'],['status','Stav','cat:leaseStatuses'],['note','Poznámka','textarea']],person:[['stayFrom1122','Pobyt od','date'],['stayTo1122','Pobyt do','date'],['firstName','Jméno','text',1],['lastName','Příjmení','text',1],['birthDate','Datum narození','date'],['role','Role v nájmu','cat:roles'],['phone','Telefon','tel'],['email','E-mail','email'],['address','Adresa','text'],['note','Poznámka','textarea']],deadline:[['name','Název termínu','text',1],['type','Typ','cat:deadlineTypes'],['date','Datum','date',1],['status','Stav','select:Plánovaný|Splněný|Zrušený'],['note','Poznámka','textarea']]};
function openDB(){return new Promise((ok,no)=>{let r=indexedDB.open(DB,DB_VERSION);r.onupgradeneeded=e=>{let d=r.result,t=r.transaction,m=(n,idx=[],opt={keyPath:'id',autoIncrement:true})=>{let s=d.objectStoreNames.contains(n)?t.objectStore(n):d.createObjectStore(n,opt);idx.forEach(i=>{if(!s.indexNames.contains(i))s.createIndex(i,i)});return s};m('properties');m('units',['propertyId']);m('people');m('leases',['propertyId','unitId','status']);m('leaseTenants',['leaseId','personId']);m('deadlines',['date']);m('monthlyPayments',['leaseId','dueDate','status','periodKey','reminderStatus']);m('paymentReminders',['monthlyPaymentId','leaseId','reminderDate','status']);m('settlements',['leaseId','periodFrom','periodTo','status','resultType']);m('settlementItems',['settlementId','serviceType']);m('propertyServices',['propertyId','serviceType']);m('leaseServiceSettings',['leaseId','serviceType']);m('leaseOccupants',['leaseId','personId']);m('meters',['propertyId','unitId','meterType']);m('meterReadings',['meterId','unitId','leaseId','readingDate']);m('propertySettlements',['propertyId','status']);m('serviceInvoices',['settlementId','propertyId','serviceType','periodFrom','periodTo']);m('invoiceLeaseParticipants',['invoiceId','leaseId','unitId']);m('invoiceFiles',['invoiceId','settlementId']);m('settings',[],{keyPath:'key'});if(e.oldVersion<2)t.objectStore('settings').put({key:'migrationPending',value:true})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}const os=(n,m='readonly')=>db.transaction(n,m).objectStore(n),all=n=>new Promise(o=>{let r=os(n).getAll();r.onsuccess=()=>o(r.result)}),get=(n,id)=>new Promise(o=>{let r=os(n).get(Number(id));r.onsuccess=()=>o(r.result)}),put=(n,v)=>new Promise(o=>{let r=os(n,'readwrite').put(v);r.onsuccess=()=>o(r.result)}),del=(n,id)=>new Promise(o=>{let r=os(n,'readwrite').delete(+id);r.onsuccess=o});async function setting(k,v){if(arguments.length>1)return put('settings',{key:k,value:v});return new Promise(o=>{let r=os('settings').get(k);r.onsuccess=()=>o(r.result?.value)})}function setHeader(title='Přehled'){let el=$('#path');if(el)el.textContent=title}function show(id){let titles={overview:'Přehled',properties:'Nemovitosti',deadlines:'Termíny',service:'Servis'};if(titles[id])setHeader(titles[id]);$$('.view').forEach(x=>x.classList.remove('active'));$('#'+id).classList.add('active');$$('nav button').forEach(x=>x.classList.toggle('on',x.dataset.go===id||['property','unit','lease'].includes(id)&&x.dataset.go==='properties'));scrollTo(0,0)}function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),2400)}async function migrate(){if(!await setting('migrationPending'))return;for(let l of await all('leases')){if(l.tenantId&&!l.primaryTenantId){l.primaryTenantId=l.tenantId;l.startDate=l.startDate||l.start;l.endDate=l.endDate||l.end;l.rentAmount=l.rentAmount||l.rent;await put('leases',l);await put('leaseTenants',{leaseId:l.id,personId:l.tenantId,role:'Hlavní nájemník'})}}await setting('migrationPending',false)}
function personKey(p){return `${(p?.firstName||'').trim().toLocaleLowerCase('cs-CZ')}|${(p?.lastName||'').trim().toLocaleLowerCase('cs-CZ')}|${(p?.email||'').trim().toLocaleLowerCase('cs-CZ')}|${(p?.phone||'').replace(/\s+/g,'')}`}
function validLeasePeople(leaseId,links,people){let seen=new Set(),out=[];for(const link of links.filter(x=>Number(x.leaseId)===Number(leaseId))){let p=people.find(y=>Number(y.id)===Number(link.personId));if(!p)continue;let key=personKey(p)||`id:${p.id}`;if(seen.has(key))continue;seen.add(key);out.push({link,person:p})}return out}
function activeUniqueTenants(leases,links,people){let activeIds=new Set(leases.filter(l=>l.status==='Aktivní').map(l=>Number(l.id))),seen=new Set(),rows=[];for(const link of links.filter(x=>activeIds.has(Number(x.leaseId)))){let p=people.find(y=>Number(y.id)===Number(link.personId));if(!p)continue;let key=personKey(p)||`id:${p.id}`;if(seen.has(key))continue;seen.add(key);rows.push(p)}return rows}

async function migrateSettlementInclusions153(){if(await setting('settlementInclusionsMigrated153'))return 0;let rows=await all('leaseOccupants'),changed=0;for(const x of rows){let legacy=x.includedInWater!==false;if(typeof x.includedInSettlement!=='boolean')x.includedInSettlement=legacy;if(!x.serviceInclusions||typeof x.serviceInclusions!=='object')x.serviceInclusions={water:legacy};else if(typeof x.serviceInclusions.water!=='boolean')x.serviceInclusions.water=legacy;delete x.includedInWater;x.updatedAt=new Date().toISOString();await put('leaseOccupants',x);changed++}await setting('settlementInclusionsMigrated153',true);return changed}function occupantIncluded153(x,serviceType){if(x.includedInSettlement===false)return false;let commonTypes=['commonLighting','cleaning','elevator','waste','septic','commonHeating','otherCommon'],key=commonTypes.includes(serviceType)?'common':serviceType;if(x.serviceInclusions&&typeof x.serviceInclusions[key]==='boolean')return x.serviceInclusions[key];return key==='water'?x.includedInSettlement!==false:false}async function inclusionFields153(x){
 const lease=await get('leases',Number(S.l)),rules=lease?await rulesByYear11111(lease.propertyId):[];
 const settings=(await all('leaseServiceSettings')).filter(q=>Number(q.leaseId)===Number(S.l));
 const services=lease?(await all('propertyServices')).filter(q=>Number(q.propertyId)===Number(lease.propertyId)):[];
 const personRules=rules.filter(r=>/osob/i.test(String(r.method||''))&&/dn/i.test(String(r.method||'')));
 const commonTypes=['commonLighting','cleaning','elevator','waste','septic','commonHeating','otherCommon'];
 const si=x.serviceInclusions||{},seen=new Set();
 let fields=field150('includedInSettlement','Osoba je rozhodná pro rozúčtování','checkbox',x.includedInSettlement!==false)+`<p class="inclusion-help1515">Osobu lze započítat pouze do služeb s metodou Osoby × dny. Ostatní služby se řídí pravidly nájmu.</p><div class="inclusion-subhead1515">Započítat osobu do:</div>`;
 for(const r of personRules){const key=r.serviceType==='water'?'water':commonTypes.includes(r.serviceType)?'common':r.serviceType==='heating'?'heating':null;if(!key||seen.has(key))continue;
  const year=String(r.validFrom||'').slice(0,4),matching=settings.filter(q=>q.serviceType===r.serviceType&&(!q.validFrom||q.validFrom<=r.validTo)&&(!q.validTo||q.validTo>=r.validFrom));
  const chosen=matching.sort((a,b)=>(b.updatedAt||'').localeCompare(a.updatedAt||''))[0];const service=services.find(q=>q.serviceType===r.serviceType);
  if((chosen?chosen.included!==false:service?.defaultIncluded!==false)===false)continue;
  seen.add(key);fields+=field150('service'+key[0].toUpperCase()+key.slice(1),ruleServiceName155(r.serviceType),'checkbox',typeof si[key]==='boolean'?si[key]:key==='water'&&x.includedInSettlement!==false);
 }
 if(!seen.size)fields+='<p class="inclusion-help1515">Pro tento nájem nejsou aktivní služby počítané podle osobodnů.</p>';
 return fields;
}
async function repairLeaseTenantLinks(){let links=await all('leaseTenants'),people=await all('people'),occupants=await all('leaseOccupants'),repaired=0;for(const o of occupants.filter(x=>x.displayName&&!x.personId)){let key=String(o.displayName).trim().toLocaleLowerCase('cs-CZ'),pe=people.find(p=>[p.firstName,p.lastName].filter(Boolean).join(' ').trim().toLocaleLowerCase('cs-CZ')===key);if(!pe){let parts=String(o.displayName).trim().split(/\s+/),lastName=parts.length>1?parts.pop():'',firstName=parts.join(' ');let personId=await put('people',{uuid:uid(),firstName,lastName,birthDate:'',role:'Společný nájemník',phone:'',email:'',address:'',note:'Obnoveno z evidence osob pro rozúčtování.',status:'Aktivní'});pe=await get('people',personId);people.push(pe);repaired++}o.personId=pe.id;o.updatedAt=new Date().toISOString();await put('leaseOccupants',o);if(!links.some(x=>Number(x.leaseId)===Number(o.leaseId)&&Number(x.personId)===Number(pe.id))){let id=await put('leaseTenants',{leaseId:o.leaseId,personId:pe.id,role:pe.role||'Společný nájemník'});links.push({id,leaseId:o.leaseId,personId:pe.id,role:pe.role||'Společný nájemník'});repaired++}}for(const link of links){if(people.some(p=>Number(p.id)===Number(link.personId)))continue;let o=occupants.find(x=>Number(x.leaseId)===Number(link.leaseId)&&x.displayName);if(!o)continue;let parts=String(o.displayName).trim().split(/\s+/),lastName=parts.length>1?parts.pop():'',firstName=parts.join(' '),personId=await put('people',{uuid:uid(),firstName,lastName,birthDate:'',role:link.role||'Společný nájemník',phone:'',email:'',address:'',note:'Obnoveno z vazby nájmu.',status:'Aktivní'});link.personId=personId;await put('leaseTenants',link);o.personId=personId;await put('leaseOccupants',o);people.push(await get('people',personId));repaired++}return repaired}
async function applySavedOrder(id){let box=$('#'+id);if(!box)return;let parent=box.children.length===1&&box.children[0].classList.contains('grid')?box.children[0]:box,order=await setting('order:'+id)||[],nodes=[...parent.children],rank=new Map(order.map((x,i)=>[String(x),i]));nodes.forEach((n,i)=>n.dataset.orderId=n.dataset.property||n.dataset.unit||n.dataset.lease||n.dataset.person||n.dataset.deadline||String(i));nodes.sort((a,b)=>(rank.get(a.dataset.orderId)??9999)-(rank.get(b.dataset.orderId)??9999)).forEach(n=>parent.appendChild(n))}
async function toggleOrder(id,button){let box=$('#'+id);if(!box)return;let parent=box.children.length===1&&box.children[0].classList.contains('grid')?box.children[0]:box,nodes=[...parent.children];nodes.forEach((n,i)=>n.dataset.orderId=n.dataset.property||n.dataset.unit||n.dataset.lease||n.dataset.person||n.dataset.deadline||String(i));if(!button.dataset.active){parent.classList.add('order-mode');button.dataset.active='1';button.textContent='Hotovo';button.classList.add('order-done');nodes.forEach(n=>{let c=document.createElement('div');c.className='order-controls';c.innerHTML='<button type="button" data-move="up">↑</button><button type="button" data-move="down">↓</button>';n.appendChild(c)})}else{await setting('order:'+id,[...parent.children].map(n=>n.dataset.orderId));parent.querySelectorAll('.order-controls').forEach(x=>x.remove());parent.classList.remove('order-mode');button.dataset.active='';button.textContent='Upravit pořadí';button.classList.remove('order-done');toast('Pořadí bylo uloženo')}}
async function overview(){if(typeof upcomingSave1113!=='undefined')await upcomingSave1113;show('overview');let ps=await all('properties'),us=await all('units'),ls=await all('leases'),ds=await all('deadlines'),links=await all('leaseTenants'),people=await all('people'),tenantRows=activeUniqueTenants(ls,links,people);$('#stats').innerHTML=[['Nemovitosti',ps.length,'properties'],['Jednotky',us.length,'units'],['Obsazené',new Set(ls.filter(x=>x.status==='Aktivní').map(x=>x.unitId)).size,'occupied'],['Aktivní nájmy',ls.filter(x=>x.status==='Aktivní').length,'leases'],['Nájemníci',tenantRows.length,'tenants'],['Termíny',ds.length,'deadlines']].map((x,i)=>`<button class="stat stat-clickable stat-tone-${i+1}" data-overview-list="${x[2]}" data-order-id="${x[2]}"><span>${x[0]}</span><b>${x[1]}</b></button>`).join('');await applySavedOrder('stats');$('#overviewProperties').innerHTML=ps.map(p=>tileProperty(p,us,ls)).join('')||'<div class="item">Žádná nemovitost.</div>';await applySavedOrder('overviewProperties');const range1112=Math.max(0,Math.min(90,Number(await setting('upcomingDays1112')??30)||0));const start1112=today();const end1112=new Date(start1112+'T12:00:00');end1112.setDate(end1112.getDate()+range1112);const last1112=[end1112.getFullYear(),String(end1112.getMonth()+1).padStart(2,'0'),String(end1112.getDate()).padStart(2,'0')].join('-');$('#upcoming').innerHTML=ds.filter(x=>(!x.status||String(x.status).trim().toLowerCase()==='plánovaný')&&x.date>=start1112&&x.date<=last1112).sort((a,b)=>(a.date||'').localeCompare(b.date||'')).slice(0,5).map(deadlineHTML).join('')||'<div class="item">Žádné blížící se termíny.</div>';await applySavedOrder('upcoming')}function tileProperty(p,us,ls){return`<button class="tile" data-property="${p.id}"><i>🏢</i><strong>${E(p.name)}</strong><small>${E([p.street,p.city].filter(Boolean).join(', '))}<br>${us.filter(x=>x.propertyId===p.id).length} jednotek • ${ls.filter(x=>x.propertyId===p.id&&x.status==='Aktivní').length} obsazených</small></button>`}async function openOverviewList(type){if(type==='properties')return properties();if(type==='deadlines')return deadlines();show('overviewList');let ps=await all('properties'),us=await all('units'),ls=await all('leases'),links=await all('leaseTenants'),people=await all('people');let titles={properties:'Všechny nemovitosti',units:'Všechny jednotky',occupied:'Obsazené jednotky',leases:'Aktivní nájmy',tenants:'Nájemníci'};setHeader(titles[type]);$('#overviewListTitle').textContent=titles[type];let html='';if(type==='properties')html=ps.map(p=>`<article class="item overview-row" data-property="${p.id}"><div><h3>${E(p.name)}</h3><p>${E([p.street,p.city].filter(Boolean).join(', '))}</p><small>${us.filter(x=>x.propertyId===p.id).length} jednotek</small></div></article>`).join('');if(type==='units'||type==='occupied'){let activeUnitIds=new Set(ls.filter(x=>x.status==='Aktivní').map(x=>Number(x.unitId))),rows=type==='occupied'?us.filter(u=>activeUnitIds.has(Number(u.id))):us;html=`<div class="grid overview-tile-grid">${rows.map(u=>{let p=ps.find(x=>Number(x.id)===Number(u.propertyId));return`<button class="tile" data-unit="${u.id}"><i>🚪</i><strong>${E(u.name)}</strong><span class="badge">${E(u.status||'Jednotka')}</span><small>${E(p?.name||'Nemovitost neuvedena')}<br>${E([u.layout,u.floor,u.area?u.area+' m²':''].filter(Boolean).join(' • '))}</small></button>`}).join('')}</div>`}if(type==='tenants'){
 const today1125=today();const allLinked=new Set(links.map(x=>Number(x.personId)));
 const rows=people.filter(pe=>allLinked.has(Number(pe.id)));
 html=`<div class="grid overview-tile-grid">${rows.map(pe=>{
  const personLinks=links.filter(x=>Number(x.personId)===Number(pe.id));
  const candidates=personLinks.map(link=>({link,lease:ls.find(l=>Number(l.id)===Number(link.leaseId))})).filter(x=>x.lease);
  const active=candidates.find(x=>x.lease.status==='Aktivní'&&(!x.lease.startDate||x.lease.startDate<=today1125)&&(!x.lease.endDate||x.lease.endDate>=today1125));
  const selected=active||candidates.sort((a,b)=>(b.lease.endDate||b.lease.startDate||'').localeCompare(a.lease.endDate||a.lease.startDate||''))[0];
  const status=active?'Aktivní':selected?'Ukončeno':'Bez nájmu';
  const link=selected?.link,lease=selected?.lease,unit=lease&&us.find(u=>Number(u.id)===Number(lease.unitId)),property=unit&&ps.find(q=>Number(q.id)===Number(unit.propertyId));
  return `<button class="tile tenant-tile ${active?'':'tenant-inactive1125'}" data-person="${pe.id}"><span class="tenant-state1125 ${active?'tenant-state-active1125':'tenant-state-ended1125'}">${status}</span><i>👤</i><strong>${E([pe.firstName,pe.lastName].filter(Boolean).join(' '))}</strong><span class="tenant-line tenant-role">${E(link?.role||'Nájemník')}</span><span class="tenant-line">mobil: ${E(pe.phone||'neuveden')}</span><span class="tenant-line tenant-email">mail: ${E(pe.email||'neuveden')}</span><span class="tenant-line tenant-location">${E([property?.name,unit?.name].filter(Boolean).join(' / ')||'Nemovitost / jednotka neuvedena')}</span></button>`
 }).join('')}</div>`}
if(type==='leases'){html=await Promise.all(ls.filter(l=>l.status==='Aktivní').map(async l=>{let u=us.find(x=>Number(x.id)===Number(l.unitId)),p=u&&ps.find(x=>Number(x.id)===Number(u.propertyId)),resolved=validLeasePeople(l.id,links,people),name=resolved[0]?.person?resolved[0].person.firstName+' '+resolved[0].person.lastName:'Nájemník nepřiřazen';return`<article class="item overview-row" data-lease="${l.id}"><div><h3>${E(name)}</h3><p>${E(p?.name||'')} / ${E(u?.name||'')}</p><small>${fmt(l.startDate)} až ${fmt(l.endDate)} • ${cash((+l.rentAmount||0)+(+l.servicesAmount||0))}</small></div></article>`}));html=html.join('')}$('#overviewListBody').innerHTML=html||'<div class="item">Žádné odpovídající záznamy.</div>';await applySavedOrder('overviewListBody')}
async function properties(){show('properties');let ps=await all('properties'),us=await all('units'),ls=await all('leases');$('#propertyGrid').innerHTML=ps.map(p=>tileProperty(p,us,ls)).join('')||'<div class="item">Žádná nemovitost.</div>';await applySavedOrder('propertyGrid')}
async function property(id){let next=+id;if(Number(S.p)!==next){S.u=null;S.l=null}S.p=next;let p=await get('properties',id);show('property');setHeader(p.name);$('#propertyCard').classList.add('editable-card');$('#propertyCard').dataset.editCard='property';$('#propertyCard').innerHTML=`<div class="head"><h2>${E(p.name)}</h2><span class="badge">Nemovitost</span></div><p>${E([p.street,p.city,p.postalCode].filter(Boolean).join(', '))}</p><dl><div><dt>Typ</dt><dd>${E(p.type||'—')}</dd></div><div><dt>Vlastník</dt><dd>${E(p.owner||'—')}</dd></div><div><dt>Datum nabytí</dt><dd class="date">${fmt(p.acquisitionDate)}</dd></div></dl><small class="tap-hint">Klepnutím upravíte nemovitost</small>`;let us=(await all('units')).filter(x=>x.propertyId===p.id),ls=await all('leases'),links=await all('leaseTenants'),pp=await all('people');$('#unitGrid').innerHTML=us.map(u=>{let l=ls.find(x=>x.unitId===u.id&&x.status==='Aktivní'),k=l&&links.find(x=>x.leaseId===l.id),pe=k&&pp.find(x=>x.id===k.personId);return`<button class="tile ${Number(S.u)===Number(u.id)?'current-tile':''}" data-unit="${u.id}" aria-current="${Number(S.u)===Number(u.id)?'true':'false'}">${Number(S.u)===Number(u.id)?'<span class="current-tile-label">Aktuální jednotka</span>':''}<i>🚪</i><strong>${E(u.name)}</strong><span class="unit-status109"><span class="badge">${l?'Obsazená':'Volná'}</span></span><small class="unit-details109">${E([u.layout,u.floor,u.area?u.area+' m²':''].filter(Boolean).join(' · '))||'Údaje o jednotce neuvedeny'}</small><small class="unit-tenant109">${pe?E([pe.firstName,pe.lastName].filter(Boolean).join(' ')):'Nájemník neuveden'}</small></button>`}).join('')||'<div class="item">Žádné jednotky.</div>';await applySavedOrder('unitGrid');await renderPropertyServices150();await renderPropertySettlements150()}
async function unit(id){let next=+id;if(Number(S.u)!==next)S.l=null;S.u=next;let u=await get('units',id),p=await get('properties',u.propertyId);S.p=p.id;show('unit');setHeader(`${p.name} / ${u.name}`);$('#unitCard').classList.add('editable-card');$('#unitCard').dataset.editCard='unit';$('#unitCard').innerHTML=`<div class="head"><h2>${E(u.name)}</h2><span class="badge">${E(u.status||'Jednotka')}</span></div><dl><div><dt>Dispozice bytu</dt><dd>${E(u.layout||'—')}</dd></div><div><dt>Podlaží</dt><dd>${E(u.floor||'—')}</dd></div><div><dt>Plocha</dt><dd>${u.area?u.area+' m²':'—'}</dd></div></dl><small class="tap-hint">Klepnutím upravíte jednotku</small>`;let ls=(await all('leases')).filter(x=>x.unitId===u.id),a=ls.find(x=>x.status==='Aktivní'),ar=ls.filter(x=>['Ukončený','Zrušený','Archivovaný'].includes(x.status));$('#addLease').classList.toggle('hidden',!!a);$('#activeLease').innerHTML=a?await leaseHTML(a):'<div class="item">Bez aktivního nájmu.</div>';$('#archive').innerHTML=ar.length?(await Promise.all(ar.map(leaseHTML))).join(''):'<div class="item">Archiv je prázdný.</div>';await applySavedOrder('archive');await renderUnitMeters150()}async function leaseHTML(l){let allLinks=await all('leaseTenants'),pp=await all('people'),resolved=validLeasePeople(l.id,allLinks,pp),names=resolved.map(x=>x.person.firstName+' '+x.person.lastName).join(', ');return`<article class="leasebox ${l.status==='Aktivní'?'':'old'} ${Number(S.l)===Number(l.id)?'current-tile':''}" data-lease="${l.id}" aria-current="${Number(S.l)===Number(l.id)?'true':'false'}"><h3>${E(names||'Nájem bez nájemníka')}</h3><dl><div><dt>Od</dt><dd class="date">${fmt(l.startDate)}</dd></div><div><dt>Do</dt><dd class="date">${fmt(l.endDate)}</dd></div><div><dt>Měsíčně</dt><dd>${cash((+l.rentAmount||0)+(+l.servicesAmount||0))}</dd></div></dl></article>`}

const cents=v=>Math.round(parseLocaleNumber154(v)*100),moneyCents=v=>(Number(v||0)/100).toLocaleString('cs-CZ',{minimumFractionDigits:2,maximumFractionDigits:2})+' Kč',monthNames=['leden','únor','březen','duben','květen','červen','červenec','srpen','září','říjen','listopad','prosinec'];
function paymentStatus(p){if(p.status==='Prominuto'||p.status==='Neuhrazeno')return p.status;let total=p.totalPrescribedCents||0,paid=p.paidCents||0;if(paid>=total&&total>0)return'Zaplaceno';if(paid>0&&paid<total)return'Částečně zaplaceno';if(p.dueDate&&p.dueDate<today())return'Po splatnosti';return'Čeká na úhradu'}
async function ensureCurrentPayment(l){if(l.status!=='Aktivní')return;let d=new Date(),y=d.getFullYear(),m=d.getMonth()+1,monthKey=`${y}-${String(m).padStart(2,'0')}`;if(!l.startDate||l.startDate.slice(0,7)>monthKey||(l.endDate&&l.endDate.slice(0,7)<monthKey))return;let key=`${l.id}:${y}-${String(m).padStart(2,'0')}`,rows=await all('monthlyPayments');if(rows.some(x=>x.periodKey===key))return;let day=Math.min(Number(l.dueDay)||1,new Date(y,m,0).getDate()),rent=cents(l.rentAmount),services=cents(l.servicesAmount),now=new Date().toISOString();await put('monthlyPayments',{uuid:uid(),leaseId:l.id,propertyId:l.propertyId,unitId:l.unitId,year:y,month:m,periodKey:key,rentPrescribedCents:rent,servicesPrescribedCents:services,otherPrescribedCents:0,totalPrescribedCents:rent+services,dueDaySnapshot:day,dueDate:`${y}-${String(m).padStart(2,'0')}-${String(day).padStart(2,'0')}`,rentPaidCents:0,servicesPaidCents:0,paidCents:0,paidDate:'',paymentMethod:'Bankovní převod',status:'Čeká na úhradu',reminderStatus:'Bez upomínky',lastReminderDate:'',reminderCount:0,note:'',createdAt:now,updatedAt:now})}
async function renderPayments(l){await ensureCurrentPayment(l);let rows=(await all('monthlyPayments')).filter(x=>Number(x.leaseId)===Number(l.id)).sort((a,b)=>b.periodKey.localeCompare(a.periodKey));for(let p of rows){let st=paymentStatus(p);if(p.status!==st){p.status=st;await put('monthlyPayments',p)}}let due=rows.filter(x=>['Po splatnosti','Částečně zaplaceno'].includes(x.status)),debt=due.reduce((a,x)=>a+Math.max(0,(x.totalPrescribedCents||0)-(x.paidCents||0)),0);$('#paymentStatusBadge').textContent=due.length?`${due.length} po splatnosti`:'V pořádku';$('#paymentSummary').innerHTML=`<div class="payment-summary"><div><b>${rows.length}</b><span>měsíců</span></div><div><b>${moneyCents(rows.reduce((a,x)=>a+(x.totalPrescribedCents||0),0))}</b><span>předepsáno</span></div><div><b>${moneyCents(rows.reduce((a,x)=>a+(x.paidCents||0),0))}</b><span>zaplaceno</span></div><div><b>${moneyCents(debt)}</b><span>po splatnosti</span></div></div>`;$('#paymentList').innerHTML=rows.map(x=>`<article class="payment-row ${x.status==='Po splatnosti'?'late':''}" data-payment="${x.id}"><div class="payment-info"><h3>${monthNames[x.month-1]} ${x.year}</h3><span class="payment-value-line"><b>Předpis:</b> ${moneyCents(x.totalPrescribedCents)}</span><span class="payment-value-line"><b>Uhrazeno:</b> ${moneyCents(x.paidCents)}</span><span class="payment-value-line"><b>Datum:</b> ${fmt(x.dueDate)}</span></div><span class="payment-status">${E(x.status)}</span>${x.status!=='Zaplaceno'?`<button data-reminder="${x.id}">Upomínka</button>`:''}</article>`).join('')||'<div class="item">Zatím nejsou vytvořené měsíční předpisy.</div>'}
function setPeriodValue(period){let f=$('#paymentForm');f.elements.period.value=period;let [y,m]=period.split('-').map(Number);$('#monthPickerText').textContent=`${monthNames[m-1]} ${y}`}
function openMonthPicker(){let current=$('#paymentForm').elements.period.value||today().slice(0,7),[y,m]=current.split('-').map(Number),ms=$('#monthPickerMonth'),ys=$('#monthPickerYear'),now=new Date().getFullYear();ms.innerHTML=monthNames.map((name,i)=>`<option value="${i+1}">${name}</option>`).join('');ys.innerHTML=Array.from({length:21},(_,i)=>now+10-i).map(v=>`<option value="${v}">${v}</option>`).join('');ms.value=m;ys.value=y;$('#monthPickerDialog').showModal()}
function confirmMonthPicker(){let y=$('#monthPickerYear').value,m=String($('#monthPickerMonth').value).padStart(2,'0');setPeriodValue(`${y}-${m}`);$('#monthPickerDialog').close()}

async function openPayment(id=null){let l=await get('leases',S.l),p=id?await get('monthlyPayments',id):null,d=new Date(),period=p?`${p.year}-${String(p.month).padStart(2,'0')}`:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`,f=$('#paymentForm');f.reset();f.elements.id.value=p?.id||'';setPeriodValue(period);f.elements.dueDate.value=p?.dueDate||`${period}-${String(Math.min(Number(l.dueDay)||1,28)).padStart(2,'0')}`;f.elements.rent.value=(p?.rentPrescribedCents??cents(l.rentAmount))/100;f.elements.services.value=(p?.servicesPrescribedCents??cents(l.servicesAmount))/100;f.elements.rentPaid.value=(p?.rentPaidCents||0)/100;f.elements.servicesPaid.value=(p?.servicesPaidCents||0)/100;f.elements.paidDate.value=p?.paidDate||'';f.elements.paymentMethod.value=p?.paymentMethod||'Bankovní převod';f.elements.note.value=p?.note||'';$('#paymentDelete').classList.toggle('hidden',!p);$('#paymentDialog').showModal()}
async function savePayment(e){e.preventDefault();let f=e.target,l=await get('leases',S.l),period=f.elements.period.value,[y,m]=period.split('-').map(Number),id=Number(f.elements.id.value)||undefined,existing=(await all('monthlyPayments')).find(x=>x.periodKey===`${l.id}:${period}`&&x.id!==id);if(existing)return alert('Pro tento měsíc již předpis existuje.');let old=id?await get('monthlyPayments',id):{},rent=cents(f.elements.rent.value),services=cents(f.elements.services.value),rp=cents(f.elements.rentPaid.value),sp=cents(f.elements.servicesPaid.value),now=new Date().toISOString(),x={...old,id,uuid:old.uuid||uid(),leaseId:l.id,propertyId:l.propertyId,unitId:l.unitId,year:y,month:m,periodKey:`${l.id}:${period}`,rentPrescribedCents:rent,servicesPrescribedCents:services,otherPrescribedCents:0,totalPrescribedCents:rent+services,dueDate:f.elements.dueDate.value,dueDaySnapshot:Number(f.elements.dueDate.value.slice(-2)),rentPaidCents:rp,servicesPaidCents:sp,paidCents:rp+sp,paidDate:f.elements.paidDate.value,paymentMethod:f.elements.paymentMethod.value,reminderStatus:old.reminderStatus||'Bez upomínky',lastReminderDate:old.lastReminderDate||'',reminderCount:old.reminderCount||0,note:f.elements.note.value,createdAt:old.createdAt||now,updatedAt:now};x.status=paymentStatus(x);if(!x.id)delete x.id;await put('monthlyPayments',x);await markPaymentReview106(old,x);$('#paymentDialog').close();toast('Platba byla uložena');await renderPayments(l)}
async function markPaymentPaid(){let f=$('#paymentForm'),rentPaid=f.elements.rentPaid,servicesPaid=f.elements.servicesPaid,paidDate=f.elements.paidDate;rentPaid.value=f.elements.rent.value;servicesPaid.value=f.elements.services.value;paidDate.value=today();rentPaid._sync154?.();servicesPaid._sync154?.();paidDate._sync154?.();toast('Platba je označena jako zaplacená. Potvrďte tlačítkem Uložit.')}
async function createPaymentRange(){let l=await get('leases',S.l),from=prompt('Vytvořit předpisy od měsíce (YYYY-MM):',today().slice(0,7));if(!/^\d{4}-\d{2}$/.test(from||''))return;let to=prompt('Vytvořit předpisy do měsíce (YYYY-MM):',today().slice(0,7));if(!/^\d{4}-\d{2}$/.test(to||''))return;let rows=await all('monthlyPayments'),cur=new Date(from+'-01T00:00:00'),end=new Date(to+'-01T00:00:00'),made=0;while(cur<=end){let y=cur.getFullYear(),m=cur.getMonth()+1,key=`${l.id}:${y}-${String(m).padStart(2,'0')}`;if(!rows.some(x=>x.periodKey===key)){let day=Math.min(Number(l.dueDay)||1,new Date(y,m,0).getDate()),rent=cents(l.rentAmount),services=cents(l.servicesAmount),now=new Date().toISOString();await put('monthlyPayments',{uuid:uid(),leaseId:l.id,propertyId:l.propertyId,unitId:l.unitId,year:y,month:m,periodKey:key,rentPrescribedCents:rent,servicesPrescribedCents:services,otherPrescribedCents:0,totalPrescribedCents:rent+services,dueDaySnapshot:day,dueDate:`${y}-${String(m).padStart(2,'0')}-${String(day).padStart(2,'0')}`,rentPaidCents:0,servicesPaidCents:0,paidCents:0,paidDate:'',paymentMethod:'Bankovní převod',status:'Čeká na úhradu',reminderStatus:'Bez upomínky',lastReminderDate:'',reminderCount:0,note:'',createdAt:now,updatedAt:now});made++}cur.setMonth(cur.getMonth()+1)}toast(`Vytvořeno předpisů: ${made}`);renderPayments(l)}
async function openReminder(id){let p=await get('monthlyPayments',id),l=await get('leases',p.leaseId),links=await all('leaseTenants'),people=await all('people'),pe=validLeasePeople(l.id,links,people)[0]?.person,name=pe?[pe.firstName,pe.lastName].filter(Boolean).join(' '):'nájemníku',month=`${monthNames[p.month-1]} ${p.year}`,debt=Math.max(0,p.totalPrescribedCents-p.paidCents);$('#reminderSubject').value=`Upomínka nezaplacené platby – ${month}`;$('#reminderText').value=`Dobrý den, ${name},\n\nevidujeme dosud neuhrazenou platbu nájemného a záloh na služby za ${month} ve výši ${moneyCents(debt)} se splatností ${fmt(p.dueDate)}.\n\nProsíme o kontrolu a případné uhrazení platby.\n\nDěkujeme.`;$('#reminderDialog').dataset.payment=id;$('#reminderDialog').showModal()}
async function copyReminder(){await navigator.clipboard.writeText($('#reminderSubject').value+'\n\n'+$('#reminderText').value);let id=Number($('#reminderDialog').dataset.payment),p=await get('monthlyPayments',id),now=today();await put('paymentReminders',{uuid:uid(),monthlyPaymentId:id,leaseId:p.leaseId,reminderDate:now,status:'Zkopírována',channel:'E-mail',subject:$('#reminderSubject').value,message:$('#reminderText').value,note:'',createdAt:new Date().toISOString()});p.reminderStatus='Zkopírována';p.lastReminderDate=now;p.reminderCount=(p.reminderCount||0)+1;await put('monthlyPayments',p);toast('Text upomínky byl zkopírován')}
async function calculatedAdvances(from,to){return (await all('monthlyPayments')).filter(x=>Number(x.leaseId)===Number(S.l)&&x.dueDate>=from&&x.dueDate<=to).reduce((a,x)=>a+(x.servicesPaidCents||0),0)}
async function renderSettlements(l){let rows=(await all('settlements')).filter(x=>Number(x.leaseId)===Number(l.id)).sort((a,b)=>(b.periodTo||'').localeCompare(a.periodTo||''));$('#settlementList').innerHTML=rows.map(x=>`<article class="settlement-row" data-settlement="${x.id}"><div><h3>${fmt(x.periodFrom)} – ${fmt(x.periodTo)}</h3><p>Zálohy ${moneyCents(x.officialAdvancesCents)} • skutečnost ${moneyCents(x.actualCostsCents)}</p></div><strong class="${x.resultType==='Nedoplatek'?'negative':'positive'}">${x.resultType}: ${moneyCents(Math.abs(x.differenceCents))}</strong><button type="button" class="pdf-export117" data-pdf-settlement117="${x.id}">PDF vyúčtování</button></article>`).join('')||'<div class="item">Zatím není uložené vyúčtování.</div>'}
async function openSettlement(id=null){let x=id?await get('settlements',id):null,f=$('#settlementForm'),y=new Date().getFullYear()-1;f.reset();f.elements.id.value=x?.id||'';f.elements.periodFrom.value=x?.periodFrom||`${y}-01-01`;f.elements.periodTo.value=x?.periodTo||`${y}-12-31`;f.elements.settlementDate.value=x?.settlementDate||today();f.elements.dueDate.value=x?.dueDate||'';let calc=await calculatedAdvances(f.elements.periodFrom.value,f.elements.periodTo.value);f.elements.calculatedAdvances.value=calc/100;f.elements.officialAdvances.value=(x?.officialAdvancesCents??calc)/100;f.elements.actualCosts.value=(x?.actualCostsCents||0)/100;f.elements.status.value=x?.status||'Rozpracované';f.elements.note.value=x?.note||'';$('#settlementDelete').classList.toggle('hidden',!x);updateSettlementResult();$('#settlementDialog').showModal()}
async function refreshCalculatedAdvances(){let f=$('#settlementForm'),from=f.elements.periodFrom.value,to=f.elements.periodTo.value;if(!from||!to)return;let calc=await calculatedAdvances(from,to);f.elements.calculatedAdvances.value=calc/100;if(!f.elements.id.value)f.elements.officialAdvances.value=calc/100;updateSettlementResult()}
function updateSettlementResult(){let f=$('#settlementForm'),a=cents(f.elements.officialAdvances.value),c=cents(f.elements.actualCosts.value),d=a-c,type=d>0?'Přeplatek':d<0?'Nedoplatek':'Vyrovnáno';$('#settlementResult').innerHTML=`${type}: <b>${moneyCents(Math.abs(d))}</b>`}
async function saveSettlement(e){e.preventDefault();let f=e.target,l=await get('leases',S.l),id=Number(f.elements.id.value)||undefined,old=id?await get('settlements',id):{},calc=cents(f.elements.calculatedAdvances.value),official=cents(f.elements.officialAdvances.value),actual=cents(f.elements.actualCosts.value),diff=official-actual,type=diff>0?'Přeplatek':diff<0?'Nedoplatek':'Vyrovnáno',now=new Date().toISOString(),x={...old,id,uuid:old.uuid||uid(),leaseId:l.id,propertyId:l.propertyId,unitId:l.unitId,periodFrom:f.elements.periodFrom.value,periodTo:f.elements.periodTo.value,settlementDate:f.elements.settlementDate.value,dueDate:f.elements.dueDate.value,calculatedAdvancesCents:calc,officialAdvancesCents:official,actualCostsCents:actual,differenceCents:diff,resultType:type,settledCents:old.settledCents||0,settledDate:old.settledDate||'',status:f.elements.status.value,note:f.elements.note.value,createdAt:old.createdAt||now,updatedAt:now};if(!x.id)delete x.id;await put('settlements',x);$('#settlementDialog').close();toast('Vyúčtování bylo uloženo');renderSettlements(l)}
async function lease(id){const newEntry1123=Number(S.l)!==Number(id)||!$('#lease').classList.contains('active');S.l=+id;if(newEntry1123){$('#tenantsSection107').open=false;window.accordionReset1123=true}else window.accordionReset1123=false;let l=await get('leases',id),u=await get('units',l.unitId),p=await get('properties',u.propertyId),allLinks=await all('leaseTenants'),pp=await all('people'),resolved=validLeasePeople(l.id,allLinks,pp),main=resolved[0]?.person||null;S.u=u.id;S.p=p.id;show('lease');setHeader(`${p.name} / ${u.name} / Nájem`);$('#leaseCard').classList.add('editable-card');$('#leaseCard').dataset.editCard='lease';$('#leaseCard').innerHTML=`<div class="tenant-hero"><h2>${E(main?main.firstName+' '+main.lastName:'Nájemník není přiřazen')}</h2><p>☎ ${E(main?.phone||'telefon neuveden')} • ✉ ${E(main?.email||'e-mail neuveden')}</p></div><div class="head"><h2>Nájemní vztah</h2><span class="badge">${E(l.status)}</span></div><dl><div><dt>Začátek</dt><dd class="date">${fmt(l.startDate)}</dd></div><div><dt>Konec</dt><dd class="date">${fmt(l.endDate)}</dd></div><div><dt>Den splatnosti v měsíci</dt><dd>${l.dueDay?l.dueDay+'. den':'—'}</dd></div><div><dt>Nájemné</dt><dd>${cash(l.rentAmount)}</dd></div><div><dt>Služby</dt><dd>${cash(l.servicesAmount)}</dd></div><div><dt>Kauce</dt><dd>${cash(l.depositRequired)}</dd></div></dl><small class="tap-hint">Klepnutím upravíte nájem a hlavního nájemníka</small>`;$('#tenantList').innerHTML=resolved.map(({link:x,person:pe})=>`<article class="item tenant-item tenant-row1120" data-person="${pe.id}"><div><h3>${E(pe.firstName)} ${E(pe.lastName)}</h3><p>${E(x.role)} • ${E([pe.phone,pe.email].filter(Boolean).join(' • '))}</p><small>Klepnutím upravíte údaje</small></div><button type="button" class="danger remove-tenant1120" data-remove-tenant1120="${x.id}" aria-label="Odebrat ${E(pe.firstName)} ${E(pe.lastName)} z nájmu">Odebrat z nájmu</button></article>`).join('')||'<div class="item">Bez nájemníků.</div>';await applySavedOrder('tenantList');await renderPayments(l);await renderSettlements(l);await showReview1122(l);$('#endLease').classList.toggle('hidden',l.status!=='Aktivní');await renderLeaseServices150();await renderLeaseOccupants150();window.accordionReset1123=false}
// v1.11.20: Odpojení osoby pouze od konkrétního nájmu. Výpočtové funkce beze změny.
// v1.11.22: oddělená evidence pobytu a označení dotčených uložených výsledků.
function pairFields1122(host,first,second){const a=host.querySelector(`[name="${first}"]`)?.closest('.field'),b=host.querySelector(`[name="${second}"]`)?.closest('.field');if(!a||!b)return;let row=document.createElement('div');row.className='date-pair1122';a.before(row);row.append(a,b)}
async function impactedSettlements1122(leaseId,from,to){let l=await get('leases',Number(leaseId));if(!l)return {lease:[],property:[]};let start=from||l.startDate||'0001-01-01',end=to||l.endDate||'9999-12-31';const overlaps=x=>x.periodFrom&&x.periodTo&&start<=x.periodTo&&end>=x.periodFrom;return {lease:(await all('settlements')).filter(x=>Number(x.leaseId)===Number(leaseId)&&overlaps(x)),property:(await all('propertySettlements')).filter(x=>Number(x.propertyId)===Number(l.propertyId)&&overlaps(x))}}
async function markReview1122(leaseId,from,to){let hit=await impactedSettlements1122(leaseId,from,to),count=0;for(const [storeName,rows] of [['settlements',hit.lease],['propertySettlements',hit.property]])for(const row of rows){if(!row.reviewRequired1122){row.reviewRequired1122=true;row.reviewNote1122='Změna evidence osob po uložení vyúčtování. Původní částky nebyly změněny.';await put(storeName,row)}count++}return count}
function warnReview1122(count){if(count)alert(`Pozor: změna se dotýká ${count} uložených vyúčtování. Původní částky zůstávají beze změny. Vyúčtování vyžaduje kontrolu a případný výslovný přepočet.`)}
// v1.11.24: align open-ended residence intervals to an ended lease.
async function closeLeaseStays1124(lease){if(!lease?.endDate)return 0;let changed=0;
 for(const row of (await all('leaseTenants')).filter(x=>Number(x.leaseId)===Number(lease.id))){if(!row.stayTo1122||row.stayTo1122>lease.endDate){row.stayTo1122=lease.endDate;await put('leaseTenants',row);changed++}}
 for(const row of (await all('leaseOccupants')).filter(x=>Number(x.leaseId)===Number(lease.id))){if(!row.validTo||row.validTo>lease.endDate){row.validTo=lease.endDate;await put('leaseOccupants',row);changed++}}
 if(changed&&typeof markReview1122==='function')await markReview1122(lease.id,lease.startDate,lease.endDate);
 return changed}
async function removeTenant1120(linkId){
 const links=await all('leaseTenants'),link=links.find(x=>Number(x.id)===Number(linkId));
 if(!link||Number(link.leaseId)!==Number(S.l)){alert('Vazba osoby na tento nájem již neexistuje.');return}
 const leaseRow=await get('leases',link.leaseId),person=await get('people',link.personId);
 if(!leaseRow||!person){alert('Nájem nebo osoba nebyly nalezeny. Odebrání nebylo provedeno.');return}
 const name=[person.firstName,person.lastName].filter(Boolean).join(' ');
 const members=links.filter(x=>Number(x.leaseId)===Number(link.leaseId));
 const main=link.role==='Hlavní nájemník'||Number(leaseRow.primaryTenantId)===Number(link.personId)||Number(members[0]?.id)===Number(link.id);
 if(main){alert('Hlavního nájemníka nelze odebrat. Nejprve v úpravě nájmu určete jiného hlavního nájemníka.');return}
 const occupants=(await all('leaseOccupants')).filter(x=>Number(x.leaseId)===Number(link.leaseId)&&Number(x.personId)===Number(link.personId));
 if(occupants.length){alert('Osoba je zahrnuta v Osobách rozhodných pro rozúčtování. Nejprve odeberte její pobyt v této sekci; poté ji můžete odebrat z nájmu.');return}
 if(!members.some(x=>x.id===link.id)){alert('Vazba nebyla nalezena.');return}
 if(!confirm(`Odebrat osobu ${name} pouze z tohoto nájmu?\n\nOsoba zůstane v centrální evidenci. Tato operace nesmaže žádné jiné údaje.`))return;
 // Před zápisem ověříme, že vazba stále existuje; mažeme výhradně jeden záznam.
 const current=await get('leaseTenants',link.id);
 if(!current||Number(current.leaseId)!==Number(link.leaseId)||Number(current.personId)!==Number(link.personId)){alert('Vazba se mezitím změnila. Obnovte nájem.');return}
 await del('leaseTenants',link.id);
 toast('Osoba byla odebrána z nájmu. V evidenci zůstává.');
 await lease(link.leaseId);
}
async function showReview1122(l){
 const host=$('#leaseCard');if(!host)return;
 host.querySelectorAll('.review-warning1122').forEach(x=>x.remove());
 const rows=(await all('settlements')).filter(x=>Number(x.leaseId)===Number(l.id)&&x.reviewRequired1122);
 if(!rows.length)return;
 const labels=rows.map(x=>x.periodFrom&&x.periodTo?(x.periodFrom.slice(0,4)===x.periodTo.slice(0,4)?x.periodFrom.slice(0,4):fmt(x.periodFrom)+' – '+fmt(x.periodTo)):'období neuvedeno');
 host.insertAdjacentHTML('beforeend',`<p class="review-warning1122">⚠ Vyúčtování služeb ${E([...new Set(labels)].join(', '))} vyžaduje přepočet po změně evidence osob. Uložené částky nebyly změněny.</p>`);
}
function deadlineHTML(x){return`<article class="item deadline-item" data-deadline="${x.id}"><div><h3>${E(x.name)}</h3><p class="date">${fmt(x.date)} • ${E(x.status||'Plánovaný')}</p><small>Klepnutím upravíte nebo smažete termín</small></div><button type="button" class="deadline-calendar1110" data-export-deadline1110="${x.id}" aria-label="Exportovat termín do kalendáře">Do kalendáře</button></article>`}async function deadlines(){show('deadlines');const field1112=$('#upcomingDays1112');if(field1112){field1112.value=Math.max(0,Math.min(90,Number(await setting('upcomingDays1112')??30)||0));const label=$('#upcomingSaved1113');if(label)label.textContent='Aktuálně nastaveno: '+field1112.value+' dní';requestAnimationFrame(()=>{field1112.value=String(field1112.value);});}$('#deadlineList').innerHTML=(await all('deadlines')).sort((a,b)=>(a.date||'').localeCompare(b.date||'')).map(deadlineHTML).join('')||'<div class="item">Žádné termíny.</div>';await applySavedOrder('deadlineList')}const store=t=>({property:'properties',unit:'units',lease:'leases',person:'people',deadline:'deadlines'}[t]),label=t=>({property:'nemovitost',unit:'jednotku',lease:'nájem',person:'nájemníka',deadline:'termín'}[t]);async function form(t,id=null){let x=id?await get(store(t),id):{},linkedPersonId=null;if(t==='lease'&&!id)x.status='Aktivní';if(t==='person'&&S.l){let l=await get('leases',S.l);if(!id){x.stayFrom1122=l?.startDate||'';x.stayTo1122=''}else{let link=(await all('leaseTenants')).find(q=>Number(q.leaseId)===Number(S.l)&&Number(q.personId)===Number(id));if(link)x={...x,stayFrom1122:link.stayFrom1122||x.stayFrom1122||l?.startDate||'',stayTo1122:link.stayTo1122||x.stayTo1122||''}}}if(t==='lease'&&id){let links=await all('leaseTenants'),people=await all('people'),resolved=validLeasePeople(id,links,people),pe=resolved[0]?.person||null;if(pe){linkedPersonId=pe.id;x={...x,tenantFirstName:pe.firstName||'',tenantLastName:pe.lastName||'',tenantPhone:pe.phone||'',tenantEmail:pe.email||'',tenantRole:resolved[0]?.link?.role||'Hlavní nájemník'}}}S.form={t,id,linkedPersonId};$('#formTitle').textContent=(id?'Upravit ':'Přidat ')+label(t);$('#delete').classList.toggle('hidden',!id);$('#fields').innerHTML=F[t].map(([k,l,typ,req])=>{let v=x[k]??'',c=typ==='textarea'?`<textarea name="${k}">${E(v)}</textarea>`:typ.startsWith('cat:')?sel(k,C[typ.split(':')[1]],v):typ.startsWith('select:')?sel(k,typ.split(':')[1].split('|'),v):typ==='positiveInt'?`<input name="${k}" type="number" min="1" max="31" step="1" inputmode="numeric" value="${E(v)}">`:`<input name="${k}" type="${typ}" value="${E(v)}" ${req?'required':''}>`;return`<div class="field ${typ==='textarea'?'wide':''}"><label>${l}</label>${c}</div>`}).join('');if(t==='lease')pairFields1122($('#fields'),'startDate','endDate');if(t==='person')pairFields1122($('#fields'),'stayFrom1122','stayTo1122');$('#modal').showModal()}function sel(k,a,v){return`<select name="${k}"><option></option>${a.map(x=>`<option ${x===v?'selected':''}>${E(x)}</option>`).join('')}</select>`}async function save(e){e.preventDefault();let{t,id}=S.form,x=id?await get(store(t),id):{uuid:uid()},fd=new FormData(e.target),personId=S.form.linkedPersonId||null;for(let[k,,typ]of F[t]){let v=fd.get(k);x[k]=typ==='positiveInt'&&v!==''?Math.min(31,Math.max(1,Math.trunc(+v))):typ==='number'&&v!==''?parseLocaleNumber154(v):v}if(t==='unit')x.propertyId=S.p;if(t==='lease'){x.unitId=S.u;x.propertyId=S.p}if(t==='deadline'){x.propertyId=S.p;x.unitId=S.u;x.leaseId=S.l}if(t==='person'&&S.l){let l=await get('leases',S.l);if(!x.stayFrom1122||x.stayTo1122&&x.stayFrom1122>x.stayTo1122){alert('Zadejte platný Pobyt od a Pobyt do.');return}if(l?.startDate&&x.stayFrom1122<l.startDate){alert('Pobyt nemůže začít před začátkem nájmu.');return}}let tenantRole=t==='lease'?(x.tenantRole||'Hlavní nájemník'):'';let tenant=t==='lease'&&x.tenantFirstName?{firstName:x.tenantFirstName,lastName:x.tenantLastName,phone:x.tenantPhone||'',email:x.tenantEmail||'',role:tenantRole,status:'Aktivní'}:null;['tenantFirstName','tenantLastName','tenantPhone','tenantEmail','tenantRole'].forEach(k=>delete x[k]);if(t==='property'){const ownerChoice=fd.get('owner');const owners=await ownerCatalog1131();const matched=owners.find(o=>o.id===ownerChoice);if(matched){x.ownerRef1131=matched.id;x.owner=ownerName1131(matched)}else if(!ownerChoice){x.ownerRef1131='';x.owner=''}}let nid=await put(store(t),x);if(t==='lease'&&x.status==='Ukončený'&&x.endDate)await closeLeaseStays1124({...x,id:nid});if(tenant){if(personId){let old=await get('people',personId);await put('people',{...old,...tenant,id:personId});let links=(await all('leaseTenants')).filter(q=>Number(q.leaseId)===Number(nid)&&Number(q.personId)===Number(personId));let link=links[0];if(link){link.role=tenantRole;await put('leaseTenants',link)}else await put('leaseTenants',{leaseId:nid,personId,role:tenantRole})}else{personId=await put('people',{...tenant,uuid:uid()});await put('leaseTenants',{leaseId:nid,personId,role:tenantRole})}}if(t==='person'&&S.l){let links=(await all('leaseTenants')).filter(q=>Number(q.leaseId)===Number(S.l)&&Number(q.personId)===Number(nid));if(links.length){let q=links[0];q.stayFrom1122=x.stayFrom1122;q.stayTo1122=x.stayTo1122;await put('leaseTenants',q)}else await put('leaseTenants',{leaseId:S.l,personId:nid,role:x.role||'Společný nájemník',stayFrom1122:x.stayFrom1122,stayTo1122:x.stayTo1122})} $('#modal').close();toast('Uloženo');if(t==='lease')return lease(nid);return refresh()}async function refresh(){if($('#lease').classList.contains('active'))return lease(S.l);if($('#unit').classList.contains('active'))return unit(S.u);if($('#property').classList.contains('active'))return property(S.p);if($('#properties').classList.contains('active'))return properties();return overview()}async function allocationRulesAll156(){return await setting('allocationRules156')||[]}async function allocationRulePut156(x){let rows=await allocationRulesAll156();if(!x.id)x.id=rows.reduce((m,r)=>Math.max(m,Number(r.id)||0),0)+1;let i=rows.findIndex(r=>Number(r.id)===Number(x.id));if(i>=0)rows[i]=x;else rows.push(x);await setting('allocationRules156',rows);return x.id}async function allocationRuleGet156(id){return (await allocationRulesAll156()).find(x=>Number(x.id)===Number(id))}async function allocationRuleDelete156(id){await setting('allocationRules156',(await allocationRulesAll156()).filter(x=>Number(x.id)!==Number(id)))}const METHODS155=['Osoby × dny','Podružné vodoměry','Spotřeba podle měřidel','Plocha × dny','Rovným dílem mezi zahrnuté jednotky','Ručně zadané podíly','Směrná čísla roční potřeby vody'];function ruleServiceName155(v){return{water:'Voda a stočné',heating:'Topení / plyn',electricity:'Elektřina',commonHeating:'Vytápění společných prostor',commonLighting:'Osvětlení společných prostor',cleaning:'Úklid společných prostor',elevator:'Provoz výtahu',waste:'Komunální odpad',septic:'Jímka a odpadní vody',otherCommon:'Jiná společná služba'}[v]||v}async function ensureRules155(){let ps=await all('properties'),rs=await allocationRulesAll156(),y=new Date().getFullYear();for(const p of ps)if(!rs.some(x=>Number(x.propertyId)===Number(p.id)&&x.serviceType==='water'))await allocationRulePut156({uuid:uid(),propertyId:p.id,serviceType:'water',method:'Osoby × dny',validFrom:`${y}-01-01`,validTo:`${y}-12-31`,basis:'Písemné ujednání',active:true,note:'Výchozí pravidlo. Ověřte soulad s písemným ujednáním.',createdAt:new Date().toISOString()})}async function rulesHtml155(){let ps=await all('properties'),rs=await allocationRulesAll156();return`<details class="service-section"><summary>Pravidla rozúčtování služeb</summary><p>Nastavení je samostatné pro nemovitost, službu a období. Výchozí metoda vody je Osoby × dny.</p><div class="section-toolbar"><button type="button" data-rule-add155>+ Přidat pravidlo</button></div><div class="feature-list150">${rs.sort((a,b)=>(b.validFrom||'').localeCompare(a.validFrom||'')).map(x=>`<article class="feature-card150"><div><h3>${E(ps.find(p=>Number(p.id)===Number(x.propertyId))?.name||'Nemovitost')} • ${E(ruleServiceName155(x.serviceType))}</h3><p>${E(x.method)}</p><small>${fmt(x.validFrom)} – ${fmt(x.validTo)} • ${E(x.basis||'Podklad neuveden')}</small></div><button type="button" data-rule-edit155="${x.id}">Upravit</button></article>`).join('')||'<div class="item">Žádná pravidla.</div>'}</div></details>`}async function editRule155(id=null){let ps=await all('properties'),y=new Date().getFullYear(),x=id?await allocationRuleGet156(id):{propertyId:S.p||ps[0]?.id||'',serviceType:'water',method:'Osoby × dny',validFrom:`${y}-01-01`,validTo:`${y}-12-31`,basis:'Písemné ujednání',active:true,note:''};let prop=`<div class="field"><label>Nemovitost</label><select name="propertyId">${ps.map(p=>`<option value="${p.id}" ${Number(p.id)===Number(x.propertyId)?'selected':''}>${E(p.name)}</option>`).join('')}</select></div>`,svc=`<div class="field"><label>Služba</label><select name="serviceType"><option value="water" ${x.serviceType==='water'?'selected':''}>Voda a stočné</option><option value="heating" ${x.serviceType==='heating'?'selected':''}>Topení / plyn</option><option value="electricity" ${x.serviceType==='electricity'?'selected':''}>Elektřina</option><option value="commonHeating" ${x.serviceType==='commonHeating'?'selected':''}>Vytápění společných prostor</option><option value="commonLighting" ${x.serviceType==='commonLighting'?'selected':''}>Osvětlení společných prostor</option><option value="cleaning" ${x.serviceType==='cleaning'?'selected':''}>Úklid společných prostor</option><option value="elevator" ${x.serviceType==='elevator'?'selected':''}>Provoz výtahu</option><option value="waste" ${x.serviceType==='waste'?'selected':''}>Komunální odpad</option><option value="septic" ${x.serviceType==='septic'?'selected':''}>Jímka a odpadní vody</option><option value="otherCommon" ${x.serviceType==='otherCommon'?'selected':''}>Jiná společná služba</option></select></div>`;openFeature150(id?'Upravit pravidlo':'Přidat pravidlo',prop+svc+field150('method','Metoda','select',x.method,METHODS155.join('|'))+field150('basis','Podklad','select',x.basis,'Písemné ujednání|Rozhodnutí vlastníka|Rozhodnutí SVJ / družstva|Jiný podklad')+'<div class="rule-dates1128">'+field150('validFrom','Platnost od','date',x.validFrom)+field150('validTo','Platnost do','date',x.validTo)+'</div>'+field150('note','Poznámka','textarea',x.note),async(fd,form)=>{let propertyId=+fd.get('propertyId'),type=fd.get('serviceType'),from=fd.get('validFrom'),to=fd.get('validTo');if(!from){markError153(form.elements.validFrom,'Vyplňte začátek platnosti.');return false}if(to&&to<from){markError153(form.elements.validTo,'Konec platnosti nesmí být před začátkem.');return false}let clash=(await allocationRulesAll156()).some(q=>q.id!==x.id&&Number(q.propertyId)===propertyId&&q.serviceType===type&&(!to||q.validFrom<=to)&&(!q.validTo||q.validTo>=from));if(clash){markError153(form.elements.validFrom,'Období se překrývá s jiným pravidlem stejné služby.');return false}Object.assign(x,{uuid:x.uuid||uid(),propertyId,serviceType:type,method:fd.get('method'),validFrom:from,validTo:to,basis:fd.get('basis'),active:x.active!==false,note:fd.get('note'),updatedAt:new Date().toISOString()});await allocationRulePut156(x);window.serviceOpenProperty196=propertyId;await service();return true})}async function service(){show('service');await ensureRules155();let saved=await setting('catalogs');if(saved)Object.assign(C,saved);let names={propertyTypes:'Typy nemovitostí',unitTypes:'Typy jednotek',unitLayouts:'Dispozice bytů',unitStatuses:'Stavy jednotek',leaseStatuses:'Stavy nájmů',roles:'Role osob',deadlineTypes:'Typy termínů',floors:'Podlaží',meterTypes:'Typy měřidel'};$('#serviceBody').innerHTML=await rulesHtml155()+`<details class="service-section"><summary>Správa číselníků</summary><p>Každá hodnota je na samostatném řádku. Hodnoty lze přidávat, přepisovat a odebírat.</p>${Object.entries(names).map(([k,n])=>`<label class="catalog"><b>${n}</b><textarea data-cat="${k}">${C[k].join('\n')}</textarea></label>`).join('')}<button id="saveCats">Uložit číselníky</button></details><details class="service-section"><summary>Záloha export / import</summary><p><button id="backup">Exportovat úplnou zálohu</button></p><label class="import-label">Importovat JSON zálohu<input id="restore" type="file" accept="application/json"></label></details><details class="service-section history-details115"><summary>Historie aplikace</summary><div class="version-history-list history-inline115"><article class="version-card"><h3>Verze 1.11.36</h3><ul><li>Skutečná období služeb a konkrétní podklady rozúčtování.</li></ul></article><article class="version-card"><h3>Verze 1.11.35</h3><ul><li>Varování podle období a jeho aktualizace po přepočtu nájmů.</li></ul></article><article class="version-card"><h3>Verze 1.11.34</h3><ul><li>Vlastník ve výstupním PDF, oprava historie.</li></ul></article><article class="version-card"><h3>Verze 1.11.33</h3><ul><li>Výběr vlastníka při založení nemovitosti, čas přepočtu a sbalení vyúčtování.</li></ul></article><article class="version-card"><h3>Verze 1.11.32</h3><ul><li>Vazba vlastníků, historie a stav sekcí.</li></ul></article><article class="version-card"><h3>Verze 1.11.31</h3><ul><li>Období nájmů, číselník vlastníků a rozbalovací sekce.</li></ul></article><article class="version-card"><h3>Verze 1.11.30</h3><ul><li>Vytěžování faktur a pořadí polí.</li></ul></article><article class="version-card"><h3>Verze 1.11.29</h3><ul><li>Automatický předpis pouze v době nájmu.</li></ul></article><article class="version-card"><h3>Verze 1.11.28</h3><ul><li>Pravidla rozúčtování a upozornění.</li></ul></article><article class="version-card"><h3>Verze 1.11.27</h3><ul><li>Úpravy evidence a kontroly vyúčtování.</li></ul></article><article class="version-card"><h3>Verze 1.11.26</h3><ul><li>Úpravy a stabilizace vyúčtování.</li></ul></article><article class="version-card"><h3>Verze 1.11.25</h3><ul><li>Zachování rozbalených sekcí během práce a rozlišení aktivních a ukončených nájemníků.</li></ul></article><article class="version-card"><h3>Verze 1.11.24</h3><ul><li>Kontrolovaný přenos nákladů a konec pobytu.</li></ul></article><article class="version-card"><h3>Verze 1.11.23</h3><ul><li>Sbalování sekcí a názvy služeb podle číselníku.</li></ul></article><article class="version-card"><h3>Verze 1.11.22</h3><ul><li>Evidence pobytu a ochrana uložených výsledků.</li></ul></article><article class="version-card"><h3>Verze 1.11.21</h3><ul><li>Období pobytu Od–Do, odebrání pobytu a ochrana uložených vyúčtování.</li></ul></article><article class="version-card"><h3>Verze 1.11.20</h3><ul><li>Bezpečné odebrání osoby z nájmu při zachování centrální evidence a ochraně vyúčtování.</li></ul></article><article class="version-card"><h3>Verze 1.11.19</h3><ul><li>Přehlednější karty vyúčtování a výraznější navigační tlačítka.</li></ul></article><article class="version-card"><h3>Verze 1.11.18</h3><ul><li>Odstranění duplicitních souhrnů a automatický posun na výsledky.</li></ul></article><article class="version-card"><h3>Verze 1.11.17</h3><ul><li>Oprava přenosu nákladů mezi navazujícími nájmy a zobrazení částek období.</li></ul></article><article class="version-card"><h3>Verze 1.11.16</h3><ul><li>Přirozené řazení jednotek podle názvů.</li></ul></article><article class="version-card"><h3>Verze 1.11.15</h3><ul><li>Stabilní modré checkboxy služeb.</li></ul></article><article class="version-card"><h3>Verze 1.11.14</h3><ul><li>Úpravy zobrazení služeb.</li></ul></article><article class="version-card"><h3>Verze 1.11.13</h3><ul><li>Úpravy checkboxů služeb.</li></ul></article><article class="version-card"><h3>Verze 1.11.12</h3><ul><li>Úpravy výběru služeb.</li></ul></article><article class="version-card"><h3>Verze 1.11.11</h3><ul><li>Úpravy vyúčtování služeb.</li></ul></article><article class="version-card"><h3>Verze 1.11.10</h3><ul><li>Profesionální grafická úprava PDF vyúčtování.</li></ul></article><article class="version-card"><h3>Verze 1.11.9</h3><ul><li>Přímé stažení PDF bez tiskového náhledu.</li></ul></article><article class="version-card"><h3>Verze 1.11.8</h3><ul><li>Stabilní tiskový náhled vyúčtování pro Safari.</li></ul></article><article class="version-card"><h3>Verze 1.11.7</h3><ul><li>Tisk vyúčtování služeb nájemníkům do PDF z uložených dat.</li></ul></article><article class="version-card"><h3>Verze 1.11.6</h3><ul><li>Kompaktní sbalené Nejbližší termíny bez rezervovaného prostoru.</li></ul></article><article class="version-card"><h3>Verze 1.11.5</h3><ul><li>Sbalovací historie aplikace, správné zobrazení intervalu a oprava sbalení nejbližších termínů.</li></ul></article><article class="version-card"><h3>Verze 1.11.4</h3><ul><li>Potvrzené ukládání intervalu termínů.</li></ul></article><article class="version-card"><h3>Verze 1.11.3</h3><ul><li>Úprava ukládání intervalu termínů.</li></ul></article><article class="version-card"><h3>Verze 1.11.2</h3><ul><li>Interval 0 až 90 dní pro Nejbližší termíny.</li></ul></article><article class="version-card"><h3>Verze 1.11.1</h3><ul><li>Výchozí upozornění při exportu do kalendáře 1 den předem.</li></ul></article><article class="version-card"><h3>Verze 1.11.0</h3><ul><li>Export termínů do kalendáře.</li></ul></article><article class="version-card"><h3>Verze 1.10.9</h3><ul><li>Mobilní tlačítko výpočtu a přehledné dlaždice jednotek.</li></ul></article><article class="version-card"><h3>Verze 1.10.8</h3><ul><li>Výchozí sbalení služeb zahrnovaných do vyúčtování.</li></ul></article><article class="version-card"><h3>Verze 1.10.7</h3><ul><li>Přehlednější detail nájmu a oddělené ukončení celého nájmu.</li></ul></article><article class="version-card"><h3>Verze 1.10.6</h3><ul><li>Dostupný výpočet vyúčtování a kontrola změn záloh.</li></ul></article><article class="version-card"><h3>Verze 1.10.5</h3><ul><li>Kontrola aktuálnosti zaplacených záloh a posouvání mobilního okna vyúčtování.</li></ul></article><article class="version-card"><h3>Verze 1.10.4</h3><ul><li>Hromadná úprava a úhrady vybraných měsíčních předpisů.</li></ul></article><article class="version-card"><h3>Verze 1.10.3</h3><ul><li>Oprava inicializace rozpisu služeb a nastavení termínů.</li></ul></article><article class="version-card"><h3>Verze 1.10.2</h3><ul><li>Pevná sekce rozpisu uložených služeb a upozornění na chybějící položky.</li></ul></article><article class="version-card"><h3>Verze 1.10.1</h3><ul><li>Doplněn rozpis služeb v detailu nájemního vyúčtování.</li></ul></article><article class="version-card"><h3>Verze 1.11.4 <span class="version-badge">Nainstalováno</span></h3><ul><li>Rozpis služeb a zdrojové vyúčtování v detailu nájmu.</li></ul></article><article class="version-card"><h3>Verze 1.10.0</h3><ul><li>Vyúčtování jednotlivých nájmů, zálohy, přeplatky a nedoplatky.</li></ul></article><article class="version-card"><h3>Verze 1.9.7</h3><ul><li>Oprava synchronizace tlačítka Označit jako zaplaceno s viditelnými a ukládanými poli.</li></ul></article><article class="version-card"><h3>Verze 1.9.6</h3><ul><li>Skrytí starých služeb, jednorázové otevření nemovitosti a výchozí katalog služeb.</li></ul></article><article class="version-card"><h3>Verze 1.9.3</h3><ul><li>Přepínače aktivních služeb u nájmu, jejich respektování ve výpočtu a mobilní oprava dialogu vyúčtování.</li></ul></article><article class="version-card"><h3>Verze 1.9.2</h3><ul><li>Oprava funkce, která při otevření formuláře rušila plnou šířku dodavatele, čísla faktury a poznámky.</li></ul></article><article class="version-card"><h3>Verze 1.9.1</h3><ul><li>Příprava logického dvousloupcového uspořádání formuláře faktury.</li></ul></article><article class="version-card"><h3>Verze 1.9.0</h3><ul><li>Refaktoring vytěžovacího parseru, univerzální výběr z textu pro všechna pole, náhled PDF/fotek a uložení přílohy do databáze.</li></ul></article><article class="version-card"><h3>Verze 1.8.12</h3><ul><li>Výběr čísla faktury z rozpoznaného textu a odladění nejčastějších dodavatelů.</li></ul></article><article class="version-card"><h3>Verze 1.8.11</h3><ul><li>Bezpečné rozpoznání čísla faktury a odmítnutí čistě textových falešných kandidátů.</li></ul></article><article class="version-card"><h3>Verze 1.8.8</h3><ul><li>Rychlý checkbox Aktivní přímo v přehledu služeb v Servisu; tlačítko Upravit zůstává pro ostatní parametry.</li></ul></article><article class="version-card"><h3>Verze 1.8.7</h3><ul><li>Sjednocené nastavení služeb v Servisu a informativní přehled pouze aktivních služeb u nemovitosti.</li></ul></article><article class="version-card"><h3>Verze 1.8.6</h3><ul><li>Obnovené zahrnutí všech faktur označených pro vyúčtování, při zachování kalendáře a detailu období.</li></ul></article><article class="version-card"><h3>Verze 1.8.5</h3><ul><li>Dynamický kalendář, zachované přepočítání a detail období.</li></ul></article><article class="version-card"><h3>Verze 1.8.4</h3><ul><li>Oprava výpočtu dnů, sloučení výsledků za jednotku a viditelné přepočítání vyúčtování.</li></ul></article><article class="version-card"><h3>Verze 1.8.3</h3><ul><li>Poziční vytěžení faktur, bezpečné ovládání služeb, sbalená pravidla a pevné výpočtové metody.</li></ul></article><article class="version-card"><h3>Verze 1.8.2</h3><ul><li>Číselník Podlaží, všechny nemovitosti na Přehledu a rozšířená pravidla služeb.</li></ul></article><article class="version-card"><h3>Verze 1.8.1</h3><ul><li>Role nájemníka při založení, rychlé volby služeb, období nového vyúčtování a rozbalené výsledky.</li></ul></article><article class="version-card"><h3>Verze 1.8.0</h3><ul><li>Výpočtové jádro vyúčtování, krácení faktur a kontrolní protokol.</li></ul></article><article class="version-card"><h3>Verze 1.7.9</h3><ul><li>Kontrolní volby v jednom řádku a sbalené služby.</li></ul></article><article class="version-card"><h3>Verze 1.7.8</h3><ul><li>Definitivní oprava kontrolních voleb ve společném řádku.</li></ul></article><article class="version-card"><h3>Verze 1.7.7</h3><ul><li>Opravené společné zobrazení kontrolních voleb v jednom řádku.</li></ul></article><article class="version-card"><h3>Verze 1.7.6</h3><ul><li>Definitivní pevné tlačítko Smazat fakturu ve spodní liště.</li></ul></article><article class="version-card"><h3>Verze 1.7.5</h3><ul><li>Oprava násobení tlačítka Smazat a společný řádek kontrolních voleb.</li></ul></article><article class="version-card"><h3>Verze 1.7.4</h3><ul><li>Přepracované rozložení formulářů a viditelné mazání faktur.</li></ul></article><article class="version-card"><h3>Verze 1.7.3</h3><ul><li>Ukládání faktur přes více let, editace vyúčtování, mazání faktur a seskupení pravidel.</li></ul></article><article class="version-card"><h3>Verze 1.7.2</h3><ul><li>Oprava vytěžování vyúčtování plynu.</li></ul></article><article class="version-card"><h3>Verze 1.7.1</h3><ul><li>Zpřesnění obecného vytěžování podle první strany faktury.</li></ul></article><article class="version-card"><h3>Verze 1.7.0</h3><ul><li>Obecné vytěžování faktur a ukazatele jistoty.</li></ul></article><article class="version-card"><h3>Verze 1.6.3</h3><ul><li>Oprava formátu a validace desetinných částek.</li></ul></article><article class="version-card"><h3>Verze 1.6.2</h3><ul><li>Oprava přenosu vytěžených hodnot do viditelného formuláře.</li></ul></article><article class="version-card"><h3>Verze 1.6.1</h3><ul><li>Přesnější vytěžení období, dat, spotřeby a finančních údajů.</li></ul></article><article class="version-card"><h3>Verze 1.6.0</h3><ul><li>Načtení a vytěžení faktur.</li></ul></article><article class="version-card"><h3>Verze 1.5.15</h3><ul><li>Jasnější nastavení osob a samostatné vytápění společných prostor.</li></ul></article><article class="version-card"><h3>Verze 1.5.14</h3><ul><li>Oprava spuštění migrace a načtení úvodního přehledu.</li></ul></article><article class="version-card"><h3>Verze 1.5.13</h3><ul><li>Migrace na obecný model zahrnutí osob do jednotlivých služeb.</li></ul></article><article class="version-card"><h3>Verze 1.5.12</h3><ul><li>Sjednocené označení osob zahrnutých do rozúčtování služeb.</li></ul></article><article class="version-card"><h3>Verze 1.5.11</h3><ul><li>Opravené zobrazení novinek aktuální verze.</li><li>Přehlednější správa osob rozhodných pro rozúčtování služeb.</li></ul></article><article class="version-card"><h3>Verze 1.5.10</h3><ul><li>Obnova ztracených vazeb dalších nájemníků z evidence osob pro rozúčtování.</li><li>Ochrana nájemníků před smazáním, pokud jsou připojeni k nájemnímu vztahu.</li></ul></article><article class="version-card"><h3>Verze 1.5.9</h3><ul><li>Vyúčtování společných služeb podle pravidel a období, včetně náhledu rozdělení podle osobodnů.</li><li>Opravená a doplněná historie verzí.</li></ul></article><article class="version-card"><h3>Verze 1.5.8</h3><ul><li>Okamžité obnovení seznamu pravidel po uložení.</li></ul></article><article class="version-card"><h3>Verze 1.5.7</h3><ul><li>Opravené otevření databáze ve webové aplikaci.</li></ul></article><article class="version-card"><h3>Verze 1.5.6</h3><ul><li>Bezpečné ukládání pravidel rozúčtování.</li></ul></article><article class="version-card"><h3>Verze 1.5.5</h3><ul><li>Pravidla rozúčtování podle nemovitosti, služby a období.</li></ul></article><article class="version-card"><h3>Verze 1.5.4</h3><ul><li>Český výběr data a formát čísel.</li></ul></article><article class="version-card"><h3>Verze 1.5.3</h3><ul><li>Osoby, měřidla a validace faktur.</li></ul></article><article class="version-card"><h3>Verze 1.4.10</h3><ul><li>Opravené zavírání a zrušení otevřených položek.</li></ul></article><article class="version-card"><h3>Verze 1.4.9</h3><ul><li>Oprava spuštění aplikace po přepracování historie verzí.</li></ul></article><article class="version-card"><h3>Verze 1.4.8</h3><ul><li>Opravené potvrzení aktualizace a přepracované zobrazení historie verzí.</li></ul></article><article class="version-card"><h3>Verze 1.4.7 </h3><ul><li>Trvalé potvrzení nové verze a opravený rámeček pole Měsíc.</li></ul></article><article class="version-card"><h3>Verze 1.4.6 </h3><ul><li>Vlastní výběr měsíce s kompletním rámečkem na iPhonu.</li></ul></article><article class="version-card"><h3>Verze 1.4.5 </h3><ul><li>Opravené zavírání upomínky a stabilní výběr měsíce na iPhonu.</li></ul></article><article class="version-card"><h3>Verze 1.4.4 </h3><ul><li>Opravené načítání zaplacených záloh a velikost pole Měsíc na iPhonu.</li></ul></article><article class="version-card"><h3>Verze 1.4.3 </h3><ul><li>Rozbalovací šipky, rámeček pole Měsíc a jednořádkové údaje plateb.</li></ul></article><article class="version-card"><h3>Verze 1.4.2 </h3><ul><li>Úprava pole Měsíc, stavu po splatnosti a řádků měsíčních plateb.</li></ul></article><article class="version-card"><h3>Verze 1.4.1 </h3><ul><li>Oprava instalačního balíčku a spolehlivější aktualizace mobilní PWA.</li></ul></article><article class="version-card"><h3>Verze 1.4.0 </h3><ul><li>Měsíční platby, upomínky a vyúčtování služeb.</li></ul></article><article class="version-card"><h3>Verze 1.3.5 </h3><ul><li>Přehlednější zobrazení informací v dlaždici Nájemníci po jednotlivých řádcích.</li></ul></article><article class="version-card"><h3>Verze 1.3.4 </h3><ul><li>Všechny běžné dlaždice, karty a položky mají jednotný tmavě modrý vzhled.</li></ul></article><article class="version-card"><h3>Verze 1.3.3 </h3><ul><li>Sjednocené rozestupy, navigace, tmavě modré dlaždice a opravený počet nájemníků.</li></ul></article><article class="version-card"><h3>Verze 1.3.2 </h3><ul><li>Souhrnné poddlaždice jsou ve dvou řadách a třech sloupcích.</li></ul></article><article class="version-card"><h3>Verze 1.3.1 </h3><ul><li>Kompaktní přehled 3 × 2 s prokliky Nájemníci a Termíny.</li></ul></article><article class="version-card"><h3>Verze 1.3.0 </h3><ul><li>Nový Přehled nemovitostí a uživatelské řazení dlaždic a položek.</li></ul></article><article class="version-card"><h3>Verze 1.2.3 </h3><ul><li>Vizuální zvýraznění souhrnů, dlaždice jednotek a úpravy rozložení.</li></ul></article><article class="version-card"><h3>Verze 1.2.2 </h3><ul><li>Celé souhrnné bannery jsou klikatelné a Nemovitosti používají stejnou obrazovku jako dolní navigace.</li></ul></article><article class="version-card"><h3>Verze 1.2.1 </h3><ul><li>Prokliky přesunuty pod celé souhrnné dlaždice.</li></ul></article><article class="version-card"><h3>Verze 1.2.0 </h3><ul><li>Prokliky ze souhrnných dlaždic na úplné přehledy.</li></ul></article><article class="version-card"><h3>Verze 1.1.8 </h3><ul><li>Oprava synchronizace horního banneru s dolní navigací.</li></ul></article><article class="version-card"><h3>Verze 1.1.7 </h3><ul><li>Sjednocená editace dlaždic, karet a položek klepnutím.</li></ul></article><article class="version-card"><h3>Verze 1.1.6 </h3><ul><li>Oprava duplicitních vazeb a spolehlivé přiřazení nájemníka v detailu nájmu.</li></ul></article><article class="version-card"><h3>Verze 1.1.5 </h3><ul><li>Úprava a mazání termínů a oprava ukládání údajů nájemníka.</li></ul></article><article class="version-card"><h3>Verze 1.1.4 </h3><ul><li>Den splatnosti v měsíci jako kladné číslo a kompletní přepracování Servisu.</li></ul></article><article class="version-card"><h3>Verze 1.1.3 </h3><ul><li>Aktualizace mobilní PWA, editace nájemníka a opravy cache.</li></ul></article><article class="version-card"><h3>Verze 1.1.2 </h3><ul><li>Číselníky, karta nájmu a dlaždice nemovitostí na Přehledu.</li></ul></article><article class="version-card"><h3>Verze 1.1.1 </h3><ul><li>Oddělení Přehledu a Nemovitostí a založení nájemníka.</li></ul></article><article class="version-card"><h3>Verze 1.1.0 </h3><ul><li>Hierarchická struktura Nemovitost → Jednotka → Nájem.</li></ul></article></div></details><details class="service-section"><summary>O aplikaci</summary><p><b>Správa nemovitostí</b></p><p>Osobní PWA aplikace pro evidenci nemovitostí, jednotek, nájemních vztahů, nájemníků a termínů.</p><p><b>Verze aplikace:</b> ${VERSION}</p><p><b>Verze databáze:</b> ${DB_VERSION}</p><p>Načítání údajů ze souborů XLS bude řešeno později.</p><p>© 2026 Správa nemovitostí</p></details>`;$('#saveCats').onclick=async()=>{let o={};$$('[data-cat]').forEach(x=>o[x.dataset.cat]=x.value.split('\n').map(v=>v.trim()).filter(Boolean));Object.assign(C,o);await setting('catalogs',o);toast('Číselníky byly uloženy')};$('#backup').onclick=backup;$('#restore').onchange=restore}

/* Helpers for Blob <-> DataURL serialization in JSON backup/restore */
function blobToDataUrl190(blob){return new Promise((ok,no)=>{if(!(blob instanceof Blob))return ok('');let r=new FileReader();r.onload=()=>ok(r.result||'');r.onerror=no;r.readAsDataURL(blob)})}
function dataUrlToBlob190(dataUrl,fallbackType='application/octet-stream'){if(!dataUrl||typeof dataUrl!=='string'||!dataUrl.startsWith('data:'))return null;let parts=dataUrl.split(','),meta=parts[0]||'',mime=(meta.match(/data:([^;]+)/)||[])[1]||fallbackType,bin=atob(parts[1]||''),arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);return new Blob([arr],{type:mime})}

async function backup(){let o={app:'Správa nemovitostí',version:VERSION,data:{}};for(let n of ['properties','units','people','leases','leaseTenants','deadlines','monthlyPayments','paymentReminders','settlements','settlementItems','propertyServices','leaseServiceSettings','leaseOccupants','meters','meterReadings','propertySettlements','serviceInvoices','invoiceLeaseParticipants'])o.data[n]=await all(n);let files=await all('invoiceFiles');o.data.invoiceFiles=await Promise.all(files.map(async f=>{let copy={...f};if(copy.blob instanceof Blob){copy.dataUrl=await blobToDataUrl190(copy.blob);delete copy.blob}return copy}));o.data.allocationRules=await allocationRulesAll156();o.data.learnedInvoiceRules=await setting('learnedInvoiceRules190')||{};let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}));a.download=`sprava-${VERSION}-${today()}.json`;a.click()}
async function restore(e){let f=e.target.files[0];if(!f)return;try{let o=JSON.parse(await f.text());if(o.app!=='Správa nemovitostí'||!o.data)throw Error();if(!confirm('Import nahradí současná data. Pokračovat?'))return;for(let[n,rows]of Object.entries(o.data)){if(n==='allocationRules'){await setting('allocationRules156',rows);continue}if(n==='learnedInvoiceRules'){await setting('learnedInvoiceRules190',rows);continue}if(!db.objectStoreNames.contains(n))continue;let tx=db.transaction(n,'readwrite'),st=tx.objectStore(n);st.clear();for(let item of rows){let rec={...item};if(n==='invoiceFiles'&&rec.dataUrl){rec.blob=dataUrlToBlob190(rec.dataUrl,rec.mimeType);delete rec.dataUrl}st.put(rec)}await new Promise(ok=>tx.oncomplete=ok)}toast('Záloha byla importována');await overview()}catch{alert('Soubor není platná záloha aplikace.')}e.target.value=''}

function parseLocaleNumber154(v){let t=String(v??'').replace(/[\s\u00a0\u202f]/g,'').replace(',','.');let n=Number(t);return Number.isFinite(n)?n:0}function formatLocaleNumber154(v,digits=null){if(v===''||v==null)return'';let n=parseLocaleNumber154(v),raw=String(v),dec=digits==null?((raw.match(/[,.](\d+)/)||[])[1]?.length||0):digits;return n.toLocaleString('cs-CZ',{minimumFractionDigits:dec,maximumFractionDigits:Math.max(dec,2)})}function isoToCz154(v){let m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?`${m[3]}.${m[2]}.${m[1]}`:''}function czToIso154(v){let m=String(v||'').trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);if(!m)return'';let d=String(+m[1]).padStart(2,'0'),mo=String(+m[2]).padStart(2,'0'),iso=`${m[3]}-${mo}-${d}`,dt=new Date(iso+'T12:00:00');return dt.getFullYear()==+m[3]&&dt.getMonth()+1==+m[2]&&dt.getDate()==+m[1]?iso:''}let dateInput154=null;function fillDateDays154(selected=1){let y=+$('#dateYear154').value,m=+$('#dateMonth154').value,max=new Date(y,m,0).getDate();$('#dateDay154').innerHTML=Array.from({length:max},(_,i)=>`<option value="${i+1}">${i+1}</option>`).join('');$('#dateDay154').value=Math.min(+selected||1,max)}function openDate154(hidden){dateInput154=hidden;let iso=hidden.value||today(),[y,m,d]=iso.split('-').map(Number),now=new Date().getFullYear();$('#dateYear154').innerHTML=Array.from({length:151},(_,i)=>now+25-i).map(x=>`<option value="${x}">${x}</option>`).join('');$('#dateMonth154').innerHTML=monthNames.map((x,i)=>`<option value="${i+1}">${x}</option>`).join('');$('#dateYear154').value=y;$('#dateMonth154').value=m;fillDateDays154(d);$('#datePicker154').showModal()}function enhanceInputs154(root=document){root.querySelectorAll('input[type="date"]:not([data-enhanced154])').forEach(h=>{h.dataset.enhanced154='1';h.classList.add('native-hidden154');let shell=document.createElement('div');shell.className='date-shell154';let tx=document.createElement('input');tx.type='text';tx.inputMode='numeric';tx.placeholder='DD.MM.RRRR';tx.className='date-text154';let b=document.createElement('button');b.type='button';b.className='date-button154';b.textContent='▣';b.setAttribute('aria-label','Vybrat datum');h.parentNode.insertBefore(shell,h);shell.append(tx,b,h);let sync=()=>tx.value=isoToCz154(h.value);sync();tx.addEventListener('change',()=>{let iso=czToIso154(tx.value);if(iso){h.value=iso;tx.classList.remove('invalid153');h.dispatchEvent(new Event('change',{bubbles:true}))}else if(tx.value){tx.classList.add('invalid153')}});b.onclick=()=>openDate154(h);h._sync154=sync});root.querySelectorAll('input[type="number"]:not([data-enhanced154])').forEach(h=>{if(h.name==='dueDay'||h.name==='month'||h.name==='year')return;h.dataset.enhanced154='1';h.classList.add('native-hidden154');let tx=document.createElement('input');tx.type='text';tx.inputMode='decimal';tx.className='number-text154';h.parentNode.insertBefore(tx,h);tx.after(h);let digits=['rent','services','rentPaid','servicesPaid','calculatedAdvances','officialAdvances','actualCosts','totalCost','supplierAdvances','supplierBalance','allocationAmount'].includes(h.name)?2:null,sync=()=>tx.value=h.value===''?'':formatLocaleNumber154(h.value,digits);sync();tx.addEventListener('input',()=>{let n=parseLocaleNumber154(tx.value);h.value=Number.isFinite(n)?String(n):'';h.setCustomValidity('')});tx.addEventListener('blur',sync);h._sync154=()=>{h.step='any';h.setCustomValidity('');sync()}})}function syncEnhanced154(root=document){root.querySelectorAll('[data-enhanced154]').forEach(x=>x._sync154?.())}function parseNum153(v){let n=Number(String(v??'').replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:0}function clearErrors153(f){f.querySelectorAll('.field-error153').forEach(x=>x.remove());f.querySelectorAll('.invalid153').forEach(x=>x.classList.remove('invalid153'))}function markError153(el,msg){if(!el)return;el.classList.add('invalid153');let p=document.createElement('small');p.className='field-error153';p.textContent=msg;(el.closest('.field')||el.parentElement).appendChild(p)}function focusError153(f){let x=f.querySelector('.invalid153');x?.scrollIntoView({behavior:'smooth',block:'center'});x?.focus()}async function importOccupants153(){
 const links=await all('leaseTenants'),people=await all('people'),existing=(await all('leaseOccupants')).filter(x=>Number(x.leaseId)===Number(S.l)),lease=await get('leases',S.l),rows=validLeasePeople(S.l,links,people);
 let html=rows.map(({person,link})=>{let used=existing.some(x=>Number(x.personId)===Number(person.id));return `<label class="check-row150"><input type="radio" name="personId1122" value="${person.id}" data-person-pick1122 data-from1122="${E(link.stayFrom1122||person.stayFrom1122||lease.startDate||'')}" data-to1122="${E(link.stayTo1122||person.stayTo1122||'')}" ${used?'disabled':''}><span><b>${E(person.firstName+' '+person.lastName)}</b><small>${used?'Již přiřazeno':'Vybrat pro rozúčtování'}</small></span></label>`}).join('')||'<div class="item">K nájmu nejsou přiřazeni nájemníci.</div>';
 openFeature150('Vybrat nájemníka pro rozúčtování',html+'<p class="occupant-help1511">Vyberte osobu. Její Pobyt od–do se předvyplní a můžete jej upravit.</p><div class="date-pair1122">'+field150('validFrom','Započítávat od','date','')+field150('validTo','Započítávat do','date','')+'</div>',async fd=>{
  const id=Number(fd.get('personId1122'));if(!id){alert('Nejprve vyberte osobu.');return false}
  if(existing.some(x=>Number(x.personId)===id)){alert('Osoba je již v rozúčtování.');return false}
  const next={validFrom:fd.get('validFrom'),validTo:fd.get('validTo')},reason=await checkOccupantChange1121(S.l,null,next);if(reason){alert(reason);return false}
  const pe=people.find(x=>Number(x.id)===id);if(!pe)return false;
  await put('leaseOccupants',{uuid:uid(),leaseId:S.l,personId:id,displayName:[pe.firstName,pe.lastName].filter(Boolean).join(' '),validFrom:next.validFrom,validTo:next.validTo,includedInSettlement:true,serviceInclusions:{water:true},note:'',createdAt:new Date().toISOString()});
  let changed=await markReview1122(S.l,next.validFrom,next.validTo);await renderLeaseOccupants150();await showReview1122(await get('leases',Number(S.l)));warnReview1122(changed);return true;
 });
 const form=$('#featureForm150');const pick=e=>{let input=e.target.closest('[data-person-pick1122]');if(!input)return;let a=form.querySelector('[name="validFrom"]'),b=form.querySelector('[name="validTo"]');if(a){a.value=input.dataset.from1122||'';a.dispatchEvent(new Event('change',{bubbles:false}))}if(b){b.value=input.dataset.to1122||'';b.dispatchEvent(new Event('change',{bubbles:false}))}};
 form.addEventListener('change',pick,{signal:(()=>{if(window.pickAbort1122)window.pickAbort1122.abort();window.pickAbort1122=new AbortController();return window.pickAbort1122.signal})()});
}
async function editMeter153(id){let x=await get('meters',id);openFeature150('Upravit měřidlo',field150('meterType','Typ','select',x.meterType,C.meterTypes.join('|'))+field150('meterNumber','Číslo měřidla','text',x.meterNumber)+field150('measurementUnit','Jednotka','select',x.measurementUnit,'m³|kWh|GJ')+field150('installationDate','Datum instalace','date',x.installationDate)+field150('initialValue','Počáteční stav','number',x.initialValue)+field150('active','Aktivní','checkbox',x.active)+field150('note','Poznámka','textarea',x.note||''),async fd=>{Object.assign(x,{meterType:fd.get('meterType'),meterNumber:fd.get('meterNumber'),measurementUnit:fd.get('measurementUnit'),installationDate:fd.get('installationDate'),initialValue:parseNum153(fd.get('initialValue')),active:fd.has('active'),note:fd.get('note'),updatedAt:new Date().toISOString()});await put('meters',x);renderUnitMeters150();return true})}
const svcMeta150={water:{name:'Voda a stočné',method:'Osoby × dny',defaultIncluded:true},heating:{name:'Topení / plyn',method:'Plocha × dny',defaultIncluded:true},electricity:{name:'Elektřina',method:'Samostatná úhrada',defaultIncluded:false},commonHeating:{name:'Vytápění společných prostor',method:'Plocha × dny',defaultIncluded:true},commonLighting:{name:'Osvětlení společných prostor',method:'Osoby × dny',defaultIncluded:true},cleaning:{name:'Úklid společných prostor',method:'Osoby × dny',defaultIncluded:true},elevator:{name:'Provoz výtahu',method:'Osoby × dny',defaultIncluded:true},waste:{name:'Komunální odpad',method:'Osoby × dny',defaultIncluded:true},septic:{name:'Jímka a odpadní vody',method:'Osoby × dny',defaultIncluded:true},otherCommon:{name:'Jiná společná služba',method:'Osoby × dny',defaultIncluded:true}};
function dateSerial185(v){let m=String(v||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN}function daysInclusive185(a,b){a=dateSerial185(a);b=dateSerial185(b);return Number.isFinite(a)&&Number.isFinite(b)&&b>=a?Math.floor((b-a)/86400000)+1:0}function overlap150(a1,a2,b1,b2){let from=[a1,b1].filter(Boolean).sort().pop(),to=[a2||'9999-12-31',b2].filter(Boolean).sort()[0];if(!from||!to||from>to)return null;return{from,to,days:daysInclusive185(from,to)}}
async function ensurePropertyServices150(){let rows=(await all('propertyServices')).filter(x=>Number(x.propertyId)===Number(S.p));for(const [type,m] of Object.entries(svcMeta150))if(!rows.some(x=>x.serviceType===type)){await put('propertyServices',{uuid:uid(),propertyId:S.p,serviceType:type,serviceName:m.name,active:['water','heating'].includes(type),defaultIncluded:['water','heating'].includes(type),allocationMethod:m.method,unitSharePercent:0,areaSharePercent:100,note:'',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()})}return (await all('propertyServices')).filter(x=>Number(x.propertyId)===Number(S.p)&&!['chimney','antenna'].includes(x.serviceType))}
async function renderPropertyServices150(){let box=$('#propertyServices150');if(!box)return;let rows=await ensurePropertyServices150(),rules=(await allocationRulesAll156()).filter(q=>Number(q.propertyId)===Number(S.p)),now=today();box.innerHTML=`<details class="lease-section"><summary>Služby a rozúčtování</summary><div class="feature-list150">${rows.map(x=>`<article class="feature-card150 service-card181"><div><h3>${E(x.serviceName)}</h3><p>${E((rules.find(q=>q.serviceType===x.serviceType&&q.validFrom<=now&&(!q.validTo||q.validTo>=now))||{}).method||x.allocationMethod)} • ${x.active?'Aktivní':'Neaktivní'}</p><small>Výchozí zahrnutí: ${x.defaultIncluded?'Ano':'Ne'}</small><div class="service-checks181"><label><input type="checkbox" data-service-toggle181="active" data-service-id181="${x.id}" ${x.active?'checked':''}> Aktivní</label><label><input type="checkbox" data-service-toggle181="defaultIncluded" data-service-id181="${x.id}" ${x.defaultIncluded?'checked':''}> Výchozí zahrnutí</label></div></div><button data-service-edit150="${x.id}">Upravit</button></article>`).join('')}</div></details>`}
async function renderLeaseServices150(){let box=$('#leaseServices150');if(!box)return;let prop=await ensurePropertyServices150(),rows=(await all('leaseServiceSettings')).filter(x=>Number(x.leaseId)===Number(S.l));box.innerHTML=`<details class="lease-section" data-lease-services1121><summary>Služby zahrnované do vyúčtování</summary><div class="feature-list150">${prop.filter(x=>x.active).map(x=>{let q=rows.find(y=>y.serviceType===x.serviceType),inc=q?q.included:x.defaultIncluded;return`<label class="check-row150"><input type="checkbox" data-lease-service150="${x.serviceType}" ${inc?'checked':''}><span><b>${E(x.serviceName)}</b><small>${E(x.allocationMethod)}</small></span></label>`}).join('')}</div></details>`}
async function renderLeaseOccupants150(){let box=$('#leaseOccupants150');if(!box)return;const wasOpen1123=!window.accordionReset1123&&!!box.querySelector('details')?.open;let rows=(await all('leaseOccupants')).filter(x=>Number(x.leaseId)===Number(S.l));box.innerHTML=`<details class="lease-section" data-lease-occupants1121 ${wasOpen1123?'open':''}><summary>Osoby rozhodné pro rozúčtování služeb</summary><p class="occupant-help1511">Správa osob platí pro tento nájemní vztah. Osobu vyberte z nájemníků, nebo ji přidejte ručně.</p><div class="section-toolbar"><button data-import-occupants153>Vybrat z nájemníků</button><button data-add-occupant150>+ Přidat ručně</button></div><div class="feature-list150">${rows.map(x=>`<article class="feature-card150" data-occupant-edit150="${x.id}"><div><h3>${E(x.displayName)}</h3><p>${fmt(x.validFrom)} – ${fmt(x.validTo)}</p><small>${x.includedInSettlement!==false?'Zahrnout do rozúčtování':'Nezahrnovat do rozúčtování'}</small></div><button type="button" class="danger occupant-remove1121" data-occupant-remove1121="${x.id}">Odebrat pobyt</button></article>`).join('')||'<div class="item">Zatím není evidována žádná osoba.</div>'}</div></details>`}
async function renderUnitMeters150(){let box=$('#unitMeters150');if(!box)return;let rows=(await all('meters')).filter(x=>Number(x.unitId)===Number(S.u));box.innerHTML=`<details class="lease-section"><summary>Měřidla a odečty</summary><div class="section-toolbar"><button data-add-meter150>+ Přidat měřidlo</button></div><div class="feature-list150">${(await Promise.all(rows.map(async x=>{let rr=(await all('meterReadings')).filter(y=>Number(y.meterId)===Number(x.id)).sort((a,b)=>(b.readingDate||'').localeCompare(a.readingDate||''));return`<article class="feature-card150"><div><h3>${E(x.meterType)} ${E(x.meterNumber||'')}</h3><p>${rr[0]?`${fmt(rr[0].readingDate)} • ${rr[0].readingValue} ${E(x.measurementUnit)}`:'Bez odečtu'}</p></div><div class="meter-actions153"><button data-meter-edit153="${x.id}">Upravit</button><button data-meter-reading150="${x.id}">Odečet</button></div></article>`}))).join('')||'<div class="item">Žádná měřidla.</div>'}</div></details>`}
async function renderPropertySettlements150(){let box=$('#propertySettlements150');if(!box)return;let rows=(await all('propertySettlements')).filter(x=>Number(x.propertyId)===Number(S.p)).sort((a,b)=>(b.createdDate||'').localeCompare(a.createdDate||''));const prior=box.querySelector('details');if(prior)window.propertySettlementExpanded1131=prior.open;box.innerHTML=`<details class="lease-section" ${window.propertySettlementExpanded1131===true?'open':''}><summary>Vyúčtování služeb nemovitosti</summary><div class="section-toolbar"><button data-add-property-settlement150>+ Nové vyúčtování</button></div><div class="feature-list150">${rows.map(x=>`<article class="feature-card150"><div data-open-property-settlement150="${x.id}"><h3>${E(x.title||'Vyúčtování služeb')} ${x.periodFrom?.slice(0,4)===x.periodTo?.slice(0,4)?E(x.periodFrom.slice(0,4)):''}</h3><p class="settlement-period11119"><strong>Období:</strong> ${fmt(x.periodFrom)} – ${fmt(x.periodTo)}</p><p class="settlement-meta11119"><span>${E(x.status)}</span><span>Vytvořeno: ${fmt(x.createdDate)}${x.createdAt?' '+new Date(x.createdAt).toLocaleTimeString('cs-CZ',{hour:'2-digit',minute:'2-digit'}):''}</span><span>Poslední přepočet: ${x.calculationUpdatedAt?new Date(x.calculationUpdatedAt).toLocaleString('cs-CZ'):'—'}</span></p><small>Každá faktura má vlastní období.</small></div><button data-open-property-settlement150="${x.id}">Otevřít</button></article>`).join('')||'<div class="item">Zatím není založené vyúčtování.</div>'}</div></details>`}
let featureSave150=null,currentSettlement150=null;
function field150(name,label,type='text',value='',opts=''){if(type==='checkbox')return`<label class="check-row150 wide"><input name="${name}" type="checkbox" ${value?'checked':''}><span><b>${label}</b></span></label>`;if(type==='select')return`<div class="field"><label>${label}</label><select name="${name}">${opts.split('|').map(v=>`<option ${v===value?'selected':''}>${v}</option>`).join('')}</select></div>`;return`<div class="field ${type==='textarea'?'wide':''}"><label>${label}</label>${type==='textarea'?`<textarea name="${name}">${E(value)}</textarea>`:`<input name="${name}" type="${type}" ${type==='number'?'step="any"':''} value="${E(value)}">`}</div>`}
function openFeature150(title,html,save){$('#featureTitle150').textContent=title;$('#featureFields150').innerHTML=html;featureSave150=save;$('#featureDialog150').showModal()}
async function editService150(id){let x=await get('propertyServices',id);openFeature150('Nastavení služby',field150('serviceName','Název','text',x.serviceName)+field150('active','Aktivní','checkbox',x.active)+field150('defaultIncluded','Výchozí zahrnutí','checkbox',x.defaultIncluded)+field150('allocationMethod','Metoda','select',x.allocationMethod,METHODS155.concat(['Samostatná úhrada']).join('|'))+field150('unitSharePercent','Podíl podle jednotek %','number',x.unitSharePercent)+field150('areaSharePercent','Podíl podle plochy %','number',x.areaSharePercent)+field150('note','Poznámka','textarea',x.note),async fd=>{Object.assign(x,{serviceName:fd.get('serviceName'),active:fd.has('active'),defaultIncluded:fd.has('defaultIncluded'),allocationMethod:fd.get('allocationMethod'),unitSharePercent:parseLocaleNumber154(fd.get('unitSharePercent'))||0,areaSharePercent:parseLocaleNumber154(fd.get('areaSharePercent'))||0,note:fd.get('note'),updatedAt:new Date().toISOString()});if(x.serviceType==='heating'&&x.unitSharePercent+x.areaSharePercent!==100)return alert('Podíl podle jednotek a plochy musí být celkem 100 %.');await put('propertyServices',x);renderPropertyServices150()})}
// v1.11.21: ochrana uložených období vyúčtování bez změny výpočtového jádra.
async function protectedPeriods1121(leaseId){
 const l=await get('leases',Number(leaseId));if(!l)return [];
 const propertyRows=(await all('propertySettlements')).filter(x=>Number(x.propertyId)===Number(l.propertyId));
 const leaseRows=(await all('settlements')).filter(x=>Number(x.leaseId)===Number(leaseId));
 return [...propertyRows,...leaseRows].filter(x=>x.periodFrom&&x.periodTo).map(x=>({from:x.periodFrom,to:x.periodTo,title:x.title||'vyúčtování'}));
}
function intervalOverlap1121(a,b,p){return !!(a&&b&&a<=p.to&&b>=p.from)}
async function checkOccupantChange1121(leaseId,oldRow,newRow){const l=await get('leases',Number(leaseId));if(!newRow)return '';let from=newRow.validFrom||'',to=newRow.validTo||'';if(!from||to&&from>to)return 'Vyplňte platné období Od–Do.';if(l?.startDate&&from<l.startDate)return 'Pobyt začíná před začátkem nájmu.';return ''}
async function removeOccupant1121(id){
 const x=await get('leaseOccupants',Number(id));if(!x||Number(x.leaseId)!==Number(S.l))return alert('Pobyt nebyl nalezen.');
 const reason=await checkOccupantChange1121(S.l,x,null);if(reason)return alert(reason);
 if(!confirm(`Odebrat pobyt osoby ${x.displayName||''} z tohoto nájmu?\nOstatní údaje osoby zůstanou zachovány.`))return;
 let changed=await markReview1122(S.l,x.validFrom,x.validTo);await del('leaseOccupants',x.id);await renderLeaseOccupants150();await showReview1122(await get('leases',Number(S.l)));toast('Pobyt byl odebrán.');warnReview1122(changed);
}
async function editOccupant150(id){let x=id?await get('leaseOccupants',id):{leaseId:S.l,displayName:'',validFrom:(await get('leases',S.l)).startDate||'',validTo:'',includedInSettlement:true,serviceInclusions:{water:true}};openFeature150(id?'Upravit osobu':'Přidat osobu',field150('displayName','Jméno nebo označení','text',x.displayName)+'<div class="date-pair1122">'+field150('validFrom','Započítávat od','date',x.validFrom)+field150('validTo','Započítávat do','date',x.validTo)+'</div>'+await inclusionFields153(x)+field150('note','Poznámka','textarea',x.note||''),async fd=>{const oldFrom1122=x.validFrom,oldTo1122=x.validTo,oldIncluded1122=x.includedInSettlement,oldServices1122=JSON.stringify(x.serviceInclusions);const next={...x,validFrom:fd.get('validFrom'),validTo:fd.get('validTo')};const reason=await checkOccupantChange1121(S.l,id?x:null,next);if(reason){alert(reason);return false}Object.assign(x,{uuid:x.uuid||uid(),leaseId:S.l,displayName:fd.get('displayName'),validFrom:fd.get('validFrom'),validTo:fd.get('validTo'),includedInSettlement:fd.has('includedInSettlement'),serviceInclusions:{...x.serviceInclusions,...(fd.has('serviceWater')||$('#featureFields150 [name=serviceWater]')?{water:fd.has('serviceWater')}:{}),...($('#featureFields150 [name=serviceHeating]')?{heating:fd.has('serviceHeating')}:{}),...($('#featureFields150 [name=serviceCommon]')?{common:fd.has('serviceCommon')}:{})},note:fd.get('note'),updatedAt:new Date().toISOString()});let changed=0;if(!id||oldFrom1122!==x.validFrom||oldTo1122!==x.validTo||oldIncluded1122!==x.includedInSettlement||oldServices1122!==JSON.stringify(x.serviceInclusions)){changed=await markReview1122(S.l,oldFrom1122||x.validFrom,oldTo1122||x.validTo);changed+=await markReview1122(S.l,x.validFrom,x.validTo)}await put('leaseOccupants',x);await renderLeaseOccupants150();await showReview1122(await get('leases',Number(S.l)));warnReview1122(changed)})}
async function addMeter150(){openFeature150('Přidat měřidlo',field150('meterType','Typ','select',C.meterTypes[0],C.meterTypes.join('|'))+field150('meterNumber','Číslo měřidla')+field150('measurementUnit','Jednotka','select','m³','m³|kWh|ks')+field150('installationDate','Datum instalace','date')+field150('initialValue','Počáteční stav','number')+field150('active','Aktivní','checkbox',true)+field150('note','Poznámka','textarea'),async fd=>{await put('meters',{uuid:uid(),propertyId:S.p,unitId:S.u,meterType:fd.get('meterType'),meterNumber:fd.get('meterNumber'),measurementUnit:fd.get('measurementUnit'),installationDate:fd.get('installationDate'),initialValue:+fd.get('initialValue')||0,active:fd.has('active'),note:fd.get('note'),createdAt:new Date().toISOString()});renderUnitMeters150()})}
async function addReading150(meterId){let m=await get('meters',meterId),last=(await all('meterReadings')).filter(x=>Number(x.meterId)===Number(meterId)).sort((a,b)=>(b.readingDate||'').localeCompare(a.readingDate||''))[0];openFeature150('Přidat odečet',field150('readingDate','Datum odečtu','date',today())+field150('readingValue','Stav','number',last?.readingValue??m.initialValue)+field150('readingReason','Důvod','select','Kontrolní odečet','Počátek nájmu|Konec nájmu|Roční odečet|Kontrolní odečet|Výměna měřidla|Jiný důvod')+field150('note','Poznámka','textarea'),async fd=>{let v=parseLocaleNumber154(fd.get('readingValue'));if(last&&v<+last.readingValue&&!confirm('Nový stav je nižší než poslední odečet. Uložit?'))return;await put('meterReadings',{uuid:uid(),meterId:m.id,propertyId:S.p,unitId:S.u,leaseId:S.l||null,readingDate:fd.get('readingDate'),readingValue:v,readingReason:fd.get('readingReason'),note:fd.get('note'),createdAt:new Date().toISOString()});renderUnitMeters150()})}
async function addPropertySettlement150(){openFeature150('Nové vyúčtování nemovitosti',field150('title','Název','text','Vyúčtování služeb')+field150('periodFrom','Období od','date',new Date().getFullYear()+'-01-01')+field150('periodTo','Období do','date',new Date().getFullYear()+'-12-31')+field150('createdDate','Datum vytvoření','date',today())+field150('dueDate','Datum splatnosti','date')+field150('status','Stav','select','Rozpracované','Rozpracované|Připravené ke kontrole|Uzavřené|Předané|Vyrovnané|Stornované')+field150('note','Poznámka','textarea'),async fd=>{await put('propertySettlements',{uuid:uid(),propertyId:S.p,title:fd.get('title'),periodFrom:fd.get('periodFrom'),periodTo:fd.get('periodTo'),createdDate:fd.get('createdDate'),dueDate:fd.get('dueDate'),status:fd.get('status'),note:fd.get('note'),locked:false,createdAt:new Date().toISOString()});renderPropertySettlements150()})}
async function openPropertySettlement150(id){currentSettlement150=await get('propertySettlements',id);$('#settlementTitle150').textContent=currentSettlement150.title;await renderInvoices150();$('#settlementDetail150').showModal()}
async function commonShares159(inv){if(!['commonLighting','cleaning','elevator','waste','septic','otherCommon'].includes(inv.serviceType)||inv.allocationMethodSnapshot!=='Osoby × dny')return[];let units=(await all('units')).filter(u=>Number(u.propertyId)===Number(S.p)),leases=(await all('leases')).filter(l=>Number(l.propertyId)===Number(S.p)),occ=await all('leaseOccupants'),rows=[];for(const u of units){let weight=0;for(const l of leases.filter(x=>Number(x.unitId)===Number(u.id))){for(const o of occ.filter(x=>Number(x.leaseId)===Number(l.id)&&occupantIncluded153(x,inv.serviceType))){let q=overlap150(inv.periodFrom,inv.periodTo,o.validFrom||l.startDate,o.validTo||l.endDate);if(q)weight+=q.days}}rows.push({unit:u,weight})}let total=rows.reduce((a,x)=>a+x.weight,0),amount=inv.allocationAmountCents||0;return rows.filter(x=>x.weight>0).map(x=>({...x,amountCents:total?Math.round(amount*x.weight/total):0}))}
async function renderInvoices150(){let rows=(await all('serviceInvoices')).filter(x=>Number(x.settlementId)===Number(currentSettlement150.id)),files=await all('invoiceFiles'),html='';for(const x of rows){let shares=await commonShares159(x),att=files.find(f=>Number(f.invoiceId)===Number(x.id));html+=`<article class="feature-card150" data-invoice-edit150="${x.id}"><div><h3>${E(ruleServiceName155(x.serviceType))}</h3><p>${fmt(x.periodFrom)} – ${fmt(x.periodTo)} • ${E(x.allocationMethodSnapshot||'Metoda neurčena')}</p><small>${moneyCents(x.allocationAmountCents)} • ${E(x.supplier||'Dodavatel neuveden')}</small>${att?`<span class="attachment-badge190">📎 ${E(att.fileName||'Příloha dokladu')}</span>`:''}${shares.length?`<div class="allocation-preview159">${shares.map(y=>`<span>${E(y.unit.name||y.unit.unitNumber||'Jednotka')}: ${moneyCents(y.amountCents)} (${y.weight} osobodnů)</span>`).join('')}</div>`:''}</div></article>`}let options=['commonHeating','commonLighting','cleaning','elevator','waste','septic','otherCommon'].map(t=>`<option value="${t}">${E(ruleServiceName155(t))}</option>`).join('');$('#settlementInvoices150').innerHTML=`<div class="common-toolbar159"><label>Společná služba<select id="commonService159">${options}</select></label><button type="button" data-add-common159>+ Přidat náklad</button></div><div class="feature-list150">${html||'<div class="item">Zatím nejsou přidané faktury.</div>'}</div>`}

/* ============================================================================
   v1.9.0: REFAKTOROVANÝ PARSER FAKTUR, UNIVERZÁLNÍ VÝBĚR HODNOT PRO VŠECHNA POLE,
   ŽIVÝ NÁHLED PDF/FOTEK A ULOŽENÍ PŘÍLOHY DO INDEXEDDB (invoiceFiles)
   ============================================================================ */

let pdfLib190 = null;
async function ensurePdfLib190() {
  if (pdfLib190) return pdfLib190;
  const P = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs');
  P.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
  pdfLib190 = P;
  return P;
}

async function loadTess160() {
  if (window.Tesseract) return window.Tesseract;
  await new Promise((ok, no) => {
    const x = document.createElement('script');
    x.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@6/dist/tesseract.min.js';
    x.onload = ok;
    x.onerror = no;
    document.head.appendChild(x);
  });
  return window.Tesseract;
}

async function ocr160(src, statusEl) {
  const T = await loadTess160();
  const w = await T.createWorker('ces+eng', 1, {
    logger: m => {
      if (m.status === 'recognizing text' && statusEl) {
        statusEl.textContent = `OCR rozpoznávání textu: ${Math.round((m.progress || 0) * 100)} %`;
      }
    }
  });
  const r = await w.recognize(src);
  await w.terminate();
  return r.data.text || '';
}

function normDate160(v) {
  const raw = String(v || '').trim();
  const isoM = raw.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (isoM) {
    const dt = new Date(`${isoM[1]}-${isoM[2]}-${isoM[3]}T12:00:00`);
    if (dt.getFullYear() === +isoM[1] && dt.getMonth() + 1 === +isoM[2] && dt.getDate() === +isoM[3]) {
      return `${isoM[1]}-${isoM[2]}-${isoM[3]}`;
    }
  }
  const m = raw.replace(/\s*([.\/-])\s*/g, '$1').match(/(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})/);
  if (!m) return '';
  const d = m[1].padStart(2, '0'), mo = m[2].padStart(2, '0'), y = m[3];
  const iso = `${y}-${mo}-${d}`;
  const dt = new Date(iso + 'T12:00:00');
  return dt.getFullYear() === +y && dt.getMonth() + 1 === +mo && dt.getDate() === +d ? iso : '';
}

function num160(v) {
  let s = String(v ?? '').trim();
  if (!s) return '';
  // Reject date strings like 01.01.2025
  if (/^\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4}$/.test(s)) return '';
  // Normalize Czech whole-crown dash notation: "4 500,-" or "4 500.-" -> "4500"
  s = s.replace(/([,.])\s*[-–—]\s*(?:Kč|CZK)?\s*$/i, '');
  s = s.replace(/(?:Kč|CZK)\s*$/i, '');
  const n = s.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.').replace(/[^\d.+-]/g, '');
  if (!n || n === '.' || n === '-' || n === '+') return '';
  return Number.isFinite(Number(n)) ? String(Number(n)) : '';
}

function parseAmountToken190(v, allowBareInteger = false) {
  const raw = String(v ?? '').trim();
  if (!raw) return '';
  if (/\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4}/.test(raw)) return '';
  const hasDecimal = /[,.]\d{1,2}\b/.test(raw);
  const hasDashCrown = /[,.]\s*[-–—]/.test(raw);
  const hasCurrency = /\b(?:Kč|CZK)\b/i.test(raw);
  const hasThousandsSpace = /\d[\s\u00a0\u202f]\d{3}/.test(raw);
  if (!hasDecimal && !hasDashCrown && !hasCurrency && !(allowBareInteger && (hasThousandsSpace || /^\s*-?\d{1,6}\s*$/.test(raw)))) {
    return '';
  }
  const parsed = num160(raw);
  if (!parsed) return '';
  const absVal = Math.abs(Number(parsed));
  // Guard against bare 4-digit years (e.g. 2024, 2025, 2026) unless currency/decimal/dash is present
  if (!hasDecimal && !hasDashCrown && !hasCurrency && absVal >= 1990 && absVal <= 2099) return '';
  // Guard against unformatted long IDs (e.g. IČO 49903209) without currency/decimal
  if (!hasDecimal && !hasDashCrown && !hasCurrency && !hasThousandsSpace && absVal >= 1000000) return '';
  return parsed;
}

function stripParentheticalDurations190(text) {
  return String(text || '').replace(
    /\(\s*\d+(?:[,.]\d+)?\s*(?:měsíc(?:ů|e|i)?|měs\.?|dn[ůií]|den|rok(?:y|ů)?|let|týdn[ůy]|týden)\s*\)/gi,
    ' '
  );
}

function invoiceNo1811(v) {
  v = String(v || '').trim().replace(/^[\s:;,.]+|[\s:;,.]+$/g, '');
  if (!/^[A-Z0-9][A-Z0-9\/-]{4,}$/i.test(v)) return '';
  if (!/\d/.test(v)) return '';
  if (/^\d{1,2}[.\/-]\d{1,2}[.\/-]\d{4}$/.test(v)) return '';
  if (/^CZ\d{8,}$/i.test(v)) return '';
  if (/^(?:VARIABIL(?:N[IÍ])?|SYMBOL|DATUM|SPLATNOST|OBDOB[IÍ]|FAKTURA|DOKLAD|VYSTAVEN[IÍ]|ODB[EĚ]RATEL|DODAVATEL)$/i.test(v)) return '';
  return v;
}

function cleanRawText190(text) {
  return String(text || '').split('\n').filter(x => !x.startsWith('@@')).join('\n');
}

function parseLayoutItems190(text) {
  return String(text || '').split('\n').filter(x => x.startsWith('@@')).map(x => {
    let m = x.match(/^@@P(\d+),(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)@@(.*)$/);
    if (m) return { page: +m[1], x: +m[2], y: +m[3], s: m[4].trim() };
    m = x.match(/^@@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)@@(.*)$/);
    return m ? { page: 1, x: +m[1], y: +m[2], s: m[3].trim() } : null;
  }).filter(Boolean);
}

function firstPageText190(cleanText) {
  const t = String(cleanText || '');
  const m = t.match(/--- PAGE 1 ---([\s\S]*?)(?=--- PAGE 2 ---|$)/);
  return (m ? m[1] : t.split(/Strana\s+2\s+z\s+\d+/i)[0]).replace(/\u00a0/g, ' ');
}

function fileFallback170(name) {
  const n = String(name || '');
  const compact = n.match(/vystaveno[_ -]?(\d{2})(\d{2})(\d{4})/i);
  const dates = [...n.matchAll(/\d{1,2}[.\/-]\d{1,2}[.\/-]\d{4}/g)].map(x => normDate160(x[0])).filter(Boolean);
  const num = (n.match(/(?:VS|číslo|cislo|faktura)[_ -]*([A-Z0-9-]{5,})/i) || [])[1];
  return {
    invoiceNumber: num && invoiceNo1811(num) ? { value: invoiceNo1811(num), score: 50, reason: 'Odhad z názvu souboru.' } : null,
    issueDate: compact ? { value: `${compact[3]}-${compact[2]}-${compact[1]}`, score: 50, reason: 'Odhad z názvu souboru.' } : dates.length === 1 ? { value: dates[0], score: 50, reason: 'Odhad z názvu souboru.' } : null,
    periodFrom: dates.length > 1 ? { value: dates[0], score: 50, reason: 'Odhad z názvu souboru.' } : null,
    periodTo: dates.length > 1 ? { value: dates[1], score: 50, reason: 'Odhad z názvu souboru.' } : null
  };
}

/* Declarative supplier extraction profiles */
const SUPPLIER_PROFILES190 = [
  {
    id: 'innogy',
    match: /innogy\s+Energie|49903209|VYÚČTOVÁNÍ\s+DODÁVKY\s+PLYNU/i,
    supplierName: 'innogy Energie, s.r.o.',
    expectedService: 'heating',
    extract(p) {
      const out = {};
      const inv = p.match(/VYÚČTOVÁNÍ\s+DODÁVKY\s+PLYNU[\s*]*č\.\s*(\d{6,})/i);
      if (inv) out.invoiceNumber = { value: inv[1], score: 99, reason: 'Číslo vyúčtování innogy v záhlaví dokladu.' };
      const per = p.match(/za\s+zúčtovací\s+období\s*:\s*(\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4})\s*[-–—−]\s*(\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4})/i);
      if (per) {
        out.periodFrom = { value: normDate160(per[1]), score: 99, reason: 'Začátek zúčtovacího období innogy.' };
        out.periodTo = { value: normDate160(per[2]), score: 99, reason: 'Konec zúčtovacího období innogy.' };
      }
      const issue = p.match(/Datum\s+vystavení\s*:\s*(\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4})/i);
      if (issue) out.issueDate = { value: normDate160(issue[1]), score: 99, reason: 'Datum vystavení v záhlaví vyúčtování innogy.' };
      const pNoDur = stripParentheticalDurations190(p);
      const use = pNoDur.match(/dodané\s+množství\s+plynu\s+v\s+kWh[^\d]*(\d{1,3}(?:[ .]\d{3})*(?:[,.]\d+)?)/i);
      if (use) {
        out.consumption = { value: num160(use[1]), score: 99, reason: 'Spotřeba plynu v kWh z rekapitulace.' };
        out.consumptionUnit = 'kWh';
      }
      const cost = p.match(/celková\s+cena\s+plynu\s+a\s+ostatních\s+produktů\s+(?!\(bez\s*DPH\))(-?\d{1,3}(?:[ .]\d{3})*(?:[,.]\d{2}|[,.]-)?)/i);
      if (cost) out.totalCost = { value: num160(cost[1]), score: 99, reason: 'Celková cena plynu včetně DPH.' };
      const adv = p.match(/přijaté\s+platby\s+celkem\s*(-?\d{1,3}(?:[ .]\d{3})*(?:[,.]\d{2}|[,.]-)?)/i);
      if (adv) out.supplierAdvances = { value: String(Math.abs(Number(num160(adv[1])))), score: 99, reason: 'Přijaté zálohy z rekapitulace plateb.' };
      const over = p.match(/PŘEPLATEK\s+(\d{1,3}(?:[ .]\d{3})*(?:[,.]\d{2}|[,.]-)?)\s*Kč/i);
      const under = p.match(/NEDOPLATEK\s+(\d{1,3}(?:[ .]\d{3})*(?:[,.]\d{2}|[,.]-)?)\s*Kč/i);
      if (over) out.supplierBalance = { value: String(-Math.abs(Number(num160(over[1])))), score: 99, reason: 'Přeplatek innogy (evidován se znaménkem mínus).' };
      else if (under) out.supplierBalance = { value: num160(under[1]), score: 99, reason: 'Nedoplatek innogy k úhradě.' };
      return out;
    }
  },
  {
    id: 'scvk',
    match: /Severočeské\s+vodovody|49099451|SčVK/i,
    supplierName: 'Severočeské vodovody a kanalizace, a.s.',
    expectedService: 'water',
    extract(p) {
      const out = {};
      const inv = p.match(/(?:Evidenční\s+číslo\s+daňového\s+dokladu\s*-?\s*faktura|Evidenční\s+číslo\s+daňového\s+dokladu)[\s\S]{0,180}?\b(\d{8,})\b/i);
      if (inv) out.invoiceNumber = { value: inv[1], score: 99, reason: 'Evidenční číslo daňového dokladu SčVK.' };
      const per = p.match(/Fakturované\s+období\s*[:\-]?\s*(\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4})\s*[-–—−]\s*(\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4})/i);
      if (per) {
        out.periodFrom = { value: normDate160(per[1]), score: 99, reason: 'Začátek fakturovaného období SčVK.' };
        out.periodTo = { value: normDate160(per[2]), score: 99, reason: 'Konec fakturovaného období SčVK.' };
      }
      const issue = p.match(/Datum\s+vystavení\s*[:\-]?\s*(\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4})/i);
      if (issue) out.issueDate = { value: normDate160(issue[1]), score: 98, reason: 'Datum vystavení dokladu SčVK.' };
      const due = p.match(/Datum\s+splatnosti\s*[:\-]?\s*(\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4})/i);
      if (due) out.dueDate = { value: normDate160(due[1]), score: 98, reason: 'Datum splatnosti dokladu SčVK.' };
      const pNoDur = stripParentheticalDurations190(p);
      const water = pNoDur.match(/Fakt\.\s*vodné\s+(\d{1,3}(?:[ .]\d{3})*(?:[,.]\d+)?)\s*m[³3]/i);
      if (water) {
        out.consumption = { value: num160(water[1]), score: 98, reason: 'Fakturované vodné v m³.' };
        out.consumptionUnit = 'm³';
      }
      const cost = p.match(/Celkem\s+s\s+DPH\s*[:\-]?\s*(\d{1,3}(?:[ .]\d{3})*(?:[,.]\d{2}|[,.]-)?)\s*Kč/i);
      if (cost) out.totalCost = { value: num160(cost[1]), score: 98, reason: 'Celkem s DPH ze souhrnu SčVK.' };
      const adv = p.match(/Zahrnuté\s+zálohy\s*[:\-]?\s*(\d{1,3}(?:[ .]\d{3})*(?:[,.]\d{2}|[,.]-)?)\s*Kč/i);
      if (adv) out.supplierAdvances = { value: num160(adv[1]), score: 98, reason: 'Zahrnuté zálohy SčVK.' };
      const bal = p.match(/Celkem\s+k\s+úhradě\s*[:\-]?\s*(-?\d{1,3}(?:[ .]\d{3})*(?:[,.]\d{2}|[,.]-)?)\s*Kč/i);
      if (bal) out.supplierBalance = { value: num160(bal[1]), score: 98, reason: 'Celkem k úhradě / saldo SčVK.' };
      return out;
    }
  },
  {
    id: 'cez',
    match: /ČEZ\s+Prodej|27232433|ČEZ\s+Distribuce|24729035/i,
    supplierName: 'ČEZ Prodej, a.s.',
    expectedService: 'electricity',
    extract(p) {
      const out = {};
      const inv = p.match(/(?:Číslo\s+daňového\s+dokladu|Číslo\s+dokladu|Faktura\s+č\.?)\s*[:\-]?\s*([A-Z0-9-]{6,})/i);
      if (inv && invoiceNo1811(inv[1])) out.invoiceNumber = { value: invoiceNo1811(inv[1]), score: 97, reason: 'Číslo dokladu ČEZ.' };
      const per = p.match(/(?:Fakturační|Zúčtovací)\s+období\s*[:\-]?\s*(\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4})\s*[-–—−]\s*(\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4})/i);
      if (per) {
        out.periodFrom = { value: normDate160(per[1]), score: 97, reason: 'Začátek fakturačního období ČEZ.' };
        out.periodTo = { value: normDate160(per[2]), score: 97, reason: 'Konec fakturačního období ČEZ.' };
      }
      const cost = p.match(/(?:Celkem\s+za\s+elektřinu\s+s\s+DPH|Celkem\s+s\s+DPH)\s*[:\-]?\s*(\d{1,3}(?:[ .]\d{3})*(?:[,.]\d{2}|[,.]-)?)/i);
      if (cost) out.totalCost = { value: num160(cost[1]), score: 96, reason: 'Celková částka s DPH ČEZ.' };
      const adv = p.match(/(?:Zaplacené\s+zálohy|Uhrazené\s+zálohy|Přijaté\s+platby)\s*[:\-]?\s*(-?\d{1,3}(?:[ .]\d{3})*(?:[,.]\d{2}|[,.]-)?)/i);
      if (adv) out.supplierAdvances = { value: String(Math.abs(Number(num160(adv[1])))), score: 96, reason: 'Zaplacené zálohy ČEZ.' };
      return out;
    }
  },
  {
    id: 'eon',
    match: /E\.ON\s+Energie|26078201/i,
    supplierName: 'E.ON Energie, a.s.',
    expectedService: 'electricity',
    extract() { return {}; }
  },
  {
    id: 'ppas',
    match: /Pražská\s+plynárenská|27405692/i,
    supplierName: 'Pražská plynárenská, a.s.',
    expectedService: 'heating',
    extract() { return {}; }
  },
  {
    id: 'pvk',
    match: /Pražské\s+vodovody\s+a\s+kanalizace|25656635/i,
    supplierName: 'Pražské vodovody a kanalizace, a.s.',
    expectedService: 'water',
    extract() { return {}; }
  },
  {
    id: 'pre',
    match: /Pražská\s+energetika|27376516/i,
    supplierName: 'Pražská energetika, a.s.',
    expectedService: 'electricity',
    extract() { return {}; }
  },
  {
    id: 'veolia',
    match: /Veolia\s+Energie|45193410/i,
    supplierName: 'Veolia Energie ČR, a.s.',
    expectedService: 'heating',
    extract() { return {}; }
  }
];

/* Positional lookup: checks below label (same column) and right of label (same row) */
function positionalLookup190(items, labelRe, valueRe, validator = v => v, page = 1) {
  const pageItems = items.filter(i => (i.page || 1) === page);
  for (const l of pageItems.filter(i => labelRe.test(i.s))) {
    // 1. Directly below in the same column
    const below = pageItems
      .filter(i => i !== l && Math.abs(i.x - l.x) <= 130 && l.y - i.y >= 3 && l.y - i.y <= 78)
      .sort((a, b) => Math.abs(a.x - l.x) - Math.abs(b.x - l.x) || Math.abs((l.y - 20) - a.y) - Math.abs((l.y - 20) - b.y));
    for (const cand of below) {
      const m = cand.s.match(valueRe);
      const val = m && validator(m[1] || m[0]);
      if (val) return { value: val, score: 96, reason: `Hodnota nalezena pod popiskem „${l.s}“.` };
    }
    // 2. To the right on the same horizontal row
    const right = pageItems
      .filter(i => i !== l && Math.abs(i.y - l.y) <= 6 && i.x > l.x && i.x - l.x <= 340)
      .sort((a, b) => a.x - b.x);
    for (const cand of right) {
      const m = cand.s.match(valueRe);
      const val = m && validator(m[1] || m[0]);
      if (val) return { value: val, score: 94, reason: `Hodnota nalezena vpravo od popisku „${l.s}“.` };
    }
  }
  return null;
}

function lineNearLookup190(text, labelRes, valueRe, transform = v => v) {
  const lines = String(text || '').split(/\n+/).map(s => s.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
  let best = null;
  for (let i = 0; i < lines.length; i++) {
    for (const re of labelRes) {
      const lm = lines[i].match(re);
      if (!lm) continue;
      const samples = [
        [lines[i].slice((lm.index || 0) + lm[0].length), 93, 'Hodnota je na stejném řádku za popiskem.'],
        [lines[i + 1] || '', 82, 'Hodnota je na řádku pod popiskem.'],
        [lines[i - 1] || '', 66, 'Hodnota je na řádku nad popiskem.']
      ];
      for (const [sample, score, reason] of samples) {
        const m = sample.match(valueRe);
        if (m) {
          const val = transform(m[1] || m[0]);
          if (val && (!best || score > best.score)) best = { value: val, score, reason };
        }
      }
    }
  }
  return best;
}

function pickBestCandidate190(...candidates) {
  return candidates.filter(c => c && c.value !== '' && c.value != null).sort((a, b) => b.score - a.score)[0] || null;
}

function cleanSupplierCandidate190(raw) {
  let s = String(raw || '').replace(/\s+/g, ' ').trim();
  s = s.replace(/^(?:Dodavatel|Obchodník|Poskytovatel|Vystavil|Prodávající)\s*[:\-]?\s*/i, '');
  s = s.replace(/\s+(?:Odběratel|Příjemce|Konečný\s+příjemce|IČO?|DIČ|Sídlo|Faktura|Daňový\s+doklad|Evidenční\s+číslo|Datum|Variabilní)\b.*$/i, '');
  s = s.replace(/^[\s:;,\-–—]+|[\s:;,\-–—]+$/g, '').trim();
  if (s.length < 3 || s.length > 95) return '';
  if (/^(?:Odběratel|Příjemce|Dodavatel|Obchodník|Poskytovatel|Faktura|Daňový\s+doklad|Vyúčtování|Rozpis|Rekapitulace|Souhrn|Strana\s+\d|IČO?|DIČ|Bankovní\s+spojení|Číslo\s+účtu|Variabilní\s+symbol|Datum\s+vystavení|Datum\s+splatnosti|Zúčtovací\s+období|Fakturační\s+období)$/i.test(s)) return '';
  if (/^[\d\s.,\/-]+$/.test(s)) return '';
  return s;
}

function extractSupplier190(page1, items) {
  const legalFormRe = /(?:a\.\s*s\.|s\.\s*r\.\s*o\.|a\.s\.|s\.r\.o\.|spol\.\s*s\s*r\.o\.|v\.\s*o\.\s*s\.|v\.o\.s\.|k\.\s*s\.|k\.s\.|p\.\s*o\.|p\.o\.|s\.\s*p\.|s\.p\.|z\.\s*s\.|z\.s\.|z\.\s*ú\.|z\.ú\.|o\.\s*p\.\s*s\.|o\.p\.s\.|družstvo|bytové\s+družstvo|společenství\s+vlastníků|(?:statutární\s+)?město\s+[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]|obec\s+[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]|městská\s+část\s+[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ])/i;

  // 1. Positional lookup below/right of "Dodavatel" / "Obchodník" / "Poskytovatel"
  const posSup = positionalLookup190(
    items,
    /^(?:Dodavatel|Obchodník|Poskytovatel|Prodávající)\s*:?$/i,
    /^(.{3,95})$/,
    cleanSupplierCandidate190
  );
  if (posSup) return { ...posSup, reason: 'Název dodavatele načten z bloku Dodavatel.' };

  // 2. Same-line or next-line after explicit supplier label in text
  const lines = String(page1 || '').split(/\n+/).map(s => s.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(?:Dodavatel|Obchodník|Poskytovatel|Prodávající)\s*[:\-]?\s*(.*)$/i);
    if (!m) continue;
    const inlineVal = cleanSupplierCandidate190(m[1]);
    if (inlineVal) {
      return { value: inlineVal, score: 93, reason: 'Název dodavatele na řádku u popisku Dodavatel.' };
    }
    const nextVal = cleanSupplierCandidate190(lines[i + 1] || '');
    if (nextVal) {
      return { value: nextVal, score: 90, reason: 'Název dodavatele na řádku pod popiskem Dodavatel.' };
    }
  }

  // Restrict fallback search to the supplier section (before Odběratel / Příjemce) so customer is not picked
  const supplierZone = String(page1 || '').split(/\b(?:Odběratel|Konečný\s+příjemce|Příjemce\s+služby)\b/i)[0] || page1;

  // 3. Entity with Czech legal form or municipality in supplier zone
  const legalMatch = supplierZone.match(
    new RegExp(`([A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ0-9][^\\n]{1,80}?${legalFormRe.source})`, 'i')
  );
  if (legalMatch) {
    const cleaned = cleanSupplierCandidate190(legalMatch[1]);
    if (cleaned) {
      return { value: cleaned, score: 88, reason: 'Obchodní firma nebo organizace v záhlaví dokladu.' };
    }
  }

  // 4. Line immediately preceding "IČO" in the supplier header block (handles OSVČ / sole proprietors)
  const zoneLines = supplierZone.split(/\n+/).map(s => s.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
  for (let i = 1; i < Math.min(zoneLines.length, 14); i++) {
    if (/^IČO?\s*[:\-]?\s*\d{6,8}\b/i.test(zoneLines[i])) {
      const prevCand = cleanSupplierCandidate190(zoneLines[i - 1]);
      if (prevCand && !/^\d/.test(prevCand)) {
        return { value: prevCand, score: 82, reason: 'Subjekt uvedený bezprostředně nad IČO dodavatele.' };
      }
    }
  }

  return null;
}

function extractPeriod190(page1, items, fb) {
  const datePart = '\\d{1,2}\\s*[.\\/-]\\s*\\d{1,2}\\s*[.\\/-]\\s*\\d{4}';
  const rangeSep = '(?:[-–—−]|až|do|to)';
  const rangeRe = new RegExp(`(${datePart})\\s*${rangeSep}\\s*(${datePart})`, 'i');
  const labelRe = /^(?:Zúčtovací|Fakturační|Fakturované|Zúčt\\.?|Fakt\\.?)\\s+období$|^Období(?:\\s+(?:plnění|spotřeby|dodávky|služby))?$|^Doba\\s+plnění$/i;

  let periodFrom = null, periodTo = null;

  // 1. Positional lookup below/right of period label
  const posPeriod = positionalLookup190(items, labelRe, rangeRe);
  if (posPeriod) {
    const m = posPeriod.value.match(rangeRe);
    if (m) {
      periodFrom = { value: normDate160(m[1]), score: 96, reason: 'Začátek období v poli zúčtovacího období.' };
      periodTo = { value: normDate160(m[2]), score: 96, reason: 'Konec období v poli zúčtovacího období.' };
    }
  }

  // 2. Textual search with explicit period labels (including "za období od ... do ...")
  if (!periodFrom || !periodTo) {
    const textRangeRe = new RegExp(
      `(?:zúčtovací\\s+období|fakturační\\s+období|fakturované\\s+období|zúčt\\.?\\s+období|fakt\\.?\\s+období|za\\s+období|období\\s+(?:plnění|spotřeby|dodávky|služby)|doba\\s+plnění|období)\\s*[:\\-]?\\s*(?:od\\s+)?(${datePart})\\s*${rangeSep}\\s*(${datePart})`,
      'i'
    );
    const perRe = page1.match(textRangeRe);
    if (perRe) {
      periodFrom = periodFrom || { value: normDate160(perRe[1]), score: 94, reason: 'Začátek období z textu dokladu.' };
      periodTo = periodTo || { value: normDate160(perRe[2]), score: 94, reason: 'Konec období z textu dokladu.' };
    }
  }

  // 3. Separate "Od:" and "Do:" lines/labels if still missing
  if (!periodFrom) {
    const fromSingle = lineNearLookup190(
      page1,
      [/období\s+od/i, /plnění\s+od/i, /platnost\s+od/i, /\bod\s*:/i],
      new RegExp(`(${datePart})`),
      normDate160
    );
    if (fromSingle) periodFrom = fromSingle;
  }
  if (!periodTo) {
    const toSingle = lineNearLookup190(
      page1,
      [/období\s+do/i, /plnění\s+do/i, /platnost\s+do/i, /\bdo\s*:/i],
      new RegExp(`(${datePart})`),
      normDate160
    );
    if (toSingle) periodTo = toSingle;
  }

  // 4. Standalone "od DD.MM.RRRR do DD.MM.RRRR" anywhere on page 1
  if (!periodFrom || !periodTo) {
    const odDoRe = page1.match(new RegExp(`\\bod\\s+(${datePart})\\s+(?:do|až)\\s+(${datePart})`, 'i'));
    if (odDoRe) {
      periodFrom = periodFrom || { value: normDate160(odDoRe[1]), score: 86, reason: 'Začátek období (od–do) na první straně.' };
      periodTo = periodTo || { value: normDate160(odDoRe[2]), score: 86, reason: 'Konec období (od–do) na první straně.' };
    }
  }

  return {
    periodFrom: pickBestCandidate190(periodFrom, fb.periodFrom),
    periodTo: pickBestCandidate190(periodTo, fb.periodTo)
  };
}

function genericLabelExtract190(page1, fullText, items, fileName) {
  const fb = fileFallback170(fileName);
  const dateRe = /(\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4})/;
  // Matches amounts with decimals (12 345,67 / 12345.67), dash-crowns (4 500,-), or whole numbers with Kč/CZK or label context
  const flexibleAmountRe = /(-?\d{1,3}(?:[ .\u00a0\u202f]\d{3})*(?:[,.]\d{1,2}|[,.]\s*[-–—])|-?\d+(?:[,.]\d{1,2}|[,.]\s*[-–—])|-?\d{1,3}(?:[ .\u00a0\u202f]\d{3})+(?:\s*(?:Kč|CZK))?|-?\d+\s*(?:Kč|CZK))/i;
  const labeledWholeOrDecAmountRe = /(-?\d{1,3}(?:[ .\u00a0\u202f]\d{3})*(?:[,.]\d{1,2}|[,.]\s*[-–—])?|-?\d+(?:[,.]\d{1,2}|[,.]\s*[-–—])?)(?:\s*(?:Kč|CZK))?/i;
  const codeRe = /([A-Z0-9][A-Z0-9\/-]{4,})/i;

  // 1. Supplier
  const supplier = extractSupplier190(page1, items);

  // 2. Invoice number
  const invoiceNumber = pickBestCandidate190(
    positionalLookup190(items, /^(?:Č[IÍ]SLO FAKTURY|EVIDENČN[IÍ] Č[IÍ]SLO (?:DAŇOV[EÉ]HO )?DOKLADU|DAŇOV[ÝY] DOKLAD Č\.?|VARIABILN[IÍ] SYMBOL)$/i, codeRe, invoiceNo1811),
    lineNearLookup190(page1, [/(?:číslo\s+faktury|faktura\s*č\.?|daňový\s+doklad\s*č\.?|evidenční\s+číslo(?:\s+daňového\s+dokladu)?|číslo\s+dokladu|variabilní\s+symbol|invoice\s*(?:no\.?|number))/i], codeRe, invoiceNo1811),
    fb.invoiceNumber
  );

  // 3. Billing period (Od - Do)
  const { periodFrom, periodTo } = extractPeriod190(page1, items, fb);

  // 4. Issue & Due dates
  const issueDate = pickBestCandidate190(
    positionalLookup190(items, /^Datum\s+vystavení$/i, dateRe, normDate160),
    lineNearLookup190(page1, [/datum\s+vystavení/i, /vystaveno\s+dne/i, /vystaveno/i, /datum\s+vyhotovení/i], dateRe, normDate160),
    fb.issueDate
  );
  const dueDate = pickBestCandidate190(
    positionalLookup190(items, /^Datum\s+splatnosti$/i, dateRe, normDate160),
    lineNearLookup190(page1, [/datum\s+splatnosti/i, /splatnost/i, /uhradit\s+do/i, /zaplaťte\s+do/i], dateRe, normDate160)
  );

  // 5. Consumption (filtering out parenthetical period durations like "(12 měsíců)", "(365 dní)")
  const page1NoDurations = stripParentheticalDurations190(page1);
  let consumption = null, consumptionUnit = '';
  const labeledQtyMatch = page1NoDurations.match(
    /(?:spotřeba|dodané\s+množství|fakturované\s+množství|odebrané\s+množství|množství\s+celkem|fakt\.\s*(?:vodné|stočné))[^\n\d]{0,35}(\d{1,3}(?:[ .\u00a0\u202f]\d{3})*(?:[,.]\d+)?)\s*(m³|m3|kWh|MWh|GJ|MJ|l|litrů|ks)\b/i
  );
  const generalQtyMatch = page1NoDurations.match(
    /(\d{1,3}(?:[ .\u00a0\u202f]\d{3})*(?:[,.]\d+)?)\s*(m³|m3|kWh|MWh|GJ|MJ)\b/i
  );
  const qtyMatch = labeledQtyMatch || generalQtyMatch;
  if (qtyMatch) {
    consumption = {
      value: num160(qtyMatch[1]),
      score: labeledQtyMatch ? 91 : 84,
      reason: labeledQtyMatch ? 'Spotřeba / množství u popisku na první straně.' : 'Množství s fyzikální jednotkou nalezeno na první straně.'
    };
    consumptionUnit = qtyMatch[2].replace(/^m3$/i, 'm³');
  }

  // 6. Financials (supports both decimal haléře AND whole crowns like "4 500 Kč" or "4 500,-")
  const totalCost = pickBestCandidate190(
    positionalLookup190(items, /^(?:ČÁSTKA K ÚHRADĚ|CELKEM S DPH|CELKOVÁ CENA|CENA CELKEM|CELKEM K ÚHRADĚ)$/i, labeledWholeOrDecAmountRe, v => parseAmountToken190(v, true)),
    lineNearLookup190(
      page1,
      [/celkem\s+s\s+DPH/i, /celková\s+cena(?!\s*\(bez\s*DPH\))/i, /cena\s+celkem/i, /částka\s+k\s+úhradě/i, /celkem\s+k\s+úhradě/i, /fakturovaná\s+částka/i, /souhrn\s+částek\s+celkem/i, /k\s+úhradě\s+celkem/i],
      labeledWholeOrDecAmountRe,
      v => parseAmountToken190(v, true)
    ),
    lineNearLookup190(page1, [/celkem/i, /k\s+úhradě/i], flexibleAmountRe, v => parseAmountToken190(v, false))
  );

  const supplierAdvances = lineNearLookup190(
    page1,
    [/přijaté\s+platby/i, /zaplacené\s+zálohy/i, /uhrazené\s+zálohy/i, /zahrnuté\s+zálohy/i, /zálohy\s+celkem/i, /odečet\s+záloh/i],
    labeledWholeOrDecAmountRe,
    v => {
      const n = parseAmountToken190(v, true);
      return n !== '' ? String(Math.abs(Number(n))) : '';
    }
  );

  const over = lineNearLookup190(
    page1,
    [/přeplatek/i],
    labeledWholeOrDecAmountRe,
    v => {
      const n = parseAmountToken190(v, true);
      return n !== '' ? String(-Math.abs(Number(n))) : '';
    }
  );
  const under = lineNearLookup190(
    page1,
    [/nedoplatek/i, /doplatek/i],
    labeledWholeOrDecAmountRe,
    v => parseAmountToken190(v, true)
  );
  const supplierBalance = pickBestCandidate190(over, under);

  return {
    supplier,
    invoiceNumber,
    periodFrom,
    periodTo,
    issueDate,
    dueDate,
    consumption,
    consumptionUnit,
    totalCost,
    supplierAdvances,
    supplierBalance
  };
}

async function applyLearnedRules190(cleanText, data, confidence) {
  const learned = await setting('learnedInvoiceRules190');
  if (!learned || typeof learned !== 'object') return;
  const supplierKey = (data.supplier || '').trim().toLocaleLowerCase('cs-CZ');
  const ruleSet = supplierKey ? learned[supplierKey] : null;
  if (!ruleSet) return;
  for (const [field, hint] of Object.entries(ruleSet)) {
    if (!hint?.labelPrefix) continue;
    const escaped = hint.labelPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const lines = cleanText.split(/\n+/);
    const idx = lines.findIndex(l => new RegExp(escaped, 'i').test(l));
    if (idx < 0) continue;
    const windowText = [lines[idx], lines[idx + 1] || ''].join(' ');
    if (['periodFrom', 'periodTo', 'issueDate', 'dueDate'].includes(field)) {
      const m = windowText.match(/\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4}/g);
      const picked = m ? normDate160(m[hint.dateIndex || 0]) : '';
      if (picked && !data[field]) {
        data[field] = picked;
        confidence[field] = { value: picked, score: 92, reason: `Načteno podle dříve uložené volby pro dodavatele (${hint.labelPrefix}).` };
      }
    } else if (['totalCost', 'supplierAdvances', 'supplierBalance', 'allocationAmount', 'consumption'].includes(field)) {
      const m = windowText.match(/-?\d{1,3}(?:[\s\u00a0\u202f]\d{3})*(?:[,.]\d{1,2}|[,.]\s*[-–—])?|-?\d+(?:[,.]\d{1,2}|[,.]\s*[-–—])?/);
      const picked = m ? parseAmountToken190(m[0], true) : '';
      if (picked && !data[field]) {
        data[field] = picked;
        confidence[field] = { value: picked, score: 92, reason: `Načteno podle dříve uložené volby pro dodavatele (${hint.labelPrefix}).` };
      }
    }
  }
}

function collectAllCandidates190(cleanText, existingInvoices = []) {
  const lines = String(cleanText || '').split(/\n+/).map(s => s.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
  const dates = [], amounts = [], codes = [], quantities = [], suppliers = [], ranges = [];
  const seenDate = new Set(), seenAmt = new Set(), seenCode = new Set(), seenQty = new Set(), seenSup = new Set(), seenRange = new Set();

  // Existing suppliers from DB as helpful suggestions
  for (const inv of existingInvoices) {
    const s = String(inv.supplier || '').trim();
    if (s && !seenSup.has(s.toLowerCase())) {
      seenSup.add(s.toLowerCase());
      suppliers.push({ value: s, label: s, context: 'Dříve použitý dodavatel v aplikaci', preferred: false });
    }
  }

  for (const line of lines) {
    // 1. Date ranges (Od - Do, including od ... do ...)
    for (const m of line.matchAll(/(\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4})\s*(?:[-–—−]|až|do)\s*(\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4})/ig)) {
      const d1 = normDate160(m[1]), d2 = normDate160(m[2]);
      if (d1 && d2 && !seenRange.has(`${d1}|${d2}`)) {
        seenRange.add(`${d1}|${d2}`);
        ranges.push({ from: d1, to: d2, label: `${fmt(d1)} – ${fmt(d2)}`, context: line.slice(0, 95) });
      }
    }

    // 2. Single dates
    for (const m of line.matchAll(/\b(\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4})\b/g)) {
      const iso = normDate160(m[1]);
      if (!iso) continue;
      const key = `${iso}|${line.slice(0, 35)}`;
      if (seenDate.has(key)) continue;
      seenDate.add(key);
      const preferred = /vystaven|splatnost|obdob|od|do/i.test(line);
      dates.push({ value: iso, label: fmt(iso), context: line.slice(0, 95), preferred });
    }

    // 3. Monetary amounts (both with haléře AND whole crowns like "4 500 Kč", "4 500,-", or on financial lines)
    const isFinLine = /celkem|úhrad|cena|záloh|platb|přeplat|nedoplat|doplat|dph|částk|kč|czk/i.test(line);
    const lineNoDates = line.replace(/\b\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4}\b/g, ' ');
    for (const m of lineNoDates.matchAll(/(-?\b\d{1,3}(?:[\s\u00a0\u202f]\d{3})*(?:[,.]\d{1,2}|[,.]\s*[-–—])|-?\b\d+(?:[,.]\d{1,2}|[,.]\s*[-–—])|-?\b\d{1,3}(?:[\s\u00a0\u202f]\d{3})*(?:\s*(?:Kč|CZK))?)\b/ig)) {
      const val = parseAmountToken190(m[1], isFinLine);
      if (val === '' || Number(val) === 0) continue;
      const key = `${val}|${line.slice(0, 35)}`;
      if (seenAmt.has(key)) continue;
      seenAmt.add(key);
      const formatted = Number(val).toLocaleString('cs-CZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Kč';
      amounts.push({ value: val, label: formatted, context: line.slice(0, 95), preferred: isFinLine });
    }

    // 4. Document / Invoice numbers & codes
    for (const m of line.matchAll(/\b([A-Z0-9][A-Z0-9\/-]{4,})\b/ig)) {
      const code = invoiceNo1811(m[1]);
      if (!code || seenCode.has(code)) continue;
      seenCode.add(code);
      const preferred = /fakt|doklad|evidenč|vyúčtov|variabil|vs|číslo/i.test(line);
      codes.push({ value: code, label: code, context: line.slice(0, 95), preferred });
    }

    // 5. Quantities with units (parenthetical durations like "(12 měsíců)" are filtered out)
    const lineNoDurations = stripParentheticalDurations190(line);
    for (const m of lineNoDurations.matchAll(/(\d{1,3}(?:[\s\u00a0\u202f]\d{3})*(?:[,.]\d+)?)\s*(m³|m3|kWh|MWh|GJ|MJ|l|litrů|ks)\b/ig)) {
      const val = num160(m[1]);
      const unit = m[2].replace(/^m3$/i, 'm³');
      if (!val) continue;
      const key = `${val}|${unit}`;
      if (seenQty.has(key)) continue;
      seenQty.add(key);
      const preferred = /^(?:m³|kWh|MWh|GJ|MJ)$/i.test(unit);
      quantities.push({ value: val, unit, label: `${formatLocaleNumber154(val)} ${unit}`, context: line.slice(0, 95), preferred });
    }

    // 6. Supplier candidates (broader legal forms & municipalities; skips Odběratel lines)
    if (!/^(?:Odběratel|Příjemce|Konečný\s+příjemce)\b/i.test(line) &&
        /(?:s\.r\.o\.|a\.s\.|spol\.\s*s\s*r\.o\.|v\.o\.s\.|k\.s\.|p\.o\.|s\.p\.|z\.s\.|z\.ú\.|o\.p\.s\.|družstvo|společenství\s+vlastníků|město|obec|městská\s+část)/i.test(line) &&
        line.length <= 95) {
      const cleanSup = cleanSupplierCandidate190(line);
      if (cleanSup && !seenSup.has(cleanSup.toLowerCase())) {
        seenSup.add(cleanSup.toLowerCase());
        suppliers.push({ value: cleanSup, label: cleanSup, context: 'Nalezeno v textu dokladu', preferred: true });
      }
    }
  }

  const sortPref = arr => arr.sort((a, b) => Number(b.preferred) - Number(a.preferred));
  return {
    dates: sortPref(dates),
    ranges,
    amounts: sortPref(amounts),
    codes: sortPref(codes),
    quantities: sortPref(quantities),
    suppliers: sortPref(suppliers),
    lines
  };
}

async function runInvoiceExtraction190(rawText, fileName, expectedServiceType) {
  const cleanText = cleanRawText190(rawText);
  const items = parseLayoutItems190(rawText);
  const page1 = firstPageText190(cleanText);
  const confidence = {};
  const data = {
    supplier: '',
    invoiceNumber: '',
    periodFrom: '',
    periodTo: '',
    issueDate: '',
    dueDate: '',
    consumption: '',
    consumptionUnit: '',
    totalCost: '',
    supplierAdvances: '',
    supplierBalance: '',
    allocationAmount: '',
    fileName
  };

  const setField = (k, cand) => {
    if (!cand || cand.value === '' || cand.value == null) return;
    data[k] = String(cand.value);
    confidence[k] = { value: String(cand.value), score: cand.score || 85, reason: cand.reason || 'Rozpoznáno z dokladu.' };
  };

  // Step 1: Generic extraction as baseline
  const base = genericLabelExtract190(page1, cleanText, items, fileName);
  for (const k of ['supplier', 'invoiceNumber', 'periodFrom', 'periodTo', 'issueDate', 'dueDate', 'consumption', 'totalCost', 'supplierAdvances', 'supplierBalance']) {
    setField(k, base[k]);
  }
  if (base.consumptionUnit) data.consumptionUnit = base.consumptionUnit;

  // Step 2: Supplier profile override (higher accuracy for known utilities)
  const profile = SUPPLIER_PROFILES190.find(p => p.match.test(page1 + ' ' + fileName)) || null;
  if (profile) {
    setField('supplier', { value: profile.supplierName, score: 99, reason: 'Dodavatel identifikován podle profilu.' });
    const spec = profile.extract(page1, cleanText, items);
    for (const [k, val] of Object.entries(spec)) {
      if (k === 'consumptionUnit') { data.consumptionUnit = val; continue; }
      setField(k, val);
    }
    if (profile.id === 'innogy' && Number(data.supplierBalance) < 0) {
      data.dueDate = '';
      delete confidence.dueDate;
    }
  }

  // Step 3: User-learned rules from previous manual selections
  await applyLearnedRules190(cleanText, data, confidence);

  // Step 4: Allocation amount defaults to totalCost
  if (data.totalCost) {
    setField('allocationAmount', {
      value: data.totalCost,
      score: confidence.totalCost?.score || 85,
      reason: 'Částka k rozúčtování převzata z celkových nákladů.'
    });
  }

  // Step 5: Cross-field arithmetic validation (totalCost - advances == balance)
  const t = Number(data.totalCost), a = Number(data.supplierAdvances), z = Number(data.supplierBalance);
  if (data.totalCost !== '' && data.supplierAdvances !== '' && data.supplierBalance !== '' && Number.isFinite(t) && Number.isFinite(a) && Number.isFinite(z)) {
    if (Math.abs((t - a) - z) > 1.0) {
      ['totalCost', 'supplierAdvances', 'supplierBalance'].forEach(k => {
        if (confidence[k]) {
          confidence[k].score = Math.min(confidence[k].score, 62);
          confidence[k].reason = `Kontrolní součet nesouhlasí (${t.toFixed(2)} − ${a.toFixed(2)} ≠ ${z.toFixed(2)}).`;
        }
      });
    }
  }

  // Step 6: Service mismatch & duplicate invoice check
  const existingInvoices = await all('serviceInvoices');
  let detectedService = profile?.expectedService || null;
  if (!detectedService) {
    if (/vodné|stočné|vodovod/i.test(page1)) detectedService = 'water';
    else if (/plyn|dodávka\s+plynu/i.test(page1)) detectedService = 'heating';
    else if (/elektřin|silová\s+elektřina|distribuce\s+elektřiny/i.test(page1)) detectedService = 'electricity';
  }
  const serviceMismatch = detectedService && expectedServiceType && detectedService !== expectedServiceType ? detectedService : null;
  const duplicateInvoice = data.invoiceNumber
    ? existingInvoices.find(inv => String(inv.invoiceNumber || '').trim() === String(data.invoiceNumber).trim())
    : null;

  data._confidence = confidence;
  data._candidates = collectAllCandidates190(cleanText, existingInvoices);
  data._serviceMismatch = serviceMismatch;
  data._duplicateInvoice = duplicateInvoice;
  return { data, cleanText };
}

/* ============================================================================
   UNIVERSAL VALUE PICKER FOR ALL INVOICE FIELDS
   ============================================================================ */
let invoiceText1812 = '', invoiceData1812 = null, invoiceForm1812 = null, activePickerField190 = null;

const FIELD_PICKER_META190 = {
  supplier: { title: 'Vybrat dodavatele', type: 'suppliers', placeholder: 'Hledat název dodavatele…' },
  invoiceNumber: { title: 'Vybrat číslo faktury', type: 'codes', placeholder: 'Hledat číslo dokladu / VS…' },
  periodFrom: { title: 'Vybrat začátek období (Od)', type: 'dates', placeholder: 'Hledat datum…' },
  periodTo: { title: 'Vybrat konec období (Do)', type: 'dates', placeholder: 'Hledat datum…' },
  issueDate: { title: 'Vybrat datum vystavení', type: 'dates', placeholder: 'Hledat datum…' },
  dueDate: { title: 'Vybrat datum splatnosti', type: 'dates', placeholder: 'Hledat datum…' },
  consumption: { title: 'Vybrat spotřebu', type: 'quantities', placeholder: 'Hledat množství (kWh, m³…)…' },
  totalCost: { title: 'Vybrat celkové náklady', type: 'amounts', placeholder: 'Hledat částku…' },
  supplierAdvances: { title: 'Vybrat zálohy dodavateli', type: 'amounts', placeholder: 'Hledat zálohy…' },
  supplierBalance: { title: 'Vybrat doplatek / přeplatek', type: 'amounts', placeholder: 'Hledat doplatek nebo přeplatek…' },
  allocationAmount: { title: 'Vybrat částku k rozúčtování', type: 'amounts', placeholder: 'Hledat částku k rozúčtování…' }
};

function ensureUniversalPicker190() {
  let d = document.getElementById('universalFieldPicker190');
  if (d) return d;
  d = document.createElement('dialog');
  d.id = 'universalFieldPicker190';
  d.className = 'invoice-picker1812';
  d.innerHTML = `
    <div class="top">
      <h2 id="pickerTitle190">Vybrat hodnotu z dokladu</h2>
      <span></span>
      <button type="button" data-picker-close190>×</button>
    </div>
    <p id="pickerSubtitle190">Klepnutím vyberte hodnotu z rozpoznaného textu. Pole se označí jako ručně vybrané.</p>
    <div id="pickerQuickActions190" class="picker-quick190"></div>
    <input type="search" id="pickerSearch190" class="picker-search190" placeholder="Hledat v hodnotách nebo textu…">
    <div class="picker-tabs190">
      <button type="button" data-picker-tab190="candidates" class="active">Rozpoznané hodnoty</button>
      <button type="button" data-picker-tab190="lines">Všechny řádky dokladu</button>
    </div>
    <div id="pickerCandidates190" class="candidate-list1812"></div>
    <div id="pickerLines190" class="raw-lines190 hidden"></div>
    <div class="top actions">
      <span></span>
      <button type="button" data-picker-close190>Zavřít</button>
    </div>
  `;
  document.body.appendChild(d);

  d.addEventListener('click', e => {
    if (e.target.closest('[data-picker-close190]')) {
      d.close();
      return;
    }
    const tab = e.target.closest('[data-picker-tab190]');
    if (tab) {
      const mode = tab.dataset.pickerTab190;
      d.querySelectorAll('[data-picker-tab190]').forEach(b => b.classList.toggle('active', b === tab));
      d.querySelector('#pickerCandidates190').classList.toggle('hidden', mode !== 'candidates');
      d.querySelector('#pickerLines190').classList.toggle('hidden', mode !== 'lines');
    }
  });

  d.querySelector('#pickerSearch190').addEventListener('input', () => renderUniversalPickerList190());
  return d;
}

async function saveLearnedChoice190(supplierName, fieldName, contextLine) {
  const key = String(supplierName || '').trim().toLocaleLowerCase('cs-CZ');
  if (!key || !contextLine) return;
  const labelPrefix = contextLine.replace(/[\d.,\/-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 32);
  if (labelPrefix.length < 4) return;
  const learned = (await setting('learnedInvoiceRules190')) || {};
  learned[key] = learned[key] || {};
  learned[key][fieldName] = { labelPrefix, updatedAt: new Date().toISOString() };
  await setting('learnedInvoiceRules190', learned);
}

function applyManualFieldChoice190(fieldName, value, extraUnit = '', contextLine = '') {
  if (!invoiceForm1812) return;
  setInvoiceField162(invoiceForm1812, fieldName, value);
  if (fieldName === 'consumption' && extraUnit && invoiceForm1812.elements.consumptionUnit) {
    setInvoiceField162(invoiceForm1812, 'consumptionUnit', extraUnit);
  }
  if (fieldName === 'totalCost' && invoiceForm1812.elements.allocationAmount && !invoiceForm1812.elements.allocationAmount.value) {
    setInvoiceField162(invoiceForm1812, 'allocationAmount', value);
  }
  syncEnhanced154(invoiceForm1812);

  invoiceData1812 = invoiceData1812 || { _confidence: {} };
  invoiceData1812._confidence = invoiceData1812._confidence || {};
  invoiceData1812[fieldName] = String(value);
  invoiceData1812._confidence[fieldName] = {
    value: String(value),
    score: 95,
    manual: true,
    reason: 'Hodnotu ručně vybral uživatel z rozpoznaného textu.'
  };
  showConfidence170(invoiceForm1812, invoiceData1812);

  const sup = invoiceForm1812.elements.supplier?.value || invoiceData1812.supplier;
  if (sup && contextLine) saveLearnedChoice190(sup, fieldName, contextLine);
}

function renderUniversalPickerList190() {
  const d = ensureUniversalPicker190();
  const field = activePickerField190;
  const meta = FIELD_PICKER_META190[field] || { title: 'Vybrat hodnotu', type: 'codes', placeholder: 'Hledat…' };
  const query = (d.querySelector('#pickerSearch190').value || '').trim().toLocaleLowerCase('cs-CZ');
  const candsObj = invoiceData1812?._candidates || collectAllCandidates190(cleanRawText190(invoiceText1812), []);
  const listEl = d.querySelector('#pickerCandidates190');
  const linesEl = d.querySelector('#pickerLines190');
  const quickEl = d.querySelector('#pickerQuickActions190');

  // Quick helper buttons per field type
  let quickHtml = '';
  if (['periodFrom', 'periodTo'].includes(field) && candsObj.ranges?.length) {
    quickHtml += candsObj.ranges.slice(0, 3).map(r =>
      `<button type="button" data-pick-range190="${E(r.from)}|${E(r.to)}">📅 Celé období: ${E(r.label)}</button>`
    ).join('');
  }
  if (field === 'supplierAdvances') {
    quickHtml += `<button type="button" data-pick-val190="0">Nastavit 0,00 Kč (bez záloh)</button>`;
  }
  if (field === 'supplierBalance' && invoiceForm1812) {
    const tc = parseLocaleNumber154(invoiceForm1812.elements.totalCost?.value);
    const adv = parseLocaleNumber154(invoiceForm1812.elements.supplierAdvances?.value);
    if (tc || adv) {
      const diff = (tc - adv).toFixed(2);
      quickHtml += `<button type="button" data-pick-val190="${diff}">🧮 Vypočítat rozdíl (${formatLocaleNumber154(diff, 2)} Kč)</button>`;
    }
    const curBal = parseLocaleNumber154(invoiceForm1812.elements.supplierBalance?.value);
    if (curBal) {
      quickHtml += `<button type="button" data-pick-val190="${(-curBal).toFixed(2)}">± Obrátit znaménko (${formatLocaleNumber154((-curBal).toFixed(2), 2)} Kč)</button>`;
    }
  }
  if (field === 'allocationAmount' && invoiceForm1812?.elements.totalCost?.value) {
    const tc = parseLocaleNumber154(invoiceForm1812.elements.totalCost.value);
    quickHtml += `<button type="button" data-pick-val190="${tc}">Převzít z Celkových nákladů (${formatLocaleNumber154(tc, 2)} Kč)</button>`;
  }
  quickEl.innerHTML = quickHtml;

  // Candidate list
  const rawList = candsObj[meta.type] || [];
  const filtered = query
    ? rawList.filter(x => `${x.label} ${x.value} ${x.context}`.toLocaleLowerCase('cs-CZ').includes(query))
    : rawList;

  listEl.innerHTML = filtered.map(x => `
    <button type="button" class="candidate1812 ${x.preferred ? 'preferred1812' : ''}"
      data-pick-val190="${E(x.value)}"
      data-pick-unit190="${E(x.unit || '')}"
      data-pick-ctx190="${E(x.context || '')}">
      <b>${E(x.label)}</b>
      <small>${E(x.context || '')}</small>
    </button>
  `).join('') || '<div class="item">Žádný automatický kandidát neodpovídá filtru. Přepněte na záložku „Všechny řádky dokladu“ nebo hodnotu zapište ručně.</div>';

  // Raw lines list
  const allLines = candsObj.lines || [];
  const filteredLines = query ? allLines.filter(l => l.toLocaleLowerCase('cs-CZ').includes(query)) : allLines;
  linesEl.innerHTML = filteredLines.slice(0, 120).map(l =>
    `<button type="button" class="raw-line-btn190" data-pick-line190="${E(l)}">${E(l)}</button>`
  ).join('') || '<div class="item">Zatím nebyl načten žádný text z dokumentu.</div>';
}

function openUniversalPicker190(fieldName) {
  activePickerField190 = fieldName;
  const d = ensureUniversalPicker190();
  const meta = FIELD_PICKER_META190[fieldName] || { title: 'Vybrat hodnotu', placeholder: 'Hledat…' };
  d.querySelector('#pickerTitle190').textContent = meta.title;
  const search = d.querySelector('#pickerSearch190');
  search.value = '';
  search.placeholder = meta.placeholder;
  // Reset to candidates tab
  d.querySelectorAll('[data-picker-tab190]').forEach(b => b.classList.toggle('active', b.dataset.pickerTab190 === 'candidates'));
  d.querySelector('#pickerCandidates190').classList.remove('hidden');
  d.querySelector('#pickerLines190').classList.add('hidden');
  renderUniversalPickerList190();
  d.showModal();
}

document.addEventListener('click', e => {
  const trigger = e.target.closest('[data-pick-field190]');
  if (trigger) {
    e.preventDefault();
    e.stopImmediatePropagation();
    openUniversalPicker190(trigger.dataset.pickField190);
    return;
  }
  const rangeBtn = e.target.closest('[data-pick-range190]');
  if (rangeBtn && invoiceForm1812) {
    const [from, to] = rangeBtn.dataset.pickRange190.split('|');
    applyManualFieldChoice190('periodFrom', from);
    applyManualFieldChoice190('periodTo', to);
    ensureUniversalPicker190().close();
    toast('Období Od–Do bylo nastaveno');
    return;
  }
  const valBtn = e.target.closest('[data-pick-val190]');
  if (valBtn && activePickerField190 && invoiceForm1812) {
    applyManualFieldChoice190(
      activePickerField190,
      valBtn.dataset.pickVal190,
      valBtn.dataset.pickUnit190 || '',
      valBtn.dataset.pickCtx190 || ''
    );
    ensureUniversalPicker190().close();
    toast('Hodnota byla převzata z dokladu');
    return;
  }
  const lineBtn = e.target.closest('[data-pick-line190]');
  if (lineBtn && activePickerField190 && invoiceForm1812) {
    const line = lineBtn.dataset.pickLine190;
    const f = activePickerField190;
    let extracted = '', unit = '';
    if (['periodFrom', 'periodTo', 'issueDate', 'dueDate'].includes(f)) {
      const m = line.match(/\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4}/);
      extracted = m ? normDate160(m[0]) : '';
    } else if (['totalCost', 'supplierAdvances', 'supplierBalance', 'allocationAmount'].includes(f)) {
      const lineNoDates = line.replace(/\b\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4}\b/g, ' ');
      const m = lineNoDates.match(/-?\d{1,3}(?:[\s\u00a0\u202f]\d{3})*(?:[,.]\d{1,2}|[,.]\s*[-–—])?|-?\d+(?:[,.]\d{1,2}|[,.]\s*[-–—])?/);
      extracted = m ? parseAmountToken190(m[0], true) : '';
    } else if (f === 'consumption') {
      const cleanLine = stripParentheticalDurations190(line);
      const m = cleanLine.match(/(\d{1,3}(?:[\s\u00a0\u202f]\d{3})*(?:[,.]\d+)?)\s*(m³|m3|kWh|MWh|GJ|MJ|l|litrů|ks)?/i);
      extracted = m ? num160(m[1]) : '';
      unit = m?.[2] ? m[2].replace(/^m3$/i, 'm³') : '';
    } else if (f === 'invoiceNumber') {
      const tokens = line.match(/[A-Z0-9][A-Z0-9\/-]{4,}/ig) || [];
      extracted = tokens.map(invoiceNo1811).find(Boolean) || line.trim();
    } else {
      extracted = line.replace(/^(?:Dodavatel|Obchodník)\s*[:\-]?\s*/i, '').trim();
    }
    if (!extracted) {
      toast('Na tomto řádku nebyla nalezena vhodná hodnota pro toto pole.');
      return;
    }
    applyManualFieldChoice190(f, extracted, unit, line);
    ensureUniversalPicker190().close();
    toast('Hodnota z řádku byla použita');
  }
}, true);

/* ============================================================================
   LIVE PDF / PHOTO PREVIEW & DATABASE ATTACHMENT STATE (invoiceFiles)
   ============================================================================ */
let invoiceAttachmentState190 = {
  blob: null,
  fileName: '',
  mimeType: '',
  size: 0,
  objectUrl: '',
  pdfDoc: null,
  pageNum: 1,
  numPages: 0,
  zoomed: false,
  dirty: false
};

function resetAttachmentState190() {
  if (invoiceAttachmentState190.objectUrl) {
    URL.revokeObjectURL(invoiceAttachmentState190.objectUrl);
  }
  invoiceAttachmentState190 = {
    blob: null,
    fileName: '',
    mimeType: '',
    size: 0,
    objectUrl: '',
    pdfDoc: null,
    pageNum: 1,
    numPages: 0,
    zoomed: false,
    dirty: false
  };
}

async function renderAttachmentPreview190() {
  const dialog = $('#featureDialog150');
  const pane = $('#invoicePreviewPane190');
  const stage = $('#previewStage190');
  const titleEl = $('#previewTitle190');
  const pageInfo = $('#previewPageInfo190');
  const prevBtn = $('#previewPrev190');
  const nextBtn = $('#previewNext190');
  if (!dialog || !pane || !stage) return;

  const st = invoiceAttachmentState190;
  if (!st.blob) {
    pane.classList.add('hidden');
    dialog.classList.remove('has-preview190');
    stage.innerHTML = '';
    return;
  }

  pane.classList.remove('hidden');
  dialog.classList.add('has-preview190');
  titleEl.textContent = st.fileName || 'Příloha dokladu';
  stage.classList.toggle('zoomed190', !!st.zoomed);

  if (st.mimeType === 'application/pdf') {
    try {
      const P = await ensurePdfLib190();
      if (!st.pdfDoc) {
        const buf = await st.blob.arrayBuffer();
        st.pdfDoc = await P.getDocument({ data: buf }).promise;
        st.numPages = st.pdfDoc.numPages;
        st.pageNum = 1;
      }
      const page = await st.pdfDoc.getPage(st.pageNum);
      const viewport = page.getViewport({ scale: 1.45 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
      stage.innerHTML = '';
      stage.appendChild(canvas);

      pageInfo.textContent = `Strana ${st.pageNum} / ${st.numPages}`;
      pageInfo.classList.remove('hidden');
      prevBtn.classList.toggle('hidden', st.numPages <= 1);
      nextBtn.classList.toggle('hidden', st.numPages <= 1);
      prevBtn.disabled = st.pageNum <= 1;
      nextBtn.disabled = st.pageNum >= st.numPages;
    } catch (err) {
      stage.innerHTML = `<div class="item">Náhled PDF se nepodařilo vykreslit (${E(err.message || err)}). Soubor je přesto připraven k uložení.</div>`;
    }
  } else {
    if (!st.objectUrl) st.objectUrl = URL.createObjectURL(st.blob);
    stage.innerHTML = `<img src="${st.objectUrl}" alt="${E(st.fileName)}">`;
    pageInfo.classList.add('hidden');
    prevBtn.classList.add('hidden');
    nextBtn.classList.add('hidden');
  }
}

async function extractTextFromBlob190(blob, mimeType, statusEl) {
  if (mimeType !== 'application/pdf') {
    return ocr160(blob, statusEl);
  }
  if (statusEl) statusEl.textContent = 'Načítám textovou vrstvu PDF…';
  const P = await ensurePdfLib190();
  const pdf = await P.getDocument({ data: await blob.arrayBuffer() }).promise;
  let text = '', markers = '';
  for (let i = 1; i <= Math.min(pdf.numPages, 8); i++) {
    const page = await pdf.getPage(i);
    const c = await page.getTextContent();
    const rows = new Map();
    for (const it of c.items) {
      const x = it.transform?.[4] || 0, y = it.transform?.[5] || 0, s = String(it.str || '').trim();
      if (s) markers += `\n@@P${i},${x.toFixed(1)},${y.toFixed(1)}@@${s}`;
      const yy = Math.round(y), key = [...rows.keys()].find(k => Math.abs(k - yy) <= 2) ?? yy;
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key).push({ x, s: it.str });
    }
    text += `\n--- PAGE ${i} ---\n` + [...rows.entries()].sort((a, b) => b[0] - a[0]).map(([, v]) => v.sort((a, b) => a.x - b.x).map(z => z.s).join(' ')).join('\n');
  }
  if (text.replace(/\s/g, '').length > 80) return markers + '\n' + text;

  // Scanned PDF fallback -> OCR up to first 3 pages
  let ocrText = '';
  for (let i = 1; i <= Math.min(pdf.numPages, 3); i++) {
    if (statusEl) statusEl.textContent = `Skenované PDF – OCR stránky ${i}…`;
    const page = await pdf.getPage(i);
    const v = page.getViewport({ scale: 1.5 });
    const c = document.createElement('canvas');
    c.width = v.width;
    c.height = v.height;
    await page.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
    ocrText += '\n' + await ocr160(c, statusEl);
  }
  return ocrText;
}

function state170(x) {
  if (x?.manual) return { cls: 'manual1812', label: 'Ručně vybráno' };
  if (!x) return { cls: 'missing', label: 'Nenalezeno' };
  if (x.score >= 85) return { cls: 'high', label: 'Ověřeno' };
  if (x.score >= 60) return { cls: 'medium', label: 'Zkontrolovat' };
  return { cls: 'low', label: 'Nejisté' };
}

function showConfidence170(form, data) {
  form.querySelectorAll('.confidence170').forEach(x => x.remove());
  const keys = ['supplier', 'invoiceNumber', 'periodFrom', 'periodTo', 'issueDate', 'dueDate', 'consumption', 'totalCost', 'supplierAdvances', 'supplierBalance', 'allocationAmount'];
  const tot = { high: 0, medium: 0, low: 0, missing: 0 };

  for (const k of keys) {
    const el = form.elements[k];
    const info = data._confidence?.[k];
    const st = state170(info);
    if (info?.manual) tot.high++;
    else tot[st.cls]++;

    const field = el?.closest('.field');
    const bar = field?.querySelector('.field-label-bar190');
    if (!bar) continue;
    const tag = document.createElement('button');
    tag.type = 'button';
    tag.className = `confidence170 ${st.cls}`;
    tag.textContent = st.label;
    tag.title = info?.reason || 'Údaj nebyl automaticky nalezen.';
    tag.onclick = () => toast(tag.title);
    const pickBtn = bar.querySelector('.pick-field190');
    if (pickBtn) bar.insertBefore(tag, pickBtn);
    else bar.append(' ', tag);
  }

  const box = document.getElementById('invoiceImportStatus160');
  if (box) {
    let html = `<strong>${tot.low || tot.missing ? 'Vytěžení neúplné' : tot.medium ? 'Vytěžení vyžaduje kontrolu' : 'Vytěžení úspěšné'}</strong><br>${tot.high} ověřeno, ${tot.medium} zkontrolovat, ${tot.low} nejisté, ${tot.missing} nenalezeno.`;
    if (data._serviceMismatch) {
      const targetName = ruleServiceName155(data._serviceMismatch);
      html += `<div class="invoice-alert190 warn"><span>Doklad odpovídá službě <b>${E(targetName)}</b>.</span><button type="button" data-switch-service190="${E(data._serviceMismatch)}">Přepnout na ${E(targetName)}</button></div>`;
    }
    if (data._duplicateInvoice) {
      html += `<div class="invoice-alert190 dup"><span>Upozornění: Faktura č. <b>${E(data.invoiceNumber)}</b> už je v evidenci (${fmt(data._duplicateInvoice.periodFrom)} – ${fmt(data._duplicateInvoice.periodTo)}).</span></div>`;
    }
    box.innerHTML = html;
  }
}

function setInvoiceField162(form, name, value) {
  const el = form.elements[name];
  if (!el || value === '' || value == null) return;
  el.value = String(value);
  el._sync154?.();
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  if (el.type === 'date') el._sync154?.();
}

function applyInvoice160(form, d, text) {
  invoiceText1812 = String(text || '');
  invoiceData1812 = d;
  invoiceForm1812 = form;
  for (const [k, v] of Object.entries(d)) {
    if (k.startsWith('_')) continue;
    setInvoiceField162(form, k, v);
  }
  if (form.elements.confirmed) form.elements.confirmed.checked = false;
  syncEnhanced154(form);
  const r = document.getElementById('invoiceRawText160'), w = document.getElementById('invoiceTextWrap160');
  if (r) {
    r.value = cleanRawText190(text);
    w.hidden = false;
  }
  if (d.fileName && form.elements.note && !form.elements.note.value) {
    form.elements.note.value = `Načteno z dokumentu: ${d.fileName}. Údaje zkontrolujte.`;
  }
}

async function processInvoiceFile190(file, form) {
  const status = document.getElementById('invoiceImportStatus160');
  if (!file || !form) return;
  const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    if (status) status.textContent = 'Nepodporovaný formát. Použijte PDF, JPG, PNG nebo WebP.';
    return;
  }

  resetAttachmentState190();
  invoiceAttachmentState190.blob = file;
  invoiceAttachmentState190.fileName = file.name || `doklad-${today()}.${file.type === 'application/pdf' ? 'pdf' : 'png'}`;
  invoiceAttachmentState190.mimeType = file.type;
  invoiceAttachmentState190.size = file.size || 0;
  invoiceAttachmentState190.dirty = true;

  await renderAttachmentPreview190();

  try {
    if (status) status.textContent = 'Zpracovávám a vytěžuji dokument…';
    const rawText = await extractTextFromBlob190(file, file.type, status);
    if (!rawText.trim()) throw Error('Text v dokumentu nebyl rozpoznán.');
    const expectedService = form.elements.serviceType?.value || '';
    const { data } = await runInvoiceExtraction190(rawText, invoiceAttachmentState190.fileName, expectedService);
    applyInvoice160(form, data, rawText);
    showConfidence170(form, data);
  } catch (err) {
    if (status) status.textContent = 'Vytěžení se nezdařilo: ' + (err.message || err) + ' (Přílohu lze přesto uložit a údaje vyplnit ručně.)';
  }
}

/* Event listeners for file input, drag-and-drop, clipboard paste & preview controls */
document.addEventListener('click', async e => {
  if (e.target.closest('[data-invoice-import160]')) {
    e.preventDefault();
    document.getElementById('invoiceFile160')?.click();
    return;
  }
  if (e.target.id === 'previewPrev190') {
    e.preventDefault();
    if (invoiceAttachmentState190.pageNum > 1) {
      invoiceAttachmentState190.pageNum--;
      await renderAttachmentPreview190();
    }
    return;
  }
  if (e.target.id === 'previewNext190') {
    e.preventDefault();
    if (invoiceAttachmentState190.pageNum < invoiceAttachmentState190.numPages) {
      invoiceAttachmentState190.pageNum++;
      await renderAttachmentPreview190();
    }
    return;
  }
  if (e.target.id === 'previewZoom190') {
    e.preventDefault();
    invoiceAttachmentState190.zoomed = !invoiceAttachmentState190.zoomed;
    e.target.textContent = invoiceAttachmentState190.zoomed ? 'Celá strana' : 'Lupa';
    await renderAttachmentPreview190();
    return;
  }
  if (e.target.id === 'previewOpen190') {
    e.preventDefault();
    if (invoiceAttachmentState190.blob) {
      if (!invoiceAttachmentState190.objectUrl) {
        invoiceAttachmentState190.objectUrl = URL.createObjectURL(invoiceAttachmentState190.blob);
      }
      window.open(invoiceAttachmentState190.objectUrl, '_blank', 'noopener');
    }
    return;
  }
  if (e.target.id === 'previewRemove190') {
    e.preventDefault();
    if (confirm('Odebrat přiložený soubor z této faktury?')) {
      resetAttachmentState190();
      invoiceAttachmentState190.dirty = true;
      await renderAttachmentPreview190();
      toast('Příloha byla odebrána (změna se projeví po uložení)');
    }
    return;
  }
  const swBtn = e.target.closest('[data-switch-service190]');
  if (swBtn) {
    e.preventDefault();
    const newType = swBtn.dataset.switchService190;
    const form = $('#featureForm150');
    if (form?.elements.serviceType) {
      form.elements.serviceType.value = newType;
      $('#featureTitle150').textContent = `Přidat náklad – ${ruleServiceName155(newType)}`;
      swBtn.closest('.invoice-alert190')?.remove();
      toast(`Přepnuto na službu: ${ruleServiceName155(newType)}`);
    }
  }
});

document.addEventListener('change', async e => {
  if (e.target.id !== 'invoiceFile160') return;
  const f = e.target.files?.[0];
  const form = e.target.closest('form');
  if (f && form) await processInvoiceFile190(f, form);
  e.target.value = '';
});

document.addEventListener('dragover', e => {
  const dz = e.target.closest('#invoiceDropzone190');
  if (dz) {
    e.preventDefault();
    dz.classList.add('dragover190');
  }
});
document.addEventListener('dragleave', e => {
  const dz = e.target.closest('#invoiceDropzone190');
  if (dz && !dz.contains(e.relatedTarget)) dz.classList.remove('dragover190');
});
document.addEventListener('drop', async e => {
  const dz = e.target.closest('#invoiceDropzone190');
  if (!dz) return;
  e.preventDefault();
  dz.classList.remove('dragover190');
  const f = e.dataTransfer?.files?.[0];
  const form = dz.closest('form');
  if (f && form) await processInvoiceFile190(f, form);
});

document.addEventListener('paste', async e => {
  const dialog = $('#featureDialog150');
  const form = $('#featureForm150');
  if (!dialog?.open || !form?.elements?.invoiceNumber) return;
  const items = [...(e.clipboardData?.items || [])];
  const fileItem = items.find(it => it.kind === 'file' && /^(application\/pdf|image\/(jpeg|png|webp))$/.test(it.type));
  if (fileItem) {
    const f = fileItem.getAsFile();
    if (f) {
      e.preventDefault();
      await processInvoiceFile190(f, form);
      toast('Doklad vložen ze schránky');
    }
  }
});

function invoiceField190(name, labelText, type = 'text', value = '', opts = '', pickable = true) {
  const pickBtn = pickable
    ? `<button type="button" class="pick-field190" data-pick-field190="${name}" title="Vybrat hodnotu z rozpoznaného textu">Vybrat</button>`
    : '';
  const wide = ['supplier', 'invoiceNumber', 'note'].includes(name) ? ' full174' : '';
  if (type === 'checkbox') {
    return `<label class="check-row150"><input name="${name}" type="checkbox" ${value ? 'checked' : ''}><span><b>${labelText}</b></span></label>`;
  }
  if (type === 'select') {
    return `<div class="field${wide}"><div class="field-label-bar190"><span>${labelText}</span>${pickBtn}</div><select name="${name}">${opts.split('|').map(v => `<option ${v === value ? 'selected' : ''}>${v}</option>`).join('')}</select></div>`;
  }
  return `<div class="field${wide}"><div class="field-label-bar190"><span>${labelText}</span>${pickBtn}</div>${type === 'textarea' ? `<textarea name="${name}">${E(value)}</textarea>` : `<input name="${name}" type="${type}" ${type === 'number' ? 'step="any"' : ''} value="${E(value)}">`}</div>`;
}

async function editInvoice150(type, id) {
  resetAttachmentState190();
  invoiceText1812 = '';
  invoiceData1812 = null;

  const x = id
    ? await get('serviceInvoices', id)
    : {
        serviceType: type,
        supplier: '',
        invoiceNumber: '',
        periodFrom: '',
        periodTo: '',
        issueDate: '',
        dueDate: '',
        consumption: '',
        consumptionUnit: type === 'water' ? 'm³' : ['heating', 'commonHeating'].includes(type) ? 'kWh' : 'ks',
        totalCostCents: null,
        supplierAdvancesCents: null,
        supplierBalanceCents: null,
        allocationAmountCents: null,
        included: true,
        confirmed: false,
        note: ''
      };

  const activeServiceType = x.serviceType || type;
  const workspaceHtml = `
    <input type="hidden" name="serviceType" value="${E(activeServiceType)}">
    <div class="invoice-workspace190">
      <aside id="invoicePreviewPane190" class="invoice-preview-pane190 hidden">
        <div class="preview-toolbar190">
          <span id="previewTitle190" class="preview-title190">Náhled dokladu</span>
          <div class="preview-controls190">
            <button type="button" id="previewPrev190" class="hidden">◀</button>
            <span id="previewPageInfo190" class="preview-page-info190 hidden"></span>
            <button type="button" id="previewNext190" class="hidden">▶</button>
            <button type="button" id="previewZoom190">Lupa</button>
            <button type="button" id="previewOpen190">↗ Otevřít</button>
            <button type="button" id="previewRemove190" class="danger">Odebrat</button>
          </div>
        </div>
        <div id="previewStage190" class="preview-stage190"></div>
      </aside>
      <div id="invoiceFormPane190" class="invoice-form-pane190">
        <section id="invoiceDropzone190" class="invoice-dropzone190 full174">
          <strong>Načtení a vytěžení faktury</strong>
          <small>PDF, JPG, PNG nebo WebP. Doklad se uloží jako příloha k faktuře.</small>
          <input id="invoiceFile160" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" hidden>
          <div class="invoice-drop-actions190">
            <button type="button" data-invoice-import160>Vybrat / přetáhnout doklad</button>
          </div>
          <span class="invoice-paste-hint190">Tip: Soubor můžete přetáhnout myší sem nebo vložit obrázek ze schránky (Ctrl+V).</span>
          <div id="invoiceImportStatus160" role="status" aria-live="polite"></div>
          <details id="invoiceTextWrap160" hidden>
            <summary>Rozpoznaný text</summary>
            <textarea id="invoiceRawText160" readonly></textarea>
          </details>
        </section>
        ${invoiceField190('supplier', 'Dodavatel', 'text', x.supplier, '', true)}
        ${invoiceField190('invoiceNumber', 'Číslo faktury', 'text', x.invoiceNumber, '', true)}
        ${invoiceField190('periodFrom', 'Období od', 'date', x.periodFrom, '', true)}
        ${invoiceField190('periodTo', 'Období do', 'date', x.periodTo, '', true)}
        ${invoiceField190('issueDate', 'Datum vystavení', 'date', x.issueDate, '', true)}
        ${invoiceField190('dueDate', 'Datum splatnosti', 'date', x.dueDate, '', true)}
        ${invoiceField190('consumption', 'Spotřeba', 'number', x.consumption, '', true)}
        ${invoiceField190('consumptionUnit', 'Jednotka', 'select', x.consumptionUnit, 'm³|kWh|MWh|GJ|ks|měsíců', false)}
        ${invoiceField190('totalCost', 'Celkové náklady', 'number', x.totalCostCents == null ? '' : x.totalCostCents / 100, '', true)}
        ${invoiceField190('supplierAdvances', 'Zálohy dodavateli', 'number', x.supplierAdvancesCents == null ? '' : x.supplierAdvancesCents / 100, '', true)}
        ${invoiceField190('supplierBalance', 'Doplatek / přeplatek', 'number', x.supplierBalanceCents == null ? '' : x.supplierBalanceCents / 100, '', true)}
        ${invoiceField190('allocationAmount', 'Částka k rozúčtování', 'number', x.allocationAmountCents == null ? '' : x.allocationAmountCents / 100, '', true)}
        <div class="checkbox-row175 full174">
          ${invoiceField190('included', 'Zahrnout do vyúčtování', 'checkbox', x.included, '', false)}
          ${invoiceField190('confirmed', 'Údaje zkontrolovány', 'checkbox', x.confirmed, '', false)}
        </div>
        ${invoiceField190('note', 'Poznámka', 'textarea', x.note, '', false)}
      </div>
    </div>
  `;

  openFeature150(
    id ? 'Upravit fakturu' : `Přidat náklad – ${ruleServiceName155(activeServiceType)}`,
    workspaceHtml,
    async (fd, form) => {
      const req = [
        ['supplier', 'Vyplňte dodavatele.'],
        ['invoiceNumber', 'Vyplňte číslo faktury.'],
        ['periodFrom', 'Vyplňte začátek období.'],
        ['periodTo', 'Vyplňte konec období.'],
        ['totalCost', 'Vyplňte celkové náklady.'],
        ['allocationAmount', 'Vyplňte částku k rozúčtování.']
      ];
      let bad = false;
      for (const [n, msg] of req) {
        if (!String(fd.get(n) || '').trim()) {
          markError153(form.elements[n], msg);
          bad = true;
        }
      }
      if (bad) {
        focusError153(form);
        return false;
      }
      if (fd.get('periodTo') < fd.get('periodFrom')) {
        markError153(form.elements.periodTo, 'Konec období nesmí být před začátkem.');
        focusError153(form);
        return false;
      }

      const invoiceType = fd.get('serviceType') || type || x.serviceType;
      const rules = (await allocationRulesAll156()).filter(q => Number(q.propertyId) === Number(S.p) && q.serviceType === invoiceType && q.active);
      const rule = rules.filter(q => q.validFrom <= fd.get('periodTo') && (!q.validTo || q.validTo >= fd.get('periodFrom'))).sort((a, b) => (b.validFrom || '').localeCompare(a.validFrom || ''))[0] || null;

      Object.assign(x, {
        uuid: x.uuid || uid(),
        settlementId: currentSettlement150.id,
        propertyId: S.p,
        serviceType: invoiceType,
        allocationRuleId: rule?.id || null,
        allocationMethodSnapshot: rule?.method || 'Pravidlo bude určeno při výpočtu vyúčtování',
        allocationRuleFrom: rule?.validFrom || '',
        allocationRuleTo: rule?.validTo || '',
        rulePending: !rule,
        supplier: fd.get('supplier'),
        invoiceNumber: fd.get('invoiceNumber'),
        periodFrom: fd.get('periodFrom'),
        periodTo: fd.get('periodTo'),
        issueDate: fd.get('issueDate'),
        dueDate: fd.get('dueDate'),
        consumption: parseNum153(fd.get('consumption')) || 0,
        consumptionUnit: fd.get('consumptionUnit'),
        totalCostCents: cents(parseNum153(fd.get('totalCost'))),
        supplierAdvancesCents: cents(parseNum153(fd.get('supplierAdvances'))),
        supplierBalanceCents: cents(parseNum153(fd.get('supplierBalance'))),
        allocationAmountCents: cents(parseNum153(fd.get('allocationAmount'))),
        included: fd.has('included'),
        confirmed: fd.has('confirmed'),
        note: fd.get('note'),
        updatedAt: new Date().toISOString()
      });

      const iid = await put('serviceInvoices', x);
      await buildParticipants150(iid, x);

      // Persist or remove attachment in IndexedDB store 'invoiceFiles'
      if (invoiceAttachmentState190.dirty) {
        const oldFiles = (await all('invoiceFiles')).filter(f => Number(f.invoiceId) === Number(iid));
        for (const ofile of oldFiles) await del('invoiceFiles', ofile.id);
        if (invoiceAttachmentState190.blob) {
          await put('invoiceFiles', {
            uuid: uid(),
            invoiceId: iid,
            settlementId: currentSettlement150.id,
            propertyId: S.p,
            fileName: invoiceAttachmentState190.fileName,
            mimeType: invoiceAttachmentState190.mimeType,
            size: invoiceAttachmentState190.size,
            blob: invoiceAttachmentState190.blob,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
        }
      }

      resetAttachmentState190();
      await renderInvoices150();
    }
  );

  // Load existing attachment if editing an invoice with saved file
  requestAnimationFrame(async () => {
    const f = $('#featureForm150');
    invoiceForm1812 = f;
    if (id) {
      const existingAtt = (await all('invoiceFiles')).find(att => Number(att.invoiceId) === Number(id));
      if (existingAtt && existingAtt.blob) {
        invoiceAttachmentState190.blob = existingAtt.blob;
        invoiceAttachmentState190.fileName = existingAtt.fileName || 'Příloha faktury';
        invoiceAttachmentState190.mimeType = existingAtt.mimeType || existingAtt.blob.type || 'application/pdf';
        invoiceAttachmentState190.size = existingAtt.size || existingAtt.blob.size || 0;
        invoiceAttachmentState190.dirty = false;
        await renderAttachmentPreview190();

        // Also re-extract text in background so "Vybrat" buttons work even on reopened invoices
        try {
          const status = document.getElementById('invoiceImportStatus160');
          const rawText = await extractTextFromBlob190(existingAtt.blob, invoiceAttachmentState190.mimeType, null);
          if (rawText.trim()) {
            invoiceText1812 = rawText;
            const { data } = await runInvoiceExtraction190(rawText, invoiceAttachmentState190.fileName, activeServiceType);
            invoiceData1812 = data;
            const r = document.getElementById('invoiceRawText160'), w = document.getElementById('invoiceTextWrap160');
            if (r) { r.value = cleanRawText190(rawText); w.hidden = false; }
            if (status) status.innerHTML = `<strong>Načtena uložená příloha:</strong> ${E(invoiceAttachmentState190.fileName)}`;
          }
        } catch {}
      }
    }
  });
}

async function buildParticipants150(invoiceId,inv){let old=(await all('invoiceLeaseParticipants')).filter(x=>Number(x.invoiceId)===Number(invoiceId));for(const x of old)await del('invoiceLeaseParticipants',x.id);let leases=(await all('leases')).filter(l=>Number(l.propertyId)===Number(S.p));for(const l of leases){let ov=overlap150(l.startDate,l.endDate,inv.periodFrom,inv.periodTo);if(!ov)continue;let unit=await get('units',l.unitId),settings=(await all('leaseServiceSettings')).filter(x=>Number(x.leaseId)===Number(l.id)&&x.serviceType===inv.serviceType),included=settings.length?settings[settings.length-1].included:true;await put('invoiceLeaseParticipants',{uuid:uid(),invoiceId,leaseId:l.id,unitId:l.unitId,included,overlapFrom:ov.from,overlapTo:ov.to,overlapDays:ov.days,personCount:(await all('leaseOccupants')).filter(x=>Number(x.leaseId)===Number(l.id)&&occupantIncluded153(x,'water')).length,areaM2:+unit?.area||0,createdAt:new Date().toISOString()})}}
document.addEventListener('click',async e=>{let x;if(x=e.target.closest('[data-month-close]')){e.preventDefault();e.stopImmediatePropagation();$('#monthPickerDialog').close();return}if(x=e.target.closest('[data-reminder-close]')){e.preventDefault();e.stopImmediatePropagation();$('#reminderDialog').close();return}if(x=e.target.closest('[data-payment-close]')){e.preventDefault();e.stopImmediatePropagation();$('#paymentDialog').close();return}if(x=e.target.closest('[data-settlement-close]')){e.preventDefault();e.stopImmediatePropagation();$('#settlementDialog').close();return}if(x=e.target.closest('[data-reminder]')){e.preventDefault();e.stopImmediatePropagation();return openReminder(x.dataset.reminder)}if(x=e.target.closest('[data-close]')){e.preventDefault();e.stopImmediatePropagation();$('#modal').close();return}if(x=e.target.closest('[data-history-close]')){e.preventDefault();e.stopImmediatePropagation();$('#versionHistoryDialog').close();return}if(e.target.closest('dialog'))return;if(x=e.target.closest('[data-payment]'))return openPayment(x.dataset.payment);if(x=e.target.closest('[data-settlement]'))return openSettlement(x.dataset.settlement);if(x=e.target.closest('[data-order]'))return toggleOrder(x.dataset.order,x);if(x=e.target.closest('[data-move]')){e.stopPropagation();let item=x.closest('[data-order-id]'),parent=item?.parentElement,sibling=x.dataset.move==='up'?item?.previousElementSibling:item?.nextElementSibling;if(item&&sibling){x.dataset.move==='up'?parent.insertBefore(item,sibling):parent.insertBefore(sibling,item)}return;}if(x=e.target.closest('[data-edit-card]'))return form(x.dataset.editCard,S[x.dataset.editCard[0]]);if(x=e.target.closest('[data-overview-list]'))return openOverviewList(x.dataset.overviewList);if(x=e.target.closest('[data-property]'))return property(x.dataset.property);if(x=e.target.closest('[data-unit]'))return unit(x.dataset.unit);if(x=e.target.closest('[data-lease]'))return lease(x.dataset.lease);if(x=e.target.closest('[data-remove-tenant1120]')){e.preventDefault();e.stopPropagation();return removeTenant1120(x.dataset.removeTenant1120)}if(x=e.target.closest('[data-person]'))return form('person',x.dataset.person);if(x=e.target.closest('[data-deadline]'))return form('deadline',x.dataset.deadline);if(x=e.target.closest('[data-add]'))return form(x.dataset.add);if(x=e.target.closest('[data-back]'))return x.dataset.back==='overview'?overview():x.dataset.back==='properties'?properties():x.dataset.back==='property'?property(S.p):unit(S.u);if(x=e.target.closest('[data-go]'))return x.dataset.go==='overview'?overview():x.dataset.go==='properties'?properties():x.dataset.go==='deadlines'?deadlines():service();});$$('[data-close]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopImmediatePropagation();$('#modal').close()});$('#newsAcknowledge').onclick=async e=>{e.preventDefault();await setting('lastSeenVersion',VERSION);$('#news').close()};$$('[data-history-close]').forEach(b=>b.onclick=e=>{e.preventDefault();$('#versionHistoryDialog').close()});$('#monthPickerButton').onclick=openMonthPicker;$('#monthPickerConfirm').onclick=confirmMonthPicker;$('#monthPickerDialog').addEventListener('click',e=>e.stopPropagation());$('#reminderDialog').addEventListener('click',e=>e.stopPropagation());$$('[data-reminder-close]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();$('#reminderDialog').close()}));$('#paymentForm').onsubmit=savePayment;$('#settlementForm').onsubmit=saveSettlement;$('#createPayment').onclick=()=>openPayment();$('#createPaymentRange').onclick=createPaymentRange;$('#markPaid').onclick=markPaymentPaid;$('#addSettlement').onclick=()=>openSettlement();$('#copyReminder').onclick=copyReminder;$('#settlementForm').oninput=e=>{if(!['periodFrom','periodTo'].includes(e.target.name))updateSettlementResult()};$('#settlementForm').elements.periodFrom.onchange=refreshCalculatedAdvances;$('#settlementForm').elements.periodTo.onchange=refreshCalculatedAdvances;$('#paymentDelete').onclick=async()=>{let id=Number($('#paymentForm').elements.id.value);if(id&&confirm('Smazat měsíční platbu?')){await del('monthlyPayments',id);$('#paymentDialog').close();renderPayments(await get('leases',S.l))}};$('#settlementDelete').onclick=async()=>{let id=Number($('#settlementForm').elements.id.value);if(id&&confirm('Smazat vyúčtování?')){await del('settlements',id);$('#settlementDialog').close();renderSettlements(await get('leases',S.l))}};$('#form').onsubmit=save;$('#addLease').onclick=()=>form('lease');$('#addTenant').onclick=()=>form('person');$('#endLease').onclick=async()=>{let l=await get('leases',S.l);if(confirm('Opravdu ukončit celý nájemní vztah?\n\nTato operace ukončí nájem jako celek, nikoliv pouze účast jednotlivého nájemníka.')){l.status='Ukončený';l.endDate=l.endDate||today();await put('leases',l);await closeLeaseStays1124(l);unit(S.u)}};$('#delete').onclick=async()=>{let{t,id}=S.form;if(!id)return;if(t==='person'){let links=(await all('leaseTenants')).filter(x=>Number(x.personId)===Number(id));if(links.length){alert('Nájemníka nelze smazat, protože je přiřazen k nájemnímu vztahu. Nejprve je nutné vědomě odstranit jeho vazbu v nájmu.');return}}if(confirm('Opravdu smazat?')){await del(store(t),id);$('#modal').close();refresh()}};$('#theme').onclick=async()=>{document.body.classList.toggle('dark');await setting('theme',document.body.classList.contains('dark')?'dark':'light')};
document.addEventListener('change',async e=>{let x;if(x=e.target.closest('[data-lease-service150]')){let type=x.dataset.leaseService150,rows=(await all('leaseServiceSettings')).filter(y=>Number(y.leaseId)===Number(S.l)&&y.serviceType===type),q=rows[rows.length-1]||{uuid:uid(),leaseId:S.l,serviceType:type,validFrom:(await get('leases',S.l)).startDate||today(),validTo:'',createdAt:new Date().toISOString()};q.included=x.checked;q.updatedAt=new Date().toISOString();await put('leaseServiceSettings',q);toast('Nastavení služby bylo uloženo')}});
document.addEventListener('click',async e=>{let x;if(x=e.target.closest('[data-feature-close]')){$('#featureDialog150').close();return}if(x=e.target.closest('[data-settlement150-close]')){$('#settlementDetail150').close();return}if(x=e.target.closest('[data-rule-delete156]')){if(confirm('Opravdu smazat pravidlo?')){await allocationRuleDelete156(x.dataset.ruleDelete156);$('#featureDialog150').close();await service()}return}if(x=e.target.closest('[data-rule-add155]'))return editRule155();if(x=e.target.closest('[data-rule-edit155]'))return editRule155(x.dataset.ruleEdit155);if(x=e.target.closest('[data-import-occupants153]'))return importOccupants153();if(x=e.target.closest('[data-meter-edit153]'))return editMeter153(x.dataset.meterEdit153);if(x=e.target.closest('[data-service-edit150]'))return editService150(x.dataset.serviceEdit150);if(x=e.target.closest('[data-add-occupant150]'))return editOccupant150();if(x=e.target.closest('[data-occupant-remove1121]')){e.preventDefault();e.stopPropagation();return removeOccupant1121(x.dataset.occupantRemove1121)}if(x=e.target.closest('[data-occupant-edit150]'))return editOccupant150(x.dataset.occupantEdit150);if(x=e.target.closest('[data-add-meter150]'))return addMeter150();if(x=e.target.closest('[data-meter-reading150]'))return addReading150(x.dataset.meterReading150);if(x=e.target.closest('[data-add-property-settlement150]'))return addPropertySettlement150();if(x=e.target.closest('[data-open-property-settlement150]'))return openPropertySettlement150(x.dataset.openPropertySettlement150);if(x=e.target.closest('[data-add-common159]'))return editInvoice150($('#commonService159').value);if(x=e.target.closest('[data-invoice-edit150]')){let q=await get('serviceInvoices',x.dataset.invoiceEdit150);return editInvoice150(q.serviceType,q.id)}});
$('#featureForm150').onsubmit=async e=>{e.preventDefault();if(!featureSave150)return;clearErrors153(e.target);let ok=await featureSave150(new FormData(e.target),e.target);if(ok===false)return;$('#featureDialog150').close();toast('Uloženo')};$('#addWaterInvoice150').onclick=()=>editInvoice150('water');$('#addGasInvoice150').onclick=()=>editInvoice150('heating');
const nativeShowModal154=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){enhanceInputs154(this);syncEnhanced154(this);return nativeShowModal154.call(this)};document.addEventListener('DOMContentLoaded',()=>enhanceInputs154(document));$('#dateYear154').onchange=()=>fillDateDays154($('#dateDay154').value);$('#dateMonth154').onchange=()=>fillDateDays154($('#dateDay154').value);$('#dateConfirm154').onclick=()=>{let y=$('#dateYear154').value,m=String($('#dateMonth154').value).padStart(2,'0'),d=String($('#dateDay154').value).padStart(2,'0');dateInput154.value=`${y}-${m}-${d}`;dateInput154._sync154?.();dateInput154.dispatchEvent(new Event('change',{bubbles:true}));$('#datePicker154').close()};$$('[data-date-close154]').forEach(b=>b.onclick=()=>$('#datePicker154').close());async function init(){try{db=await openDB();await migrate();let c=await setting('catalogs');if(c)Object.assign(C,c);await migrateSettlementInclusions153();await repairLeaseTenantLinks();document.body.classList.toggle('dark',(await setting('theme'))==='dark');await overview();if(await setting('lastSeenVersion')!==VERSION)$('#news').showModal();$('#news').addEventListener('cancel',e=>{if($('#news').open)e.preventDefault()});if('serviceWorker'in navigator){navigator.serviceWorker.register(`sw.js?v=${VERSION}`,{updateViaCache:'none'}).then(r=>{r.update();setInterval(()=>r.update(),60000)});let reloading=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!reloading){reloading=true;location.reload()}})}}catch(err){console.error(err);let t=$('#toast');if(t){t.textContent='Aplikaci se nepodařilo načíst. Obnovte stránku.';t.classList.add('show')}}}
/* v1.7.3 */
async function allocationRuleOrder173(){return await setting('allocationRulePropertyOrder173')||[]}
async function rulesHtml173(){
  let ps=await all('properties'),rs=(await allocationRulesAll156()).filter(x=>!['chimney','antenna'].includes(x.serviceType)),saved=await allocationRuleOrder173(),rank=new Map(saved.map((id,i)=>[Number(id),i]));
  ps.sort((a,b)=>(rank.get(Number(a.id))??9999)-(rank.get(Number(b.id))??9999)||String(a.name).localeCompare(String(b.name),'cs'));
  let groups=ps.map(p=>{let rows=rs.filter(x=>Number(x.propertyId)===Number(p.id)).sort((a,b)=>ruleServiceName155(a.serviceType).localeCompare(ruleServiceName155(b.serviceType),'cs')||(a.validFrom||'').localeCompare(b.validFrom||''));return `<details class="rule-property173" data-order-id="${p.id}"><summary><span>${E(p.name)}</span><small>${rows.length} ${rows.length===1?'pravidlo':'pravidel'}</small></summary><div class="feature-list150">${rows.map(x=>`<article class="feature-card150"><div><h3>${E(ruleServiceName155(x.serviceType))}</h3><p>${E(x.method)}</p><small>${fmt(x.validFrom)} – ${fmt(x.validTo)} • ${E(x.basis||'Podklad neuveden')}</small></div><button type="button" data-rule-edit155="${x.id}">Upravit</button></article>`).join('')||'<div class="item">Žádná pravidla.</div>'}</div></details>`}).join('');
  return `<details class="service-section"><summary>Pravidla rozúčtování služeb</summary><p>Nastavení je samostatné pro nemovitost, službu a období.</p><div class="section-toolbar"><button type="button" data-rule-add155>+ Přidat pravidlo</button><button type="button" class="order-button" data-rule-order173>Upravit pořadí</button></div><div id="rulePropertyGroups173" class="rule-groups173">${groups||'<div class="item">Žádné nemovitosti.</div>'}</div></details>`}
rulesHtml155=rulesHtml173;
function toggleRuleOrder173(button){let box=$('#rulePropertyGroups173');if(!box)return;let groups=[...box.querySelectorAll(':scope > .rule-property173')];if(button.dataset.active){setting('allocationRulePropertyOrder173',groups.map(x=>Number(x.dataset.orderId)));groups.forEach(x=>x.querySelector(':scope > .order-controls')?.remove());box.classList.remove('order-mode');button.dataset.active='';button.textContent='Upravit pořadí';button.classList.remove('order-done');toast('Pořadí nemovitostí bylo uloženo');return}button.dataset.active='1';button.textContent='Hotovo';button.classList.add('order-done');box.classList.add('order-mode');groups.forEach(g=>{g.open=false;let c=document.createElement('div');c.className='order-controls';c.innerHTML='<button type="button" data-rule-move173="up">↑</button><button type="button" data-rule-move173="down">↓</button>';g.appendChild(c)})}
function ruleCoverage173(propertyId,serviceType,from,to){return allocationRulesAll156().then(rows=>{let active=rows.filter(q=>Number(q.propertyId)===Number(propertyId)&&q.serviceType===serviceType&&q.active&&q.validFrom<=to&&(!q.validTo||q.validTo>=from)).sort((a,b)=>(a.validFrom||'').localeCompare(b.validFrom||''));let missing=[],cursor=from;for(const q of active){if(q.validFrom>cursor)missing.push({from:cursor,to:new Date(new Date(q.validFrom+'T12:00:00')-86400000).toISOString().slice(0,10)});if(!q.validTo){cursor='9999-12-31';break}let next=new Date(new Date(q.validTo+'T12:00:00')+86400000).toISOString().slice(0,10);if(next>cursor)cursor=next}if(cursor<=to)missing.push({from:cursor,to});return missing})}
async function editPropertySettlement173(){let x=currentSettlement150;if(!x)return;let closed=['Uzavřené','Předané','Vyrovnané'].includes(x.status);openFeature150(closed?'Prohlédnout vyúčtování':'Upravit vyúčtování',field150('title','Název','text',x.title)+field150('periodFrom','Období od','date',x.periodFrom||'')+field150('periodTo','Období do','date',x.periodTo||'')+field150('createdDate','Datum vytvoření','date',x.createdDate)+field150('dueDate','Datum splatnosti','date',x.dueDate)+field150('status','Stav','select',x.status,'Rozpracované|Připravené ke kontrole|Uzavřené|Předané|Vyrovnané|Stornované')+field150('note','Poznámka','textarea',x.note||'')+(closed?'<div class="field wide"><button type="button" data-reopen-settlement173>Znovu otevřít k úpravě</button></div>':''),async(fd,form)=>{if(closed)return false;let from=fd.get('periodFrom'),to=fd.get('periodTo');if(from&&to&&to<from){markError153(form.elements.periodTo,'Konec období nesmí být před začátkem.');return false}Object.assign(x,{title:fd.get('title'),periodFrom:from,periodTo:to,createdDate:fd.get('createdDate'),dueDate:fd.get('dueDate'),status:fd.get('status'),note:fd.get('note'),locked:['Uzavřené','Předané','Vyrovnané'].includes(fd.get('status')),updatedAt:new Date().toISOString()});await put('propertySettlements',x);currentSettlement150=x;$('#settlementTitle150').textContent=x.title;await renderInvoices150();await renderPropertySettlements150();return true});if(closed)requestAnimationFrame(()=>$('#featureForm150').querySelectorAll('input,select,textarea').forEach(el=>el.disabled=true))}
const openPropertySettlementBase173=openPropertySettlement150;
openPropertySettlement150=async function(id){await openPropertySettlementBase173(id);let host=$('#settlementInvoices150');if(host){let x=currentSettlement150,info=document.createElement('section');info.className='settlement-info173';info.innerHTML=`<div><b>Období vyúčtování</b><span>${x.periodFrom&&x.periodTo?fmt(x.periodFrom)+' – '+fmt(x.periodTo):'Období zatím není nastaveno'}</span><small>${E(x.status||'Rozpracované')}</small></div><button type="button" data-edit-property-settlement173>${['Uzavřené','Předané','Vyrovnané'].includes(x.status)?'Prohlédnout':'Upravit'}</button>`;host.prepend(info)}};
async function deleteInvoice173(id){let inv=await get('serviceInvoices',id);if(!inv)return;if(!confirm('Opravdu smazat fakturu včetně uložené přílohy?'))return;for(const p of (await all('invoiceLeaseParticipants')).filter(x=>Number(x.invoiceId)===Number(id)))await del('invoiceLeaseParticipants',p.id);for(const f of (await all('invoiceFiles')).filter(x=>Number(x.invoiceId)===Number(id)))await del('invoiceFiles',f.id);await del('serviceInvoices',id);resetAttachmentState190();$('#featureDialog150').close();await renderInvoices150();toast('Faktura byla smazána')}

document.addEventListener('click',async e=>{let b;if(b=e.target.closest('[data-feature-close]')){e.preventDefault();e.stopImmediatePropagation();$('#featureDialog150').close();return}if(b=e.target.closest('[data-settlement150-close]')){e.preventDefault();e.stopImmediatePropagation();$('#settlementDetail150').close();return}if(b=e.target.closest('[data-invoice-delete173]')){e.preventDefault();e.stopImmediatePropagation();return deleteInvoice173(b.dataset.invoiceDelete173)}if(b=e.target.closest('[data-rule-order173]')){e.preventDefault();return toggleRuleOrder173(b)}if(b=e.target.closest('[data-rule-move173]')){e.preventDefault();e.stopPropagation();let item=b.closest('.rule-property173'),sib=b.dataset.ruleMove173==='up'?item.previousElementSibling:item.nextElementSibling;if(item&&sib)b.dataset.ruleMove173==='up'?item.parentElement.insertBefore(item,sib):item.parentElement.insertBefore(sib,item);return}if(b=e.target.closest('[data-edit-property-settlement173]'))return editPropertySettlement173();if(b=e.target.closest('[data-reopen-settlement173]')){e.preventDefault();currentSettlement150.status='Rozpracované';currentSettlement150.locked=false;currentSettlement150.updatedAt=new Date().toISOString();await put('propertySettlements',currentSettlement150);$('#featureDialog150').close();await renderInvoices150();await renderPropertySettlements150();toast('Vyúčtování bylo znovu otevřeno')}} ,true);

/* v1.7.4 / v1.9.0 layout helper */
function fieldWrap174(form,name){return form?.elements?.[name]?.closest('.field,.check-row150')||null}
function arrangeForm174(){let d=$('#featureDialog150'),f=$('#featureForm150'),g=$('#featureFields150');if(!d?.open||!f||!g)return;d.classList.remove('invoice174','settlement174','has-preview190');g.querySelectorAll('.full174').forEach(x=>{if(!x.closest('.invoice-form-pane190'))x.classList.remove('full174')});let invoice=f.elements.invoiceNumber&&f.elements.periodFrom&&f.elements.totalCost,settlement=f.elements.title&&f.elements.status&&f.elements.createdDate&&!f.elements.invoiceNumber;if(invoice){d.classList.add('invoice174');if(invoiceAttachmentState190.blob)d.classList.add('has-preview190');const pane=$('#invoiceFormPane190');if(pane){const order=['supplier','invoiceNumber','periodFrom','periodTo','issueDate','dueDate','consumption','consumptionUnit','totalCost','supplierAdvances','supplierBalance','allocationAmount'];for(const name of order){const wrap=f.elements[name]?.closest('.field');if(wrap?.parentElement===pane)pane.appendChild(wrap)}const checks=pane.querySelector('.checkbox-row175');if(checks)pane.appendChild(checks);const note=f.elements.note?.closest('.field');if(note?.parentElement===pane)pane.appendChild(note)}}else if(settlement){d.classList.add('settlement174');['title','status','periodFrom','periodTo','createdDate','dueDate','note'].forEach(n=>{let w=fieldWrap174(f,n);if(w)g.appendChild(w)});fieldWrap174(f,'note')?.classList.add('full174')}}
const openFeatureBase174=openFeature150;openFeature150=function(title,html,save){openFeatureBase174(title,html,save);requestAnimationFrame(arrangeForm174)};

/* v1.7.6: pevné ovládací prvky formuláře */
let featureDeleteId176=null;
const editInvoiceBase176=editInvoice150;
editInvoice150=async function(type,id){featureDeleteId176=id?Number(id):null;let b=$('#featureDelete176');if(b){b.classList.toggle('hidden',!featureDeleteId176);b.dataset.invoiceId=featureDeleteId176||''}return editInvoiceBase176(type,id)};
const openFeatureBase176=openFeature150;
openFeature150=function(title,html,save){let isInvoice=/fakturu|náklad/i.test(title);if(!isInvoice){featureDeleteId176=null;let b=$('#featureDelete176');if(b){b.classList.add('hidden');b.dataset.invoiceId=''}}return openFeatureBase176(title,html,save)};
const permanentDelete176=$('#featureDelete176');
if(permanentDelete176)permanentDelete176.addEventListener('click',async e=>{e.preventDefault();e.stopImmediatePropagation();let id=Number(permanentDelete176.dataset.invoiceId||featureDeleteId176);if(id)await deleteInvoice173(id)},true);
$('#featureDialog150')?.addEventListener('close',()=>{featureDeleteId176=null;resetAttachmentState190();$('#featureDialog150')?.classList.remove('has-preview190');if(permanentDelete176){permanentDelete176.classList.add('hidden');permanentDelete176.dataset.invoiceId=''}});
init();

/* v1.8.0: výpočtové jádro vyúčtování */
const CALC_METHODS180={
 'Osoby × dny':'personDays','Plocha × dny':'areaDays','Počet jednotek':'units',
 'Podružné vodoměry':'consumption','Spotřeba podle měřidel':'consumption','Rovným dílem mezi zahrnuté jednotky':'units','Ručně zadané podíly':'manual',
 'Směrná čísla roční potřeby vody':'personDays'
};
function days180(a,b){return daysInclusive185(a,b)}
function addDay180(d,n){let x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)}
function prorate180(inv,from,to){let ov=overlap150(inv.periodFrom,inv.periodTo,from,to);if(!ov)return null;let total=days180(inv.periodFrom,inv.periodTo);return{...ov,sourceDays:total,cents:Math.round((inv.allocationAmountCents||0)*ov.days/total),partial:ov.days!==total}}
function largestRemainder180(amount,rows){let total=rows.reduce((s,x)=>s+x.weight,0);if(!total)return rows.map(x=>({...x,cents:0}));let raw=rows.map(x=>({...x,raw:amount*x.weight/total})),base=raw.map(x=>({...x,cents:Math.floor(x.raw)})),left=amount-base.reduce((s,x)=>s+x.cents,0);base.sort((a,b)=>(b.raw-b.cents)-(a.raw-a.cents)||String(a.key).localeCompare(String(b.key)));for(let i=0;i<left;i++)base[i%base.length].cents++;return base.sort((a,b)=>a.order-b.order)}
async function weights184(inv,from,to){
 const leases=(await all('leases')).filter(l=>Number(l.propertyId)===Number(currentSettlement150.propertyId)),units=await all('units'),occ=await all('leaseOccupants'),readings=await all('meterReadings'),meters=await all('meters'),leaseSettings=await all('leaseServiceSettings'),propertyServices=await all('propertyServices'),method=CALC_METHODS180[inv.allocationMethodSnapshot]||null,parts=[],warnings=[];
 for(const l of leases){
  const ov=overlap150(l.startDate||from,l.endDate||to,from,to);if(!ov)continue;
  const serviceRows=leaseSettings.filter(x=>Number(x.leaseId)===Number(l.id)&&x.serviceType===inv.serviceType&&(!x.validFrom||x.validFrom<=ov.to)&&(!x.validTo||x.validTo>=ov.from)).sort((a,b)=>(b.validFrom||'').localeCompare(a.validFrom||''));const propertyService=propertyServices.find(x=>Number(x.propertyId)===Number(l.propertyId)&&x.serviceType===inv.serviceType);if(serviceRows.length?serviceRows[0].included===false:propertyService?.defaultIncluded===false)continue;
  const unit=units.find(u=>Number(u.id)===Number(l.unitId));if(!unit)continue;
  let weight=0,detail='';
  if(method==='personDays'){
   for(const o of occ.filter(x=>Number(x.leaseId)===Number(l.id)&&occupantIncluded153(x,inv.serviceType))){const q=overlap150(ov.from,ov.to,o.validFrom||l.startDate||from,o.validTo||l.endDate||to);if(q)weight+=q.days}
   detail=weight+' osobodnů';
  }else if(method==='areaDays'){weight=(Number(unit.area)||0)*ov.days;detail=`${Number(unit.area)||0} m² × ${ov.days} dní`}
  else if(method==='units'){weight=1;detail='1 zahrnutá jednotka'}
  else if(method==='consumption'){let ms=meters.filter(m=>Number(m.unitId)===Number(unit.id)&&m.active!==false&&(m.meterType||'').includes('Vodoměr')),consumption=0;for(const m of ms){let rr=readings.filter(r=>Number(r.meterId)===Number(m.id)).sort((a,b)=>a.readingDate.localeCompare(b.readingDate)),before=[...rr].reverse().find(r=>r.readingDate<=from),after=rr.find(r=>r.readingDate>=to);if(before&&after&&Number(after.readingValue)>=Number(before.readingValue))consumption+=Number(after.readingValue)-Number(before.readingValue)}weight=consumption;detail=consumption+' m³';if(!ms.length||!consumption)warnings.push(`Chybí použitelná spotřeba pro ${unit.name}.`)}
  else warnings.push(`Metoda „${inv.allocationMethodSnapshot}“ zatím vyžaduje ruční kontrolu.`);
  parts.push({unit,lease:l,weight,detail,from:ov.from,to:ov.to,days:ov.days});
 }
 const grouped=[];for(const p of parts){let g=grouped.find(x=>Number(x.unit.id)===Number(p.unit.id));if(!g){g={key:p.unit.id,order:grouped.length,unit:p.unit,weight:0,details:[]};grouped.push(g)}g.weight+=p.weight;g.details.push(p)}
 for(const g of grouped){if(method==='personDays')g.detail=g.weight+' osobodnů';else if(method==='areaDays')g.detail=`${Number(g.unit.area)||0} m² × ${g.details.reduce((a,x)=>a+x.days,0)} dní`;else if(method==='units'){g.weight=1;g.detail='1 zahrnutá jednotka'}else if(method==='consumption')g.detail=g.weight+' m³'}
 return{rows:grouped,method,warnings};
}
const weights180=weights184;
async function calculateSettlement180(){let s=currentSettlement150;if(!s)return;let errors=[],warnings=[],info=[];if(!s.periodFrom||!s.periodTo)errors.push('Vyúčtování nemá vyplněné období.');else{if(s.periodTo<s.periodFrom)errors.push('Konec období je před začátkem.');if(days180(s.periodFrom,s.periodTo)>366)errors.push('Zúčtovací období přesahuje 12 měsíců.')}let invs=(await all('serviceInvoices')).filter(x=>Number(x.settlementId)===Number(s.id)&&x.included!==false);if(!invs.length)errors.push('Vyúčtování neobsahuje žádnou zahrnutou fakturu.');let services=[],grand=0;if(!errors.length)for(const inv of invs){let name=ruleServiceName155(inv.serviceType),pr=prorate180(inv,s.periodFrom,s.periodTo);if(!pr){warnings.push(`${name}: faktura leží mimo zúčtovací období.`);continue}let liveRules=(await allocationRulesAll156()).filter(q=>Number(q.propertyId)===Number(s.propertyId)&&q.serviceType===inv.serviceType&&q.active&&q.validFrom<=pr.to&&(!q.validTo||q.validTo>=pr.from)).sort((a,b)=>(b.validFrom||'').localeCompare(a.validFrom||'')),liveRule=liveRules[0]||null;if(liveRule){inv.allocationRuleId=liveRule.id;inv.allocationMethodSnapshot=liveRule.method;inv.allocationRuleFrom=liveRule.validFrom||'';inv.allocationRuleTo=liveRule.validTo||'';inv.rulePending=false}else{inv.allocationRuleId=null;inv.rulePending=true}if(!inv.confirmed)errors.push(`${name}: faktura ${inv.invoiceNumber||'bez čísla'} není potvrzena.`);if(!liveRule)errors.push(`${name}: chybí aktivní pravidlo rozúčtování pro dané období.`);if(!(inv.allocationAmountCents>0))errors.push(`${name}: částka k rozúčtování musí být vyšší než nula.`);let w=await weights180(inv,pr.from,pr.to);warnings.push(...w.warnings.map(x=>`${name}: ${x}`));if(!w.method)errors.push(`${name}: metoda „${inv.allocationMethodSnapshot||'neurčena'}“ není ve výpočtu podporována.`);let totalWeight=w.rows.reduce((x,y)=>x+y.weight,0);if(!totalWeight)errors.push(`${name}: nulový základ rozdělení.`);let allocated=totalWeight?largestRemainder180(pr.cents,w.rows):[];services.push({inv,name,pr,method:inv.allocationMethodSnapshot,totalWeight,rows:allocated});grand+=pr.cents;if(pr.partial)warnings.push(`${name}: faktura byla krácena podle dnů (${pr.days} z ${pr.sourceDays}).`)}info.push(`${services.length} služeb / faktur bylo zahrnuto do náhledu.`);info.push(`Celkové náklady k rozdělení: ${moneyCents(grand)}.`);let result={version:VERSION,settlementId:s.id,calculatedAt:new Date().toISOString(),periodFrom:s.periodFrom,periodTo:s.periodTo,errors,warnings,info,services,totalCents:grand};await setting('calculation180:'+s.id,result);renderCalculation180(result);if(!errors.length){s.status='Připravené ke kontrole';s.calculationUpdatedAt=result.calculatedAt;s.updatedAt=result.calculatedAt;s.reviewRequired1122=false;s.reviewNote1122='';await put('propertySettlements',s);await renderPropertySettlements150();toast('Náhled vyúčtování byl vypočten')}else toast(`Výpočet má ${errors.length} blokujících chyb`)}
function renderCalculation184(r){let host=$('#settlementCalculation180');if(!host)return;let group=(title,rows,cls)=>rows.length?`<section class="check-group180 ${cls}"><h3>${title} (${rows.length})</h3>${rows.map(x=>`<p>${E(x)}</p>`).join('')}</section>`:'';let services=r.services.map(s=>`<details class="calc-service180" open><summary><span>${E(s.name)}</span><b>${moneyCents(s.pr.cents)}</b></summary><p>${fmt(s.pr.from)} – ${fmt(s.pr.to)} • ${E(s.method)}${s.pr.partial?` • kráceno ${s.pr.days}/${s.pr.sourceDays} dní`:''}</p><div class="calc-rows180">${s.rows.map(x=>`<div><span><b>${E(x.unit.name||'Jednotka')}</b><small>${E(x.detail)}</small>${x.details&&x.details.length>1?`<details class="calc-detail184"><summary>Rozpad období (${x.details.length})</summary>${splitUnitSegments117(x,s.method).map(d=>`<p>${fmt(d.from)} – ${fmt(d.to)}: ${E(d.detail)} <b>${moneyCents(d.cents)}</b></p>`).join('')}</details>`:''}</span><strong>${moneyCents(x.cents)}</strong></div>`).join('')||'<p>Bez výsledků.</p>'}</div></details>`).join(''),stamp=r.calculatedAt?new Date(r.calculatedAt).toLocaleString('cs-CZ'):'';host.innerHTML=`<div class="calc-actions184"><button type="button" data-calculate180>Přepočítat vyúčtování</button><small>Poslední výpočet: ${E(stamp||'neuvedeno')}</small></div><div class="calc-head180"><div><h3>Kontrolní náhled výpočtu</h3><p>${fmt(r.periodFrom)} – ${fmt(r.periodTo)}</p></div><strong>${moneyCents(r.totalCents)}</strong></div>${group('Blokující chyby',r.errors,'error')}${group('Varování',r.warnings,'warning')}${group('Informace',r.info,'info')}<div class="calc-services180">${services}</div>${!r.errors.length?`<div class="lease-settlement-actions110"><button type="button" data-create-lease-settlements110>Vytvořit vyúčtování nájmů</button></div>`:``}`}
let renderCalculation180=renderCalculation184;
const openPropertySettlementBase180=openPropertySettlement150;
openPropertySettlement150=async function(id){await openPropertySettlementBase180(id);let host=$('#settlementInvoices150');if(!host)return;let tools=document.createElement('section');tools.className='calc-tools180';tools.innerHTML='<small>Výpočet nic neuzavírá a nemění zdrojové faktury.</small><div id="settlementCalculation180"></div>';host.appendChild(tools);let saved=await setting('calculation180:'+id);if(saved)renderCalculation180(saved);else{const empty=document.createElement('div');empty.className='calc-actions184';const btn=document.createElement('button');btn.type='button';btn.textContent='Vypočítat vyúčtování';const hint=document.createElement('p');hint.textContent='Vyúčtování zatím nebylo vypočítáno.';btn.addEventListener('click',async()=>{await calculateSettlement180();if($('#settlementCalculation180')?.querySelector('[data-calculate180]'))empty.remove()});empty.append(btn,hint);tools.insertBefore(empty,$('#settlementCalculation180'))}};
document.addEventListener('click',e=>{let b=e.target.closest('[data-calculate180]');if(b){e.preventDefault();calculateSettlement180()}},true);

/* v1.8.1 */
document.addEventListener('change',async e=>{let x=e.target.closest('[data-service-toggle181]');if(!x)return;let row=await get('propertyServices',x.dataset.serviceId181);if(!row)return;row[x.dataset.serviceToggle181]=x.checked;row.updatedAt=new Date().toISOString();if(x.dataset.serviceToggle181==='active'&&!x.checked){row.defaultIncluded=false;let card=x.closest('.service-card181');let q=card?.querySelector('[data-service-toggle181=defaultIncluded]');if(q)q.checked=false}await put('propertyServices',row);let card=x.closest('.service-card181'),p=card?.querySelector('p'),s=card?.querySelector('small');if(p)p.textContent=p.textContent.replace(/ • (Aktivní|Neaktivní)$/,' • '+(row.active?'Aktivní':'Neaktivní'));if(s)s.textContent='Výchozí zahrnutí: '+(row.defaultIncluded?'Ano':'Ne');toast('Nastavení služby bylo uloženo')});

/* v1.8.2 */
document.addEventListener('DOMContentLoaded',async()=>{let h=[...document.querySelectorAll('.tile-section-head')].find(x=>x.querySelector('h2')?.textContent.includes('Nejbližší termíny'));if(!h)return;h.classList.add('collapsible182');let b=document.createElement('button');b.type='button';b.className='collapse182';let box=$('#upcoming');if(!box)return;let collapsed=false,sync=()=>{box.classList.toggle('upcoming-hidden115',collapsed);box.hidden=collapsed;h.classList.toggle('upcoming-collapsed116',collapsed);b.textContent=collapsed?'Rozbalit':'Sbalit';b.setAttribute('aria-expanded',String(!collapsed))};h.appendChild(b);sync();b.onclick=async()=>{collapsed=!collapsed;sync();if(db)try{await setting('upcomingCollapsed182',collapsed)}catch(e){console.warn('Uložení sbalení termínů:',e)}};for(let n=0;n<200&&!db;n++)await new Promise(resolve=>setTimeout(resolve,50));if(!db)return;try{collapsed=await setting('upcomingCollapsed182')===true;sync()}catch(e){console.warn('Načtení sbalení termínů:',e)}});

/* v1.8.7 & v1.8.8: jednotné nastavení služeb pouze v Servisu */
ensureRules155=async function(){};
async function migrateRules187(){if(await setting('rulesUnified187'))return;let rules=await allocationRulesAll156(),services=await all('propertyServices'),changed=false;for(const r of rules){let s=services.find(x=>Number(x.propertyId)===Number(r.propertyId)&&x.serviceType===r.serviceType);if(s&&typeof s.active==='boolean'&&r.active!==s.active){r.active=s.active;changed=true}}if(changed)await setting('allocationRules156',rules);await setting('rulesUnified187',true)}
function activeRules187(propertyId){return allocationRulesAll156().then(rows=>{let now=today();return rows.filter(r=>Number(r.propertyId)===Number(propertyId)&&r.active===true&&r.validFrom<=now&&(!r.validTo||r.validTo>=now)).sort((a,b)=>ruleServiceName155(a.serviceType).localeCompare(ruleServiceName155(b.serviceType),'cs'))})}
function ruleCard187(r){return `<article class="feature-card150 service-readonly187"><div><h3>${E(ruleServiceName155(r.serviceType))}</h3><p>${E(r.method)} • Aktivní</p><small>Platnost: ${fmt(r.validFrom)} – ${fmt(r.validTo)}</small></div></article>`}
renderPropertyServices150=async function(){let box=$('#propertyServices150');if(!box)return;let rows=await activeRules187(S.p);box.innerHTML=`<details class="lease-section"><summary>Služby a rozúčtování</summary><p class="service-note187">Nastavení se spravuje pouze v Servisu.</p><div class="feature-list150">${rows.map(ruleCard187).join('')||'<div class="item">Pro tuto nemovitost nejsou nastaveny žádné aktivní služby.</div>'}</div></details>`};
renderLeaseServices150=async function(){let box=$('#leaseServices150');if(!box)return;let lease=await get('leases',S.l),rows=await activeRules187(lease.propertyId);box.innerHTML=`<details class="lease-section"><summary>Služby zahrnované do vyúčtování</summary><p class="service-note187">Informativní přehled. Metoda a období se spravují v Servisu.</p><div class="feature-list150">${rows.map(ruleCard187).join('')||'<div class="item">Pro tuto nemovitost nejsou nastaveny žádné aktivní služby.</div>'}</div></details>`};
document.addEventListener('DOMContentLoaded',()=>{let wait=setInterval(async()=>{if(!db)return;clearInterval(wait);await migrateRules187()},25)});

async function rulesHtml188(){
 let ps=await all('properties'),rs=await allocationRulesAll156(),saved=await allocationRuleOrder173(),rank=new Map(saved.map((id,i)=>[Number(id),i]));
 ps.sort((a,b)=>(rank.get(Number(a.id))??9999)-(rank.get(Number(b.id))??9999)||String(a.name).localeCompare(String(b.name),'cs'));
 let groups=ps.map(p=>{let rows=rs.filter(x=>Number(x.propertyId)===Number(p.id)).sort((a,b)=>ruleServiceName155(a.serviceType).localeCompare(ruleServiceName155(b.serviceType),'cs')||(a.validFrom||'').localeCompare(b.validFrom||''));return `<details class="rule-property173" data-order-id="${p.id}"><summary><span>${E(p.name)}</span><small>${rows.length} ${rows.length===1?'pravidlo':'pravidel'}</small></summary><div class="feature-list150">${rows.map(x=>`<article class="feature-card150 rule-card188 ${x.active===false?'inactive188':''}"><div><h3>${E(ruleServiceName155(x.serviceType))}</h3><p>${E(x.method)} • <span data-rule-state188>${x.active===false?'Neaktivní':'Aktivní'}</span></p><small>${fmt(x.validFrom)} – ${fmt(x.validTo)} • ${E(x.basis||'Podklad neuveden')}</small></div><div class="rule-actions188"><label class="rule-active188"><input type="checkbox" data-rule-active188="${x.id}" ${x.active===false?'':'checked'}><span>Aktivní</span></label><button type="button" data-rule-edit155="${x.id}">Upravit</button></div></article>`).join('')||'<div class="item">Žádná pravidla.</div>'}</div></details>`}).join('');
 return `<details class="service-section"><summary>Pravidla rozúčtování služeb</summary><p>Aktivitu služby lze změnit přímo v přehledu. Tlačítko Upravit slouží pro metodu, období, podklad a poznámku.</p><div class="section-toolbar"><button type="button" data-rule-add155>+ Přidat pravidlo</button><button type="button" class="order-button" data-rule-order173>Upravit pořadí</button></div><div id="rulePropertyGroups173" class="rule-groups173">${groups||'<div class="item">Žádné nemovitosti.</div>'}</div></details>`;
}
rulesHtml155=rulesHtml188;
document.addEventListener('change',async e=>{let input=e.target.closest('[data-rule-active188]');if(!input)return;e.stopImmediatePropagation();let rule=await allocationRuleGet156(input.dataset.ruleActive188);if(!rule)return;rule.active=input.checked;rule.updatedAt=new Date().toISOString();await allocationRulePut156(rule);let card=input.closest('.rule-card188'),state=card?.querySelector('[data-rule-state188]');card?.classList.toggle('inactive188',!rule.active);if(state)state.textContent=rule.active?'Aktivní':'Neaktivní';toast(rule.active?'Služba byla aktivována':'Služba byla deaktivována')},true);

/* v1.9.3: aktivni sluzby nemovitosti s prepinacem pro konkretni najem */
renderLeaseServices150=async function(){let box=$('#leaseServices150');if(!box)return;let lease=await get('leases',S.l),rules=await activeRules187(lease.propertyId),services=(await all('propertyServices')).filter(x=>Number(x.propertyId)===Number(lease.propertyId)&&x.active===true),settings=(await all('leaseServiceSettings')).filter(x=>Number(x.leaseId)===Number(S.l));let cards=rules.map(rule=>{let service=services.find(x=>x.serviceType===rule.serviceType),saved=settings.filter(x=>x.serviceType===rule.serviceType).sort((a,b)=>(b.validFrom||'').localeCompare(a.validFrom||''))[0],included=saved?saved.included!==false:service?.defaultIncluded!==false;return `<label class="check-row150 lease-service193"><input type="checkbox" data-lease-service150="${rule.serviceType}" ${included?'checked':''}><span><b>${E(ruleServiceName155(rule.serviceType))}</b><small>${E(rule.method)} • ${included?'Zahrnuto':'Nezahrnuto'}<br>Platnost: ${fmt(rule.validFrom)} – ${fmt(rule.validTo)}</small></span></label>`}).join('');box.innerHTML=`<details class="lease-section"><summary>Služby zahrnované do vyúčtování</summary><p class="service-note187">Zobrazují se jen aktivní služby nemovitosti. Přepínačem určíte zahrnutí pro tento nájemní vztah; metoda a období se spravují v Servisu.</p><div class="feature-list150">${cards||'<div class="item">Pro tuto nemovitost nejsou nastaveny žádné aktivní služby.</div>'}</div></details>`;};


/* v1.9.6 */
const SUPPORTED_SERVICES196=['water','heating','electricity','commonHeating','commonLighting','cleaning','elevator','waste','septic','otherCommon'];
async function createDefaultServices196(propertyId){const existing=(await all('propertyServices')).filter(x=>Number(x.propertyId)===Number(propertyId)),rules=await allocationRulesAll156(),year=new Date().getFullYear(),now=new Date().toISOString();for(const type of SUPPORTED_SERVICES196){const meta=svcMeta150[type];if(!meta)continue;const active=['water','heating'].includes(type);if(!existing.some(x=>x.serviceType===type))await put('propertyServices',{uuid:uid(),propertyId,serviceType:type,serviceName:meta.name,active,defaultIncluded:active,allocationMethod:meta.method,unitSharePercent:0,areaSharePercent:100,note:'',createdAt:now,updatedAt:now});if(!rules.some(x=>Number(x.propertyId)===Number(propertyId)&&x.serviceType===type))await allocationRulePut156({uuid:uid(),propertyId,serviceType:type,method:meta.method,validFrom:`${year}-01-01`,validTo:'',basis:'Písemné ujednání',active,note:'Výchozí pravidlo. Upravte podle dohody pro nemovitost.',createdAt:now,updatedAt:now})}}
const saveBase196=save;save=async function(e){const fresh=S.form?.t==='property'&&!S.form?.id,before=fresh?new Set((await all('properties')).map(x=>Number(x.id))):null,res=await saveBase196(e);if(fresh){const created=(await all('properties')).find(x=>!before.has(Number(x.id)));if(created)await createDefaultServices196(created.id)}return res};
const serviceBase196=service;service=async function(){await serviceBase196();const propertyId=window.serviceOpenProperty196;window.serviceOpenProperty196=null;if(!propertyId)return;const group=document.querySelector(`#rulePropertyGroups173 > .rule-property173[data-order-id="${propertyId}"]`);if(group){const section=group.closest('details.service-section');if(section)section.open=true;group.open=true;requestAnimationFrame(()=>group.scrollIntoView({block:'start'}))}};
const editRuleBase196=editRule155;editRule155=async function(id=null){const res=await editRuleBase196(id),b=$('#featureRuleDelete196');if(b){b.classList.toggle('hidden',!id);b.dataset.ruleId=id||''}return res};
document.addEventListener('click',async e=>{const b=e.target.closest('#featureRuleDelete196');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const id=Number(b.dataset.ruleId);if(!id)return;const rule=await allocationRuleGet156(id);if(!confirm('Opravdu smazat pravidlo?'))return;window.serviceOpenProperty196=rule?.propertyId||null;await allocationRuleDelete156(id);$('#featureDialog150').close();await service();toast('Pravidlo bylo smazáno')},true);
$('#featureDialog150')?.addEventListener('close',()=>{const b=$('#featureRuleDelete196');if(b){b.classList.add('hidden');b.dataset.ruleId=''}},true);


/* v1.10.0: vyuctovani jednotlivych najmu */

// v1.11.17: allocate each unit/service total only once across dated lease segments.
function splitUnitSegments117(row,method){
 const parts=row.details||[];
 if(!parts.length)return [];
 const weights=parts.map(d=>Math.max(0,Number((parts.every(p=>Number(p.weight)===1)?d.days:d.weight))||0));
 const sum=weights.reduce((a,b)=>a+b,0);
 if(!sum)return [];
 const exact=weights.map(w=>row.cents*w/sum),floor=exact.map(v=>Math.floor(v));
 let rest=row.cents-floor.reduce((a,b)=>a+b,0);
 const order=exact.map((v,i)=>({i,rem:v-floor[i]})).sort((a,b)=>b.rem-a.rem||a.i-b.i);
 for(let i=0;i<rest;i++)floor[order[i%order.length].i]++;
 return parts.map((d,i)=>({...d,cents:floor[i]}));
}
function leaseServiceShares117(service,lease){
 const row=(service.rows||[]).find(x=>Number(x.unit?.id)===Number(lease.unitId));
 if(!row||!row.cents)return null;
 const segments=splitUnitSegments117(row,service.method);
 if(!segments.length)return null;
 const selected=segments.filter(d=>Number(d.lease?.id)===Number(lease.id));
 const amount=selected.reduce((a,d)=>a+d.cents,0);
 if(!amount)return null;
 return {serviceType:service.type||service.serviceType,name:service.name,cents:amount,method:service.method,
 periodFrom:selected.reduce((v,d)=>!v||d.from<v?d.from:v,''),periodTo:selected.reduce((v,d)=>!v||d.to>v?d.to:v,''),
 detail:selected.map(d=>`${fmt(d.from)} – ${fmt(d.to)}: ${d.detail} (${moneyCents(d.cents)})`).join('; ')};
}
// v1.11.24: transfer-level reconciliation; source calculation180 is untouched.
function dayCount1124(a,b){if(!a||!b||a>b)return 0;return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000)+1}
function splitCents1124(total,weights){const sum=weights.reduce((a,b)=>a+b,0);if(!sum)return weights.map(()=>0);const raw=weights.map(w=>total*w/sum),base=raw.map(Math.floor);let rem=total-base.reduce((a,b)=>a+b,0);const order=raw.map((v,i)=>({i,r:v-base[i]})).sort((a,b)=>b.r-a.r||a.i-b.i);for(let i=0;i<rem;i++)base[order[i%order.length].i]++;return base}
function reconciledLeaseRows1124(calc,leases,periodFrom,periodTo){const result=new Map(leases.map(l=>[Number(l.id),[]]));let unassigned=0;
 for(const service of calc.services||[])for(const row of service.rows||[]){const unitId=Number(row.unit?.id),cents=Number(row.cents)||0;if(!cents)continue;
  const relevant=leases.filter(l=>Number(l.unitId)===unitId).map(l=>({lease:l,from:[periodFrom,l.startDate||periodFrom].sort().at(-1),to:[periodTo,l.endDate||periodTo].sort()[0]})).filter(v=>v.from<=v.to).sort((a,b)=>a.from.localeCompare(b.from)||Number(a.lease.id)-Number(b.lease.id));
  if(!relevant.length){unassigned+=cents;continue}
  // Prefer already validated dated segments from the original allocation if they reconcile exactly.
  const segments=splitUnitSegments117(row,service.method),segIds=new Set(segments.map(x=>Number(x.lease?.id))),segTotal=segments.reduce((a,x)=>a+(Number(x.cents)||0),0);
  const valid=segments.length>0&&segTotal===cents&&segments.every(x=>segIds.has(Number(x.lease?.id))&&relevant.some(v=>Number(v.lease.id)===Number(x.lease?.id)&&x.from>=v.from&&x.to<=v.to));
  let shares;
  if(valid){shares=relevant.map(v=>segments.filter(x=>Number(x.lease?.id)===Number(v.lease.id)).reduce((a,x)=>a+x.cents,0))}
  else{const weights=relevant.map(v=>dayCount1124(v.from,v.to));shares=splitCents1124(cents,weights)}
  relevant.forEach((v,i)=>{
   if(!shares[i])return;
   // Source invoice's prorated period, not the entire property settlement year.
   const sourceFrom=service.pr?.from||service.inv?.periodFrom||periodFrom;
   const sourceTo=service.pr?.to||service.inv?.periodTo||periodTo;
   const selected=valid?segments.filter(d=>Number(d.lease?.id)===Number(v.lease.id)&&Number(d.cents)>0):[];
   const actualFrom=[v.from,sourceFrom].sort().at(-1);
   const actualTo=[v.to,sourceTo].sort()[0];
   const dated=selected.map(d=>`${fmt(d.from)} – ${fmt(d.to)}: ${d.detail||'podklad neuveden'} (${moneyCents(d.cents)})`).join('; ');
   const detail=valid&&dated?dated:`${fmt(actualFrom)} – ${fmt(actualTo)}: rozdělení nákladů jednotky podle délky navazujících nájmů (${moneyCents(shares[i])})`;
   result.get(Number(v.lease.id)).push({serviceType:service.type||service.serviceType,name:service.name,method:service.method,cents:shares[i],periodFrom:actualFrom<=actualTo?actualFrom:v.from,periodTo:actualFrom<=actualTo?actualTo:v.to,detail});
  });
 }
 return {result,unassigned}}
async function createLeaseSettlements110(){
 const ps=currentSettlement150;if(!ps)return alert('Vyúčtování nemovitosti není otevřené.');
 const calc=await setting('calculation180:'+ps.id);if(!calc||calc.errors?.length)return alert('Nejprve proveďte výpočet bez blokujících chyb.');
 const leases=(await all('leases')).filter(l=>Number(l.propertyId)===Number(ps.propertyId)&&(!l.startDate||l.startDate<=ps.periodTo)&&(!l.endDate||l.endDate>=ps.periodFrom));
 const payments=await all('monthlyPayments'),existing=await all('settlements'),items=await all('settlementItems');const transfer1124=reconciledLeaseRows1124(calc,leases,ps.periodFrom,ps.periodTo);
 let plans=[];
 for(const lease of leases){
  let serviceRows=[];
  serviceRows=transfer1124.result.get(Number(lease.id))||[]
  if(!serviceRows.length)continue;
  let costs=serviceRows.reduce((a,x)=>a+x.cents,0),adv=payments.filter(x=>Number(x.leaseId)===Number(lease.id)&&x.dueDate>=ps.periodFrom&&x.dueDate<=ps.periodTo).reduce((a,x)=>a+(x.servicesPaidCents||0),0),old=existing.find(x=>Number(x.sourcePropertySettlementId)===Number(ps.id)&&Number(x.leaseId)===Number(lease.id));
  if(old&&old.status!=='Rozpracované'){alert('Některé vyúčtování je již uzavřené a nelze je automaticky aktualizovat.');return}
  plans.push({lease,serviceRows,costs,adv,old});
 }
 if(!plans.length)return alert('Výpočet neobsahuje náklady přiřaditelné nájemním vztahům.');const transferred1124=plans.reduce((a,x)=>a+x.costs,0);if(transferred1124!==Number(calc.totalCents)||transfer1124.unassigned){alert('Přenos nákladů byl bezpečně zastaven: součet nájmů neodpovídá nákladům nemovitosti. Rozdíl '+moneyCents(Number(calc.totalCents)-transferred1124)+'. Uložená vyúčtování nebyla změněna.');return}
 let updates=plans.filter(x=>x.old).length,msg=`Vytvořit vyúčtování nájmů za období ${fmt(ps.periodFrom)} – ${fmt(ps.periodTo)}?\n\nPočet nájmů: ${plans.length}`+(updates?`\nAktualizovaných rozpracovaných: ${updates}`:'');if(!confirm(msg))return;
 for(const p of plans){let diff=p.adv-p.costs,now=new Date().toISOString(),x={...(p.old||{}),uuid:p.old?.uuid||uid(),leaseId:p.lease.id,propertyId:p.lease.propertyId,unitId:p.lease.unitId,sourcePropertySettlementId:ps.id,periodFrom:[ps.periodFrom,p.lease.startDate||ps.periodFrom].sort().at(-1),periodTo:[ps.periodTo,p.lease.endDate||ps.periodTo].sort()[0],settlementDate:today(),dueDate:p.old?.dueDate||'',calculatedAdvancesCents:p.adv,officialAdvancesCents:p.adv,actualCostsCents:p.costs,differenceCents:diff,resultType:diff>0?'Přeplatek':diff<0?'Nedoplatek':'Vyrovnáno',status:'Rozpracované',note:p.old?.note||'',createdAt:p.old?.createdAt||now,updatedAt:now};if(!p.old)delete x.id;let sid=await put('settlements',x);for(const it of items.filter(i=>Number(i.settlementId)===Number(sid)))await del('settlementItems',it.id);for(const s of p.serviceRows)await put('settlementItems',{uuid:uid(),settlementId:sid,sourcePropertySettlementId:ps.id,serviceType:s.serviceType,serviceName:s.name,periodFrom:s.periodFrom,periodTo:s.periodTo,method:s.method,detail:s.detail,actualCostsCents:s.cents,createdAt:now,updatedAt:now});if(x.reviewRequired1122){x.reviewRequired1122=false;x.reviewNote1122='';x.reviewResolvedAt1135=now;await put('settlements',x)}
 }
 for(const p of plans){const s=(await all('settlements')).find(x=>Number(x.sourcePropertySettlementId)===Number(ps.id)&&Number(x.leaseId)===Number(p.lease.id));if(s)await setting('paymentReview106:'+s.id,false)}if(ps.reviewRequired1122){ps.reviewRequired1122=false;ps.reviewNote1122='';await put('propertySettlements',ps)}toast(`Vyúčtování nájmů vytvořeno: ${plans.length}`);renderCalculationBase110(calc);await renderLeaseSettlementSummary110(calc,ps);$('#settlementCalculation180 .lease-summary110')?.scrollIntoView({behavior:'smooth',block:'start'})
}
async function renderLeaseSettlementSummary110(calc,ps){let host=$('#settlementCalculation180');if(!host)return;host.querySelectorAll('.lease-summary110').forEach(x=>x.remove());const renderToken11118=(host.dataset.leaseSummaryToken11118=String((Number(host.dataset.leaseSummaryToken11118)||0)+1));let rows=(await all('settlements')).filter(x=>Number(x.sourcePropertySettlementId)===Number(ps.id)),units=await all('units'),leases=await all('leases'),links=await all('leaseTenants'),people=await all('people');if(!rows.length)return;const byUnitName11116=new Intl.Collator('cs-CZ',{numeric:true,sensitivity:'base'});rows.sort((a,b)=>{const an=units.find(u=>Number(u.id)===Number(a.unitId))?.name||'',bn=units.find(u=>Number(u.id)===Number(b.unitId))?.name||'';return byUnitName11116.compare(an,bn)||Number(a.unitId)-Number(b.unitId)||Number(a.leaseId)-Number(b.leaseId)});let total=rows.reduce((a,x)=>a+x.actualCostsCents,0),html=rows.map(x=>{let u=units.find(q=>Number(q.id)===Number(x.unitId)),l=leases.find(q=>Number(q.id)===Number(x.leaseId)),pe=l?validLeasePeople(l.id,links,people)[0]?.person:null;return `<article class="lease-result110"><div><b>${E(u?.name||'Jednotka')}</b><small>${E(pe?[pe.firstName,pe.lastName].filter(Boolean).join(' '):'Nájemník neuveden')}</small><small class="lease-period1131">Období nájmu: ${E(fmt([l?.startDate,ps.periodFrom].filter(Boolean).sort().at(-1)||''))} – ${E(fmt([l?.endDate,ps.periodTo].filter(Boolean).sort()[0]||''))}</small></div><span>Zálohy ${moneyCents(x.officialAdvancesCents)}<br>Náklady ${moneyCents(x.actualCostsCents)}</span><strong class="${x.resultType==='Nedoplatek'?'negative':'positive'}">${E(x.resultType)} ${moneyCents(Math.abs(x.differenceCents))}</strong></article>`}).join('');if(host.dataset.leaseSummaryToken11118!==renderToken11118)return;host.querySelectorAll('.lease-summary110').forEach(x=>x.remove());host.insertAdjacentHTML('beforeend',`<section class="lease-summary110"><h3>Vyúčtování nájmů</h3>${html}<div class="lease-check110"><span>Náklady nemovitosti: <b>${moneyCents(calc.totalCents)}</b></span><span>Přeneseno do nájmů: <b>${moneyCents(total)}</b></span><span>Rozdíl: <b>${moneyCents(calc.totalCents-total)}</b></span></div></section>`)}
document.addEventListener('click',e=>{let b=e.target.closest('[data-create-lease-settlements110]');if(b){e.preventDefault();createLeaseSettlements110()}},true);
const renderCalculationBase110=renderCalculation180;renderCalculation180=function(r){renderCalculationBase110(r);if(currentSettlement150)renderLeaseSettlementSummary110(r,currentSettlement150)};


/* v1.10.2: read-only lease settlement breakdown; no calculations or database writes. */
const openSettlementBase1102=openSettlement;
openSettlement=async function(id=null){
  await openSettlementBase1102(id);
  const box=$('#leaseServiceBreakdown1102');
  if(!box)return;
  box.replaceChildren();
  box.hidden=!id;
  if(!id)return;
  const heading=document.createElement('h3');
  heading.textContent='Rozpis služeb';
  box.append(heading);
  try{
    const settlement=await get('settlements',Number(id));
    if(!settlement){const warning=document.createElement('p');warning.className='lease-breakdown-warning1102';warning.textContent='Vyúčtování nebylo nalezeno.';box.append(warning);return;}
    const items=(await all('settlementItems')).filter(x=>String(x.settlementId)===String(settlement.id));
    if(settlement.sourcePropertySettlementId!=null && settlement.sourcePropertySettlementId!==''){
      const source=await get('propertySettlements',Number(settlement.sourcePropertySettlementId));
      const origin=document.createElement('p');origin.className='lease-source1101';
      origin.textContent='Zdrojové vyúčtování nemovitosti: '+(source?.title||source?.name||'záznam č. '+settlement.sourcePropertySettlementId);
      box.append(origin);
    }else{
      const notice=document.createElement('p');notice.className='lease-breakdown-warning1102';notice.textContent='Zdrojové vyúčtování nemovitosti není uvedeno.';box.append(notice);
    }
    if(!items.length){const warning=document.createElement('p');warning.className='lease-breakdown-warning1102';warning.textContent='U tohoto vyúčtování nejsou uložené položky služeb. Nic nebylo automaticky vytvořeno.';box.append(warning);return;}
    for(const item of items){
      const section=document.createElement('section');section.className='lease-service-item1101';
      const head=document.createElement('div');head.className='lease-service-head1101';
      const name=document.createElement('strong');name.textContent=item.serviceName||ruleServiceName155(item.serviceType||'')||'Služba';
      const amount=document.createElement('b');amount.textContent=moneyCents(Number(item.actualCostsCents)||0);
      head.append(name,amount);section.append(head);
      for(const line of [
        'Období: '+(item.periodFrom?fmt(item.periodFrom):'neuvedeno')+' – '+(item.periodTo?fmt(item.periodTo):'neuvedeno'),
        'Metoda: '+(item.method||'neuvedena'),
        'Podklad: '+(item.detail||'neuveden')
      ]){const row=document.createElement('p');row.textContent=line;section.append(row);}
      box.append(section);
    }
    const sum=items.reduce((n,x)=>n+(Number(x.actualCostsCents)||0),0);
    const total=document.createElement('p');total.className='lease-breakdown-total1101';
    total.textContent='Součet služeb: '+moneyCents(sum);
    box.append(total);
    if(sum!==Number(settlement.actualCostsCents||0)){
      const warning=document.createElement('p');warning.className='lease-breakdown-warning1102';
      warning.textContent='Upozornění: součet uložených položek se liší od skutečných nákladů vyúčtování.';box.append(warning);
    }
  }catch(error){
    console.error('Rozpis služeb 1.10.2:',error);
    const warning=document.createElement('p');warning.className='lease-breakdown-warning1102';warning.textContent='Rozpis služeb se nepodařilo načíst. Uložené údaje nebyly změněny.';box.append(warning);
  }
};


/* v1.10.4: bulk operations only for explicitly selected monthly payments of one lease. */
const bulk104={lease:null,active:false,ids:new Set()};
const renderPaymentsBase104=renderPayments;
renderPayments=async function(lease){
  if(bulk104.lease!==String(lease.id)){bulk104.lease=String(lease.id);bulk104.active=false;bulk104.ids.clear()}
  await renderPaymentsBase104(lease);
  const list=$('#paymentList'),tools=$('#bulkTools104'),toggle=$('#bulkToggle104');
  if(!list||!tools)return;
  const rows=[...list.querySelectorAll('.payment-row[data-payment]')];
  const available=new Set(rows.map(r=>String(r.dataset.payment)));
  for(const id of bulk104.ids)if(!available.has(id))bulk104.ids.delete(id);
  tools.hidden=!bulk104.active;toggle.textContent=bulk104.active?'Ukončit výběr':'Vybrat předpisy';
  for(const row of rows){
    row.classList.toggle('bulk-selecting104',bulk104.active);
    if(!bulk104.active)continue;
    const id=String(row.dataset.payment),label=document.createElement('label');label.className='bulk-choice104';
    const input=document.createElement('input');input.type='checkbox';input.className='bulk-check104';input.value=id;input.checked=bulk104.ids.has(id);input.setAttribute('aria-label','Vybrat předpis '+(row.querySelector('h3')?.textContent||id));
    label.append(input);row.prepend(label);row.classList.toggle('bulk-chosen104',input.checked);
  }
  bulkSync104();
};
function bulkSync104(){
 const count=bulk104.ids.size,el=$('#bulkCount104');if(el)el.textContent='Vybráno: '+count;
 for(const id of ['bulkEdit104','bulkPay104']){let b=$('#'+id);if(b)b.disabled=!count}
}
function bulkExit104(){bulk104.active=false;bulk104.ids.clear();const list=$('#paymentList');if(list){for(const row of list.querySelectorAll('.payment-row')){row.classList.remove('bulk-selecting104','bulk-chosen104');row.querySelector('.bulk-choice104')?.remove()}}$('#bulkTools104').hidden=true;$('#bulkToggle104').textContent='Vybrat předpisy';bulkSync104()}
async function bulkOpen104(kind){
 if(!bulk104.ids.size||!S.l||bulk104.lease!==String(S.l))return;
 const form=$('#bulkForm104');form.reset();form.elements.kind.value=kind;
 $('#bulkTitle104').textContent=kind==='edit'?'Hromadná úprava předpisů':'Hromadné označení úhrad';
 $('#bulkEditFields104').hidden=kind!=='edit';$('#bulkPayFields104').hidden=kind!=='pay';
 form.elements.paidDate.value=today();
 $('#bulkSelected104').textContent='Vybrané předpisy: '+bulk104.ids.size;
 $('#bulkDialog104').showModal();
}
function bulkMoney104(value){
 if(!/^\d+(?:[.,]\d{1,2})?$/.test(value.trim()))throw Error('Zadej platnou nezápornou částku, maximálně na dvě desetinná místa.');
 const n=Number(value.replace(',','.'));if(!Number.isSafeInteger(Math.round(n*100))||n>1e10)throw Error('Částka je příliš vysoká.');return Math.round(n*100);
}
async function bulkSave104(e){
 e.preventDefault();const form=e.currentTarget,kind=form.elements.kind.value,ids=[...bulk104.ids];
 if(!ids.length||!S.l||bulk104.lease!==String(S.l))return;
 const changes={};let payChoice='';
 try{
 if(kind==='edit'){
  if(form.elements.useRent.checked)changes.rentPrescribedCents=bulkMoney104(form.elements.rent.value);
  if(form.elements.useServices.checked)changes.servicesPrescribedCents=bulkMoney104(form.elements.services.value);
  if(form.elements.useDue.checked){const d=form.elements.dueDate.value;if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||Number.isNaN(Date.parse(d)))throw Error('Vyber platné datum splatnosti.');changes.dueDate=d}
  if(!Object.keys(changes).length)throw Error('Označ alespoň jedno pole, které chceš změnit.');
 }else{
  payChoice=form.elements.payChoice.value;
  if(!['rent','services','both'].includes(payChoice))throw Error('Vyber, co označit jako zaplacené.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(form.elements.paidDate.value))throw Error('Vyber datum úhrady.');
 }
 const records=await all('monthlyPayments');const chosen=ids.map(id=>records.find(x=>String(x.id)===id&&String(x.leaseId)===String(S.l)));
 if(chosen.some(x=>!x))throw Error('Některý předpis už neexistuje nebo nepatří k tomuto nájmu.');
 const overlaps=kind==='pay'?chosen.filter(x=>(payChoice!=='services'&&(Number(x.rentPaidCents)||0)>0)||(payChoice!=='rent'&&(Number(x.servicesPaidCents)||0)>0)):[];
 let message='Upravit '+ids.length+' vybraných předpisů?';
 if(kind==='pay')message='Označit úhrady u '+ids.length+' vybraných předpisů?'+(overlaps.length?'\nPOZOR: '+overlaps.length+' předpisů již obsahuje úhradu ve vybrané kategorii. Potvrzením bude tato částka nahrazena předepsanou částkou.':'');
 if(kind==='edit'&&chosen.some(x=>Number(x.paidCents)>0))message+='\nNěkteré předpisy mají již evidované úhrady. Zaplacené částky se nezmění.';
 if(!confirm(message))return;
 const now=new Date().toISOString(),updated=chosen.map(old=>{
  const x={...old};
  if(kind==='edit'){
   Object.assign(x,changes);
   x.totalPrescribedCents=(Number(x.rentPrescribedCents)||0)+(Number(x.servicesPrescribedCents)||0)+(Number(x.otherPrescribedCents)||0);
   if(changes.dueDate)x.dueDaySnapshot=Number(changes.dueDate.slice(-2));
  }else{
   if(payChoice!=='services')x.rentPaidCents=Number(x.rentPrescribedCents)||0;
   if(payChoice!=='rent')x.servicesPaidCents=Number(x.servicesPrescribedCents)||0;
   x.paidCents=(Number(x.rentPaidCents)||0)+(Number(x.servicesPaidCents)||0);
   x.paidDate=form.elements.paidDate.value;
  }
  x.status=paymentStatus(x);x.updatedAt=now;return x;
 });
 // One IndexedDB transaction: all selected records commit together, or none.
 await new Promise((resolve,reject)=>{
  const tx=db.transaction('monthlyPayments','readwrite'),store=tx.objectStore('monthlyPayments');
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||Error('Zápis se nezdařil'));tx.onabort=()=>reject(tx.error||Error('Zápis byl zrušen'));
  for(const x of updated)store.put(x);
 });
 for(let i=0;i<updated.length;i++)await markPaymentReview106(chosen[i],updated[i]);
 $('#bulkDialog104').close();bulkExit104();toast('Upraveno předpisů: '+updated.length);
 const lease=await get('leases',S.l);if(lease)await renderPayments(lease);
 }catch(error){alert(error.message||'Hromadná operace se nezdařila.');console.error('Hromadné předpisy:',error)}
}
$('#bulkToggle104').addEventListener('click',()=>{if(!S.l)return;if(bulk104.lease!==String(S.l)){bulk104.lease=String(S.l);bulk104.ids.clear()}if(bulk104.active){bulkExit104()}else{bulk104.active=true;$('#bulkTools104').hidden=false;for(const row of $('#paymentList').querySelectorAll('.payment-row[data-payment]')){row.classList.add('bulk-selecting104');const label=document.createElement('label');label.className='bulk-choice104';const input=document.createElement('input');input.type='checkbox';input.className='bulk-check104';input.value=row.dataset.payment;input.setAttribute('aria-label','Vybrat předpis '+(row.querySelector('h3')?.textContent||''));label.append(input);row.prepend(label)}$('#bulkToggle104').textContent='Ukončit výběr';bulkSync104()}});
$('#bulkAll104').addEventListener('click',()=>{for(const input of $$('.bulk-check104')){input.checked=true;bulk104.ids.add(input.value);input.closest('.payment-row').classList.add('bulk-chosen104')}bulkSync104()});
$('#bulkNone104').addEventListener('click',()=>{bulk104.ids.clear();for(const input of $$('.bulk-check104')){input.checked=false;input.closest('.payment-row').classList.remove('bulk-chosen104')}bulkSync104()});
$('#bulkEdit104').addEventListener('click',()=>bulkOpen104('edit'));
$('#bulkPay104').addEventListener('click',()=>bulkOpen104('pay'));
$('#bulkForm104').addEventListener('submit',bulkSave104);
$('#bulkCancel104').addEventListener('click',()=>$('#bulkDialog104').close());
$('#bulkDialog104').addEventListener('close',()=>{});
document.addEventListener('change',e=>{if(!e.target.matches('.bulk-check104'))return;const input=e.target;if(input.checked)bulk104.ids.add(input.value);else bulk104.ids.delete(input.value);input.closest('.payment-row')?.classList.toggle('bulk-chosen104',input.checked);bulkSync104()},true);
document.addEventListener('click',e=>{if(!bulk104.active)return;const row=e.target.closest('.payment-row[data-payment]');if(!row||!row.closest('#paymentList'))return;if(e.target.matches('input.bulk-check104')){e.stopImmediatePropagation();return}e.preventDefault();e.stopImmediatePropagation();const input=row.querySelector('input.bulk-check104');if(input){input.checked=!input.checked;input.dispatchEvent(new Event('change',{bubbles:true}))}},true);

/* v1.10.6: persist review requirement for prescribed changes; compare actual paid advances independently. */
async function markPaymentReview106(oldRow,newRow){
 if(!newRow||!oldRow?.id)return;
 const prescribedChanged=Number(oldRow.servicesPrescribedCents||0)!==Number(newRow.servicesPrescribedCents||0);
 const paidChanged=Number(oldRow.servicesPaidCents||0)!==Number(newRow.servicesPaidCents||0);
 const dateChanged=oldRow.dueDate!==newRow.dueDate;
 if(!prescribedChanged&&!paidChanged&&!dateChanged)return;
 const linked=(await all('settlements')).filter(s=>String(s.leaseId)===String(newRow.leaseId)&&s.sourcePropertySettlementId!=null);
 for(const s of linked){
  const inside=d=>!!d&&d>=s.periodFrom&&d<=s.periodTo;
  if(!inside(oldRow.dueDate)&&!inside(newRow.dueDate))continue;
  await setting('paymentReview106:'+s.id,true);
 }
}
const renderPaymentsBase106=renderPayments;
renderPayments=async function(lease){
 await renderPaymentsBase106(lease);
 const host=$('#settlementStale105');if(!host)return;
 host.replaceChildren();host.hidden=true;
 try{
  const [settlements,payments]=await Promise.all([all('settlements'),all('monthlyPayments')]);
  const linked=settlements.filter(s=>String(s.leaseId)===String(lease.id)&&s.sourcePropertySettlementId!=null);
  const warnings=[];
  for(const s of linked){
   if(!s.periodFrom||!s.periodTo)continue;
   const paid=payments.filter(x=>String(x.leaseId)===String(lease.id)&&x.dueDate>=s.periodFrom&&x.dueDate<=s.periodTo).reduce((n,x)=>n+(Number(x.servicesPaidCents)||0),0);
   const saved=Number(s.calculatedAdvancesCents??s.officialAdvancesCents);
   const mismatch=Number.isFinite(saved)&&paid!==saved;
   const review=await setting('paymentReview106:'+s.id)===true;
   if(mismatch||review)warnings.push({s,paid,saved,mismatch});
  }
  if(!warnings.length)return;
  const serious=warnings.some(x=>x.mismatch);
  host.classList.toggle('settlement-stale-critical106',serious);
  const title=document.createElement('strong');title.textContent=serious?'⚠ Aktualizujte vyúčtování':'⚠ Zkontrolujte vyúčtování';host.append(title);
  const note=document.createElement('p');note.textContent=serious?'Zaplacené zálohy se liší od uloženého vyúčtování.':'Byly upraveny předpisy nebo datum splatnosti. Zkontroluj návaznost na vyúčtování.';host.append(note);
  const ul=document.createElement('ul');
  for(const w of warnings){const li=document.createElement('li');li.textContent=fmt(w.s.periodFrom)+' – '+fmt(w.s.periodTo)+(w.mismatch?': ve vyúčtování '+moneyCents(w.saved)+', nyní zaplaceno '+moneyCents(w.paid):': kontrola změněného předpisu');ul.append(li)}host.append(ul);
  const help=document.createElement('p');help.textContent='Pro aktualizaci otevři vyúčtování nemovitosti a použij „Vytvořit vyúčtování nájmů“. Výpočty se nespouštějí automaticky.';host.append(help);host.hidden=false;
 }catch(error){console.warn('Kontrola změn plateb:',error)}
};

/* v1.11.0: export saved deadlines as iCalendar files; no calendar-account permissions or DB writes. */
const icsEscape1110=value=>String(value??'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
function icsFold1110(line){
 let lines=[],part='',length=0;
 for(const char of line){const bytes=new TextEncoder().encode(char).length;
  if(length+bytes>75){lines.push(part);part=' ';length=1}
  part+=char;length+=bytes;
 }
 lines.push(part);return lines.join('\r\n');
}
function icsDate1110(date){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(String(date||'')))return null;
 const [y,m,d]=date.split('-').map(Number),check=new Date(Date.UTC(y,m-1,d));
 if(check.getUTCFullYear()!==y||check.getUTCMonth()!==m-1||check.getUTCDate()!==d)return null;
 const next=new Date(check.getTime()+86400000);
 return [date.replace(/-/g,''),next.toISOString().slice(0,10).replace(/-/g,'')];
}
function icsEvent1110(row,reminder,stamp){
 const dates=icsDate1110(row.date);if(!dates)return null;
 const description=['Typ: '+(row.type||'neuveden'),'Stav: '+(row.status||'Plánovaný'),row.note||''].filter(Boolean).join('\n');
 const uid='deadline-'+String(row.uuid||row.id).replace(/[^a-zA-Z0-9_-]/g,'-')+'@sprava-nemovitosti.local';
 const lines=['BEGIN:VEVENT','UID:'+uid,'DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+dates[0],
  'DTEND;VALUE=DATE:'+dates[1],'SUMMARY:'+icsEscape1110(row.name||'Termín'),
  'DESCRIPTION:'+icsEscape1110(description),'TRANSP:TRANSPARENT'];
 if(reminder>0){lines.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEscape1110(row.name||'Termín'),
  'TRIGGER:-P'+reminder+'D','END:VALARM')}
 lines.push('END:VEVENT');return lines;
}
async function exportDeadlines1110(id=null){
 try{
  const reminder=Number($('#deadlineReminder1110')?.value??1);
  const rows=(await all('deadlines')).filter(x=>id===null||String(x.id)===String(id));
  if(!rows.length){alert('Nejsou k dispozici žádné termíny.');return}
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const events=rows.map(x=>icsEvent1110(x,reminder,stamp)).filter(Boolean);
  if(!events.length){alert('Termíny nemají platné datum.');return}
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sprava nemovitosti//Terminy 1.11.0//CS',
   'CALSCALE:GREGORIAN','METHOD:PUBLISH',...events.flat(),'END:VCALENDAR'];
  const data=lines.map(icsFold1110).join('\r\n')+'\r\n';
  const blob=new Blob([data],{type:'text/calendar;charset=utf-8'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=id===null?'sprava-nemovitosti-terminy.ics':'termin-'+id+'.ics';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  toast('Soubor kalendáře připraven: '+events.length+' termínů');
 }catch(error){console.error('Export kalendáře:',error);alert('Export termínů se nepodařil.')}
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-export-deadline1110],#exportAllDeadlines1110');
 if(!button)return;
 event.preventDefault();event.stopImmediatePropagation();
 exportDeadlines1110(button.id==='exportAllDeadlines1110'?null:button.dataset.exportDeadline1110);
},true);

/* v1.11.2: save overview horizon without changing deadlines or calendar export */
/* v1.11.4: explicit confirmed save with read-back */
const upcomingInput1113=$('#upcomingDays1112');
let upcomingSave1113=Promise.resolve();
async function saveUpcoming1114(){
 const raw=upcomingInput1113.value.trim(),value=Number(raw),msg=$('#upcomingSaved1113');
 if(raw===''||!Number.isInteger(value)||value<0||value>90){
  if(msg)msg.textContent='Zadej celé číslo 0–90';return;
 }
 if(msg)msg.textContent='Ukládám…';
 upcomingSave1113=upcomingSave1113.catch(()=>{}).then(async()=>{
  await setting('upcomingDays1112',value);
  const stored=await setting('upcomingDays1112');
  if(Number(stored)!==value)throw Error('Uložená hodnota nesouhlasí');
  if(msg)msg.textContent='Uloženo: '+value+' dní';
 });
 try{await upcomingSave1113}catch(error){console.error('Interval termínů:',error);if(msg)msg.textContent='Uložení selhalo';}
}
$('#saveUpcoming1114').addEventListener('click',saveUpcoming1114);
upcomingInput1113.addEventListener('change',()=>{const msg=$('#upcomingSaved1113');if(msg)msg.textContent='Neuložená změna';});

/* v1.11.7: Read-only printable PDF of saved lease settlement. No recalculation. */
function pdfMoney117(c){return (Number(c||0)/100).toLocaleString('cs-CZ',{minimumFractionDigits:2,maximumFractionDigits:2})+' Kč'}
function pdfSafe117(v){return E(v==null?'':String(v))}
async function pdfSettlement117(id,win){
 try{
 const x=await get('settlements',Number(id));if(!x)throw Error('Vyúčtování nenalezeno');
 const l=await get('leases',Number(x.leaseId)),u=l&&await get('units',Number(l.unitId)),p=u&&await get('properties',Number(u.propertyId));
 const links=await all('leaseTenants'),people=await all('people');
 const matches=validLeasePeople(l.id,links,people),person=matches[0]?.person;
 const rows=(await all('settlementItems')).filter(r=>Number(r.settlementId)===Number(x.id));
 const table=rows.length?rows.map(r=>`<tr><td>${pdfSafe117(r.serviceName||r.serviceType||'Služba')}<small>${pdfSafe117(r.method||'')} ${pdfSafe117(r.detail||'')}</small></td><td>${pdfSafe117(fmt(r.periodFrom||x.periodFrom))} – ${pdfSafe117(fmt(r.periodTo||x.periodTo))}</td><td class="num">${pdfMoney117(r.actualCostsCents)}</td></tr>`).join(''):'<tr><td colspan="3">Rozpis jednotlivých služeb není uložen. Před předáním vyúčtování jej doplňte.</td></tr>';
 const name=person?[person.firstName,person.lastName].filter(Boolean).join(' '):'Nájemník neuveden';
 const cost=Number(x.actualCostsCents||0),advance=Number(x.officialAdvancesCents||0),difference=Number(x.differenceCents??(advance-cost));
 const result=difference>0?'Přeplatek':difference<0?'Nedoplatek':'Vyrovnáno';
 const owner=await ownerForSettlement1133(p?.id);const ownerLabel=owner?ownerName1131(owner):(p?.owner||'Vlastník nepřiřazen');const ownerLines=owner?[[owner.street,owner.postal,owner.city,owner.country].filter(Boolean).join(', '),owner.ico?'IČO: '+owner.ico:'',owner.dic?'DIČ: '+owner.dic:'',owner.account?'Účet: '+owner.account:'',owner.iban?'IBAN: '+owner.iban:'',[owner.phone,owner.email].filter(Boolean).join(' · ')].filter(Boolean):[];
 const content=`<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vyúčtování služeb ${pdfSafe117(x.id)}</title><style>
 @page{size:A4;margin:17mm 17mm 19mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#17233b;margin:0;font-size:11pt;line-height:1.45}h1{font-size:21pt;color:#1455a4;margin:0 0 6mm}h2{font-size:12pt;color:#1455a4;margin:8mm 0 3mm}p{margin:2mm 0}.muted{color:#52637b}.box{background:#eef4fd;border:1px solid #c9dcf4;border-radius:6px;padding:4mm;margin:5mm 0}.grid{display:grid;grid-template-columns:1fr 1fr;gap:6mm}table{border-collapse:collapse;width:100%;margin:3mm 0}th,td{padding:3mm 2mm;text-align:left;border-bottom:1px solid #dbe4f0;vertical-align:top}th{background:#eaf2fd;color:#153d72}.num{text-align:right;white-space:nowrap}small{display:block;color:#596b82;font-size:9pt}.total{font-size:13pt;font-weight:bold}.notice{border-left:3px solid #e4a33a;padding:2mm 3mm;color:#59441d;margin-top:7mm}footer{margin-top:12mm;border-top:1px solid #dbe4f0;padding-top:4mm;font-size:9pt;color:#64748b}.tools{position:sticky;top:0;background:#fff;padding:10px;border-bottom:1px solid #ddd;text-align:right}.tools button{padding:10px 18px;background:#1763bc;color:white;border:0;border-radius:6px;font-weight:bold}@media print{.tools{display:none}body{font-size:10pt}tr{break-inside:avoid}h2{break-after:avoid}}</style></head><body><div class="tools"><button onclick="window.print()">Tisk / Uložit jako PDF</button></div>
 <h1>Vyúčtování služeb</h1><p class="muted">Zúčtovací období: <b>${pdfSafe117(fmt(x.periodFrom))} – ${pdfSafe117(fmt(x.periodTo))}</b></p>
 <div class="grid"><div><h2>Poskytovatel služeb</h2><p>${pdfSafe117(ownerLabel)}</p><p>${pdfSafe117([p?.street,p?.city].filter(Boolean).join(', '))}</p></div><div><h2>Příjemce služeb</h2><p>${pdfSafe117(name)}</p><p>${pdfSafe117(person?.address||'')}</p></div></div>
 <div class="box"><b>Nemovitost:</b> ${pdfSafe117(p?.name||'Neuvedena')}<br><b>Jednotka:</b> ${pdfSafe117(u?.name||'Neuvedena')}<br><b>Adresa:</b> ${pdfSafe117([p?.street,p?.city].filter(Boolean).join(', '))}<br><b>Datum vyúčtování:</b> ${pdfSafe117(fmt(x.settlementDate))}<br><b>Splatnost:</b> ${pdfSafe117(fmt(x.dueDate))}</div>
 <h2>Rozpis skutečných nákladů</h2><table><thead><tr><th>Služba / způsob rozúčtování</th><th>Období</th><th class="num">Náklad</th></tr></thead><tbody>${table}</tbody></table>
 <h2>Vlastník / poskytovatel služeb</h2><p><strong>${pdfSafe117(ownerLabel)}</strong></p>${ownerLines.map(v=>`<p>${pdfSafe117(v)}</p>`).join('')}<h2>Souhrn vyúčtování</h2><table><tbody><tr><td>Skutečné náklady na služby</td><td class="num">${pdfMoney117(cost)}</td></tr><tr><td>Přijaté zálohy na služby</td><td class="num">${pdfMoney117(advance)}</td></tr><tr class="total"><td>${result}</td><td class="num">${pdfMoney117(Math.abs(difference))}</td></tr></tbody></table>
 ${x.note?`<h2>Poznámka</h2><p>${pdfSafe117(x.note)}</p>`:''}
 <div class="notice">Dokument je vytvořen z uloženého vyúčtování bez nového výpočtu. Před předáním zkontrolujte úplnost identifikačních údajů, rozpisu nákladů a platebních podmínek. Nejde o daňovou fakturu.</div>
 <footer>Správa nemovitostí · podklad pro vyúčtování služeb · záznam ${pdfSafe117(x.id)}</footer></body></html>`;
 // A real Blob URL is a stable document navigation, unlike Safari's transient about:blank document.write page.
 const blob=new Blob([content],{type:'text/html;charset=utf-8'});
 const url=URL.createObjectURL(blob);
 win.location.replace(url);
 // Keep the URL alive for the entire print session; never revoke it prematurely.

 }catch(error){console.error('PDF vyúčtování',error);win.document.body.textContent='Vyúčtování se nepodařilo připravit: '+error.message;}
}


/* v1.11.9: Direct PDF file, no print window or Safari print preview. */
async function exportSettlementPdf119(id){
 if(!window.PDFLib)throw Error('Knihovna PDF není načtena.');
 const x=await get('settlements',Number(id));if(!x)throw Error('Vyúčtování nenalezeno.');
 const l=await get('leases',Number(x.leaseId));if(!l)throw Error('Nájem nenalezen.');
 const u=await get('units',Number(l.unitId)),p=u&&await get('properties',Number(u.propertyId));
 const person=validLeasePeople(l.id,await all('leaseTenants'),await all('people'))[0]?.person;
 const owner=await ownerForSettlement1133(p?.id);const ownerLabel=owner?ownerName1131(owner):(p?.owner||'Vlastník nepřiřazen');
 const ownerLines=owner?[ [owner.street,owner.postal,owner.city,owner.country].filter(Boolean).join(', '),owner.ico?'IČO: '+owner.ico:'',owner.dic?'DIČ: '+owner.dic:'',owner.bank?'Banka: '+owner.bank:'',owner.account?'Účet: '+owner.account:'',owner.iban?'IBAN: '+owner.iban:'',[owner.phone,owner.email].filter(Boolean).join(' · ')].filter(Boolean):[];
 const items=(await all('settlementItems')).filter(r=>Number(r.settlementId)===Number(x.id));
 const W=1240,H=1754,M=84,R=W-M,pdf=await PDFLib.PDFDocument.create();
 const navy='#17365e',blue='#195bb4',pale='#eaf2fc',ink='#26354c',muted='#64748b',lineColor='#dce5f0';
 let canvas,ctx,y,pageNum=0;
 function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function text(t,x,yy,size=24,bold=false,color=ink,align='left'){
  ctx.fillStyle=color;ctx.font=(bold?'700 ':'400 ')+size+'px Arial, sans-serif';ctx.textAlign=align;ctx.fillText(String(t??''),x,yy);ctx.textAlign='left';
 }
 function wrap(value,x,yy,maxWidth,size=23,bold=false,color=ink,leading=33){
  ctx.font=(bold?'700 ':'400 ')+size+'px Arial, sans-serif';let words=String(value??'').split(/\s+/),row='',height=0;
  for(const word of words){let test=row?row+' '+word:word;if(ctx.measureText(test).width>maxWidth&&row){text(row,x,yy+height,size,bold,color);height+=leading;row=word}else row=test}
  if(row){text(row,x,yy+height,size,bold,color);height+=leading}return height;
 }
 function newPage(){pageNum++;canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;ctx=canvas.getContext('2d');rect(0,0,W,H,'#ffffff');rect(0,0,W,15,blue);y=84}
 async function flush(){text('SPRÁVA NEMOVITOSTÍ  •  VYÚČTOVÁNÍ SLUŽEB',M,H-75,17,false,muted);text('Strana '+pageNum,R,H-75,17,false,muted,'right');rect(M,H-102,W-2*M,2,lineColor);const png=await pdf.embedPng(canvas.toDataURL('image/png'));pdf.addPage([595.28,841.89]).drawImage(png,{x:0,y:0,width:595.28,height:841.89})}
 async function ensure(height){if(y+height>H-155){await flush();newPage()}}
 function money(v){return (Number(v||0)/100).toLocaleString('cs-CZ',{minimumFractionDigits:2,maximumFractionDigits:2})+' Kč'}
 function section(title){text(title,M,y+28,29,true,blue);y+=51;rect(M,y,W-2*M,2,lineColor);y+=27}
 function field(label,value,x,width,yy){text(label.toUpperCase(),x,yy,17,true,muted);wrap(value||'Neuvedeno',x,yy+37,width,24,true,ink,31)}
 newPage();text('VYÚČTOVÁNÍ SLUŽEB',M,y+34,43,true,blue);y+=79;
 text('Zúčtovací období',M,y,20,false,muted);text(fmt(x.periodFrom)+'  –  '+fmt(x.periodTo),M,y+42,30,true,navy);y+=87;
 rect(M,y,W-2*M,185,pale);rect(M,y,8,185,blue);
 field('Nemovitost',p?.name||'Neuvedena',M+28,475,y+43);field('Jednotka',u?.name||'Neuvedena',M+550,450,y+43);
 text('Adresa: '+[p?.street,p?.city].filter(Boolean).join(', '),M+28,y+146,21,false,ink);y+=228;
 section('Účastníci vyúčtování');
 const personName=[person?.firstName,person?.lastName].filter(Boolean).join(' ')||'Neuveden';
 field('Poskytovatel služeb',ownerLabel,M,490,y+7);
 field('Příjemce služeb',personName,M+560,490,y+7);y+=106;
 if(ownerLines.length){await ensure(70+ownerLines.length*30);text('FAKTURAČNÍ A PLATEBNÍ ÚDAJE VLASTNÍKA',M,y+12,20,true,blue);y+=44;for(const line of ownerLines){wrap(line,M+10,y,990,19,false,ink,27);y+=32}y+=15;}

 text('Datum vyúčtování: '+fmt(x.settlementDate),M,y,21,false,muted);
 text('Splatnost: '+fmt(x.dueDate),M+560,y,21,false,muted);y+=64;
 section('Rozpis skutečných nákladů');
 rect(M,y,W-2*M,51,pale);text('SLUŽBA / ZPŮSOB ROZÚČTOVÁNÍ',M+17,y+34,18,true,navy);text('NÁKLAD',R-15,y+34,18,true,navy,'right');y+=60;
 if(!items.length){text('Rozpis služeb není uložen.',M+16,y+35,23);y+=70}
 for(const it of items){
  const details=[it.method,it.detail].filter(Boolean).join(' • ');
  ctx.font='20px Arial';const approx=Math.max(1,Math.ceil(ctx.measureText(details).width/720));const height=85+(details?approx*31:0);
  await ensure(height+16);
  const start=y;const name=it.serviceName||it.serviceType||'Služba';
  text(name,M+17,y+32,25,true,ink);text(money(it.actualCostsCents),R-15,y+32,25,true,ink,'right');
  text(fmt(it.periodFrom||x.periodFrom)+' – '+fmt(it.periodTo||x.periodTo),M+17,y+66,20,false,muted);
  y+=86;if(details)y+=wrap(details,M+17,y+2,760,19,false,muted,29)+10;
  rect(M,y,W-2*M,2,lineColor);y+=12;
 }
 await ensure(345);y+=15;section('Souhrn vyúčtování');
 rect(M,y,W-2*M,192,'#f4f8fe');
 text('Skutečné náklady na služby',M+25,y+45,25);text(money(x.actualCostsCents),R-24,y+45,26,true,ink,'right');
 text('Přijaté zálohy na služby',M+25,y+105,25);text(money(x.officialAdvancesCents),R-24,y+105,26,true,ink,'right');
 rect(M+24,y+128,W-2*M-48,2,lineColor);
 const diff=Number(x.differenceCents??(Number(x.officialAdvancesCents||0)-Number(x.actualCostsCents||0)));
 text(diff>0?'PŘEPLATEK':diff<0?'NEDOPLATEK':'VYROVNÁNO',M+25,y+169,26,true,blue);
 text(money(Math.abs(diff)),R-24,y+169,34,true,blue,'right');y+=233;
 if(x.note){await ensure(115);section('Poznámka');y+=wrap(x.note,M,y,1000,22)+18}
 await ensure(135);rect(M,y,6,110,'#d59b36');
 wrap('Dokument vychází z uloženého vyúčtování bez nového výpočtu. Před předáním ověřte identifikační údaje, úplnost rozpisu a platební podmínky.',M+25,y+26,W-2*M-55,19,false,muted,30);
 await flush();
 const bytes=await pdf.save();const blob=new Blob([bytes],{type:'application/pdf'}),url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download='Vyuctovani_'+String(x.id)+'_'+(x.periodTo||'')+'.pdf';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
document.addEventListener('click',async event=>{const b=event.target.closest('[data-pdf-settlement117]');if(!b)return;event.preventDefault();event.stopImmediatePropagation();try{await exportSettlementPdf119(b.dataset.pdfSettlement117)}catch(e){console.error(e);alert('PDF se nepodařilo vytvořit: '+e.message)}},true);


/* v1.11.11: Historická pravidla jsou zobrazena bez omezení dnešním datem. */
const serviceYear11111={};
async function rulesByYear11111(propertyId){return (await allocationRulesAll156()).filter(r=>Number(r.propertyId)===Number(propertyId)&&r.active===true).sort((a,b)=>(a.validFrom||'').localeCompare(b.validFrom||'')||ruleServiceName155(a.serviceType).localeCompare(ruleServiceName155(b.serviceType),'cs'));}
function yearOfRule11111(r){return String(r.validFrom||r.validTo||today()).slice(0,4)}
renderPropertyServices150=async function(){const box=$('#propertyServices150');if(!box)return;const rows=await rulesByYear11111(S.p),years=[...new Set(rows.map(yearOfRule11111))].sort();box.innerHTML=`<details class="lease-section"><summary>Služby a rozúčtování</summary><p class="service-note187">Nastavení se spravuje pouze v Servisu. Zobrazená jsou všechna aktivní historická pravidla.</p>${years.map(y=>`<section class="service-year11111"><h3>Rok ${E(y)}</h3><div class="feature-list150">${rows.filter(r=>yearOfRule11111(r)===y).map(ruleCard187).join('')}</div></section>`).join('')||'<div class="item">Žádná aktivní pravidla.</div>'}</details>`};
renderLeaseServices150=async function(){const box=$('#leaseServices150');if(!box||!S.l)return;const wasOpen1123=!window.accordionReset1123&&!!box.querySelector('details')?.open;const lease=await get('leases',S.l);if(!lease)return;const rules=await rulesByYear11111(lease.propertyId),years=[...new Set(rules.map(yearOfRule11111))].sort(),year=years.includes(serviceYear11111[S.l])?serviceYear11111[S.l]:(years.at(-1)||'');serviceYear11111[S.l]=year;const services=(await all('propertyServices')).filter(x=>Number(x.propertyId)===Number(lease.propertyId)),settings=(await all('leaseServiceSettings')).filter(x=>Number(x.leaseId)===Number(S.l));const cards=rules.filter(r=>yearOfRule11111(r)===year).map(r=>{const service=services.find(x=>x.serviceType===r.serviceType);const exact=settings.filter(x=>x.serviceType===r.serviceType&&x.validFrom===year+'-01-01'&&x.validTo===year+'-12-31').sort((a,b)=>(b.updatedAt||'').localeCompare(a.updatedAt||''))[0];const legacy=settings.filter(x=>x.serviceType===r.serviceType&&x.validFrom<=year+'-12-31'&&(!x.validTo||x.validTo>=year+'-01-01')).sort((a,b)=>(b.validFrom||'').localeCompare(a.validFrom||''))[0];const anyYearOverride=settings.some(x=>x.serviceType===r.serviceType&&/^\d{4}-01-01$/.test(x.validFrom||'')&&/^\d{4}-12-31$/.test(x.validTo||''));const chosen=exact||(!anyYearOverride?legacy:null);const included=chosen?chosen.included!==false:service?.defaultIncluded!==false;return `<label class="check-row150 lease-service193"><input type="checkbox" data-lease-year11111="${E(year)}" data-lease-type11111="${E(r.serviceType)}" data-lease-id11113="${S.l}" ${included?'checked':''}><span><b>${E(ruleServiceName155(r.serviceType))}</b><small>${E(r.method)} • ${included?'Zahrnuto':'Nezahrnuto'}<br>Platnost: ${fmt(r.validFrom)} – ${fmt(r.validTo)}</small></span></label>`}).join('');box.innerHTML=`<details class="lease-section" ${wasOpen1123?'open':''}><summary>Služby zahrnované do vyúčtování</summary><p class="service-note187">Vyberte rok a upravte zahrnutí služby pro dané období. Metoda se spravuje v Servisu.</p><div class="service-years11111">${years.map(y=>`<button type="button" data-select-service-year11111="${E(y)}" class="${y===year?'selected11111':''}">${E(y)}</button>`).join('')}</div><div class="feature-list150">${cards||'<div class="item">Žádné aktivní služby pro vybraný rok.</div>'}</div></details>`};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-select-service-year11111]');if(!b)return;serviceYear11111[S.l]=b.dataset.selectServiceYear11111;await renderLeaseServices150()},true);
document.addEventListener('change',async e=>{const el=e.target.closest('[data-lease-year11111]');if(!el)return;e.stopImmediatePropagation();const selected=el.checked,year=el.dataset.leaseYear11111,type=el.dataset.leaseType11111,from=year+'-01-01',to=year+'-12-31';const rows=(await all('leaseServiceSettings')).filter(x=>Number(x.leaseId)===Number(el.dataset.leaseId11113)&&x.serviceType===type);let exact=rows.find(x=>x.validFrom===from&&x.validTo===to);if(!exact){exact={uuid:uid(),leaseId:Number(el.dataset.leaseId11113),serviceType:type,validFrom:from,validTo:to,createdAt:new Date().toISOString()}}el.disabled=true;exact.included=selected;exact.updatedAt=new Date().toISOString();try{await put('leaseServiceSettings',exact);toast('Nastavení pro rok '+year+' uloženo');const note=el.closest('label')?.querySelector('small');if(note)note.innerHTML=note.innerHTML.replace(/Zahrnuto|Nezahrnuto/,selected?'Zahrnuto':'Nezahrnuto');el.disabled=false}catch(err){console.error(err);toast('Uložení se nezdařilo');el.disabled=false;await renderLeaseServices150()}},true);

/* v1.11.31: Číselník vlastníků; samostatné fakturační údaje bez změny výpočtů. */
const ownerFields1131=[['firstName','Jméno'],['lastName','Příjmení'],['company','Název společnosti'],['street','Ulice a číslo'],['city','Město'],['postal','PSČ'],['country','Stát'],['ico','IČO'],['dic','DIČ'],['vat','Plátce DPH (Ano/Ne)'],['registry','Zápis v rejstříku'],['phone','Telefon'],['email','E-mail'],['contact','Kontaktní osoba'],['bank','Banka'],['account','Číslo účtu'],['iban','IBAN'],['currency','Měna'],['dueDays','Splatnost (dny)'],['invoiceSeries','Číselná řada'],['variableSymbol','Výchozí VS'],['note','Poznámka']];
function ownerName1131(o){return [o.company||'',o.firstName||'',o.lastName||''].filter(Boolean).join(' ')||'Nepojmenovaný vlastník'}
async function ownerCatalog1131(){return (await setting('owners1131'))||[]}
async function renderOwners1131(){const host=document.querySelector('#owners1131');if(!host)return;const owners=await ownerCatalog1131();host.innerHTML='<h3>Evidence vlastníků</h3><p class="muted">Údaje se použijí pro předvyplnění faktur. Každé nemovitosti lze přiřadit vlastníka.</p><button type="button" id="addOwner1131">+ Nový vlastník</button>'+owners.map(o=>`<div class="owner-item1131"><strong>${E(ownerName1131(o))}</strong><span>${E(o.ico||'')}</span><button type="button" data-owner-edit1131="${o.id}">Upravit</button><button type="button" data-owner-delete1131="${o.id}">Odstranit</button></div>`).join('');}
async function editOwner1131(id){const owners=await ownerCatalog1131(),o=owners.find(x=>x.id===id)||{id:crypto.randomUUID()};const html=ownerFields1131.map(([key,label])=>field150(key,label,'text',o[key]||'')).join('');openFeature150('Údaje vlastníka',html,async fd=>{for(const [key] of ownerFields1131)o[key]=String(fd.get(key)||'').trim();if(!o.company&&!o.firstName&&!o.lastName){toast('Vyplň jméno nebo název společnosti.');return false}const i=owners.findIndex(x=>x.id===o.id);if(i>=0)owners[i]=o;else owners.push(o);await setting('owners1131',owners);await renderOwners1131();return true})}
// v1.11.32: unified owner choice in the property editor.
async function syncOwnerProperty1132(id){const p=await get('properties',Number(id)),owners=await ownerCatalog1131();if(!p)return;const owner=owners.find(x=>x.id===p.ownerRef1131);if(owner&&p.owner!==ownerName1131(owner)){p.owner=ownerName1131(owner);await put('properties',p)}}
const serviceBase1131=service;service=async function(){await serviceBase1131();const host=document.querySelector('#serviceBody');if(host&&!document.querySelector('#owners1131'))host.insertAdjacentHTML('afterbegin','<details class="service-section owner-panel1131" id="ownerFold1132"><summary>Vlastníci a fakturační údaje</summary><section id="owners1131"></section></details>');await renderOwners1131()};
const propertyBase1131=property;property=async function(id){if(!document.querySelector('#property.view.active'))window.propertySettlementExpanded1131=false;await syncOwnerProperty1132(id);await propertyBase1131(id);document.querySelector('#propertyOwner1131')?.remove()};
document.addEventListener('click',async e=>{if(e.target.closest('#addOwner1131')){document.querySelector('#ownerFold1132')?.setAttribute('open','');await editOwner1131(null)};const edit=e.target.closest('[data-owner-edit1131]');if(edit)await editOwner1131(edit.dataset.ownerEdit1131);const del=e.target.closest('[data-owner-delete1131]');if(del){const owners=await ownerCatalog1131(),id=del.dataset.ownerDelete1131;const props=await all('properties');if(props.some(p=>p.ownerRef1131===id)){toast('Vlastník je přiřazen nemovitosti. Nejprve změň přiřazení.');return}if(confirm('Odstranit vlastníka z číselníku?')){await setting('owners1131',owners.filter(x=>x.id!==id));await renderOwners1131()}}});
document.addEventListener('change',async e=>{if(e.target.id==='ownerSelect1131'&&S.p){const p=await get('properties',Number(S.p));p.ownerRef1131=e.target.value||'';await put('properties',p);toast('Vlastník nemovitosti uložen.')}});
document.addEventListener('toggle',e=>{const el=e.target;if(el.matches?.('#propertySettlements150 > details'))window.propertySettlementExpanded1131=el.open},true);

// Owner picker is shown in the same property edit dialog; legacy owner string remains as fallback.
const propertyOwnerPicker1132=async()=>{const form=document.querySelector('dialog[open] form');if(!form||!S.p)return;const ownerField=form.querySelector('[name="owner"]');if(!ownerField||form.querySelector('#ownerRef1132'))return;const p=await get('properties',Number(S.p));if(!p)return;const owners=await ownerCatalog1131();const select=document.createElement('select');select.id='ownerRef1132';select.name='owner';select.innerHTML='<option value="">Vyber vlastníka z číselníku</option>'+owners.map(x=>`<option value="${E(ownerName1131(x))}" data-owner-id="${E(x.id)}">${E(ownerName1131(x))}</option>`).join('');select.value=owners.find(x=>x.id===p.ownerRef1131)?ownerName1131(owners.find(x=>x.id===p.ownerRef1131)):'';ownerField.replaceWith(select);select.addEventListener('change',()=>{const x=owners.find(o=>ownerName1131(o)===select.value);if(x)select.dataset.ownerName=ownerName1131(x)});select.addEventListener('change',async()=>{const x=owners.find(o=>ownerName1131(o)===select.value);if(x){const prop=await get('properties',Number(S.p));if(prop){prop.ownerRef1131=x.id;prop.owner=ownerName1131(x);await put('properties',prop)}}});};
document.addEventListener('click',e=>{if(false)setTimeout(propertyOwnerPicker1132,60)},true);

async function ownerForDocument1132(propertyId){const p=await get('properties',Number(propertyId));if(!p)return null;return (await ownerCatalog1131()).find(x=>x.id===p.ownerRef1131)||null}

// v1.11.33: property owner selector in both create and edit dialogs.
async function bindOwnerChoice1133(){const dlg=document.querySelector('#modal');const form=dlg?.querySelector('form');const input=form?.querySelector('[name="owner"]');if(!input||input.tagName==='SELECT'&&input.dataset.owner1133)return;const owners=await ownerCatalog1131();const select=document.createElement('select');select.name='owner';select.dataset.owner1133='1';select.innerHTML='<option value="">Nevybrán</option>'+owners.map(o=>`<option value="${E(o.id)}">${E(ownerName1131(o))}</option>`).join('');const selected=owners.find(o=>o.id===input.value||ownerName1131(o)===input.value);if(selected)select.value=selected.id;input.replaceWith(select)}
const originalForm1133=form;form=async function(t,id=null){await originalForm1133(t,id);if(t==='property')await bindOwnerChoice1133()};

async function ownerForSettlement1133(propertyId){const p=await get('properties',Number(propertyId));if(!p)return null;const owners=await ownerCatalog1131();return owners.find(o=>o.id===p.ownerRef1131)||null}
