// Roteiro de navegador da RODADA 21 (28/11/2026): revisão independente do app unificado "CRM e Atendimento".
// Tenta QUEBRAR o que a rodada 20 deixou sem prova. SÓ a Central de mentira (scripts/mock-central-r20.mjs): nenhum
// WhatsApp, nenhum banco real. Os dois service workers e os cabeçalhos de segurança são os de verdade; o microfone é
// o de mentira do Chrome (--use-fake-device-for-media-stream), que prova a PERMISSÃO dentro da moldura.
//
//   node testes/r21-navegador.mjs             → provas (ok / FALHOU) e capturas em qa-out/r21/ (na raiz do monorrepo)
//   node testes/r21-navegador.mjs --rapido    → só 1440 escuro e 375 escuro
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { subirCentralR20 } from '../../../scripts/mock-central-r20.mjs';

const require = createRequire(import.meta.url);
const MONO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const puppeteer = require(process.env.PUPPETEER_CORE || resolve(MONO, '../indycar-ferramentas/node_modules/puppeteer-core'));
const SAIDA = join(MONO, 'qa-out', 'r21');
mkdirSync(SAIDA, { recursive: true });
const RAPIDO = process.argv.includes('--rapido');
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const ate = async (fn, ms = 12000, passo = 150) => { const fim = Date.now() + ms; for (;;) { let v = null; try { v = await fn(); } catch { v = null; } if (v) return v; if (Date.now() > fim) return null; await espera(passo); } };

const central = await subirCentralR20({ porta: Number(process.env.PORT) || 3760 });
const BASE = central.base;
const CAMILA = { nome: 'Camila Rodrigues', tel: '12996830111' };
const cabCrm = { 'Content-Type': 'application/json', Authorization: 'Bearer mock', Cookie: 'mock_papel=gestor' };
const leadsDoCrm = async () => (await fetch(`${BASE}/crm/api/leads`, { headers: cabCrm })).json();
const so = (v) => String(v ?? '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
const daCamila = async () => (await leadsDoCrm()).filter((l) => so(l.telefone) === CAMILA.tel);
await fetch(`${BASE}/crm/api/leads`, { method: 'POST', headers: cabCrm, body: JSON.stringify({ nome: CAMILA.nome, telefone: CAMILA.tel, status: 'contato', servico: 'Alinhamento 3D', carro_modelo: 'Corolla 2020', origem: 'meta', responsavel_id: 'aaaaaaaa-aaaa-4aaa-8aaa-000000000001' }) });

const resultados = [];
const conferir = (nome, ok, detalhe = '') => { resultados.push({ nome, ok: !!ok, detalhe: String(detalhe) }); console.log(`${ok ? 'ok     ' : 'FALHOU '} ${nome}${detalhe ? '  (' + String(detalhe).slice(0, 260) + ')' : ''}`); };

const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', protocolTimeout: 60000,
  args: ['--no-sandbox', '--disable-background-networking', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });

/* pedidos que o roteiro atrasa de propósito: [trecho do endereço, ms] */
async function abrir({ papel = 'gestor', w = 1440, tema = 'escuro', atrasos = [] } = {}) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const erros = [], pedidos = [];
  page.on('pageerror', (e) => erros.push('erro: ' + String(e.message).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('wss://supabase-falso')) erros.push('console: ' + m.text().slice(0, 160) + ' @ ' + String(m.location()?.url || '').slice(0, 90)); });
  page.on('dialog', (d) => d.accept());
  await page.setViewport({ width: w, height: w < 768 ? 812 : 900, deviceScaleFactor: 1, isMobile: w < 768, hasTouch: w < 768 });
  await page.evaluateOnNewDocument((t) => { try { localStorage.setItem('indycar_tema', t); } catch { /* sem storage */ } }, tema);
  await page.setRequestInterception(true);
  page.on('request', async (req) => {
    const url = req.url();
    if (url.startsWith(BASE)) {
      if (req.method() !== 'GET') pedidos.push(req.method() + ' ' + new URL(url).pathname);
      const a = atrasos.find(([trecho]) => url.includes(trecho));
      if (a) await espera(a[1]);
      return req.continue().catch(() => {});
    }
    if (url.startsWith('data:') || url.startsWith('blob:')) return req.continue().catch(() => {});
    return req.respond({ status: 204, body: '' }).catch(() => {});
  });
  await page.goto(`${BASE}/crm/?papel=${papel}`, { waitUntil: 'domcontentloaded' });
  return { page, erros, pedidos, ctx, w, tema, papel, atrasos, cel: w < 768, rot: `[${papel} ${w} ${tema}]` };
}
const moldura = async (page, id) => { const h = await page.$('#' + id); return h ? h.contentFrame() : null; };
const foto = (s, nome) => s.page.screenshot({ path: join(SAIDA, `${nome}-${s.w}-${s.tema}.png`) });
const irAba = async (s, v) => { await s.page.evaluate((x) => document.querySelector(`.ic-abas .nav-item[data-view="${x}"]`).click(), v); await espera(500); };
const pronto = (s) => ate(() => s.page.evaluate(() => typeof PERFIL !== 'undefined' && !!PERFIL && !!window.R20Tela && window.R20Tela.estado.entradaLida), 25000);
const buscar = async (page, texto) => { await page.evaluate((t) => { const b = document.querySelector('#search'); b.value = t; b.dispatchEvent(new Event('input', { bubbles: true })); }, texto); await espera(500); };
const chatDe = (fr) => fr.evaluate(() => (!document.getElementById('telaApp').hidden && !document.getElementById('chat').hidden ? document.getElementById('chatNome').textContent.trim() : ''));
const semRolagem = (alvo) => alvo.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const toquesPequenos = (alvo, seletor) => alvo.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.height < 43.5 || r.width < 43.5); }).map((e) => (e.id || e.className || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)).slice(0, 6), seletor);
/** Abre o funil filtrado na Camila e o painel "Ver conversa" dela; devolve a moldura do painel já com a conversa. */
async function painelDaCamila(s) {
  const { page } = s;
  await irAba(s, 'pipeline');
  await ate(() => page.evaluate(() => document.querySelectorAll('.kb-card').length > 0));
  await buscar(page, 'Camila');
  await page.evaluate(() => document.querySelector('.kb-card .kb-conversa').click());
  const fr = await ate(() => moldura(page, 'r20MolduraPainel'));
  await ate(async () => (await chatDe(fr)) === CAMILA.nome, 20000);
  return fr;
}

/* =====================================================================================================
   1) O que a rodada 20 deixou "não testado": microfone, anexo, colar imagem, Esc, voltar, troca rápida
   ===================================================================================================== */
