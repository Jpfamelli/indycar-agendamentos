/* ============================================================================
   Planejamento da Agenda — regras PURAS (sem DOM, sem banco, sem preço).
   Carregado antes do app.js no navegador (window.Planejamento) e importado
   pelos testes no Node (globalThis.Planejamento). Tudo aqui é testável.
   ============================================================================ */
(function (root) {
  'use strict';
  /* Status que já tiveram desfecho (ou não vão acontecer): não ocupam horário. */
  const FINAIS = new Set(['concluido', 'nao_fechou', 'nao_veio', 'cancelado']);
  const ATIVO = (a) => a && !FINAIS.has(a.status);
  /* Endereços dos apps: apps.js (IndyCarApps) manda; sem ele (testes no Node), a produção. */
  const origemDe = (app, reserva) => {
    const A = root.IndyCarApps;
    const u = A && typeof A.url === 'function' ? A.url(app) : null;
    return (u || reserva).replace(/\/+$/, '') + '/';
  };
  const ORIGEM_ATENDIMENTO = origemDe('atendimento', 'https://indycar-atendimento.onrender.com');
  const ORIGEM_CRM = origemDe('crm', 'https://indycar-crm.onrender.com');
  const ORIGEM_COMUNICAR = origemDe('comunicar', 'https://indycar-posvenda.onrender.com');
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  /* Janela de recepção: um consultor recebe um carro a cada 30 min. Dois
     horários que começam a menos de 30 min um do outro disputam a mesma pessoa. */
  const JANELA_MIN = 30;

  const normalizar = (v) => String(v ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]/g, '');
  /** Só os dígitos nacionais (DDD + número), sem o 55 — igual a clientes.telefone_e164. */
  const telefone = (v) => {
    const d = String(v ?? '').replace(/\D/g, '');
    return (d.length === 12 || d.length === 13) && d.startsWith('55') ? d.slice(2) : d;
  };
  const ehUuid = (v) => typeof v === 'string' && UUID_RE.test(v.trim());

  function dia(v, n = 0) {
    const d = new Date(String(v) + 'T12:00:00Z');
    if (!Number.isFinite(d.getTime())) return '';
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  /** Os dias de um período: 'dia' = [v]; 'semana' = seg→dom da semana de v; 'mes' = o mês de v. */
  function periodo(v, modo) {
    const d = new Date(String(v) + 'T12:00:00Z');
    if (!Number.isFinite(d.getTime())) return [];
    if (modo === 'mes') {
      const base = v.slice(0, 7) + '-01';
      const fim = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
      return Array.from({ length: fim }, (_, i) => dia(base, i));
    }
    if (modo === 'semana') {
      const base = dia(v, -((d.getUTCDay() + 6) % 7));
      return Array.from({ length: 7 }, (_, i) => dia(base, i));
    }
    return [v];
  }
  /** Anda um período para frente/trás (o mês anda pelo dia 1, sem pular fevereiro). */
  function andar(v, modo, n) {
    if (modo === 'mes') {
      const d = new Date(v.slice(0, 7) + '-01T12:00:00Z');
      d.setUTCMonth(d.getUTCMonth() + n);
      return d.toISOString().slice(0, 10);
    }
    return dia(v, n * (modo === 'semana' ? 7 : 1));
  }

  /** Mapa nome normalizado -> minutos, a partir da lista de /api/servicos (duracao_min). */
  function tabelaDuracoes(servicos) {
    const m = new Map();
    for (const s of servicos || []) {
      const min = Number(s?.duracao_min);
      if (s?.nome && Number.isFinite(min) && min > 0) m.set(normalizar(s.nome), min);
    }
    return m;
  }
  /** Duração ESTIMADA do serviço (só para organizar o dia; nunca vai para o cliente).
      1º o cadastro de serviços (nome igual ou contido); 2º palavras-chave; 3º 60 min. */
  function duracao(servico, tabela) {
    const s = normalizar(servico);
    if (tabela && s) {
      if (tabela.has(s)) return tabela.get(s);
      let melhor = null;
      for (const [nome, min] of tabela) {
        if (nome.length >= 4 && s.includes(nome) && (!melhor || nome.length > melhor[0].length)) melhor = [nome, min];
      }
      if (melhor) return melhor[1];
    }
    if (/revisaodemotor|embreagem/.test(s)) return 300;
    if (/correia/.test(s)) return 240;
    if (/cambio|suspensao|amortecedor|direcao/.test(s)) return 120;
    if (/freio|pastilha|bico/.test(s)) return 90;
    if (/pneu|balanceamento/.test(s)) return 60;
    if (/oleo|alinhamento/.test(s)) return 45;
    if (/diagnostico|scanner/.test(s)) return 30;
    return 60;
  }
  function minutos(h) {
    const m = /^(\d{1,2}):(\d{2})/.exec(String(h || ''));
    return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null;
  }
  const hhmm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

  /**
   * Possíveis conflitos de um horário: outros agendamentos ATIVOS do mesmo dia
   * que chegam a menos de 30 min. Com consultor escolhido, só os dele contam;
   * sem consultor, só vira conflito quando a recepção lota (>= capacidade).
   */
  function conflitos(lista, atual, capacidade = 1) {
    const ini = minutos(atual?.hora);
    if (ini === null || !atual?.data || !ATIVO(atual)) return [];
    const perto = (lista || []).filter((a) => a.id !== atual.id && a.data === atual.data && ATIVO(a)
      && minutos(a.hora) !== null && Math.abs(minutos(a.hora) - ini) < JANELA_MIN);
    if (atual.consultor_id) {
      const meus = perto.filter((a) => a.consultor_id === atual.consultor_id);
      if (meus.length) return meus;
    }
    return perto.length >= Math.max(1, capacidade) ? perto : [];
  }

  /** Ocupação do dia: quantos horários ativos x vagas de recepção (19 janelas de 30 min x capacidade). */
  function ocupacao(lista, data, capacidade = 1, tabela) {
    const ativos = (lista || []).filter((a) => a.data === data && ATIVO(a));
    const vagas = 19 * Math.max(1, capacidade);
    const carga = ativos.reduce((s, a) => s + duracao(a.servico, tabela), 0);
    return { ativos: ativos.length, vagas, pct: Math.min(100, Math.round(ativos.length / vagas * 100)), cargaMin: carga };
  }

  function filtrar(lista, f = {}) {
    const q = normalizar(f.q);
    const tq = String(f.q || '').replace(/\D/g, '');
    return (lista || []).filter((a) => (!f.inicio || a.data >= f.inicio) && (!f.fim || a.data <= f.fim)
      && (!f.status || a.status === f.status) && (!f.consultor || a.consultor_id === f.consultor)
      && (!f.origem || a.origem === f.origem) && (!f.semTelefone || !telefone(a.telefone))
      && (!f.semConfirmacao || (a.status === 'aguardando' && !a.confirmado && (!a.confirmacao || a.confirmacao.resposta !== 'confirmou')))
      && (!q || [a.cliente_nome, a.placa, a.veiculo, a.servico, a.consultor_nome].some((v) => normalizar(v).includes(q))
        || (tq.length >= 3 && telefone(a.telefone).includes(tq))));
  }

  /** veio = esteve na oficina; fechou = concluído; faltou = não veio. Taxas sobre quem já tem desfecho. */
  function resumo(lista) {
    const l = lista || [];
    const total = l.length;
    const fechou = l.filter((a) => a.status === 'concluido').length;
    const naoFechou = l.filter((a) => a.status === 'nao_fechou').length;
    const faltou = l.filter((a) => a.status === 'nao_veio').length;
    const veio = l.filter((a) => ['concluido', 'nao_fechou', 'compareceu', 'em_atendimento'].includes(a.status)).length;
    const resolvidos = fechou + naoFechou + faltou;
    return {
      total, fechou, naoFechou, faltou, veio,
      pendentes: l.filter(ATIVO).length,
      cancelados: l.filter((a) => a.status === 'cancelado').length,
      taxaFalta: resolvidos ? Math.round(faltou / resolvidos * 100) : 0,
      conversao: veio ? Math.round(fechou / veio * 100) : 0,
    };
  }
  function grupos(lista, campo) {
    const m = new Map();
    for (const a of lista || []) {
      const k = a[campo] || 'Não informado';
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(a);
    }
    return [...m].map(([nome, itens]) => ({ nome, ...resumo(itens) }))
      .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, 'pt-BR'));
  }
  /** CSV para o Excel BR (;), com BOM e proteção contra fórmula (=, +, -, @ no começo). */
  function csv(lista, rotulos = {}) {
    const campo = (v) => '"' + String(v ?? '').replace(/^[=+@\-\t\r]/, "'$&").replace(/"/g, '""') + '"';
    const cab = ['Data', 'Hora', 'Cliente', 'Telefone', 'Carro', 'Placa', 'Serviço', 'Consultor', 'Origem', 'Situação'];
    const linhas = (lista || []).map((a) => [a.data, a.hora, a.cliente_nome, a.telefone, a.veiculo, a.placa, a.servico,
      a.consultor_nome, a.origem, rotulos[a.status] || a.status]);
    return '﻿' + [cab, ...linhas].map((l) => l.map(campo).join(';')).join('\r\n');
  }

  /**
   * Links de saída para o ecossistema (contrato combinado entre os apps):
   *   Atendimento → ?tel=<dígitos>
   *   CRM         → ?cliente=<uuid>&tel=<dígitos>
   *   Comunicar   → ?cliente=<uuid>&tel=<dígitos>
   * Sem telefone nem ficha, o link daquele app não aparece.
   */
  function links(a) {
    const t = telefone(a?.telefone);
    const cid = ehUuid(a?.cliente_id) ? a.cliente_id.trim() : '';
    const q = (pares) => {
      const p = new URLSearchParams();
      for (const [k, v] of pares) if (v) p.set(k, v);
      const s = p.toString();
      return s ? '?' + s : '';
    };
    const out = {};
    /* rodada 21: dentro da Central a conversa abre no app "CRM e Atendimento" (apps.js › passar) */
    const passar = (u) => (root.IndyCarApps && typeof root.IndyCarApps.passar === 'function' ? root.IndyCarApps.passar(u) : u);
    if (t) out.atendimento = passar(ORIGEM_ATENDIMENTO + q([['tel', t]]));
    if (t || cid) {
      out.crm = ORIGEM_CRM + q([['cliente', cid], ['tel', t]]);
      out.comunicar = ORIGEM_COMUNICAR + q([['cliente', cid], ['tel', t]]);
    }
    return out;
  }

  /**
   * Link de ENTRADA (?tel=<dígitos>&cliente=<uuid>&agendamento=<uuid>) vindo do
   * Atendimento, CRM ou Comunicar. Devolve null quando não há nada aproveitável;
   * telefone com menos de 10 dígitos é ignorado (não dá para achar ninguém com ele).
   */
  function lerEntrada(search) {
    const p = new URLSearchParams(search || '');
    const t = telefone(p.get('tel') || p.get('telefone') || '');
    const tel = t.length >= 10 && t.length <= 11 ? t : '';
    const cliente = ehUuid(p.get('cliente') || '') ? p.get('cliente').trim().toLowerCase() : '';
    const agendamento = ehUuid(p.get('agendamento') || '') ? p.get('agendamento').trim().toLowerCase() : '';
    if (!tel && !cliente && !agendamento) return null;
    const novo = p.get('novo') === '1';
    const nome = String(p.get('nome') || '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 80);
    return { tel, cliente, agendamento, novo, nome };
  }
  /** A mesma URL sem os parâmetros de entrada (o telefone não fica na barra nem no histórico). */
  function semEntrada(href) {
    const u = new URL(href);
    for (const k of ['tel', 'telefone', 'cliente', 'agendamento', 'novo', 'nome']) u.searchParams.delete(k);
    return u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : '') + u.hash;
  }

  /* ==========================================================================
     RODADA 4 (14/10/2026)
     ========================================================================== */

  /**
   * Valor digitado → número (o MESMO critério do servidor, dados.js ›
   * valorDeEntrada; o teste confere que os dois concordam). Vazio → null.
   */
  function valorDeTela(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v * 100) / 100 : NaN;
    let t = String(v).replace(/R\$|\s/gi, '').trim();
    if (!t) return null;
    if (!/^[\d.,]+$/.test(t)) return NaN;
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    if ((t.match(/\./g) || []).length > 1) return NaN;
    const n = Number(t);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
  }
  /** 1234.5 → "R$ 1.234,50" (sem depender do Intl do aparelho para os testes). */
  function reais(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return '';
    const [int, dec] = Math.abs(v).toFixed(2).split('.');
    return (v < 0 ? '-' : '') + 'R$ ' + int.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + dec;
  }
  /** Máscara leve do campo de valor: só dígitos, vírgula e ponto; no máximo 2 casas depois da vírgula. */
  function mascaraValor(v) {
    let t = String(v ?? '').replace(/[^\d,.]/g, '');
    const i = t.indexOf(',');
    if (i >= 0) t = t.slice(0, i + 1) + t.slice(i + 1).replace(/[,.]/g, '').slice(0, 2);
    return t.slice(0, 12);
  }

  /**
   * Carga dos próximos dias por consultor (Equipe): { [consultor_id]: [n0, n1, …] }
   * mais a linha 'sem' (sem consultor). Só horários ATIVOS contam.
   */
  function cargaSemana(lista, inicio, dias = 7) {
    const datas = Array.from({ length: dias }, (_, i) => dia(inicio, i));
    const idx = new Map(datas.map((d, i) => [d, i]));
    const out = { datas, sem: Array(dias).fill(0) };
    for (const a of lista || []) {
      if (!ATIVO(a) || !idx.has(a.data)) continue;
      const k = a.consultor_id || 'sem';
      if (!out[k]) out[k] = Array(dias).fill(0);
      out[k][idx.get(a.data)]++;
    }
    return out;
  }

  /**
   * Resiliência: espera antes da próxima tentativa (ms) — cresce até 30 s e o
   * total passa de ~3 min em 9 tentativas: 1, 2, 4, 8, 15, 30, 30, 30, 30 s
   * (+ até 20% de sorteio, para dez abas não baterem todas juntas).
   * null = desistir.
   */
  const ESPERAS = [1000, 2000, 4000, 8000, 15000, 30000, 30000, 30000, 30000];
  function proximaEspera(tentativa, sorteio = 0) {
    const base = ESPERAS[tentativa];
    if (base === undefined) return null;
    return Math.round(base * (1 + Math.max(0, Math.min(1, sorteio)) * 0.2));
  }
  /** Repetir sozinho? Só leitura (GET) e só quando o servidor está fora/acordando ou a rede caiu. */
  function deveRepetir(metodo, status, erroDeRede) {
    if (String(metodo).toUpperCase() !== 'GET') return false;
    return !!erroDeRede || [502, 503, 504].includes(Number(status));
  }
  /** O servidor está fora (Render acordando / caiu)? Vale para decidir a fila do desfecho. */
  const servidorFora = (status) => [502, 503, 504].includes(Number(status));

  /**
   * Filtro rápido do modo recepção: nome, placa ou carro, sem acento; a placa
   * casa sem o hífen ("abc1d23" acha "ABC-1D23").
   */
  function casaRecepcao(a, termo) {
    const q = normalizar(termo);
    if (!q) return true;
    return [a?.cliente_nome, a?.placa, a?.veiculo, a?.servico].some((v) => normalizar(v).includes(q));
  }

  /** Linhas da folha do dia: em ordem de hora, numeradas. */
  function linhasDaFolha(lista) {
    return (lista || []).slice().sort((x, y) => String(x.hora || '').localeCompare(String(y.hora || '')))
      .map((a, i) => ({ n: i + 1, ...a }));
  }

  /**
   * Edição de um agendamento: devolve só os campos que a pessoa MUDOU em relação ao que abriu.
   * O modal fica aberto minutos; se mandasse tudo, um campo velho (situação, hora, confirmação)
   * desfaria o que outra pessoa fez no meio — ex.: o "Chegou" da recepção voltando a "Aguardando".
   * `confirmado` só vai se for diferente do que a pessoa abriu; `avisar_cliente` e `cliente_id` seguem a regra deles.
   */
  function soMudancas(payload, antes) {
    const dig = (t) => String(t ?? '').replace(/[^0-9]/g, '');
    const placa = (t) => String(t ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const txt = (t) => String(t ?? '').trim();
    const igual = {
      telefone: (x, y) => dig(x) === dig(y),
      placa: (x, y) => placa(x) === placa(y),
      consultor_id: (x, y) => (x || null) === (y || null),
      hora: (x, y) => txt(x).slice(0, 5) === txt(y).slice(0, 5),
      data: (x, y) => txt(x).slice(0, 10) === txt(y).slice(0, 10),
    };
    const mudou = (k) => !(igual[k] || ((x, y) => txt(x) === txt(y)))(payload[k], antes?.[k]);
    const saida = {};
    for (const k of ['cliente_nome', 'telefone', 'veiculo', 'placa', 'servico', 'data', 'hora', 'consultor_id', 'origem', 'status', 'observacoes']) {
      if (payload[k] !== undefined && mudou(k)) saida[k] = payload[k];
    }
    if (payload.confirmado !== undefined && Number(payload.confirmado) !== Number(antes?.confirmado || 0)) saida.confirmado = payload.confirmado;
    if (payload.cliente_id && payload.cliente_id !== antes?.cliente_id) saida.cliente_id = payload.cliente_id;
    if (payload.avisar_cliente !== undefined && saida.status !== undefined) saida.avisar_cliente = payload.avisar_cliente;
    return saida;
  }

  /* R17: data e hora com que o NOVO agendamento nasce. Antes era sempre hoje às 09:00, mesmo às 15h (horário que já
     passou, o cartão nascia "atrasado"). Agora: antes das 9h, hoje 09:00; durante o expediente, a próxima meia hora
     cheia com pelo menos 15 min de folga; depois do último horário (17h30) ou domingo, o próximo dia aberto às 09:00.
     agora = { data:'YYYY-MM-DD', min: minutos desde a meia-noite }. */
  function inicioDoNovo(agora, { abre = 8 * 60, fecha = 17 * 60 + 30, padrao = 9 * 60, diasAbertos = [1, 2, 3, 4, 5, 6] } = {}) {
    const aberto = (iso) => diasAbertos.includes(new Date(iso + 'T12:00:00Z').getUTCDay());
    const proximoAberto = (iso) => { let d = dia(iso, 1); for (let i = 0; i < 7 && !aberto(d); i++) d = dia(d, 1); return d; };
    const min = Number(agora && agora.min);
    if (!agora || !agora.data || !Number.isFinite(min)) return { data: agora?.data || '', hora: hhmm(padrao) };
    if (!aberto(agora.data)) return { data: proximoAberto(agora.data), hora: hhmm(padrao) };
    if (min < padrao - 15) return { data: agora.data, hora: hhmm(padrao) };
    const prox = Math.max(abre, Math.ceil((min + 15) / 30) * 30);
    if (prox > fecha) return { data: proximoAberto(agora.data), hora: hhmm(padrao) };
    return { data: agora.data, hora: hhmm(prox) };
  }
  /** O horário escolhido já passou? (só hoje; folga de 10 min para quem marca quem acabou de chegar) */
  function horarioJaPassou(data, hora, agora, folga = 10) {
    if (!data || !hora || !agora || !agora.data) return false;
    if (data < agora.data) return true;
    if (data > agora.data) return false;
    const m = minutos(hora);
    return Number.isFinite(m) && m < Number(agora.min) - folga;
  }

  /* R19 · Quadro no celular: as meias horas VAZIAS que já passaram viram uma faixa só ("08:00 às 12:30, nada marcado").
     No celular a grade de hoje tinha 19 linhas e a hora de agora ficava uns 800 px abaixo: ninguém marca no passado.
     slots = [minutos]; ocupado(t) diz se a linha tem cartão ou continuação de serviço; agoraMin = minutos de agora.
     Só recolhe o que termina antes de agora e só quando são `minimo` linhas seguidas ou mais. */
  function recolherPassado(slots, ocupado, agoraMin, { passo = 30, minimo = 2 } = {}) {
    const saida = []; let faixa = null;
    const fechar = () => {
      if (!faixa) return;
      if (faixa.ts.length >= minimo) saida.push({ tipo: 'faixa', de: faixa.ts[0], ate: faixa.ts[faixa.ts.length - 1] + passo, n: faixa.ts.length });
      else for (const t of faixa.ts) saida.push({ tipo: 'linha', t });
      faixa = null;
    };
    for (const t of slots || []) {
      const passou = Number.isFinite(agoraMin) && t + passo <= agoraMin;
      if (passou && !(ocupado && ocupado(t))) { if (!faixa) faixa = { ts: [] }; faixa.ts.push(t); }
      else { fechar(); saida.push({ tipo: 'linha', t }); }
    }
    fechar();
    return saida;
  }
  /* R19 · Remarcar: para onde o botão vai levar. null quando falta dia ou hora, ou quando é o mesmo horário de agora
     (aí o botão segue dizendo só "Remarcar"). */
  function destinoDoRemarcar(atual, novo) {
    const data = String((novo && novo.data) || ''), hora = String((novo && novo.hora) || '').slice(0, 5);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !/^\d{2}:\d{2}$/.test(hora)) return null;
    if (atual && data === atual.data && hora === String(atual.hora || '').slice(0, 5)) return null;
    return { data, hora };
  }
  /* R19 · Início: as próximas vagas (saída de /horarios-livres), sem repetir e no máximo `max`. */
  function vagasDoEncaixe(sugestoes, max = 3) {
    const vistos = new Set(), saida = [];
    for (const s of sugestoes || []) {
      if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(String(s.data)) || !/^\d{2}:\d{2}/.test(String(s.hora))) continue;
      const k = s.data + ' ' + String(s.hora).slice(0, 5);
      if (vistos.has(k)) continue;
      vistos.add(k);
      saida.push({ data: s.data, hora: String(s.hora).slice(0, 5) });
      if (saida.length >= max) break;
    }
    return saida;
  }

  root.Planejamento = Object.freeze({
    FINAIS, JANELA_MIN, normalizar, telefone, ehUuid, dia, periodo, andar, tabelaDuracoes, duracao, minutos, hhmm,
    conflitos, ocupacao, filtrar, resumo, grupos, csv, links, lerEntrada, semEntrada,
    valorDeTela, reais, mascaraValor, cargaSemana, proximaEspera, deveRepetir, servidorFora, casaRecepcao, linhasDaFolha, soMudancas,
    inicioDoNovo, horarioJaPassou, recolherPassado, destinoDoRemarcar, vagasDoEncaixe,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
