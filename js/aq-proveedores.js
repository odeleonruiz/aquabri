(function(){
'use strict';
const ids=['fp','dp-prov','gprov']; let rows=[], loading=null, dialog, list, status;
const el=(tag,txt)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;return e;};
const norm=s=>String(s||'').trim().toLocaleLowerCase('es');
let folioRequest=0;
async function sugerirFolio(){
 const request=++folioRequest, proveedor=document.getElementById('fp')?.value.trim(), campo=document.getElementById('fn');
 if(!campo)return;
 if(campo.value && campo.value!==campo.dataset.aqSugerido)return;
 campo.value='';delete campo.dataset.aqSugerido;
 if(!proveedor)return;
 const prefijo=proveedor.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean).map(p=>p[0]).join('').slice(0,8)||'PROV';
 campo.placeholder='Buscando correlativo…';
 try{
   let max=0, offset=0;
   for(;;){
     const {data,error}=await sb.from('facturas_proveedores').select('numero_factura').ilike('proveedor',proveedor.replace(/[%_\\]/g,c=>'\\'+c)).ilike('numero_factura',prefijo+'-%').order('id').range(offset,offset+499);
     if(error)throw error;
     for(const r of data||[]){const n=String(r.numero_factura||'').toUpperCase().slice(prefijo.length+1);if(/^\d+$/.test(n)&&Number.isSafeInteger(Number(n)))max=Math.max(max,Number(n));}
     if(!data||data.length<500)break;offset+=500;
   }
   if(request!==folioRequest||document.getElementById('fp')?.value.trim()!==proveedor||campo.value)return;
   campo.value=prefijo+'-'+String(max+1).padStart(4,'0');campo.dataset.aqSugerido=campo.value;
 }catch(e){console.warn('Correlativo interno:',e);if(request===folioRequest)campo.placeholder='Escribe una referencia manual';}
}
function paint(){
  for(const id of ids){const input=document.getElementById(id), select=document.getElementById('aq-prov-select-'+id);if(!input||!select)continue;
    const value=input.value;select.replaceChildren(new Option('Seleccionar proveedor',''));
    rows.filter(r=>r.activo).forEach(r=>select.add(new Option(r.nombre,r.nombre)));
    if(value&&!Array.from(select.options).some(o=>o.value===value)){if(id==='fp')input.value='';else select.add(new Option(value,value));}
    select.value=input.value;
    const b=document.getElementById('aq-prov-admin-'+id);if(b){b.hidden=CU?.rol!=='jefe';b.style.display=b.hidden?'none':'flex';}
  }
}
async function refresh(){
 if(!CU)return;if(loading)return loading;
 loading=(async()=>{try{const {data,error}=await sb.from('aq_catalogo_proveedores').select('id,nombre,nit,telefono,direccion,productos,activo').order('nombre');if(error)throw error;rows=data||[];paint();if(dialog?.open)render();}catch(e){console.warn('Catálogo proveedores:',e.message);if(status)status.textContent='No se pudo cargar el catálogo.';}finally{loading=null;}})();return loading;
}
function render(){
 list.replaceChildren();const active=rows;if(!active.length)list.append(el('p','No hay proveedores activos. Agrega uno nuevo.'));for(const r of active){const b=el('button',r.nombre+(r.activo?'':' (inactivo)'));b.type='button';b.className='btn';b.style.cssText='width:100%;text-align:left;margin:3px 0';b.onclick=()=>edit(r);list.append(b);}
}
function edit(r={}){
 dialog.querySelector('[name=id]').value=r.id||'';
 for(const k of ['nombre','nit','telefono','direccion','productos'])dialog.querySelector('[name='+k+']').value=r[k]||'';
 dialog.querySelector('[name=activo]').checked=r.activo!==false;
}
function open(id){
 if(CU?.rol!=='jefe'){showNotif('Solo el usuario jefe puede registrar proveedores','#c62828');return;}
 if(!dialog){
 dialog=el('dialog');dialog.id='aq-prov-dialog';dialog.style.cssText='position:fixed!important;inset:0!important;margin:auto!important;box-sizing:border-box;height:fit-content;max-width:calc(100vw - 24px);width:min(94vw,620px);max-height:85vh;overflow:auto;border:1px solid var(--borde);border-radius:14px;background:var(--fondo);color:var(--texto);padding:18px;box-shadow:0 12px 50px #0005';
 const heading=el('h3','Catálogo de proveedores');dialog.append(heading);
 list=el('div');list.style.cssText='max-height:170px;overflow:auto;margin:12px 0';dialog.append(list);
 const f=el('form');const hidden=el('input');hidden.type='hidden';hidden.name='id';f.append(hidden);
 for(const [k,label] of [['nombre','Nombre comercial *'],['nit','NIT'],['telefono','Teléfono'],['direccion','Dirección'],['productos','Productos que suministra']]){const w=el('label',label);w.style.cssText='display:block;margin:8px 0';const i=el('input');i.name=k;i.maxLength=k==='nombre'?160:500;i.required=k==='nombre';i.style.cssText='width:100%;display:block';w.append(i);f.append(w);}
 const w=el('label');w.style.cssText='display:flex!important;align-items:center;justify-content:flex-start;gap:9px;margin:14px 0;cursor:pointer;font-size:13px;font-weight:600';const ck=el('input');ck.type='checkbox';ck.name='activo';ck.style.cssText='width:18px!important;height:18px!important;min-width:18px!important;margin:0!important;padding:0!important;flex:0 0 18px;accent-color:#1765b8';w.append(ck,el('span','Proveedor activo'));f.append(w);
 status=el('p');status.setAttribute('role','status');f.append(status);
 const actions=el('div');actions.style.cssText='display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:10px;margin-top:14px;padding-top:12px;border-top:1px solid var(--borde)';
 const save=el('button','Guardar proveedor');save.type='submit';save.className='btn bp';save.style.cssText='min-height:40px;padding:10px 16px;border-radius:9px;font-weight:650';
 const close=el('button','Cerrar');close.type='button';close.className='btn';close.style.cssText='min-height:40px;padding:10px 16px;border:1px solid var(--borde);border-radius:9px';close.onclick=()=>dialog.close();actions.append(close,save);f.append(actions);
 f.onsubmit=async ev=>{ev.preventDefault();if(CU?.rol!=='jefe')return;const d=new FormData(f), key=d.get('id'), payload={activo:ck.checked};for(const k of ['nombre','nit','telefono','direccion','productos'])payload[k]=String(d.get(k)||'').trim()||null;
 if(!payload.nombre||payload.nombre.length<2){status.textContent='Escribe un nombre válido.';return;}
 const archived=rows.find(r=>!r.activo&&norm(r.nombre)===norm(payload.nombre));const targetKey=key||archived?.id;if(rows.some(r=>String(r.id)!==String(targetKey)&&norm(r.nombre)===norm(payload.nombre))){status.textContent='Ya existe un proveedor con ese nombre.';return;}
 save.disabled=true;try{const q=targetKey?sb.from('aq_catalogo_proveedores').update(payload).eq('id',targetKey):sb.from('aq_catalogo_proveedores').insert(payload);const {data,error}=await q.select('id').single();if(error||!data)throw error||new Error('Sin confirmación');await refresh();const target=document.getElementById(dialog.dataset.target);if(target&&payload.activo)target.value=payload.nombre;paint();if(dialog.dataset.target==='fp'&&payload.activo){const folio=document.getElementById('fn');if(folio){folio.value='';delete folio.dataset.aqSugerido;}await sugerirFolio();}status.textContent='Proveedor guardado.';edit(rows.find(r=>r.id===data.id)||payload);dialog.close();showNotif('Proveedor guardado.');}catch(e){status.textContent='No se pudo guardar: '+(e.message||'Error');}finally{save.disabled=false;}};
 dialog.append(f);const style=el('style');style.textContent='#aq-prov-dialog::backdrop{background:#10243b88;backdrop-filter:blur(2px)}';document.head.append(style);document.body.append(dialog);
 }
 dialog.dataset.target=id;status.textContent='';edit();render();dialog.showModal();refresh();
}
window.aqAbrirCatalogoProveedores=()=>open('fp');
function init(){for(const id of ids){const input=document.getElementById(id);if(!input||document.getElementById('aq-prov-select-'+id))continue;
 const wrapper=el('div');wrapper.style.cssText='display:flex;flex-direction:column;gap:7px;align-items:stretch;margin-bottom:4px';
 const select=el('select');select.id='aq-prov-select-'+id;select.style.cssText='min-width:0;width:100%;min-height:38px';select.setAttribute('aria-label','Seleccionar proveedor registrado');select.add(new Option('Seleccionar proveedor',''));select.onchange=()=>{input.value=select.value;input.dispatchEvent(new Event('input',{bubbles:true}));if(id==='fp'){const folio=document.getElementById('fn');if(folio){folio.value='';delete folio.dataset.aqSugerido;}sugerirFolio();}};
 select.addEventListener('focus',refresh);select.addEventListener('pointerdown',refresh);wrapper.append(select);
 const b=el('button','+ Nuevo proveedor');b.type='button';b.id='aq-prov-admin-'+id;b.className='btn bp';b.style.cssText='width:100%;min-height:38px;border-radius:9px;padding:9px 12px;font-size:12px;font-weight:700;justify-content:center;white-space:normal;background:#1765b8;color:#fff;border:1px solid #1765b8;';b.title='Agregar o gestionar proveedores';b.hidden=true;b.onclick=()=>open(id);wrapper.append(b);input.before(wrapper);
 if(id==='fp'){input.style.display='none';input.removeAttribute('required');const folio=document.getElementById('fn');if(folio){folio.placeholder='Correlativo interno o factura real';folio.addEventListener('input',()=>{delete folio.dataset.aqSugerido;});const ayuda=el('small','Referencia interna sugerida; puedes editarla si recibes una factura real.');folio.after(ayuda);}}input.placeholder='Nombre del proveedor (o seleccionar arriba)';input.addEventListener('input',()=>{if(Array.from(select.options).some(o=>o.value===input.value))select.value=input.value;else select.value='';});input.addEventListener('focus',refresh);
 }
 paint();}
 let lastUser=null,lastRefresh=0;function tick(){init();const uid=CU?.id||null;if(uid!==lastUser){lastUser=uid;rows=[];paint();lastRefresh=0;}if(uid&&Date.now()-lastRefresh>10000){lastRefresh=Date.now();refresh();}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();setInterval(tick,2500);
})();