async function dentroDaMoldura(w, tema) {
  const s = await abrir({ papel: 'gestor', w, tema });
  const { page, rot } = s;
  conferir(`${rot} o app abre`, await pronto(s));
  const fr = await painelDaCamila(s);
  conferir(`${rot} "Ver conversa" abre a conversa da Camila`, (await chatDe(fr)) === CAMILA.nome);

  /* ---- microfone dentro da moldura ---- */
  const mic = await fr.evaluate(async () => {
    const pol = document.featurePolicy || document.permissionsPolicy;
    const out = { politica: pol ? pol.allowsFeature('microphone') : null };
    try { const f = await navigator.mediaDevices.getUserMedia({ audio: true }); out.faixas = f.getAudioTracks().length; f.getTracks().forEach((t) => t.stop()); } catch (e) { out.erro = e.name + ': ' + e.message; }
    return out;
  });
  conferir(`${rot} microfone liberado dentro da moldura (allow do iframe + Permissions-Policy das duas páginas)`, mic.politica !== false && mic.faixas === 1 && !mic.erro, JSON.stringify(mic));
  const enviosAntes = (await (await fetch(`${BASE}/atendimento/api/_envios`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).json()).envios.length;
  await fr.evaluate(() => document.getElementById('btnAudio').click());
  const gravando = await ate(() => fr.evaluate(() => document.getElementById('btnAudio').classList.contains('gravando') && !document.getElementById('audioStatus').hidden && document.getElementById('audioStatus').textContent), 8000);
  conferir(`${rot} o botão 🎤 grava de verdade dentro do painel`, !!gravando, String(gravando));
  if (!s.cel && tema === 'escuro') await foto(s, '01-gravando-audio');
  await espera(1300);
  await fr.evaluate(() => document.getElementById('btnAudio').click());   // para: converte e manda (para o servidor de mentira)
  const parou = await ate(() => fr.evaluate(() => !document.getElementById('btnAudio').classList.contains('gravando') && !document.getElementById('btnAudio').disabled && document.getElementById('audioStatus').hidden), 20000);
  const enviosDepois = (await (await fetch(`${BASE}/atendimento/api/_envios`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).json()).envios.length;
  conferir(`${rot} parar a gravação converte e entrega o áudio (ao servidor de mentira) sem erro`, parou, `envios ${enviosAntes} → ${enviosDepois}`);

  /* ---- anexar arquivo e colar imagem ---- */
  const png = join(SAIDA, '_teste.png');
  writeFileSync(png, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC', 'base64'));
  const entrada = await fr.$('#arquivoInput');
  await entrada.uploadFile(png);
  const previa = await ate(() => fr.evaluate(() => !!document.querySelector('#anexoPrevia img') && document.querySelector('#anexoPrevia small')?.textContent), 6000);
  conferir(`${rot} anexar foto dentro do painel mostra a prévia (nada é enviado sem a pessoa confirmar)`, /_teste\.png/.test(previa || ''), String(previa));
  await fr.evaluate(() => { for (const b of document.querySelectorAll('#modalAnexoBg [data-fechar], #modalAnexoBg .modal-x, #btnCancelarAnexo')) b.click(); document.querySelectorAll('.modal-bg.aberto').forEach((m) => m.classList.remove('aberto')); document.getElementById('anexoPrevia').innerHTML = ''; });
  const colou = await fr.evaluate(async () => {
    const bytes = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC'), (c) => c.charCodeAt(0));
    const dt = new DataTransfer(); dt.items.add(new File([bytes], 'image.png', { type: 'image/png' }));
    const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
    document.getElementById('campoMensagem').dispatchEvent(ev);
    await new Promise((r) => setTimeout(r, 300));
    return { barrado: ev.defaultPrevented, previa: document.querySelector('#anexoPrevia small')?.textContent || '' };
  });
  conferir(`${rot} colar uma imagem (Ctrl+V) no campo de mensagem vira anexo com prévia`, colou.barrado && /^imagem-/.test(colou.previa), JSON.stringify(colou));
  await fr.evaluate(() => { document.querySelectorAll('.modal-bg.aberto').forEach((m) => m.classList.remove('aberto')); });

  /* ---- foco e teclado ---- */
  await page.evaluate(() => document.getElementById('r20PainelFechar').click());
  await espera(200);
  await page.evaluate(() => { const b = document.querySelector('.kb-card .kb-conversa'); b.focus(); b.click(); });
  await ate(async () => (await chatDe(fr)) === CAMILA.nome, 15000);
  const foco = await page.evaluate(() => ({ em: document.activeElement?.id, rotulo: document.getElementById('r20Painel').getAttribute('aria-labelledby'), titulo: document.getElementById('r20MolduraPainel').title, papel: document.getElementById('r20Painel').getAttribute('role') || document.getElementById('r20Painel').tagName }));
  conferir(`${rot} ao abrir, o foco vai para "voltar ao funil"; o painel e a moldura têm nome para o leitor de tela`, foco.em === 'r20PainelFechar' && foco.rotulo === 'r20PainelNome' && !!foco.titulo, JSON.stringify(foco));
  await page.keyboard.press('Escape');
  const escFora = await ate(() => page.evaluate(() => document.getElementById('r20Painel').hidden && document.activeElement?.classList.contains('kb-conversa')), 3000);
  conferir(`${rot} Esc com o foco no topo do painel fecha e devolve o foco ao "Ver conversa" do cartão`, escFora);

  /* ---- Esc com o foco DENTRO da conversa (o caso do dia a dia: a pessoa está digitando) ---- */
  await page.evaluate(() => document.querySelector('.kb-card .kb-conversa').click());
  await ate(async () => (await chatDe(fr)) === CAMILA.nome, 15000);
  await fr.evaluate(() => document.getElementById('campoMensagem').focus());
  await fr.focus('#campoMensagem');
  await page.keyboard.press('Escape');
  await espera(700);
  const escDentro = { fechado: await page.evaluate(() => document.getElementById('r20Painel').hidden), chat: await chatDe(fr), branco: await fr.evaluate(() => document.getElementById('chat').hidden && document.getElementById('r20SemConversa').hidden) };
  conferir(`${rot} Esc com o foco dentro da conversa fecha o painel (nunca deixa o painel em branco)`, escDentro.fechado && !escDentro.branco, JSON.stringify(escDentro));
  if (!escDentro.fechado) { if (!s.cel && tema === 'escuro') await foto(s, '02-esc-painel-em-branco'); await page.evaluate(() => document.getElementById('r20PainelFechar').click()); }

  /* ---- Esc com um menu aberto dentro da conversa fecha só o menu ---- */
  await page.evaluate(() => document.querySelector('.kb-card .kb-conversa').click());
  await ate(async () => (await chatDe(fr)) === CAMILA.nome, 15000);
  const temMenu = await fr.evaluate(() => { const b = document.getElementById('chatEtapa') || document.querySelector('#chat [data-menu-etapa], #chat .chip-etapa'); if (!b) return false; b.click(); const m = document.getElementById('menuEtapas'); return !!m && !m.hidden; });
  if (temMenu) {
    await fr.focus('#menuEtapas button, #menuEtapas [tabindex]').catch(() => {});
    await page.keyboard.press('Escape');
    await espera(500);
    const r = { menu: await fr.evaluate(() => document.getElementById('menuEtapas').hidden), painel: await page.evaluate(() => !document.getElementById('r20Painel').hidden), chat: await chatDe(fr) };
    conferir(`${rot} Esc com o menu de etapas aberto fecha só o menu (o painel e a conversa ficam)`, r.menu && r.painel && r.chat === CAMILA.nome, JSON.stringify(r));
  }
  await page.evaluate(() => window.R20Tela.fecharPainel());

  /* ---- botão Voltar (celular / navegador) com o painel aberto ---- */
  await page.evaluate(() => document.querySelector('.kb-card .kb-conversa').click());
  await ate(async () => (await chatDe(fr)) === CAMILA.nome, 15000);
  await page.evaluate(() => { window.__r21naoRecarregou = 1; });
  await page.goBack({ waitUntil: 'domcontentloaded', timeout: 5000 }).catch(() => {});
  await espera(800);
  const voltou = await page.evaluate(() => ({ caminho: location.pathname, mesmaPagina: window.__r21naoRecarregou === 1, painel: document.getElementById('r20Painel')?.hidden, funil: document.getElementById('view-pipeline')?.classList.contains('active'), app: typeof PERFIL !== 'undefined' && !!PERFIL && !!window.R20Tela })).catch((e) => ({ erro: String(e.message) }));
  conferir(`${rot} "voltar" do ${s.cel ? 'celular' : 'navegador'} com o painel aberto fecha o painel e fica no funil (não sai do app nem recarrega)`, voltou.app && voltou.mesmaPagina && voltou.painel === true && voltou.funil && voltou.caminho === '/crm/', JSON.stringify(voltou));
  if (!voltou.app) { await page.goto(`${BASE}/crm/`, { waitUntil: 'domcontentloaded' }); await pronto(s); }
  /* abrir e fechar várias vezes não deixa "voltar" preso: depois de fechar pelo botão, o histórico volta ao tamanho de antes */
  const h0 = await page.evaluate(() => history.length);
  for (let i = 0; i < 3; i++) {
    await irAba(s, 'pipeline'); await buscar(page, 'Camila');
    await page.evaluate(() => document.querySelector('.kb-card .kb-conversa').click()); await espera(400);
    await page.evaluate(() => document.getElementById('r20PainelFechar').click()); await espera(400);
  }
  const h1 = await page.evaluate(() => ({ n: history.length, estado: JSON.stringify(history.state), painel: document.getElementById('r20Painel').hidden }));
  conferir(`${rot} abrir e fechar o painel 3 vezes não empilha histórico (no máximo 1 entrada a mais)`, h1.painel && h1.n - h0 <= 1, `${h0} → ${h1.n} ${h1.estado}`);

  /* ---- recarregar com o painel aberto ---- */
  const fr2 = await painelDaCamila(s);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await pronto(s); await espera(1500);
  const rec = await page.evaluate(() => ({ painel: document.getElementById('r20Painel').hidden, aba: document.querySelector('.view.active')?.id, com: document.body.classList.contains('r20-com-painel'), login: document.body.classList.contains('deslogado') }));
  conferir(`${rot} recarregar com o painel aberto: o app volta inteiro no funil, sem painel pela metade e sem tela de entrar`, rec.painel && rec.aba === 'view-pipeline' && !rec.com && !rec.login, JSON.stringify(rec));
  void fr2;
  conferir(`${rot} zero erro de console`, !s.erros.length, s.erros.slice(0, 4).join(' ‖ '));
  await s.ctx.close();
}

/* =====================================================================================================
   2) Duas conversas trocadas rápido: o painel mostra a conversa do ÚLTIMO clique
   ===================================================================================================== */
async function trocaRapida() {
  /* o pedido "qual é a conversa deste telefone" da Camila demora 2,5 s; o dos outros é na hora */
  const s = await abrir({ papel: 'gestor', w: 1440, tema: 'escuro', atrasos: [[`conversa-por-telefone?t=${CAMILA.tel}`, 2500]] });
  const { page } = s; const rot = '[troca rápida]';
  await pronto(s);
  await irAba(s, 'pipeline');
  await ate(() => page.evaluate(() => document.querySelectorAll('.kb-card').length > 5));
  /* um segundo cliente que TEM conversa no Atendimento de mentira: acha pelos telefones da caixa de entrada */
  await irAba(s, 'conversas');
  const fc = await ate(() => moldura(page, 'r20MolduraConversas'));
  await ate(() => fc.evaluate(() => !document.getElementById('telaApp').hidden && document.querySelectorAll('#listaConversas .conversa').length > 2), 20000);
  const outro = await fc.evaluate((tel) => { const c = (typeof CONVERSAS !== 'undefined' ? CONVERSAS : []).find((x) => x.telefone_e164 && !String(x.telefone_e164).endsWith(tel) && x.nome); return c ? { nome: c.nome, tel: String(c.telefone_e164) } : null; }, CAMILA.tel);
  conferir(`${rot} há um segundo cliente com conversa para o teste`, !!outro, JSON.stringify(outro));
  if (!outro) { await s.ctx.close(); return; }
  await irAba(s, 'pipeline');
  /* 1º clique: o segundo cliente (rápido) deixa a moldura do painel pronta */
  await page.evaluate((o) => window.R20Tela.verConversaDoTelefone(o.tel, o.nome), outro);
  const fr = await ate(() => moldura(page, 'r20MolduraPainel'));
  await ate(async () => (await chatDe(fr)) !== '', 20000);
  const nomeOutro = await chatDe(fr);
  /* agora: Camila (resposta lenta) e logo em seguida o outro de novo (resposta na hora) */
  await page.evaluate((c) => window.R20Tela.verConversaDoTelefone(c.tel, c.nome), CAMILA);
  await espera(150);
  await page.evaluate((o) => window.R20Tela.verConversaDoTelefone(o.tel, o.nome), outro);
  await espera(4000);   // passa do atraso da Camila
  const fim = { topo: await page.evaluate(() => document.getElementById('r20PainelNome').textContent), conversa: await chatDe(fr), sub: await page.evaluate(() => document.getElementById('r20PainelSub').textContent) };
  conferir(`${rot} Camila (lenta) e depois outro cliente: o painel fica na conversa do ÚLTIMO clique, igual ao nome do topo`, fim.conversa === nomeOutro && fim.topo === outro.nome, JSON.stringify(fim));
  await foto(s, '03-troca-rapida');
  /* e o contrário, sem atraso no meio: clicar em 4 cartões seguidos termina no último */
  s.atrasos.length = 0;
  for (const alvo of [CAMILA, outro, CAMILA, outro, CAMILA]) { await page.evaluate((c) => window.R20Tela.verConversaDoTelefone(c.tel, c.nome), alvo); await espera(60); }
  const ult = await ate(async () => (await chatDe(fr)) === CAMILA.nome && (await page.evaluate(() => document.getElementById('r20PainelNome').textContent)) === CAMILA.nome, 8000);
  conferir(`${rot} cinco cliques seguidos terminam na conversa do último`, ult);
  /* o nome e o telefone aparecem UMA vez (no topo do painel), e "próxima da fila" não existe no painel */
  const dup = await fr.evaluate(() => ['chatNome', 'chatTelefone', 'btnProximaChat'].filter((id) => document.getElementById(id)?.getClientRects().length > 0));
  conferir(`${rot} o painel não repete o nome e o telefone do topo nem oferece "próxima da fila"`, !dup.length, dup.join(','));
  /* se a moldura passar para a conversa de outro cliente por dentro, o topo e a etapa acompanham */
  const idOutro = await fr.evaluate((tel) => CONVERSAS.find((c) => String(c.telefone_e164) === tel)?.id || null, outro.tel);
  if (idOutro) {
    await fr.evaluate((id) => irParaConversa(id), idOutro);
    const acomp = await ate(async () => (await chatDe(fr)) === nomeOutro && (await page.evaluate(() => document.getElementById('r20PainelNome').textContent)) === outro.nome, 6000);
    conferir(`${rot} conversa de outro cliente aberta por dentro da moldura: o topo do painel passa a ser o dele`, acomp, await page.evaluate(() => document.getElementById('r20PainelNome').textContent + ' · ' + document.getElementById('r20PainelSub').textContent));
  }
  /* conversa fechada por dentro (marcada como não lida, excluída): o painel fecha junto, nunca fica em branco */
  await fr.evaluate(() => fecharConversa());
  conferir(`${rot} conversa fechada por dentro da moldura fecha o painel (não fica um painel em branco)`, await ate(() => page.evaluate(() => document.getElementById('r20Painel').hidden), 4000));
  /* e abrir de novo um cliente SEM conversa depois de um com conversa não fecha o painel por engano */
  await page.evaluate((o) => window.R20Tela.verConversaDoTelefone(o.tel, o.nome), outro);
  await ate(async () => (await chatDe(fr)) === nomeOutro, 8000);
  await page.evaluate(() => window.R20Tela.verConversaDoTelefone('12900001111', 'Cliente Sem Conversa'));
  const semC = await ate(() => fr.evaluate(() => !document.getElementById('r20SemConversa').hidden), 8000);
  await espera(500);
  conferir(`${rot} de um cliente com conversa para um sem conversa: o painel continua aberto e diz "ainda não tem conversa"`, semC && await page.evaluate(() => !document.getElementById('r20Painel').hidden && document.getElementById('r20PainelNome').textContent === 'Cliente Sem Conversa'));
  conferir(`${rot} zero erro de console`, !s.erros.length, s.erros.slice(0, 4).join(' ‖ '));
  await s.ctx.close();
}

/* =====================================================================================================
   3) Etapa pela conversa: Perdido pede motivo, Fechou pede valor, Desfazer; perguntas por cima do painel
   ===================================================================================================== */
async function etapaPelaConversa(w) {
  const s = await abrir({ papel: 'gestor', w, tema: 'escuro' });
  const { page, rot } = s;
  await pronto(s);
  await fetch(`${BASE}/crm/api/leads/${(await daCamila())[0].id}`, { method: 'PATCH', headers: cabCrm, body: JSON.stringify({ status: 'contato' }) });
  await page.reload({ waitUntil: 'domcontentloaded' }); await pronto(s);
  await painelDaCamila(s);
  const clicar = (etapa) => page.evaluate((e) => [...document.querySelectorAll('#r20EtapaPainel .r20-et')].find((b) => b.dataset.etapa === e).click(), etapa);
  const porCima = (id) => page.evaluate((i) => { const d = document.getElementById(i); if (!d || !d.open) return { aberto: false }; const r = d.getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { aberto: true, porCima: !!el && d.contains(el), dentroDaTela: r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1 }; }, id);

  /* Perdido */
  await clicar('perdido');
  const dlgPerda = await ate(async () => { const r = await porCima('dlgPerda'); return r.aberto ? r : null; }, 5000);
  conferir(`${rot} "Perdido" pela conversa pergunta o motivo, por cima do painel e dentro da tela`, dlgPerda && dlgPerda.porCima && dlgPerda.dentroDaTela, JSON.stringify(dlgPerda));
  await foto(s, '04-perdido-motivo');
  const antesStatus = (await daCamila())[0].status;
  await page.evaluate(() => { const d = document.getElementById('dlgPerda'); (d.querySelector('[data-cancelar], .btn-ghost, button[value=cancel]') || d.querySelector('button[type=button]')).click(); });
  await espera(500);
  const cancelou = { aberto: await page.evaluate(() => document.getElementById('dlgPerda').open), status: (await daCamila())[0].status, atual: await page.evaluate(() => document.querySelector('#r20EtapaPainel .r20-et.atual')?.dataset.etapa), travados: await page.evaluate(() => [...document.querySelectorAll('#r20EtapaPainel .r20-et')].filter((b) => b.disabled).length) };
  if (cancelou.aberto) await page.evaluate(() => document.getElementById('dlgPerda').close());
  conferir(`${rot} cancelar o motivo não muda nada e os botões de etapa voltam a funcionar`, cancelou.status === antesStatus && cancelou.atual === antesStatus && cancelou.travados === 0, JSON.stringify(cancelou));
  await clicar('perdido');
  await ate(async () => (await porCima('dlgPerda')).aberto, 5000);
  await page.evaluate(() => { const r = document.querySelector('#dlgPerda input[name=motivoPerda]'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); document.querySelector('#dlgPerda form').requestSubmit(); });
  const perdeu = await ate(async () => (await daCamila())[0].status === 'perdido', 8000);
  const depois = await ate(() => page.evaluate(() => (document.querySelector('#r20EtapaPainel .r20-et.atual')?.dataset.etapa === 'perdido' && !document.getElementById('toastAcao').hidden ? { atual: 'perdido' } : null)), 6000);
  conferir(`${rot} com o motivo escolhido o cartão vai para "Perdido" (motivo gravado)`, perdeu && depois && !!(await daCamila())[0].motivo_perda, JSON.stringify((await daCamila()).map((l) => [l.status, l.motivo_perda])));
  const toast = await page.evaluate(() => { const b = document.getElementById('toastAcao'); const r = b.getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { visivel: r.width > 0 && r.height > 0, porCima: el === b || b.contains(el), alto: Math.round(r.height), largo: Math.round(r.width) }; });
  conferir(`${rot} o "Desfazer" aparece por cima do painel${s.cel ? ' e dá para tocar (44 px)' : ''}`, toast.visivel && toast.porCima && (!s.cel || toast.alto >= 43.5), JSON.stringify(toast));
  await foto(s, '05-perdido-desfazer');
  await page.evaluate(() => document.getElementById('toastAcao').click());
  const desfez = await ate(async () => (await daCamila())[0].status === 'contato', 8000);
  conferir(`${rot} "Desfazer" devolve o cartão para a etapa de antes`, desfez && await ate(() => page.evaluate(() => document.querySelector('#r20EtapaPainel .r20-et.atual')?.dataset.etapa === 'contato'), 5000));

  /* Fechou (Concluído) */
  await clicar('concluido');
  const dlgPago = await ate(async () => { const r = await porCima('dlgPago'); return r.aberto ? r : null; }, 5000);
  conferir(`${rot} "Concluído" pela conversa pergunta quanto o cliente pagou, por cima do painel e dentro da tela`, dlgPago && dlgPago.porCima && dlgPago.dentroDaTela, JSON.stringify(dlgPago));
  await foto(s, '06-concluido-valor');
  await page.evaluate(() => { document.getElementById('pagoValor').value = '260'; document.getElementById('formPago').requestSubmit(); });
  const fechou = await ate(async () => { const l = (await daCamila())[0]; return l.status === 'concluido' && Number(l.valor_pago) === 260; }, 8000);
  conferir(`${rot} com o valor, o cartão vai para "Concluído" com R$ 260 pagos`, fechou, JSON.stringify((await daCamila()).map((l) => [l.status, l.valor_pago])));
  await ate(() => page.evaluate(() => !document.getElementById('toastAcao').hidden), 5000);
  await page.evaluate(() => document.getElementById('toastAcao').click());
  conferir(`${rot} "Desfazer" depois do Concluído volta a etapa e zera o valor pago`, await ate(async () => { const l = (await daCamila())[0]; return l.status === 'contato' && !(Number(l.valor_pago) > 0); }, 8000));
  conferir(`${rot} zero erro de console`, !s.erros.length, s.erros.slice(0, 4).join(' ‖ '));
  await s.ctx.close();
}

/* =====================================================================================================
   4) Sessão vencida dentro da moldura; não lidas; aviso de mensagem nova
   ===================================================================================================== */
async function sessaoEAvisos() {
  const s = await abrir({ papel: 'gestor', w: 1440, tema: 'escuro' });
  const { page } = s; const rot = '[sessão e avisos]';
  await pronto(s);
  const fr = await painelDaCamila(s);
  await page.evaluate(() => window.R20Tela.fecharPainel());
  await irAba(s, 'conversas');
  const fc = await ate(() => moldura(page, 'r20MolduraConversas'));
  await ate(() => fc.evaluate(() => !document.getElementById('telaApp').hidden && document.querySelectorAll('#listaConversas .conversa').length > 0), 20000);

  /* ---- não lidas: o número da aba acompanha a caixa de entrada ---- */
  await espera(600);
  const n0 = { fora: await page.evaluate(() => document.getElementById('navConversas').dataset.badge || ''), dentro: await fc.evaluate(() => (document.getElementById('badgeNaoLidas').hidden ? '' : document.getElementById('badgeNaoLidas').textContent.trim())) };
  conferir(`${rot} não lidas: a aba Conversas mostra o número da caixa de entrada`, n0.fora === n0.dentro && n0.fora !== '', JSON.stringify(n0));
  /* a caixa de entrada mexe no número dela (chegou mensagem): o número da aba do app tem de acompanhar */
  await fc.evaluate(() => { const b = document.getElementById('badgeNaoLidas'); b.textContent = String((Number(b.textContent) || 0) + 3); b.hidden = false; });
  const n1 = await ate(async () => { const d = await fc.evaluate(() => document.getElementById('badgeNaoLidas').textContent.trim()); const f = await page.evaluate(() => document.getElementById('navConversas').dataset.badge || ''); return d === f && f !== n0.fora ? { d, f, rotulo: await page.evaluate(() => document.getElementById('navConversas').getAttribute('aria-label')) } : null; }, 4000);
  conferir(`${rot} não lidas mudam na aba na hora (número e nome para o leitor de tela)`, n1 && /não lida/.test(n1.rotulo || ''), JSON.stringify(n1));
  await irAba(s, 'pipeline');
  conferir(`${rot} o número continua visível com a pessoa no Funil`, await page.evaluate(() => { const b = document.getElementById('navConversas'); return !!b.dataset.badge && getComputedStyle(b, '::after').content !== 'none'; }));

  /* ---- aviso de mensagem nova: um só, e o clique traz a aba Conversas ---- */
  const preparar = (f) => f.evaluate(() => {
    window.__avisos = [];
    window.Notification = class { constructor(t, o) { this.t = t; this.o = o; window.__avisos.push(this); } close() {} static get permission() { return 'granted'; } static requestPermission() { return Promise.resolve('granted'); } };
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    localStorage.setItem('indycar_avisos', JSON.stringify({ notificacao: true, som: false }));
  });
  await preparar(fc); await preparar(fr);
  const idCamila = await fc.evaluate((tel) => CONVERSAS.find((c) => String(c.telefone_e164).endsWith(tel))?.id, CAMILA.tel);
  const msg = { conversa_id: idCamila, nome: CAMILA.nome, corpo: 'Oi, ainda tem horário amanhã?', telefone: CAMILA.tel };
  await fc.evaluate((m) => avisarMensagemNova(m), msg); await fr.evaluate((m) => avisarMensagemNova(m), msg);
  const avisos = { conversas: await fc.evaluate(() => window.__avisos.length), painel: await fr.evaluate(() => window.__avisos.length) };
  conferir(`${rot} mensagem nova: UMA notificação (a da aba Conversas); a moldura do painel não repete`, avisos.conversas === 1 && avisos.painel === 0, JSON.stringify(avisos));
  await fc.evaluate(() => window.__avisos[0].onclick());
  const clique = await ate(async () => (await page.evaluate(() => document.getElementById('view-conversas').classList.contains('active'))) && (await chatDe(fc)) === CAMILA.nome, 6000);
  conferir(`${rot} clicar na notificação com a pessoa no Funil traz a aba Conversas com a conversa aberta`, clique, JSON.stringify({ aba: await page.evaluate(() => document.querySelector('.view.active')?.id), chat: await chatDe(fc) }));
  for (const f of [fc, fr]) await f.evaluate(() => { delete document.visibilityState; localStorage.removeItem('indycar_avisos'); });

  /* ---- sessão vencida dentro da moldura: nunca a tela de entrar do Atendimento dentro do painel ---- */
  await irAba(s, 'pipeline'); await buscar(page, 'Camila');
  await page.evaluate(() => document.querySelector('.kb-card .kb-conversa').click());
  await ate(async () => (await chatDe(fr)) === CAMILA.nome, 15000);
  await fr.evaluate(() => { document.getElementById('telaApp').hidden = true; document.getElementById('telaLogin').hidden = false; document.getElementById('formLogin').hidden = false; });
  await espera(900);
  const venc = await fr.evaluate(() => { const vis = (id) => { const e = document.getElementById(id); return !!e && e.getClientRects().length > 0; }; return { campoSenha: [...document.querySelectorAll('#telaLogin input')].some((i) => i.getClientRects().length > 0), recado: vis('r20Sessao'), botao: vis('r20Entrar'), texto: document.getElementById('r20Sessao')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 120) }; });
  conferir(`${rot} sessão vencida na moldura: aparece o recado "entre de novo", nunca os campos de e-mail e senha dentro do painel`, !venc.campoSenha && venc.recado && venc.botao, JSON.stringify(venc));
  await foto(s, '07-sessao-vencida-no-painel');
  await fr.evaluate(() => document.getElementById('r20Entrar').click());
  const fora = await ate(() => page.evaluate(() => document.body.classList.contains('deslogado') && document.getElementById('r20Painel').hidden), 5000);
  conferir(`${rot} "Entrar de novo" leva para a tela de entrar do app (uma só, a de fora) e o painel fecha`, fora);
  await foto(s, '08-entrar-de-novo');
  conferir(`${rot} zero erro de console`, !s.erros.length, s.erros.slice(0, 4).join(' ‖ '));
  await s.ctx.close();
}

/* =====================================================================================================
   5) Atalho instalado antigo do Atendimento + service worker (duas visitas) + manifestos
   ===================================================================================================== */
async function atalhoAntigoEServiceWorker() {
  const s = await abrir({ papel: 'gestor', w: 1440, tema: 'escuro' });
  const { page } = s; const rot = '[atalho antigo + sw]';
  await pronto(s);
  const man = await page.evaluate(async () => ({ atd: await (await fetch('/atendimento/manifest.json')).json(), crm: await (await fetch('/crm/manifest.json')).json(), link: document.querySelector('link[rel=manifest]')?.getAttribute('href') }));
  conferir(`${rot} o app instalável é o "CRM e Atendimento" (/crm/); o manifesto antigo do Atendimento continua respondendo para quem já instalou`, /CRM e Atendimento/.test(man.crm.name) && man.crm.start_url === './' && !!man.atd.start_url && !!man.link, JSON.stringify({ crm: man.crm.name, atd: man.atd.start_url }));
  /* os endereços que o atalho instalado abre: o início e os três atalhos do ícone */
  for (const [nome, caminho, espero] of [['início', '/atendimento/', null], ['Não lidas', '/atendimento/?filtro=nao_lidas', 'filtro=nao_lidas'], ['Aguardando', '/atendimento/?filtro=aguardando', 'filtro=aguardando'], ['Amanhã', '/atendimento/?filtro=amanha', 'filtro=amanha']]) {
    await page.goto(BASE + caminho, { waitUntil: 'domcontentloaded' });
    await pronto(s);
    const fc = await ate(() => moldura(page, 'r20MolduraConversas'));
    const ok = await ate(async () => (await page.evaluate(() => location.pathname === '/crm/' && document.getElementById('view-conversas').classList.contains('active'))) && fc && await fc.evaluate(() => !document.getElementById('telaApp').hidden && document.querySelectorAll('#listaConversas .conversa, #listaConversas .lista-vazia, #listaConversas p').length > 0), 20000);
    const dentro = fc ? await fc.evaluate(() => location.search) : '';
    conferir(`${rot} atalho instalado "${nome}" (${caminho}) cai na aba Conversas do app${espero ? ', com o filtro pedido' : ''}`, ok && (!espero || dentro.includes(espero)), `moldura ${dentro} · barra ${await page.evaluate(() => location.pathname + location.search + location.hash)}`);
  }
  /* service workers ligados, duas visitas, versões novas, a casca embutida guardada */
  for (const visita of [1, 2]) {
    await page.goto(`${BASE}/crm/#funil`, { waitUntil: 'domcontentloaded' });
    await pronto(s);
    await irAba(s, 'conversas');
    const fc = await ate(() => moldura(page, 'r20MolduraConversas'));
    const lista = await ate(() => fc.evaluate(() => !document.getElementById('telaApp').hidden && document.querySelectorAll('#listaConversas .conversa').length > 0), 20000);
    const sw = await page.evaluate(async () => { const regs = await navigator.serviceWorker.getRegistrations(); return { escopos: regs.map((r) => new URL(r.scope).pathname).sort(), caches: (await caches.keys()).sort(), controlada: !!navigator.serviceWorker.controller }; });
    const vAtd = Number(/atendimento-v(\d+)/.exec(sw.caches.join(' '))?.[1]), vCrm = Number(/crm-v(\d+)/.exec(sw.caches.join(' '))?.[1]);
    conferir(`${rot} visita ${visita}: Conversas abre com os dois service workers ligados (CRM v${vCrm}, Atendimento v${vAtd})`, lista && sw.escopos.includes('/crm/') && (visita === 1 || (sw.escopos.includes('/atendimento/') && vAtd >= 33 && vCrm >= 24 && sw.controlada)), JSON.stringify(sw));
    if (visita === 1) await ate(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).some((r) => new URL(r.scope).pathname === '/atendimento/' && r.active)), 15000);
  }
  const casca = await page.evaluate(async () => { for (const k of await caches.keys()) { if (!k.startsWith('indycar-atendimento-')) continue; const r = await (await caches.open(k)).match('/atendimento/'); if (r) return { status: r.status, redirecionada: r.redirected, tem: (await r.text()).includes('r20.js') }; } return null; });
  conferir(`${rot} a casca guardada do Atendimento é a página embutida (nunca o redirecionamento)`, casca && casca.status === 200 && !casca.redirecionada && casca.tem, JSON.stringify(casca));
  conferir(`${rot} zero erro de console`, !s.erros.length, s.erros.slice(0, 4).join(' ‖ '));
  await s.ctx.close();
}

