/* ============================================================================
   Visão geral (rodada 12): o herói do Nexus Ads com a cara da IndyCar.
   "Os anúncios trouxeram 61 conversas no WhatsApp, 24 agendamentos e 14
   clientes na oficina", o funil de três números com a passagem entre eles,
   o dinheiro na oficina e o retorno; embaixo os números do período, o
   gráfico por dia, o funil inteiro, Meta × Google e as melhores campanhas.
   GET api/campanhas (com e sem a fonte) e GET api/hoje.
   ============================================================================ */

import { h, icone, trocar, menosMovimento } from '../dom.js';
import { dinheiro, inteiro, porcento, ehNumero, dataLonga } from '../formato.js';
import { heroi, somarDias, melhoresCampanhas, seloDaCampanha, fracao, semContaDe, semPedidoDeConta, oficina, fraseDaPerda,
  anuncios, rotuloDaColeta, coberturaDaColeta, campanhasPorCusto, buscasSemContato, semGastoDesde } from '../painel-logica.js';
import { graficoDiario, faisca, funil } from '../graficos.js';
import { selo, vazio, ligarConta, avisoColeta } from '../pecas.js';
import * as Estados from './estados.js';
import { cabeca, datasDoPeriodo } from './cabeca.js';

const NOME_DO_PERIODO = { '7d': 'Últimos 7 dias', '30d': 'Últimos 30 dias', '60d': 'Últimos 60 dias' };

export function mostrar(ctx) {
  const p = '?periodo=' + ctx.periodo;
  const caminhos = ['api/campanhas' + p + (ctx.fonte ? '&plataforma=' + ctx.fonte : ''), ctx.fonte ? 'api/campanhas' + p : null, 'api/hoje' + p];
  const ler = (c) => ctx.leitor.ler(c, { forcar: ctx.forcar });
  /* Rodada 15: voltar para a Visão geral não mostra mais o esqueleto: o que já foi lido aparece na hora e é trocado
     só se o dado novo for diferente (sem os números subirem do zero de novo). */
  const [mCamp, mTodas, mHoje] = caminhos.map((c) => (c ? ctx.leitor.espiar(c) : null));
  const memoria = mCamp && (!ctx.fonte || mTodas) ? JSON.stringify([mCamp.dados, mTodas && mTodas.dados, mHoje && mHoje.dados]) : null;
  if (memoria) {
    pintar(ctx, mCamp.dados || {}, mTodas ? mTodas.dados || {} : mCamp.dados || {}, mHoje ? mHoje.dados || {} : {}, { animar: false });
    ctx.marcarAtualizado(mCamp.em);
  } else Estados.esqueleto(ctx.miolo, 'painel');
  Promise.all([
    ler(caminhos[0]),
    caminhos[1] ? ler(caminhos[1]).catch(() => null) : null,
    ler(caminhos[2]).catch(() => null),
  ]).then(([camp, todas, hoje]) => {
    if (!ctx.vivo()) return;
    ctx.marcarAtualizado(camp.em);
    const igual = memoria && JSON.stringify([camp.dados, todas && todas.dados, hoje && hoje.dados]) === memoria;
    if (!igual) pintar(ctx, camp.dados || {}, todas ? todas.dados || {} : camp.dados || {}, hoje ? hoje.dados || {} : {}, { animar: !memoria });
  }, (erro) => {
    if (!ctx.vivo()) return;
    if (memoria) ctx.faixa('falha', { icone: 'alerta', texto: 'Não consegui atualizar agora: o que está na tela é de ' + (ctx.idade(mCamp.em) || 'antes') + '. ' + Estados.fraseDoErro(erro), acao: h('button', { class: 'botao', type: 'button', on: { click: () => ctx.recarregar() } }, 'Tentar de novo') });
    else Estados.falha(ctx.miolo, { mensagem: Estados.fraseDoErro(erro), aoTentar: () => ctx.recarregar() });
  });
  return null;
}

/* ------------------------------ peças ------------------------------ */

/** Número que sobe do zero até o valor (uma vez, rápido). Quem pediu menos movimento vê o número pronto. */
let animarNumeros = true;
function contar(el, valor, formatar) {
  el.textContent = formatar(valor);
  if (!animarNumeros || !ehNumero(valor) || valor <= 0 || menosMovimento() || typeof requestAnimationFrame !== 'function') return el;
  const ini = performance.now(), dura = 900;
  const passo = (t) => {
    const f = Math.min(1, (t - ini) / dura), suave = 1 - (1 - f) ** 3;
    el.textContent = formatar(f >= 1 ? valor : Math.round(valor * suave * 100) / 100);
    if (f < 1 && el.isConnected) requestAnimationFrame(passo);
  };
  el.textContent = formatar(0);
  requestAnimationFrame(passo);
  return el;
}
const numeroVivo = (valor, formatar, classe) => contar(h('b', { class: classe }), valor, formatar);
const n0 = (v) => inteiro(Math.round(v));
const r0 = (v) => dinheiro(Math.round(v), { centavos: false });
const r2 = (v) => dinheiro(v, { centavos: true });

function fraseDoHeroi(H) {
  return h('p', { class: 'heroi-frase' }, H.frase.map((parte, i) => (parte.numero != null
    ? numeroVivo(parte.valor, parte.dinheiro ? r0 : n0, 'heroi-n' + (i === H.frase.length - 2 ? ' heroi-n-fim' : ''))
    : parte.texto)));
}

function trilha(H) {
  return h('div', { class: 'trilha' },
    h('div', { class: 'trilha-risco', 'aria-hidden': 'true' }),
    h('ol', { class: 'trilha-etapas' }, H.etapas.map((e) => h('li', { class: 'trilha-etapa' },
      ehNumero(e.passagem) ? h('span', { class: 'trilha-passa' }, porcento(e.passagem), h('span', { class: 'so-leitor' }, ' passaram')) : null,
      h('strong', { class: 'trilha-n' }, ehNumero(e.valor) ? inteiro(e.valor) : 'sem dado'),
      h('span', { class: 'trilha-rotulo' }, e.rotulo)))));
}

