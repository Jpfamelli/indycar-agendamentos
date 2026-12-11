// Rodada 22 · disparo por arquivo: o leitor da lista (casos chatos de planilha), o texto com {nome},
// as rotas com permissão, a fila de sempre, o PARAR (cliente e não cliente), pausar/retomar e o freio.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { instalarBancoFalso } from './banco-falso.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const ler = (f) => fs.readFileSync(path.join(aqui, '..', f), 'utf8');
await import('../public/disparo-lista.js');   // o mesmo arquivo que a tela carrega (deixa globalThis.DisparoLista)
const L = globalThis.DisparoLista;
const NL = String.fromCharCode(10), CRLF = String.fromCharCode(13, 10), TAB = String.fromCharCode(9);
const linhas = (...l) => l.join(NL);
const so = (r) => r.contatos.map((c) => `${c.nome}|${c.telefone}`);

// ------------------------------------------------------------------ leitor da lista
test('lista: ponto e vírgula com cabeçalho, CRLF, linha vazia e nome em maiúsculas', () => {
  const r = L.lerContatos(['Nome;Telefone', 'MARIA APARECIDA DE SOUZA;(12) 99999-0001', '', 'joão lima;12 98888-0002', ''].join(CRLF));
  assert.equal(r.erro, null);
  assert.equal(r.cabecalho, true);
  assert.equal(r.separador, ';');
  assert.deepEqual(so(r), ['Maria Aparecida de Souza|12999990001', 'João Lima|12988880002']);
  assert.deepEqual(r.contatos.map((c) => c.linha), [2, 4]);
  assert.equal(r.linhas, 2);
});

test('lista: vírgula, sem cabeçalho e colunas em qualquer ordem (o telefone é achado pelo conteúdo)', () => {
  const r = L.lerContatos(linhas('12999990001,Maria Souza,maria@x.com', '12988880002,João Lima,joao@x.com'));
  assert.equal(r.cabecalho, false);
  assert.equal(r.separador, ',');
  assert.deepEqual(so(r), ['Maria Souza|12999990001', 'João Lima|12988880002']);
});

test('lista: cabeçalhos de planilha de verdade (WhatsApp, Celular, Número, Cliente, First Name) e coluna a mais ignorada', () => {
  assert.deepEqual(so(L.lerContatos(linhas('WhatsApp;Cliente;Cidade', '12999990001;Maria;Taubaté'))), ['Maria|12999990001']);
  assert.deepEqual(so(L.lerContatos(linhas('E-mail,Nome completo,Celular', 'a@b.c,Maria Souza,12999990001'))), ['Maria Souza|12999990001']);
  assert.deepEqual(so(L.lerContatos(linhas('Número de telefone;Nome', '12999990001;Maria'))), ['Maria|12999990001']);
  assert.deepEqual(so(L.lerContatos(linhas('First Name,Phone 1 - Value', 'Maria,+55 12 99999-0001'))), ['Maria|12999990001']);
  // dois telefones: vale o primeiro preenchido
  assert.deepEqual(so(L.lerContatos(linhas('Nome;Telefone;Celular', 'Maria;;12999990001', 'João;12988880002;12977770003'))), ['Maria|12999990001', 'João|12988880002']);
});

test('lista: aspas com o separador dentro, aspas dobradas e quebra de linha dentro da célula', () => {
  const r = L.lerContatos(linhas('nome;telefone', '"Silva; João";12999990001', '"Ana ""Aninha"" Dias";12988880002', `"Oficina${NL}do Zé";12977770003`, 'Bia;12966660004'));
  assert.deepEqual(so(r), ['João Silva|12999990001', 'Ana "Aninha" Dias|12988880002', 'Oficina do Zé|12977770003', 'Bia|12966660004']);
  assert.equal(r.contatos[3].linha, 6);   // a célula com quebra ocupa duas linhas do arquivo
  const virgula = L.lerContatos(linhas('nome,telefone', '"Souza, Maria",12999990001'));
  assert.deepEqual(so(virgula), ['Maria Souza|12999990001']);
  assert.equal(L.arrumarNome('SOUZA, MARIA APARECIDA'), 'Maria Aparecida Souza');
  assert.equal(L.arrumarNome('  12345 '), '');
  assert.equal(L.arrumarNome('Auto Peças Silva, Souza e Cia, Ltda'), 'Auto Peças Silva, Souza e Cia, Ltda');   // mais de uma vírgula: não é sobrenome na frente
});

test('lista: colada do Excel (tab) e uma coluna só com nome e número juntos', () => {
  assert.deepEqual(so(L.lerContatos(linhas(`nome${TAB}telefone`, `Maria Souza${TAB}12 99999-0001`))), ['Maria Souza|12999990001']);
  const r = L.lerContatos(linhas('Maria Souza 12 99999-0001', 'João: (12) 98888-0002', '12 97777-0003'));
  assert.deepEqual(so(r), ['Maria Souza|12999990001', 'João|12988880002', '|12977770003']);
  // colada misturada: uma linha com separador, outra sem, outra só com o número
  assert.deepEqual(so(L.lerContatos(linhas('Maria Souza; 12 99999-0001', 'João Lima 12 98888-0002', '12 97777-0003'))), ['Maria Souza|12999990001', 'João Lima|12988880002', '|12977770003']);
});

