(() => {
  'use strict';
  const pop = document.getElementById('aq-transfer-pop');
  if (!pop) return;
  const result = pop.querySelector('[data-aqt-status]');
  const img = pop.querySelector('img');
  const actions = pop.querySelector('[data-aqt-actions]');
  const download = pop.querySelector('[data-aqt-download]');
  const manual = pop.querySelector('[data-aqt-manual]');
  const numberField = pop.querySelector('[data-aqt-manual-number]');
  let account = '';
  const copy = pop.querySelector('[data-aqt-copy]');
  let request = 0;
  const safe = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]));
  const size = (text, initial, width = 875) => Math.min(initial, Math.floor(width / (Math.max(1, text.length) * 0.63)));
  const aqLogo = 'data:image/png;base64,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';
  const biLogo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAIAAABMXPacAAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAAGYktHRAD/AP8A/6C9p5MAAAAJcEhZcwAACxIAAAsSAdLdfvwAAAAHdElNRQfqDAsGGi4BjHPiAAAAAW9yTlQBz6J3mgAADXpJREFUeNrtnXlwFHUWx9/7dfdcyWSSkISEJEIIYLhRQA5RBBRBYfEodCmB8j7ZWotatXarXN11Cy3dWne3amt114MtFNfV1RUVEBFFkSuciSQESEhCEnKScyZzdb/9YyaBhOnJ9GQm3a39qRQZJvPr/vX79u96v/d6EGY+BAbqwdSuwE8dQwCVMQRQGUMAlTEEUBlDAJUxBFAZQwCVMQRQGUMAlTEEUBlDAJUxBFAZXu0K6Aca9BEwxHuGABFAABIwjsyCxBAQCLCPMfsbFvu/9Evo9DIgvFwDQ4CwEABBut27ZHzrwnFtuSlegSOGBACIAJeYGnsbSN/3AYBnVFhtX/9xntvHXX4GQwB5CABgbn77hmVVc/M6BEEKGlZpX8Soy8c4DP1HQwA5CAhnjOx8c9XpgqxukABEBhjlkUCSLWkIIANhgkX8zeJzBVndQfNFZ/2BMKahMhBMz+1cOK4NpPiexxBABoLpuV0Oixjv8xgCyICQavMDQry6nh4MAWThGAHGYv0VFkMAWVh8b/2es6h9mdplSOxvCKA2hgAqYwggjzEG/BQwBFAZQwCVMQQYCkRCOZeSIUCcIQCgmjaTxx/a1IYAcQbJ42M7SlMkEUNOqwwB4gYBAAGDnSeTt5WmgLIdMYqzCyokODSLf6W1itYUDABgf4X915+OanUKwCjkyiKUAESAyBBlDUK9/8j/+dIPDPxRAiKQpOD/EQF7t71jqkrgRBTBIksKfBiIEJS7RCUJ6jtNW4pT//R1dnmTNYxbO3QLMAvcM2uXTB6TLYqXmpF6X11SJ6K+ryj4Ubqs2MUPU89LIpIk8vlFl9vb2ulqaeuqv9B+vrn9fHNHS3uXq9tDfhEYAmIMlCACkwD5uZCRChwb4IAEHzTayt61Uo/hLta8950Q1gjS7WUn6m2nG21+EcN386EF4Bh3w/SCBTOuHOw1KzZRUIyWdmd1fUtxeW3hicpDpVVn65o9bk9QhuiUCFj/5mth9hQwCZEUOPS+89D+7ui90giAINfz9BJmU16FYQARTQJvEvhkuy0/J33BjAK/KNa3dBSWVG759viXB0pqGy4AETDlcwciGJ0DsyeDwIMkDdQFIRABEDACbpAtb4DiWo+K4DkuJyMlJyNl2bwppZXn39m6/93tB+oaWoP9UuQQQEYqmAQgbY32upmGCjw3ZUzOi+vu+N8rj9+xaLrAcSApbKM8N1S7LArQjQABOMZmTsx767f3PvfwcofdClLEQSPx316PDjkB1FgHRIwj0frM2iV/fHJlqiNRgQaaRGctoBee5+5bfu3vH11hs5rVWTbGCL0KAAAcYw+smPfAinkAKi3dY4GOBQAAi0lYf89NV43LVTwgR0I8jnkZ+hYAAEZlpT1y53xe4GLcCCQJPJ4hqL/uBQCA5ddNnZSfPcAN2+MliQjGoL4FahuHIDgrNgsxIiK6xCt0OX2ydrDHzxabyxuRnrxk7qRjJ6sDbkTZCvj84PHKNpRehSQJ6ltgx15o64xJ9cIjK4DS9vzGJ9/tKixlMk4ChB57I3IMeY6zmoWUJFvWMEdedtqYnIyc4SlWsynqy1g4o+Cv/97lcst3Gohw/BSca+i5FXp1uuhKDGrgE6GtA5zuix7ZeCLfAhQqcKC44v3P9wHHKSiDAIyZTUJGin3auNzbbpi2/Lqp6Sn2KC6jYFRmdkby6ap6+RaA0NEF7ZHd1IhDFBkaQ18QMgSOA16JAABA5PH6ztW3nKtr3ra3eNO0/X947LZrp45Reva05MS8EWmnz54PN6jFxKcda9QehANGYQx4zi9K3xwsfeCFjQdPnFV6GItJGJmZqvK1RIXaAlwKInBcWcX5DW9v7XIpmwIiYlqKXZPOngHQkgAAgAAc++Zw2dGyaqVFE63mHj++ntCYAAAA0N7VffSUYgF4Lto0UlXRngCIIEm1ja1Ky+nt1g+iyR0xAr+o2Mns8ngjCneAnik/SQNMtRlGs/epEG3tCQMAEAHD9GRlqwEiamhpByLAgUxGhATD0x0T8rLSku08x3oDcIIrRUBEQMSjp6qPlZ2L98xViy3AbBYmjM5SVKTb4yuvaYog2kdKSUq4/2fz1tw6e0xOhtkk4MWAwT6/GeLz/9hyrLR60JvyA6A9ASQaPyprxvhRigqdb24/c65pgLtVovSUpFfX33X34pm8ohV7PAktgGrjmURWi+nxlQtGpCcrKne4tKq2uS2cAEQcz361ZvGqJbOYltbDMXPGDYrADEaU7Hbb+ntuWr10lqLSPr/42Z7jPo83nCdKomkFuWtumaMp60MMnXHUG9+poAwEIxcZcyTZZk/Ke/TO+UvnTDablHWMx8qqvzxQEm74JQKAG2eNz0pzxN6EgyNmY0CqIzErM5Xn5KzQ4wVGQESGyHNcgtU0zJF4RWbqpPzs2ZPyJo/NsdssSs/r9vpe+2h3fVN7eP8lcmzcFcPjackoiZkAT61e/Mjt18tef6/9ewTgOGYxCTaLyWLi2SCm2x99feQ/Ow9FEijHxX9SHwWxEQARM1KTMlKThrj2e4vKn3ttS5fTPQQrpjghW2/tL+z3FZU//tI7Z6ob9Gt9kM+QAS1L4PH6Pv7m6LN//+RMdcOQbV3FCe0txMJCRMXlta9u3vnBjkJntwc4Hd/7AcJM3dSuWshKETm7PRkpiRPHZNtsZhBFvXpBe9BZC2CMzZmcP3vS6Asdzn1F5Zu27d++90RHp0txuoBm0JkAARBxmCNx2XVTF10zYVdh6cubvthz9LQUJihIw+h4FgQAVrNw67wp7294+JerbrSZTUMTzRlbQgtA+rB/kMxhjg1P3P7CY7clJVh0p4HuZxEBLCbhF3cvfPbBZRazoK9h+UciAAAIPPfEXQt0ly4g745WcglE1Nrp6nJ5FI2CGPQMAWNM4JjFLFjMwmA8Nlaz6Zm1SwpLKg8WV/TfydLqLClme8KvbPrivR0HeRbZThMGw3UZACJyHDMJfHKiNXd46uT87GsmjpoyNjfZbo0ifDo3M/XJVYvuP1Pj9vg0avK+xGwa2niho6qqEfio7t/epH8CYGhPtE4dm7t66ayVi2akOhKUHmzp3MnXTsn/6kCJskhhlYjZGICBiGLGovnhAj8c8Bwgdjrde46UrXt585rn3iw6U6O0Jsl228obZzA+1jkz8UF7g3AgXJfj/KK09bvjD77wr5KKOqXHmH/1ldnpKfoWQP26IwJjhT9U/O6fn3Z1K4vVHZmVGippSYtDgradcYjA2Od7inYfLlNUzmo2TR6TDaiD+aj2uqB+IDqd7q3fF5NCU47JSe8zCGtVCBkBNFVdhOOnazpdbkWFhg9LEpSm66hBmDFAMyIgNrZ2djiVCZCUYNWxAFrbkfT4/F6fX1ERgec47Jscq/ZVhETDs6BLsAi8WVC2ZiSlg4ZKyD6uRkP1J8pKczgSrYoKdXt8Yr8kA002AZkuKHza+1BCBICzJuYlKgyaa+10ef1x/xKqwRNaAInIo7DPjRcEaan2FTdMU1quvrldFHUrgN8nllXVq1234DJqzS1zZk7IU1q0vLYJREn7DtFQAiAC0Wd7ipuH5GkVskiEBLcvvOrptTcrnVC63N6Tlef7fa+vNudBMoMww4M/nH37073i0D+RLRDj7hcdduu6ny/829P3ZA5THFNe19RWVtWg/dsfZPcDEP1+8aWN2xKs5vuWz43kOSYkEUgSiFFfc/CRzpzAZw5zXH/V2HuXzZ1/9ZVKcwUCHCqtrGtq07MAAMDwQrvzqb98sOfY6dVLZ0/Kz06wmnryCC8DcURG8sSCKyLbUOzJRgRAhgyRMWYzC+kp9rwRaVPG5kwvGDk6Oz060wOAzy9u/f4Hn9eniw2ZsBfJ0OX2vrftwCe7j2WlJ9utZsZYv6/yBgACSLJZXlx3x5OrbpIi6bLw4td+IwY2cpDnObPA8xwb/FOcSs7W7Sos1cXtDwNvSSIChy63t7y6QXZxTJScZEPEYcq3D2OOJEnvbD1Q29gaQgBNKhJZMw//pB0iYFoJEj9YUrl5+4FgnfWA5vcDlNDa4Xxp47a6xlYdpWzopqID4vX7//zeV5/vKZJL2dBmi/iRCOAXpTc+/u7VzTv8fh2sfi9Fl+Hp/XB7fa9/tPv517d0hsvW06gquhegoaXj5U3bX/twt8vtHajr16IGOhbA6/N/e+TUho1bdx8+JRHpNFtPlwJ4fP5jZefe2rLnw68OX2jr0m9+EuhLAFGSGlo69hWX/3fXkZ0HS5taOoChgkRJTWoUOwHicA8GvtWqvav7XENr0Zma74+f2VdUfqam0eP2AjKlN74m7R8jAfyiVFJRxzEUo8sQIpIo8ARw8olSl8t9ocPZ0NJR09haeb7lbF1zTWNrW4dL9PmDDxVW7mUjoIrapiMnqyN0sDOGdU1tMTFOeBBmPjTYYxAhYoLVzA8ibTrwtYFAIBH5/KLPL0qiGAzu7H2Sc9SNjAgQbRaTScnGjtvrG4Ikg1i0AEQi6lIYuRbJYaPMNgh5KCJXt8cVRcE4E6MxQPuTEK3W8EfiitAvhgAqYwigMoYAKmMIoDKGACpjCKAyhgAqYwigMoYAKmMIoDKGACpjCKAy/wecpL0Fr/KzLQAAAIRlWElmTU0AKgAAAAgABQESAAMAAAABAAEAAAEaAAUAAAABAAAASgEbAAUAAAABAAAAUgEoAAMAAAABAAIAAIdpAAQAAAABAAAAWgAAAAAAAABIAAAAAQAAAEgAAAABAAOgAQADAAAAAQABAACgAgAEAAAAAQAAAligAwAEAAAAAQAAAlgAAAAAXKbvmwAAACV0RVh0ZGF0ZTpjcmVhdGUAMjAyNi0xMi0xMVQwNjoyMzoxNyswMDowMFzDuBgAAAAldEVYdGRhdGU6bW9kaWZ5ADIwMjYtMTItMTFUMDY6MjM6MTcrMDA6MDAtngCkAAAAKHRFWHRkYXRlOnRpbWVzdGFtcAAyMDI2LTEyLTExVDA2OjI2OjQ2KzAwOjAwcjXv7wAAABF0RVh0ZXhpZjpDb2xvclNwYWNlADEPmwJJAAAAEnRFWHRleGlmOkV4aWZPZmZzZXQAOTBZjN6bAAAAGHRFWHRleGlmOlBpeGVsWERpbWVuc2lvbgA2MDBDfVboAAAAGHRFWHRleGlmOlBpeGVsWURpbWVuc2lvbgA2MDDecreeAAAAAElFTkSuQmCC';
  const card = ({banco, titular, numero, tipo, moneda}) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="640" viewBox="0 0 1080 640" font-family="Arial, sans-serif">
