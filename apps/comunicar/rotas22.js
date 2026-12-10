// -----------------------------------------------------------------------------
// Rodada 22 (09/12/2026) — DISPARO POR ARQUIVO: uma lista de nome e número (CSV lido no navegador)
// e uma mensagem. Não há caminho novo de envio: a lista vira uma campanha de sempre
// (`executarCampanha`): mesma fila, mesmo carteiro, mesmo ritmo e limite por dia, rodapé PARAR,
// freio automático e "retida" quando o WhatsApp está parado.
//   POST /api/disparo/conferir     quantos vão receber, repetidos, inválidos, PARAR, tempo. Não grava nada.
//   POST /api/disparo              põe na fila (só gestor/admin; confirma o número de contatos)
//   POST /api/lotes/:id/pausar     segura o que falta do lote
//   POST /api/lotes/:id/retomar    devolve o que estava em pausa à fila
//   GET  /api/lotes/:id/andamento  enviadas, na fila, em pausa e falhas, contadas no banco
// Cada rota tem a sua regra em acesso.js › ROTAS (rota sem regra = 404).
// -----------------------------------------------------------------------------
import './public/disparo-lista.js'; // a MESMA leitura de nome/telefone/texto da tela (globalThis.DisparoLista)
import * as r7 from './r7.js';

const Lista = globalThis.DisparoLista;
export const LIMITE_CONTATOS = Lista.LIMITES.linhas;
const INVALIDOS_NA_RESPOSTA = 200;

/** A lista que veio do navegador → destinos bons, inválidos (com o motivo) e quantos repetidos. Nunca confia na limpeza da tela. */
export function prepararLista(contatos, { validarCelular = true } = {}) {
  const destinos = [], invalidos = [], vistos = new Set();
  let repetidos = 0;
  contatos.forEach((c, i) => {
    const nome = Lista.arrumarNome(c.nome);
    const tel = Lista.normalizarTelefone(c.telefone);
    let motivo = tel.nacional ? null : tel.motivo;
    if (!motivo && validarCelular) { const v = r7.validarCelular(tel.nacional); if (!v.ok) motivo = v.motivo || 'não parece um celular com WhatsApp'; }
    if (motivo) { invalidos.push({ linha: Number.isInteger(c.linha) ? c.linha : i + 1, nome, telefone: String(c.telefone ?? '').slice(0, 40), motivo }); return; }
    if (vistos.has(tel.nacional)) { repetidos++; return; }
    vistos.add(tel.nacional);
    destinos.push({ nome: nome || null, telefone: tel.nacional });
  });
  return { destinos, invalidos, repetidos };
}

/** [campo, mensagem] do primeiro problema do pedido, ou null. */
export function validarPedido(body, { comTexto = false } = {}) {
  const lista = body?.contatos;
  if (!Array.isArray(lista) || !lista.length) return ['contatos', 'Escolha um arquivo com pelo menos um contato.'];
  if (lista.length > LIMITE_CONTATOS) return ['contatos', `A lista tem ${lista.length.toLocaleString('pt-BR')} contatos. O limite é ${LIMITE_CONTATOS.toLocaleString('pt-BR')} por disparo: divida o arquivo em partes.`];
  for (const c of lista) {
    if (!c || typeof c !== 'object' || Array.isArray(c)) return ['contatos', 'Revise a lista: cada linha precisa de nome e número.'];
    if (!['string', 'number'].includes(typeof c.telefone) || String(c.telefone).length > 40) return ['contatos', 'Revise a lista: há um número em formato estranho.'];
    if (c.nome != null && (typeof c.nome !== 'string' || c.nome.length > 200)) return ['contatos', 'Revise a lista: há um nome em formato estranho.'];
  }
  if (!comTexto) return null;
  if (typeof body.corpo !== 'string' || !body.corpo.trim()) return ['corpo', 'Escreva a mensagem.'];
  if (body.corpo.trim().length > Lista.LIMITES.texto) return ['corpo', `Mensagem longa demais (máximo ${Lista.LIMITES.texto.toLocaleString('pt-BR')} caracteres).`];
  const fora = Lista.variaveisEstranhas(body.corpo);
  if (fora.length) return ['corpo', `Neste disparo só existe {nome}: a lista traz nome e número. Tire ${fora.join(', ')} do texto.`];
  if (!Number.isInteger(body.confirmar) || body.confirmar < 1) return ['confirmar', 'Confirme para quantos contatos vai.'];
  if (body.arquivo != null && (typeof body.arquivo !== 'string' || body.arquivo.length > 120)) return ['arquivo', 'Nome de arquivo inválido.'];
  if (body.confirmar_links_externos !== undefined && typeof body.confirmar_links_externos !== 'boolean') return ['confirmar_links_externos', 'Confirme se os links externos podem ser enviados.'];
  return null;
}