test('arquivo: UTF-8 com BOM, Windows-1252 (CSV do Excel) e UTF-16 dão o mesmo nome com acento', () => {
  const texto = linhas('Nome;Telefone', 'José da Conceição;12999990001');
  const utf8 = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(texto, 'utf8')]);
  const ansi = Buffer.from(texto, 'latin1');
  const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(texto, 'utf16le')]);
  for (const bytes of [utf8, ansi, utf16, Buffer.from(texto, 'utf8')]) {
    const r = L.lerContatos(L.decodificar(new Uint8Array(bytes)));
    assert.deepEqual(so(r), ['José da Conceição|12999990001']);
    assert.equal(r.cabecalho, true);
  }
});

test('telefone: +55, zero na frente, máscara e ".0" da planilha viram DDD + número; o resto diz por que não serve', () => {
  const ok = (bruto, esperado) => assert.equal(L.normalizarTelefone(bruto).nacional, esperado, bruto);
  ok('(12) 99999-0001', '12999990001');
  ok('+55 12 99999-0001', '12999990001');
  ok('5512999990001', '12999990001');
  ok('012 99999-0001', '12999990001');
  ok('12999990001.0', '12999990001');
  ok('12 3633-1234', '1236331234');          // fixo passa aqui; quem barra é o validarCelular do servidor
  ok(12999990001, '12999990001');
  const ruim = (bruto, re) => { const r = L.normalizarTelefone(bruto); assert.equal(r.nacional, ''); assert.match(r.motivo, re, bruto); };
  // sem DDD: assume o 12 da oficina e avisa
  assert.deepEqual(L.normalizarTelefone('99999-0001'), { nacional: '12999990001', dddAssumido: true });
  assert.deepEqual(L.normalizarTelefone('3633-1234'), { nacional: '1236331234', dddAssumido: true });   // fixo: o servidor barra depois
  assert.equal(L.normalizarTelefone('12 99999-0001').dddAssumido, undefined);
  ruim('123456789', /curto demais/);          // 9 dígitos sem começar com 9 não é celular sem DDD
  { const r = L.lerContatos('Ana;99999-0001\nBia;12 98888-0002\nAna de novo;12 99999-0001');
    assert.equal(r.dddAssumido, 1); assert.equal(r.repetidos, 1); assert.deepEqual(r.contatos.map((c) => c.telefone), ['12999990001', '12988880002']); }
  ruim('5,51299E+12', /formato científico/);
  ruim('1.2E+10', /formato científico/);
  ruim('', /sem telefone/);
  ruim('12345', /curto demais/);
  ruim('551299999000199', /longo demais/);
});

test('lista: repetido é juntado (o nome que faltava vem da outra linha) e inválido fica à parte, com linha e motivo', () => {
  const r = L.lerContatos(linhas('nome;numero', ';12999990001', 'Maria Souza;+55 (12) 99999-0001', 'Maria S.;12999990001', 'Zé;999-0003', 'Ana;5,51E+12', ';', 'Bia;12988880002'));
  assert.deepEqual(so(r), ['Maria Souza|12999990001', 'Bia|12988880002']);
  assert.equal(r.repetidos, 2);
  assert.deepEqual(r.invalidos.map((i) => [i.linha, i.nome, i.motivo.split(' ')[0]]), [[5, 'Zé', 'número'], [6, 'Ana', 'a']]);
});

test('lista: vazia, só cabeçalho, sem coluna de telefone e acima do limite param com mensagem clara (nada pela metade)', () => {
  assert.match(L.lerContatos('').erro, /vazia/);
  assert.match(L.lerContatos(`${NL}  ${NL}`).erro, /vazia/);
  assert.match(L.lerContatos('Nome;Telefone').erro, /só tem o cabeçalho/);
  assert.match(L.lerContatos(linhas('Maria;Taubaté', 'João;Pinda')).erro, /coluna do telefone/);
  const grande = ['nome;telefone'];
  for (let i = 0; i < 2001; i++) grande.push(`Pessoa ${i};129${String(10000000 + i)}`);
  const r = L.lerContatos(grande.join(NL));
  assert.match(r.erro, /2\.001 linhas\. O limite é 2\.000 por disparo/);
  assert.equal(r.contatos.length, 0);
  assert.equal(L.lerContatos(grande.slice(0, 2001).join(NL)).contatos.length, 2000);
  assert.equal(L.LIMITES.linhas, 2000);
});

