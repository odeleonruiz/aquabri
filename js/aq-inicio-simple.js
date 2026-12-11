(() => {
  'use strict';
  const page=document.getElementById('page-inicio');
  if(!page)return;
  const resumen=page.querySelector('[data-aqi-resumen]');
  const quick=page.querySelector('[data-aqi-accesos]');
  const shortcuts=[...quick.querySelectorAll('[data-aqi-page]')];
  const cash=page.querySelector('[data-aqi-caja]');
  const cashNote=page.querySelector('[data-aqi-caja-nota]');
  const sold=page.querySelector('[data-aqi-ventas]');
  const progress=page.querySelector('[data-aqi-meta]');
  const progressNote=page.querySelector('[data-aqi-meta-nota]');
  let cache=null;
  const visiblePerm = key => (PERMS[CU?.rol]||[]).includes(key)
    && !!document.querySelector('.sb-btn[data-page="'+key+'"]:not([hidden])')
    && document.querySelector('.sb-btn[data-page="'+key+'"]').style.display!=='none';
  for(const btn of shortcuts)btn.addEventListener('click',()=>{
    if(visiblePerm(btn.dataset.aqiPage))goPage(btn.dataset.aqiPage);
  });
  async function loadSales(fecha){
    const rows=await aqRepLeerTodas('ventas','id,fecha,total,estado,tipo_venta',
      q=>q.gte('fecha',fecha.slice(0,7)+'-01').lte('fecha',fecha));
    let day=0,month=0;
    for(const row of rows){
      if(row.estado!=='Entregado'||row.tipo_venta==='canje')continue;
      const cents=Math.round(Number(row.total||0)*100);
      if(!Number.isFinite(cents))throw new Error('Importe inválido');
      month+=cents;
      if(row.fecha===fecha)day+=cents;
    }
    return {day:day/100,month:month/100};
  }
  window.aqRenderInicioSimple=()=>{
    const jefe=CU?.rol==='jefe';
    resumen.hidden=!jefe;
    for(const btn of shortcuts)btn.hidden=jefe||!visiblePerm(btn.dataset.aqiPage);
    if(!jefe||!page.classList.contains('active'))return;
    const fecha=hoy(),key=CU.id+':'+fecha;
    if(!cache||cache.key!==key||Date.now()-cache.time>45000){
      const next={key,time:Date.now()};
      cache=next;
      sold.textContent=cash.textContent=progress.textContent='…';
      cashNote.textContent=progressNote.textContent='';
      next.sales=loadSales(fecha).then(value=>({value}),()=>({error:true}));
      next.drawer=aqCalcularEfectivoCaja(fecha).then(value=>({value}),error=>({error:error?.message||'No disponible'}));
    }
    const current=cache;
    const stillCurrent=()=>cache===current&&CU?.rol==='jefe'&&CU.id+':'+hoy()===key&&page.classList.contains('active');
    current.sales.then(({value})=>{
      if(!stillCurrent())return;
      const m=D.metas?.[D.metas.length-1],goal=Number(m?.monto||0);
      sold.textContent=value?fQ(value.day):'No disponible';
      progress.textContent=!value?'No disponible':goal>0?Math.round(value.month/goal*100)+'%':'Sin meta';
      progressNote.textContent=value&&goal>0?fQ(value.month)+' de '+fQ(goal):'';
    });
    current.drawer.then(({value,error})=>{
      if(!stillCurrent())return;
      cash.textContent=value?fQ(value.esperado):error?.includes('No existe una apertura')?'Sin abrir':error?.includes('ya tiene un cierre')?'Cerrada':'No disponible';
      cashNote.textContent=value&&(value.sinClasificarCantidad||value.desconocidos?.length)?'Hay movimientos por revisar':value?'Estimado según Caja':'';
    });
  };
})();