function contaDoHeroi(H, semConta) {
  return h('div', { class: 'heroi-conta' },
    h('div', { class: 'heroi-conta-item' },
      h('p', { class: 'mini' }, 'Na oficina'),
      ehNumero(H.faturado) && H.faturado > 0
        ? h('p', { class: 'heroi-conta-v' }, numeroVivo(H.faturado, r0, 'conta-n'), ' em serviços')
        : h('p', { class: 'heroi-conta-v heroi-conta-sem' }, 'Nenhum valor lançado ainda'),
      h('p', { class: 'heroi-conta-apoio' }, ehNumero(H.vieram) ? inteiro(H.vieram) + (H.vieram === 1 ? ' carro veio' : ' carros vieram') + ' para a oficina' : null)),
    h('div', { class: 'heroi-conta-item' },
      h('p', { class: 'mini' }, 'O que voltou'),
      ehNumero(H.retorno)
        ? h('p', { class: 'heroi-conta-v' }, 'Cada R$ 1 investido virou ', numeroVivo(H.retorno, r2, 'conta-n conta-n-forte'))
        : h('p', { class: 'heroi-conta-v heroi-conta-sem' }, semConta ? 'Ligue a conta de anúncios para ver o retorno' : 'Falta o valor dos serviços para saber o retorno'),
      h('p', { class: 'heroi-conta-apoio' }, ehNumero(H.gasto) ? r0(H.gasto) + ' investidos em anúncio' : null)));
}

/** O celular com as conversas que chegaram hoje pelo anúncio (como a notificação do WhatsApp). */
function celular(hoje, ate) {
  const doAnuncio = (Array.isArray(hoje) ? hoje : []).filter((c) => c && c.origem && c.origem.paga).slice(0, 3);
  const relogio = doAnuncio.length && doAnuncio[0].hora ? doAnuncio[0].hora : null;
  return h('div', { class: 'fone', 'aria-label': 'Conversas de hoje que vieram do anúncio', role: 'img' },
    h('div', { class: 'fone-tela' },
      h('span', { class: 'fone-ilha', 'aria-hidden': 'true' }),
      h('p', { class: 'fone-hora' }, relogio || 'Hoje'),
      h('p', { class: 'fone-data' }, ate ? dataLonga(ate) : ''),
      doAnuncio.length
        ? doAnuncio.map((c, i) => h('div', { class: 'notif', style: { '--i': i } },
          h('span', { class: 'notif-app', 'aria-hidden': 'true' }, icone('conversa')),
          h('div', { class: 'notif-txt' },
            h('p', null, h('b', null, c.nome || 'Contato'), ' · via anúncio'),
            h('p', null, 'Chamou pelo anúncio ', h('q', null, (c.origem.campanha && c.origem.campanha.nome) || c.origem.rotulo || 'da oficina')),
            h('p', { class: 'notif-quando' }, c.hora ? 'hoje, ' + c.hora : 'hoje'))))
        : h('div', { class: 'notif notif-vazia' }, h('div', { class: 'notif-txt' }, h('p', null, 'Nenhuma conversa de anúncio hoje ainda.')))));
}

function instrumento(rotulo, valor, apoio, serie) {
  return h('li', { class: 'instr' },
    h('p', { class: 'mini' }, rotulo),
    h('p', { class: 'instr-v' + (valor ? '' : ' instr-sem') }, valor || 'sem dado'),
    apoio ? h('p', { class: 'instr-apoio' }, apoio) : null,
    serie ? faisca(serie) : null);
}

function regua(H, dias, semConta) {
  const gastos = dias.map((d) => d.gasto), conversas = dias.map((d) => d.contatos);
  const temGasto = gastos.some(ehNumero);
  if (semConta) {
    // sem conta de anúncios: só o que o WhatsApp e a oficina sabem (nada de "sem dado" em três dos seis)
    return h('section', { class: 'cartao regua', 'aria-label': 'Números do período' }, h('ul', { class: 'regua-in regua-5' },
      instrumento('Conversas no WhatsApp', ehNumero(H.etapas[0].valor) ? inteiro(H.etapas[0].valor) : null, 'que vieram dos anúncios', conversas),
      instrumento('Agendaram', ehNumero(H.etapas[1].valor) ? inteiro(H.etapas[1].valor) : null, ehNumero(H.etapas[1].passagem) ? porcento(H.etapas[1].passagem) + ' das conversas' : null, null),
      instrumento('Vieram na oficina', ehNumero(H.vieram) ? inteiro(H.vieram) : null, 'carros que chegaram', null),
      instrumento('Clientes novos', ehNumero(H.etapas[2].valor) ? inteiro(H.etapas[2].valor) : null, ehNumero(H.etapas[2].passagem) ? porcento(H.etapas[2].passagem) + ' de quem agendou' : null, null),
      instrumento('Em serviços', ehNumero(H.faturado) && H.faturado > 0 ? r0(H.faturado) : null, ehNumero(H.faturado) && H.faturado > 0 ? 'serviços fechados' : 'nenhum valor lançado ainda', null)));
  }
  return h('section', { class: 'cartao regua', 'aria-label': 'Números do período' }, h('ul', { class: 'regua-in' },
    instrumento('Investido em anúncio', temGasto || ehNumero(H.gasto) ? r0(H.gasto || 0) : null, semConta ? 'conta de anúncios não ligada' : 'Meta e Google juntos', temGasto ? gastos : null),
    instrumento('Custo por conversa', ehNumero(H.custo_por_conversa) ? r2(H.custo_por_conversa) : null, 'quanto custou cada conversa no WhatsApp', null),
    instrumento('Conversas no WhatsApp', ehNumero(H.etapas[0].valor) ? inteiro(H.etapas[0].valor) : null, 'que vieram dos anúncios', conversas),
    instrumento('Agendaram', ehNumero(H.etapas[1].valor) ? inteiro(H.etapas[1].valor) : null, ehNumero(H.etapas[1].passagem) ? porcento(H.etapas[1].passagem) + ' das conversas' : null, null),
    instrumento('Clientes novos', ehNumero(H.etapas[2].valor) ? inteiro(H.etapas[2].valor) : null, ehNumero(H.etapas[2].passagem) ? porcento(H.etapas[2].passagem) + ' de quem agendou' : null, null),
    instrumento('Custo por cliente', ehNumero(H.custo_por_cliente) ? r0(H.custo_por_cliente) : null, 'investido ÷ clientes que fecharam', null)));
}