// ------------------------------------------------------------------ texto
test('texto: {nome} é o primeiro nome; linha sem nome perde o chamado sem deixar vírgula solta', () => {
  assert.equal(L.mensagem('Oi {nome}, tudo bem?', 'Maria Aparecida Souza'), 'Oi Maria, tudo bem?');
  assert.equal(L.mensagem('Oi {nome}, tudo bem?', ''), 'Oi, tudo bem?');
  assert.equal(L.mensagem('Olá, {nome}! Temos novidade.', null), 'Olá! Temos novidade.');
  assert.equal(L.mensagem('{nome}, chegou a revisão de verão.', ''), 'Chegou a revisão de verão.');
  assert.equal(L.mensagem('Bom dia {nome}', ''), 'Bom dia');
  assert.equal(L.mensagem('Oi {NOME}!', 'ana'), 'Oi ana!');
  assert.equal(L.modelo('Oi {nome}!', true), 'Oi {primeiro_nome}!');
  assert.deepEqual([...L.variaveisEstranhas('Oi {nome}, seu {carro} e a {placa} {carro}')], ['{carro}', '{placa}']);
  assert.deepEqual([...L.variaveisEstranhas('Oi {nome}!')], []);
});

test('tempo: um dia fala em minutos ou horas; vários dias dizem quando termina', () => {
  assert.match(L.estimativa({ total: 30, porDia: { '2026-12-09': 30 }, limitePorHora: 60, limitePorMinuto: 10 }).texto, /^cerca de 3 min/);
  assert.match(L.estimativa({ total: 200, porDia: { '2026-12-09': 200 }, limitePorHora: 60, limitePorMinuto: 10 }).texto, /^cerca de 4 h/);
  const v = L.estimativa({ total: 700, porDia: { '2026-12-09': 300, '2026-12-10': 300, '2026-12-11': 100 }, limitePorDia: 300 });
  assert.equal(v.dias, 3);
  assert.equal(v.texto, '3 dias de envio: até 300 por dia, termina em 11/12.');
  assert.equal(L.estimativa({ total: 0 }).dias, 0);
});

// ------------------------------------------------------------------ servidor (rotas de verdade, banco de mentira)
const auditoria = [];
const tabelas = {};
const banco = instalarBancoFalso(tabelas, { rpcs: { registrar_auditoria: (a) => { auditoria.push(a); return null; } } });
const real = await import('../dados.js');
const A = await import('../acesso.js');
const { criarApi } = await import('../rotas.js');
const R22 = await import('../rotas22.js');
test.after(() => banco.restaurar());

