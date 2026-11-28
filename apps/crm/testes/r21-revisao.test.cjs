/* Rodada 21 (28/11/2026): revisão independente do app unificado "CRM e Atendimento".
   · o que a tela precisa ter para as provas de navegador (testes/r21-navegador.mjs) passarem: Esc de dentro da
     conversa, "voltar" do celular, clique na notificação, molduras sem empilhar histórico, Desfazer com 44 px
   · permissões por papel NO SERVIDOR para mudar a etapa pela conversa (a mesma rota do arrastar do funil):
     admin, gestor, atendente (o dele e o do colega), só-CRM, só-Atendimento, recepção, desativado e sem login */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { subirServidor, PESSOAS, U } = require('./servidor-falso.cjs');

const pub = (f) => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');
const TELA = pub('r20.js');

test('R21: Esc com o foco dentro da conversa — a moldura pede e o app fecha o painel (só o painel pede)', () => {
  const i = TELA.indexOf("case 'indycar:atd-fechar':");
  assert.ok(i > 0, 'o app ouve o pedido da moldura');
  assert.match(TELA.slice(i, i + 160), /if \(de === 'painel'\) fecharPainel\(\);/);
});

test('R21: clique na notificação de mensagem nova traz a aba Conversas (só a moldura das Conversas pede)', () => {
  const i = TELA.indexOf("case 'indycar:atd-mostrar':");
  assert.ok(i > 0);
  const trecho = TELA.slice(i, i + 320);
  assert.match(trecho, /if \(de !== 'conversas' \|\| !modo\(\)\.conversas\) break;/);
  assert.match(trecho, /irPara\('conversas'\)/);
});