function cartao(titulo, sub, corpo, classe = '') {
  return h('section', { class: ('cartao ' + classe).trim() },
    h('header', { class: 'cartao-cab' }, h('h2', null, titulo), sub ? h('p', { class: 'sub' }, sub) : null), corpo);
}

function diario(dias, fonte) {
  if (!dias.length) return null;
  const temGasto = dias.some((d) => ehNumero(d.gasto));
  return cartao(temGasto ? 'Investimento e conversas por dia' : 'Conversas por dia',
    temGasto ? 'Barras: quanto foi investido. Linha: conversas no WhatsApp (média de 7 dias).' : 'Linha: conversas no WhatsApp que vieram dos anúncios (média de 7 dias).',
    [h('p', { class: 'legenda-g' },
      temGasto && fonte !== 'google' ? h('span', null, h('i', { class: 'lg lg-meta' }), 'Meta') : null,
      temGasto && fonte !== 'meta' ? h('span', null, h('i', { class: 'lg lg-google' }), 'Google') : null,
      h('span', null, h('i', { class: 'lg lg-linha' }), 'Conversas')),
    graficoDiario(dias, { fonte })], 'cartao-dia');
}

function funilCompleto(t) {
  const etapas = [
    { rotulo: 'Viram o anúncio', apoio: 'vezes na tela', valor: t.impressoes, cor: 'frio' },
    { rotulo: 'Tocaram no anúncio', apoio: 'abriram o anúncio', valor: t.cliques, cor: 'frio', passa: (n) => 'de cada 100 que viram, ' + n + ' tocaram', quem: 'viu' },
    { rotulo: 'Chamaram no WhatsApp', apoio: 'conversas', valor: t.contatos, cor: 'frio', passa: (n) => n + '% de quem tocou chamou' },
    { rotulo: 'Agendaram', apoio: 'horário marcado', valor: t.agendaram, cor: 'quente', passa: (n) => n + '% das conversas' },
    { rotulo: 'Vieram na oficina', apoio: 'carro chegou', valor: t.vieram, cor: 'quente', passa: (n) => n + '% de quem agendou' },
    { rotulo: 'Fecharam serviço', apoio: 'viraram clientes', valor: t.fecharam, cor: 'quente', passa: (n) => n + '% de quem veio' },
  ];
  return cartao('Do anúncio ao serviço fechado', 'O caminho de quem viu o anúncio até sair com o carro pronto.', funil(etapas), 'cartao-funil');
}

function metaGoogle(origens, comparacao, semConta) {
  const da = (id) => (Array.isArray(origens) ? origens : []).find((o) => o && o.id === id) || null;
  const linhaCmp = (id) => (comparacao && Array.isArray(comparacao.linhas) ? comparacao.linhas.find((l) => l.plataforma === id) : null) || {};
  const coluna = (id, nome) => {
    const o = da(id) || {};
    const custo = ehNumero(linhaCmp(id).custo_por_servico) ? linhaCmp(id).custo_por_servico : null;
    return h('div', { class: 'mg-col mg-' + id },
      h('p', { class: 'mg-nome' }, nome),
      h('dl', { class: 'mg-dados' },
        semConta ? null : h('div', null, h('dt', null, 'Investido'), h('dd', null, ehNumero(o.gasto) ? r0(o.gasto) : 'sem dado')),
        h('div', null, h('dt', null, 'Conversas'), h('dd', null, ehNumero(o.contatos) ? inteiro(o.contatos) : 'sem dado')),
        h('div', null, h('dt', null, 'Clientes'), h('dd', null, ehNumero(o.fecharam) ? inteiro(o.fecharam) : 'sem dado')),
        semConta ? null : h('div', null, h('dt', null, 'Custo por cliente'), h('dd', null, custo ? r0(custo) : 'sem dado')),
        semConta ? null : h('div', { class: 'mg-forte' }, h('dt', null, 'Cada R$ 1 virou'), h('dd', null, ehNumero(o.retorno) ? r2(o.retorno) : 'sem dado'))));
  };
  const m = da('meta') || {}, g = da('google') || {};
  const total = (m.contatos || 0) + (g.contatos || 0);
  const parteMeta = fracao(m.contatos || 0, total);
  return cartao('Meta × Google', comparacao && comparacao.destaque ? comparacao.destaque : 'Quem trouxe conversa e quem trouxe cliente.',
    [ehNumero(parteMeta) ? h('div', { class: 'mg-barra', role: 'img', 'aria-label': 'Conversas: Meta ' + porcento(parteMeta) + ', Google ' + porcento(1 - parteMeta) },
      h('span', { class: 'mg-barra-meta', style: { '--v': parteMeta.toFixed(4) } }, 'Meta ' + porcento(parteMeta)),
      h('span', { class: 'mg-barra-google' }, 'Google ' + porcento(1 - parteMeta))) : null,
    h('div', { class: 'mg' }, coluna('meta', 'Meta · Facebook e Instagram'), coluna('google', 'Google · pesquisa'))], 'cartao-mg');
}

