'use strict';
/* Rodada 21: permissões por papel NO SERVIDOR nas rotas do Atendimento que o app unificado "CRM e Atendimento" usa
   de fora da moldura (a faixa "WhatsApp parado" do topo e "Ver conversa" pelo telefone). A regra de quem entra é a de
   verdade (lib/acesso.js); só o banco e o Auth são de mentira. Esconder o botão na tela não basta: quem não pode usar
   o Atendimento tem de ser barrado aqui, mesmo chamando a rota à mão. */
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { criarAcesso } = require('../lib/acesso.js');
const { criarRotasR18 } = require('../lib/rotas-r18.js');
const { criarRotasIA } = require('../lib/rotas-ia.js');
const { criarZap } = require('../lib/zap-estado.js');
const { criarSbFalso } = require('./apoio/sb-falso.js');

const U = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const TODOS = ['atendimento', 'crm', 'agenda', 'comunicar', 'orcador', 'ads'];
const PESSOAS = {
  admin: { id: U(1), papel: 'admin', ativo: true, apps: ['agenda'] },                    // admin entra em tudo, qualquer que seja a lista
  gestor: { id: U(2), papel: 'gestor', ativo: true, apps: TODOS },
  atendente: { id: U(3), papel: 'atendente', ativo: true, apps: TODOS },
  soAtendimento: { id: U(4), papel: 'atendente', ativo: true, apps: ['atendimento'] },
  soCrm: { id: U(5), papel: 'atendente', ativo: true, apps: ['crm'] },
  gestorSoCrm: { id: U(6), papel: 'gestor', ativo: true, apps: ['crm', 'agenda'] },
  recepcao: { id: U(7), papel: 'agenda', ativo: true, apps: ['agenda'] },
  recepcaoComLista: { id: U(8), papel: 'agenda', ativo: true, apps: TODOS },             // papel "agenda" com a lista cheia continua de fora
  desativado: { id: U(9), papel: 'atendente', ativo: false, apps: TODOS },
};
const ENTRA = ['admin', 'gestor', 'atendente', 'soAtendimento'];
const FORA = ['soCrm', 'gestorSoCrm', 'recepcao', 'recepcaoComLista', 'desativado'];

async function subir() {
  const sb = criarSbFalso({
    perfis: Object.entries(PESSOAS).map(([nome, p]) => ({ ...p, nome, email: `${nome}@teste.invalid` })),
    whatsapp_mensagens: [{ id: 'm1', direcao: 'entrada', created_at: new Date().toISOString() }],
    conversas: [{ id: U(100), nome: 'Cliente Fictício', telefone: '12988887777', telefone_e164: '12988887777', cliente_id: null, ultima_mensagem_em: new Date().toISOString(), tipo: 'cliente' }],
  });
  const acesso = criarAcesso({ getSb: () => sb, log: () => {}, buscarUsuario: async (token) => {
    const p = PESSOAS[String(token).replace(/^tok-/, '')];
    return p ? { ok: true, usuario: { id: p.id, email: 'x@teste.invalid', factors: [] } } : { ok: false };
  } });
  const usuarioLogado = async (req) => { const r = await acesso.autenticar(req); return r.ok && !r.usuario.mfaPendente ? r.usuario : null; };
  const readBody = (req) => new Promise((ok) => { let b = ''; req.on('data', (c) => { b += c; }); req.on('end', () => { try { ok(JSON.parse(b || '{}')); } catch { ok({}); } }); });
  const r18 = criarRotasR18({ getSb: () => sb, usuarioLogado, dentroDoLimite: () => true, readBody, zap: criarZap({}), sincronia: { estado: () => ({ recusas: 0 }) }, lerSaude: async () => ({ problema: null }), auditar: async () => ({ ok: true }), log: () => {} });
  const ia = criarRotasIA({ getSb: () => sb, usuarioLogado, dentroDoLimite: () => true, readBody, copiloto: {}, resumoDoDia: async () => ({ ok: false }), contexto: {}, auditar: async () => ({ ok: true }) });
  const srv = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    try { if (await r18(req, res, u.pathname, u.searchParams)) return; if (await ia(req, res, u.pathname, u.searchParams)) return; } catch (e) { res.writeHead(500); return res.end(String(e && e.message)); }
    res.writeHead(404); res.end('{}');
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const pedir = async (quem, caminho, { metodo = 'GET', corpo } = {}) => {
    const r = await fetch(base + caminho, { method: metodo, headers: { 'Content-Type': 'application/json', ...(quem ? { Authorization: `Bearer tok-${quem}` } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined });
    let j = null; try { j = await r.json(); } catch { /* sem corpo */ }
    return { status: r.status, j };
  };
  return { pedir, fechar: () => new Promise((ok) => srv.close(ok)) };
}

test('faixa "WhatsApp parado" (GET /api/r18/zap): só quem usa o Atendimento lê; só-CRM, recepção e desativado ficam de fora', async () => {
  const s = await subir();
  try {
    for (const quem of ENTRA) { const r = await s.pedir(quem, '/api/r18/zap'); assert.equal(r.status, 200, quem); assert.equal(typeof r.j.parado, 'boolean', quem); }
    for (const quem of FORA) { const r = await s.pedir(quem, '/api/r18/zap'); assert.ok([401, 403].includes(r.status), `${quem}: ${r.status}`); assert.equal(r.j.parado, undefined, `${quem} não recebe a situação do WhatsApp`); }
    assert.equal((await s.pedir(null, '/api/r18/zap')).status, 401, 'sem login');
    assert.equal((await s.pedir('inexistente', '/api/r18/zap')).status, 401, 'token de ninguém');
  } finally { await s.fechar(); }
});

test('"Ver conversa" pelo telefone (GET /api/conversa-por-telefone): a mesma porta', async () => {
  const s = await subir();
  try {
    for (const quem of ENTRA) { const r = await s.pedir(quem, '/api/conversa-por-telefone?t=5512988887777'); assert.equal(r.status, 200, quem); assert.equal(r.j.conversaId, U(100), quem); }
    for (const quem of FORA) { const r = await s.pedir(quem, '/api/conversa-por-telefone?t=5512988887777'); assert.ok([401, 403].includes(r.status), `${quem}: ${r.status}`); assert.equal(r.j && r.j.conversaId, undefined, `${quem} não descobre se o cliente tem conversa`); }
    assert.equal((await s.pedir(null, '/api/conversa-por-telefone?t=12988887777')).status, 401);
  } finally { await s.fechar(); }
});

test('encerrar conversas paradas em lote (POST /api/r18/…) continua barrado para quem está de fora', async () => {
  const s = await subir();
  try {
    for (const quem of FORA) {
      for (const [metodo, caminho] of [['GET', '/api/r18/paradas'], ['POST', '/api/r18/paradas/encerrar'], ['POST', '/api/r18/paradas/desfazer']]) {
        const r = await s.pedir(quem, caminho, { metodo, corpo: metodo === 'POST' ? { dias: 30 } : undefined });
        assert.ok([401, 403].includes(r.status), `${quem} ${metodo} ${caminho}: ${r.status}`);
      }
    }
  } finally { await s.fechar(); }
});
