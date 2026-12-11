const {test}=require('node:test');
const {strict:assert}=require('node:assert');
const {readFileSync}=require('node:fs');
const {chromium}=require('playwright');
const markup=readFileSync('index.html','utf8');
const css=readFileSync('assets/aq-tarjeta-transferencias.css','utf8');
const script=readFileSync('js/aq-tarjeta-transferencias.js','utf8');
const shortcut=markup.match(/<button type="button" class="aq-transfer-shortcut" data-aqt-open[^>]*>[\s\S]*?<\/button>/)[0];
const dialog=markup.match(/<dialog id="aq-transfer-pop"[\s\S]*?<\/dialog>/)[0];
const fixture={banco:'Banco Industrial',numero:'1234567890',titular:'Titular de prueba',tipo:'Cuenta monetaria',moneda:'Quetzales (GTQ)'};
test('tarjeta grande, copia, descarga PNG y sesión rechazada', async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:['--no-sandbox']});
  try {
    const context=await browser.newContext({viewport:{width:360,height:740},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});
    const page=await context.newPage();
    await page.route('http://localhost:8783/',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><meta charset=utf-8><style>*{box-sizing:border-box}${css}</style><div id=app>${shortcut}</div>${dialog}<script>let CU={id:9},deny=false;const sb={from:t=>({select:c=>({eq:(key,id)=>({maybeSingle:async()=>deny?{data:null}:{data:${JSON.stringify(fixture)}}})})})};</script>`}));
    await page.goto('http://localhost:8783/');
    await page.addScriptTag({content:script});
    const access=page.getByRole('button',{name:'Cuentas bancarias: Ver cuenta'});
    assert(markup.indexOf('data-aqi-resumen')<markup.indexOf(shortcut));
    assert(markup.indexOf(shortcut)<markup.indexOf('id="aq-inicio-detalles"'));
    await page.setViewportSize({width:1440,height:900});
    assert.equal(Math.round((await access.boundingBox()).width),390);
    if(process.env.CARD_SHORTCUT_PREVIEW) await access.screenshot({path:process.env.CARD_SHORTCUT_PREVIEW});
    await page.setViewportSize({width:360,height:740});
    assert((await access.boundingBox()).width<=360);
    assert.equal(await page.getByRole('img',{name:/1234567890/}).count(),0);
    await access.click();
    const img=page.getByRole('img',{name:/1234567890/});
    await img.waitFor();
    assert((await img.boundingBox()).width>260);
    if(process.env.CARD_MODAL_PREVIEW){await page.setViewportSize({width:1040,height:820});await page.getByRole('dialog').screenshot({path:process.env.CARD_MODAL_PREVIEW});await page.setViewportSize({width:360,height:740});}
    await page.getByRole('button',{name:'Copiar número'}).click();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),fixture.numero);
    const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Descargar PNG'}).click()]);
    const bytes=readFileSync(await file.path());
    assert.equal(bytes.subarray(1,4).toString(),'PNG');
    assert.equal(bytes.readUInt32BE(16),1620);
    assert.equal(bytes.readUInt32BE(20),960);
    if(process.env.CARD_PREVIEW) await file.saveAs(process.env.CARD_PREVIEW);
    await page.evaluate(()=>{
      document.execCommand=()=>false;
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('denied'))}});
    });
    await page.getByRole('button',{name:'Copiar número'}).click();
    const manual=page.getByRole('textbox',{name:'Número de cuenta'});
    assert.equal(await manual.inputValue(),fixture.numero);
    assert.deepEqual(await manual.evaluate(el=>[el.selectionStart,el.selectionEnd,document.activeElement===el]),[0,10,true]);
    await page.getByRole('button',{name:'Cerrar'}).click();
    await page.evaluate(()=>{deny=true});
    await page.getByRole('button',{name:'Cuentas bancarias: Ver cuenta'}).click();
    await page.getByText('No se pudieron cargar los datos.',{exact:false}).waitFor();
    assert.equal(await page.getByRole('button',{name:'Descargar PNG'}).count(),0);
  } finally {await browser.close();}
});