function melhores(ctx, campanhas, semConta) {
  const top = melhoresCampanhas(campanhas, 3);
  const maior = Math.max(1, ...top.map((c) => c.fecharam));
  return cartao('Melhores campanhas', semConta ? 'As que trouxeram mais clientes.' : 'As que trouxeram cliente mais barato.',
    top.length ? h('ol', { class: 'podio' }, top.map((c, i) => {
      const s = seloDaCampanha(c);
      return h('li', { class: 'podio-item' },
        h('span', { class: 'podio-pos', 'aria-hidden': 'true' }, String(i + 1)),
        h('div', { class: 'podio-corpo' },
          h('a', { class: 'podio-nome', href: ctx.hrefDaTela('campanhas', { abrir: c.plataforma + ':' + c.chave }) }, c.nome || 'Campanha sem nome'),
          h('p', { class: 'podio-sub' }, (c.plataforma === 'google' ? 'Google' : 'Meta') + ' · ' + inteiro(c.fecharam) + (c.fecharam === 1 ? ' cliente' : ' clientes') + (ehNumero(c.custo_por_servico) ? ' · ' + r0(c.custo_por_servico) + ' cada' : '')),
          h('span', { class: 'podio-trilho', 'aria-hidden': 'true' }, h('i', { style: { '--v': (c.fecharam / maior).toFixed(4) } }))),
        s ? selo(s[0], s[1]) : null);
    })) : h('p', { class: 'suave' }, 'Nenhuma campanha trouxe cliente neste período ainda.'), 'cartao-podio');
}

function leituraDoPeriodo(ctx, campanhas, comparacao, semConta) {
  const itens = [];
  if (comparacao && comparacao.destaque) itens.push([null, comparacao.destaque]);
  for (const c of campanhas.slice(0, 4)) { const texto = semConta ? semPedidoDeConta(c.leitura && c.leitura.texto) : c.leitura && c.leitura.texto; if (texto) itens.push([c.nome, texto]); }
  if (!itens.length) return null;
  return cartao('Leitura do período', 'O que os números estão dizendo.',
    h('ol', { class: 'leitura' }, itens.map(([nome, texto], i) => h('li', null,
      h('span', { class: 'leitura-n', 'aria-hidden': 'true' }, String(i + 1).padStart(2, '0')),
      h('p', null, nome ? h('b', null, nome + ': ') : null, texto)))), 'cartao-leitura');
}

/* ------------------------------ conta ligada, pouca origem marcada (rodada 21) ------------------------------ */

/* Com a conta ligada de verdade, a plataforma conta dezenas de contatos e a oficina marcou um ou dois como de anúncio.
   A tela mostra os dois lados com o nome de cada um: o que a Meta e o Google contam (gasto, contatos, custo por contato)
   e o que aconteceu na oficina com TODOS os contatos do período (horário, visita, serviço). Nada é estimado. */

function contaDosAnuncios(ctx, A) {
  return h('div', { class: 'heroi-conta' },
    h('div', { class: 'heroi-conta-item' },
      h('p', { class: 'mini' }, 'Cada contato custou'),
      ehNumero(A.custo_plataforma)
        ? h('p', { class: 'heroi-conta-v' }, numeroVivo(A.custo_plataforma, r2, 'conta-n conta-n-forte'))
        : h('p', { class: 'heroi-conta-v heroi-conta-sem' }, 'sem dado'),
      h('p', { class: 'heroi-conta-apoio' }, 'pela conta ' + A.contas + (ehNumero(A.custo_por_clique) ? ' · ' + r2(A.custo_por_clique) + ' por toque no anúncio' : ''))),
    h('div', { class: 'heroi-conta-item' },
      h('p', { class: 'mini' }, 'O que voltou'),
      h('p', { class: 'heroi-conta-v heroi-conta-sem' }, 'sem dado'),
      h('p', { class: 'heroi-conta-apoio' }, 'Falta marcar de onde veio cada contato para saber quanto os anúncios trouxeram. ',
        h('a', { class: 'link-toque', href: ctx.hrefDaTela('clientes', { pendencia: 'sem_origem' }) }, 'Marcar a origem', icone('seta', 'icone-seta')))));
}

function reguaDosAnuncios(A, dias) {
  const gastos = dias.map((d) => d.gasto), contatos = dias.map((d) => d.contatos_plataforma);
  return h('section', { class: 'cartao regua', 'aria-label': 'Números dos anúncios no período' }, h('ul', { class: 'regua-in' },
    instrumento('Investido em anúncio', ehNumero(A.gasto) ? r0(A.gasto) : null, 'conta ' + A.contas, gastos.some(ehNumero) ? gastos : null),
    instrumento('Contatos pela plataforma', ehNumero(A.contatos_plataforma) ? inteiro(A.contatos_plataforma) : null, 'conversas na Meta e contatos no Google', contatos.some(ehNumero) ? contatos : null),
    instrumento('Custo por contato', ehNumero(A.custo_plataforma) ? r2(A.custo_plataforma) : null, 'investido ÷ contatos da plataforma', null),
    instrumento('Toques no anúncio', ehNumero(A.cliques) ? inteiro(A.cliques) : null, ehNumero(A.impressoes) ? 'em ' + inteiro(A.impressoes) + ' vezes na tela' : null, null),
    instrumento('Custo por toque', ehNumero(A.custo_por_clique) ? r2(A.custo_por_clique) : null, 'investido ÷ toques', null),
    instrumento('Marcados na oficina', ehNumero(A.marcados) ? inteiro(A.marcados) : null, 'contatos com origem de anúncio', null)));
}

function diarioDosAnuncios(dias, fonte, cobertura) {
  if (!dias.length) return null;
  const curto = dias.length <= 14;
  return cartao('Investimento e contatos por dia',
    'Barras: quanto foi investido. Linha: contatos que a plataforma contou' + (curto ? '.' : ' (média de 7 dias).') + (cobertura ? ' ' + cobertura : ''),
    [h('p', { class: 'legenda-g' },
      fonte !== 'google' ? h('span', null, h('i', { class: 'lg lg-meta' }), 'Meta') : null,
      fonte !== 'meta' ? h('span', null, h('i', { class: 'lg lg-google' }), 'Google') : null,
      h('span', null, h('i', { class: 'lg lg-linha' }), 'Contatos'),
      dias.some((d) => !ehNumero(d.gasto)) ? h('span', null, h('i', { class: 'lg lg-sem' }), 'Sem dado') : null),
    graficoDiario(dias, { fonte, campo: 'contatos_plataforma', palavra: ['contato pela plataforma', 'contatos pela plataforma'], janela: curto ? 1 : 7 })], 'cartao-dia');
}

