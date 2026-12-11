const {test}=require('node:test');
const {strict:assert}=require('node:assert');
const {readFileSync}=require('node:fs');
const {chromium}=require('playwright');
const markup=readFileSync('index.html','utf8');
const css=readFileSync('assets/aq-inicio-simple.css','utf8')+readFileSync('assets/aq-tarjeta-transferencias.css','utf8');
const script=readFileSync('js/aq-inicio-simple.js','utf8');
const home=markup.slice(markup.indexOf('<div class="page active" id="page-inicio">'),markup.indexOf('<!-- ===== VENTAS ===== -->'));
test('Inicio compacto: cifras solo para jefe, accesos por permiso, detalles colapsados',async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    const page=await browser.newPage({viewport:{width:360,height:740}});
    await page.setContent(`<style>*{box-sizing:border-box}body{font-family:Arial;color:#183a5e;background:#e8f4fd;--gris:#38516e;--azul:#1565c0;--card:#fff;--azulm:#bbdefb}.card{background:#fff;border-radius:12px}.wb{padding:12px;color:#fff;background:#1565c0;border-radius:12px;margin-bottom:12px}.wb h1{margin:0}details{max-width:100%}${css}</style>
      <button class="sb-btn" data-page="ventas">Nav ventas</button><button class="sb-btn" data-page="mapa">Nav mapa</button>
      <button class="sb-btn" data-page="inventario">Nav inventario</button><button class="sb-btn" data-page="reportes">Nav reportes</button><div id=app>${home}</div>
      <script>let CU={id:1,rol:'jefe'},route,calls=[],mode='open';const D={metas:[{monto:1000}]};
      const PERMS={jefe:['ventas','mapa','inventario','reportes'],vendedor:['ventas','mapa'],inventario:['inventario'],reportes:['reportes']};
      const hoy=()=> '2026-12-11',fQ=n=>'Q'+n.toFixed(2),goPage=p=>{route=p};
      const aqRepLeerTodas=async(t,f,filter)=>{const q={gte:(k,v)=>{calls.push(v);return q},lte:(k,v)=>{calls.push(v);return q}};filter(q);return [
        {fecha:'2026-12-11',total:150,estado:'Entregado'},
        {fecha:'2026-12-10',total:350,estado:'Entregado'},
        {fecha:'2026-12-11',total:900,estado:'Cancelada'},
        {fecha:'2026-12-11',total:800,estado:'Preparando'},
        {fecha:'2026-12-11',total:700,estado:'Entregado',tipo_venta:'canje'}
      ]};
      const aqCalcularEfectivoCaja=async()=>{calls.push('caja');if(mode==='closed') throw Error('Esta apertura ya tiene un cierre.');return {esperado:85,sinClasificarCantidad:0,desconocidos:[]}};
      </script>`);
    await page.addScriptTag({content:script});
    await page.evaluate(()=>aqRenderInicioSimple());
    await page.getByText('Q150.00',{exact:true}).waitFor();
    assert.equal(await page.locator('[data-aqi-caja]').textContent(),'Q85.00');
    assert.equal(await page.locator('[data-aqi-meta]').textContent(),'50%');
    assert.deepEqual(await page.evaluate(()=>calls),['2026-12-01','2026-12-11','caja']);
    assert.equal(await page.getByText('🚚 Pedidos Pendientes',{exact:true}).isVisible(),false);
    if(process.env.HOME_PREVIEW)await page.locator('#page-inicio').screenshot({path:process.env.HOME_PREVIEW});
    await page.getByText('Ver más',{exact:true}).click();
    assert.equal(await page.getByText('🚚 Pedidos Pendientes',{exact:true}).isVisible(),true);
    assert.equal(await page.getByText('🎯 Meta General',{exact:true}).isVisible(),true);
    await page.getByText('Ver menos',{exact:true}).click();
    await page.evaluate(()=>{CU={id:2,rol:'vendedor'};document.querySelector('.sb-btn[data-page=mapa]').style.display='none';aqRenderInicioSimple()});
    assert.equal(await page.locator('[data-aqi-resumen]').isVisible(),false);
    assert.equal(await page.locator('[data-aqi-page=ventas]').isVisible(),true);
    assert.equal(await page.locator('[data-aqi-page=mapa]').isVisible(),false);
    assert.equal(await page.locator('[data-aqi-page=reportes]').isVisible(),false);
    assert.equal(await page.locator('[data-aqt-open]').isVisible(),true);
    await page.locator('[data-aqi-page=ventas]').click();
    assert.equal(await page.evaluate(()=>route),'ventas');
    await page.evaluate(()=>{CU={id:3,rol:'inventario'};aqRenderInicioSimple()});
    assert.equal(await page.locator('[data-aqi-page=inventario]').isVisible(),true);
    assert.equal(await page.locator('[data-aqi-page=ventas]').isVisible(),false);
    await page.evaluate(()=>{CU={id:4,rol:'reportes'};aqRenderInicioSimple()});
    assert.equal(await page.locator('[data-aqi-page=reportes]').isVisible(),true);
    assert.deepEqual(await page.evaluate(()=>calls),['2026-12-01','2026-12-11','caja']);
    await page.evaluate(()=>{CU={id:5,rol:'jefe'};mode='closed';aqRenderInicioSimple()});
    await page.getByText('Cerrada',{exact:true}).waitFor();
  }finally{await browser.close()}
});