const ID = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const PERFIS = {
  admin: { id: ID(1), nome: 'João Pedro', papel: 'admin', ativo: true, apps: ['comunicar'] },
  gestor: { id: ID(2), nome: 'Gisele', papel: 'gestor', ativo: true, apps: ['comunicar'] },
  atendente: { id: ID(3), nome: 'Leonardo', papel: 'atendente', ativo: true, apps: ['comunicar'] },
};
function zerar(cfg = {}) {
  for (const k of Object.keys(tabelas)) delete tabelas[k];
  tabelas.posvenda_config = [{ id: true, hora_envio: '09:30', ...cfg }];
  tabelas.posvenda_envios = [];
  tabelas.comunicar_lotes = [];
  tabelas.clientes = [
    { id: ID(50), nome: 'Vanderlei Santos', telefone: '(12) 99999-0007', telefone_e164: '12999990007', aceita_mensagens: false },
    { id: ID(51), nome: 'Carla Dias', telefone: '12999990008', telefone_e164: '12999990008', aceita_mensagens: true },
  ];
  auditoria.length = 0;
}
async function subir({ agora = Date.now() } = {}) {
  const enviados = [];
  const deps = {
    limiteCaro: { tentar: () => ({ ok: true }) }, relogio: () => agora,
    dados: real, versao: 'teste', runnerToken: 'tok', log: { error(...a) { if (process.env.VER_ERRO) console.error(...a); } }, prefixo: '',
    autenticar: async (req) => { const p = PERFIS[req.headers['x-teste-perfil']]; if (!p) return { status: 401, codigo: 'sem_login', erro: 'Faça login.' };
      const v = A.verificarAcesso(p); return v.ok ? { usuario: { ...p, email: 'x@t' } } : v; },
    whatsapp: { enviar: async (...a) => { enviados.push(a); return { ok: true }; }, status: async () => ({ ok: true, conectado: true }), reconferir() {} },
    carteiro: { rodar: async () => ({ ok: true }), lerRespostas: async () => ({ lidas: 0 }), ultimaRodada: () => null },
  };
  const api = criarApi(deps);
  const srv = http.createServer((req, res) => { const url = new URL(req.url, 'http://x'); api.api(req, res, url).catch((e) => api.erroInterno(res, e)); });
  await new Promise((ok) => srv.listen(0, ok));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const chamar = async (perfil, metodo, caminho, corpo) => {
    const r = await fetch(base + caminho, { method: metodo, headers: { 'Content-Type': 'application/json', ...(perfil ? { 'x-teste-perfil': perfil } : {}) }, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
    return { status: r.status, json: await r.json().catch(() => null) };
  };
  return { chamar, enviados, fechar: () => new Promise((ok) => srv.close(ok)) };
}
const LISTA = [
  { nome: 'MARIA APARECIDA SOUZA', telefone: '12999990001', linha: 2 },
  { nome: '', telefone: '(12) 98888-0002', linha: 3 },
  { nome: 'Vanderlei', telefone: '5512999990007', linha: 4 },      // cliente que pediu PARAR
  { nome: 'Fixo', telefone: '1236331234', linha: 5 },              // fixo: não recebe WhatsApp
  { nome: 'Maria de novo', telefone: '12 99999-0001', linha: 6 },  // repetido
  { nome: 'Curto', telefone: '999-0003', linha: 7 },
  { nome: 'Carla Dias', telefone: '12999990008', linha: 8 },       // cliente que aceita
];
const TEXTO = 'Oi {nome}, a IndyCar tem novidade para você.';

test('permissão no SERVIDOR: sem login 401; atendente 403 em conferir, disparar, pausar e retomar; nada gravado', async () => {
  zerar();
  const s = await subir();
  try {
    assert.equal(A.pode(PERFIS.atendente, 'disparo'), false);
    assert.equal(A.pode(PERFIS.gestor, 'disparo'), true);
    assert.equal(A.pode(PERFIS.admin, 'disparo'), true);
    for (const [caminho, corpo] of [['/api/disparo/conferir', { contatos: LISTA }], ['/api/disparo', { contatos: LISTA, corpo: TEXTO, confirmar: 3 }],
      [`/api/lotes/${ID(900)}/pausar`, {}], [`/api/lotes/${ID(900)}/retomar`, {}]]) {
      assert.equal((await s.chamar(null, 'POST', caminho, corpo)).status, 401, caminho);
      const r = await s.chamar('atendente', 'POST', caminho, corpo);
      assert.equal(r.status, 403, caminho);
      assert.equal(r.json.codigo, 'sem_permissao');
    }
    assert.match((await s.chamar('atendente', 'POST', '/api/disparo', { contatos: LISTA, corpo: TEXTO, confirmar: 3 })).json.erro, /Só gestor dispara/);
    assert.equal((await s.chamar('gestor', 'GET', '/api/disparo')).status, 405);
    assert.equal(tabelas.posvenda_envios.length, 0);
    assert.equal(tabelas.comunicar_lotes.length, 0);
  } finally { await s.fechar(); }
});

test('conferir: conta prontos, repetidos, inválidos (com motivo) e quem pediu PARAR, sem gravar nada', async () => {
  zerar();
  // um número de fora do cadastro que pediu PARAR há meses: está na lista de bloqueio (rodada 23)
  tabelas.comunicar_bloqueios = [{ telefone: '12988880002', origem: 'whatsapp', texto: 'PARAR', criado_em: '2026-01-05T12:00:00Z' }];
  const foto = () => JSON.stringify([tabelas.posvenda_envios, tabelas.comunicar_lotes, tabelas.clientes]);
  const antes = foto();
  const s = await subir();
  try {
    const r = await s.chamar('gestor', 'POST', '/api/disparo/conferir', { contatos: LISTA });
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.recebidos, 7);
    assert.equal(r.json.prontos, 2);                     // Maria e Carla
    assert.equal(r.json.repetidos, 1);
    assert.equal(r.json.parar, 2);                       // o cliente Vanderlei e o número de fora que respondeu PARAR
    assert.deepEqual(r.json.invalidos.map((i) => [i.linha, i.nome]), [[5, 'Fixo'], [7, 'Curto']]);
    assert.match(r.json.invalidos[0].motivo, /fixo/);
    assert.match(r.json.invalidos[1].motivo, /curto demais/);
    assert.equal(r.json.invalidosTotal, 2);
    assert.equal(r.json.limitePorDia, 300);
    assert.equal(r.json.limitePorHora, 60);
    assert.equal(r.json.limitePorMinuto, 10);
    assert.deepEqual(r.json.amostra, [{ nome: 'Maria Aparecida Souza', telefone: '12999990001' }, { nome: 'Carla Dias', telefone: '12999990008' }]);
    assert.equal(JSON.stringify(r.json).includes('12999990007'), false);   // quem pediu PARAR é só um número, sem lista
    assert.equal(foto(), antes);
    assert.equal(auditoria.length, 0);
  } finally { await s.fechar(); }
});

test('disparar: entra na FILA de sempre (tipo campanha, um lote, sem cliente falso), com modelo guardado e auditoria', async () => {
  zerar();
  const s = await subir();
  try {
    const r = await s.chamar('gestor', 'POST', '/api/disparo', { contatos: LISTA, corpo: TEXTO, arquivo: 'contatos da feira.csv', confirmar: 3 });
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.enfileirados, 3);
    const fila = tabelas.posvenda_envios;
    assert.equal(fila.length, 3);
    assert.deepEqual(fila.map((e) => [e.telefone, e.nome, e.corpo]), [
      ['12999990001', 'Maria Aparecida Souza', 'Oi Maria, a IndyCar tem novidade para você.'],
      ['12988880002', null, 'Oi, a IndyCar tem novidade para você.'],
      ['12999990008', 'Carla Dias', 'Oi Carla, a IndyCar tem novidade para você.'],
    ]);
    for (const e of fila) {
      assert.equal(e.tipo, 'campanha');
      assert.equal(e.status, 'pendente');
      assert.equal(e.cliente_id, null);
      assert.equal(e.lote, r.json.lote);
      assert.equal(e.criado_por, 'Gisele');
      assert.equal(e.criado_por_id, PERFIS.gestor.id);
    }
    assert.equal(tabelas.clientes.length, 2);            // ninguém virou cliente nem lead
    assert.equal(tabelas.leads, undefined);
    assert.equal(s.enviados.length, 0);                  // quem manda é o carteiro, nunca a rota
    const lote = tabelas.comunicar_lotes[0];
    assert.equal(lote.lote, r.json.lote);
    assert.equal(lote.origem, 'arquivo');
    assert.equal(lote.modelo, 'Oi {primeiro_nome}, a IndyCar tem novidade para você.');
    assert.equal(lote.detalhe, 'Arquivo contatos da feira.csv');
    assert.equal(lote.enfileirados, 3);
    assert.equal(lote.criado_por_nome, 'Gisele');
    const reg = auditoria.find((a) => a.p_acao === 'disparo_arquivo');
    assert.equal(reg.p_perfil, PERFIS.gestor.id);
    assert.equal(reg.p_registro, r.json.lote);
    assert.deepEqual(reg.p_detalhes, { arquivo: 'contatos da feira.csv', linhas: 7, enfileirados: 3, repetidos: 1, invalidos: 2, parar: 1, teto: 0, dias: 1 });
    assert.equal(JSON.stringify(reg).includes('1299999'), false);   // auditoria sem telefone
    // o mesmo disparo de novo em segundos (duplo clique) não entra duas vezes
    const de_novo = await s.chamar('gestor', 'POST', '/api/disparo', { contatos: LISTA, corpo: TEXTO, arquivo: 'contatos da feira.csv', confirmar: 3 });
    assert.equal(de_novo.status, 409);
    assert.equal(tabelas.posvenda_envios.length, 3);
  } finally { await s.fechar(); }
});