/* =====================================================================================================
   6) Acabamento: capturas do painel e da aba Conversas (1440 e 375, claro e escuro) e medidas
   ===================================================================================================== */
async function acabamento(w, tema) {
  const s = await abrir({ papel: 'gestor', w, tema });
  const { page, rot } = s;
  await pronto(s);
  await fetch(`${BASE}/crm/api/leads/${(await daCamila())[0].id}`, { method: 'PATCH', headers: cabCrm, body: JSON.stringify({ status: 'orcamento' }) });
  await page.reload({ waitUntil: 'domcontentloaded' }); await pronto(s);
  const fr = await painelDaCamila(s);
  await espera(900);
  await foto(s, '10-painel');
  const med = await page.evaluate(() => {
    const p = document.getElementById('r20Painel').getBoundingClientRect(), e = document.getElementById('r20EtapaPainel'), m = document.getElementById('r20MolduraPainel').getBoundingClientRect();
    const et = [...e.querySelectorAll('.r20-et')].map((b) => b.getBoundingClientRect());
    const cab = document.querySelector('.r20-painel-cab').getBoundingClientRect();
    return { painel: [Math.round(p.left), Math.round(p.top), Math.round(p.width), Math.round(p.height)], moldura: Math.round(m.height), fim: Math.round(m.bottom), janela: innerHeight,
      etapasForaDoPainel: et.filter((r) => r.right > p.right + 1 || r.left < p.left - 1).length, etapaRola: e.querySelector('.r20-etapas').scrollWidth > e.querySelector('.r20-etapas').clientWidth + 1,
      atualVisivel: (() => { const a = e.querySelector('.r20-et.atual')?.getBoundingClientRect(); return !!a && a.left >= p.left - 1 && a.right <= p.right + 1; })(), cab: Math.round(cab.height),
      nomeCortado: (() => { const n = document.getElementById('r20PainelNome'); return n.scrollWidth > n.clientWidth + 1; })() };
  });
  conferir(`${rot} painel: a moldura vai até o fim da tela, a etapa atual está à vista e o nome cabe`, Math.abs(med.fim - med.janela) <= 1 && med.moldura > 380 && med.atualVisivel && !med.nomeCortado && (s.cel || med.etapasForaDoPainel === 0), JSON.stringify(med));
  const campo = await fr.evaluate(() => { const c = document.getElementById('campoMensagem').getBoundingClientRect(), b = document.getElementById('btnEnviar')?.getBoundingClientRect(); return { campo: c.height > 20 && c.bottom <= innerHeight + 1, enviar: !b || (b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1), largura: innerWidth }; });
  conferir(`${rot} painel: o campo de responder e o Enviar cabem inteiros`, campo.campo && campo.enviar, JSON.stringify(campo));
  conferir(`${rot} painel sem rolagem lateral`, await semRolagem(page) && await semRolagem(fr));
  if (s.cel) { const peq = [...await toquesPequenos(page, '#r20Painel button'), ...await toquesPequenos(fr, '#chat .chat-acoes button:not([hidden]), #formEnviar button:not([hidden])')]; conferir(`${rot} toques do painel com 44 px ou mais`, !peq.length, peq.join(' · ')); }
  await page.evaluate(() => window.R20Tela.fecharPainel());
  await irAba(s, 'conversas');
  const fc = await ate(() => moldura(page, 'r20MolduraConversas'));
  await ate(() => fc.evaluate(() => !document.getElementById('telaApp').hidden && document.querySelectorAll('#listaConversas .conversa').length > 0), 20000);
  await espera(700);
  await foto(s, '11-conversas-lista');
  await fc.evaluate(() => [...document.querySelectorAll('#listaConversas .conversa')].find((c) => c.textContent.includes('Camila')).click());
  await ate(() => page.evaluate(() => !document.getElementById('r20EtapaConversas').hidden));
  await espera(900);
  await foto(s, '12-conversas-aberta');
  const barra = await page.evaluate(() => { const b = document.querySelector('#view-conversas .r20-barra').getBoundingClientRect(), e = document.querySelector('#r20EtapaConversas .r20-etapas'); const a = e.querySelector('.r20-et.atual').getBoundingClientRect(), c = e.getBoundingClientRect(); return { alto: Math.round(b.height), atualVisivel: a.left >= c.left - 1 && a.right <= c.right + 1, rola: e.scrollWidth > e.clientWidth + 1 }; });
  conferir(`${rot} Conversas: a barra da etapa não passa de ${s.cel ? 120 : 64} px e a etapa atual está à vista`, barra.alto <= (s.cel ? 120 : 64) && barra.atualVisivel, JSON.stringify(barra));
  conferir(`${rot} Conversas sem rolagem lateral`, await semRolagem(page) && await semRolagem(fc));
  conferir(`${rot} zero erro de console`, !s.erros.length, s.erros.slice(0, 4).join(' ‖ '));
  await s.ctx.close();
}