test('R21: "voltar" fecha o painel — abrir marca o histórico, fechar pelo botão desfaz, e nada apaga a marca', () => {
  assert.match(TELA, /history\.pushState\(\{ r20painel: true \}, ''\)/);
  assert.match(TELA, /window\.addEventListener\('popstate', \(\) => \{\s*if \(!el\('r20Painel'\)\.hidden && !marcaDoPainel\(\)\) fecharPainel\(\{ historico: false \}\);/);
  assert.match(TELA, /if \(historico && marcaDoPainel\(\)\) \{ try \{ history\.back\(\); \}/);
  assert.ok(!/history\.replaceState\(null, '', location\.pathname \+ location\.search \+/.test(TELA), 'trocar de aba não apaga a marca do painel (replaceState guarda o estado)');
  assert.match(TELA, /if \(marcaDoPainel\(\)\) \{ try \{ history\.replaceState\(null, '', location\.href\); \}/, 'recarregou com o painel aberto: a marca velha sai');
});

test('R21: as molduras trocam de endereço sem empilhar histórico (location.replace); src só na primeira carga', () => {
  assert.match(TELA, /function navegar\(moldura, endereco\) \{[\s\S]{0,260}w\.location\.replace\(endereco\); return;[\s\S]{0,120}moldura\.src = endereco;/);
  const semNavegar = TELA.replace(/function navegar\(moldura, endereco\) \{[\s\S]*?\n  \}/, '');
  assert.ok(!/\b(fConv|fOrc|fPainel)\.src = /.test(semNavegar), 'nenhuma moldura recebe src direto fora do navegar()');
});

test('R21: "Desfazer" do aviso com 44 px no celular; service worker com versão nova', () => {
  const css = pub('r20.css');
  const cel = css.slice(css.indexOf('@media (max-width:760px)'));
  assert.match(cel, /#toastAcao\{min-height:44px;min-width:44px/);
  assert.ok(Number(/indycar-crm-v(\d+)/.exec(pub('sw.js'))[1]) >= 24);
});

test('R21: o painel não mostra o nome de um cliente com a conversa de outro, e fecha quando a conversa fecha lá dentro', () => {
  const R = require('../public/r20-regras.js');
  assert.equal(R.mesmoTelefone('12996830111', '5512996830111'), true);
  assert.equal(R.mesmoTelefone('1296830111', '12996830111'), true, 'com e sem o 9 é o mesmo cliente');
  assert.equal(R.mesmoTelefone('12996830111', '11996830111'), false, 'DDD diferente é outro telefone');
  assert.equal(R.mesmoTelefone('12996830111', '12996830112'), false);
  assert.equal(R.mesmoTelefone('', '12996830111'), false);
  const i = TELA.indexOf("} else if (de === 'painel' && st.painel) {");
  const trecho = TELA.slice(i, i + 1700);
  assert.ok(trecho.includes('if (!d.conversa && !d.semConversa) { if (st.painelViu) fecharPainel(); break; }'), 'conversa fechada lá dentro fecha o painel (só depois de ter aberto)');
  const troca = trecho.indexOf('if (d.conversa && t && !mesmo) {');
  assert.ok(troca > 0 && trecho.indexOf('R.cartaoDoTelefone(TODOS, t)', troca) > troca && trecho.indexOf('pintarEtapaDoPainel();', troca) > troca, 'outro cliente na moldura: o topo e a etapa passam a ser os dele');
});

/* ---------------- servidor: quem pode mudar a etapa pela conversa ---------------- */
const L = (n) => `55555555-5555-4555-8555-${String(n).padStart(12, '0')}`;
const SO_CRM = { id: U(950), nome: 'Só CRM', email: 'socrm@teste.invalid', papel: 'atendente', ativo: true, apps: ['crm'], recebe_leads: true };
const lead = (n, responsavel_id) => ({ id: L(n), nome: `Contato Fictício ${n}`, telefone: `1299111000${n}`, status: 'contato', origem: 'whatsapp', valor_orcado: 0, valor_pago: 0, observacoes: '',
  created_at: '2026-11-20T12:00:00Z', updated_at: '2026-11-20T12:00:00Z', responsavel_id, cliente_id: null });

test('R21 servidor: mudar a etapa (PATCH /api/leads/:id) por papel', async () => {
  const s = await subirServidor({ tabelas: {
    perfis: [...Object.values(PESSOAS).map((p) => ({ ...p })), { ...SO_CRM }],
    leads: [lead(1, PESSOAS.atendente.id), lead(2, PESSOAS.atendente2.id), lead(3, null), lead(4, SO_CRM.id)],
  } });
  const mover = (quem, n, status = 'orcamento') => s.req(quem, `/api/leads/${L(n)}`, { method: 'PATCH', body: { status } });
  const etapa = (n) => s.db.leads.find((l) => l.id === L(n)).status;
  try {
    /* quem pode */
    assert.equal((await mover('admin', 2, 'orcamento')).status, 200, 'admin mexe em qualquer cartão');
    assert.equal((await mover('gestor', 2, 'agendado')).status, 200, 'gestor mexe em qualquer cartão');
    assert.equal(etapa(2), 'agendado');
    assert.equal((await mover('atendente', 1)).status, 200, 'atendente: o cartão dele');
    assert.equal((await mover('atendente', 3)).status, 200, 'atendente: cartão sem responsável');
    assert.equal((await mover(SO_CRM.id, 4)).status, 200, 'só-CRM (sem o Atendimento) continua mexendo no funil');
    /* quem não pode */
    const colega = await mover('atendente', 2, 'perdido');
    assert.equal(colega.status, 403, 'atendente não mexe no cartão do colega (a tela trava os botões; o servidor confere de novo)');
    assert.equal(etapa(2), 'agendado', 'o cartão do colega ficou como estava');
    for (const quem of ['semApp', 'agenda']) {
      const r = await mover(quem, 3, 'perdido');
      assert.equal(r.status, 403, `${quem} (sem o CRM) não muda etapa`);
      assert.equal(r.corpo.codigo, 'sem_acesso_app');
    }
    assert.equal((await mover('desativado', 3, 'perdido')).status, 401, 'desativado');
    assert.equal((await mover(null, 3, 'perdido')).status, 401, 'sem login');
    assert.equal(etapa(3), 'orcamento', 'ninguém de fora mexeu');
    /* etapa que não existe não entra */
    assert.equal((await mover('gestor', 1, 'inventada')).status, 400);
    /* e a leitura do funil: só-Atendimento e recepção não leem os cartões */
    for (const quem of ['semApp', 'agenda']) assert.equal((await s.req(quem, '/api/leads')).status, 403, quem);
    assert.equal((await s.req(SO_CRM.id, '/api/leads')).status, 200);
  } finally { await s.fechar(); }
});
