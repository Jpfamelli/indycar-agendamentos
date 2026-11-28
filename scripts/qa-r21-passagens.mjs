// R21 · Passagens, no Chrome de verdade: a Casa (arquivos de verdade + Supabase de mentira) na frente da Central de
// mentira da R20 (CRM + Atendimento + Orçador num endereço só, com os cabeçalhos de segurança de verdade).
//   1) a Casa em 1440 e 375, escuro e claro: cartão único, sem cartão do Orçador, links apontando para dentro de /crm/;
//   2) clicar numa conversa abre o app na aba "indycar-crm", na conversa pedida; clicar de novo NÃO abre outra aba;
//   3) com o app avisando que está aberto (o que a frente Revisão vai ligar em apps/crm), o pedido chega pelo "#"
//      sem recarregar a página (a ficha pela metade continua lá);
//   4) recepção e mecânico: sem cartão do app; quem só tem o Orçador continua com o cartão dele.
//   COOP_CASA=same-origin-allow-popups roda com a política antiga da Casa (mostra o defeito: uma aba a cada clique).
// Uso: node scripts/qa-r21-passagens.mjs [pasta-das-fotos]     (porta: PORT, padrão 39420)
import { createRequire } from 'node:module';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { subirCentralR20 } from './mock-central-r20.mjs';
const require = createRequire(import.meta.url);
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const puppeteer = require(resolve(RAIZ, '../indycar-ferramentas/node_modules/puppeteer-core'));
const PORTA = Number(process.env.PORT) || 39420;
const COOP_CASA = process.env.COOP_CASA || 'same-origin';
const SAIDA = resolve(process.argv[2] || 'qa-out/r21');
mkdirSync(SAIDA, { recursive: true });
setTimeout(() => { console.log('FALHOU  tempo esgotado (4 min)'); process.exit(3); }, 240000).unref();
const MOCK = readFileSync(join(RAIZ, 'tests/r9-casa-mock/dados.js'), 'utf8') + '\n' + readFileSync(join(RAIZ, 'tests/r10-casa-mock/supabase-falso.js'), 'utf8');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const falhas = [];
const conferir = (ok, msg) => { console.log((ok ? 'ok      ' : 'FALHOU  ') + msg); if (!ok) falhas.push(msg); };

const central = await subirCentralR20({ porta: PORTA });
const BASE = central.base;
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--no-sandbox', '--disable-background-networking'], protocolTimeout: 20000 });
const abasDoApp = () => browser.targets().filter((t) => t.type() === 'page' && new URL(t.url() || 'about:blank').pathname === '/crm/');