test('disparar: número confirmado diferente da conta do servidor, texto com variável que a lista não tem, lista grande e vazia não gravam nada', async () => {
  zerar();
  const s = await subir();
  try {
    const mudou = await s.chamar('gestor', 'POST', '/api/disparo', { contatos: LISTA, corpo: TEXTO, confirmar: 5 });
    assert.equal(mudou.status, 409);
    assert.equal(mudou.json.codigo, 'lista_mudou');
    assert.equal(mudou.json.prontos, 3);
    const variavel = await s.chamar('gestor', 'POST', '/api/disparo', { contatos: LISTA, corpo: 'Oi {nome}, e o {carro}?', confirmar: 3 });
    assert.equal(variavel.status, 400);
    assert.match(variavel.json.erro, /só existe \{nome\}.*\{carro\}/);
    const grande = await s.chamar('gestor', 'POST', '/api/disparo', { contatos: Array.from({ length: 2001 }, (_, i) => ({ nome: 'x', telefone: `129${10000000 + i}` })), corpo: TEXTO, confirmar: 2001 });
    assert.equal(grande.status, 400);
    assert.match(grande.json.erro, /2\.001 contatos\. O limite é 2\.000/);
    for (const [corpo, campo] of [[{ contatos: [], corpo: TEXTO, confirmar: 1 }, 'contatos'], [{ contatos: [null], corpo: TEXTO, confirmar: 1 }, 'contatos'],
      [{ contatos: [{ nome: 'a', telefone: ['12999990001'] }], corpo: TEXTO, confirmar: 1 }, 'contatos'], [{ contatos: LISTA, corpo: '  ', confirmar: 3 }, 'corpo'],
      [{ contatos: LISTA, corpo: 'a'.repeat(2001), confirmar: 3 }, 'corpo'], [{ contatos: LISTA, corpo: TEXTO }, 'confirmar'], [{ contatos: LISTA, corpo: TEXTO, confirmar: '3' }, 'confirmar']]) {
      const r = await s.chamar('gestor', 'POST', '/api/disparo', corpo);
      assert.equal(r.status, 400, JSON.stringify(corpo).slice(0, 80));
      assert.equal(r.json.campo, campo);
    }
    const ninguem = await s.chamar('gestor', 'POST', '/api/disparo', { contatos: [LISTA[2], LISTA[3]], corpo: TEXTO, confirmar: 1 });
    assert.equal(ninguem.status, 400);
    assert.equal(ninguem.json.codigo, 'sem_contatos');
    const link = await s.chamar('gestor', 'POST', '/api/disparo', { contatos: LISTA, corpo: 'Oi {nome}, veja https://golpe.example.com/x', confirmar: 3 });
    assert.equal(link.status, 409);
    assert.equal(link.json.codigo, 'link_externo');
    assert.equal(tabelas.posvenda_envios.length, 0);
    assert.equal(tabelas.comunicar_lotes.length, 0);
  } finally { await s.fechar(); }
});

