// Rodada 22 · roteiro de navegador do DISPARO POR ARQUIVO no servidor de mentira, com capturas em qa-out/r22/.
// Uso: SW_REAL=1 PORT=3522 node scripts/mock-server.mjs   e   ORIGEM=http://localhost:3522 node scripts/qa-r22.mjs
// (SW_REAL=1 faz o servidor de mentira entregar o sw.js de verdade; sem isso a parte do service worker falha de propósito)
// Percorre o fluxo inteiro (arquivo do Excel em Windows-1252 → conferir → mensagem → disparar → pausar → retomar) em
// 1440 e 375, claro e escuro; depois atendente (sem botão, 403 no servidor), WhatsApp parado (retidas), arquivo grande,
// lista acima do limite e, por fim, service worker LIGADO em duas visitas. Rede de fora bloqueada. Nada real é enviado.
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const origem = process.env.ORIGEM || 'http://localhost:3522';
const saida = path.join(aqui, '..', 'qa-out', 'r22');
await mkdir(saida, { recursive: true });
const require = createRequire(import.meta.url);
const puppeteer = require(process.env.PUPPETEER_CORE || path.join(aqui, '../../../../indycar-ferramentas/node_modules/puppeteer-core'));

// a planilha do chefe: salva pelo Excel ("CSV separado por ponto e vírgula", Windows-1252), com tudo o que costuma vir errado
const NL = String.fromCharCode(13, 10);
const planilha = ['Nome;Telefone', 'MARIA APARECIDA SOUZA;(12) 99999-0101', 'José da Conceição;12 98888-0202', ';12 97777-0303', 'Maria de novo;+55 12 99999-0101',
  'Vanderlei Santos;12999990007', 'Zé curto;999-0404', 'Fixo da loja;12 3633-1234', 'Planilha estragou;5,51E+12', '"Souza; Bia";12 96666-0505', ''].join(NL);
const pasta = path.join(os.tmpdir(), 'qa-r22');
await mkdir(pasta, { recursive: true });
const arqBom = path.join(pasta, 'contatos da feira.csv'), arqGrande = path.join(pasta, 'grande.csv');
await writeFile(arqBom, Buffer.from(planilha, 'latin1'));
await writeFile(arqGrande, Buffer.alloc(1024 * 1024 + 10, 'a'));
const TEXTO = 'Oi {nome}, tudo bem? A IndyCar está com horários para a revisão de férias. Quer que eu reserve um?';

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--disable-background-networking'] });
const falhas = [];
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FALHOU', m); if (!c) falhas.push(m); };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function abrir({ largura = 1440, tema = 'escuro', busca = '?papel=admin&semente=1&saude=ok', sw = false } = {}) {
  const page = await browser.newPage();
  const erros = [], dialogos = [];
  page.on('pageerror', (e) => erros.push(String(e.message || e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_BLOCKED_BY_CLIENT|Failed to load resource/.test(m.text())) erros.push(m.text()); });
  page.on('dialog', (d) => { dialogos.push(d.message()); d.accept(); });
  if (!sw) await page.setBypassServiceWorker(true);
  await page.setRequestInterception(true);
  page.on('request', (r) => (new URL(r.url()).origin !== origem ? r.abort('blockedbyclient') : r.continue()));
  await page.setViewport({ width: largura, height: largura < 500 ? 812 : 900 });
  await page.evaluateOnNewDocument((t) => localStorage.setItem('indycar_tema', t), tema);
  await page.goto(origem + '/' + busca, { waitUntil: 'networkidle0' });
  await espera(900);
  return { page, erros, dialogos };
}
async function irCampanhas(page) {
  await page.$eval('.nav-item[data-route="campanhas"]', (b) => b.click());
  await page.waitForNetworkIdle({ idleTime: 400 }); await espera(600);
}
/** Mede o que está na tela: rolagem lateral e toques pequenos dentro da janela do disparo (ou dos cartões). */
const medir = (page, seletor) => page.evaluate((sel) => ({
  lateral: document.documentElement.scrollWidth - window.innerWidth,
  pequenos: [...document.querySelectorAll(sel)].filter((el) => el.offsetParent && (el.getBoundingClientRect().height < 44 || el.getBoundingClientRect().width < 44))
    .map((el) => `${el.id || el.className || el.tagName}:${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`),
}), seletor);
const TOQUES = '#modal button, #modal input:not([type=file]), #modal textarea, #modal summary, #modal .dsp-solta';
const foto = (page, nome) => page.screenshot({ path: path.join(saida, nome + '.png'), fullPage: false });
const fotoJanela = foto;   // a janela como a pessoa vê (capturar só o elemento estica a página e engana)

