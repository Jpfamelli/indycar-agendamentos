// -----------------------------------------------------------------------------
// Rodada 22 (09/12/2026) — dados do DISPARO POR ARQUIVO. Nenhuma tabela nem coluna nova:
//   • a lista entra na fila de sempre (posvenda_envios, tipo 'campanha', cliente_id vazio para
//     quem não é cliente) e o lote fica em comunicar_lotes com origem 'arquivo';
//   • PAUSAR = as pendentes do lote viram 'cancelado' com o motivo MOTIVO_PAUSA (status que o
//     banco já aceita); RETOMAR devolve só essas à fila, de novo espalhadas pelo limite do dia;
//   • quem respondeu PARAR sem ter cadastro de cliente fica de fora pelo telefone do envio
//     respondido (o gatilho do banco só marca clientes.aceita_mensagens quando acha o cliente).
// Reexportado por dados.js (export *). Nada aqui roda no import.
// -----------------------------------------------------------------------------
import { selecionarTudo, atualizar, contar } from './supabase.js';
import * as D from './dados.js';
import { distribuirPorDia } from './carteiro.js';

const ENVIOS = 'posvenda_envios';
export const MOTIVO_PAUSA = 'disparo em pausa';
const em80 = (lista) => { const r = []; for (let i = 0; i < lista.length; i += 80) r.push(lista.slice(i, i + 80)); return r; };

/** Telefones (DDD + número) que já responderam PARAR a alguma mensagem da oficina, sejam clientes ou não. */
export async function telefonesQuePararam() {
  const linhas = await selecionarTudo(ENVIOS, 'select=telefone&resposta_tipo=eq.parar');
  return new Set(linhas.map((e) => D.telefoneNacional(e.telefone)).filter(Boolean));
}

/** Pausa o que FALTA do lote (as pendentes que o carteiro ainda não pegou). Devolve quantas. */
export async function pausarLote(lote) {
  if (!D.ehUuid(lote)) return 0;
  const linhas = await atualizar(ENVIOS, `lote=eq.${lote}&status=eq.pendente&enviando_em=is.null&select=id`, { status: 'cancelado', motivo_pulado: MOTIVO_PAUSA });
  return linhas.length;
}

/**
 * Retoma o lote pausado: quem pediu PARAR durante a pausa fica de fora ('pulado'); o resto volta à fila
 * a partir de agora, respeitando o limite por dia (o que não cabe hoje vai para os dias seguintes).
 */
export async function retomarLote(lote, { agora = Date.now() } = {}) {
  if (!D.ehUuid(lote)) return { retomadas: 0, pulados: 0, dias: 0, porDia: {} };
  const pausadas = await selecionarTudo(ENVIOS, `select=id,telefone,cliente_id,tipo,enviar_em&lote=eq.${lote}&status=eq.cancelado&motivo_pulado=eq.${encodeURIComponent(MOTIVO_PAUSA)}&order=enviar_em.asc`);
  if (!pausadas.length) return { retomadas: 0, pulados: 0, dias: 0, porDia: {} };
  const [cfg, porteiro, pararam, jaHoje] = await Promise.all([
    D.obterConfig(), D.carregarPorteiro({ intervalo_minimo_dias: 0 }), telefonesQuePararam(), D.cargaDeHoje().catch(() => 0),
  ]);
  const fora = [], voltam = [];
  for (const e of pausadas) {
    const naoQuer = !porteiro.podeReceber({ cliente_id: e.cliente_id, telefone: e.telefone, tipo: e.tipo }).ok || pararam.has(D.telefoneNacional(e.telefone));
    (naoQuer ? fora : voltam).push(e);
  }
  for (const parte of em80(fora.map((e) => e.id))) {
    await atualizar(ENVIOS, `id=in.(${parte.join(',')})&status=eq.cancelado`, { status: 'pulado', motivo_pulado: 'cliente pediu para parar' });
  }
  const dist = distribuirPorDia(voltam, {
    limitePorDia: cfg.limite_por_dia || 300, jaHoje, inicioIso: new Date(agora).toISOString(), hoje: D.hoje(),
    horaEnvio: cfg.hora_envio || '09:30', enviaDomingo: !!cfg.envia_domingo, feriado: D.feriado,
  });
  const porHorario = new Map();
  for (const l of dist.linhas) porHorario.set(l.enviar_em, [...(porHorario.get(l.enviar_em) || []), l.id]);
  let retomadas = 0;
  for (const [enviarEm, ids] of porHorario) {
    for (const parte of em80(ids)) {
      retomadas += (await atualizar(ENVIOS, `id=in.(${parte.join(',')})&status=eq.cancelado&select=id`, { status: 'pendente', motivo_pulado: null, enviar_em: enviarEm })).length;
    }
  }
  return { retomadas, pulados: fora.length, dias: dist.dias, porDia: dist.porDia };
}

/**
 * Andamento EXATO de um lote, contado no banco (a tela de Campanhas lê só as últimas 1.000 mensagens,
 * e um disparo grande passa disso): enviadas, na fila, em pausa, falharam, de fora e quem respondeu.
 */
export async function andamentoDoLote(lote) {
  if (!D.ehUuid(lote)) return null;
  const n = (filtro) => contar(ENVIOS, `lote=eq.${lote}&${filtro}`).then((x) => Number(x) || 0);
  const pausa = encodeURIComponent(MOTIVO_PAUSA);
  const [total, enviadas, naFila, emPausa, falharam, puladas, responderam, agendaram, pararam] = await Promise.all([
    n('select=id'), n('status=eq.enviado'), n('status=eq.pendente'), n(`status=eq.cancelado&motivo_pulado=eq.${pausa}`), n('status=eq.falhou'),
    n('status=eq.pulado'), n('respondido_em=not.is.null'), n('agendou_depois_id=not.is.null'), n('resposta_tipo=eq.parar'),
  ]);
  return { lote, total, enviadas, na_fila: naFila, em_pausa: emPausa, falharam, puladas, canceladas: Math.max(0, total - enviadas - naFila - emPausa - falharam - puladas), responderam, agendaram, pararam };
}