test('ritmo: o disparo respeita o limite por dia das campanhas (o que não cabe hoje vai para os dias seguintes)', async () => {
  zerar({ limite_por_dia: 2 });
  const s = await subir();
  try {
    const contatos = Array.from({ length: 5 }, (_, i) => ({ nome: `Pessoa ${i}`, telefone: `1299777${1000 + i}` }));
    const c = await s.chamar('admin', 'POST', '/api/disparo/conferir', { contatos });
    assert.equal(c.json.prontos, 5);
    assert.equal(c.json.dias, 3);
    assert.equal(c.json.limitePorDia, 2);
    const r = await s.chamar('admin', 'POST', '/api/disparo', { contatos, corpo: 'Oi {nome}!', confirmar: 5 });
    assert.equal(r.json.enfileirados, 5);
    assert.equal(r.json.dias, 3);
    assert.deepEqual(Object.values(r.json.porDia), [2, 2, 1]);
    assert.equal(new Set(tabelas.posvenda_envios.map((e) => e.enviar_em)).size, 3);
  } finally { await s.fechar(); }
});

test('pausar e retomar: o que falta sai da fila e volta; quem pediu PARAR na pausa não volta; o que já saiu não muda', async () => {
  zerar();
  const s = await subir();
  try {
    const contatos = Array.from({ length: 6 }, (_, i) => ({ nome: `Pessoa ${i}`, telefone: `1299777${2000 + i}` }));
    const d = await s.chamar('gestor', 'POST', '/api/disparo', { contatos, corpo: 'Oi {nome}!', confirmar: 6 });
    const lote = d.json.lote, fila = tabelas.posvenda_envios;
    Object.assign(fila[0], { status: 'enviado', enviado_em: new Date().toISOString() });   // uma já saiu
    Object.assign(fila[1], { enviando_em: new Date().toISOString() });                      // o carteiro está com esta na mão
    const p = await s.chamar('gestor', 'POST', `/api/lotes/${lote}/pausar`, {});
    assert.equal(p.status, 200, JSON.stringify(p.json));
    assert.equal(p.json.pausadas, 4);
    assert.deepEqual(fila.map((e) => e.status), ['enviado', 'pendente', 'cancelado', 'cancelado', 'cancelado', 'cancelado']);
    assert.equal(fila[2].motivo_pulado, real.MOTIVO_PAUSA);
    assert.equal((await s.chamar('gestor', 'POST', `/api/lotes/${lote}/pausar`, {})).status, 400);   // não há mais nada para pausar
    // durante a pausa: um número de fora respondeu PARAR à primeira mensagem; outra foi cancelada à mão
    (tabelas.comunicar_bloqueios ||= []).push({ telefone: real.telefoneNacional(fila[2].telefone), origem: 'whatsapp', texto: 'parar', criado_em: new Date().toISOString() });
    Object.assign(fila[3], { motivo_pulado: 'campanha cancelada' });
    const r = await s.chamar('gestor', 'POST', `/api/lotes/${lote}/retomar`, {});
    assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.equal(r.json.retomadas, 2);
    assert.equal(r.json.pulados, 1);
    assert.deepEqual(fila.slice(0, 6).map((e) => e.status), ['enviado', 'pendente', 'pulado', 'cancelado', 'pendente', 'pendente']);
    assert.equal(fila[2].motivo_pulado, 'cliente pediu para parar');
    assert.equal(fila[4].motivo_pulado, null);
    assert.equal((await s.chamar('gestor', 'POST', `/api/lotes/${lote}/retomar`, {})).status, 400);
    assert.deepEqual(auditoria.map((a) => a.p_acao), ['disparo_arquivo', 'lote_pausado', 'lote_retomado']);
    // o andamento é contado no banco (a tela só lê as últimas 1.000 mensagens de campanha); qualquer um da equipe vê
    const and = await s.chamar('atendente', 'GET', `/api/lotes/${lote}/andamento`);
    assert.equal(and.status, 200);
    assert.deepEqual(and.json, { lote, total: 6, enviadas: 1, na_fila: 3, em_pausa: 0, falharam: 0, puladas: 1, canceladas: 1, responderam: 0, agendaram: 0, pararam: 0 });
    await s.chamar('gestor', 'POST', `/api/lotes/${lote}/pausar`, {});
    assert.equal((await s.chamar('gestor', 'GET', `/api/lotes/${lote}/andamento`)).json.em_pausa, 2);
    assert.equal(s.enviados.length, 0);
  } finally { await s.fechar(); }
});