export function registrarRotas22(c) {
  const { rota, ok, bad, send, idDe, U, auditar, dados, esquecerCache, relogio, executarCampanha, conexoes } = c;
  const recentes = new Map(); // assinatura do disparo → instante (duplo clique / reenvio do navegador)

  /** A conta inteira, pelo MESMO caminho da campanha em modo de simulação (nada gravado). */
  async function conferir(body, usuario, corpo = 'x') {
    const cfg = (await Promise.resolve(dados.obterConfig?.()).catch(() => null)) || {};
    const lista = prepararLista(body.contatos, { validarCelular: cfg.validar_celular !== false });
    const foraTels = await dados.telefonesQuePararam();   // se esta leitura falhar, o pedido falha: nunca dispara sem saber quem pediu PARAR
    const temNome = new Map(lista.destinos.map((d) => [d.telefone, !!d.nome]));
    const modeloPara = (d) => Lista.modelo(corpo, temNome.get(d.telefone));
    const agora = new Date(relogio()).toISOString();
    const sim = lista.destinos.length
      ? await executarCampanha({ corpo: Lista.modelo(corpo, true), detalhe: '', destinos: lista.destinos, enviarEm: agora, criador: usuario, simular: true, foraTels, modeloPara })
      : { total: 0, puladosDetalhe: {}, dias: 0, porDia: {}, linhas: [], limitePorDia: cfg.limite_por_dia || 300 };
    return { cfg, lista, foraTels, modeloPara, agora, sim };
  }

  rota('POST', '/api/disparo/conferir', async ({ res, usuario, body }) => {
    const ruim = validarPedido(body);
    if (ruim) return bad(res, ruim[1], { campo: ruim[0] });
    const { cfg, lista, sim } = await conferir(body, usuario);
    const p = sim.puladosDetalhe || {};
    const sp = dados.agoraSP(new Date(relogio()));
    const janela = { inicio: cfg.janela_inicio ?? 8, fim: Math.min(cfg.janela_fim ?? 20, cfg.marketing_fim ?? 18) };
    return ok(res, {
      recebidos: body.contatos.length, prontos: sim.total, repetidos: lista.repetidos,
      invalidos: lista.invalidos.slice(0, INVALIDOS_NA_RESPOSTA), invalidosTotal: lista.invalidos.length + (p.celular || 0) + (p.invalido || 0),
      parar: p.nao_quer || 0, teto: p.teto || 0, tetoMax: Number(cfg.max_campanhas_30d) || 0,
      dias: sim.dias, porDia: sim.porDia, limitePorDia: sim.limitePorDia, limitePorHora: cfg.limite_por_hora || 60, limitePorMinuto: cfg.limite_por_minuto || 10,
      janela, foraDoHorario: sp.hora < janela.inicio || sp.hora >= janela.fim || (sp.diaSemana === 0 && !cfg.envia_domingo),
      rodape: !!sim.rodape, amostra: (sim.linhas || []).slice(0, 5).map((l) => ({ nome: l.nome, telefone: l.telefone })),
    });
  });

  rota('POST', '/api/disparo', async ({ res, usuario, body }) => {
    const ruim = validarPedido(body, { comTexto: true });
    if (ruim) return bad(res, ruim[1], { campo: ruim[0] });
    const corpo = body.corpo.trim();
    const links = conexoes.linksForaDaCasa(corpo);
    if (links.length && body.confirmar_links_externos !== true) {
      return send(res, 409, { erro: `O texto tem link de fora da IndyCar (${links[0]}). Confirme para enviar mesmo assim.`, codigo: 'link_externo', links });
    }
    const { lista, foraTels, modeloPara, agora, sim } = await conferir(body, usuario, corpo);
    if (!sim.total) return bad(res, 'Não sobrou ninguém para receber: confira os números e quem pediu para parar.', { codigo: 'sem_contatos' });
    /* a pessoa confirmou um número na tela: se a conta do servidor é outra (alguém pediu PARAR nesse meio tempo, a lista mudou), nada sai */
    if (sim.total !== body.confirmar) {
      return send(res, 409, { erro: `A lista mudou: agora são ${sim.total} contatos, e não ${body.confirmar}. Confira de novo antes de disparar.`, codigo: 'lista_mudou', prontos: sim.total });
    }
    const assinatura = [usuario.id, corpo, lista.destinos.map((d) => d.telefone).sort().join(',')].join('|');
    const t0 = relogio();
    for (const [k, t] of recentes) if (t0 - t > 30_000) recentes.delete(k);
    if (recentes.has(assinatura)) return send(res, 409, { erro: 'Esse mesmo disparo acabou de ser enviado. Confira em Campanhas antes de repetir.', codigo: 'pedido_repetido' });
    recentes.set(assinatura, t0);

    const arquivo = body.arquivo ? String(body.arquivo).replace(/\s+/g, ' ').trim().slice(0, 80) : '';
    const detalhe = arquivo ? `Arquivo ${arquivo}` : 'Lista colada';
    if (links.length) auditar(usuario, 'link_externo_confirmado', 'posvenda_envios', null, { links });
    const r = await executarCampanha({
      corpo: Lista.modelo(corpo, true), detalhe, destinos: lista.destinos, enviarEm: agora,
      criador: { id: usuario.id, nome: usuario.nome || usuario.email }, origem: 'arquivo', foraTels, modeloPara,
    });
    esquecerCache('resumo', 'fila');
    auditar(usuario, 'disparo_arquivo', 'comunicar_lotes', r.lote, {
      arquivo: arquivo || null, linhas: body.contatos.length, enfileirados: r.enfileirados, repetidos: lista.repetidos, invalidos: lista.invalidos.length,
      parar: r.puladosDetalhe?.nao_quer || 0, teto: r.puladosDetalhe?.teto || 0, dias: r.dias,
    });
    return ok(res, { ok: true, lote: r.lote, enfileirados: r.enfileirados, pulados: r.pulados, dias: r.dias, porDia: r.porDia, limitePorDia: r.limitePorDia });
  });

  rota('POST', `/api/lotes/${U}/pausar`, async ({ res, usuario, url }) => {
    const lote = idDe(url.pathname);
    const pausadas = await dados.pausarLote(lote);
    if (!pausadas) return bad(res, 'Não há mensagem na fila para pausar: já saiu tudo, ou o carteiro está mandando agora.', { codigo: 'nada_na_fila' });
    esquecerCache('resumo', 'fila');
    auditar(usuario, 'lote_pausado', 'posvenda_envios', lote, { pausadas });
    return ok(res, { ok: true, pausadas });
  });

  rota('POST', `/api/lotes/${U}/retomar`, async ({ res, usuario, url }) => {
    const lote = idDe(url.pathname);
    const guardado = await Promise.resolve(dados.obterLote?.(lote)).catch(() => null);
    if (guardado?.freado_em) return send(res, 409, { erro: 'Esse envio foi parado sozinho porque muita gente pediu para parar. Não dá para retomar: escreva outra mensagem.', codigo: 'freado' });
    const r = await dados.retomarLote(lote, { agora: relogio() });
    if (!r.retomadas && !r.pulados) return bad(res, 'Não há mensagem em pausa nesse envio.', { codigo: 'nada_em_pausa' });
    esquecerCache('resumo', 'fila');
    auditar(usuario, 'lote_retomado', 'posvenda_envios', lote, { retomadas: r.retomadas, pulados: r.pulados, dias: r.dias });
    return ok(res, { ok: true, ...r });
  });

  /* O andamento exato de um lote (contado no banco): a tela lê só as últimas 1.000 mensagens de campanha. */
  rota('GET', `/api/lotes/${U}/andamento`, async ({ res, url }) => ok(res, await dados.andamentoDoLote(idDe(url.pathname))));
}