const NOME_DA_PLATAFORMA = { meta: 'Meta · Facebook e Instagram', google: 'Google · pesquisa' };
function ladoALado(plataformas) {
  const lista = (Array.isArray(plataformas) ? plataformas : []).filter((p) => p && (p.plataforma === 'meta' || p.plataforma === 'google'));
  if (!lista.length) return null;
  const total = lista.reduce((s, p) => s + (p.contatos_plataforma || 0), 0);
  const m = lista.find((p) => p.plataforma === 'meta'), parteMeta = m && lista.length === 2 ? fracao(m.contatos_plataforma || 0, total) : null;
  const dado = (rotulo, v, forte) => h('div', { class: forte ? 'mg-forte' : null }, h('dt', null, rotulo), h('dd', null, v == null ? 'sem dado' : v));
  return cartao('Meta × Google', 'O que cada conta diz que trouxe, e quanto custou.',
    [ehNumero(parteMeta) ? h('div', { class: 'mg-barra', role: 'img', 'aria-label': 'Contatos pela plataforma: Meta ' + porcento(parteMeta) + ', Google ' + porcento(1 - parteMeta) },
      h('span', { class: 'mg-barra-meta', style: { '--v': parteMeta.toFixed(4) } }, 'Meta ' + porcento(parteMeta)),
      h('span', { class: 'mg-barra-google' }, 'Google ' + porcento(1 - parteMeta))) : null,
    h('div', { class: 'mg' + (lista.length === 1 ? ' mg-1' : '') }, lista.map((p) => h('div', { class: 'mg-col mg-' + p.plataforma },
      h('p', { class: 'mg-nome' }, NOME_DA_PLATAFORMA[p.plataforma]),
      h('dl', { class: 'mg-dados' },
        dado('Investido', ehNumero(p.gasto) ? r0(p.gasto) : null),
        dado(p.plataforma === 'meta' ? 'Conversas' : 'Contatos', ehNumero(p.contatos_plataforma) ? inteiro(p.contatos_plataforma) : null),
        dado('Custo por contato', ehNumero(p.custo_por_contato_plataforma) ? r2(p.custo_por_contato_plataforma) : null, true),
        dado('Toques no anúncio', ehNumero(p.cliques) ? inteiro(p.cliques) : null),
        dado('Marcados na oficina', ehNumero(p.contatos) ? inteiro(p.contatos) : null))))),
    h('p', { class: 'mg-pe' }, 'A Meta conta conversa iniciada no WhatsApp. O Google conta o que a conta dele registra como contato.')], 'cartao-mg');
}

function campanhasMelhoresEPiores(ctx, campanhas, coleta) {
  const { melhores, piores } = campanhasPorCusto(campanhas, 3);
  if (!melhores.length && !piores.length) return null;
  const linha = (x, pior) => {
    const c = x.campanha;
    const parado = semGastoDesde(c, coleta);
    return h('li', { class: 'origem' + (pior ? ' origem-sem' : '') },
      h('p', { class: 'origem-nome' },
        h('a', { class: 'podio-nome', href: ctx.hrefDaTela('campanhas', { abrir: c.plataforma + ':' + c.chave }) }, c.nome || 'Campanha sem nome'),
        h('span', { class: 'origem-marca' }, c.plataforma === 'google' ? 'Google' : 'Meta'),
        c.problema ? h('span', { class: 'origem-marca marca-grave' }, c.problema.id === 'pagamento' ? 'falta pagamento' : c.problema.id === 'analise' ? 'em análise' : 'com problema') : null),
      h('p', { class: 'origem-n' }, x.sem_contato ? h('b', { class: 'n-sem' }, 'nenhum contato') : [h('b', null, r2(x.custo)), h('span', null, 'cada')]),
      h('p', { class: 'origem-caminho' }, [r0(x.gasto) + ' investidos', x.sem_contato ? null : inteiro(x.contatos) + (Math.round(x.contatos) === 1 ? ' contato' : ' contatos') + ' pela plataforma', parado].filter(Boolean).join(' · ')));
  };
  return cartao('Melhores e piores campanhas', 'Pelo custo de cada contato que a plataforma contou.',
    [melhores.length ? [h('h3', { class: 'lista-titulo' }, melhores.length === 1 ? 'Contato mais barato' : 'Contato mais barato primeiro'), h('ol', { class: 'origens' }, melhores.map((x) => linha(x, false)))] : null,
      piores.length ? [h('h3', { class: 'lista-titulo' }, 'Onde o dinheiro rende menos'), h('ol', { class: 'origens' }, piores.map((x) => linha(x, true)))] : null], 'cartao-ranking');
}