test('freio automático das campanhas vale para o disparo por arquivo: muita gente pediu PARAR, o que falta é cancelado e não dá para retomar', async () => {
  zerar();
  const s = await subir();
  try {
    const contatos = Array.from({ length: 30 }, (_, i) => ({ nome: `Pessoa ${i}`, telefone: `1299666${3000 + i}` }));
    const d = await s.chamar('gestor', 'POST', '/api/disparo', { contatos, corpo: 'Oi {nome}!', confirmar: 30 });
    const fila = tabelas.posvenda_envios;
    fila.slice(0, 20).forEach((e, i) => Object.assign(e, { status: 'enviado', enviado_em: new Date().toISOString(), resposta_tipo: i < 3 ? 'parar' : null }));
    tabelas.perfis = [];
    const freados = await real.avaliarFreios(await real.obterConfig());
    assert.equal(freados.length, 1);
    assert.equal(freados[0].lote, d.json.lote);
    assert.equal(fila.filter((e) => e.status === 'cancelado').length, 10);
    assert.ok(tabelas.comunicar_lotes[0].freado_em);
    const r = await s.chamar('gestor', 'POST', `/api/lotes/${d.json.lote}/retomar`, {});
    assert.equal(r.status, 409);
    assert.equal(r.json.codigo, 'freado');
    assert.equal(fila.filter((e) => e.status === 'pendente').length, 0);
  } finally { await s.fechar(); }
});

test('servidor e tela leem a lista com a MESMA função; o texto da fila é o da prévia', () => {
  const p = R22.prepararLista([{ nome: 'MARIA SOUZA', telefone: '+55 (12) 99999-0001' }, { nome: 'x', telefone: '12999990001' }, { nome: 'Fixo', telefone: '1236331234' }, { nome: 'Mentira', telefone: '12999999999' }]);
  assert.deepEqual(p.destinos.map((d) => ({ ...d })), [{ nome: 'Maria Souza', telefone: '12999990001' }]);
  assert.equal(p.repetidos, 1);
  assert.equal(p.invalidos.length, 2);
  for (const nome of ['Maria Souza', '', null]) {
    assert.equal(real.renderTemplate(globalThis.DisparoLista.modelo(TEXTO, !!nome), { nome }), L.mensagem(TEXTO, nome));
  }
  assert.equal(R22.LIMITE_CONTATOS, L.LIMITES.linhas);
});

test('a página carrega os dois arquivos do disparo (index e service worker na mesma versão) e as rotas novas têm regra e handler', () => {
  const versao = /VERSAO = '([\d.]+)'/.exec(ler('public/sw.js'))[1];
  assert.equal(versao, '7.8.1');
  const index = ler('public/index.html'), sw = ler('public/sw.js');
  for (const arq of ['disparo-lista.js', 'disparo.js']) {
    assert.ok(index.includes(`<script src="${arq}?v=${versao}"></script>`), arq);
    assert.ok(sw.includes(`'${arq}'`), arq);
    assert.ok(fs.existsSync(path.join(aqui, '..', 'public', arq)), arq);
  }
  assert.equal(index.includes('?v=7.7.0'), false);
  assert.match(ler('public/styles.css'), /\[hidden\]\{display:none!important\}/);
  for (const [metodo, caminho, perm] of [['POST', '/api/disparo/conferir', 'disparo'], ['POST', '/api/disparo', 'disparo'],
    ['POST', `/api/lotes/${ID(1)}/pausar`, 'cancelar_qualquer'], ['POST', `/api/lotes/${ID(1)}/retomar`, 'cancelar_qualquer'], ['GET', `/api/lotes/${ID(1)}/andamento`, 'ver']]) {
    const regra = A.regraDaRota(metodo, caminho);
    assert.equal(regra.perm, perm, caminho);
  }
});

// ------------------------------------------------------------------ rodada 23: lista de bloqueio por telefone
test('r23: o mesmo celular com e sem o 9 depois do DDD é uma pessoa só', () => {
  assert.deepEqual(real.formasDoTelefone('+55 (12) 99999-0001'), ['12999990001', '1299990001']);
  assert.deepEqual(real.formasDoTelefone('551288880002'), ['1288880002', '12988880002']);
  assert.deepEqual(real.formasDoTelefone(''), []);
  assert.deepEqual(real.formasDoTelefone(null), []);
});

