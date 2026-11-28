/* ============================================================================
   Campanhas (rodada 12): cartões com gasto, conversas, clientes e custo por
   cliente, o selo Boa / Atenção / Ruim e a faísca dos dias. Tocar no cartão
   abre o detalhe (anúncios, funil e quem chegou). Ordem: maior gasto, mais
   clientes ou cliente mais barato.
   GET api/campanhas e GET api/campanhas/:plataforma/:chave.
   ============================================================================ */

import { h, icone, trocar } from '../dom.js';
import { dinheiro, inteiro, ehNumero, porcento } from '../formato.js';
import { selo, vazio, ligarConta, avisoColeta } from '../pecas.js';
import { seloDaCampanha, ordenarCampanhas, ORDENS, somarDias, jornadaDoCliente, fracao, semContaDe, semPedidoDeConta, semGastoDesde } from '../painel-logica.js';
import { faisca, graficoDiario } from '../graficos.js';
import * as Estados from './estados.js';
import { cabeca } from './cabeca.js';

const PLATAFORMA = { meta: 'Meta', google: 'Google', anuncio: 'Anúncio' };
const r0 = (v) => dinheiro(v, { centavos: false });
const valor = (texto) => (texto ? h('dd', null, texto) : h('dd', { class: 'sem' }, 'sem dado'));
const r2 = (v) => dinheiro(v, { centavos: true });
/** Rodada 21: a campanha tem o número da própria plataforma (conversas na Meta, contatos no Google)? */
const temPlataforma = (c) => ehNumero(c.contatos_plataforma) && ehNumero(c.gasto);
const NOME_DO_PROBLEMA = { pagamento: 'falta pagamento', reprovada: 'reprovada', analise: 'em análise', problema: 'com problema' };

export function mostrar(ctx) {
  const caminho = 'api/campanhas?periodo=' + ctx.periodo + (ctx.fonte ? '&plataforma=' + ctx.fonte : '');
  let dialogo = null;
  Estados.buscar(ctx, caminho, { forma: 'lista', pintar: (d) => { dialogo = pintar(ctx, d) || dialogo; } });
  return { sair() { if (dialogo && dialogo.open) dialogo.close(); } };
}

function cartaoDaCampanha(ctx, c, semConta, coleta) {
  const s = seloDaCampanha(c);
  const parado = semGastoDesde(c, coleta);
  const daPlataforma = !semConta && temPlataforma(c);
  const href = ctx.hrefDaTela('campanhas', { ...ctx.rota.params, abrir: c.plataforma + ':' + c.chave });
  const gastos = Array.isArray(c.serie) ? c.serie.map((d) => d.gasto) : [];
  return h('li', { class: 'camp' },
    h('a', { class: 'camp-link', href, 'aria-label': 'Abrir ' + (c.nome || 'campanha') },
      h('div', { class: 'camp-cab' },
        h('span', { class: 'chip chip-' + (c.plataforma || 'anuncio') }, PLATAFORMA[c.plataforma] || 'Anúncio'),
        c.situacao === 'pausada' ? h('span', { class: 'chip chip-pausa' }, 'pausada') : null,
        c.problema ? h('span', { class: 'chip chip-grave' }, NOME_DO_PROBLEMA[c.problema.id] || 'com problema') : null,
        parado && !c.problema ? h('span', { class: 'chip chip-pausa' }, parado) : null,
        s && !c.problema ? selo(s[0], s[1]) : null),   // travada na plataforma: o selo de "boa" confundiria
      h('h2', { class: 'camp-nome' }, c.nome || 'Campanha sem nome'),
      h('dl', { class: 'camp-numeros' },
        semConta ? null : h('div', null, h('dt', null, 'Gasto'), valor(r0(c.gasto))),
        daPlataforma ? h('div', null, h('dt', null, c.plataforma === 'meta' ? 'Conversas pela Meta' : 'Contatos pelo Google'), valor(inteiro(c.contatos_plataforma))) : null,
        daPlataforma ? h('div', { class: 'camp-forte' }, h('dt', null, 'Custo por contato'), c.contatos_plataforma > 0 ? valor(r2(c.custo_por_contato_plataforma)) : h('dd', { class: 'sem' }, 'nenhum contato ainda')) : null,
        h('div', null, h('dt', null, daPlataforma ? 'Marcados na oficina' : 'Conversas'), valor(inteiro(c.contatos))),
        semConta ? h('div', null, h('dt', null, 'Agendaram'), valor(inteiro(c.agendaram))) : null,
        semConta ? h('div', null, h('dt', null, 'Vieram'), valor(inteiro(c.vieram))) : null,
        h('div', null, h('dt', null, 'Clientes'), valor(inteiro(c.fecharam))),
        semConta || (daPlataforma && c.fecharam === 0) ? null : h('div', { class: daPlataforma ? null : 'camp-forte' }, h('dt', null, 'Custo por cliente'), c.fecharam === 0 ? h('dd', { class: 'sem' }, 'nenhum cliente ainda') : valor(r0(c.custo_por_servico)))),
      c.problema ? h('p', { class: 'camp-problema' }, icone('alerta', 'icone-p'), c.problema.texto) : null,
      gastos.some(ehNumero) ? faisca(gastos, { classe: 'camp-faisca' }) : null,
      (semConta ? semPedidoDeConta(c.leitura && c.leitura.texto) : c.leitura && c.leitura.texto) ? h('p', { class: 'camp-leitura' }, semConta ? semPedidoDeConta(c.leitura.texto) : c.leitura.texto) : null,
      h('span', { class: 'camp-abrir' }, 'Ver detalhes', icone('seta', 'icone-p'))));
}