<defs>
  <linearGradient id="hero" x2="100%" y2="100%"><stop stop-color="#158cc3"/><stop offset=".29" stop-color="#074e88"/><stop offset=".58" stop-color="#07366d"/><stop offset="1" stop-color="#087dc5"/></linearGradient>
  <linearGradient id="wave" x2="100%" y2="25%"><stop stop-color="#159bd9"/><stop offset=".42" stop-color="#6de0ff"/><stop offset="1" stop-color="#239cde"/></linearGradient>
  <linearGradient id="paper" x2="100%" y2="100%"><stop stop-color="#fff"/><stop offset="1" stop-color="#e0f0fc"/></linearGradient>
  <linearGradient id="number" x2="100%" y2="100%"><stop stop-color="#edf8ff"/><stop offset="1" stop-color="#c2e1f8"/></linearGradient>
  <linearGradient id="tile" x2="100%" y2="100%"><stop stop-color="#ecf6fd"/><stop offset="1" stop-color="#cce5fa"/></linearGradient>
  <clipPath id="frame"><rect x="1" y="1" width="1078" height="638" rx="37"/></clipPath>
</defs>
<g clip-path="url(#frame)">
  <rect width="1080" height="640" fill="url(#hero)"/>
  <path d="M-15 174C183 94 308 178 435 188s258-79 446-40c79 17 146 22 214-11v155H-15Z" fill="url(#wave)" opacity=".88"/>
  <path d="M-4 171C176 109 280 159 425 185c205 37 279-76 451-36 81 19 148 26 205-6" stroke="#85dcff" stroke-width="2.5" fill="none" opacity=".9"/>
  <path d="M-7 211c113-71 200-77 332-36 152 47 223 56 385 4 132-42 233 3 377 53v56H-7Z" fill="#9ee7ff" opacity=".45"/>
  <rect x="40" y="46" width="256" height="85" rx="43" fill="#fff"/>
  <image x="63" y="53" width="210" height="70" href="${aqLogo}"/>
  <path d="M331 45v86" stroke="#bde9ff" stroke-width="1.4" opacity=".8"/>
  <text x="371" y="73" font-size="20" letter-spacing="3" font-weight="bold" fill="#d8efff">DATOS PARA TRANSFERENCIAS</text>
  <text x="369" y="123" font-size="${size(banco,52,490)}" font-weight="bold" fill="#fff">${safe(banco)}</text>
  <rect x="914" y="36" width="113" height="107" rx="19" fill="#fff"/>
  <rect x="921" y="43" width="99" height="93" rx="13" fill="#07335d"/>
  <image x="928" y="46" width="86" height="86" href="${biLogo}"/>
  <rect x="1" y="210" width="1078" height="430" rx="45" fill="url(#paper)"/>
  <path d="M630 641c99-49 181-64 250-60 79 4 139-9 201-51v111Z" fill="#b4dcfa" opacity=".56"/>
  <path d="M695 641c87-36 144-79 230-82 67-2 109-27 155-45v127Z" fill="#90c9f2" opacity=".29"/>
  <g fill="url(#tile)">
    <rect x="49" y="255" width="78" height="78" rx="19"/>
    <rect x="49" y="423" width="63" height="63" rx="17"/>
    <rect x="49" y="545" width="63" height="63" rx="17"/>
  </g>
  <g stroke="#13518a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <g transform="translate(67 271) scale(1.75)"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/></g>
    <g transform="translate(62 435) scale(1.55)"><circle cx="12" cy="7.5" r="4"/><path d="M3.5 20c.2-4.4 3.5-7 8.5-7s8.3 2.6 8.5 7c-3.4 2-13.6 2-17 0Z"/></g>
    <g transform="translate(62 557) scale(1.55)"><ellipse cx="12" cy="6" rx="8" ry="4"/><path d="M4 6v12c0 2 3.6 4 8 4s8-2 8-4V6M4 12c0 2 3.6 4 8 4s8-2 8-4"/></g>
  </g>
  <text x="161" y="261" font-size="22" letter-spacing="3" font-weight="bold" fill="#24527b">NÚMERO DE CUENTA</text>
  <rect x="156" y="273" width="866" height="101" rx="26" fill="url(#number)"/>
  <text x="175" y="348" font-size="${size(numero,82,790)}" letter-spacing="2" font-weight="bold" fill="#062a52">${safe(numero)}</text>
  <path d="M49 398H1022M49 522H1022" stroke="#c6ddf0" stroke-width="1.4"/>
  <text x="142" y="443" font-size="21" letter-spacing="3" font-weight="bold" fill="#24527b">TITULAR</text>
  <text x="141" y="487" font-size="${size(titular,41)}" font-weight="bold" fill="#0b2b51">${safe(titular)}</text>
  <text x="142" y="585" font-size="${size(tipo+' · '+moneda,30)}" fill="#2a557b">${safe(tipo)} · ${safe(moneda)}</text>