function buscasDoGoogle(ctx, buscas, campanhas) {
  const B = buscasSemContato(buscas);
  if (!B) return null;
  const doGoogle = (Array.isArray(campanhas) ? campanhas : []).filter((c) => c && c.plataforma === 'google' && !c.so_dos_contatos);
  const maior = Math.max(0.01, ...B.lista.map((x) => x.gasto || 0));
  const visivel = ehNumero(B.gasto_visivel) && ehNumero(B.gasto_google) && B.gasto_google > 0
    ? 'O Google mostra só parte das buscas: ' + r0(B.gasto_visivel) + ' dos ' + r0(B.gasto_google) + ' investidos' + (ehNumero(B.parte_visivel) ? ' (' + porcento(B.parte_visivel) + ')' : '') + '.'
    : null;
  return cartao('Buscas no Google que gastaram sem trazer contato', 'O que a pessoa digitou, tocou no anúncio e não virou contato pela conta do Google.',
    [B.n
      ? h('p', { class: 'perda' }, h('b', null, r2(B.gasto) + ' em ' + inteiro(B.n) + (B.n === 1 ? ' busca' : ' buscas') + ' sem nenhum contato. '), 'Vale ver se alguma não tem a ver com a oficina e tirar da campanha.')
      : h('p', { class: 'perda' }, h('b', null, 'Nenhuma busca gastou sem trazer contato. '), 'Todas as buscas com gasto neste período trouxeram contato pela conta do Google.'),
    B.lista.length ? h('ol', { class: 'origens buscas' }, B.lista.map((x) => h('li', { class: 'origem' },
      h('p', { class: 'origem-nome' }, x.nome),
      h('span', { class: 'origem-trilho', 'aria-hidden': 'true' }, h('i', { style: { '--v': ((x.gasto || 0) / maior).toFixed(4) } })),
      h('p', { class: 'origem-n' }, h('b', null, ehNumero(x.gasto) ? r2(x.gasto) : 'sem dado')),
      h('p', { class: 'origem-caminho' }, ehNumero(x.cliques) ? inteiro(x.cliques) + (x.cliques === 1 ? ' toque no anúncio' : ' toques no anúncio') + ', nenhum contato' : 'nenhum contato')))) : null,
    h('p', { class: 'origens-pe' },
      [B.mais ? 'Mais ' + inteiro(B.mais) + (B.mais === 1 ? ' busca' : ' buscas') + ' na campanha. ' : null, visivel].filter(Boolean).join(''),
      doGoogle.length === 1 ? h('a', { class: 'link-toque', href: ctx.hrefDaTela('campanhas', { abrir: 'google:' + doGoogle[0].chave }) }, 'Ver a campanha', icone('seta', 'icone-seta')) : null)], 'cartao-buscas');
}

function pintarAnuncios(ctx, c, hoje, A) {
  const campanhas = Array.isArray(c.campanhas) ? c.campanhas : [];
  const coleta = (c.estado && c.estado.coleta) || null;
  const dias = somarDias(campanhas);
  const O = ctx.fonte ? null : oficina(hoje);
  const temOficina = Boolean(O && O.contatos);
  const motivos = temOficina ? porQueNaoFecharam(ctx, O) : null;
  const emDia = rotuloDaColeta(coleta, { hoje: c.periodo && c.periodo.ate });
  const ranking = campanhasMelhoresEPiores(ctx, campanhas, coleta), lado = ladoALado(c.plataformas);
  const H = heroi(c.totais || {}, ctx.fonte);
  trocar(ctx.miolo,
    cabeca(ctx, { linha: 'Anúncios → WhatsApp → oficina', titulo: 'Visão geral' }),
    avisoColeta(ctx, coleta, c.periodo),
    h('section', { class: 'cartao heroi', 'aria-labelledby': 'tHeroi', on: { pointermove: luz } },
      h('div', { class: 'heroi-in' },
        h('p', { class: 'mini', id: 'tHeroi' }, (NOME_DO_PERIODO[ctx.periodo] || 'Período') + (datasDoPeriodo(c.periodo) ? ' · ' + datasDoPeriodo(c.periodo) : '') + (H.nome_da_fonte ? ' · só ' + H.nome_da_fonte : '') + (emDia ? ' · ' + emDia : '')),
        fraseDoHeroi(A),
        A.sem_nada ? null : trilha(A),
        A.sem_nada ? null : contaDosAnuncios(ctx, A)),
      temOficina ? celularDaOficina(hoje.hoje, c.periodo && c.periodo.ate) : celular(hoje.hoje, c.periodo && c.periodo.ate)),
    reguaDosAnuncios(A, dias),
    diarioDosAnuncios(dias, ctx.fonte, coberturaDaColeta(coleta, c.periodo)),
    lado && ranking ? h('div', { class: 'grade-2' }, lado, ranking) : lado || ranking,
    buscasDoGoogle(ctx, c.buscas, campanhas),
    temOficina ? [
      h('h2', { class: 'divisa' }, 'Na oficina', h('span', null, 'todos os contatos do período, de qualquer origem')),
      motivos ? h('div', { class: 'grade-2' }, ondeSePerde(O), h('div', { class: 'coluna-d' }, motivos)) : ondeSePerde(O),
      deOndeVieram(ctx, O)] : null);
}

/* ------------------------------ sem conta de anúncios (rodada 19) ------------------------------ */

/* Sem conta ligada, a tela responde com o que existe: quantos contatos chegaram (de qualquer origem, pela primeira
   mensagem), de onde vieram, quantos marcaram horário e vieram, e onde se perde. O que depende do gasto não aparece. */

function contaDaOficina(O) {
  const anuncio = ehNumero(O.de_anuncio) && ehNumero(O.contatos) && O.contatos > 0;
  return h('div', { class: 'heroi-conta' },
    h('div', { class: 'heroi-conta-item' },
      h('p', { class: 'mini' }, 'Na oficina'),
      ehNumero(O.faturado)
        ? h('p', { class: 'heroi-conta-v' }, numeroVivo(O.faturado, r0, 'conta-n'), ' em serviços')
        : h('p', { class: 'heroi-conta-v heroi-conta-sem' }, 'Nenhum valor lançado ainda'),
      h('p', { class: 'heroi-conta-apoio' }, ehNumero(O.fecharam) ? inteiro(O.fecharam) + (O.fecharam === 1 ? ' fechou serviço' : ' fecharam serviço') : null)),
    h('div', { class: 'heroi-conta-item' },
      h('p', { class: 'mini' }, 'De anúncio'),
      anuncio
        ? h('p', { class: 'heroi-conta-v' }, h('b', { class: 'conta-n' }, inteiro(O.de_anuncio)), ' de ' + inteiro(O.contatos) + (O.contatos === 1 ? ' contato' : ' contatos'))
        : h('p', { class: 'heroi-conta-v heroi-conta-sem' }, 'sem dado'),
      h('p', { class: 'heroi-conta-apoio' }, 'Custo e retorno: sem dado (conta de anúncios não ligada)')));
}