function pintar(ctx, d) {
  const estado = d.estado || {};
  ctx.demo(Boolean(estado.demo));
  const semConta = semContaDe(estado);
  const ordem = ORDENS.some((o) => o.id === ctx.rota.params.ordem) ? ctx.rota.params.ordem : 'gasto';
  const lista = ordenarCampanhas(d.campanhas, semConta ? 'clientes' : ordem);   // sem conta não há gasto nem custo para ordenar
  const t = d.totais || {};
  const coleta = estado.coleta || null;
  const daPlataforma = !semConta && ehNumero(t.contatos_plataforma) && ehNumero(t.gasto);
  const ordens = h('div', { class: 'seg seg-p', role: 'group', 'aria-label': 'Ordem' },
    ORDENS.map((o) => h('a', { class: 'seg-op', href: ctx.hrefDaTela('campanhas', { ...ctx.rota.params, abrir: null, ordem: o.id === 'gasto' ? null : o.id }), 'aria-current': o.id === ordem ? 'true' : null }, o.rotulo)));
  const ativas = lista.filter((c) => c.situacao !== 'pausada').length;
  trocar(ctx.miolo,
    cabeca(ctx, { linha: semConta ? 'Quais anúncios trouxeram conversa e cliente' : 'Onde o dinheiro dos anúncios está indo', titulo: 'Campanhas' }),
    semConta ? ligarConta(ctx, { compacto: true }) : avisoColeta(ctx, coleta, d.periodo),
    h('section', { class: 'cartao faixa-tot', 'aria-label': 'Total das campanhas' }, h('dl', { class: 'tot' },
      h('div', null, h('dt', null, 'Campanhas'), h('dd', null, inteiro(lista.length), h('small', null, ativas === lista.length ? ' ativas' : ' · ' + inteiro(ativas) + ' ativas'))),
      semConta ? null : h('div', null, h('dt', null, 'Investido'), valor(r0(t.gasto))),
      daPlataforma ? h('div', null, h('dt', null, 'Contatos pela plataforma'), valor(inteiro(t.contatos_plataforma))) : null,
      daPlataforma ? h('div', null, h('dt', null, 'Custo por contato'), valor(ehNumero(t.custo_por_contato_plataforma) ? r2(t.custo_por_contato_plataforma) : null)) : null,
      h('div', null, h('dt', null, daPlataforma ? 'Marcados na oficina' : 'Conversas'), valor(inteiro(t.contatos))),
      semConta ? h('div', null, h('dt', null, 'Agendaram'), valor(inteiro(t.agendaram))) : null,
      h('div', null, h('dt', null, 'Clientes'), valor(inteiro(t.fecharam))),
      semConta ? h('div', null, h('dt', null, 'Em serviços'), valor(ehNumero(t.faturado) && t.faturado > 0 ? r0(t.faturado) : null)) : null,
      semConta ? null : h('div', null, h('dt', null, 'Custo por cliente'), valor(r0(t.custo_por_servico))),
      semConta ? null : h('div', null, h('dt', null, 'Cada R$ 1 virou'), valor(ehNumero(t.retorno) && !(daPlataforma && !(t.contatos > 0)) ? dinheiro(t.retorno, { centavos: true }) : null)))),
    lista.length ? h('div', { class: 'barra-lista' }, h('p', { class: 'mini' }, inteiro(lista.length) + (lista.length === 1 ? ' campanha' : ' campanhas')), semConta ? null : ordens) : null,
    lista.length
      ? h('ul', { class: 'camps' }, lista.map((c) => cartaoDaCampanha(ctx, c, semConta, coleta)))
      : vazio({ titulo: 'Nenhuma campanha neste período', texto: semConta ? 'Quando chegar a primeira conversa de anúncio, a campanha dela aparece aqui.' : 'Troque o período ou a fonte para ver outras campanhas.' }),
    d.sem_campanha && d.sem_campanha.contatos ? h('p', { class: 'aviso-linha' }, icone('info', 'icone-p'), inteiro(d.sem_campanha.contatos) + ' conversas de anúncio não disseram de qual campanha vieram.') : null);

  const abrir = ctx.rota.params.abrir;
  if (!abrir) return null;
  const corte = abrir.indexOf(':');
  const alvo = corte > 0 ? lista.find((c) => c.plataforma === abrir.slice(0, corte) && String(c.chave) === abrir.slice(corte + 1)) : null;
  if (!alvo) return null;
  return abrirDetalhe(ctx, alvo, semConta);
}