</g>
<rect x="1" y="1" width="1078" height="638" rx="37" fill="none" stroke="#d4e8f7" stroke-width="2"/>
</svg>`;
  const preview = value => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(card(value));
  const clear = () => {
    img.hidden = actions.hidden = true;
    img.removeAttribute('src');
    img.alt = '';
    account = numberField.value = '';
    manual.hidden = true;
    result.textContent = '';
    download.disabled = false;
  };
  pop.addEventListener('close', () => { ++request; clear(); });
  pop.querySelector('[data-aqt-close]').addEventListener('click', () => pop.close());
  document.querySelectorAll('[data-aqt-open]').forEach(b => b.addEventListener('click', async () => {
    if (!CU?.id || pop.open) return;
    const id = ++request;
    clear();
    result.textContent = 'Cargando datos de depósito…';
    pop.showModal();
    try {
      const {data,error} = await sb.from('aq_tarjeta_transferencias')
        .select('banco,titular,numero,tipo,moneda').eq('id',1).maybeSingle();
      if (id !== request || !pop.open) return;
      if (error || !data || !/^\d{6,18}$/.test(data.numero)) throw new Error('unavailable');
      const {banco,titular,numero,tipo,moneda} = data;
      img.alt = `${banco}. Número de cuenta: ${numero}. Titular: ${titular}. ${tipo} en ${moneda}.`;
      img.src = preview(data);
      await img.decode();
      if (id !== request || !pop.open) return;
      account = numero;
      img.hidden = actions.hidden = false;
      result.textContent = '';
    } catch {
      if (id === request && pop.open) result.textContent = 'No se pudieron cargar los datos. Cerrá la tarjeta y volvé a abrirla con conexión.';
    }
  }));
  const selectNumber = () => {
    numberField.focus({preventScroll:true});
    numberField.select();
    numberField.setSelectionRange(0,numberField.value.length);
  };
  numberField.addEventListener('focus', () => numberField.select());
  copy.addEventListener('click', async () => {
    if (!account) return;
    const id = request;
    const numero = account;
    const alreadyManual = !manual.hidden;
    numberField.value = numero;
    manual.hidden = false;
    let copied = false;
    try {
      selectNumber();
      copied = document.execCommand('copy');
    } catch {}
    if (!copied) {
      try {
        await navigator.clipboard.writeText(numero);
        copied = true;
      } catch {}
    }
    if (!pop.open || id !== request) return;
    if (copied) {
      if (!alreadyManual) {
        manual.hidden = true;
        copy.focus({preventScroll:true});
      }
      result.textContent = 'Número de cuenta copiado.';
    } else {
      selectNumber();
      result.textContent = 'El número quedó seleccionado. Presioná Ctrl+C o mantenelo presionado para copiar.';
    }
  });
  download.addEventListener('click', () => {
    if (img.hidden || !img.complete || !account) return;
    const id = request;
    download.disabled = true;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1620;
      canvas.height = 960;
      canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
      canvas.toBlob(blob => {
        if (!pop.open || id !== request) return;
        download.disabled = false;
        if (!blob) { result.textContent = 'No se pudo descargar la imagen.'; return; }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'Aquabri-datos-para-transferencias.png';
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url),10000);
      },'image/png');
    } catch {
      download.disabled = false;
      result.textContent = 'No se pudo descargar la imagen.';
    }
  });
})();


(() => {
 const pop=document.getElementById('aq-transfer-pop');
 if(!pop)return;
 let cached=null;
 async function data(){
   if(cached)return cached;
   const {data,error}=await sb.from('aq_tarjeta_transferencias').select('titular,numero,tipo,moneda,qr_payload').eq('id',2).maybeSingle();
   if(error||!data?.qr_payload)throw Error('QR no disponible');
   return cached=data;
 }
 function panel(bank=false){
   const box=document.createElement('section');
   box.style.cssText='background:#fff;color:#222;border:1px solid #d8e2ec;border-radius:12px;padding:12px;margin:8px 0;text-align:center;';
   const heading=document.createElement('strong'); heading.textContent='Zigi · Banco Industrial'; heading.style.cssText='display:block;color:#5627a8;font-size:19px';box.append(heading);
   const status=document.createElement('div'); status.textContent='Cargando QR…';box.append(status);
   const image=document.createElement('img');image.alt='QR de pago Zigi';image.style.cssText='display:none;width:220px;max-width:100%;height:auto;margin:8px auto;image-rendering:pixelated';box.append(image);
   const info=document.createElement('div');box.append(info);
   const copy=document.createElement('button');copy.type='button';copy.className='btn';copy.textContent='Copiar cuenta Zigi';copy.hidden=true;box.append(copy);
   const note=document.createElement('small');note.style.display='block';note.textContent='Verificá el ingreso antes de finalizar la venta.';box.append(note);
   if(!bank){const bi=document.createElement('button');bi.type='button';bi.className='btn';bi.textContent='Ver cuentas bancarias';bi.style.marginTop='6px';bi.onclick=()=>document.querySelector('[data-aqt-open]')?.click();box.append(bi);}
   let loading=false;
   box.load=async()=>{if(loading)return;loading=true;try{
      const d=await data();const qr=qrcode(0,'M');qr.addData(d.qr_payload);qr.make();
      image.src=qr.createDataURL(6,24);image.style.display='block';
      info.textContent=d.titular+' · '+d.numero+' · '+d.tipo+' · GTQ';
      copy.hidden=false;copy.onclick=async()=>{try{await navigator.clipboard.writeText(d.numero);status.textContent='Cuenta copiada';}catch{status.textContent=d.numero;}};
      status.textContent='';
   }catch{status.textContent='No se pudo cargar el QR. Usá los datos bancarios o volvé a intentar.';}finally{loading=false;}};
   return box;
 }
 const bank=panel(true);pop.append(bank); 
 new MutationObserver(()=>{if(pop.open){cached=null;bank.load();}}).observe(pop,{attributes:true,attributeFilter:['open']});
 for(const [id,totalId] of [['pos-medio-pago','pos-total'],['v-medio-pago','cart-total']]){
   const select=document.getElementById(id);if(!select)continue;
   const box=panel();const amount=document.createElement('div');amount.style.fontWeight='bold';box.prepend(amount);
   box.style.display='none';select.parentElement.after(box);
   let previous=false;
   const sync=()=>{const visible=select.value==='transferencia'&&!(id==='v-medio-pago'&&document.getElementById('v-credito')?.value==='1');box.style.display=visible?'block':'none';if(visible){amount.textContent=document.getElementById(totalId)?.textContent||'';if(!previous)box.load();}previous=visible;};
   select.addEventListener('change',sync);const total=document.getElementById(totalId);if(total)new MutationObserver(sync).observe(total,{childList:true,characterData:true,subtree:true});
   document.getElementById('btn-credito')?.addEventListener('click',()=>queueMicrotask(sync));
   setInterval(()=>{if(previous!== (select.value==='transferencia'&&!(id==='v-medio-pago'&&document.getElementById('v-credito')?.value==='1')))sync();},350);
 }
})();