/** O celular com quem chegou hoje, de qualquer origem. */
function celularDaOficina(hoje, ate) {
  const lista = (Array.isArray(hoje) ? hoje : []).filter(Boolean).slice(0, 3);
  const relogio = lista.length && lista[0].hora ? lista[0].hora : null;
  return h('div', { class: 'fone', 'aria-label': 'Contatos que chegaram hoje', role: 'img' },
    h('div', { class: 'fone-tela' },
      h('span', { class: 'fone-ilha', 'aria-hidden': 'true' }),
      h('p', { class: 'fone-hora' }, relogio || 'Hoje'),
      h('p', { class: 'fone-data' }, ate ? dataLonga(ate) : ''),
      lista.length
        ? lista.map((c, i) => h('div', { class: 'notif', style: { '--i': i } },
          h('span', { class: 'notif-app', 'aria-hidden': 'true' }, icone('conversa')),
          h('div', { class: 'notif-txt' },
            h('p', null, h('b', null, c.nome || 'Contato')),
            h('p', null, (c.origem && c.origem.rotulo) || 'Origem ainda não marcada'),
            h('p', { class: 'notif-quando' }, c.hora ? 'hoje, ' + c.hora : 'hoje'))))
        : h('div', { class: 'notif notif-vazia' }, h('div', { class: 'notif-txt' }, h('p', null, 'Nenhum contato hoje ainda.')))));
}

const plural = (n, um, varios) => inteiro(n) + ' ' + (n === 1 ? um : varios);

function deOndeVieram(ctx, O) {
  const maior = Math.max(1, ...O.origens.map((o) => o.contatos));
  const semOrigem = O.origens.find((o) => o.paga === null);
  return cartao('De onde vieram os contatos', 'Pela primeira mensagem de cada conversa e pelo que foi marcado à mão.',
    [h('ol', { class: 'origens' }, O.origens.map((o) => {
      const parado = o.agendaram === 0 && o.vieram === 0 && o.fecharam === 0;
      const caminho = parado ? ['ninguém marcou horário ainda'] : [ehNumero(o.agendaram) ? plural(o.agendaram, 'marcou horário', 'marcaram horário') : null,
        ehNumero(o.vieram) ? plural(o.vieram, 'veio', 'vieram') : null,
        ehNumero(o.fecharam) ? plural(o.fecharam, 'fechou serviço', 'fecharam serviço') : null].filter(Boolean);
      return h('li', { class: 'origem' + (o.paga === null ? ' origem-sem' : '') },
        h('p', { class: 'origem-nome' }, o.rotulo, o.paga === true ? h('span', { class: 'origem-marca' }, 'anúncio') : null),
        h('span', { class: 'origem-trilho', 'aria-hidden': 'true' }, h('i', { style: { '--v': (o.contatos / maior).toFixed(4) } })),
        h('p', { class: 'origem-n' }, h('b', null, inteiro(o.contatos)), ehNumero(o.parte) ? h('span', null, porcento(o.parte)) : null),
        h('p', { class: 'origem-caminho' }, caminho.length ? caminho.join(' · ') : 'sem dado do caminho'));
    })),
    semOrigem ? h('p', { class: 'origens-pe' },
      plural(semOrigem.contatos, 'contato ainda está', 'contatos ainda estão') + ' sem origem. ',
      h('a', { class: 'link-toque', href: ctx.hrefDaTela('clientes', { pendencia: 'sem_origem' }) }, 'Marcar a origem', icone('seta', 'icone-seta'))) : null], 'cartao-origens');
}

const NOME_DA_PERDA = { horario: 'entre o contato e o horário marcado', visita: 'entre o horário marcado e a vinda', servico: 'entre a vinda e o serviço fechado' };

function ondeSePerde(O) {
  const etapas = [
    { rotulo: 'Chegaram', apoio: 'contatos', valor: O.contatos, cor: 'frio' },
    { rotulo: 'Marcaram horário', apoio: 'na agenda', valor: O.agendaram, cor: 'quente', passa: (n) => n + '% dos contatos' },
    { rotulo: 'Vieram na oficina', apoio: 'carro chegou', valor: O.vieram, cor: 'quente', passa: (n) => n + '% de quem marcou' },
    { rotulo: 'Fecharam serviço', apoio: 'viraram clientes', valor: O.fecharam, cor: 'quente', passa: (n) => n + '% de quem veio' },
  ];
  const pior = O.perdas.find((p) => p.id === O.maior) || null;
  const frase = fraseDaPerda(pior);
  return cartao('Onde se perde', 'Do primeiro contato até o serviço fechado.',
    [frase ? h('p', { class: 'perda' }, h('b', null, 'A maior perda é ' + NOME_DA_PERDA[pior.id] + '. '), frase) : null,
      funil(etapas)], 'cartao-funil');
}

function porQueNaoFecharam(ctx, O) {
  const m = O.motivos;
  if (!m.total) return null;
  const maior = Math.max(1, ...m.lista.map((x) => x.n));
  return cartao('Por que não fecharam', plural(m.total, 'contato não fechou', 'contatos não fecharam') + ' neste período.',
    [m.lista.length ? h('ol', { class: 'motivos' }, m.lista.map((x) => h('li', null,
      h('span', { class: 'motivo-nome' }, x.rotulo),
      h('span', { class: 'origem-trilho', 'aria-hidden': 'true' }, h('i', { style: { '--v': (x.n / maior).toFixed(4) } })),
      h('b', null, inteiro(x.n))))) : null,
    m.sem_motivo ? h('p', { class: 'origens-pe' },
      (m.lista.length ? plural(m.sem_motivo, 'está', 'estão') + ' sem motivo marcado. ' : 'Nenhum motivo marcado ainda: sem dado. '),
      h('a', { class: 'link-toque', href: ctx.hrefDaTela('clientes', { pendencia: 'sem_motivo' }) }, 'Marcar o motivo', icone('seta', 'icone-seta'))) : null], 'cartao-motivos');
}

