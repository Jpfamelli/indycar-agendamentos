/* Roteiro da rodada 21 (servidor de mentira, service worker LIGADO, duas visitas, 375 px):
     PORTA=3537 node tela/_mock/r21-uso.mjs     (de apps/trafego)
   Conta de anúncios ligada de verdade e pouca origem marcada (cenário real): o herói conta o que a plataforma diz,
   o Meta × Google soma o total, o aviso diz até quando valem os números e o botão busca; a folha de Relatórios segue
   a mesma conta; Campanhas mostra os números da plataforma. Coleta em dia não avisa. Sem conta e cenário cheio seguem
   como antes. Zero erro de console, sem rolagem lateral, toques de 44 px. */
import { subir } from './servidor.mjs';
import { carregarPuppeteer, CHROME } from './navegador.mjs';

const PORTA = Number(process.env.PORTA) || 3537;
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
let ruins = 0;
const confere = (nome, ok, extra = '') => { if (!ok) ruins++; console.log((ok ? 'ok   ' : 'FALHA') + ' ' + nome + (extra ? ' · ' + extra : '')); };
const puppeteer = await carregarPuppeteer();
const { endereco, fechar } = await subir({ porta: PORTA });
const navegador = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-first-run', '--force-prefers-reduced-motion'] });
try {
  const ctx = await navegador.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
  const erros = [];
  p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  p.on('pageerror', (e) => erros.push(String(e.message || e)));
  const texto = (sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, sel);
  const ir = async (hash, busca = '?cenario=real') => { await p.goto('about:blank'); await p.goto(endereco + busca + hash, { waitUntil: 'networkidle0' }); await dormir(900); };
  const numero = (t) => Number(String(t || '').replace(/\D/g, ''));
  const medir = async (onde) => {
    const medida = await p.evaluate(() => {
      const pequenos = [...document.querySelectorAll('.miolo a[href], .miolo button, main a[href], main button')].filter((el) => { const r = el.getBoundingClientRect(); return r.width && r.height && (r.height < 44 || r.width < 44) && !(getComputedStyle(el).display === 'inline' && el.closest('p')); }).map((el) => el.textContent.trim().slice(0, 20));
      return { largo: document.documentElement.scrollWidth > innerWidth + 1, pequenos };
    });
    confere(onde + ': sem rolagem lateral', !medida.largo);
    confere(onde + ': toques de 44 px ou mais', medida.pequenos.length === 0, medida.pequenos.join('; '));
  };

  let gasto = null, contatos = null;
  for (const visita of [1, 2]) {
    await ir('#/geral?periodo=30d');
    if (visita === 1) confere('service worker registrado', await p.evaluate(async () => Boolean(await navigator.serviceWorker.getRegistration())));
    else confere('segunda visita sob o service worker', await p.evaluate(() => Boolean(navigator.serviceWorker.controller)));
    const frase = await texto('.heroi-frase');
    const m = (frase || '').match(/^Os anúncios custaram R\$\s?([\d.]+) e trouxeram (\d+) contatos? pela conta (.+?)\. Na oficina, (\d+) est/);
    confere('visita ' + visita + ': o herói conta gasto e contatos pela plataforma', Boolean(m), frase || '');
    gasto = m ? numero(m[1]) : null; contatos = m ? Number(m[2]) : null;
    const colunas = await p.evaluate(() => [...document.querySelectorAll('.cartao-mg .mg-col')].map((c) => [...c.querySelectorAll('dd')].map((d) => d.textContent.trim())));
    const somaContatos = colunas.reduce((s, c) => s + Number((c[1] || '').replace(/\D/g, '')), 0);
    const somaGasto = colunas.reduce((s, c) => s + Number((c[0] || '').replace(/\D/g, '')), 0);
    confere('Meta + Google somam os contatos do herói', colunas.length === 2 && somaContatos === contatos, colunas.map((c) => c[1]).join(' + ') + ' = ' + contatos);
    confere('Meta + Google somam o gasto do herói (a menos de R$ 1 de arredondamento)', Math.abs(somaGasto - gasto) <= 1, colunas.map((c) => c[0]).join(' + ') + ' = ' + gasto);
    const aviso = await texto('.coleta-texto');
    confere('diz até quando valem os números', /^Os números de anúncio vão até \d\d\/\d\d às \d\dh\d\d\. Falta/.test(aviso || ''), aviso || '');
    confere('ranking de campanhas e buscas do Google na tela', await p.evaluate(() => Boolean(document.querySelector('.cartao-ranking') && document.querySelector('.cartao-buscas'))));
    confere('a oficina vem separada, embaixo', /Na oficina/i.test((await texto('.divisa')) || ''), (await texto('.divisa')) || '');
    confere('retorno sem origem marcada diz "sem dado"', /sem dado/.test((await texto('.heroi-conta')) || ''));
  }
  await medir('Visão geral');

  // o botão busca e a tela volta inteira
  const pedidos = [];
  p.on('request', (r) => { if (r.method() === 'POST' && /api\/coleta\/agora/.test(r.url())) pedidos.push(r.url()); });
  await p.evaluate(() => document.querySelector('.coleta-aviso .botao').click());
  await dormir(1500);
  confere('"Buscar agora" pede a coleta uma vez', pedidos.length === 1, String(pedidos.length));
  confere('depois de buscar a tela segue de pé', /^Os anúncios custaram/.test((await texto('.heroi-frase')) || ''));

  await ir('#/campanhas?periodo=30d');
  confere('Campanhas mostra o aviso da coleta', Boolean(await texto('.coleta-texto')));
  const cartoes = await p.evaluate(() => document.querySelectorAll('.camp, .campanha, [data-campanha]').length);
  confere('Campanhas lista as campanhas reais', cartoes >= 2 || /Mensagens no WhatsApp/.test(await p.evaluate(() => document.querySelector('main').innerText)), String(cartoes));
  confere('Campanhas diz quem está sem gasto', /sem gasto desde \d\d\/\d\d/i.test(await p.evaluate(() => document.querySelector('main').innerText)));
  await medir('Campanhas');

  await ir('#/relatorios?periodo=30d');
  const folha = await texto('.folha-frase');
  const mf = (folha || '').match(/trouxeram (\d+) contatos?/);
  confere('a folha de Relatórios conta os mesmos contatos', Boolean(mf) && Number(mf[1]) === contatos, folha || '');
  confere('a folha tem Meta × Google e Campanhas', await p.evaluate(() => { const t = [...document.querySelectorAll('.folha h3')].map((x) => x.textContent); return t.some((x) => /Meta/.test(x)) && t.some((x) => /Campanhas/.test(x)); }));
  await medir('Relatórios');

  await ir('#/geral?periodo=30d', '?cenario=real_emdia');
  confere('coleta em dia não avisa', (await texto('.coleta-texto')) === null);
  confere('coleta em dia: o herói segue pela plataforma', /^Os anúncios custaram/.test((await texto('.heroi-frase')) || ''));

  await ir('#/campanhas?periodo=30d', '?cenario=real_pagamento');
  confere('conta sem forma de pagamento aparece na campanha', /pagamento/i.test(await p.evaluate(() => document.querySelector('main').innerText)));

  // o que já existia segue igual
  await ir('#/geral', '?cenario=cheio');
  confere('cenário cheio: o herói de antes', /^Os anúncios trouxeram/.test((await texto('.heroi-frase')) || ''), (await texto('.heroi-frase')) || '');
  await ir('#/geral?periodo=7d', '?cenario=sem_conta');
  confere('sem conta: o herói conta todos os contatos', /^Chegaram \d+ contatos/.test((await texto('.heroi-frase')) || ''));

  confere('zero erro de console', erros.length === 0, erros.slice(0, 3).join(' | '));
} finally { await navegador.close(); await fechar(); }
console.log(ruins ? ruins + ' falha(s)' : 'tudo certo');
process.exit(ruins ? 1 : 0);