/* ------------------------------ detalhe ------------------------------ */

function abrirDetalhe(ctx, resumo, semConta) {
  const aberto = document.querySelector('dialog.dlg[open]');
  if (aberto) return aberto;   // a lista pintou de novo (memória e depois o dado novo): a janela já está aberta
  const corpo = h('div', { class: 'dlg-corpo' });
  const fechar = () => { if (dlg.open) dlg.close(); };
  const dlg = h('dialog', { class: 'dlg', 'aria-labelledby': 'tDlg', on: {
    close: () => { dlg.remove(); if (ctx.vivo() && ctx.rota.params.abrir) location.hash = ctx.hrefDaTela('campanhas', { ...ctx.rota.params, abrir: null }); },
    click: (e) => { if (e.target === dlg) fechar(); },
  } },
  h('div', { class: 'dlg-cab' },
    h('div', null,
      h('p', { class: 'mini' }, (PLATAFORMA[resumo.plataforma] || 'Anúncio') + (resumo.objetivo ? ' · ' + resumo.objetivo : '')),
      h('h2', { id: 'tDlg' }, resumo.nome || 'Campanha sem nome')),
    h('button', { class: 'botao-topo', type: 'button', 'aria-label': 'Fechar', on: { click: fechar } }, icone('fechar'))),
  corpo);
  document.body.appendChild(dlg);
  dlg.showModal();
  pintarDetalhe(ctx, corpo, resumo, null, semConta);
  const caminho = 'api/campanhas/' + encodeURIComponent(resumo.plataforma) + '/' + encodeURIComponent(resumo.chave) + '?periodo=' + ctx.periodo;
  ctx.leitor.ler(caminho).then((r) => { if (dlg.isConnected) pintarDetalhe(ctx, corpo, (r.dados && r.dados.campanha) || resumo, r.dados, semConta); },
    () => { /* sem o detalhe: o resumo da lista continua na janela */ });
  return dlg;
}