try {
  // ------------------------------------------------------------------ o fluxo inteiro, nas 4 combinações
  for (const largura of [1440, 375]) {
    for (const tema of ['escuro', 'claro']) {
      const sufixo = `${largura}-${tema}`, celular = largura < 500;
      const { page, erros } = await abrir({ largura, tema });
      await irCampanhas(page);
      ok(await page.$('#btnDisparo') !== null, `${sufixo}: gestor vê "Disparo por arquivo" em Campanhas`);
      await foto(page, `1-campanhas-${sufixo}`);
      await page.click('#btnDisparo'); await espera(400);
      ok(await page.$eval('#dspAvancar', (b) => b.disabled), `${sufixo}: sem lista, "Avançar" fica travado`);
      await fotoJanela(page, `2-lista-vazia-${sufixo}`);

      const entrada = await page.$('#dspArquivo');
      await entrada.uploadFile(arqBom);
      await page.waitForSelector('.dsp-nums', { timeout: 8000 }); await espera(300);
      const nums = await page.$$eval('.dsp-num', (els) => els.map((e) => `${e.querySelector('b').textContent} ${e.querySelector('small').textContent}`));
      console.log('    ', nums.join(' | '));
      ok(nums.join('|') === '4 contatos prontos|1 repetido juntado|3 inválidos|1 pediu PARAR', `${sufixo}: 4 prontos, 1 repetido, 3 inválidos, 1 pediu PARAR`);
      ok(await page.$eval('.dsp-arquivo', (e) => /contatos da feira\.csv · 9 linhas/.test(e.textContent)), `${sufixo}: mostra o arquivo e as linhas`);
      const previa = await page.$$eval('.dsp-previa tbody tr', (trs) => trs.map((t) => t.textContent));
      ok(previa[0] === 'Maria Aparecida Souza(12) 99999-0101' && previa[1].startsWith('José da Conceição') && previa[2].startsWith('sem nome') && previa[3].startsWith('Bia Souza'), `${sufixo}: prévia com acento do Excel, nome arrumado e aspas (${previa.join(' / ')})`);
      await page.$eval('.dsp-invalidos summary', (s) => s.click()); await espera(200);
      const invalidos = await page.$$eval('.dsp-inv li', (trs) => trs.map((t) => [...t.children].map((c) => c.textContent).join('|')));
      ok(invalidos.length === 3 && invalidos[0] === 'Zé curto|999-0404|linha 7 · número curto demais (7 dígitos)' &&/fixo/.test(invalidos[1]) && /formato científico/.test(invalidos[2]), `${sufixo}: lista de inválidos com linha e motivo`);
      await page.$eval('#dspBody', (b) => { b.scrollTop = 0; });
      await fotoJanela(page, `3-lista-conferida-${sufixo}`);
      if (celular) { await page.$eval('#dspBody', (b) => { b.scrollTop = b.scrollHeight; }); await espera(150); await fotoJanela(page, `3b-lista-invalidos-${sufixo}`); }
      let med = await medir(page, TOQUES);
      ok(med.lateral <= 0, `${sufixo}: passo 1 sem rolagem lateral`);
      if (celular) ok(med.pequenos.length === 0, `${sufixo}: passo 1 com toques de 44 px${med.pequenos.length ? ' · ' + med.pequenos.join(', ') : ''}`);

      await page.click('#dspAvancar'); await espera(300);
      await page.type('#dspCorpo', 'Oi ');
      await page.click('#dspNome');
      await page.type('#dspCorpo', TEXTO.slice('Oi {nome}'.length));
      await espera(250);
      ok(await page.$eval('#dspCorpo', (t) => t.value) === TEXTO, `${sufixo}: o botão {nome} escreve a variável no texto`);
      ok(await page.$eval('#dspBolha', (b) => b.textContent.startsWith('Oi Maria, tudo bem?')), `${sufixo}: prévia com um contato de verdade (primeiro nome)`);
      ok(await page.$eval('#dspSemNome', (b) => /1 contato sem nome na lista: para ele sai "Oi, tudo bem\?/.test(b.textContent)), `${sufixo}: quem veio sem nome recebe o texto sem o chamado`);
      ok(await page.$eval('#dspCont', (b) => b.textContent) === `${TEXTO.length} / 2.000`, `${sufixo}: contador de caracteres`);
      await fotoJanela(page, `4-mensagem-${sufixo}`);
      med = await medir(page, TOQUES);
      ok(med.lateral <= 0, `${sufixo}: passo 2 sem rolagem lateral`);
      if (celular) ok(med.pequenos.length === 0, `${sufixo}: passo 2 com toques de 44 px${med.pequenos.length ? ' · ' + med.pequenos.join(', ') : ''}`);
      // variável que a lista não tem: avisa e não deixa avançar
      await page.type('#dspCorpo', ' {carro}'); await espera(150);
      ok(await page.$eval('#dspVarErro', (e) => !e.hidden && /só existe \{nome\}.*\{carro\}/.test(e.textContent)), `${sufixo}: {carro} é recusado na hora`);
      await page.click('#dspAvancar'); await espera(200);
      ok(await page.$('#dspConfirma') === null, `${sufixo}: com variável estranha não avança`);
      await page.$eval('#dspCorpo', (x) => { x.focus(); x.setSelectionRange(x.value.length, x.value.length); });
      for (let i = 0; i < ' {carro}'.length; i++) await page.keyboard.press('Backspace');
      await espera(150);

      await page.click('#dspAvancar'); await espera(400);
      const resumo = await page.$eval('.resumo-env', (e) => e.textContent.replace(/\s+/g, ' '));
      console.log('    ', resumo.trim());
      ok(/Vão receber\s*4 contatos/.test(resumo) && /Ficam de fora\s*1 repetido · 3 inválidos · 1 pediu PARAR/.test(resumo) && /Tempo estimado\s*cerca de 1 min/.test(resumo), `${sufixo}: resumo com quem recebe, quem fica de fora e o tempo`);
      ok(await page.$eval('#dspAvancar', (b) => b.disabled && /Disparar para 4 contatos/.test(b.textContent)), `${sufixo}: "Disparar para 4 contatos" travado até confirmar`);
      await page.type('#dspConfirma', '3'); await espera(100);
      ok(await page.$eval('#dspAvancar', (b) => b.disabled), `${sufixo}: número errado não libera`);
      await page.$eval('#dspBody', (b) => { b.scrollTop = 0; });
      await fotoJanela(page, `5-conferir-${sufixo}`);
      if (celular) { await page.$eval('#dspBody', (b) => { b.scrollTop = b.scrollHeight; }); await espera(150); await fotoJanela(page, `5b-conferir-fim-${sufixo}`); }
      med = await medir(page, TOQUES);
      ok(med.lateral <= 0, `${sufixo}: passo 3 sem rolagem lateral`);
      if (celular) ok(med.pequenos.length === 0, `${sufixo}: passo 3 com toques de 44 px${med.pequenos.length ? ' · ' + med.pequenos.join(', ') : ''}`);
      await page.keyboard.press('Backspace'); await page.type('#dspConfirma', '4'); await espera(100);
      ok(await page.$eval('#dspAvancar', (b) => !b.disabled), `${sufixo}: número certo libera o disparo`);
      await page.click('#dspAvancar');
      await page.waitForFunction(() => !document.querySelector('#modalOverlay').classList.contains('open'), { timeout: 8000 });
      await page.waitForNetworkIdle({ idleTime: 500 }); await espera(900);
      ok(await page.$eval('#toast', (t) => /4 mensagens na fila/.test(t.textContent)), `${sufixo}: aviso "4 mensagens na fila"`);
      const cartao = await page.$eval('.camp[data-lote]', (a) => a.textContent.replace(/\s+/g, ' '));
      console.log('    ', cartao.trim().slice(0, 190));
      ok(/Arquivo contatos da feira\.csv · /.test(cartao) && /4 na fila/.test(cartao) && /por João Pedro/.test(cartao), `${sufixo}: o disparo aparece no Histórico com o arquivo, a fila e quem disparou`);
      ok(/Pausar \(4\)/.test(cartao) && /Cancelar o que falta \(4\)/.test(cartao), `${sufixo}: Pausar e Cancelar o que falta`);
      await page.$eval('.camp[data-lote]', (el) => el.scrollIntoView({ block: 'center' })); await espera(200);
      await foto(page, `6-historico-${sufixo}`);
      await page.click('[data-dsp="pausar"]');
      await page.waitForSelector('[data-dsp="retomar"]', { timeout: 8000 }); await espera(500);
      ok(await page.$eval('.camp[data-lote]', (a) => /4 em pausa/.test(a.textContent) && /Retomar \(4\)/.test(a.textContent) && !/na fila/.test(a.querySelector('.d').textContent)), `${sufixo}: pausado mostra "4 em pausa" e Retomar`);
      await page.$eval('.camp[data-lote]', (el) => el.scrollIntoView({ block: 'center' })); await espera(200);
      await foto(page, `7-pausado-${sufixo}`);
      med = await medir(page, '.camp button');
      ok(med.lateral <= 0, `${sufixo}: Histórico sem rolagem lateral`);
      if (celular) ok(med.pequenos.length === 0, `${sufixo}: botões do Histórico com 44 px${med.pequenos.length ? ' · ' + med.pequenos.join(', ') : ''}`);
      await page.click('[data-dsp="retomar"]');
      await page.waitForSelector('[data-dsp="pausar"]', { timeout: 8000 }); await espera(400);
      ok(await page.$eval('.camp[data-lote]', (a) => /4 na fila/.test(a.textContent)), `${sufixo}: retomado volta para a fila`);
      // as 4 mensagens na fila são as da prévia (uma por pessoa, a sem nome sem o chamado)
      const fila = await page.evaluate(async () => { const lote = document.querySelector('.camp[data-lote]').dataset.lote; return (await api('GET', '/envios?tipo=campanha&status=pendente&limite=50')).filter((e) => e.lote === lote).map((e) => e.corpo.slice(0, 22)).sort(); });
      ok(JSON.stringify(fila) === JSON.stringify(['Oi José, tudo bem? A I', 'Oi Maria, tudo bem? A ', 'Oi Bia, tudo bem? A In', 'Oi, tudo bem? A IndyCa'].sort()), `${sufixo}: a fila tem o texto de cada pessoa (${fila.join(' / ')})`);
      ok(erros.length === 0, `${sufixo}: zero erro de console${erros.length ? ': ' + erros.join(' | ') : ''}`);
      await page.close();
    }
  }

  // ------------------------------------------------------------------ atendente: sem botão e 403 no servidor
  {
    const { page, erros } = await abrir({ busca: '?papel=atendente&semente=1&saude=ok' });
    await irCampanhas(page);
    ok(await page.$('#btnDisparo') === null, 'atendente: não vê "Disparo por arquivo"');
    const r = await page.evaluate(async () => {
      const tentar = async (caminho, corpo) => { try { await api('POST', caminho, corpo); return 200; } catch (e) { return `${e.status} ${e.message}`; } };
      return [await tentar('/disparo/conferir', { contatos: [{ nome: 'A', telefone: '12999990101' }] }), await tentar('/disparo', { contatos: [{ nome: 'A', telefone: '12999990101' }], corpo: 'Oi', confirmar: 1 })];
    });
    ok(r.every((x) => /^403 Só gestor dispara/.test(String(x))), `atendente: o servidor recusa com 403 (${r.join(' / ')})`);
    ok(erros.filter((e) => !/403/.test(e)).length === 0, 'atendente: zero erro de console');
    await page.close();
  }

  // ------------------------------------------------------------------ WhatsApp parado: entra na fila e fica RETIDO
  for (const largura of [1440, 375]) {
    const { page, erros } = await abrir({ largura, busca: '?papel=admin&semente=1&saude=parado' });
    await irCampanhas(page);
    await page.click('#btnDisparo'); await espera(300);
    await page.type('#dspTexto', 'Maria Souza; 12 99999-0101\nJoão Lima 12 98888-0202\n12 97777-0303');
    await page.waitForSelector('.dsp-nums', { timeout: 8000 }); await espera(300);
    ok(await page.$eval('.dsp-num.forte b', (b) => b.textContent) === '3', `parado ${largura}: lista COLADA (com e sem separador) dá 3 prontos`);
    if (largura === 1440) await fotoJanela(page, '8-lista-colada-1440-escuro');
    await page.click('#dspAvancar'); await espera(250);
    await page.type('#dspCorpo', 'Oi {nome}! Passando para avisar da promoção de alinhamento.');
    await page.click('#dspAvancar'); await espera(400);
    const aviso = await page.$eval('.dsp .r18-aviso', (e) => e.textContent).catch(() => '');
    ok(/Retidas/.test(aviso) && /as 3 mensagens entram na fila e ficam retidas\. Nada sai até a chave do WhatsApp ser colada\. Se passar de 3 dias, elas vencem sem sair\./.test(aviso), `parado ${largura}: o passo 3 avisa que fica retido (e que vence em 3 dias)`);
    ok(/Tempo estimado\s*só conta quando o WhatsApp voltar/.test(await page.$eval('.resumo-env', (e) => e.textContent)), `parado ${largura}: o tempo não promete minutos com o WhatsApp parado`);
    await fotoJanela(page, `9-parado-conferir-${largura}-escuro`);
    await page.click('#dspTeste'); await espera(300);
    ok(await page.$eval('#toast', (t) => /o teste não sai agora/.test(t.textContent)), `parado ${largura}: o teste não finge que saiu`);
    await page.type('#dspConfirma', '3');
    await page.click('#dspAvancar');
    await page.waitForFunction(() => !document.querySelector('#modalOverlay').classList.contains('open'), { timeout: 8000 });
    await page.waitForNetworkIdle({ idleTime: 500 }); await espera(900);
    ok(await page.$eval('#toast', (t) => /retidas até o WhatsApp voltar \(nada foi enviado\)/.test(t.textContent)), `parado ${largura}: aviso diz que ficaram retidas`);
    ok(await page.$eval('.camp[data-lote]', (a) => /Lista colada · /.test(a.textContent) && /3 retidas/.test(a.textContent)), `parado ${largura}: no Histórico aparece "3 retidas"`);
    await page.$eval('.camp[data-lote]', (el) => el.scrollIntoView({ block: 'center' })); await espera(200);
    await foto(page, `10-parado-historico-${largura}-escuro`);
    ok(erros.length === 0, `parado ${largura}: zero erro de console${erros.length ? ': ' + erros.join(' | ') : ''}`);
    await page.close();
  }

  // ------------------------------------------------------------------ limites: arquivo grande e lista acima de 2.000
  {
    const { page, erros } = await abrir({ largura: 375 });
    await irCampanhas(page);
    await page.click('#btnDisparo'); await espera(300);
    await (await page.$('#dspArquivo')).uploadFile(arqGrande); await espera(500);
    const grande = await page.$eval('#dspResultado', (e) => e.textContent);
    ok(/O arquivo tem 1 MB\. O limite é 1 MB/.test(grande) && await page.$eval('#dspAvancar', (b) => b.disabled), `limite: arquivo acima de 1 MB é recusado com mensagem (${grande.slice(0, 60)}…)`);
    await fotoJanela(page, '11-arquivo-grande-375-escuro');
    await page.$eval('#dspTexto', (t) => { t.value = Array.from({ length: 2001 }, (_, i) => `Pessoa ${i};129${10000000 + i}`).join(String.fromCharCode(10)); t.dispatchEvent(new Event('input', { bubbles: true })); });
    await espera(900);
    const muitas = await page.$eval('#dspResultado', (e) => e.textContent);
    ok(/A lista tem 2\.001 linhas\. O limite é 2\.000 por disparo: divida o arquivo em partes\./.test(muitas) && await page.$eval('#dspAvancar', (b) => b.disabled), 'limite: 2.001 linhas param com mensagem clara');
    await fotoJanela(page, '12-lista-grande-375-escuro');
    await page.$eval('#dspTexto', (t) => { t.value = 'Maria;Taubaté' + String.fromCharCode(10) + 'João;Pinda'; t.dispatchEvent(new Event('input', { bubbles: true })); });
    await espera(900);
    ok(/Não achei a coluna do telefone/.test(await page.$eval('#dspResultado', (e) => e.textContent)), 'lista sem telefone: mensagem clara');
    ok(erros.length === 0, `limites: zero erro de console${erros.length ? ': ' + erros.join(' | ') : ''}`);
    await page.close();
  }

  // ------------------------------------------------------------------ service worker LIGADO, duas visitas
  {
    const { page, erros } = await abrir({ largura: 375, sw: true });
    for (const visita of [1, 2]) {
      await page.goto(origem + '/?papel=admin&saude=ok', { waitUntil: 'networkidle0' });
      await espera(1800);
      ok(await page.evaluate(async () => { const r = await navigator.serviceWorker?.getRegistration(); return !!(r?.active || r?.installing || r?.waiting); }), `visita ${visita}: service worker registrado`);
      ok(await page.evaluate(() => !!window.Disparo && !!window.DisparoLista), `visita ${visita}: os dois arquivos do disparo carregaram`);
    }
    ok(await page.evaluate(async () => { const c = await caches.keys(); const k = c.find((x) => /^comunicar-v7\.8\.1$/.test(x)); if (!k) return false;
      const urls = (await (await caches.open(k)).keys()).map((r) => r.url); return ['disparo-lista.js', 'disparo.js'].every((a) => urls.some((u) => u.includes(`/${a}?v=7.8.1`))); }), 'cache 7.8.1 guarda disparo-lista.js e disparo.js');
    await irCampanhas(page);
    await page.click('#btnDisparo'); await espera(300);
    ok(await page.$('#dspSolta') !== null, 'com o service worker, a janela do disparo abre');
    ok(erros.length === 0, `service worker: zero erro de console${erros.length ? ': ' + erros.join(' | ') : ''}`);
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(falhas.length ? `\n${falhas.length} FALHA(S):\n- ${falhas.join('\n- ')}` : '\ntudo ok');
if (falhas.length) process.exitCode = 1;