/** A Casa de verdade neste endereço: os arquivos do disco, o Supabase de mentira e a política de abas da Central. */
async function abrirCasa(cenario, { largura = 1440, tema = 'escuro', orcadorNaCentral = true } = {}) {
  const page = await browser.newPage(); const erros = [];
  page.on('pageerror', (e) => erros.push(String(e.message)));
  page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  await page.setViewport({ width: largura, height: largura < 600 ? 812 : 900 });
  await page.setBypassServiceWorker(true);
  await page.evaluateOnNewDocument((c, t) => {
    if (location.pathname !== '/') return;
    window.__CENARIO = c;
    try { navigator.serviceWorker.register = () => Promise.resolve({}); } catch {}
    try { localStorage.setItem('indycar_tema', t); } catch {}
  }, cenario, tema);
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const u = new URL(req.url());
    if (u.hostname === 'cdn.jsdelivr.net' && /supabase/.test(u.pathname)) return req.respond({ status: 200, contentType: TIPOS['.js'], headers: { 'Access-Control-Allow-Origin': '*' }, body: MOCK });
    if (u.origin !== BASE) return req.respond({ status: 204, body: '' });
    const json = (o) => req.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
    if (u.pathname === '/api/central/config') return json({ supabaseUrl: 'https://mentira.supabase.co', supabaseAnonKey: 'x', versao: 'r21', apps: {}, orcadorNaCentral });
    if (u.pathname === '/api/central/saude-apps') return json({ verificado_em: Date.now(), apps: {}, internos: {} });
    if (u.pathname === '/api/central/faturamento') return json({ faturamento: { mes: 48250, sem_valor_semana: 2 } });
    if (u.pathname === '/agenda/api/agendamentos') return json([]);
    if (u.pathname === '/sw.js') return req.respond({ status: 200, contentType: TIPOS['.js'], body: '' });
    if (u.pathname === '/manifest.json') return req.respond({ status: 200, contentType: TIPOS['.json'], body: readFileSync(join(RAIZ, 'casa/manifest.json')) });
    if (u.pathname === '/') {
      const html = readFileSync(join(RAIZ, 'casa/index.html'), 'utf8').replace(/ integrity="[^"]*"/g, '');
      return req.respond({ status: 200, contentType: TIPOS['.html'], headers: { 'Cross-Origin-Opener-Policy': COOP_CASA }, body: html });
    }
    if (/^\/casa\/[\w.-]+$/.test(u.pathname)) {
      const arq = join(RAIZ, u.pathname);
      if (!existsSync(arq)) return req.respond({ status: 404, body: '' });
      return req.respond({ status: 200, contentType: TIPOS[u.pathname.slice(u.pathname.lastIndexOf('.'))] || 'application/octet-stream', body: readFileSync(arq) });
    }
    return req.continue();
  });
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#casa:not([hidden])', { timeout: 10000 });
  await espera(1500);
  return { page, erros };
}
const medir = (page) => page.evaluate(() => ({
  largo: document.documentElement.scrollWidth > window.innerWidth + 1,
  pequenos: [...document.querySelectorAll('a[href], button, input, summary')].filter((e) => { const st = getComputedStyle(e); if (st.display === 'none' || st.visibility === 'hidden' || e.closest('[hidden]')) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.height < 43.5 || r.width < 43.5); }).map((e) => (e.id || e.className || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)).slice(0, 6),
}));
const linksDaCasa = (page) => page.evaluate(() => {
  const a = (s) => [...document.querySelectorAll(s)].filter((e) => !e.closest('[hidden]') && getComputedStyle(e).display !== 'none').map((e) => ({ texto: e.innerText.replace(/\s+/g, ' ').trim().slice(0, 70), href: e.getAttribute('href'), alvo: e.getAttribute('target'), app: e.dataset.app || '' }));
  return { cartoes: a('#gradeApps a.app'), heroi: a('#heroiNums a'), atencao: a('#listaAtencao a, #atencao a'), todos: a('#casa a[href]') };
});
const fechar = async (page) => { try { await page.close(); } catch { /* já foi */ } };
const fecharAbasDoApp = async () => { for (const t of abasDoApp()) { const p = await t.page().catch(() => null); if (p) await fechar(p); } await espera(200); };