/* =====================================================================================================
   7) Pedidos dos outros apps (contrato da frente Passagens): painel=1, canal "estou aberto", "#ir=" sem recarregar
   ===================================================================================================== */
async function passagens() {
  const s = await abrir({ papel: 'gestor', w: 1440, tema: 'escuro' });
  const { page } = s; const rot = '[passagens]';
  await pronto(s);
  conferir(`${rot} a consulta sai da barra depois de lida (/crm/?papel=… vira /crm/)`, await ate(() => page.evaluate(() => location.search === ''), 4000), await page.evaluate(() => location.href));
  /* outra página do mesmo site faz o papel da Casa: pergunta no canal e anota as respostas */
  const casa = await s.ctx.newPage();
  await casa.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await casa.evaluate(() => { window.__ouvi = []; window.__canal = new BroadcastChannel('indycar-crm'); window.__canal.onmessage = (e) => window.__ouvi.push(e.data && e.data.tipo); window.__canal.postMessage({ tipo: 'indycar:crm-ping' }); });
  conferir(`${rot} o app responde "estou aberto" quando outro app pergunta (canal indycar-crm)`, await ate(() => casa.evaluate(() => window.__ouvi.includes('indycar:crm-aqui')), 4000));
  await page.bringToFront();

  /* link inteiro com painel=1 (app fechado): abre o painel do funil daquele telefone */
  await page.goto(`${BASE}/crm/?aba=conversas&painel=1&atd=${encodeURIComponent('tel=55' + CAMILA.tel)}`, { waitUntil: 'domcontentloaded' });
  await pronto(s);
  const fr = await ate(() => moldura(page, 'r20MolduraPainel'));
  const abriu = await ate(async () => (await chatDe(fr)) === CAMILA.nome && await page.evaluate(() => !document.getElementById('r20Painel').hidden && document.getElementById('view-pipeline').classList.contains('active')), 20000);
  const barra = await page.evaluate(() => ({ url: location.pathname + location.search + location.hash, nome: document.getElementById('r20PainelNome').textContent, etapa: document.querySelector('#r20EtapaPainel .r20-et.atual')?.textContent || '' }));
  conferir(`${rot} /crm/?aba=conversas&painel=1&atd=tel… abre o PAINEL do funil daquele cliente (com a etapa), não a caixa de entrada`, abriu && barra.nome === CAMILA.nome && !!barra.etapa, JSON.stringify(barra));
  conferir(`${rot} o telefone não fica na barra de endereço`, !/tel|atd|painel=/.test(barra.url), barra.url);
  await page.evaluate(() => window.R20Tela.fecharPainel()); await espera(400);

  /* app já aberto, ficha pela metade: o pedido chega pelo "#" e a página NÃO recarrega */
  await irAba(s, 'clientes');
  await page.evaluate(() => { window.__r21viva = 'viva-' + Math.random(); });
  const marca = await page.evaluate(() => window.__r21viva);
  const pedir = (consulta) => page.evaluate((c) => { location.href = location.origin + '/crm/#ir=' + encodeURIComponent(c); }, consulta);
  await pedir('aba=conversas&painel=1&atd=' + encodeURIComponent('tel=' + CAMILA.tel));
  const noLugar = await ate(async () => (await chatDe(fr)) === CAMILA.nome && await page.evaluate(() => !document.getElementById('r20Painel').hidden && document.getElementById('view-pipeline').classList.contains('active')), 12000);
  const depois = await page.evaluate(() => ({ viva: window.__r21viva, url: location.pathname + location.search + location.hash }));
  conferir(`${rot} "#ir=" com painel=1 e o app aberto: abre o painel SEM recarregar a página`, noLugar && depois.viva === marca, JSON.stringify(depois));
  conferir(`${rot} o "#ir=…" sai da barra depois de lido (vira o "#" da aba)`, depois.url === '/crm/#funil', depois.url);
  await page.evaluate(() => window.R20Tela.fecharPainel()); await espera(400);

  await pedir('');
  await espera(600);
  const vazio = await page.evaluate(() => ({ viva: window.__r21viva, url: location.pathname + location.hash, aba: document.querySelector('.view.active')?.id, painel: document.getElementById('r20Painel').hidden }));
  conferir(`${rot} "#ir=" vazio só traz a aba para a frente: nada muda na tela`, vazio.viva === marca && vazio.aba === 'view-pipeline' && vazio.painel && vazio.url === '/crm/#funil', JSON.stringify(vazio));

  const idCamila = (await daCamila())[0].id;
  await pedir('lead=' + idCamila);
  const ficha = await ate(() => page.evaluate(() => document.getElementById('modalBg').classList.contains('open') && [...document.querySelectorAll('#modalBg input')].some((i) => String(i.value).includes('Camila'))), 8000);
  conferir(`${rot} "#ir=lead=<id>" abre a ficha do contato, sem recarregar`, ficha && await page.evaluate((m) => window.__r21viva === m, marca));
  await page.evaluate(() => { if (typeof fecharModal === 'function') fecharModal(); }); await espera(400);

  await pedir('aba=conversas&atd=' + encodeURIComponent('tel=' + CAMILA.tel));
  const fc = await ate(() => moldura(page, 'r20MolduraConversas'));
  const naAba = await ate(async () => (await page.evaluate(() => document.getElementById('view-conversas').classList.contains('active'))) && (await chatDe(fc)) === CAMILA.nome, 20000);
  conferir(`${rot} "#ir=" sem painel=1 abre a aba Conversas na conversa pedida, sem recarregar`, naAba && await page.evaluate((m) => window.__r21viva === m, marca));

  await pedir('aba=orcador&tel=' + CAMILA.tel + '&nome=Camila#/historico/11111111-1111-4111-8111-111111111111');
  const orc = await ate(() => page.evaluate(() => { const f = document.getElementById('r20MolduraOrcador'); let onde = ''; try { onde = f.contentWindow.location.href; } catch { onde = ''; } return document.getElementById('view-orcador').classList.contains('active') && /historico\/11111111/.test(onde + ' ' + f.src) && onde + ' ' + f.src; }), 10000);
  conferir(`${rot} "#ir=aba=orcador…#/historico/<id>" abre a aba Orçador naquele orçamento, sem recarregar`, !!orc && await page.evaluate((m) => window.__r21viva === m, marca), String(orc).slice(0, 160));

  /* fechar o app avisa "saí" */
  await casa.evaluate(() => { window.__ouvi.length = 0; });
  await page.close({ runBeforeUnload: true });
  conferir(`${rot} ao fechar, o app avisa "saí" (os outros voltam a mandar o endereço inteiro)`, await ate(() => casa.evaluate(() => window.__ouvi.includes('indycar:crm-saiu')), 5000), JSON.stringify(await casa.evaluate(() => window.__ouvi)));
  conferir(`${rot} zero erro de console`, !s.erros.length, s.erros.slice(0, 4).join(' ‖ '));
  await s.ctx.close();

  /* a aba Orçador inteira em telas médias (800 px cortava para "Orç") */
  for (const w of [800, 900, 1024]) {
    const m = await abrir({ papel: 'gestor', w, tema: 'escuro' });
    await pronto(m); await espera(600);
    const abas = await m.page.evaluate(() => { const n = document.querySelector('.ic-abas').getBoundingClientRect(); return [...document.querySelectorAll('.ic-abas .nav-item')].filter((b) => !b.hidden).map((b) => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim().slice(0, 12), ok: r.left >= n.left - 1 && r.right <= Math.min(n.right, innerWidth) + 1 && b.scrollWidth <= b.clientWidth + 1 }; }); });
    conferir(`[${w} px] as cinco abas aparecem inteiras no topo (a "Orçador" não corta)`, abas.length === 5 && abas.every((a) => a.ok), JSON.stringify(abas.filter((a) => !a.ok)));
    if (w === 800) await m.page.screenshot({ path: join(SAIDA, '13-abas-800-escuro.png') });
    conferir(`[${w} px] sem rolagem lateral`, await semRolagem(m.page));
    await m.ctx.close();
  }
}

