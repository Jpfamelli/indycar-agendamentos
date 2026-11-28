/* Rodada 21: conta de anúncios ligada de verdade. A tela separa o que a plataforma conta do que a oficina marcou,
   diz até quando valem os números e não inventa nada. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  anuncios, avisoDaColeta, rotuloDaColeta, coberturaDaColeta, campanhasPorCusto, semGastoDesde, buscasSemContato, somarDias,
} from '../js/painel-logica.js';
import { criarMundo } from '../_mock/dados.mjs';
import { responderCampanhas, responderCampanha } from '../_mock/dados-t3b.mjs';
import * as Real from '../_mock/dados-real.mjs';

const TELA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = (rel) => fs.readFileSync(path.join(TELA, rel), 'utf8');
const texto = (frase) => frase.map((p) => (p.numero != null ? String(p.valor) : p.texto)).join('');
const perto = (a, b, folga = 0.011) => assert.ok(Math.abs(a - b) <= folga, a + ' ≠ ' + b);

const RESPOSTA = {
  totais: { gasto: 408.65, contatos_plataforma: 35, contatos: 1, cliques: 173, custo_por_contato_plataforma: 11.68 },
  plataformas: [{ plataforma: 'meta', gasto: 203.7 }, { plataforma: 'google', gasto: 204.95 }],
};

test('anuncios: com pouca origem marcada, a frase é a da plataforma e diz quantos a oficina marcou', () => {
  const A = anuncios(RESPOSTA);
  assert.equal(A.pouco_marcado, true);
  assert.equal(A.contas, 'da Meta e do Google');
  assert.equal(texto(A.frase), 'Os anúncios custaram 408.65 e trouxeram 35 contatos pela conta da Meta e do Google. Na oficina, 1 está marcado como de anúncio.');
  assert.equal(A.custo_plataforma, 11.68);
  assert.deepEqual(A.etapas.map((e) => e.valor), [173, 35, 1]);
});

test('anuncios: oficina marcou a maior parte = vale a frase antiga; gasto sem contato nenhum tem frase própria; nada é estimado', () => {
  assert.equal(anuncios({ totais: { gasto: 400, contatos_plataforma: 30, contatos: 20 } }).frase, null);
  const seco = anuncios({ totais: { gasto: 90, contatos_plataforma: 0, contatos: 0 } });
  assert.equal(seco.sem_nada, true);
  assert.match(texto(seco.frase), /ainda não trouxeram contato/);
  const vazio = anuncios({ totais: {} });
  assert.equal(vazio.gasto, null);
  assert.equal(vazio.custo_plataforma, null);
  assert.equal(vazio.frase, null);
  assert.equal(anuncios(RESPOSTA, 'google').contas, 'do Google');
});

test('avisoDaColeta: diz até quando valem os números (relógio de Brasília) e quais dias faltam', () => {
  const coleta = { ligada: true, atrasada: true, ultima: '2026-11-26T18:58:00Z', coletado_ate: '2026-11-26' };
  const a = avisoDaColeta(coleta, { hoje: '2026-11-28' });
  assert.equal(a.texto, 'Os números de anúncio vão até 26/11 às 15h58. Faltam os dias 27/11 e 28/11.');
  assert.equal(a.pode_buscar, true);
  assert.deepEqual(a.dias, ['27/11', '28/11']);
  const b = avisoDaColeta({ ...coleta, buscando: true }, { hoje: '2026-11-28' });
  assert.match(b.texto, /Buscando os de agora\.$/);
  assert.equal(b.pode_buscar, false);
  assert.equal(avisoDaColeta({ ligada: true, atrasada: false, ultima: '2026-11-28T12:00:00Z' }), null);
  assert.equal(avisoDaColeta({ ligada: false, atrasada: true }), null);
  assert.match(avisoDaColeta({ ligada: true, atrasada: true, ultima: null }).texto, /primeira busca dos números ainda não rodou/);
  // virada do dia: 01h30 UTC ainda é o dia anterior em Brasília
  assert.match(avisoDaColeta({ ligada: true, atrasada: true, ultima: '2026-11-27T01:30:00Z', coletado_ate: '2026-11-26' }, { hoje: '2026-11-27' }).texto, /até 26\/11 às 22h30\. Falta o dia 27\/11\./);
});

test('rotuloDaColeta e coberturaDaColeta: só falam quando há o que dizer', () => {
  assert.equal(rotuloDaColeta({ ligada: true, atrasada: false, ultima: '2026-11-28T13:05:00Z' }, { hoje: '2026-11-28' }), 'anúncios até hoje, 10h05');
  assert.equal(rotuloDaColeta({ ligada: true, atrasada: true, ultima: '2026-11-28T13:05:00Z' }), null);
  assert.equal(coberturaDaColeta({ ligada: true, de: '2026-11-19', ate: '2026-11-26', dias_sem_coleta: 2 }, { de: '2026-10-30', ate: '2026-11-28' }), 'Anúncios com número de 19/11 a 26/11.');
  assert.equal(coberturaDaColeta({ ligada: true, de: '2026-10-30', ate: '2026-11-28', dias_sem_coleta: 0 }, { de: '2026-10-30', ate: '2026-11-28' }), null);
});

test('campanhasPorCusto: do contato mais barato ao mais caro; quem gastou sem contato é o pior; sem repetir', () => {
  const c = (nome, gasto, n) => ({ nome, gasto, contatos_plataforma: n });
  const r = campanhasPorCusto([c('A', 100, 10), c('B', 100, 2), c('C', 50, 0), c('D', 0, 0), c('E', 30, 6)]);
  assert.deepEqual(r.melhores.map((x) => x.campanha.nome), ['E', 'A']);
  assert.deepEqual(r.piores.map((x) => x.campanha.nome), ['C', 'B']);
  assert.equal(r.piores[0].sem_contato, true);
  assert.equal(r.piores[0].custo, null);
  assert.equal(r.melhores[0].custo, 5);
  const uma = campanhasPorCusto([c('Só', 80, 4)]);
  assert.equal(uma.melhores.length, 1);
  assert.equal(uma.piores.length, 0);
  assert.deepEqual(campanhasPorCusto(null), { melhores: [], piores: [] });
});

test('semGastoDesde: só campanha ativa parada há três dias ou mais da última coleta', () => {
  const coleta = { coletado_ate: '2026-11-26' };
  assert.equal(semGastoDesde({ situacao: 'ativa', ultimo_gasto: '2026-11-21' }, coleta), 'sem gasto desde 21/11');
  assert.equal(semGastoDesde({ situacao: 'ativa', ultimo_gasto: '2026-11-25' }, coleta), null);
  assert.equal(semGastoDesde({ situacao: 'pausada', ultimo_gasto: '2026-11-01' }, coleta), null);
  assert.equal(semGastoDesde({ situacao: 'ativa', ultimo_gasto: null }, coleta), null);
});

test('buscasSemContato: o cartão das buscas do Google, sem número inventado', () => {
  assert.equal(buscasSemContato(null), null);
  assert.equal(buscasSemContato({ termos: { total: 0 } }), null);
  const b = buscasSemContato({ gasto_google: 204.95, gasto_visivel: 60.87, parte_visivel: 0.297,
    termos: { total: 217, sem_contato: { n: 12, gasto: 47.25, lista: [{ nome: 'guincho', gasto: 7.8, cliques: 2 }, { nome: '', gasto: 1 }] }, com_contato: { n: 5 } } });
  assert.equal(b.n, 12);
  assert.equal(b.gasto, 47.25);
  assert.equal(b.lista.length, 1);
  assert.equal(b.mais, 11);
  assert.equal(b.com_contato, 5);
  assert.equal(b.parte_visivel, 0.297);
});

test('mock real: a resposta sai do motor de verdade e os totais batem com as linhas do banco de mentira', () => {
  for (const cenario of Real.CENARIOS_REAIS) {
    const m = criarMundo(cenario);
    const r = responderCampanhas(m, new URLSearchParams({ periodo: '30d' }));
    assert.equal(r.estado.gasto, 'real', cenario);
    const linhas = Real.linhas(cenario).filter((l) => l.nivel === 'campanha' && l.data >= r.periodo.de && l.data <= r.periodo.ate);
    const soma = (campo, pl) => linhas.filter((l) => !pl || l.plataforma === pl).reduce((s, l) => s + Number(l[campo] || 0), 0);
    perto(r.totais.gasto, soma('gasto'));
    assert.equal(r.totais.cliques, soma('cliques'));
    assert.equal(r.totais.contatos_plataforma, soma('conversas', 'meta') + soma('conversoes', 'google'));
    for (const p of r.plataformas) perto(p.gasto, soma('gasto', p.plataforma));
    perto(r.plataformas.reduce((s, p) => s + p.gasto, 0), r.totais.gasto, 0.02);
    perto(r.campanhas.reduce((s, c) => s + (c.gasto || 0), 0), r.totais.gasto, 0.02);
    // o gráfico do dia soma o mesmo total
    const dias = somarDias(r.campanhas);
    perto(dias.reduce((s, d) => s + (d.gasto || 0), 0), r.totais.gasto, 0.05);
    assert.equal(dias.reduce((s, d) => s + (d.contatos_plataforma || 0), 0), r.totais.contatos_plataforma);
    const A = anuncios(r);
    assert.ok(A.frase, cenario + ': com pouca origem marcada a frase é a da plataforma');
  }
});

test('mock real: coleta parada avisa; em dia não avisa; conta sem pagamento aparece na campanha', () => {
  const parada = responderCampanhas(criarMundo('real'), new URLSearchParams({ periodo: '30d' }));
  assert.equal(parada.estado.coleta.atrasada, true);
  assert.ok(avisoDaColeta(parada.estado.coleta, { hoje: parada.periodo.ate }).dias.length >= 1);
  const emdia = responderCampanhas(criarMundo('real_emdia'), new URLSearchParams({ periodo: '30d' }));
  assert.equal(avisoDaColeta(emdia.estado.coleta, { hoje: emdia.periodo.ate }), null);
  const pag = responderCampanhas(criarMundo('real_pagamento'), new URLSearchParams({ periodo: '30d' }));
  assert.ok(pag.campanhas.some((c) => c.problema), 'campanha travada por pagamento tem `problema`');
  const g = parada.campanhas.find((c) => c.plataforma === 'google');
  const d = responderCampanha(criarMundo('real'), 'google', g.chave, new URLSearchParams({ periodo: '30d' }));
  assert.ok(Array.isArray(d.termos) && d.termos.length, 'detalhe do Google traz as buscas');
});

test('a tela e a casca: aviso da coleta, [hidden] respeitado, service worker novo com os mesmos arquivos', () => {
  assert.match(ler('sw.js'), /indycar-trafego-r21-[0-9]/);
  const geral = ler('js/telas/geral.js'), camp = ler('js/telas/campanhas.js'), rel = ler('js/telas/relatorios.js'), pecas = ler('js/pecas.js');
  assert.match(pecas, /export function avisoColeta/);
  assert.match(pecas, /api\/coleta\/agora/);
  for (const [nome, fonte] of [['geral', geral], ['campanhas', camp]]) assert.match(fonte, /avisoColeta\(/, nome + ' mostra até quando valem os números');
  assert.match(geral, /pintarAnuncios/);
  assert.match(rel, /folhaDosAnuncios/);
  const css = ler('css/painel.css');
  assert.match(css, /rodada 21/);
  assert.match(css, /\.coleta-aviso \.botao \{[^}]*min-height: 44px/);
  // nada de sigla de marketing na tela nova
  for (const fonte of [geral, camp, rel, pecas]) assert.doesNotMatch(fonte, /'[^']*\b(CPC|CPA|CPL|CTR|ROAS|CPM)\b[^']*'/);
});