function contatosPorDia(O) {
  if (!O.dias.length) return null;
  // período curto: o número de cada dia (a média de 7 dias achataria a semana inteira numa reta)
  const curto = O.dias.length <= 14;
  return cartao('Contatos por dia', curto ? 'Linha: contatos que chegaram em cada dia, de qualquer origem.' : 'Linha: contatos que chegaram, de qualquer origem (média de 7 dias).',
    [h('p', { class: 'legenda-g' }, h('span', null, h('i', { class: 'lg lg-linha' }), 'Contatos')), graficoDiario(O.dias, { palavra: ['contato', 'contatos'], janela: curto ? 1 : 7 })], 'cartao-dia');
}

function pintarOficina(ctx, c, hoje, O) {
  const campanhas = Array.isArray(c.campanhas) ? c.campanhas : [];
  const temCampanha = melhoresCampanhas(campanhas, 3).length > 0;
  const motivos = porQueNaoFecharam(ctx, O);
  const antes = ehNumero(O.antes) && O.contatos ? 'No período anterior: ' + plural(O.antes, 'contato', 'contatos') : null;
  trocar(ctx.miolo,
    cabeca(ctx, { linha: 'WhatsApp → agenda → oficina', titulo: 'Visão geral' }),
    h('section', { class: 'cartao heroi', 'aria-labelledby': 'tHeroi', on: { pointermove: luz } },
      h('div', { class: 'heroi-in' },
        h('p', { class: 'mini', id: 'tHeroi' }, (NOME_DO_PERIODO[ctx.periodo] || 'Período') + (datasDoPeriodo(c.periodo) ? ' · ' + datasDoPeriodo(c.periodo) : '')),
        fraseDoHeroi(O),
        antes ? h('p', { class: 'heroi-antes' }, antes) : null,
        O.contatos ? trilha(O) : null,
        O.contatos ? contaDaOficina(O) : null),
      celularDaOficina(hoje.hoje, c.periodo && c.periodo.ate)),
    O.contatos
      ? [deOndeVieram(ctx, O),
        motivos || temCampanha
          ? h('div', { class: 'grade-2' }, ondeSePerde(O), h('div', { class: 'coluna-d' }, motivos, temCampanha ? melhores(ctx, campanhas, true) : null))
          : ondeSePerde(O),
        contatosPorDia(O)]
      : vazio({ titulo: 'Era para ter chegado alguém?', texto: 'Troque o período para ver os contatos de antes. O Radar mostra se o WhatsApp da oficina está ligado.',
        acao: h('a', { class: 'botao', href: ctx.hrefDaTela('radar') }, 'Ver o Radar', icone('seta', 'icone-seta')) }),
    ligarConta(ctx, { compacto: true }));
}

/* ------------------------------ tela ------------------------------ */

function pintar(ctx, c, todas, hoje, { animar = true } = {}) {
  animarNumeros = animar;
  const estado = c.estado || {};
  ctx.demo(Boolean(estado.demo));
  const t = c.totais || {};
  const semConta = semContaDe(estado);
  if (semConta && !ctx.fonte) {
    const O = oficina(hoje);
    if (O.contatos != null) return pintarOficina(ctx, c, hoje, O);
  }
  // rodada 21: gasto real e a oficina marcou pouca origem (ou nada chegou): vale o que a plataforma conta
  if (estado.gasto === 'real') {
    const A = anuncios(c, ctx.fonte);
    if (A.frase) return pintarAnuncios(ctx, c, hoje, A);
  }
  const H = heroi(t, ctx.fonte);
  const dias = somarDias(c.campanhas);
  const campanhas = Array.isArray(c.campanhas) ? c.campanhas : [];
  const comparacao = (todas && todas.comparacao) || null;
  const semConversa = !(t.contatos > 0);
  const coleta = estado.coleta || null;
  const emDia = rotuloDaColeta(coleta, { hoje: c.periodo && c.periodo.ate });

  trocar(ctx.miolo,
    cabeca(ctx, { linha: 'Anúncios → WhatsApp → oficina', titulo: 'Visão geral' }),
    semConta ? null : avisoColeta(ctx, coleta, c.periodo),
    h('section', { class: 'cartao heroi', 'aria-labelledby': 'tHeroi', on: { pointermove: luz } },
      h('div', { class: 'heroi-in' },
        h('p', { class: 'mini', id: 'tHeroi' }, (NOME_DO_PERIODO[ctx.periodo] || 'Período') + (datasDoPeriodo(c.periodo) ? ' · ' + datasDoPeriodo(c.periodo) : '') + (H.nome_da_fonte ? ' · só ' + H.nome_da_fonte : '') + (emDia ? ' · ' + emDia : '')),
        fraseDoHeroi(H),
        trilha(H),
        contaDoHeroi(H, semConta)),
      celular(hoje.hoje, c.periodo && c.periodo.ate)),

    semConversa
      ? vazio({ titulo: 'Nenhuma conversa de anúncio neste período', texto: 'Se já há anúncio rodando, confira se ele abre o WhatsApp da oficina e se o site está contando os cliques. O Radar mostra o que está ligado.',
        acao: h('a', { class: 'botao', href: ctx.hrefDaTela('radar') }, 'Ver o Radar', icone('seta', 'icone-seta')) })
      : [regua(H, dias, semConta),
        diario(dias, ctx.fonte),
        h('div', { class: 'grade-2' }, funilCompleto(t), h('div', { class: 'coluna-d' }, metaGoogle(hoje.origens, comparacao, semConta), melhores(ctx, campanhas, semConta))),
        semConta ? null : buscasDoGoogle(ctx, c.buscas, campanhas),
        leituraDoPeriodo(ctx, campanhas, ctx.fonte ? null : comparacao, semConta)],
    // rodada 19: o convite para ligar a conta virou uma linha no fim (antes era um cartão grande no meio da tela)
    semConta ? ligarConta(ctx, { compacto: true }) : null);
}

/** O brilho vermelho do herói segue o dedo ou o mouse (só enfeite: sem ele a tela é igual). */
function luz(e) {
  const caixa = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--lx', (((e.clientX - caixa.left) / caixa.width) * 100).toFixed(1) + '%');
  e.currentTarget.style.setProperty('--ly', (((e.clientY - caixa.top) / caixa.height) * 100).toFixed(1) + '%');
}