try {
  const so_ =(process.argv.find((a) => a.startsWith('--so=')) || '').slice(5);
  const roda = (nome) => !so_ || so_.split(',').includes(nome);
  if (roda('moldura')) { await dentroDaMoldura(1440, 'escuro'); await dentroDaMoldura(375, 'escuro'); }
  if (roda('troca')) await trocaRapida();
  if (roda('etapa')) { await etapaPelaConversa(1440); await etapaPelaConversa(375); }
  if (roda('sessao')) await sessaoEAvisos();
  if (roda('atalho')) await atalhoAntigoEServiceWorker();
  if (roda('passagens')) await passagens();
  if (roda('visual')) for (const [w, tema] of RAPIDO ? [[1440, 'escuro'], [375, 'escuro']] : [[1440, 'escuro'], [1440, 'claro'], [375, 'escuro'], [375, 'claro']]) await acabamento(w, tema);
} catch (e) {
  conferir('o roteiro rodou até o fim', false, e?.stack || e);
} finally {
  await browser.close().catch(() => {});
  central.parar();
}
const falhas = resultados.filter((r) => !r.ok);
console.log(`\n${resultados.length - falhas.length} de ${resultados.length} · capturas em ${SAIDA}`);
writeFileSync(join(SAIDA, 'resultado.json'), JSON.stringify(resultados, null, 1));
process.exit(falhas.length ? 1 : 0);