try {
  /* o papel no CRM de mentira fica num cookie: uma visita rápida deixa o gestor logado para as abas que a Casa abrir */
  { const p = await browser.newPage(); await p.goto(BASE + '/crm/?papel=gestor', { waitUntil: 'domcontentloaded' }); await espera(1500); await fechar(p); }

  /* ---------- 1) a Casa: cartão único, sem Orçador separado, links para dentro do app ---------- */
  for (const tema of ['escuro', 'claro']) {
    for (const largura of [1440, 375]) {
      const { page, erros } = await abrirCasa({ papel: 'gestor', zap: 'ok' }, { largura, tema });
      const l = await linksDaCasa(page);
      const m = await medir(page);
      const nome = `casa-gestor-${largura}-${tema}`;
      await page.screenshot({ path: join(SAIDA, nome + '.png'), fullPage: true });
      const nomes = l.cartoes.map((c) => c.texto.split(' ').slice(1).join(' '));
      conferir(l.cartoes.some((c) => /CRM e Atendimento/i.test(c.texto)) && !l.cartoes.some((c) => c.app === 'orcador' || c.app === 'atendimento'), `${nome}: um cartão "CRM e Atendimento" e nenhum do Orçador (${l.cartoes.map((c) => c.app).join(', ')})`);
      const cartao = l.cartoes.find((c) => c.app === 'crm');
      conferir(!!cartao && new URL(cartao.href, BASE).pathname === '/crm/' && cartao.alvo === 'indycar-crm', `${nome}: o cartão abre /crm/ na aba indycar-crm (${cartao && cartao.href})`);
      const velhos = l.todos.filter((x) => /^(https?:\/\/[^/]+)?\/(atendimento|orcador)(\/|$)/.test(x.href || ''));
      conferir(velhos.length === 0, `${nome}: nenhum link para /atendimento/ ou /orcador/ sozinho (${velhos.map((x) => x.href).slice(0, 3).join(' ')})`);
      const doApp = l.todos.filter((x) => new URL(x.href || '/', BASE).pathname === '/crm/');
      conferir(doApp.length >= 2 && doApp.every((x) => x.alvo === 'indycar-crm'), `${nome}: ${doApp.length} links do app, todos na aba indycar-crm`);
      conferir(!l.todos.some((x) => /(^| )(Atendimento|CRM)( ›|$)/.test(x.texto.replace('CRM e Atendimento', ''))), `${nome}: nenhum "Atendimento" ou "CRM" sozinho nos links`);
      conferir(!m.largo, `${nome}: sem rolagem lateral`);
      if (largura < 600) conferir(m.pequenos.length === 0, `${nome}: toques de 44 px (${m.pequenos.join(', ')})`);
      conferir(erros.length === 0, `${nome}: zero erro de console (${erros.slice(0, 2).join(' | ')})`);
      if (largura === 1440 && tema === 'escuro') console.log('        links do app na Casa: ' + doApp.map((x) => x.texto + ' → ' + x.href.replace(BASE, '')).join('\n                              '));
      await fechar(page);
    }
  }

  /* ---------- 2) uma aba só: conversa, depois o cartão, depois outra conversa ---------- */
  {
    const { page, erros } = await abrirCasa({ papel: 'gestor', zap: 'ok' });
    const conversa = await page.evaluateHandle(() => [...document.querySelectorAll('#casa a[href]')].find((a) => /aba=conversas&painel=1/.test(a.getAttribute('href'))) || null);
    const temConversa = await page.evaluate((a) => !!a, conversa);
    conferir(temConversa, 'a Casa tem um link de conversa de cliente (painel=1)');
    if (temConversa) {
      const href = await page.evaluate((a) => a.getAttribute('href'), conversa);
      await page.evaluate((a) => a.scrollIntoView({ block: 'center' }), conversa); await conversa.click(); await espera(4500);
      let abas = abasDoApp();
      conferir(abas.length === 1, `clique na conversa: UMA aba do app (${abas.length})`);
      const app = abas[0] ? await abas[0].page() : null;
      if (app) {
        await app.bringToFront(); await espera(1500);
        const st = await app.evaluate(() => ({ nome: window.name, url: location.pathname + location.search + location.hash, aba: (document.querySelector('.view.active') || {}).id || '', moldura: (document.querySelector('#r20Conversas iframe, iframe#fConversas, #view-conversas iframe') || {}).src || '' }));
        conferir(st.nome === 'indycar-crm', `a aba aberta se chama indycar-crm (${st.nome})`);
        conferir(st.aba === 'view-conversas', `o app abriu nas Conversas (${st.aba}); pedido: ${href.replace(BASE, '')}`);
        conferir(/[?&](tel|conversa)=/.test(st.moldura), `a conversa pedida chegou à moldura (${st.moldura.replace(BASE, '')})`);
        conferir(!/[?&](tel|atd)=/.test(st.url), `o telefone não fica na barra de endereço (${st.url})`);
        await app.screenshot({ path: join(SAIDA, 'app-conversa-vinda-da-casa-1440.png') });
        /* o cartão do app, com a aba já aberta: continua UMA aba */
        await page.bringToFront();
        await page.click('#gradeApps a.app[data-app="crm"]'); await espera(3500);
        abas = abasDoApp();
        conferir(abas.length === 1, `clique no cartão com o app aberto: continua UMA aba (${abas.length})`);
      }
    }
    conferir(erros.length === 0, `Casa: zero erro de console no vai e vem (${erros.slice(0, 2).join(' | ')})`);

    /* ---------- 3) com o app avisando que está aberto: o pedido chega no "#" e a página NÃO recarrega ---------- */
    const app = abasDoApp()[0] ? await abasDoApp()[0].page() : null;
    if (app && temConversa) {
      /* o que a frente Revisão liga em apps/crm (contrato em r8/feito/R21-passagens.md): responder no canal e ler "#ir=" */
      await app.evaluate(() => {
        window.__naoRecarregou = 'viva-' + Math.random(); window.__pedidos = [];
        const canal = window.__canal = new BroadcastChannel('indycar-crm');
        canal.onmessage = (e) => { if (e.data && e.data.tipo === 'indycar:crm-ping') canal.postMessage({ tipo: 'indycar:crm-aqui', v: 1 }); };
        canal.postMessage({ tipo: 'indycar:crm-aqui', v: 1 });
        addEventListener('hashchange', () => { const m = /^#ir=(.*)$/.exec(location.hash); if (m) { window.__pedidos.push(decodeURIComponent(m[1])); history.replaceState(null, '', location.pathname + '#conversas'); } });
      });
      const marca = await app.evaluate(() => window.__naoRecarregou);
      await espera(400);
      const sabe = await page.evaluate(() => window.CasaLogica.passagens.crmAberto());
      conferir(sabe === true, 'a Casa fica sabendo que o app está aberto (canal indycar-crm)');
      await page.bringToFront();
      await page.evaluate((a) => a.scrollIntoView({ block: 'center' }), conversa); await conversa.click(); await espera(1500);
      const depois = await app.evaluate(() => ({ marca: window.__naoRecarregou, pedidos: window.__pedidos, url: location.pathname + location.search + location.hash }));
      conferir(abasDoApp().length === 1, `pedido com o app aberto: continua UMA aba (${abasDoApp().length})`);
      conferir(depois.marca === marca, 'a página do app NÃO recarregou (a ficha pela metade continua lá)');
      conferir(depois.pedidos.length === 1 && /^aba=conversas&painel=1&atd=/.test(depois.pedidos[0]), `o pedido chegou inteiro pelo "#" (${depois.pedidos.join(' | ')})`);
      await page.bringToFront(); await espera(300);
      await page.click('#gradeApps a.app[data-app="crm"]'); await espera(1200);
      const cartao = await app.evaluate(() => ({ marca: window.__naoRecarregou, pedidos: window.__pedidos }));
      conferir(cartao.marca === marca && cartao.pedidos.length === 2 && cartao.pedidos[1] === '', 'o cartão do app só traz a aba para a frente: não recarrega nem pede nada');
      /* a aba do app fecha: a Casa volta ao endereço inteiro */
      await app.evaluate(() => { window.__canal.onmessage = null; window.__canal.postMessage({ tipo: 'indycar:crm-saiu' }); }); await espera(300);   // o que o app faz ao fechar (pagehide)
      await fechar(app); await espera(700);
      conferir(await page.evaluate(() => window.CasaLogica.passagens.crmAberto()) === false, 'app fechado: a Casa volta a mandar o endereço inteiro');
    }
    await fechar(page); await fecharAbasDoApp();
  }

  /* ---------- 4) quem não entra no app ---------- */
  for (const [papel, largura] of [['agenda', 375], ['mecanico', 375]]) {
    const { page, erros } = await abrirCasa({ papel, zap: 'ok' }, { largura });
    const l = await linksDaCasa(page);
    await page.screenshot({ path: join(SAIDA, `casa-${papel}-${largura}-escuro.png`), fullPage: true });
    conferir(!l.todos.some((x) => new URL(x.href || '/', BASE).pathname === '/crm/'), `${papel}: nenhum link para o app (não entra nele)`);
    conferir(erros.length === 0, `${papel}: zero erro de console (${erros.slice(0, 2).join(' | ')})`);
    await fechar(page);
  }
  {
    /* Orçador fora da Central (Netlify): o cartão dele continua, porque a aba Orçador do app não existe lá */
    const { page } = await abrirCasa({ papel: 'gestor', zap: 'ok' }, { orcadorNaCentral: false });
    const l = await linksDaCasa(page);
    conferir(l.cartoes.some((c) => c.app === 'orcador'), 'Orçador fora da Central: o cartão do Orçador continua');
    await fechar(page);
  }
} catch (e) {
  conferir(false, 'roteiro quebrou: ' + (e && e.stack || e));
} finally {
  await browser.close().catch(() => {});
  central.parar();
}
console.log(falhas.length ? `\n${falhas.length} FALHA(S)` : '\nTUDO CERTO');
process.exit(falhas.length ? 1 : 0);