function pintarDetalhe(ctx, alvo, c, dados, semConta) {
  const s = seloDaCampanha(c);
  const dias = somarDias([c]);
  const anuncios = dados && Array.isArray(dados.conjuntos) ? dados.conjuntos.flatMap((cj) => (cj.anuncios || []).map((a) => ({ ...a, conjunto: cj.nome }))) : [];
  const contatos = dados && Array.isArray(dados.contatos) ? dados.contatos.slice(0, 6) : [];
  const passo = (rotulo, n, de) => h('li', null, h('b', null, ehNumero(n) ? inteiro(n) : 'sem dado'), h('span', null, rotulo), ehNumero(fracao(n, de)) ? h('small', null, porcento(fracao(n, de))) : null);
  const daPlataforma = !semConta && temPlataforma(c);
  // rodada 21: palavras-chave e buscas do Google com o que gastaram e o que o Google contou
  const palavras = dados && Array.isArray(dados.palavras) ? dados.palavras.filter((p) => p && p.palavra).slice(0, 8) : [];
  const buscas = dados && Array.isArray(dados.termos) ? dados.termos.filter((b) => b && b.termo && b.gasto > 0).slice().sort((a, b) => b.gasto - a.gasto).slice(0, 10) : [];
  const contou = (n) => (ehNumero(n) && n > 0 ? inteiro(n) + (Math.round(n) === 1 ? ' contato' : ' contatos') : 'nenhum contato');
  trocar(alvo,
    h('div', { class: 'dlg-topo' }, s ? selo(s[0], s[1]) : null, (semConta ? semPedidoDeConta(c.leitura && c.leitura.texto) : c.leitura && c.leitura.texto) ? h('p', null, semConta ? semPedidoDeConta(c.leitura.texto) : c.leitura.texto) : null),
    c.problema ? h('p', { class: 'camp-problema' }, icone('alerta', 'icone-p'), c.problema.texto) : null,
    h('ol', { class: 'mini-funil' },
      daPlataforma ? passo(c.plataforma === 'meta' ? 'pela Meta' : 'pelo Google', c.contatos_plataforma) : null,
      passo(daPlataforma ? 'marcados na oficina' : 'conversas', c.contatos), passo('agendaram', c.agendaram, c.contatos), passo('vieram', c.vieram, c.agendaram), passo('clientes', c.fecharam, c.vieram)),
    h('dl', { class: 'tot tot-dlg' },
      semConta ? null : h('div', null, h('dt', null, 'Gasto'), valor(r0(c.gasto))),
      daPlataforma ? h('div', null, h('dt', null, 'Custo por contato'), valor(ehNumero(c.custo_por_contato_plataforma) ? r2(c.custo_por_contato_plataforma) : null)) : null,
      semConta || (daPlataforma && !(c.contatos > 0)) ? null : h('div', null, h('dt', null, 'Custo por conversa'), valor(dinheiro(c.custo_por_contato))),
      semConta ? null : h('div', null, h('dt', null, 'Custo por cliente'), valor(r0(c.custo_por_servico))),
      h('div', null, h('dt', null, 'Em serviços'), valor(daPlataforma && !(c.contatos > 0) ? null : r0(c.faturado)))),
    dias.length > 1 ? graficoDiario(dias, daPlataforma && !(c.contatos > 0) ? { campo: 'contatos_plataforma', palavra: ['contato pela plataforma', 'contatos pela plataforma'], janela: dias.length <= 14 ? 1 : 7 } : {}) : null,
    palavras.length ? h('section', { class: 'dlg-parte' }, h('h3', null, 'Palavras-chave'),
      h('ul', { class: 'anuncios' }, palavras.map((p) => h('li', null,
        h('div', null, h('b', null, p.palavra)),
        h('p', null, [r2(p.gasto), inteiro(p.cliques) + (p.cliques === 1 ? ' toque' : ' toques'), contou(p.contatos_plataforma) + ' pelo Google'].join(' · ')))))) : null,
    buscas.length ? h('section', { class: 'dlg-parte' }, h('h3', null, 'O que as pessoas buscaram'),
      h('ul', { class: 'anuncios' }, buscas.map((b) => h('li', { class: b.contatos_plataforma > 0 ? null : 'busca-seca' },
        h('div', null, h('b', null, b.termo)),
        h('p', null, [r2(b.gasto), inteiro(b.cliques) + (b.cliques === 1 ? ' toque' : ' toques'), contou(b.contatos_plataforma)].join(' · ')))))) : null,
    anuncios.length ? h('section', { class: 'dlg-parte' }, h('h3', null, 'Anúncios'),
      h('ul', { class: 'anuncios' }, anuncios.map((a) => h('li', null,
        h('div', null, h('b', null, a.nome || 'Anúncio'), a.conjunto ? h('span', null, a.conjunto) : null),
        h('p', null, [r0(a.gasto), ehNumero(a.contatos_plataforma) ? inteiro(a.contatos_plataforma) + (c.plataforma === 'meta' ? ' conversas pela Meta' : ' contatos pelo Google') : null, inteiro(a.contatos) != null ? inteiro(a.contatos) + (ehNumero(a.contatos_plataforma) ? ' marcados na oficina' : ' conversas') : null, inteiro(a.fecharam) != null ? inteiro(a.fecharam) + ' clientes' : null, ehNumero(a.custo_por_servico) ? r0(a.custo_por_servico) + ' por cliente' : null].filter(Boolean).join(' · ')))))) : null,
    contatos.length ? h('section', { class: 'dlg-parte' }, h('h3', null, 'Quem chegou por esta campanha'),
      h('ul', { class: 'quem' }, contatos.map((p) => h('li', null,
        h('b', null, p.nome || 'Contato'), h('span', null, [p.carro, p.servico].filter(Boolean).join(' · ')),
        h('span', { class: 'quem-passos', 'aria-label': jornadaDoCliente(p).filter((x) => x.feito).map((x) => x.rotulo).join(', ') },
          jornadaDoCliente(p).map((x) => h('i', { class: x.feito ? 'feito' : '' })))))),
      h('a', { class: 'ligacao', href: ctx.hrefDaTela('clientes', { campanha: c.ext || null }) }, 'Ver todos em Clientes')) : null);
}