test('r23: número bloqueado (gravado sem o 9) fica de fora do disparo por arquivo, da campanha e da fila; os outros seguem', async () => {
  zerar();
  tabelas.comunicar_bloqueios = [{ telefone: '1299990001', origem: 'whatsapp', texto: 'Sair', criado_em: '2026-03-01T12:00:00Z' }];   // a Maria, como o WhatsApp entregou o número
  const s = await subir();
  try {
    const c = await s.chamar('gestor', 'POST', '/api/disparo/conferir', { contatos: LISTA });
    assert.equal(c.status, 200, JSON.stringify(c.json));
    assert.equal(c.json.prontos, 2);                      // o número sem nome e a Carla
    assert.equal(c.json.parar, 2);                        // Vanderlei (cadastro) e Maria (lista de bloqueio)
    assert.equal(JSON.stringify(c.json).includes('99990001'), false);
    const d = await s.chamar('gestor', 'POST', '/api/disparo', { contatos: LISTA, corpo: TEXTO, confirmar: 2 });
    assert.equal(d.status, 200, JSON.stringify(d.json));
    assert.deepEqual(tabelas.posvenda_envios.map((e) => real.telefoneNacional(e.telefone)).sort(), ['12988880002', '12999990008']);
    // o porteiro (campanha por segmento, mensagem avulsa, réguas) também conhece a lista
    const porteiro = await real.carregarPorteiro({ intervalo_minimo_dias: 0 });
    assert.equal(porteiro.podeReceber({ cliente_id: null, telefone: '(12) 99999-0001', tipo: 'campanha' }).ok, false);
    assert.equal(porteiro.podeReceber({ cliente_id: null, telefone: '5512999990001', tipo: 'avulsa' }).definitivo, true);
    assert.equal(porteiro.podeReceber({ cliente_id: ID(51), telefone: '12999990008', tipo: 'campanha' }).ok, true);
    // a fila: mensagem que já estava pendente para o número bloqueado não sai
    const fora = await real.clientesFora([{ cliente_id: null, telefone: '5512999990001' }, { cliente_id: ID(51), telefone: '12999990008' }, { cliente_id: ID(50), telefone: '12999990007' }]);
    assert.equal(fora.tels.has('12999990001'), true);
    assert.equal(fora.tels.has('12999990008'), false);
    assert.equal(fora.ids.has(ID(50)), true);
    assert.equal(s.enviados.length, 0);
  } finally { await s.fechar(); }
});

test('r23: se a lista de bloqueio não pode ser lida, nada é conferido nem disparado', async () => {
  zerar();
  const s = await subir();
  const comBanco = globalThis.fetch;
  globalThis.fetch = async (url, opts) => (String(url).includes('/rest/v1/comunicar_bloqueios')
    ? new Response(JSON.stringify({ message: 'fora do ar' }), { status: 500, headers: { 'content-type': 'application/json' } })
    : comBanco(url, opts));
  try {
    const c = await s.chamar('gestor', 'POST', '/api/disparo/conferir', { contatos: LISTA });
    assert.equal(c.status >= 500, true, JSON.stringify(c.json));
    const d = await s.chamar('gestor', 'POST', '/api/disparo', { contatos: LISTA, corpo: TEXTO, confirmar: 2 });
    assert.equal(d.status >= 500, true, JSON.stringify(d.json));
    assert.equal(tabelas.posvenda_envios.length, 0);
    assert.equal(tabelas.comunicar_lotes.length, 0);
  } finally { globalThis.fetch = comBanco; await s.fechar(); }
});

test('r23: só o gestor libera de novo; ao liberar o cliente, o número sai da lista de bloqueio (nas duas formas)', async () => {
  zerar();
  tabelas.comunicar_bloqueios = [
    { telefone: '1299990007', origem: 'whatsapp', texto: 'PARAR', criado_em: '2026-03-01T12:00:00Z' },   // o Vanderlei
    { telefone: '12977770001', origem: 'whatsapp', texto: 'sair', criado_em: '2026-03-01T12:00:00Z' },   // outra pessoa: fica
  ];
  const s = await subir();
  try {
    const a = await s.chamar('atendente', 'PUT', `/api/clientes/${ID(50)}`, { aceita_mensagens: true });
    assert.equal(a.status, 403);
    assert.equal(tabelas.comunicar_bloqueios.length, 2);
    const g = await s.chamar('gestor', 'PUT', `/api/clientes/${ID(50)}`, { aceita_mensagens: true, motivo: 'pediu na recepção' });
    assert.equal(g.status, 200, JSON.stringify(g.json));
    assert.equal(g.json.aceita_mensagens, true);
    assert.deepEqual(tabelas.comunicar_bloqueios.map((b) => b.telefone), ['12977770001']);
    assert.equal((await real.carregarPorteiro({ intervalo_minimo_dias: 0 })).podeReceber({ cliente_id: ID(50), telefone: '12999990007', tipo: 'campanha' }).ok, true);
    // desligar um cliente não mexe na lista (o cadastro já guarda o pedido)
    const off = await s.chamar('atendente', 'PUT', `/api/clientes/${ID(51)}`, { aceita_mensagens: false });
    assert.equal(off.status, 200, JSON.stringify(off.json));
    assert.equal(tabelas.comunicar_bloqueios.length, 1);
  } finally { await s.fechar(); }
});

test('r23: o SQL da lista de bloqueio grava todo PARAR, solta no VOLTAR e fecha a tabela para o navegador', () => {
  const sql = ler('scripts/sql/2026-12-09_r23_bloqueios.sql');
  assert.match(sql, /create table if not exists public\.comunicar_bloqueios/);
  assert.match(sql, /enable row level security/);
  assert.match(sql, /revoke all on public\.comunicar_bloqueios from anon, authenticated/);
  assert.match(sql, /if v_parar then\s+begin\s+insert into public\.comunicar_bloqueios/);
  assert.match(sql, /delete from public\.comunicar_bloqueios\s+where telefone = v_tel and origem = 'whatsapp'/);
});
