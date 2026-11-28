/* ============================ IndyCar Agendamentos — App ============================ */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---- ícones (SVG inline) ----------------------------------------------------
const I = {
  user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.5 2.8.6a2 2 0 0 1 1.7 2z"/>',
  car:'<path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11M5 11h14a2 2 0 0 1 2 2v4h-2M5 11a2 2 0 0 0-2 2v4h2m0 0h14m-12 0a2 2 0 1 1-4 0m16 0a2 2 0 1 1-4 0"/>',
  pin:'<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  play:'<path d="M5 3l14 9-14 9V3z"/>',
  flag:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
  edit:'<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/>',
  trash:'<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  search:'<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>',
  wa:'<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.2-5.6A8.4 8.4 0 1 1 21 11.5z"/>',
  send:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
  money:'<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
  bot:'<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V4M8 4h8"/><circle cx="9" cy="13" r="1"/><circle cx="15" cy="13" r="1"/><path d="M9 17h6"/>',
  chave:'<path d="M14.7 6.3a4 4 0 0 1-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 1 5.4-5.4l-2.6 2.6"/>',
  cadeado:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  loja:'<path d="M3 9l1.6-5h14.8L21 9M3 9h18v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
  relogio:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  copiar:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  bolo:'<path d="M3 21h18M4 21v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6M6 13V9h12v4M12 9V6"/><path d="M12 3c-.8 1 .8 2 0 3"/>',
  imprimir:'<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>',
  sino_off:'<path d="M13.7 21a2 2 0 0 1-3.4 0M18.6 13A17.9 17.9 0 0 1 18 8M6.3 6.3A6 6 0 0 0 6 8c0 7-3 9-3 9h14M18 8a6 6 0 0 0-9.3-5M1 1l22 22"/>',
  alerta:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
};
const svg = (p, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24">${p}</svg>`;

// ---- estado -----------------------------------------------------------------
/* Marca da versão (igual à de /api/versao no server.js): confere o deploy. */
const VERSAO_APP = '2026-10-16-r5';
const state = { route:'inicio', empresa:{}, consultores:[] };
/* RODADA 5 (preparação da Central): a raiz DESTE app ("/" sozinho, "/agenda/" sob a
   Central). Todo fetch e todo link interno sai daqui — nada mais começa com "/". */
const RAIZ = window.IndyCarApps ? IndyCarApps.raiz() : '/';
/* rodada 21: conversa e orçamento saem apontando para dentro do app "CRM e Atendimento" (apps.js › passar) */
const urlDoApp = (app, caminho) => (window.IndyCarApps ? IndyCarApps.passar(IndyCarApps.url(app, caminho)) : null);
/* LINK DE ENTRADA do ecossistema: o Atendimento, o CRM e o Comunicar abrem a
   Agenda com ?tel=<dígitos> (às vezes &cliente=<uuid>). Lido UMA vez aqui e
   tirado da barra de endereço na hora — o telefone não fica no histórico do
   navegador nem num print. Fica só na memória até o login terminar. */
state.entrada = window.Planejamento ? Planejamento.lerEntrada(location.search) : null;
if (window.Planejamento && /[?&](tel|telefone|cliente|agendamento)=/.test(location.search)) {
  try { history.replaceState(history.state, '', Planejamento.semEntrada(location.href)); } catch { /* navegador antigo */ }
}

// ---- API --------------------------------------------------------------------
/* Sessão do Supabase Auth — a mesma conta do CRM e do Atendimento. */
let sb = null, CONFIG = null;

/* Cabeçalhos com o token do login. Falha aqui, com aviso claro, em vez de
   mandar sem credencial e levar 401 do servidor. */
async function authCabecalhos() {
  const cab = { 'Content-Type':'application/json' };
  if (!sb) return cab;
  const { data } = await sb.auth.getSession();
  const t = data?.session?.access_token;
  if (!t) throw new Error('Sua sessão expirou. Entre de novo para continuar.');
  cab.Authorization = `Bearer ${t}`;
  return cab;
}

/* ---------------------------------------------------------------------------
   RESILIÊNCIA (rodada 4) — o servidor fora do ar não vira erro cru na tela.
   · GET que esbarra em 502/503/504 (o Render reiniciando ou acordando) ou na
     rede caindo é REPETIDO sozinho, com espera crescente (1 s, 2 s, 4 s… até
     ~3 min no total — planejamento.js › proximaEspera), e a faixa "O sistema
     está acordando, tentando de novo…" aparece enquanto isso. Voltou → recado.
   · Gravação (POST/PUT/PATCH/DELETE) NÃO é repetida às cegas: devolve um erro
     claro, e o desfecho do cartão vai para a fila do aparelho (enviarFila).
   · Cada pedido tem teto de 25 s: conexão pendurada vira "sem resposta". */
const TEMPO_MAX_PEDIDO = 25_000;
let _esperandoServidor = 0;
function faixaAcordando(tentativa) {
  const f = $('#faixaAcordando'); if (!f) return;
  f.hidden = _esperandoServidor <= 0;
  if (!f.hidden) $('.faixa-txt', f).textContent = navigator.onLine === false
    ? 'Sem internet. Assim que a conexão voltar eu continuo de onde parou…'
    : `O sistema está acordando, tentando de novo… (tentativa ${tentativa})`;
}
/** Espera `ms`, mas acorda antes se a internet voltar (não faz ninguém esperar à toa). */
function dormir(ms) {
  return new Promise((ok) => {
    const fim = () => { clearTimeout(t); window.removeEventListener('online', fim); ok(); };
    const t = setTimeout(fim, ms);
    window.addEventListener('online', fim);
  });
}
async function pedirComTempo(url, opt) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const t = ctl ? setTimeout(() => ctl.abort(), TEMPO_MAX_PEDIDO) : null;
  try { return await fetch(url, ctl ? { ...opt, signal: ctl.signal } : opt); }
  finally { if (t) clearTimeout(t); }
}
const ERRO_SEM_REDE = 'Sem conexão com o servidor. Confira a internet e tente de novo.';
const ERRO_FORA = 'O sistema está reiniciando e não conseguiu salvar agora. Nada se perdeu, tente de novo em alguns segundos.';
/* rodada 13B: numa LEITURA não tem o que salvar; o recado dizia "não conseguiu salvar" ao abrir uma tela */
const ERRO_FORA_LER = 'O sistema está reiniciando e não conseguiu carregar agora. Tente de novo em alguns segundos.';

async function api(method, path, body, o = {}) {
  let tentativa = 0, esperou = false, r;
  try {
    for (;;) {
      const opt = { method, headers: await authCabecalhos() };     // token novo a cada volta (pode ter renovado)
      if (body) opt.body = JSON.stringify(body);
      let caiu = false;
      try { r = await pedirComTempo(RAIZ + 'api' + path, opt); } catch { caiu = true; r = null; }
      if (o.repetir !== false && P.deveRepetir(method, r?.status, caiu)) {
        const espera = P.proximaEspera(tentativa, Math.random());
        if (espera !== null) {
          tentativa++;
          if (!esperou) { esperou = true; _esperandoServidor++; }
          faixaAcordando(tentativa);
          await dormir(espera);
          continue;
        }
      }
      if (caiu) throw new TypeError(ERRO_SEM_REDE);              // TypeError = "sem rede" para a fila do desfecho
      break;
    }
  } finally {
    if (esperou) { _esperandoServidor--; faixaAcordando(tentativa); }
  }
  if (esperou && r?.ok && _esperandoServidor === 0) toast('O sistema voltou, tudo certo de novo ✅');
  if (P.servidorFora(r.status)) throw Object.assign(new Error(method === 'GET' ? ERRO_FORA_LER : ERRO_FORA), { status: r.status, fora: true });
  const data = await r.json().catch(() => ({}));
  /* Sessão (padrão comum, item 9): desativado no meio do uso → volta ao login
     com o aviso; falta o código das duas etapas → pede o código; sem a Agenda
     nos apps → tela "você não tem acesso". O servidor confere em toda rota. */
  if (r.status === 401 && data.codigo === 'mfa_pendente' && typeof contaExigirMfa === 'function') {
    contaExigirMfa().then((ok) => { if (ok) location.reload(); });
    throw Object.assign(new Error(data.erro), { parar: true, codigo: data.codigo });
  }
  if (r.status === 401) { mostrarLogin('Sua sessão expirou. Entre de novo. O que você estava digitando ficou guardado.'); throw Object.assign(new Error('Sessão expirada'), { parar: true }); }
  if (r.status === 403 && data.codigo === 'desativado') {
    try { await sb?.auth?.signOut(); } catch { /* sai mesmo assim */ }
    mostrarLogin(data.erro || 'Seu acesso foi desativado.');
    throw Object.assign(new Error(data.erro), { parar: true, codigo: data.codigo });
  }
  if (r.status === 403 && data.codigo === 'sem_acesso_app' && typeof contaTelaSemAcesso === 'function') {
    contaTelaSemAcesso(state.perfil);
    throw Object.assign(new Error(data.erro), { parar: true, codigo: data.codigo });
  }
  if (!r.ok) { const e = new Error(data.erro || 'Erro na requisição'); e.status = r.status; e.codigo = data.codigo; throw e; }
  // gravou alguma coisa: o painel guardado do Início deixa de valer
  if (method !== 'GET') { esquecerCacheInicio(); _contagensEm = 0; }
  return data;
}

// ---- utilidades -------------------------------------------------------------
/* Recado no pé da tela. opts.acao = { rotulo, fn } vira um botão (ex.: Desfazer):
   com ação o recado dura mais e aceita clique. Um recado novo SUBSTITUI o
   anterior — antes o timer do antigo apagava o novo no meio da leitura. */
let _toastTimer = null;
function toast(msg, type = 'ok', opts = {}) {
  const t = $('#toast');
  /* Fechado, o botão de ação é DESLIGADO. O recado some só no visual (opacidade):
     sem isto, um Tab + Enter desfazia um desfecho antigo sem ninguém ver. */
  const fechar = () => {
    clearTimeout(_toastTimer); t.classList.remove('show');
    $$('.toast-acao', t).forEach((b) => { b.disabled = true; });
  };
  // rodada 5: mais de uma ação no mesmo recado (ex.: "Remarcar" e "Ver espera")
  const acoes = Array.isArray(opts.acoes) ? opts.acoes.filter(Boolean) : (opts.acao ? [opts.acao] : []);
  if (acoes.length) opts = { ...opts, acao: acoes[0] };
  clearTimeout(_toastTimer);
  t.className = 'toast';
  t.textContent = '';
  // erro é anunciado na hora pelo leitor de tela (alert); recado comum espera a vez (status)
  t.setAttribute('role', type === 'err' ? 'alert' : 'status');
  t.setAttribute('aria-live', type === 'err' ? 'assertive' : 'polite');
  const ico = document.createElement('span');
  ico.className = 'toast-ico'; ico.textContent = type === 'err' ? '✕' : '✓';
  const txt = document.createElement('span');
  txt.className = 'toast-msg'; txt.textContent = msg;        // textContent: nome de cliente nunca vira HTML
  t.append(ico, txt);
  for (const [i, acao] of acoes.entries()) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'toast-acao' + (i ? ' secundaria' : ''); b.textContent = acao.rotulo;
    let usada = false;
    b.addEventListener('click', async () => {
      if (usada) return;                                       // clique duplo não desfaz duas vezes
      usada = true; fechar();
      try { await acao.fn(); } catch (e) { toast(e.message, 'err'); }
    });
    t.append(b);
  }
  const dur = opts.duracao || (opts.acao ? 8000 : type === 'err' ? 4500 : 2800);
  const barra = document.createElement('i');
  barra.className = 'toast-barra'; barra.style.animationDuration = dur + 'ms';
  t.append(barra);
  void t.offsetWidth;                                         // reinicia a animação da barra
  t.className = `toast show ${type}${opts.acao ? ' com-acao' : ''}`;
  _toastTimer = setTimeout(fechar, dur);
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** Duas letras para o círculo do avatar (rodapé da lateral e lista da equipe). */
const iniciais = (nome) => String(nome || '').trim().split(/\s+/).filter(Boolean)
  .slice(0, 2).map(x => x[0].toUpperCase()).join('');
function dataExtenso(iso) {
  const d = new Date(iso + 'T12:00:00');
  return cap(d.toLocaleDateString('pt-BR',{weekday:'long'})) + ', ' +
         d.getDate() + ' de ' + d.toLocaleDateString('pt-BR',{month:'long'}) + ' de ' + d.getFullYear();   // 'Sexta-feira, 20 de novembro de 2026' (antes 'De Novembro De')
}
const dataBR = (iso) => { if(!iso) return ''; const [a,m,d]=iso.split('-'); return `${d}/${m}/${a}`; };
/* Data de hoje no fuso da OFICINA. toISOString é UTC: das 21h em diante ele já
   devolve amanhã, e o modal de novo agendamento nascia com o dia errado. */
const hojeSP = () => new Intl.DateTimeFormat('en-CA',
  { timeZone:'America/Sao_Paulo', year:'numeric', month:'2-digit', day:'2-digit' }).format(new Date());
// O Postgres devolve timestamptz em UTC ('...T12:34:56+00:00'). Sem converter,
// a tela mostraria 3 horas adiantado e em formato ilegível.
const dataHoraBR = (ts) => { if(!ts) return '';
  const d = new Date(ts); if (isNaN(d)) return String(ts);
  return d.toLocaleString('pt-BR', { timeZone:'America/Sao_Paulo', dateStyle:'short', timeStyle:'short' }); };
const STATUS_LABEL = { aguardando:'Aguardando', confirmado:'Confirmado', em_atendimento:'Em atendimento',
  compareceu:'Compareceu', nao_veio:'Não veio', concluido:'Concluído', nao_fechou:'Não fechou',
  cancelado:'Cancelado' };

/* Os endereços dos outros apps moram em apps.js (IndyCarApps); a Central troca por caminhos relativos. */
const ICO_PATIO_APP = '<path d="M3 21V9l9-6 9 6v12"/><path d="M7 21v-6h10v6"/><path d="M9 18h6"/>';

/* Horário real da oficina: seg–sáb, 8h às 17h30. Fora disso a tela AVISA ao
   marcar (sem bloquear — o dono pode abrir exceção). */
const EXPEDIENTE = { diasAbertos:[1, 2, 3, 4, 5, 6], abre:8 * 60, fecha:17 * 60 + 30 };
function foraDoExpediente(dataIso, hora) {
  if (!dataIso || !hora) return null;                 // campo vazio não é "fora do expediente"
  const d = new Date(`${dataIso}T12:00:00Z`);
  const [h, m] = String(hora).split(':').map(Number);
  if (Number.isNaN(d.getTime()) || Number.isNaN(h)) return null;
  if (!EXPEDIENTE.diasAbertos.includes(d.getUTCDay())) return 'Domingo a oficina não abre.';
  const min = h * 60 + (m || 0);
  if (min < EXPEDIENTE.abre || min > EXPEDIENTE.fecha) return 'Fora do expediente (seg–sáb, 8h às 17h30).';
  return null;
}

/** Máscara leve de telefone: só dígitos → "(12) 99999-9999". Não trava o que a pessoa digita. */
function mascaraTelefone(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);  // 55 na frente: tira, o servidor repõe
  d = d.slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
const telefoneOk = (v) => { const d = String(v || '').replace(/\D/g, ''); return !d || (d.length >= 10 && d.length <= 13); };
/** Liga a máscara num campo (e mantém o cursor no fim, onde a pessoa está digitando). */
function ligarMascaraTelefone(input) {
  if (!input) return;
  input.addEventListener('input', () => { input.value = mascaraTelefone(input.value); });
  if (input.value) input.value = mascaraTelefone(input.value);
}
/** Link tel: com DDI (o celular abre o discador). */
const linkTel = (t) => { let d = String(t || '').replace(/\D/g, ''); if (d && d.length <= 11) d = '55' + d; return d ? `tel:+${d}` : ''; };
/** Máscara do aniversário: dígitos → DD/MM ou DD/MM/AAAA. */
function mascaraAniversario(v) {
  const d = String(v || '').replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}
/** Quantos dias faltam para o aniversário (0 = hoje; null sem data). Ignora o ano. */
function diasParaAniversario(nascIso, hojeIso) {
  const m = String(nascIso || '').match(/^\d{4}-(\d{2})-(\d{2})/);
  if (!m) return null;
  const ano = +hojeIso.slice(0, 4);
  let prox = Date.UTC(ano, +m[1] - 1, +m[2]);
  const hoje = Date.parse(hojeIso + 'T00:00:00Z');
  if (prox < hoje) prox = Date.UTC(ano + 1, +m[1] - 1, +m[2]);
  return Math.round((prox - hoje) / 86400000);
}

/* Selo do lembrete que o COMUNICAR mandou (posvenda_envios, tipo 'lembrete').
   O servidor anexa `lembrete` {status, resposta} só a quem ainda não tem desfecho. */
function seloLembrete(a) {
  const l = a?.lembrete;
  if (!l) return '';
  const r = l.resposta;
  // o que o cliente escreveu vai no title (esc: texto do cliente nunca vira HTML)
  const disse = l.texto ? `: “${esc(l.texto)}”` : '';
  if (r === 'positiva') return `<span class="badge-pill bp-green" title="O cliente confirmou pelo WhatsApp${disse}">respondeu 👍</span>`;
  if (r === 'negativa') return `<span class="badge-pill bp-orange" title="O cliente disse que não vem${disse}">respondeu 👎</span>`;
  if (r === 'parar')    return `<span class="badge-pill bp-red" title="Pediu para não receber mensagens${disse}">pediu p/ parar 🔕</span>`;
  if (r === 'neutra')   return `<span class="badge-pill bp-blue" title="O cliente respondeu ao lembrete${disse}">respondeu</span>`;
  if (['enviado', 'entregue', 'lido', 'respondido'].includes(l.status)) return `<span class="badge-pill bp-blue" title="Lembrete enviado pelo Comunicar">lembrete enviado</span>`;
  if (['pendente', 'agendado', 'fila'].includes(l.status)) return `<span class="badge-pill bp-gray" title="Lembrete na fila do Comunicar">lembrete na fila</span>`;
  if (l.status === 'falhou') return `<span class="badge-pill bp-red" title="O Comunicar não conseguiu enviar">lembrete falhou</span>`;
  return '';
}

/* RODADA 5: o que o cliente respondeu pelo LINK de confirmação (ag_confirmacoes). O
   servidor anexa `confirmacao` {resposta, respondido_em, enviado_em} a quem ainda não tem desfecho. */
function seloConfirmacao(a) {
  const c = a?.confirmacao;
  if (!c) return '';
  const quando = c.respondido_em ? ' em ' + dataHoraBR(c.respondido_em) : '';
  if (c.resposta === 'confirmou') return `<span class="badge-pill bp-ok-link" title="O cliente confirmou pelo link${esc(quando)}">✓ confirmou pelo link</span>`;
  if (c.resposta === 'remarcar') return `<span class="badge-pill bp-orange" title="O cliente pediu para remarcar${esc(quando)}, já virou tarefa">quer remarcar</span>`;
  if (c.resposta === 'nao_vem') return `<span class="badge-pill bp-red" title="O cliente avisou que não vem${esc(quando)}, já virou tarefa">avisou que não vem</span>`;
  return `<span class="badge-pill bp-gray" title="Link de confirmação enviado em ${esc(dataHoraBR(c.enviado_em))}, sem resposta ainda">pedido de confirmação enviado</span>`;
}

/* O que dizer depois de marcar "Não veio" — a VERDADE sobre o aviso automático.
   Antes o painel dizia "delegado à IA" com a mensagem falhando por trás. */
function recadoDeAusencia(r) {
  const av = r?.aviso_ausencia;
  if (!av) return 'Marcado como "Não veio" (sem telefone, nenhum aviso enviado)';
  if (av.repetido) return 'Já estava marcado: o aviso automático foi enviado antes, não reenviei';
  if (av.ok) return 'Não veio: aviso automático enviado no WhatsApp do cliente ✅';
  // 16/10: o WhatsApp não respondeu a tempo depois do pedido — pode ter chegado; não reenviar no escuro
  if (av.semConfirmacao) return 'Marquei "Não veio". O WhatsApp não respondeu a tempo e não sabemos se o aviso chegou. Confira na conversa do cliente antes de mandar de novo.';
  return 'Marquei "Não veio", mas o aviso NÃO saiu: ' + (av.erro || 'falha no envio') + '. Toque de novo para tentar outra vez.';
}
// Origens aceitas pelo banco compartilhado. Faltar uma aqui fazia o formulário
// reescrever a origem do cliente em silêncio ao salvar.
const ORIGENS = ['Google','Indicação','Instagram','Facebook','WhatsApp','Passagem','Telefone','Orgânico','Orçador'];
// Papéis da tabela `perfis` (compartilhada com o CRM e o Atendimento).
// 'agenda' = só marca presença aqui na Agenda; não entra nos outros sistemas.
const PAPEL_LABEL = { admin:'Administrador', gestor:'Gestor', atendente:'Atendente',
  agenda:'Só presença (agenda)' };
// Como a janela de agendamento grava os dias — a tela mostra por extenso.
const DIAS_LABEL = { 'seg-sex':'Segunda a sexta', 'sabado':'Sábado', 'domingo':'Domingo',
  'seg-sab':'Segunda a sábado', 'todos':'Todos os dias' };

/* ---------------------------------------------------------------------------
   TEMPO — sempre no fuso da OFICINA (America/Sao_Paulo), nunca no do aparelho.
   --------------------------------------------------------------------------- */
let _agoraMemo = null, _agoraMemoEm = 0;
/** { data:'YYYY-MM-DD', hm:'HH:MM', min: minutos desde a meia-noite }. Guarda por 5s:
    uma lista de 40 cartões não precisa montar 40 formatadores de data. */
function agoraSP() {
  const t = Date.now();
  if (_agoraMemo && t - _agoraMemoEm < 5000) return _agoraMemo;
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone:'America/Sao_Paulo', year:'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', hour12:false,
  }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const hh = p.hour === '24' ? '00' : p.hour;             // alguns motores dão 24 à meia-noite
  _agoraMemoEm = t;
  return (_agoraMemo = { data:`${p.year}-${p.month}-${p.day}`, hm:`${hh}:${p.minute}`,
                         min:(+hh) * 60 + (+p.minute) });
}
/** Dias corridos entre duas datas ISO (ao meio-dia UTC: horário de verão não atrapalha). */
const diasEntre = (deIso, ateIso) =>
  Math.round((Date.parse(ateIso + 'T12:00:00Z') - Date.parse(deIso + 'T12:00:00Z')) / 86400000);
const DIA_CURTO = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
/** Hoje · Amanhã · Ontem · "sex 19/09" (com o ano só quando não for o atual). */
function rotuloDia(iso, hojeIso) {
  if (!iso) return '';
  const n = diasEntre(hojeIso, iso);
  if (n === 0) return 'Hoje';
  if (n === 1) return 'Amanhã';
  if (n === -1) return 'Ontem';
  const [a, m, d] = iso.split('-');
  const sem = DIA_CURTO[new Date(iso + 'T12:00:00Z').getUTCDay()];
  return `${sem} ${d}/${m}` + (a !== hojeIso.slice(0, 4) ? `/${a.slice(2)}` : '');
}
/** "em 2 h", "agora", "atrasado 40 min"… Só para quem ainda NÃO tem desfecho. */
function quandoRel(a, agora) {
  if (!['aguardando', 'confirmado'].includes(a.status) || a.compareceu === 1) return null;
  const n = diasEntre(agora.data, a.data);
  if (n > 1)  return { txt:`em ${n} dias`, tom:'' };
  if (n === 1) return { txt:'amanhã', tom:'breve' };
  if (n < 0)  return { txt: n === -1 ? 'era ontem' : `há ${-n} dias`, tom:'atrasado' };
  const [h, m] = String(a.hora || '').split(':').map(Number);
  if (Number.isNaN(h)) return null;
  const dif = h * 60 + (m || 0) - agora.min;
  if (dif > 90)   return { txt:`em ${Math.round(dif / 60)} h`, tom:'breve' };
  if (dif > 10)   return { txt:`em ${dif} min`, tom:'agora' };
  if (dif >= -10) return { txt:'agora', tom:'agora' };
  if (dif > -90)  return { txt:`atrasado ${-dif} min`, tom:'atrasado' };
  return { txt:`atrasado ${Math.round(-dif / 60)} h`, tom:'atrasado' };
}
/** Mesma ordem do servidor (dados.js › ordenarPorProximidade): o que está mais
    perto de acontecer primeiro; depois o que já passou, do mais novo ao mais velho. */
function porProximidade(lista, agora) {
  const chave = (a) => `${a.data} ${String(a.hora || '').slice(0, 5)}`;
  const corte = `${agora.data} ${agora.hm}`;
  const proximos = [], passados = [];
  for (const a of lista) (chave(a) >= corte ? proximos : passados).push(a);
  proximos.sort((x, y) => chave(x).localeCompare(chave(y)));
  passados.sort((x, y) => chave(y).localeCompare(chave(x)));
  return [...proximos.map(a => ({ ...a, secao:'proximos' })), ...passados.map(a => ({ ...a, secao:'passados' }))];
}

// ============================================================================
// CARD DE AGENDAMENTO
// ============================================================================
/* UM selo por cartão (antes eram dois empilhados: "Confirmado" + "Compareceu").
   Mesma precedência do grupoDoDia: o status vivo manda antes do bit compareceu. */
function seloDoCartao(a) {
  const vivo = ['aguardando', 'confirmado'].includes(a.status) && a.compareceu !== 1;
  if (vivo) return (a.confirmado || a.status === 'confirmado')
    ? ['bp-green', 'Confirmado'] : ['bp-orange', 'Aguardando'];
  if (a.status === 'concluido')      return ['bp-purple', 'Concluído'];
  if (a.status === 'nao_fechou')     return ['bp-orange', 'Não fechou'];
  if (a.status === 'em_atendimento') return ['bp-blue', 'Em atendimento'];
  // status explícito ANTES do bit compareceu, que pode ter ficado velho
  if (a.status === 'cancelado')      return ['bp-gray', 'Cancelado'];
  if (a.status === 'nao_veio')       return ['bp-red', 'Não veio'];
  if (a.status === 'compareceu' || a.compareceu === 1) return ['bp-blue', 'Compareceu'];
  if (a.compareceu === 0)            return ['bp-red', 'Não veio'];
  return ['bp-gray', STATUS_LABEL[a.status] || 'Sem situação'];
}

/* Miolo comum aos dois cartões (o do painel e o do modo presença): canhoto com a
   hora, quem é, o selo e os dados. Só os botões mudam de um para o outro. */
function corpoDoCartao(a, agora, botoes) {
  const veic = a.veiculo ? `${esc(a.veiculo)}${a.placa ? ` (${esc(a.placa)})` : ''}` : (a.placa ? `(${esc(a.placa)})` : '');
  const rel = quandoRel(a, agora);
  const [seloCls, seloTxt] = seloDoCartao(a);
  return `
  <article class="appt s-${esc(a.status)}${rel && rel.tom === 'atrasado' ? ' is-atrasado' : ''}"
           data-id="${esc(a.id)}" data-status="${esc(a.status)}" data-nome="${esc(a.cliente_nome)}" data-tel="${esc(a.telefone || '')}" data-veic="${esc(a.veiculo || '')}" data-placa="${esc(a.placa || '')}"${/^\s*PR[ÉE]-?\s*AGENDAMENTO/i.test(a.observacoes || '') ? ' data-pre="1"' : ''}>
    <div class="appt-when">
      <span class="appt-hora">${esc(a.hora)}</span>
      <span class="appt-dia${a.data === agora.data ? ' hoje' : ''}">${esc(rotuloDia(a.data, agora.data))}</span>
    </div>
    <div class="appt-body">
      <div class="appt-head">
        <div class="appt-quem">
          <h3 class="appt-nome">${esc(a.cliente_nome)}</h3>
          <p class="appt-servico">${esc(a.servico)}</p>
        </div>
        <div class="appt-badges">
          ${rel ? `<span class="quando ${rel.tom}">${esc(rel.txt)}</span>` : ''}
          ${seloConfirmacao(a)}
          ${seloLembrete(a)}
          ${!a.telefone && !emPresenca() ? '<span class="badge-pill bp-gray sem-tel" title="Sem telefone não recebe lembrete nem pós-venda, edite e use “Achar pelo nome”">sem telefone</span>' : ''}
          <span class="badge-pill ${seloCls}">${esc(seloTxt)}</span>
        </div>
      </div>
      <div class="appt-meta">
        ${veic ? `<span>${svg(I.car)} ${veic}</span>` : ''}
        ${a.telefone ? `<span class="tel">${svg(I.phone)} <a href="${esc(linkTel(a.telefone))}" title="Ligar">${esc(mascaraTelefone(a.telefone) || a.telefone)}</a>
            <button type="button" class="copiar" data-copiar="${esc(a.telefone)}" title="Copiar telefone" aria-label="Copiar telefone de ${esc(a.cliente_nome)}">${svg(I.copiar)}</button></span>` : ''}
        ${a.origem ? `<span>${svg(I.pin)} ${esc(a.origem)}</span>` : ''}
        ${a.consultor_nome ? `<span>${svg(I.user)} ${esc(a.consultor_nome)}</span>` : ''}
        ${a.status === 'nao_veio' && window.R7 ? R7.faltaHtml(a, R7.linkDeReagendar(a)) : ''}
      </div>
    </div>
    <div class="appt-actions">${botoes}</div>
  </article>`;
}

/* Atalho para a conversa do cliente no Atendimento (abre em outra aba). Só com
   telefone — sem ele o Atendimento não tem como achar a conversa. */
function linkConversa(a) {
  const l = window.Planejamento ? Planejamento.links(a) : {};
  return l.atendimento ? `<a class="act ico" href="${esc(l.atendimento)}" target="_blank" rel="noopener"
      title="Abrir a conversa em CRM e Atendimento" aria-label="Abrir a conversa de ${esc(a.cliente_nome)} em CRM e Atendimento">${svg(I.wa)}</a>` : '';
}

/* Os três desfechos de uma visita (pedido do dono), sempre na mesma ordem:
     Veio e fechou     → status 'concluido'  → CRM: lead Concluído (com o valor) e funil "Serviço concluído"
     Não veio          → status 'nao_veio'   → CRM: volta para Contato + aviso de ausência no WhatsApp
     Veio e não fechou → status 'nao_fechou' → CRM: Não fechou
   Quem recebe um desfecho de VISITA sai do Início — o lugar dele passa a ser o CRM.
   (O 2º argumento de .map é o índice, um número: por isso o teste de
   tipo abaixo, que deixa os .map(appointmentCard) funcionando.) */
function appointmentCard(a, opts) {
  const o = (opts && typeof opts === 'object') ? opts : {};
  return corpoDoCartao(a, o.agora || agoraSP(), `
        ${o.comChegada ? `<button class="act chegou-dia" type="button" data-act="compareceu">${svg(I.check)} Chegou</button>` : ''}
        <button class="act green solido" data-act="concluido"
                title="Veio e fez o serviço: sai do Início e vai para o funil como Concluído">${svg(I.check)} Veio e fechou</button>
        <button class="act red" data-act="nao_veio">${svg(I.x)} Não veio</button>
        <button class="act orange" data-act="nao_fechou"
                title="Veio, mas não fechou o serviço: vai para o funil como Não fechou">${svg(I.flag)} Veio e não fechou</button>
        <span class="act-fim">
        ${podePedirConfirmacao(a) ? `<button class="act ico pedir-conf" data-act="confirmar" title="Pedir confirmação ao cliente (link pelo WhatsApp)" aria-label="Pedir confirmação de ${esc(a.cliente_nome)}">${svg(I.check)}</button>` : ''}
        ${linkConversa(a)}
        <button class="act ico" data-act="remarcar" title="Remarcar (outro dia ou hora)" aria-label="Remarcar ${esc(a.cliente_nome)}">${svg(I.calendar)}</button>
        <button class="act ico" data-act="editar" title="Editar" aria-label="Editar agendamento">${svg(I.edit)}</button>
        <button class="act red ico so-gestor" data-act="excluir" title="Excluir" aria-label="Excluir agendamento">${svg(I.trash)}</button>
        </span>`);
}

/* Pedir confirmação: só faz sentido para quem ainda vai vir, tem telefone e ainda não confirmou pelo link. */
function podePedirConfirmacao(a) {
  return ['aguardando', 'confirmado'].includes(a.status) && a.compareceu !== 1 && !!a.telefone
    && a.confirmacao?.resposta !== 'confirmou' && a.data >= agoraSP().data;
}

/* RODADA 5 — PEDIR CONFIRMAÇÃO: o servidor gera o link (token) e o texto; a pessoa
   manda pelo WhatsApp (abre com o texto pronto) ou copia. O cliente responde na
   página pública /confirmar/ e o cartão ganha o selo "confirmou pelo link". */
window.pedirConfirmacao = async function (id) {
  let r;
  try { r = await api('POST', `/agendamentos/${id}/confirmacao`, { canal: 'whatsapp' }); }
  catch (e) { return toast(e.message, 'err'); }
  openModal(`
    <div class="modal-head"><h2>${svg(I.check)} Pedir confirmação</h2><button class="modal-close" data-acao="fechar-modal" aria-label="Fechar">×</button></div>
    <div class="modal-body link-conf">
      <p class="info-campo">O cliente abre o link e toca em <b>Confirmo</b>, <b>Preciso remarcar</b> ou <b>Não vou conseguir</b>. A resposta aparece no cartão${r.resposta ? `, ele já respondeu: <b>${esc(r.resposta)}</b>` : ''}.</p>
      <div class="texto" id="pc_texto">${esc(r.texto)}</div>
      <code id="pc_link">${esc(r.link)}</code>
    </div>
    <div class="modal-foot">
      <button class="btn" id="pc_copiar">${svg(I.copiar)} Copiar texto</button>
      ${r.whatsapp ? `<a class="btn green" id="pc_wa" href="${esc(r.whatsapp)}" target="_blank" rel="noopener">${svg(I.wa)} Mandar pelo WhatsApp</a>` : '<span class="muted">sem telefone: copie e mande por onde der</span>'}
    </div>`);
  $('#pc_copiar').addEventListener('click', async () => { toast((await copiarTexto(r.texto)) ? 'Texto copiado, cole no WhatsApp do cliente' : 'Não consegui copiar', 'ok'); });
  $('#pc_wa')?.addEventListener('click', () => { setTimeout(() => { closeModal(); toast('Pedido de confirmação enviado, o cartão mostra a resposta'); route(); }, 300); });
};

/* O cartão some desta lista depois do desfecho? Depende de ONDE ele está:
   data-saida="tudo"      → agenda de hoje: qualquer desfecho tira o cartão da aba
   data-saida="desfecho"  → Últimos / lista da Agenda: sai quem veio; "Não veio" fica
   sem data-saida         → busca: nada sai, a tela só se atualiza. */
function cartaoVaiSair(card, act) {
  const box = card.closest('[data-saida]');
  if (!box) return false;
  if (act === 'nao_veio') return box.dataset.saida === 'tudo' && state.hojeTab !== 'faltaram';
  return true;
}
/** Desliza o cartão para fora e fecha o espaço. Resolve mesmo se a animação não
    rodar (aba oculta, movimento reduzido) — por isso o timer de segurança. */
/* RODADA 13B: apagar com DESFAZER. O item some da tela na hora e o recado traz "Desfazer" por 8 s; só
   depois o pedido de apagar vai ao servidor. Desfez (ou fechou a aba antes) = nada foi apagado. Enquanto
   espera, a tela repintada continua sem o item (state._apagando). */
state._apagando = new Set();
const esconderApagando = (root = document) => { for (const id of state._apagando) $$(`[data-id="${CSS.escape(id)}"]`, root).forEach((el) => { el.hidden = true; }); };
function apagarComDesfazer(id, msg, apagar) {
  state._apagando.add(id);
  esconderApagando();
  let desfeito = false;
  const ir = async () => {
    if (desfeito || !state._apagando.has(id)) return;
    try { await apagar(); state._apagando.delete(id); route(); }
    catch (e) { state._apagando.delete(id); $$(`[data-id="${CSS.escape(id)}"]`).forEach((el) => { el.hidden = false; }); toast(e.message, 'err'); }
  };
  const t = setTimeout(ir, 8000);
  toast(msg, 'ok', { duracao: 8000, acao: { rotulo: 'Desfazer', fn: () => {
    desfeito = true; clearTimeout(t); state._apagando.delete(id);
    $$(`[data-id="${CSS.escape(id)}"]`).forEach((el) => { el.hidden = false; });
    toast('Desfeito, nada foi apagado');
  } } });
}

function sairDoCartao(card) {
  return new Promise((ok) => {
    if (!card.isConnected) return ok();
    card.style.setProperty('--h', card.offsetHeight + 'px');
    card.classList.add('saindo');
    let feito = false;
    const fim = () => { if (feito) return; feito = true; card.remove(); ok(); };
    card.addEventListener('animationend', (e) => { if (e.target === card) fim(); });
    setTimeout(fim, 650);
  });
}

const RECADO_DESFECHO = {
  concluido:  (n, v) => `${n}: veio e fechou${v ? ', ' + P.reais(v) : ''}, foi para o funil como Concluído`,
  nao_fechou: (n) => `${n}: veio e não fechou, registrado no funil`,
};

/* ---------------------------------------------------------------------------
   VALOR AO CONCLUIR (rodada 4) — "Veio e fechou" pergunta o valor do serviço,
   OPCIONAL, com uma sugestão (orçamento aprovado, valor do horário, orçado no
   CRM ou a média do mesmo serviço). Vai junto com o status: o gatilho do banco
   copia para leads.valor_pago e o faturamento do CRM deixa de nascer zerado.
   Fechar sem valor continua valendo: o gestor completa depois em Pendências.
   Resolve { valor } (número ou null) ou null se a pessoa desistiu.
   --------------------------------------------------------------------------- */
function pedirValorAoFechar(id, nome, servico) {
  return new Promise((resolver) => {
    let feito = false;
    const fim = (v) => { if (feito) return; feito = true; resolver(v); };
    openModal(`
      <div class="modal-head"><h2>${svg(I.check)} Veio e fechou</h2><button class="modal-close" data-acao="fechar-modal" aria-label="Fechar">×</button></div>
      <div class="modal-body">
        <p class="remarcar-quem"><b>${esc(nome)}</b>${servico ? ` · ${esc(servico)}` : ''}</p>
        <div class="field"><label for="vf_valor">Valor do serviço <small class="muted">(opcional)</small></label>
          <div class="campo-valor"><span aria-hidden="true">R$</span>
            <input id="vf_valor" inputmode="decimal" autocomplete="off" placeholder="0,00" aria-describedby="vf_dica vf_erro"></div></div>
        <p class="aviso-campo" id="vf_erro" role="alert" hidden>${svg(I.alerta)} <span></span></p>
        <div class="sugestoes" id="vf_sug" aria-live="polite"><span class="muted">Procurando uma sugestão…</span></div>
        <small class="muted" id="vf_dica">Vai para o faturamento do funil. Sem valor, o gestor completa depois em Pendências.</small>
      </div>
      <div class="modal-foot">
        <button class="btn" id="vf_sem" aria-label="Não sei agora. Fechar sem valor">Não sei agora</button>
        <button class="btn primary" id="vf_ok">${svg(I.check)} Confirmar</button>
      </div>`);
    _aoFecharModal = () => fim(null);                          // Esc, ×, clique fora: desistiu
    const campo = $('#vf_valor'), ok = $('#vf_ok');
    const rotular = () => {
      const v = P.valorDeTela(campo.value);
      ok.innerHTML = `${svg(I.check)} ${Number.isFinite(v) && v > 0 ? 'Fechar com ' + esc(P.reais(v)) : 'Confirmar'}`;
      $('#vf_erro').hidden = true;
    };
    campo.addEventListener('input', () => { const c = campo.value, m = P.mascaraValor(c); if (m !== c) campo.value = m; rotular(); });
    const confirmar = () => {
      const v = P.valorDeTela(campo.value);
      if (v === null || v === 0) {
        const e = $('#vf_erro'); e.hidden = false; $('span', e).textContent = 'Digite o valor ou escolha “Não sei agora”.';
        return campo.focus();
      }
      if (!Number.isFinite(v) || v < 0 || v > 200000) {
        const e = $('#vf_erro'); e.hidden = false; $('span', e).textContent = 'Valor inválido: use só números, ex.: 350 ou 1.250,00.';
        return campo.focus();
      }
      _aoFecharModal = null; closeModal(); fim({ valor: v });
    };
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); confirmar(); } });
    ok.addEventListener('click', confirmar);
    $('#vf_sem').addEventListener('click', () => { _aoFecharModal = null; closeModal(); fim({ valor: null }); });
    setTimeout(() => campo.focus(), 40);
    // sugestão: não segura nada — sem rede, a caixa só some
    api('GET', `/agendamentos/${id}/valor-sugerido`, null, { repetir: false }).then((s) => {
      const box = $('#vf_sug'); if (!box || feito) return;
      if (!s || !(s.valor > 0)) { box.innerHTML = '<span class="muted">Sem sugestão para este serviço.</span>'; return; }
      // orçamento aprovado e valor já anotado são confiáveis: entram no campo; os outros ficam como botão
      if (['orcamento', 'agendamento'].includes(s.fonte) && !campo.value) {
        campo.value = String(s.valor.toFixed(2)).replace('.', ','); rotular(); campo.select();
      }
      box.innerHTML = `<button type="button" class="chip-sugestao" id="vf_usar" >Usar ${esc(P.reais(s.valor))}</button>
        <small class="muted">${esc(s.rotulo || 'sugestão')}</small>`;
      $('#vf_usar').addEventListener('click', () => { campo.value = String(s.valor.toFixed(2)).replace('.', ','); rotular(); campo.focus(); });
    }).catch(() => { const box = $('#vf_sug'); if (box) box.innerHTML = ''; });
  });
}

/* R14: "Não veio" no Início manda WhatsApp ao cliente: pergunta no próprio cartão antes (igual à recepção).
   Resolve true se a pessoa confirmou, false se voltou. Cartão que já está como "Não veio" não pergunta de novo. */
function perguntarNaoVeio(card) {
  return new Promise((resolver) => {
    const acoes = $('.appt-actions', card);
    if (!acoes || card.dataset.status === 'nao_veio') return resolver(true);
    const antes = acoes.innerHTML;
    card.classList.add('confirmando');
    acoes.innerHTML = `<p class="rec-pergunta pergunta-falta" role="alert">${esc(card.dataset.nome || 'O cliente')} não veio? ${card.dataset.tel ? 'O cliente recebe uma mensagem no WhatsApp.' : 'Sem telefone: nenhuma mensagem sai.'}</p>
      <button type="button" class="act red solido" data-sim>${svg(I.x)} Sim, não veio</button>
      <button type="button" class="act" data-volta>Voltar</button>`;
    $('[data-sim]', acoes).focus();
    const refazer = () => { card.classList.remove('confirmando'); acoes.innerHTML = antes; };
    $('[data-volta]', acoes).addEventListener('click', () => { refazer(); bindApptActions(card); resolver(false); });
    $('[data-sim]', acoes).addEventListener('click', () => { refazer(); resolver(true); });
  });
}

async function marcarDesfecho(card, id, act) {
  const anterior = card.dataset.status;
  const nome = card.dataset.nome || 'Cliente';
  let valor = null;
  if (act === 'nao_veio' && !(await perguntarNaoVeio(card))) return;   // voltou: nada muda
  if (act === 'concluido') {
    const escolha = await pedirValorAoFechar(id, nome, $('.appt-servico', card)?.textContent || '');
    if (!escolha) return;                                      // desistiu: nada muda
    valor = escolha.valor;
  }
  const botoes = $$('.act', card);
  botoes.forEach(b => { b.disabled = true; });
  card.classList.add('ocupado');
  let r;
  /* Sem internet, a rede caiu no meio ou o servidor está fora (502/503/504):
     o desfecho vai para a fila do aparelho e sai sozinho quando o servidor
     voltar — nada de marcar de novo. Repetir é seguro: o status é o mesmo, e o
     "Não veio" tem o carimbo que impede um segundo WhatsApp. */
  const semRede = (e) => navigator.onLine === false || e instanceof TypeError || e?.fora === true;
  try {
    if (navigator.onLine === false) throw new TypeError('offline');
    r = await api('PATCH', `/agendamentos/${id}/status`, valor ? { status: act, valor } : { status: act });
  }
  catch (e) {
    if (semRede(e)) {
      enfileirar(id, act, nome, valor);
      card.classList.remove('ocupado'); card.classList.add('na-fila');
      return toast(`Sem conexão: guardei "${act === 'concluido' ? 'Veio e fechou' : act === 'nao_veio' ? 'Não veio' : 'Veio e não fechou'}" de ${nome}${valor ? ' (' + P.reais(valor) + ')' : ''}. Envio sozinho quando o sistema voltar.`);
    }
    botoes.forEach(b => { b.disabled = false; });
    card.classList.remove('ocupado');
    return toast(e.message, 'err');
  }
  // só sai DEPOIS de o servidor confirmar: nada de cartão que some e volta
  if (cartaoVaiSair(card, act)) await sairDoCartao(card);

  if (act === 'nao_veio') {
    /* rodada 5: remarcar com UM clique no próprio recado; e se alguém da lista de
       espera serve para o dia que vagou, o recado diz. */
    const acoes = [{ rotulo: 'Remarcar', fn: () => abrirRemarcar(id) }];
    if (r.espera?.length) acoes.push({ rotulo: `${r.espera.length} na espera`, fn: () => { state.esperaFoco = r.espera[0]?.id; route('espera'); } });
    toast(recadoDeAusencia(r), r.aviso_ausencia && !r.aviso_ausencia.ok ? 'err' : 'ok', { acoes, duracao: 9000 });
    window.R7?.pedirMotivo(id, nome);
  } else {
    /* Desfazer devolve o horário ao status de antes; o gatilho do banco reabre o
       lead no CRM (só quando foi a própria Agenda que o fechou). */
    /* Sem Desfazer de volta para "Não veio": esse PATCH é o que dispara o aviso de
       ausência no WhatsApp, e um registro antigo sem carimbo mandaria mensagem ao
       cliente. Para voltar a "Não veio", o botão do cartão continua lá (na busca). */
    const podeDesfazer = anterior && anterior !== act && anterior !== 'nao_veio' && STATUS_LABEL[anterior];
    // sem lead_id (agendamento sem telefone → sem cliente → sem lead) nada foi para o CRM
    const recado = r.lead_id ? RECADO_DESFECHO[act](nome, valor)
      : `${nome}: ${act === 'concluido' ? 'veio e fechou' : 'veio e não fechou'}, marcado aqui (sem ficha no funil: agendamento sem telefone)`;
    toast(recado, 'ok', podeDesfazer ? { acao: { rotulo:'Desfazer', fn: async () => {
      await api('PATCH', `/agendamentos/${id}/status`, { status: anterior });
      toast(`Desfeito · ${nome} voltou para "${STATUS_LABEL[anterior]}"`);
      route();
    } } } : {});
  }
  route();                 // sem argumento = atualiza a mesma tela em silêncio
}

/* Copiar telefone (botão pequeno ao lado do número, em qualquer cartão/ficha).
   Um ouvinte só no documento: os cartões são repintados o tempo todo. */
async function copiarTexto(txt) {
  try { await navigator.clipboard.writeText(txt); return true; }
  catch {
    const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove(); return ok;
  }
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copiar]');
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const ok = await copiarTexto(b.dataset.copiar);
  toast(ok ? `Telefone copiado: ${mascaraTelefone(b.dataset.copiar) || b.dataset.copiar}` : 'Não consegui copiar, selecione e copie à mão', ok ? 'ok' : 'err');
});

// delegação de cliques nos cards
function bindApptActions(root) {
  const cartoes = root.matches?.('.appt') ? [root] : $$('.appt', root);
  cartoes.forEach(card => {
    // id é uuid (string) desde a migração para o Supabase — não converter com +
    const id = card.dataset.id;
    $$('.act', card).forEach(btn => btn.addEventListener('click', async () => {
      const act = btn.dataset.act;
      try {
        if (act === 'editar')   return openAgendamentoModal(id);
        if (act === 'remarcar') return abrirRemarcar(id);
        if (act === 'confirmar') return pedirConfirmacao(id);
        if (act === 'motivo') return window.R7?.pedirMotivo(id, card.querySelector('.appt-nome, .nome')?.textContent || '');
        if (act === 'excluir') {
          const nome = card.dataset.nome || card.querySelector('.appt-nome')?.textContent || 'cliente';
          return apagarComDesfazer(id, `Agendamento de ${nome} excluído`, () => api('DELETE', `/agendamentos/${id}`));
        }
        if (act === 'compareceu') return marcarNaRecepcao(card, act, { aoAtualizar: () => route() });
        if (RECADO_DESFECHO[act] || act === 'nao_veio') return marcarDesfecho(card, id, act);
      } catch (e) { toast(e.message, 'err'); }
    }));
  });
  decorarPatio(root).catch(() => { /* sem Pátio: cartão como sempre */ });
  window.R6?.decorarOrcamentos(root);
  window.R6b?.decorarPre(root);
}

/* ============================================================================
   PÁTIO (16/10/2026) — o "Chegou" já abre a ordem no IndyCar Pátio (o banco faz
   isso sozinho). Aqui a Agenda só MOSTRA: selo da etapa no cartão de quem chegou
   + "Abrir no Pátio", e o link de acompanhamento do cliente na ficha.
   Uma chamada por tela (ids juntos), guardada 30 s. Sem o Pátio, nada aparece.
   ============================================================================ */
const PATIO_ST_CHEGOU = new Set(['compareceu', 'em_atendimento', 'concluido', 'nao_fechou']);
const _patioCache = new Map();          // agendamento_id → { em, os|null }
let _patioVoo = null;                   // rodada 13B: o Quadro pedia os mesmos ids duas vezes ao mesmo tempo
async function patioDe(ids, forcar = false) {
  if (_patioVoo) await _patioVoo.catch(() => null);
  const agora = Date.now();
  const faltam = ids.filter(id => forcar || !_patioCache.has(id) || agora - _patioCache.get(id).em > 30_000);
  if (faltam.length) {
    _patioVoo = api('GET', '/patio/agendamentos?ids=' + encodeURIComponent(faltam.slice(0, 60).join(',')), null, { repetir: false })
      .then((r) => { if (r && r.itens) for (const id of faltam) _patioCache.set(id, { em: agora, os: r.itens[id] || null }); })
      .catch(() => null).finally(() => { _patioVoo = null; });
    await _patioVoo;
  }
  const saida = {};
  for (const id of ids) { const c = _patioCache.get(id); if (c?.os) saida[id] = c.os; }
  return saida;
}
const ICO_PATIO = '<path d="M3 21V9l9-6 9 6v12"/><path d="M7 21v-6h10v6"/><path d="M9 18h6"/>';
function seloPatioHtml(os) {
  const pend = os.extras_pendentes ? ` · ${os.extras_pendentes} p/ aprovar` : '';
  const num = os.numero ? `OS ${os.numero} · ` : '';
  return `<a class="badge-pill ${esc(os.etapa_tom)} selo-patio" href="${esc(os.abrir)}" target="_blank" rel="noopener"
      title="Ordem nº ${esc(os.numero ?? '')} no Pátio, toque para abrir">
      ${svg(ICO_PATIO)} <span class="so-leitor">No Pátio: </span>${esc(num)}${esc(os.etapa_rotulo)}${esc(pend)}<span class="so-leitor">. Abrir no Pátio</span></a>`;
}
/* Recado depois do "Chegou": o nº da OS que o Pátio abriu e o botão para abrir lá. */
function recadoDaOs(nome, r) {
  const os = r?.patio;
  /* rodada 7 (C2): a ENTRADA PRONTA do Pátio (checklist, fotos, assinatura, com o orçamento) — botão no recado ou aba aberta sozinha */
  const aberta = !!(window.R7 && r?.entrada && window.R7.entradaAuto());
  const entrada = window.R7 ? window.R7.acaoDeEntrada(r) : null;
  const sufixo = aberta ? ', entrada aberta no Pátio' : '';
  if (!os?.os_id) return { msg: `${nome} chegou ✅${sufixo}`, acao: null, entrada };
  _patioCache.set(r.id, { em: Date.now(), os });
  return { msg: `${nome} chegou ✅ · OS nº ${os.numero ?? '?'} aberta no Pátio${sufixo}`, acao: { rotulo: 'Abrir no Pátio', fn: () => IndyCarApps.abrir(os.abrir) }, entrada };
}
async function decorarPatio(root) {
  if (!root) return;
  const cards = $$('.appt[data-id]', root).filter(c => PATIO_ST_CHEGOU.has(c.dataset.status));
  if (!cards.length) return;
  const mapa = await patioDe([...new Set(cards.map(c => c.dataset.id))]);
  for (const card of cards) {
    const os = mapa[card.dataset.id];
    if (!os || !card.isConnected || $('.selo-patio', card)) continue;
    const alvo = $('.appt-badges', card) || $('.rec-quem', card);
    if (alvo) alvo.insertAdjacentHTML(alvo.classList.contains('appt-badges') ? 'afterbegin' : 'beforeend', seloPatioHtml(os));
    const fim = $('.act-fim', card);
    if (fim) fim.insertAdjacentHTML('afterbegin', `<a class="act ico abrir-patio" href="${esc(os.abrir)}" target="_blank" rel="noopener"
        title="Abrir no Pátio" aria-label="Abrir ${esc(card.dataset.nome || 'o carro')} no Pátio">${svg(ICO_PATIO)}</a>`);
  }
}
/* Ficha do agendamento: etapa, "Abrir no Pátio" e o link do cliente (copiar / WhatsApp). */
async function blocoPatioNaFicha(box, a) {
  if (!box || !a?.id) return;
  const os = (await patioDe([a.id], true))[a.id];
  if (!box.isConnected) return;
  if (!os) { box.innerHTML = ''; box.hidden = true; return; }
  const link = os.link_cliente;
  const tel = String(a.telefone || '').replace(/\D/g, '');
  const primeiro = String(a.cliente_nome || '').trim().split(/\s+/)[0] || 'tudo bem';
  const texto = link ? `Oi ${primeiro}! Você acompanha o ${String(a.veiculo || '').trim() || 'seu carro'} aqui na IndyCar por este link, etapa por etapa: ${link} 🏁` : '';
  const wa = link && tel.length >= 10 ? `https://wa.me/${tel.length <= 11 ? '55' + tel : tel}?text=${encodeURIComponent(texto)}` : '';
  box.hidden = false;
  box.innerHTML = `<div class="patio-ficha">
      <div class="patio-ficha-topo">${seloPatioHtml(os)}
        <small class="muted">Ordem nº ${esc(os.numero ?? '')}${os.valor_aprovado > 0 ? ` · extras aprovados ${esc(P.reais(os.valor_aprovado))}` : ''}</small></div>
      <div class="eco-links">
        <a class="btn mini" href="${esc(os.abrir)}" target="_blank" rel="noopener">${svg(ICO_PATIO)} Abrir no Pátio</a>
        ${link ? `<button type="button" class="btn mini" id="f_patio_copiar">${svg(I.copiar)} Link de acompanhamento</button>` : ''}
        ${wa ? `<a class="btn mini" href="${esc(wa)}" target="_blank" rel="noopener">${svg(I.wa)} Enviar pelo WhatsApp</a>` : ''}
      </div></div>`;
  $('#f_patio_copiar', box)?.addEventListener('click', async () => {
    await copiarTexto(link);
    toast('Link de acompanhamento copiado, cole no WhatsApp do cliente');
  });
}

// ============================================================================
// VIEWS
// ============================================================================
const view = $('#view');

/* Em qual balde do dia o agendamento entra (pedido do dono, 2026-09-17):
     'agendados'  = quem ainda vai chegar
     'oficina'    = chegou mas AINDA não tem desfecho (o modo presença marca
                    "Compareceu" na chegada; a venda quem fecha é o Início)
     'resolvidos' = veio e fechou / veio e não fechou → NÃO aparece no Início:
                    o cliente foi para o CRM. Não recrie aba para ele achando
                    que é bug — o dono pediu três vezes que ele saísse daqui.
     'faltaram'   = não vieram (e cancelados)
   PRECEDÊNCIA: o STATUS explícito manda antes do bit `compareceu`, que pode ter
   ficado velho — um "Não veio" reeditado para Confirmado volta para Agendados, e
   um Cancelado que um dia teve compareceu=true não pode cair em "Na oficina".
   ESPELHO NO SERVIDOR: os contadores de dados.js › estatisticas() usam a mesma
   regra (veio = oficina + resolvidos). Mudou aqui? Muda lá. */
function grupoDoDia(a) {
  if (['aguardando', 'confirmado'].includes(a.status) && a.compareceu !== 1) return 'agendados';
  if (['concluido', 'nao_fechou'].includes(a.status)) return 'resolvidos';
  if (['nao_veio', 'cancelado'].includes(a.status)) return 'faltaram';
  if (a.compareceu === 1 || ['compareceu', 'em_atendimento'].includes(a.status)) return 'oficina';
  if (a.compareceu === 0) return 'faltaram';
  return 'agendados';
}
const vazio = (ico, titulo, texto) =>
  `<div class="vazio"><div class="vazio-ico">${svg(ico)}</div><b>${titulo}</b><p>${texto}</p></div>`;
const VAZIO_HOJE = {                       // Início (quem fecha a venda)
  agendados: [I.relogio, 'Ninguém esperando', 'Nenhum horário de hoje aguardando. Quem já teve desfecho está no funil.'],
  oficina:   [I.chave, 'Ninguém na oficina', 'Quem chega e ainda não tem desfecho aparece aqui.'],
  faltaram:  [I.check, 'Nenhuma falta marcada hoje', 'Quem for marcado como "Não veio" fica aqui, para remarcar.'],
};
const VAZIO_DIA = {                        // modo presença (quem só marca a chegada)
  agendados: [I.relogio, 'Ninguém esperando', 'Quando o cliente chegar, toque em "Chegou" no cartão dele.'],
  chegaram:  [I.check, 'Ninguém chegou ainda', 'Ao tocar em "Chegou", o cliente vem para cá.'],
  faltaram:  [I.check, 'Nenhuma falta marcada hoje', 'Quem for marcado como "Não veio" fica aqui.'],
};

/* O traço vermelho das abas do dia desliza de uma para a outra. No celular as
   abas rolam de lado: a ativa é trazida para a vista (sem rolar a PÁGINA). */
function moverTinta(tabs, semAnimar = false) {
  if (!tabs) return;
  let ink = $('.tab-ink', tabs);
  if (!ink) {
    ink = document.createElement('i'); ink.className = 'tab-ink';
    tabs.append(ink); tabs.classList.add('com-tinta'); semAnimar = true;
  }
  const at = $('.tab.active', tabs);
  if (!at) return;
  if (semAnimar) ink.style.transition = 'none';
  ink.style.setProperty('--ink-x', (at.offsetLeft + 12) + 'px');
  ink.style.setProperty('--ink-y', (at.offsetTop + at.offsetHeight - 3) + 'px');
  ink.style.setProperty('--ink-w', Math.max(0, at.offsetWidth - 24) + 'px');
  if (semAnimar) { void ink.offsetWidth; ink.style.transition = ''; }
  if (tabs.scrollWidth > tabs.clientWidth + 1) {
    const fora = at.offsetLeft < tabs.scrollLeft
              || at.offsetLeft + at.offsetWidth > tabs.scrollLeft + tabs.clientWidth;
    if (fora) tabs.scrollTo({ left: Math.max(0, at.offsetLeft - 16), behavior: semAnimar ? 'auto' : 'smooth' });
  }
}
window.addEventListener('resize', debounce(() => moverTinta($('#tabsHoje'), true), 120));

/** Pinta uma lista com a entrada em cascata (só quando `animar`; numa
    atualização silenciosa os cartões simplesmente já estão lá). */
function pintarLista(box, html, animar) {
  box.innerHTML = html;
  if (!animar) return;
  box.classList.add('lista-anim');
  clearTimeout(box._animTimer);
  box._animTimer = setTimeout(() => box.classList.remove('lista-anim'), 900);
}

/** Conta de 0 até o número. Se o rAF não rodar (aba oculta), o timer garante o valor final. */
function animarNumeros(root) {
  if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $$('.num[data-num]', root).forEach(el => {
    const fim = +el.dataset.num;
    if (!(fim > 0)) return;
    const t0 = performance.now(), dur = 700;
    el.textContent = '0';
    const passo = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(fim * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    setTimeout(() => { el.textContent = fim; }, dur + 400);
  });
}

/* RELÓGIO DA TELA — de minuto em minuto os avisos de tempo ("em 40 min"), o
   "Próximo cliente" e a divisão A seguir / Já passaram são recalculados com os
   dados que JÁ estão na tela (state._repintar, que cada tela registra).
   De propósito NÃO busca no servidor: cada /dashboard pode disparar a importação
   do CodeWords, e consultar de minuto em minuto com o painel aberto o dia todo
   estoura a cota — já aconteceu neste projeto. Agendamento novo continua
   aparecendo ao trocar de tela ou recarregar, como sempre foi. */
function repintarSePuder() {
  if (document.hidden || !state._pintou || typeof state._repintar !== 'function') return;
  if ($('#modalOverlay.open')) return;
  // não troca o cartão debaixo do dedo/mouse de ninguém
  if ($('.appt.ocupado, .appt.saindo, .appt:hover, .appt:focus-within')) return;
  _agoraMemo = null;
  try { state._repintar(); } catch { /* a próxima volta tenta de novo */ }
}
setInterval(repintarSePuder, 60000);
document.addEventListener('visibilitychange', repintarSePuder);


/* VELOCIDADE DO INÍCIO (rodada 4): o último painel carregado fica guardado
   nesta ABA (sessionStorage — some ao fechar a aba e ao sair da conta) por até
   15 min. Abrir o Início pinta isso NA HORA, com a marca "atualizando…", e o
   painel novo entra por cima em silêncio quando chega. */
const CACHE_INICIO = 'indycar_inicio_v1';
function lerCacheInicio() {
  try {
    const c = JSON.parse(sessionStorage.getItem(CACHE_INICIO) || 'null');
    if (!c || c.uid !== state.perfil?.id || c.dia !== agoraSP().data || Date.now() - c.em > 15 * 60_000) return null;
    return c.d;
  } catch { return null; }
}
function gravarCacheInicio(d) {
  try { sessionStorage.setItem(CACHE_INICIO, JSON.stringify({ uid: state.perfil?.id, dia: d.data, em: Date.now(), d })); } catch { /* cheio/bloqueado: segue sem */ }
}
const esquecerCacheInicio = () => { try { sessionStorage.removeItem(CACHE_INICIO); } catch { /* ok */ } };

async function renderInicio(opts = {}) {
  const guardado = !opts.quieto ? lerCacheInicio() : null;
  if (guardado) {
    state._inicio = guardado;
    pintarInicio(guardado, { ...opts, doCache: true });
    state._repintar = () => { if (state.route === 'inicio' && state._inicio) pintarInicio(state._inicio, { quieto: true }); };
  }
  const d = await api('GET', '/dashboard');
  if (opts.vez && opts.vez !== state._vez) return;        // o usuário já foi para outra tela
  gravarCacheInicio(d);
  state._inicio = d;
  // não troca a tela debaixo de quem já está mexendo nela (modal aberto, cartão ocupado):
  // o relógio da tela repinta com o dado novo no próximo minuto
  if (guardado && ($('#modalOverlay.open') || $('.appt.ocupado, .appt.saindo'))) return;
  pintarInicio(d, guardado ? { quieto: true } : opts);
  state._repintar = () => { if (state.route === 'inicio' && state._inicio) pintarInicio(state._inicio, { quieto: true }); };
}

/* RODADA 13: o topo do Hoje no molde do herói do Tráfego. UMA frase grande com os
   números do dia em vermelho, os quatro números em Barlow Condensed, a barra do dia
   (chegaram · ainda vêm · não vieram), os horários por hora e o próximo cliente.
   As contas são de public/hoje.js (regras puras, com teste). */
function heroiDoHoje(d, prox, relProx, agora, opts = {}) {
  const H = window.HojeResumo;
  const r = H.resumo(d.agendaHoje, agora.hm);
  const fechado = !EXPEDIENTE.diasAbertos.includes(new Date(d.data + 'T12:00:00Z').getUTCDay());
  const frase = H.frase(r, { fechado }).map(p => p.n != null ? `<b class="r13-n">${p.n}</b>` : esc(p.t)).join('');
  const c = d.cards || {};
  const numero = (chave, n, rotulo, cor, apoio) => `<li class="r13-etapa">
      <span class="r13-rotulo"><i class="r13-ponto ${cor}" aria-hidden="true"></i>${rotulo}</span>
      <b class="num r13-num" data-chave="${chave}"${n > 0 ? ` data-num="${n}"` : ''}>${n}</b>
      ${apoio ? `<small class="r13-apoio">${apoio}</small>` : ''}</li>`;
  const pedaco = (n, cls) => n ? `<i class="${cls}" style="flex:${n}"></i>` : '';
  const g = H.porHora(d.agendaHoje);
  const horaAgora = Math.floor((agora.min || 0) / 60);
  const barras = g.barras.map(b => `<li class="r13-hora${b.h === horaAgora ? ' agora' : ''}" title="${b.h}h: ${b.total} ${b.total === 1 ? 'horário' : 'horários'}">
      <span class="r13-col" style="--v:${(b.total / g.maximo).toFixed(3)}">${b.total ? `<em>${b.total}</em>` : ''}${b.faltou ? `<i class="falta" style="flex:${b.faltou}"></i>` : ''}${b.vem ? `<i class="vem" style="flex:${b.vem}"></i>` : ''}${b.chegou ? `<i class="chegou" style="flex:${b.chegou}"></i>` : ''}</span>
      <span class="r13-h">${b.h}h</span></li>`).join('');
  const carro = prox ? [prox.veiculo, prox.placa].filter(Boolean).join(' · ') : '';
  return `
    <section class="r13-heroi" aria-label="Resumo de hoje">
      <div class="r13-in">
        <p class="r13-kicker hero-data">${esc(dataExtenso(d.data))}</p>
        <h1 class="r13-frase">${frase}</h1>
        ${r.total ? `<ol class="r13-numeros" aria-label="Números de hoje">
          ${numero('total', r.total, r.total === 1 ? 'Horário' : 'Horários', 'tot', r.confirmados ? `${r.confirmados} confirmado${r.confirmados === 1 ? '' : 's'} a vir` : '')}
          ${numero('chegaram', r.chegaram, 'Chegaram', 'chegou', `${r.pctChegaram}% do dia`)}
          ${numero('vem', r.vem, 'Ainda vêm', 'vem', r.atrasados ? `<span class="r13-selo atencao">${r.atrasados} atrasado${r.atrasados === 1 ? '' : 's'}</span>` : '')}
          ${numero('faltaram', r.faltaram, 'Não vieram', 'falta', r.faltaram ? `${r.pctFaltaram}% do dia` : '')}
        </ol>
        <div class="r13-barra" role="img" aria-label="${esc(H.fraseTexto(r, { fechado }))}">
          ${pedaco(r.chegaram, 'chegou')}${pedaco(r.vem, 'vem')}${pedaco(r.faltaram, 'falta')}</div>` : ''}
        ${opts.doCache ? '<small class="marca-cache" aria-live="polite">Atualizando os horários. A lista ainda pode mudar.</small>' : ''}
        <div class="r19-vagas" id="r19Vagas" hidden></div>
      </div>
      <aside class="r13-prox${prox ? '' : ' vazio'}" aria-label="Próximo cliente">
        ${prox ? `<p class="r13-mini">Próximo${relProx ? ` <span class="quando ${esc(relProx.tom)}">${esc(relProx.txt)}</span>` : ''}</p>
          <b class="r13-prox-h">${esc(prox.hora)}</b>
          <p class="r13-prox-nome">${esc(prox.cliente_nome)}</p>
          <p class="r13-prox-serv">${esc(prox.servico)}</p>
          ${carro || prox.consultor_nome ? `<p class="r13-prox-meta">${[carro, prox.consultor_nome].filter(Boolean).map(esc).join(' · ')}</p>` : ''}
          <button type="button" class="r13-prox-chegou" data-prox-chegou="${esc(prox.id)}" aria-label="Marcar a chegada de ${esc(prox.cliente_nome)}">${svg(I.check)} Chegou</button>`
        : `<p class="r13-mini">Próximo</p>
          <p class="r13-prox-nome">${r.vem ? 'Quem falta já passou da hora' : 'Ninguém mais para chegar hoje'}</p>
          <p class="r13-prox-serv">${r.vem ? 'Marque a chegada ou a falta na lista abaixo.' : 'Para marcar um horário, use Novo agendamento.'}</p>
          ${r.vem ? '<button type="button" class="r13-prox-chegou ver" data-ver-lista>Ver quem falta</button>' : ''}`}
      </aside>
      ${r.total ? `<div class="r13-horas">
        <p class="r13-mini">Horários ao longo do dia</p>
        <ol class="r13-grafico" aria-label="Horários por hora">${barras}</ol>
        <p class="r13-legenda" aria-hidden="true"><span><i class="chegou"></i>Chegaram</span><span><i class="vem"></i>Ainda vêm</span><span><i class="falta"></i>Não vieram</span></p>
      </div>` : ''}
      <div class="hero-chips">${c.semTelefone30d > 0 ? `<button type="button" class="chip-aviso" id="chipSemTel"
            title="Sem telefone o cliente não recebe lembrete nem pós-venda. Toque para ver e corrigir.">
            ${svg(I.alerta)} ${c.semTelefone30d} ${c.semTelefone30d === 1 ? 'agendamento sem telefone' : 'agendamentos sem telefone'} nos últimos 30 dias</button>` : ''}
        <span class="chips-gestor" id="chipsGestor"></span></div>
    </section>`;
}

function pintarInicio(d, opts = {}) {
  const c = d.cards, agora = agoraSP();
  const resumoHoje = window.HojeResumo.resumo(d.agendaHoje, agora.hm);
  const grupos = { agendados: [], oficina: [], faltaram: [] };
  for (const a of d.agendaHoje) { const g = grupoDoDia(a); if (grupos[g]) grupos[g].push(a); }
  /* "Na oficina" atravessa os dias: carro que chegou ontem e ainda não teve
     desfecho continua lá (o servidor manda os dos últimos 7 dias). Sem isto, quem
     o modo presença marcava e ninguém fechava no mesmo dia sumia de todas as
     listas e o lead ficava preso em "Em serviço" no CRM para sempre. */
  for (const a of (d.naOficina || [])) if (grupoDoDia(a) === 'oficina') grupos.oficina.push(a);
  grupos.oficina.sort((x, y) => `${y.data} ${y.hora}`.localeCompare(`${x.data} ${x.hora}`));

  // "Na oficina" só vira aba quando tem alguém lá — no dia a dia são duas abas.
  const abas = [['agendados', 'Agendados', I.relogio]];
  if (grupos.oficina.length) abas.push(['oficina', 'Na oficina', I.chave]);
  abas.push(['faltaram', 'Não vieram', I.x]);
  if (!abas.some(([k]) => k === state.hojeTab)) state.hojeTab = 'agendados';

  // abertura: quem é o próximo?
  const prox = grupos.agendados.find(a => String(a.hora) >= agora.hm);
  const relProx = prox ? quandoRel(prox, agora) : null;

  view.innerHTML = `
    ${heroiDoHoje(d, prox, relProx, agora, opts)}
    <div class="cols cols-dia so-hoje">
      <div class="panel">
        <div class="panel-head">
          <h2>Horários de hoje</h2>
          <button type="button" class="icon-btn so-tela" id="btnImprimir" title="Imprimir a folha do dia"
                  aria-label="Imprimir a folha do dia">${svg(I.imprimir)}</button>
        </div>
        <div class="tabs tabs-hoje" id="tabsHoje" role="tablist" aria-label="Agenda de hoje">
          ${abas.map(([chave, rotulo, ico]) =>
            `<button type="button" role="tab" class="tab ${state.hojeTab === chave ? 'active' : ''}" id="hoje-tab-${chave}" data-hoje-tab="${chave}"
               aria-selected="${state.hojeTab === chave}" aria-controls="agendaHoje" tabindex="${state.hojeTab === chave ? 0 : -1}">
               ${svg(ico)} ${rotulo} <em class="tab-num">${grupos[chave].length}</em></button>`).join('')}
        </div>
        <div class="panel-body lista" id="agendaHoje" data-saida="tudo" role="tabpanel" tabindex="0"></div>
      </div>
    </div>`;

  // Pinta só o corpo do painel ao trocar de aba — sem voltar ao servidor.
  const pintarHoje = (animar) => {
    $$('#tabsHoje .tab').forEach(b => {
      const at = b.dataset.hojeTab === state.hojeTab;
      b.classList.toggle('active', at); b.setAttribute('aria-selected', String(at)); b.tabIndex = at ? 0 : -1;
    });
    const lista = grupos[state.hojeTab] || [];
    const box = $('#agendaHoje');
    box.setAttribute('aria-labelledby', 'hoje-tab-' + state.hojeTab);
    pintarLista(box, lista.length ? lista.map(a => appointmentCard(a, { agora, comChegada: state.hojeTab === 'agendados' })).join('')
      : vazio(...VAZIO_HOJE[state.hojeTab]), animar);
    bindApptActions(box);
  };
  // clique e setas do teclado (abas acessíveis)
  ligarAbas($('#tabsHoje'), (k) => { state.hojeTab = k; pintarHoje(true); moverTinta($('#tabsHoje')); });
  pintarHoje(!opts.quieto);
  moverTinta($('#tabsHoje'), true);
  /* R15: o botão Chegou do cartão "Próximo" faz o mesmo que o da lista (sem rolar a tela até lá) */
  $('[data-prox-chegou]', view)?.addEventListener('click', () => {
    if (state.hojeTab !== 'agendados') { state.hojeTab = 'agendados'; pintarHoje(false); moverTinta($('#tabsHoje')); }
    const id = $('[data-prox-chegou]', view).dataset.proxChegou;
    const cartao = $$('#agendaHoje .appt', view).find(c => c.dataset.id === id);
    $('[data-act="compareceu"]', cartao)?.click();
  });
  $('[data-ver-lista]', view)?.addEventListener('click', () => {
    if (state.hojeTab !== 'agendados') { state.hojeTab = 'agendados'; pintarHoje(false); moverTinta($('#tabsHoje')); }
    $('#tabsHoje')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  // Folha do dia: a impressão (styles.css › @media print) mostra só a agenda de hoje,
  // em ordem de horário, com os três grupos — sem botões, sem menu, sem números.
  $('#btnImprimir')?.addEventListener('click', () => abrirImpressao(d));
  // o chip leva para a Agenda já filtrada em "só sem telefone"
  $('#chipSemTel')?.addEventListener('click', () => { state.agendaQ = ''; state.agendaSemTel = true; route('agenda'); });

  // números: contam na abertura; numa atualização silenciosa, só o que mudou "pulsa"
  if (opts.quieto && state._cards) {
    $$('.num[data-chave]', view).forEach((el) => {
      const k = el.dataset.chave;
      if (state._resumoHoje && state._resumoHoje[k] !== resumoHoje[k]) el.classList.add('pulsa');
    });
  } else if (!opts.quieto) animarNumeros(view);
  state._cards = c;
  state._resumoHoje = resumoHoje;
  if (state.contagens) pintarContagens(state.contagens);   // chips do gestor sem esperar outra chamada
  window.R6b?.inicio();
  window.R6?.inicio(d);                                     // orçamentos aprovados esperando horário
  pintarVagas();
}

/* R19 · ENCAIXE de última hora: o cliente liga e pergunta "tem vaga hoje?". A resposta ficava no Quadro (aba, rolar
   até a hora de agora, achar um "+"). Agora o topo do Início mostra as próximas vagas (as mesmas sugestões do
   "Horários livres" do formulário: /api/horarios-livres) e tocar numa abre o Novo agendamento já naquele dia e hora.
   Guardado por 30 s; quem grava qualquer coisa esquece (esquecerDias). Falhou, a linha some: nada trava o Início. */
let _vagas = null;
async function pintarVagas() {
  const box = $('#r19Vagas'); if (!box || emPresenca()) return;
  const desenhar = (r) => {
    const caixa = $('#r19Vagas'); if (!caixa) return;
    const hoje = agoraSP().data;
    const vagas = P.vagasDoEncaixe(r && r.sugestoes);
    caixa.hidden = false;
    if (!vagas.length) { caixa.innerHTML = '<p class="r13-mini">Próximas vagas</p><p class="r19-sem">Sem vaga nos próximos 14 dias. Para encaixar mesmo assim, use Novo agendamento.</p>'; return; }
    caixa.innerHTML = `<p class="r13-mini" id="r19VagasT">Próximas vagas${vagas[0].data !== hoje ? ' <span class="quando">hoje não tem mais</span>' : ''}</p>
      <div class="r19-vagas-l" role="group" aria-labelledby="r19VagasT">${vagas.map(v => `<button type="button" class="r19-vaga" data-r19-vaga data-data="${esc(v.data)}" data-hora="${esc(v.hora)}"
          title="Marcar ${esc(dataBR(v.data))} às ${esc(v.hora)}"><span class="so-leitor">Marcar </span><small>${esc(rotuloDia(v.data, hoje))}</small> <b>${esc(v.hora)}</b></button>`).join('')}</div>`;
    $$('[data-r19-vaga]', caixa).forEach(b => b.addEventListener('click', () => openAgendamentoModal(null, { data: b.dataset.data, hora: b.dataset.hora })));
  };
  if (_vagas && _vagas.ate > Date.now()) return desenhar(_vagas.r);
  try {
    const r = await api('GET', '/horarios-livres?data=' + encodeURIComponent(agoraSP().data), null, { repetir: false });
    _vagas = { r, ate: Date.now() + 30_000 };
    desenhar(r);
  } catch { const caixa = $('#r19Vagas'); if (caixa) caixa.hidden = true; }
}

/* FOLHA DO DIA (rodada 4): escolhe o dia (hoje, amanhã ou outra data) e se vai
   telefone; a folha sai numerada, em ordem de hora, com consultor, observação
   curta e as colunas "Chegou?" e "Fechou?" para marcar à mão. Cabeçalho da
   tabela repete em cada página e linha não quebra no meio. */
function abrirImpressao(d) {
  const hoje = agoraSP().data, amanha = P.dia(hoje, 1);
  openModal(`
    <div class="modal-head"><h2>${svg(I.imprimir)} Imprimir a folha do dia</h2><button class="modal-close" data-acao="fechar-modal" aria-label="Fechar">×</button></div>
    <div class="modal-body">
      <fieldset class="escolha-dia"><legend>Qual dia?</legend>
        <label><input type="radio" name="fd_dia" value="${hoje}" checked> Hoje</label>
        <label><input type="radio" name="fd_dia" value="${amanha}"> Amanhã (${esc(rotuloDia(amanha, hoje))})</label>
        <label><input type="radio" name="fd_dia" value="outro"> Outro dia <input type="date" id="fd_data" value="${amanha}" aria-label="Escolher a data"></label>
      </fieldset>
      <label class="pref"><input type="checkbox" id="fd_tel" checked><span><b>Incluir o telefone</b><small>desmarque se a folha fica à vista no balcão</small></span></label>
    </div>
    <div class="modal-foot"><button class="btn" data-acao="fechar-modal">Cancelar</button>
      <button class="btn primary" id="fd_ok">${svg(I.imprimir)} Imprimir</button></div>`);
  $('#fd_data').addEventListener('focus', () => { $('input[name="fd_dia"][value="outro"]').checked = true; });
  $('#fd_ok').addEventListener('click', async () => {
    const esc1 = $('input[name="fd_dia"]:checked').value;
    const data = esc1 === 'outro' ? $('#fd_data').value : esc1;
    if (!data) return toast('Escolha a data', 'err');
    const b = $('#fd_ok'); b.disabled = true;
    try {
      const lista = data === hoje && d?.agendaHoje ? d.agendaHoje : await api('GET', '/agendamentos?data=' + encodeURIComponent(data));
      const tel = $('#fd_tel').checked;
      closeModal();
      imprimirFolha(lista, data, { telefone: tel });
    } catch (e) { toast(e.message, 'err'); b.disabled = false; }
  });
}
function imprimirFolha(listaDia, data, o = {}) {
  // TODOS os horários do dia, inclusive quem já teve desfecho — no papel, o dia inteiro conta
  const todos = P.linhasDaFolha((listaDia || []).filter(a => a.status !== 'cancelado'));
  const comTel = o.telefone !== false && todos.some(a => a.telefone);
  let folha = $('#folhaDia');
  if (!folha) { folha = document.createElement('div'); folha.id = 'folhaDia'; folha.className = 'folha'; document.body.append(folha); }
  const sit = (a) => seloDoCartao(a)[1];
  const obs = (a) => String(a.observacoes || '').replace(/\s+/g, ' ').slice(0, 60);
  folha.innerHTML = `
    <h1>${esc(state.empresa?.nome || 'IndyCar')}: Agenda do dia</h1>
    <p class="folha-sub">${esc(dataExtenso(data))} · ${todos.length} ${todos.length === 1 ? 'horário' : 'horários'} · impresso às ${esc(agoraSP().hm)}</p>
    ${todos.length ? `<table>
      <thead><tr><th>#</th><th>Hora</th><th>Cliente</th><th>Carro / placa</th><th>Serviço</th><th>Consultor</th>${comTel ? '<th>Telefone</th>' : ''}<th>Situação</th><th>Confirmou?</th><th>Chegou?</th><th>Fechou?</th></tr></thead>
      <tbody>${todos.map(a => `<tr>
        <td class="n">${a.n}</td><td class="h">${esc(a.hora)}</td><td><b>${esc(a.cliente_nome)}</b>${obs(a) ? `<br><small>${esc(obs(a))}</small>` : ''}</td>
        <td>${esc([a.veiculo, a.placa].filter(Boolean).join(' · ') || '—')}</td>
        <td>${esc(a.servico)}</td><td>${esc(a.consultor_nome || '—')}</td>
        ${comTel ? `<td>${esc(mascaraTelefone(a.telefone) || '—')}</td>` : ''}
        <td>${esc(sit(a))}</td><td class="caixa">${a.confirmado || a.status === 'confirmado' || a.confirmacao?.resposta === 'confirmou' ? '☑' : '☐'}</td><td class="caixa">☐</td><td class="caixa">☐</td></tr>`).join('')}</tbody>
    </table>` : '<p>Nenhum horário marcado para este dia.</p>'}
    ${todos.length ? (() => { const r = P.resumo(todos); return `<p class="folha-resumo"><b>Resumo:</b> ${r.total} marcados · ${r.veio} vieram · ${r.fechou} fecharam · ${r.naoFechou} não fecharam · ${r.faltou} faltaram · ${r.pendentes} ainda sem desfecho</p>`; })() : ''}
    <p class="folha-assina">Conferido por: ________________________________ &nbsp; Horário: ________</p>
    <p class="folha-pe">Quem conhece, Indyca! 🏎</p>`;
  document.body.classList.add('imprimindo-folha');
  const limpar = () => { document.body.classList.remove('imprimindo-folha'); window.removeEventListener('afterprint', limpar); };
  window.addEventListener('afterprint', limpar);
  window.print();
  setTimeout(limpar, 60000);   // navegador que não dispara afterprint
}

function statCard(cls, num, lbl, ico, mini = false) {
  return `<div class="stat ${cls}${mini ? ' mini' : ''}">
    <div class="stat-top"><span class="lbl">${lbl}</span><span class="ico">${svg(ico)}</span></div>
    <div class="num"${Number.isInteger(num) ? ` data-num="${num}"` : ''}>${num}</div>
  </div>`;
}

/* Tela Agenda: a fila inteira, na mesma ordem do Início — o que está mais perto
   de acontecer primeiro, agrupado por dia. Quem já VEIO não aparece aqui (está
   no CRM, ou na aba "Na oficina" do Início); a BUSCA acha qualquer um, inclusive
   concluídos, para reabrir ou reagendar. */
function htmlDaAgenda(lista, agora, buscando) {
  if (!lista.length) return buscando
    ? vazio(I.search, 'Nada encontrado', 'Tente pelo nome, pela placa ou pelo telefone.')
    : vazio(I.calendar, 'Agenda limpa', 'Nenhum horário pendente. Quem já veio está no funil.');
  let html = '', secao = null, dia = null;
  for (const a of porProximidade(lista, agora)) {
    if (a.secao !== secao) {
      secao = a.secao; dia = null;
      html += `<div class="lista-sep forte">${secao === 'proximos' ? 'A seguir' : 'Já passaram'}</div>`;
    }
    if (a.data !== dia) { dia = a.data; html += `<div class="lista-sep">${esc(rotuloDia(a.data, agora.data))}</div>`; }
    html += appointmentCard(a, { agora, comChegada: a.data === agora.data && ['aguardando', 'confirmado'].includes(a.status) && a.compareceu !== 1 });
  }
  return html;
}
async function renderAgenda(opts = {}) {
  const meuConsultor = state.perfil?.consultor_id || null;
  // "Minha agenda" lembra a escolha neste aparelho (sem armazenamento: começa desligada)
  if (state.minhaAgenda === undefined) { try { state.minhaAgenda = localStorage.getItem('indycar_minha_agenda') === '1'; } catch { state.minhaAgenda = false; } }
  const buscar = async (q) => {
    const qs = new URLSearchParams();
    if (q) qs.set('q', q);
    if (meuConsultor && state.minhaAgenda) qs.set('consultor_id', meuConsultor);
    const todos = await api('GET', '/agendamentos' + (qs.toString() ? '?' + qs : ''));
    return q ? todos : todos.filter(a => !['oficina', 'resolvidos'].includes(grupoDoDia(a)));
  };
  // filtros "só sem telefone" e "sem confirmação" (vêm do chip do Início ou dos botões da barra)
  const semConf = (a) => a.status === 'aguardando' && !a.confirmado && a.confirmacao?.resposta !== 'confirmou' && a.data >= agoraSP().data;
  const semTel = (l) => { let r = state.agendaSemTel ? l.filter(a => !a.telefone) : l; if (state.agendaSemConf) r = r.filter(semConf); return r; };
  const pintar = (itens, q, animar) => {
    const box = $('#agendaList');
    if (!box) return;
    // na busca nada "sai": ela mostra todo mundo, inclusive quem já foi para o CRM
    if (q) box.removeAttribute('data-saida'); else box.dataset.saida = 'desfecho';
    const vis = semTel(itens);
    pintarLista(box, ((state.agendaSemTel || state.agendaSemConf) && !vis.length)
      ? vazio(I.check, state.agendaSemConf ? 'Todo mundo confirmado' : 'Todo mundo com telefone', state.agendaSemConf ? 'Nenhum horário à frente esperando confirmação. 🏁' : 'Nenhum agendamento pendente sem telefone. 🏁')
      : htmlDaAgenda(vis, agoraSP(), !!q), animar);
    bindApptActions(box);
    const n = itens.filter(a => !a.telefone).length;
    const b = $('#btnSemTel');
    if (b) { b.hidden = !n && !state.agendaSemTel; b.classList.toggle('ativo', !!state.agendaSemTel); b.setAttribute('aria-pressed', String(!!state.agendaSemTel));
      b.innerHTML = `${svg(I.alerta)} Sem telefone <em class="tab-num">${n}</em>`; }
    const nc = itens.filter(semConf).length, bc = $('#btnSemConf');
    if (bc) { bc.hidden = !nc && !state.agendaSemConf; bc.classList.toggle('ativo', !!state.agendaSemConf); bc.setAttribute('aria-pressed', String(!!state.agendaSemConf));
      bc.innerHTML = `${svg(I.check)} Sem confirmação <em class="tab-num">${nc}</em>`; }
    state._repintar = () => { if (state.route === 'agenda') pintar(itens, q, false); };
  };

  const q0 = state.agendaQ || '';
  const lista = await buscar(q0);
  if (opts.vez && opts.vez !== state._vez) return;

  /* Atualização silenciosa (depois de marcar, editar, excluir): só a LISTA é
     repintada. Recriar a barra de busca apagaria o que a pessoa está digitando
     e tiraria o cursor do campo. */
  if (opts.quieto && $('#agendaList') && $('#qAgenda')) return pintar(lista, q0, false);

  view.innerHTML = `
    <div class="toolbar">
      <!-- sem botão "Novo agendamento" aqui: o do topo da página já faz isso -->
      <div class="search larga">${svg(I.search)}<input id="qAgenda" type="search" enterkeyhint="search" placeholder="Cliente, placa ou telefone" value="${esc(q0)}" aria-label="Buscar agendamento"></div>
      <button type="button" class="btn" id="btnVerSemana" title="Ver a semana em grade, com ocupação por dia">${svg(I.calendar)} Semana</button>
      <button type="button" class="icon-btn so-tela" id="btnImprimirAgenda" title="Imprimir a folha de um dia" aria-label="Imprimir a folha de um dia">${svg(I.imprimir)}</button>
      ${meuConsultor ? `<button type="button" class="btn filtro-meus${state.minhaAgenda ? ' ativo' : ''}" id="btnMinhaAgenda" aria-pressed="${!!state.minhaAgenda}"
        title="Só os horários em que você é o consultor">${svg(I.user)} Minha agenda</button>` : ''}
      <button type="button" class="btn filtro-semtel" id="btnSemTel" hidden
              title="Mostrar só quem está sem telefone (não recebe lembrete nem pós-venda)"></button>
      <button type="button" class="btn filtro-semtel" id="btnSemConf" hidden
              title="Só os horários à frente que ainda não foram confirmados, peça pelo link (✓ no cartão)"></button>
    </div>
    <div class="panel"><h2 class="so-leitor">Horários marcados</h2><div class="panel-body lista" id="agendaList"></div></div>`;
  pintar(lista, q0, !opts.quieto);
  $('#btnSemTel').addEventListener('click', () => { state.agendaSemTel = !state.agendaSemTel; route(); });
  $('#btnSemConf').addEventListener('click', () => { state.agendaSemConf = !state.agendaSemConf; route(); });
  $('#btnVerSemana').addEventListener('click', () => route('semana'));
  $('#btnImprimirAgenda').addEventListener('click', () => abrirImpressao(null));
  $('#btnMinhaAgenda')?.addEventListener('click', () => {
    state.minhaAgenda = !state.minhaAgenda;
    try { localStorage.setItem('indycar_minha_agenda', state.minhaAgenda ? '1' : '0'); } catch { /* ok */ }
    route();
  });
  $('#qAgenda').addEventListener('input', debounce(async e => {
    const q = e.target.value.trim();
    state.agendaQ = q;
    const r = await buscar(q);
    // resposta de uma busca antiga não pinta por cima da mais nova
    if (state.route === 'agenda' && (state.agendaQ || '') === q) pintar(r, q, false);
  }, 250));
}

async function renderClientes(opts = {}) {
  const q0 = state.clientesQ || '';
  const list = await api('GET', '/clientes' + (q0 ? '?q=' + encodeURIComponent(q0) : ''));
  if (opts.vez && opts.vez !== state._vez) return;
  // atualização silenciosa (depois de salvar/excluir): só a tabela, sem apagar a busca
  if (opts.quieto && $('#cliBody') && $('#qCli')) { $('#cliBody').innerHTML = clienteRows(list, q0); bindCliRows(); return; }
  view.innerHTML = `
    <div class="toolbar">
      <div class="left"><div class="search">${svg(I.search)}<input id="qCli" type="search" enterkeyhint="search" placeholder="Buscar por nome, telefone ou placa…" value="${esc(q0)}" aria-label="Buscar cliente"></div>
        <span class="badge-pill bp-gray" id="cliTotal">${list.length} ${list.length === 1 ? 'cliente' : 'clientes'}</span></div>
      <button class="btn primary" data-acao="novo-cliente">${svg(I.plus)} Novo cliente</button>
    </div>
    <div class="panel"><div class="tabela-rolagem" tabindex="0" role="region" aria-label="Tabela, role de lado para ver tudo"><table class="table cli-tabela"><thead><tr>
      <th>Nome</th><th>Telefone</th><th>Carro</th><th>Placa</th><th>Origem</th><th></th>
    </tr></thead><tbody id="cliBody">${clienteRows(list, q0)}</tbody></table></div></div>`;
  bindCliRows();
  $('#qCli').addEventListener('input', debounce(async e => {
    const q = e.target.value.trim();
    state.clientesQ = q;
    const r = await api('GET', '/clientes' + (q ? '?q=' + encodeURIComponent(q) : ''));
    if (state.route !== 'clientes' || (state.clientesQ || '') !== q) return;   // resposta velha não pinta
    $('#cliBody').innerHTML = clienteRows(r, q); bindCliRows();
    const t = $('#cliTotal'); if (t) t.textContent = `${r.length} ${r.length === 1 ? 'cliente' : 'clientes'}`;
  }, 250));
}
/* Marquinhas discretas na lista: 🎂 quando o aniversário está a até 7 dias
   (ou é hoje) e 🔕 quando a pessoa pediu para não receber mensagem automática. */
function marcasDoCliente(c) {
  const hoje = agoraSP().data;
  const dias = diasParaAniversario(c.nascimento, hoje);
  const m = [];
  if (dias !== null && dias <= 7) m.push(`<span class="marca" title="${dias === 0 ? 'Aniversário HOJE' : `Aniversário em ${dias} dia${dias === 1 ? '' : 's'} (${esc(c.nascimento_tela)})`}">🎂</span>`);
  if (c.aceita_mensagens === 0) m.push(`<span class="marca" title="Não recebe mensagens automáticas${c.aceita_mensagens_motivo ? ': ' + esc(c.aceita_mensagens_motivo) : ''}">🔕</span>`);
  return m.join('');
}
function clienteRows(list, q) {
  if (!list.length) return `<tr><td colspan="6">${q
    ? vazio(I.search, 'Nenhum cliente com esse termo', 'Tente só o primeiro nome, os números do telefone ou a placa.')
    : vazio(I.user, 'Nenhum cliente ainda', 'O primeiro agendamento com telefone cria a ficha sozinho, ou use "Novo cliente".')}</td></tr>`;
  return list.map(c => `<tr data-id="${c.id}">
    <td><b>${esc(c.nome)}</b> ${marcasDoCliente(c)}</td>
    <td>${c.telefone ? `<span class="tel"><a href="${esc(linkTel(c.telefone))}">${esc(mascaraTelefone(c.telefone) || c.telefone)}</a>
      <button type="button" class="copiar" data-copiar="${esc(c.telefone)}" title="Copiar telefone" aria-label="Copiar telefone de ${esc(c.nome)}">${svg(I.copiar)}</button></span>` : '—'}</td>
    <td>${esc(c.veiculo||'—')}</td><td>${esc(c.placa||'—')}</td>
    <td><span class="badge-pill bp-gray">${esc(c.origem||'—')}</span></td>
    <td><div class="actions">
      <button class="icon-btn wa" data-act="wa" title="WhatsApp" aria-label="Mandar WhatsApp para ${esc(c.nome)}">${svg(I.wa)}</button>
      <button class="icon-btn" data-act="edit" title="Abrir ficha" aria-label="Abrir ficha de ${esc(c.nome)}">${svg(I.edit)}</button>
      <button class="icon-btn red so-gestor" data-act="del" title="Excluir" aria-label="Excluir ${esc(c.nome)}">${svg(I.trash)}</button>
    </div></td></tr>`).join('');
}
function bindCliRows() {
  $$('#cliBody tr[data-id]').forEach(tr => {
    const id = tr.dataset.id; // uuid (string)
    tr.querySelector('[data-act="edit"]')?.addEventListener('click', () => openClienteModal(id));
    tr.querySelector('[data-act="wa"]')?.addEventListener('click', () => openWhatsappModal(null, id));
    tr.querySelector('[data-act="del"]')?.addEventListener('click', () => {
      // clientes é compartilhada: o banco pode recusar se houver agendamento ligado (a linha volta com o aviso)
      const nome = tr.querySelector('b')?.textContent || '';
      apagarComDesfazer(id, `Cliente ${nome} excluído`, () => api('DELETE', `/clientes/${id}`));
    });
  });
}

async function renderEquipe() {
  /* Consultores = quem atende o carro na recepção. Cada um pode ser ligado a
     um LOGIN (perfis): é isso que liga "Minha agenda", a tarefa automática para
     a pessoa certa e o aviso de atraso.
     RODADA 4: "Ligar a …" com UM clique quando o sistema reconhece a pessoa
     pelo nome; carga dos próximos 7 dias em barrinhas; "Distribuir" os
     horários de hoje/amanhã sem consultor para quem tem menos carros. */
  const hoje = agoraSP().data, amanha = P.dia(hoje, 1);
  const gestor = document.body.classList.contains('gestor');
  const [list, semana, nomes, sugestoes, livresHoje] = await Promise.all([
    api('GET', '/consultores'),
    api('GET', `/agendamentos?de=${hoje}&ate=${P.dia(hoje, 6)}`).catch(() => []),
    gestor ? api('GET', '/equipe/nomes').catch(() => []) : [],
    gestor ? api('GET', '/consultores/sugestoes-login').catch(() => []) : [],
    api('GET', `/horarios-livres/dia?data=${hoje}`, null, { repetir: false }).catch(() => null),   // rodada 5: próximo horário livre de cada um hoje
  ]);
  const proximoLivre = (id) => (livresHoje?.horarios || []).find(h => (h.consultores_livres || []).includes(id))?.hora || null;
  state.consultores = list;
  const carga = P.cargaSemana(semana, hoje, 7);
  const de = (id, i) => (carga[id] || [])[i] || 0;
  const login = (c) => nomes.find(n => n.id === c.perfil_id)?.nome;
  const sug = (c) => sugestoes.find(s => s.consultor_id === c.id);
  const semHoje = carga.sem[0], semAmanha = carga.sem[1];
  const maxDia = Math.max(1, ...Object.entries(carga).filter(([k]) => k !== 'datas').flatMap(([, v]) => v));
  const barras = (id) => `<span class="carga-semana" role="img" aria-label="Próximos 7 dias: ${carga.datas.map((d, i) => `${rotuloDia(d, hoje)} ${de(id, i)}`).join(', ')}">
      ${carga.datas.map((d, i) => `<i style="--h:${Math.round(de(id, i) / maxDia * 100)}%" title="${esc(rotuloDia(d, hoje))}: ${de(id, i)}"></i>`).join('')}</span>`;
  view.innerHTML = `${pilulasConfig('equipe')}
    <div class="toolbar"><div class="left">
      ${semHoje ? `<span class="badge-pill bp-orange" title="Horários de hoje sem consultor">${semHoje} hoje sem consultor</span>` : ''}</div>
      <div class="left">
        ${gestor && (semHoje || semAmanha) ? `<button class="btn" id="btnDistribuir" title="Dá os horários sem consultor para quem tem menos carros (sem dois no mesmo horário)">${svg(I.user)} Distribuir ${semHoje + semAmanha} sem consultor</button>` : ''}
        <button class="btn primary so-gestor" data-acao="novo-consultor">${svg(I.plus)} Novo consultor</button></div></div>
    <div class="panel"><div class="tabela-rolagem" tabindex="0" role="region" aria-label="Tabela, role de lado para ver tudo"><table class="table"><thead><tr>
      <th scope="col">Consultor</th><th scope="col">Login</th><th scope="col">Hoje</th><th scope="col">Amanhã</th><th scope="col">Próx. 7 dias</th><th scope="col">Status</th><th scope="col"><span class="so-leitor">Ações</span></th></tr></thead>
      <tbody>${list.length ? list.map(c => `<tr data-id="${esc(c.id)}">
        <td><span style="display:inline-flex;align-items:center;gap:9px">
          <i style="width:12px;height:12px;border-radius:50%;background:${esc(c.cor)};display:inline-block" aria-hidden="true"></i>
          <b>${esc(c.nome)}</b></span>${c.telefone ? `<br><small class="muted">${esc(mascaraTelefone(c.telefone))}</small>` : ''}</td>
        <td>${login(c) ? `<span class="badge-pill bp-green" title="Ligado ao login: Minha agenda, tarefas e avisos vão para esta pessoa">${esc(login(c))}</span>`
          : sug(c) ? `<button type="button" class="btn mini primary" data-ligar="${esc(c.id)}" data-perfil="${esc(sug(c).perfil_id)}" data-nome="${esc(sug(c).nome)}"
              title="O sistema reconheceu a pessoa pelo nome, confira e ligue com um clique">${svg(I.chave)} Ligar a ${esc(sug(c).nome)}</button>`
          : '<span class="muted" title="Sem login ligado: tarefas automáticas vão para o gestor">—</span>'}</td>
        <td><span class="carga-chip">${de(c.id, 0)} ${de(c.id, 0) === 1 ? 'carro' : 'carros'}</span>${c.ativo && livresHoje?.aberto ? `<br><small class="muted" title="Primeira meia hora livre dele hoje">${proximoLivre(c.id) ? 'livre às ' + esc(proximoLivre(c.id)) : 'sem vaga hoje'}</small>` : ''}</td>
        <td><span class="carga-chip">${de(c.id, 1)}</span></td>
        <td>${barras(c.id)}</td>
        <td><span class="badge-pill ${c.ativo ? 'bp-green' : 'bp-gray'}">${c.ativo ? 'Ativo' : 'Inativo'}</span></td>
        <td><div class="actions">
          <button class="icon-btn so-gestor" data-act="edit" title="Editar" aria-label="Editar ${esc(c.nome)}">${svg(I.edit)}</button>
          <button class="icon-btn red so-gestor" data-act="del" title="Excluir" aria-label="Excluir ${esc(c.nome)}">${svg(I.trash)}</button>
        </div></td></tr>`).join('')
        : `<tr><td colspan="7">${vazio(I.user, 'Nenhum consultor', 'Cadastre quem atende no balcão para ligar cada agendamento a uma pessoa.')}</td></tr>`}
      ${carga.sem.some(Boolean) ? `<tr class="muted"><td><b>Sem consultor</b></td><td>—</td><td>${semHoje}</td><td>${semAmanha}</td><td>${barras('sem')}</td><td></td><td></td></tr>` : ''}
      </tbody></table></div></div>`;
  ligarPilulasConfig();
  $$('tr[data-id]', view).forEach(tr => {
    const id = tr.dataset.id; // uuid (string)
    tr.querySelector('[data-act="edit"]')?.addEventListener('click', () => openConsultorModal(id));
    tr.querySelector('[data-act="del"]')?.addEventListener('click', async () => {
      if (!confirm('Excluir consultor? Os agendamentos dele ficam sem consultor.')) return;
      try { await api('DELETE', `/consultores/${id}`); toast('Consultor excluído'); await loadConsultores(); renderEquipe(); }
      catch (e) { toast(e.message, 'err'); }
    });
  });
  // um clique liga consultor ↔ login (com Desfazer)
  $$('[data-ligar]', view).forEach(b => b.addEventListener('click', async () => {
    b.disabled = true;
    try {
      await api('PUT', `/consultores/${b.dataset.ligar}`, { perfil_id: b.dataset.perfil });
      await loadConsultores();
      toast(`Ligado a ${b.dataset.nome}: "Minha agenda", tarefas e avisos vão para essa pessoa`, 'ok', { acao: { rotulo: 'Desfazer', fn: async () => {
        await api('PUT', `/consultores/${b.dataset.ligar}`, { perfil_id: null }); await loadConsultores(); toast('Desfeito, consultor sem login'); renderEquipe();
      } } });
      renderEquipe();
    } catch (e) { b.disabled = false; toast(e.message, 'err'); }
  }));
  $('#btnDistribuir')?.addEventListener('click', async (ev) => {
    const b = ev.currentTarget;
    if (!confirm(`Distribuir ${semHoje + semAmanha} horários de hoje e amanhã sem consultor? Cada um vai para quem tem menos carros naquele dia.`)) return;
    b.disabled = true;
    try {
      const [r1, r2] = await Promise.all([hoje, amanha].map(d => api('POST', '/consultores/distribuir', { data: d })));
      const feitos = r1.atribuidos + r2.atribuidos, sobra = r1.sem_vaga + r2.sem_vaga;
      toast(feitos ? `${feitos} ${feitos === 1 ? 'horário ganhou' : 'horários ganharam'} consultor${sobra ? ` · ${sobra} sem vaga (todos ocupados naquela hora)` : ''}`
        : 'Nenhum horário coube: todos os consultores já têm carro naqueles horários', feitos ? 'ok' : 'err');
      esquecerDias(); renderEquipe();
    } catch (e) { b.disabled = false; toast(e.message, 'err'); }
  });
}

/* ============================================================================
   PENDÊNCIAS (rodada 4, só gestor) — o que deixa o CRM incompleto:
   1. Concluídos SEM VALOR: preenche ali mesmo (Enter salva); o servidor grava
      no horário e no lead do CRM (valor_pago), que é o faturamento.
   2. Horários de MAIS DE 7 DIAS sem desfecho: somem do Início e prendem o lead.
      Aqui ganham os desfechos de sempre — e "Não veio" SEM avisar o cliente
      (mandar "sentimos sua falta" semanas depois seria estranho).
   Nada é migrado sozinho: quem decide cada um é a pessoa.
   ============================================================================ */
async function renderPendencias(opts = {}) {
  if (!document.body.classList.contains('gestor')) {
    view.innerHTML = vazio(I.cadeado, 'Só para o gestor', 'Esta tela é do gestor ou do administrador. Se precisar, peça para alguém com esse acesso.');
    return;
  }
  const [vals, antigas, entregues] = await Promise.all([api('GET', '/valores/pendentes'), api('GET', '/pendencias-antigas'),
    api('GET', '/patio/entregues', null, { repetir: false }).catch(() => [])]);
  if (opts.vez && opts.vez !== state._vez) return;
  const itens = vals.itens || [];
  const limiteFechamento = opts.limiteFechamento || 6;
  state._preenchidoSessao = state._preenchidoSessao || 0;
  const linhaValor = (a) => `<tr data-id="${esc(a.id)}">
      <td>${esc(dataBR(a.data))}<br><small class="muted">${esc(a.hora)}</small></td>
      <td><b>${esc(a.cliente_nome)}</b>${a.veiculo || a.placa ? `<br><small class="muted">${esc([a.veiculo, a.placa].filter(Boolean).join(' · '))}</small>` : ''}</td>
      <td>${esc(a.servico)}${a.consultor_nome ? `<br><small class="muted">${esc(a.consultor_nome)}</small>` : ''}</td>
      <td><div class="campo-valor mini"><span aria-hidden="true">R$</span>
        <input inputmode="decimal" autocomplete="off" placeholder="0,00" data-valor="${esc(a.id)}" aria-label="Valor do serviço de ${esc(a.cliente_nome)} em ${esc(dataBR(a.data))}"></div></td>
      <td><div class="actions">
        <button type="button" class="icon-btn" data-sugerir="${esc(a.id)}" title="Sugerir valor" aria-label="Sugerir valor para ${esc(a.cliente_nome)}">${svg(I.money)}</button>
        <button type="button" class="btn mini primary" data-salvar="${esc(a.id)}">Salvar</button></div></td></tr>`;
  const cartaoAntigo = (a, agora) => corpoDoCartao(a, agora, `
      <button class="act green solido" data-act="concluido">${svg(I.check)} Veio e fechou</button>
      <button class="act orange" data-act="nao_fechou">${svg(I.flag)} Veio e não fechou</button>
      <button class="act red" data-antigo="nao_veio" title="Marca que não veio SEM mandar o WhatsApp de falta (o horário já passou faz tempo)">${svg(I.x)} Não veio (sem avisar)</button>
      <span class="act-fim"><button class="act ico" data-act="editar" title="Editar" aria-label="Editar agendamento">${svg(I.edit)}</button></span>`);
  const cartaoEntregue = (a, agora) => corpoDoCartao(a, agora, `
      <button class="act green solido" data-act="concluido">${svg(I.check)} Veio e fechou</button>
      <button class="act orange" data-act="nao_fechou">${svg(I.flag)} Veio e não fechou</button>
      <span class="act-fim"><button class="act ico" data-act="editar" title="Editar" aria-label="Editar agendamento">${svg(I.edit)}</button></span>`);
  const agora = agoraSP();
  view.innerHTML = `
    <div class="toolbar"><div class="left"><h1>Pendências</h1>
      <span class="badge-pill bp-orange">${itens.length} sem valor</span>
      <span class="badge-pill bp-gray">${antigas.length} horários sem desfecho</span>
      ${entregues.length ? `<span class="badge-pill bp-purple">${entregues.length} entregues no Pátio</span>` : ''}</div></div>
    ${entregues.length ? `<div class="panel">
      <div class="panel-head"><h2>${svg(ICO_PATIO)} Entregues no Pátio sem desfecho</h2>
        <span class="panel-sub">o carro já saiu da oficina, marque o desfecho com o valor</span></div>
      <div class="panel-body lista" id="pdEntregues" data-saida="tudo">${entregues.map(a => cartaoEntregue(a, agora)).join('')}</div>
    </div>` : ''}
    <div class="panel">
      <div class="panel-head"><h2>${svg(I.money)} Concluídos sem valor</h2>
        <span class="panel-sub">últimos ${esc(vals.dias)} dias · o valor vai para o faturamento do funil</span>
        <span class="panel-sub" id="pdTotal" aria-live="polite">${state._preenchidoSessao ? 'preenchido agora: ' + esc(P.reais(state._preenchidoSessao)) : ''}</span></div>
      ${itens.length ? `<div class="tabela-rolagem" tabindex="0" role="region" aria-label="Tabela, role de lado para ver tudo"><table class="table tabela-valores"><thead><tr>
          <th scope="col">Quando</th><th scope="col">Cliente</th><th scope="col">Serviço</th><th scope="col">Valor</th><th scope="col"><span class="so-leitor">Ações</span></th></tr></thead>
        <tbody id="pdValores">${itens.map(linhaValor).join('')}</tbody></table></div>`
      : `<div class="panel-body">${vazio(I.check, 'Todo serviço concluído tem valor 🏁', 'Quando alguém fechar sem valor, ele aparece aqui para você completar.')}</div>`}
    </div>
    <div class="panel">
      <div class="panel-head"><h2>${svg(I.relogio)} Fechar dias anteriores</h2>
        <span class="panel-sub">Veja os horários que ficaram sem desfecho</span></div>
      <div class="panel-body lista" id="pdAntigas" data-saida="tudo">${antigas.length ? antigas.slice(0, limiteFechamento).map(a => cartaoAntigo(a, agora)).join('')
        : vazio(I.check, 'Nada antigo pendente', 'Os horários dos dias anteriores têm desfecho.')}</div>
      ${antigas.length > limiteFechamento ? `<div class="panel-body"><button class="btn" id="pdMais">Mostrar mais horários</button></div>` : ''}
    </div>`;

  // ---- valores
  $$('[data-valor]', view).forEach(inp => {
    inp.addEventListener('input', () => { const m = P.mascaraValor(inp.value); if (m !== inp.value) inp.value = m; });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); salvarValor(inp.dataset.valor); } });
  });
  $$('[data-salvar]', view).forEach(b => b.addEventListener('click', () => salvarValor(b.dataset.salvar)));
  $$('[data-sugerir]', view).forEach(b => b.addEventListener('click', async () => {
    b.disabled = true;
    try {
      const s = await api('GET', `/agendamentos/${b.dataset.sugerir}/valor-sugerido`);
      const inp = $(`[data-valor="${b.dataset.sugerir}"]`);
      if (s?.valor > 0 && inp) { inp.value = s.valor.toFixed(2).replace('.', ','); inp.focus(); toast(`Sugestão: ${P.reais(s.valor)} (${s.rotulo})`); }
      else toast('Sem sugestão para este serviço, digite o valor', 'err');
    } catch (e) { toast(e.message, 'err'); }
    finally { b.disabled = false; }
  }));
  async function salvarValor(id) {
    const inp = $(`[data-valor="${id}"]`), tr = inp?.closest('tr');
    const v = P.valorDeTela(inp?.value);
    if (!(v > 0)) { inp?.focus(); return toast('Digite o valor do serviço, ex.: 350 ou 1.250,00', 'err'); }
    const b = $(`[data-salvar="${id}"]`); if (b) b.disabled = true;
    try {
      const r = await api('PUT', `/agendamentos/${id}/valor`, { valor: v });
      state._preenchidoSessao += v;
      $('#pdTotal').textContent = 'preenchido agora: ' + P.reais(state._preenchidoSessao);
      toast(`${P.reais(v)} salvo${r.lead_atualizado ? ', o funil já conta no faturamento' : ''}`);
      // vai para o próximo campo sem precisar de mouse
      const prox = tr?.nextElementSibling?.querySelector('[data-valor]');
      if (tr) { tr.classList.add('saindo-linha'); setTimeout(() => tr.remove(), 300); }
      prox?.focus();
      refreshBadge(true);
    } catch (e) { toast(e.message, 'err'); if (b) b.disabled = false; }
  }

  // ---- entregues no Pátio: os dois desfechos de visita (o selo da etapa entra sozinho)
  if ($('#pdEntregues')) bindApptActions($('#pdEntregues'));
  // ---- antigos: desfechos de sempre + "Não veio" sem WhatsApp
  $('#pdMais')?.addEventListener('click', () => renderPendencias({...opts, limiteFechamento: limiteFechamento + 6}).catch(e => toast(e.message, 'err')));
  const box = $('#pdAntigas');
  bindApptActions(box);
  $$('[data-antigo]', box).forEach(b => b.addEventListener('click', async () => {
    const card = b.closest('.appt');
    if (!confirm(`Marcar ${card.dataset.nome || 'o cliente'} como "Não veio"? Nenhuma mensagem é enviada.`)) return;
    b.disabled = true;
    try {
      await api('PUT', `/agendamentos/${card.dataset.id}`, { status: 'nao_veio', avisar_cliente: false });
      await sairDoCartao(card);
      toast(`${card.dataset.nome || 'Cliente'}: marcado "Não veio" (sem mensagem)`);
      refreshBadge(true);
    } catch (e) { b.disabled = false; toast(e.message, 'err'); }
  }));
}

function statusClass(s){return {concluido:'bp-purple',compareceu:'bp-green',confirmado:'bp-green',
  nao_veio:'bp-red',nao_fechou:'bp-orange',em_atendimento:'bp-blue',aguardando:'bp-orange'}[s]||'bp-gray';}

// (Aba Arsenal removida a pedido — os serviços seguem alimentando o autocomplete
//  de agendamento e o contexto da IA, sem preços nem duração.)

// ============================================================================
// CONFIGURAÇÕES — "Minha conta", "Oficina" e "Equipe e acessos"
// Cuidado com o nome: o item EQUIPE do menu lateral é outra coisa (consultores
// que atendem o cliente). Aqui é quem tem LOGIN — o mesmo dos três sistemas.
// ============================================================================
/* Rodada 11: Configurações ficou só com o que é da Agenda: Oficina (dados e janelas) e Consultores.
   "Minha conta" mora no menu da pessoa (canto de cima) e "Equipe e acessos" no Atendimento › Equipe. */
function pilulasConfig(ativa) {
  const p = (rota, rotulo) => `<button type="button" class="pilula ${ativa === rota ? 'ativa' : ''}" data-cfg-rota="${rota}">${rotulo}</button>`;
  return `<div class="toolbar"><div class="left"><h1>Configurações</h1></div></div>
    <div class="pilulas" id="cfgPilulas">${p('configuracoes', 'Oficina')}${p('equipe', 'Consultores')}</div>`;
}
function ligarPilulasConfig() {
  $$('#cfgPilulas [data-cfg-rota]', view).forEach(b => b.addEventListener('click', () => route(b.dataset.cfgRota)));
}

async function renderConfiguracoes() {
  view.innerHTML = `${pilulasConfig('configuracoes')}<div id="cfgConteudo">${esqueletoFormulario()}</div>`;
  ligarPilulasConfig();
  await cfgOficina($('#cfgConteudo'));
}

/** Recado embaixo do formulário: verde quando deu certo, vermelho quando não. */
function recado(seletor, texto, ok) {
  const el = $(seletor);
  if (!el) return;
  el.textContent = texto;                       // textContent: nada de HTML aqui
  el.className = 'form-msg ' + (ok ? 'ok' : 'erro');
  el.hidden = false;
}

async function cfgOficina(box) {
  const [empresa, janelas] = await Promise.all([
    api('GET', '/empresa'), api('GET', '/janelas'),
  ]);
  box.innerHTML = `
    <div class="cols">
      <div class="panel">
        <div class="panel-head"><h2>${svg(I.loja)} Dados da oficina</h2></div>
        <div class="panel-body">
          <div class="field"><label for="of_nome">Nome *</label>
            <input id="of_nome" value="${esc(empresa.nome)}" placeholder="IndyCar Centro Automotivo"></div>
          <div class="field"><label>Endereço</label>
            <input id="of_end" value="${esc(empresa.endereco)}" placeholder="Av. Bandeirantes, 875, Taubaté/SP"></div>
          <div class="field"><label>Slogan</label>
            <input id="of_slogan" value="${esc(empresa.slogan)}" placeholder="Quem conhece, indica!"></div>
          <div class="field"><label>Telefone</label>
            <input id="of_tel" type="tel" autocomplete="tel" value="${esc(empresa.telefone)}" placeholder="12 99999-9999"></div>
          <div><button class="btn primary so-gestor" id="of_salvar">${svg(I.check)} Salvar dados</button></div>
          <p class="form-msg" id="of_msg" hidden></p>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><h2>${svg(I.relogio)} Janelas de agendamento</h2>
          <span class="badge-pill bp-gray">${janelas.length} janelas</span></div>
        <div class="panel-body">
          <p class="muted">Os horários que a IA oferece no WhatsApp. Só leitura.</p>
          <div class="tabela-rolagem" tabindex="0" role="region" aria-label="Tabela, role de lado para ver tudo">
            <table class="table">
              <thead><tr><th>Tipo de serviço</th><th>Dias</th><th>Faixa de horário</th><th>Observação</th></tr></thead>
              <tbody>${janelas.length ? janelas.map(j => `<tr>
                <td><b>${esc(j.tipo_servico)}</b></td>
                <td><span class="badge-pill bp-gray">${esc(DIAS_LABEL[j.dias] || j.dias)}</span></td>
                <td>${esc(j.inicio)} às ${esc(j.fim)}</td>
                <td class="muted">${esc(j.observacao || '—')}</td>
              </tr>`).join('')
                : '<tr><td colspan="4" class="empty">Nenhuma janela cadastrada, a IA não tem horário para oferecer.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>`;

  $('#of_salvar').addEventListener('click', async () => {
    const nome = $('#of_nome').value.trim();
    if (!nome) return recado('#of_msg', 'A oficina precisa de um nome.', false);
    const btn = $('#of_salvar'); btn.disabled = true;
    try {
      await api('PUT', '/empresa', {
        nome,
        endereco: $('#of_end').value.trim(),
        slogan:   $('#of_slogan').value.trim(),
        telefone: $('#of_tel').value.trim(),
      });
      await loadEmpresa();
      recado('#of_msg', 'Dados da oficina salvos.', true);
      toast('Dados da oficina salvos');
    } catch (e) { recado('#of_msg', 'Não consegui salvar: ' + e.message, false); }
    finally { btn.disabled = false; }
  });
}

// ============================================================================
// MODAIS
// ============================================================================
const overlay = $('#modalOverlay'), modal = $('#modal');
const FOCAVEIS = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
let _focoAntes = null;
/* Quem abriu um modal que ESPERA resposta (ex.: o valor do "Veio e fechou")
   é avisado quando ele fecha sem resposta — Esc, ×, clique fora ou outro modal. */
let _aoFecharModal = null;
const avisarFechamento = () => { const cb = _aoFecharModal; _aoFecharModal = null; try { cb?.(); } catch { /* segue */ } };
/* Abre o modal, leva o foco para o primeiro campo e devolve o foco a quem o
   abriu quando fechar. O Tab fica PRESO dentro do modal (ver tecla abaixo). */
function openModal(html){
  avisarFechamento();
  if (!overlay.classList.contains('open')) _focoAntes = document.activeElement;
  modal.innerHTML = html;
  overlay.classList.add('open');
  const titulo = $('.modal-head h2, .modal-head h3', modal);
  if (titulo) { titulo.id = 'modalTitulo'; modal.setAttribute('aria-labelledby', 'modalTitulo'); }
  $$('.modal-close', modal).forEach(b => { if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', 'Fechar'); });
  // o prefixo vale para CADA seletor da lista (senão só o primeiro ganhava o ".modal-body")
  const noCorpo = FOCAVEIS.split(',').map(s => '.modal-body ' + s).join(',');
  const primeiro = $$(noCorpo, modal).find(el => el.offsetParent !== null) || $('.modal-close', modal);
  setTimeout(() => primeiro?.focus({ preventScroll: true }), 30);
}
function closeModal(){
  if (!overlay.classList.contains('open')) return;
  overlay.classList.remove('open');
  avisarFechamento();
  if (_focoAntes && _focoAntes.isConnected && typeof _focoAntes.focus === 'function') _focoAntes.focus({ preventScroll: true });
  _focoAntes = null;
}
/* R13C: nada de atributo onclick no HTML que as telas montam (a CSP passou a recusar script embutido): os botões levam
   data-acao e este ouvinte único faz o que o onclick fazia. */
document.addEventListener('click', (e) => {
  const b = e.target && e.target.closest ? e.target.closest('[data-acao]') : null;
  if (!b) return;
  const acao = b.dataset.acao;
  if (acao === 'fechar-modal') { e.preventDefault(); closeModal(); }
  else if (acao === 'novo-cliente') { e.preventDefault(); window.openClienteModal(); }
  else if (acao === 'novo-consultor') { e.preventDefault(); window.openConsultorModal(); }
});
const modalAberto = () => overlay.classList.contains('open');
overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
// Tab dentro do modal: do último campo volta ao primeiro (e vice-versa com Shift)
overlay.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !modalAberto()) return;
  const itens = $$(FOCAVEIS, modal).filter(el => el.offsetParent !== null);
  if (!itens.length) return;
  const i = itens.indexOf(document.activeElement);
  if (e.shiftKey && (i <= 0)) { e.preventDefault(); itens[itens.length - 1].focus(); }
  else if (!e.shiftKey && (i === -1 || i === itens.length - 1)) { e.preventDefault(); itens[0].focus(); }
});

/* Mini-ficha do cliente dentro do modal de agendamento: última visita, próxima
   revisão prevista e aniversário — o que ajuda quem está marcando o horário. */
function fichaMiniHtml(f) {
  if (!f) return '';
  const hoje = agoraSP().data;
  const pedacos = [];
  if (f.ultima_visita) pedacos.push(`<span>${svg(I.check)} Última visita <b>${esc(dataBR(f.ultima_visita.data))}</b> · ${esc(f.ultima_visita.servico)}</span>`);
  else pedacos.push(`<span>${svg(I.user)} <b>Primeira visita</b>, ainda não tem serviço concluído aqui</span>`);
  if (f.proxima_revisao) {
    const atrasada = f.proxima_revisao.data < hoje;
    pedacos.push(`<span class="${atrasada ? 'alerta' : ''}">${svg(I.relogio)} ${esc(f.proxima_revisao.rotulo)} prevista <b>${esc(dataBR(f.proxima_revisao.data))}</b>${atrasada ? ' (já passou)' : ''}</span>`);
  }
  if (f.nascimento) {
    const dias = diasParaAniversario(f.nascimento, hoje);
    pedacos.push(`<span>${svg(I.bolo)} Aniversário <b>${esc(f.nascimento_tela)}</b>${dias === 0 ? ', é HOJE 🎉' : dias !== null && dias <= 7 ? `, em ${dias} dia${dias === 1 ? '' : 's'}` : ''}</span>`);
  }
  if (f.aceita_mensagens === 0) pedacos.push(`<span class="alerta">${svg(I.sino_off)} Não recebe mensagem automática</span>`);
  return `<div class="ficha-mini">${pedacos.join('')}
    <button type="button" class="btn mini" data-ficha="${esc(f.id)}">${svg(I.user)} Abrir ficha</button></div>`;
}

function fieldsConsultorOptions(sel){
  return state.consultores.map(c => `<option value="${c.id}" ${c.id==sel?'selected':''}>${esc(c.nome)}</option>`).join('');
}

/* ============================================================================
   RODADA 2 — planejamento no modal, contexto do cliente, remarcar, busca global
   (as regras puras moram em planejamento.js › window.Planejamento)
   ============================================================================ */
const P = window.Planejamento;
/** Quantos carros a recepção atende na mesma meia hora: consultores ativos (mínimo 1). */
const capacidadeRecepcao = () => Math.max(1, (state.consultores || []).filter(c => c.ativo !== 0 && c.ativo !== false).length);
/** Agendamentos de um dia, guardados por 30 s (o modal pergunta a cada troca de data). */
const _doDia = new Map();
async function agendamentosDoDia(data) {
  const m = _doDia.get(data);
  if (m && m.ate > Date.now()) return m.lista;
  const lista = await api('GET', '/agendamentos?data=' + encodeURIComponent(data));
  _doDia.set(data, { lista, ate: Date.now() + 30_000 });
  return lista;
}
const esquecerDias = () => { _doDia.clear(); _vagas = null; };
/* R17: o cadastro de serviços quase não muda: guardado por 60 s. O link do Atendimento (?novo=1&tel=) pede junto
   com a tela, e o formulário abre sem esperar mais uma volta ao servidor. */
let _servicos = null;
function servicosDoCadastro() {
  if (_servicos && _servicos.ate > Date.now()) return _servicos.p;
  const p = api('GET', '/servicos').catch(() => []);
  const item = { p, ate: Date.now() + 60_000 };
  _servicos = item;
  p.then((l) => { if (!Array.isArray(l) || !l.length) { if (_servicos === item) _servicos = null; } });
  return p;
}

/* Rótulo curto de uma sugestão: "Hoje 14:00", "Amanhã 08:00", "sex 10/10 09:30". */
const rotuloSugestao = (s) => `${rotuloDia(s.data, agoraSP().data)} ${s.hora}`;

/** Busca as sugestões de horário livre e desenha os botões; clicar preenche data e hora. */
async function desenharSugestoes(box, { data, consultor_id, ignorar, aoEscolher }) {
  box.innerHTML = '<span class="muted">Procurando horários livres…</span>';
  try {
    const qs = new URLSearchParams();
    if (data) qs.set('data', data);
    if (consultor_id) qs.set('consultor_id', consultor_id);
    if (ignorar) qs.set('ignorar', ignorar);
    const r = await api('GET', '/horarios-livres?' + qs);
    if (!box.isConnected) return;
    if (!r.sugestoes?.length) { box.innerHTML = '<span class="muted">Nenhum horário livre nos próximos 14 dias. Escolha à mão.</span>'; return; }
    box.innerHTML = r.sugestoes.map((s, i) => `<button type="button" class="chip-sugestao" data-i="${i}"
        title="Usar ${esc(dataBR(s.data))} às ${esc(s.hora)}"><span class="so-leitor">Remarcar para </span>${esc(rotuloSugestao(s))}<span class="so-leitor"> às ${esc(s.hora)}</span></button>`).join('')
      + `<small class="muted">seg–sáb, 8h–17h · ${r.capacidade} ${r.capacidade === 1 ? 'carro' : 'carros'} por meia hora</small>`;
    $$('.chip-sugestao', box).forEach(b => b.addEventListener('click', () => {
      $$('.chip-sugestao', box).forEach(x => x.classList.toggle('ativo', x === b));
      aoEscolher(r.sugestoes[+b.dataset.i]);
    }));
  } catch (e) { if (box.isConnected) box.innerHTML = `<span class="muted">${esc(e.message)}</span>`; }
}

/* RODADA 5 — GRADE DE HORÁRIOS LIVRES DO DIA (/api/horarios-livres/dia): todos os
   horários que cabem naquele dia para aquele serviço (duração, janelas, consultores).
   É o mesmo serviço que a IA do Atendimento usa para oferecer horário ao cliente.
   Clicar num horário preenche data/hora; ‹ › andam o dia. */
const MOTIVO_DIA = { domingo: 'Domingo a oficina não abre.', passou: 'Esse dia já passou.', encerrado: 'O expediente desse dia já encerrou.',
  lotado: 'Esse dia está lotado para esse serviço.', fora_da_janela: 'Esse serviço não entra nesse dia (janela de agendamento).', consultor_inativo: 'Esse consultor está inativo.' };
async function desenharGradeDoDia(box, o) {
  if (!box) return;
  const data = o.data || agoraSP().data;
  box.dataset.data = data;
  box.innerHTML = '<span class="muted">Procurando os horários livres…</span>';
  const qs = new URLSearchParams({ data });
  if (o.servico) qs.set('servico', o.servico);
  if (o.consultor_id) qs.set('consultor_id', o.consultor_id);
  if (o.ignorar) qs.set('ignorar', o.ignorar);
  let r;
  try { r = await api('GET', '/horarios-livres/dia?' + qs); }
  catch (e) { if (box.isConnected) box.innerHTML = `<span class="muted">${esc(e.message)}</span>`; return; }
  if (!box.isConnected || box.dataset.data !== data) return;
  const hoje = agoraSP().data;
  const cab = `<div class="livres-cab"><span>${svg(I.calendar)} <b>${esc(cap(rotuloDia(data, hoje)))}</b> · ${esc(dataBR(data))}${r.duracao_min ? ` · ~${r.duracao_min} min` : ''}${r.janelas?.length ? ` · janela ${r.janelas.map(j => j.inicio + '–' + j.fim).join(', ')}` : ''}</span>
      <span class="livres-nav"><button type="button" class="btn mini" data-dia="-1" aria-label="Dia anterior">‹</button><button type="button" class="btn mini" data-dia="1" aria-label="Próximo dia">›</button></span></div>`;
  let miolo;
  if (!r.aberto) miolo = `<span class="muted">${esc(MOTIVO_DIA[r.motivo] || 'Sem horário nesse dia.')}</span>`;
  else if (!r.horarios?.length) miolo = `<span class="muted">${esc(MOTIVO_DIA[r.motivo] || 'Nenhum horário livre nesse dia.')} Tente › o próximo dia.</span>`;
  else miolo = `<div class="grade-horas">${r.horarios.map(h => `<button type="button" class="chip-sugestao${o.escolhido && o.escolhido.data === data && o.escolhido.hora === h.hora ? ' escolhido' : ''}" data-hora="${esc(h.hora)}"
      title="${esc(h.hora)}–${esc(h.fim)} · ${h.consultores?.length ? 'livre: ' + h.consultores.map(c => c.nome).filter(Boolean).join(', ') : h.livres + ' vaga(s)'}" aria-label="${esc(h.hora)} livre">${esc(h.hora)}</button>`).join('')}</div>
    <small class="muted">${r.horarios.length} ${r.horarios.length === 1 ? 'horário livre' : 'horários livres'} · ${r.capacidade} ${r.capacidade === 1 ? 'carro' : 'carros'} por meia hora</small>`;
  box.innerHTML = cab + miolo;
  $$('[data-dia]', box).forEach(b => b.addEventListener('click', () => {
    let d = P.dia(data, +b.dataset.dia);
    if (d < hoje) d = hoje;
    if (new Date(d + 'T12:00:00Z').getUTCDay() === 0) d = P.dia(d, +b.dataset.dia > 0 ? 1 : -1);
    if (d < hoje) d = hoje;
    desenharGradeDoDia(box, { ...o, data: d });
  }));
  $$('[data-hora]', box).forEach(b => b.addEventListener('click', () => {
    $$('[data-hora]', box).forEach(x => x.classList.toggle('escolhido', x === b));
    o.aoEscolher({ data, hora: b.dataset.hora });
  }));
}

/* No modal de agendamento: duração estimada, aviso de conflito e "Horários livres". */
function ligarPlanejamentoNoModal(id, servicos) {
  const tabela = P.tabelaDuracoes(servicos);
  let vez = 0;
  const conferir = async () => {
    const dur = $('#f_duracao'), conf = $('#f_conflito');
    if (!dur || !conf) return;
    const serv = $('#f_serv').value.trim();
    dur.hidden = !serv;
    if (serv) dur.textContent = `⏱ Duração estimada: ~${P.duracao(serv, tabela)} min (só para organizar a oficina)`;
    const atual = { id, data: $('#f_data').value, hora: $('#f_hora').value, consultor_id: $('#f_cons').value, status: $('#f_status').value };
    if (!atual.data || !atual.hora) { conf.hidden = true; return; }
    const minha = ++vez;
    let lista = [];
    try { lista = await agendamentosDoDia(atual.data); } catch { return; }
    if (minha !== vez || !conf.isConnected) return;
    const c = P.conflitos(lista, atual, capacidadeRecepcao());
    conf.hidden = !c.length;
    if (c.length) $('span', conf).textContent = `Horário disputado: ${c.map(x => `${x.hora} ${x.cliente_nome}${x.consultor_nome ? ' (' + x.consultor_nome + ')' : ''}`).join('; ')}. Pode salvar mesmo assim.`;
  };
  const deb = debounce(conferir, 200);
  ['f_data', 'f_hora', 'f_cons', 'f_status'].forEach(k => $('#' + k).addEventListener('change', deb));
  $('#f_hora').addEventListener('input', deb);
  $('#f_serv').addEventListener('input', deb);
  conferir();
  /* rodada 5: o ✨ mostra TODOS os horários livres do dia escolhido (duração do serviço,
     janelas, consultores) com ‹ › para andar o dia; os 3 "próximos" de sempre vêm embaixo. */
  const escolher = (s) => {
    $('#f_data').value = s.data; $('#f_hora').value = s.hora;
    $('#f_data').dispatchEvent(new Event('change')); $('#f_hora').dispatchEvent(new Event('input'));
    toast(`Horário escolhido: ${dataBR(s.data)} às ${s.hora}`);
  };
  let gradeLigada = false;
  const grade = () => desenharGradeDoDia($('#f_grade'), { data: $('#f_data').value || agoraSP().data, servico: $('#f_serv').value.trim(),
    consultor_id: $('#f_cons').value || null, ignorar: id, escolhido: { data: $('#f_data').value, hora: $('#f_hora').value }, aoEscolher: escolher });
  $('#f_sugerir').addEventListener('click', () => {
    gradeLigada = true; $('#f_grade').hidden = false; grade();
    desenharSugestoes($('#f_sugestoes'), { data: $('#f_data').value, consultor_id: $('#f_cons').value, ignorar: id, aoEscolher: escolher });
  });
  $('#f_data').addEventListener('change', () => { if (gradeLigada) grade(); });
  $('#f_serv').addEventListener('change', () => { if (gradeLigada) grade(); });
  // trocou o consultor: a grade mostra os horários livres DELE, não os do consultor de antes
  $('#f_cons')?.addEventListener('change', () => { if (gradeLigada) grade(); });
}

/* Rótulo e cor do que aconteceu com uma mensagem do Comunicar. */
function seloEnvio(e) {
  if (e.resposta_tipo === 'positiva') return ['bp-green', 'respondeu 👍'];
  if (e.resposta_tipo === 'negativa') return ['bp-orange', 'respondeu 👎'];
  if (e.resposta_tipo === 'parar') return ['bp-red', 'pediu p/ parar'];
  if (e.resposta) return ['bp-blue', 'respondeu'];
  if (e.status === 'falhou') return ['bp-red', 'falhou'];
  if (['pendente', 'agendado', 'fila'].includes(e.status)) return ['bp-gray', 'na fila'];
  if (e.status === 'pulado') return ['bp-gray', 'pulado'];
  return ['bp-blue', e.status || 'enviado'];
}

/**
 * Bloco "contexto do cliente" (modal de agendamento e ficha): histórico na
 * Agenda, mensagens automáticas do Comunicar com as respostas e os links para
 * Atendimento / CRM / Comunicar. Nada aqui segura o modal: carrega depois.
 *   o.excluir = id do agendamento aberto (não se repete no histórico)
 *   o.comAgendar = mostra "Agendar de novo" (na ficha)
 */
async function contextoDoCliente(box, o = {}) {
  if (!box) return;
  const tel = P.telefone(o.telefone);
  const cid = P.ehUuid(o.cliente_id || '') ? o.cliente_id : '';
  const links = P.links({ telefone: tel, cliente_id: cid });
  const htmlLinks = Object.keys(links).length ? `<div class="eco-links" aria-label="Abrir em outro app">
      ${links.atendimento ? `<a class="btn mini" href="${esc(links.atendimento)}" target="_blank" rel="noopener">${svg(I.wa)} Abrir conversa</a>` : ''}
      ${links.crm ? `<a class="btn mini" href="${esc(links.crm)}" target="_blank" rel="noopener">${svg(I.flag)} Contato</a>` : ''}
      ${links.comunicar ? `<a class="btn mini" href="${esc(links.comunicar)}" target="_blank" rel="noopener">${svg(I.send)} Comunicar</a>` : ''}
    </div>` : '';
  if (!cid && tel.length < 10) { box.innerHTML = ''; return; }
  const chave = `${cid}|${tel}`;
  box.dataset.chave = chave;
  box.innerHTML = htmlLinks + '<div class="ctx-carregando"><span class="skel" style="height:12px;width:55%"></span></div>';
  const qs = new URLSearchParams(); if (cid) qs.set('cliente_id', cid); if (tel) qs.set('tel', tel);
  const [hist, msgs] = await Promise.all([
    api('GET', '/clientes/historico?' + qs).catch(() => []),
    api('GET', '/clientes/mensagens?' + qs).catch(() => ({ envios: [], respostas: [] })),
  ]);
  if (!box.isConnected || box.dataset.chave !== chave) return;   // trocou de cliente no meio
  const lista = hist.filter(a => a.id !== o.excluir);
  const r = P.resumo(lista);
  const htmlHist = `<details class="ctx-bloco" ${lista.length ? 'open' : ''}>
      <summary>${svg(I.relogio)} Histórico na Agenda <em class="tab-num">${lista.length}</em>
        ${lista.length ? `<span class="muted">· veio ${r.veio} · faltou ${r.faltou} · fechou ${r.fechou}</span>` : ''}</summary>
      ${lista.length ? `<ul class="ctx-lista">${lista.slice(0, 8).map(a => `<li>
          <button type="button" class="ctx-item" data-ag="${esc(a.id)}" title="Abrir este agendamento">
            <b>${esc(dataBR(a.data))} ${esc(a.hora)}</b> <span>${esc(a.servico)}</span></button>
          <span class="badge-pill ${statusClass(a.status)}">${esc(STATUS_LABEL[a.status] || a.status)}</span></li>`).join('')}</ul>`
        : '<p class="muted">Primeira vez na Agenda.</p>'}
      ${o.comAgendar ? `<button type="button" class="btn mini" id="ctxAgendar">${svg(I.plus)} Agendar de novo</button>` : ''}
    </details>`;
  const envios = msgs.envios || [], notas = msgs.respostas || [];
  const htmlMsgs = `<details class="ctx-bloco" ${envios.length ? 'open' : ''}>
      <summary>${svg(I.send)} Mensagens do Comunicar <em class="tab-num">${envios.length}</em></summary>
      ${envios.length ? `<ul class="ctx-lista">${envios.slice(0, 6).map(e => { const [cls, txt] = seloEnvio(e); return `<li class="ctx-msg">
          <div><b>${esc(e.rotulo)}</b> <small class="muted">${esc(dataHoraBR(e.quando))}</small>
            <span class="badge-pill ${cls}">${esc(txt)}</span></div>
          ${e.resposta ? `<blockquote title="O que o cliente respondeu">“${esc(e.resposta)}”</blockquote>` : ''}</li>`; }).join('')}</ul>`
        : '<p class="muted">Nenhuma mensagem automática para este cliente ainda.</p>'}
      ${notas.length ? `<p class="ctx-notas">${notas.map(n => `<span class="badge-pill ${n.satisfeito === false ? 'bp-red' : 'bp-green'}"
          title="${esc(n.comentario || '')}">${n.nota !== null && n.nota !== undefined ? 'nota ' + esc(n.nota) : (n.satisfeito === false ? 'insatisfeito' : 'satisfeito')} · ${esc(dataCurtaBR(n.quando))}</span>`).join(' ')}</p>` : ''}
    </details>`;
  box.innerHTML = htmlLinks + htmlHist + htmlMsgs + (tel.length >= 10 ? '<div id="ctx360" class="ctx-bloco"></div>' : '');
  if (tel.length >= 10) bloco360($('#ctx360', box), tel, chave, box).catch(() => { $('#ctx360', box)?.remove(); });
  $$('[data-ag]', box).forEach(b => b.addEventListener('click', () => openAgendamentoModal(b.dataset.ag)));
  $('#ctxAgendar', box)?.addEventListener('click', () => {
    const ult = hist[0] || {};
    openAgendamentoModal(null, { cliente_nome: o.nome || ult.cliente_nome, telefone: tel, cliente_id: cid,
      veiculo: o.veiculo || ult.veiculo, placa: o.placa || ult.placa, origem: ult.origem });
  });
}

/* ---- RODADA 5 — VISÃO 360 (rpc cliente_360 da base, pelo telefone) -----------
   Tudo que os outros apps sabem do cliente, numa dobra da ficha: conversa (link
   para o Atendimento), carro no pátio (etapa + link), leads abertos (CRM),
   orçamentos, mensagens do Comunicar, tarefas abertas, indicações e os totais.
   Nada aqui segura a ficha: carrega depois; falhou, a dobra some. */
const ETAPA_PATIO_ROTULO = { recebido: 'Recebido', diagnostico: 'Diagnóstico', aguardando_aprovacao: 'Aguardando aprovação', aguardando_peca: 'Aguardando peça',
  em_execucao: 'Em execução', teste: 'Em teste', pronto: 'Pronto', entregue: 'Entregue', cancelado: 'Cancelado' };
async function bloco360(box, tel, chave, pai) {
  if (!box || emPresenca()) return;
  box.outerHTML = `<details class="ctx-bloco" id="ctx360"><summary>${svg(I.flag)} Visão 360 <span class="muted">· carregando…</span></summary></details>`;
  const r = await api('GET', '/clientes/360?tel=' + encodeURIComponent(tel), null, { repetir: false });
  const det = $('#ctx360', pai);
  if (!det || (pai && pai.dataset.chave !== chave)) return;
  if (!r || r.indisponivel) { det.remove(); return; }
  const s = r.resumo || {};
  const linkApp = (app, caminho) => urlDoApp(app, caminho);
  const chips = [];
  if (r.conversa) chips.push(`<a class="badge-pill bp-blue" href="${esc(linkApp('atendimento', r.conversa.link || `?tel=${tel}`))}" target="_blank" rel="noopener" title="Abrir a conversa em CRM e Atendimento">${svg(I.wa)} conversa${r.conversa.aguardando_consultor ? ' · aguardando consultor' : ''}${r.conversa.etapa ? ' · ' + esc(r.conversa.etapa) : ''}</a>`);
  const naOficina = (r.patio || []).find(o => o.etapa && !['entregue', 'cancelado'].includes(o.etapa));
  if (naOficina) chips.push(`<a class="badge-pill bp-orange" href="${esc(linkApp('patio', naOficina.link || `?os=${naOficina.id}`))}" target="_blank" rel="noopener" title="Abrir a ordem no Pátio">${svg(ICO_PATIO)} no pátio: ${esc(ETAPA_PATIO_ROTULO[naOficina.etapa] || naOficina.etapa)}${naOficina.numero ? ' · OS ' + esc(naOficina.numero) : ''}${naOficina.extras_pendentes ? ' · ' + naOficina.extras_pendentes + ' p/ aprovar' : ''}</a>`);
  const leadsAbertos = (r.leads || []).filter(l => !['concluido', 'perdido'].includes(l.status));
  if (leadsAbertos.length) chips.push(`<a class="badge-pill bp-purple" href="${esc(linkApp('crm', leadsAbertos[0].link || `?tel=${tel}`))}" target="_blank" rel="noopener" title="Abrir o contato em CRM e Atendimento">${svg(I.flag)} no funil${leadsAbertos.length > 1 ? ` (${leadsAbertos.length})` : ''} · ${esc(leadsAbertos[0].status || 'em aberto')}</a>`);
  const orcs = r.orcamentos || [];
  if (orcs.length) chips.push(`<span class="badge-pill bp-gray" title="${esc(orcs.slice(0, 3).map(o => `nº ${o.numero ?? '?'} · ${o.status ?? ''}`).join(' · '))}">${svg(I.money)} ${orcs.length} ${orcs.length === 1 ? 'orçamento' : 'orçamentos'}${orcs[0]?.status ? ' · último ' + esc(orcs[0].status) : ''}</span>`);
  if (s.tarefas_abertas) chips.push(`<span class="badge-pill bp-orange">${svg(I.check)} ${s.tarefas_abertas} ${s.tarefas_abertas === 1 ? 'tarefa aberta' : 'tarefas abertas'}</span>`);
  const ind = r.indicacoes || {};
  if (ind.fez?.length) chips.push(`<span class="badge-pill bp-green" title="${esc(ind.fez.map(x => x.nome || x.telefone || '').join(', '))}">indicou ${ind.fez.length}</span>`);
  if (ind.foi_indicado_por) chips.push(`<span class="badge-pill bp-green">veio por indicação de ${esc(ind.foi_indicado_por.nome || '')}</span>`);
  if (r.cliente?.aceita_mensagens === false) chips.push(`<span class="badge-pill bp-red">${svg(I.sino_off)} não recebe mensagem automática</span>`);
  const ultimoEnvio = (r.comunicar || [])[0];
  const resumo = `<div class="f360-resumo">
      <div><small>Gasto total</small><b>${esc(P.reais(s.total_gasto || 0))}</b></div>
      <div><small>Serviços feitos</small><b>${s.servicos_feitos || 0}</b></div>
      <div><small>Faltas</small><b class="${s.faltas ? 'alerta' : ''}">${s.faltas || 0}</b></div>
      <div><small>Última visita</small><b>${s.ultima_visita ? esc(dataCurtaBR(s.ultima_visita)) : '—'}</b></div>
      <div><small>Próximo horário</small><b>${s.proximo_horario ? esc(dataCurtaBR(s.proximo_horario)) : '—'}</b></div>
      <div><small>Mensagens</small><b>${s.mensagens_total || 0}</b></div>
    </div>`;
  det.innerHTML = `<summary>${svg(I.flag)} Visão 360 <span class="muted">· o que os outros apps sabem</span></summary>
    <div class="f360">${resumo}
      ${chips.length ? `<div class="f360-chips">${chips.join('')}</div>` : '<p class="muted">Sem conversa, contato no funil, orçamento ou passagem pelo pátio.</p>'}
      ${ultimoEnvio ? `<ul class="f360-lista"><li><small>Comunicar:</small> ${esc(rotuloTipoEnvio(ultimoEnvio.tipo))} <small>${esc(dataCurtaBR(ultimoEnvio.enviado_em || ultimoEnvio.enviar_em || ultimoEnvio.created_at))} · ${esc(ultimoEnvio.status || '')}</small>${ultimoEnvio.resposta ? ` <small>· respondeu: “${esc(String(ultimoEnvio.resposta).slice(0, 80))}”</small>` : ''}</li></ul>` : ''}
      ${s.carro_na_oficina && !naOficina ? '<small class="muted">carro na oficina</small>' : ''}
    </div>`;
  det.open = !!(naOficina || leadsAbertos.length || r.conversa?.aguardando_consultor);
}
const rotuloTipoEnvio = (t) => ({ lembrete: 'Lembrete do horário', aniversario: 'Feliz aniversário', revisao: 'Lembrete de revisão', retorno: 'Convite de retorno', posvenda: 'Pós-venda',
  avaliacao: 'Avaliação', avulsa: 'Mensagem avulsa', campanha: 'Campanha', orcamento: 'Orçamento', nao_fechou: 'Não fechou', reativacao: 'Reativação',
  patio_entrada: 'Pátio: entrada', patio_extra: 'Pátio: extra', patio_pronto: 'Pátio: pronto', area_cliente: 'Área do Cliente' }[t] || t || 'Mensagem');

/* ---- REMARCAR: outro dia/hora com sugestões, e Desfazer -------------------- */
async function remarcarPara(a, data, hora) {
  const antes = { data: a.data, hora: a.hora, status: a.status, compareceu: a.compareceu, no_show_notificado_em: a.no_show_notificado_em || null };
  const corpo = { data, hora };
  // remarcar quem faltou ou cancelou = o horário volta a valer
  if (['nao_veio', 'cancelado'].includes(a.status)) {
    corpo.status = 'aguardando';
    // horário NOVO: se ele faltar de novo, o aviso de ausência tem de sair outra vez
    if (a.status === 'nao_veio') corpo.no_show_notificado_em = null;
  }
  await api('PUT', `/agendamentos/${a.id}`, corpo);
  esquecerDias();
  /* rodada 5: avisar o cliente da remarcação — pela FILA do Comunicar (sai sozinho, respeita o
     opt-out) ou, se a fila recusar, pelo WhatsApp aberto com o texto pronto. Nunca sem clique. */
  const avisar = a.telefone ? { rotulo: 'Avisar o cliente', fn: async () => {
    try {
      const r = await api('POST', `/agendamentos/${a.id}/avisar-remarcacao`, {});
      if (r.enfileirado) return toast(`Aviso da remarcação na fila do Comunicar para ${a.cliente_nome} ✅`);
      if (r.whatsapp) { window.open(r.whatsapp, '_blank', 'noopener'); return toast(r.motivo || 'Abri o WhatsApp com o texto pronto'); }
      toast(r.motivo || 'Não deu para avisar por aqui', 'err');
    } catch (e) { toast(e.message, 'err'); }
  } } : null;
  toast(`${a.cliente_nome}: remarcado para ${rotuloDia(data, agoraSP().data)} às ${hora}`, 'ok', { duracao: 10000, acoes: [avisar, { rotulo: 'Desfazer', fn: async () => {
    /* Volta tudo como era — inclusive "Não veio". Pelo PUT (edição) isso NÃO
       manda o aviso de ausência de novo: o aviso só sai pelo botão do cartão. */
    await api('PUT', `/agendamentos/${a.id}`, corpo.status
      ? { data: antes.data, hora: antes.hora, status: antes.status, compareceu: antes.compareceu ?? null,
          // o gatilho agendamentos_no_show do banco manda WhatsApp quando o status VIRA
          // nao_veio sem carimbo: o carimbo vai junto para o desfazer não avisar de novo
          ...(antes.status === 'nao_veio' ? { no_show_notificado_em: antes.no_show_notificado_em || new Date().toISOString() } : {}) }
      : { data: antes.data, hora: antes.hora });
    esquecerDias();
    toast(`Desfeito · ${a.cliente_nome} voltou para ${dataBR(antes.data)} às ${antes.hora}`);
    route();
  } }] });
  route();
}
window.abrirRemarcar = async function(id) {
  if (emPresenca()) return;
  let a;
  try { a = await api('GET', `/agendamentos/${id}`); } catch (e) { return toast(e.message, 'err'); }
  openModal(`
    <div class="modal-head"><h2>${svg(I.calendar)} Remarcar</h2><button class="modal-close" data-acao="fechar-modal" aria-label="Fechar">×</button></div>
    <div class="modal-body">
      <p class="remarcar-quem"><b>${esc(a.cliente_nome)}</b> · ${esc(a.servico)}<br>
        <small class="muted">Horário atual: ${esc(rotuloDia(a.data, agoraSP().data))} às ${esc(a.hora)}${['nao_veio', 'cancelado'].includes(a.status) ? ', volta para Aguardando' : ''}</small></p>
      <div class="grid2">
        <div class="field"><label for="r_data">Nova data</label><input id="r_data" type="date" value="${esc(a.data)}"></div>
        <div class="field"><label for="r_hora">Nova hora</label><input id="r_hora" type="time" value="${esc(a.hora)}" min="08:00" max="17:30" step="900"></div>
      </div>
      <p class="aviso-campo" id="r_aviso" hidden>${svg(I.alerta)} <span></span></p>
      <!-- rodada 5: TODOS os horários livres do dia escolhido (duração do serviço, janelas) -->
      <div class="sugestoes grade-livres" id="r_grade" aria-live="polite"></div>
      <div class="sugerir"><span class="muted">Próximos dias:</span><div class="sugestoes" id="r_sugestoes" aria-live="polite"></div></div>
    </div>
    <div class="modal-foot"><button class="btn" data-acao="fechar-modal">Cancelar</button>
      <button class="btn primary" id="r_salvar">${svg(I.check)} Remarcar</button></div>`);
  const aviso = async () => {
    const d = $('#r_data').value, h = $('#r_hora').value, av = $('#r_aviso'); if (!av) return;
    let msg = foraDoExpediente(d, h) || '';
    if (d && h) {
      try {
        const c = P.conflitos(await agendamentosDoDia(d), { ...a, data: d, hora: h, status: 'aguardando' }, capacidadeRecepcao());
        if (c.length) msg += (msg ? ' ' : '') + `Horário disputado com ${c.map(x => x.hora + ' ' + x.cliente_nome).join('; ')}.`;
      } catch { /* sem a lista, sem o aviso */ }
    }
    if (!av.isConnected) return;
    av.hidden = !msg; if (msg) $('span', av).textContent = msg + ' Pode remarcar mesmo assim.';
  };
  /* R19: o botão diz para onde vai ("Remarcar para amanhã às 09:00"): dá para conferir sem reler os campos lá em cima */
  const rotular = () => {
    const b = $('#r_salvar'); if (!b) return;
    const para = P.destinoDoRemarcar(a, { data: $('#r_data').value, hora: $('#r_hora').value });
    b.innerHTML = `${svg(I.check)} ${para ? `Remarcar para ${esc(rotuloDia(para.data, agoraSP().data).replace(/^(Hoje|Amanhã|Ontem)$/, (x) => x.toLowerCase()))} às ${esc(para.hora)}` : 'Remarcar'}`;
  };
  const escolher = (s) => { $('#r_data').value = s.data; $('#r_hora').value = s.hora; aviso(); grade(false); rotular(); };
  const grade = (redesenhar = true) => { if (!redesenhar && $('#r_grade')?.dataset.data === $('#r_data').value) return;
    desenharGradeDoDia($('#r_grade'), { data: $('#r_data').value > agoraSP().data ? $('#r_data').value : agoraSP().data, servico: a.servico,
      consultor_id: a.consultor_id || null, ignorar: a.id, escolhido: { data: $('#r_data').value, hora: $('#r_hora').value }, aoEscolher: escolher }); };
  $('#r_data').addEventListener('change', () => { aviso(); grade(); desenharSugestoes($('#r_sugestoes'), sug()); rotular(); });
  $('#r_hora').addEventListener('input', debounce(aviso, 200));
  $('#r_hora').addEventListener('input', rotular);
  $('#r_hora').addEventListener('change', rotular);
  const sug = () => ({ data: $('#r_data').value > agoraSP().data ? $('#r_data').value : agoraSP().data,
    consultor_id: a.consultor_id, ignorar: a.id, aoEscolher: escolher });
  grade();
  desenharSugestoes($('#r_sugestoes'), sug());
  aviso();
  $('#r_salvar').addEventListener('click', async () => {
    const d = $('#r_data').value, h = $('#r_hora').value;
    if (!d || !h) return toast('Escolha a nova data e hora', 'err');
    if (d === a.data && h === a.hora) return toast('É o mesmo horário de agora, escolha outro', 'err');
    const b = $('#r_salvar'); b.disabled = true;
    try { closeModal(); await remarcarPara(a, d, h); }
    catch (e) { toast(e.message, 'err'); }
    finally { b.disabled = false; }
  });
};

/* ---- LINK DE ENTRADA (?tel= / &cliente=) ------------------------------------
   Achou UM horário pendente → abre ele. Achou a ficha → abre a ficha (com o
   histórico e o "Agendar de novo"). Vários pendentes sem ficha → Agenda
   filtrada pelo telefone. Nada → "Novo agendamento" já com o telefone. */
const pedirAbrir = (e) => { const qs = new URLSearchParams(); if (e.tel) qs.set('tel', e.tel); if (e.cliente) qs.set('cliente', e.cliente); return api('GET', '/abrir?' + qs); };
/* pronto = a mesma consulta já pedida junto com a tela (R17: abrirApp); sem ela, pede agora */
async function abrirEntrada(e, pronto = null) {
  if (!e || emPresenca()) return;
  try {
    if (e.agendamento) return openAgendamentoModal(e.agendamento);
    const r = await (pronto || pedirAbrir(e));
    const nome = r.cliente?.nome || r.agendamentos?.[0]?.cliente_nome || '';
    /* rodada 6 (🔗): ?novo=1&tel= (Casa, Atendimento, CRM) abre direto o NOVO horário já com o cliente */
    if (e.novo) {
      const u = r.agendamentos?.[0] || {};
      if (r.pendentes?.length) toast(`${nome || 'Esse cliente'} já tem ${r.pendentes.length === 1 ? 'um horário marcado' : r.pendentes.length + ' horários marcados'}, veja no histórico da ficha`);
      return openAgendamentoModal(null, { telefone: r.telefone || e.tel, cliente_nome: nome || e.nome, cliente_id: r.cliente?.id, veiculo: r.cliente?.veiculo || u.veiculo, placa: r.cliente?.placa || u.placa, origem: u.origem || 'WhatsApp' });
    }
    if (r.pendentes?.length === 1) {
      toast(`Agendamento de ${nome || 'cliente'}: ${rotuloDia(r.pendentes[0].data, agoraSP().data)} às ${r.pendentes[0].hora}`);
      return openAgendamentoModal(r.pendentes[0].id);
    }
    if (r.cliente) {
      if (r.pendentes?.length > 1) toast(`${nome} tem ${r.pendentes.length} horários marcados, veja no histórico da ficha`);
      return openClienteModal(r.cliente.id);
    }
    if (r.pendentes?.length > 1) {
      state.agendaQ = r.telefone || e.tel; state.agendaSemTel = false;
      toast(`${r.pendentes.length} horários com esse telefone`);
      return route('agenda');
    }
    const ult = r.agendamentos?.[0] || {};
    toast(r.agendamentos?.length ? `${nome} não tem horário marcado agora, novo agendamento` : 'Telefone sem agendamento na Agenda, novo agendamento');
    return openAgendamentoModal(null, { telefone: r.telefone || e.tel, cliente_nome: nome, veiculo: ult.veiculo, placa: ult.placa, origem: ult.origem || 'WhatsApp' });
  } catch (err) {
    toast('Não consegui abrir o cliente do link: ' + err.message, 'err');
    if (e.tel) openAgendamentoModal(null, { telefone: e.tel, origem: 'WhatsApp' });
  }
}

/* ---- BUSCA GLOBAL (Ctrl+K ou o botão da lupa no topo) ----------------------- */
window.abrirBuscaGlobal = function() {
  if (emPresenca()) return;
  openModal(`
    <div class="modal-head"><h2>${svg(I.search)} Buscar em tudo</h2><button class="modal-close" data-acao="fechar-modal" aria-label="Fechar">×</button></div>
    <div class="modal-body">
      <div class="search larga">${svg(I.search)}<input id="bgQ" type="search" enterkeyhint="search" placeholder="Nome, telefone, placa, carro ou serviço" aria-label="Buscar agendamentos e clientes" autocomplete="off"></div>
      <div id="bgRes" class="busca-res" aria-live="polite"><p class="muted">Digite pelo menos 2 caracteres.</p></div>
    </div>`);
  let vez = 0;
  /* rodada 5: setas andam pelos resultados; Enter abre o marcado (ou o primeiro). */
  $('#bgQ').addEventListener('keydown', (ev) => {
    const itens = $$('#bgRes .busca-item');
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      if (!itens.length) return;
      ev.preventDefault();
      const i = itens.findIndex(x => x.classList.contains('ativo'));
      const n = ev.key === 'ArrowDown' ? (i + 1) % itens.length : (i - 1 + itens.length) % itens.length;
      itens.forEach((x, k) => x.classList.toggle('ativo', k === n));
      itens[n].scrollIntoView({ block: 'nearest' });
      return;
    }
    if (ev.key !== 'Enter') return;
    const alvo = $('#bgRes .busca-item.ativo') || itens[0];
    if (alvo) { ev.preventDefault(); alvo.click(); }
  });
  $('#bgQ').addEventListener('input', debounce(async (ev) => {
    const q = ev.target.value.trim(), box = $('#bgRes'); if (!box) return;
    if (q.length < 2) { box.innerHTML = '<p class="muted">Digite pelo menos 2 letras.</p>'; return; }
    const minha = ++vez;
    box.innerHTML = '<p class="muted">Procurando…</p>';
    try {
      const r = await api('GET', '/busca?q=' + encodeURIComponent(q));
      if (minha !== vez || !box.isConnected) return;
      const ag = r.agendamentos || [], cl = r.clientes || [], es = r.espera || [];
      if (!ag.length && !cl.length && !es.length) { box.innerHTML = `<p class="muted">Nada com "${esc(q)}".</p>`; return; }
      box.innerHTML = (ag.length ? `<h4>Agendamentos <em class="tab-num">${ag.length}</em></h4>` + ag.map(a => `
          <button type="button" class="busca-item" data-ag="${esc(a.id)}"><b>${esc(a.cliente_nome)}</b>
            <span>${esc(dataBR(a.data))} ${esc(a.hora)} · ${esc(a.servico)}${a.placa ? ' · ' + esc(a.placa) : ''}</span>
            <span class="badge-pill ${statusClass(a.status)}">${esc(STATUS_LABEL[a.status] || a.status)}</span></button>`).join('') : '')
        + (cl.length ? `<h4>Clientes <em class="tab-num">${cl.length}</em></h4>` + cl.map(c => `
          <button type="button" class="busca-item" data-cli="${esc(c.id)}"><b>${esc(c.nome)}</b>
            <span>${esc(mascaraTelefone(c.telefone) || 'sem telefone')}${c.veiculo ? ' · ' + esc(c.veiculo) : ''}${c.placa ? ' · ' + esc(c.placa) : ''}</span></button>`).join('') : '')
        + (es.length ? `<h4>Lista de espera <em class="tab-num">${es.length}</em></h4>` + es.map(e => `
          <button type="button" class="busca-item" data-esp="${esc(e.id)}"><b>${esc(e.cliente_nome)}</b>
            <span>${esc(e.servico)} · ${esc(mascaraTelefone(e.telefone) || 'sem telefone')}${e.preferencia ? ' · ' + esc(e.preferencia) : ''}</span>
            <span class="badge-pill bp-orange">esperando</span></button>`).join('') : '');
      $$('[data-ag]', box).forEach(b => b.addEventListener('click', () => openAgendamentoModal(b.dataset.ag)));
      $$('[data-cli]', box).forEach(b => b.addEventListener('click', () => openClienteModal(b.dataset.cli)));
      $$('[data-esp]', box).forEach(b => b.addEventListener('click', () => { closeModal(); state.esperaFoco = b.dataset.esp; state.esperaFiltro = 'aberta'; route('espera'); }));
    } catch (e) { if (minha === vez && box.isConnected) box.innerHTML = `<p class="muted">${esc(e.message)}</p>`; }
  }, 250));
};

/* ---- FILA SEM INTERNET ---------------------------------------------------------
   Desfecho marcado sem conexão não se perde: vai para uma fila no aparelho
   (só id + status, nada do cliente) e é enviado sozinho quando a internet volta. */
const FILA_KEY = 'indycar_fila_desfechos';
function lerFila() { try { return JSON.parse(localStorage.getItem(FILA_KEY) || '[]').filter(x => x && x.id && x.status); } catch { return []; } }
function gravarFila(f) { try { localStorage.setItem(FILA_KEY, JSON.stringify(f)); } catch { /* sem armazenamento: segue sem fila */ } desenharFila(); }
function enfileirar(id, status, nome, valor = null) {
  const f = lerFila().filter(x => x.id !== id);      // o último clique vale
  f.push({ id, status, nome: String(nome || '').slice(0, 40), em: Date.now(), ...(valor > 0 ? { valor } : {}) });
  gravarFila(f);
  agendarFila();
}
/* A faixa da fila diz quantas faltam e deixa VER e CANCELAR cada uma (uma
   marcação errada feita sem internet não precisa sair). */
function desenharFila() {
  const f = lerFila(), el = $('#faixaFila'); if (!el) return;
  el.hidden = !f.length;
  if (!f.length) return;
  el.textContent = '';
  const txt = document.createElement('span');
  txt.textContent = `${f.length} ${f.length === 1 ? 'marcação esperando' : 'marcações esperando'} a conexão voltar para ser ${f.length === 1 ? 'enviada' : 'enviadas'}.`;
  const ver = document.createElement('button');
  ver.type = 'button'; ver.className = 'faixa-link faixa-botao'; ver.textContent = 'Ver';
  ver.addEventListener('click', abrirFila);
  el.append(txt, ver);
}
const ROTULO_FILA = { concluido: 'Veio e fechou', nao_fechou: 'Veio e não fechou', nao_veio: 'Não veio', compareceu: 'Chegou' };
function abrirFila() {
  const f = lerFila();
  openModal(`
    <div class="modal-head"><h2>${svg(I.relogio)} Esperando a conexão</h2><button class="modal-close" data-acao="fechar-modal" aria-label="Fechar">×</button></div>
    <div class="modal-body">
      <p class="info-campo">Estas marcações foram feitas sem conexão e saem sozinhas quando o sistema voltar. Cancele a que foi engano.</p>
      ${f.length ? `<ul class="ctx-lista">${f.map((x, i) => `<li><span><b>${esc(x.nome || 'Cliente')}</b> · ${esc(ROTULO_FILA[x.status] || x.status)}${x.valor ? ' · ' + esc(P.reais(x.valor)) : ''}
          <small class="muted">${esc(dataHoraBR(x.em))}</small></span>
          <button type="button" class="btn mini" data-cancelar-fila="${i}">Cancelar</button></li>`).join('')}</ul>` : '<p class="muted">Nada na fila.</p>'}
    </div>
    <div class="modal-foot"><button class="btn" data-acao="fechar-modal">Fechar</button>
      <button class="btn primary" id="fila_enviar"${f.length ? '' : ' disabled'}>Tentar enviar agora</button></div>`);
  $$('[data-cancelar-fila]', modal).forEach(b => b.addEventListener('click', () => {
    const atual = lerFila(); const item = f[+b.dataset.cancelarFila];
    gravarFila(atual.filter(x => !(x.id === item.id && x.em === item.em)));
    toast(`Cancelado: ${ROTULO_FILA[item.status] || item.status} de ${item.nome || 'cliente'}`);
    abrirFila(); route();
  }));
  $('#fila_enviar')?.addEventListener('click', () => { closeModal(); enviarFila(true); });
}
/* A fila também tenta sozinha de 30 em 30 s enquanto tiver algo (o evento
   "online" do navegador não dispara quando o problema é o servidor, não a rede). */
let _filaTimer = null;
function agendarFila() {
  clearInterval(_filaTimer); _filaTimer = null;
  if (lerFila().length) _filaTimer = setInterval(() => { if (!document.hidden) enviarFila(); }, 30_000);
}
let _enviandoFila = false;
async function enviarFila(avisarSeFalhar = false) {
  if (_enviandoFila || navigator.onLine === false || document.body.classList.contains('deslogado')) return;
  let f = lerFila(); if (!f.length) { agendarFila(); return; }
  _enviandoFila = true;
  let ok = 0, falhas = 0, parou = false;
  try {
    for (const item of f) {
      try {
        await api('PATCH', `/agendamentos/${item.id}/status`, item.valor ? { status: item.status, valor: item.valor } : { status: item.status }, { repetir: false });
        ok++; f = f.filter(x => x !== item);
      } catch (e) {
        // ainda sem conexão/servidor fora: para e tenta no próximo ciclo (a fila fica)
        if (e instanceof TypeError || e?.fora) { parou = true; break; }
        if (e?.parar) { parou = true; break; }                // sessão/acesso: a tela de login já apareceu
        falhas++; f = f.filter(x => x !== item); console.warn('Fila: recusado', item.status, e.message);
      }
    }
  } finally { gravarFila(f); _enviandoFila = false; agendarFila(); }
  if (ok) toast(`${ok} ${ok === 1 ? 'marcação feita sem conexão foi enviada' : 'marcações feitas sem conexão foram enviadas'} ✅`);
  if (falhas) toast(`${falhas} ${falhas === 1 ? 'marcação da fila foi recusada' : 'marcações da fila foram recusadas'}, confira na Agenda`, 'err');
  if (parou && avisarSeFalhar && !ok) toast('O sistema ainda não respondeu, a fila continua guardada e tenta de novo sozinha.', 'err');
  if (ok || falhas) route();
}

/* RASCUNHO (rodada 4): nada de perder o que a pessoa digitou. O formulário do
   agendamento é guardado nesta aba (sessionStorage) enquanto ela digita; se o
   modal fechar sem salvar (clique fora, sessão caiu, sistema fora, recarregou
   a página), na próxima vez que abrir o MESMO agendamento (ou um novo) os
   campos voltam, com "Descartar". Salvar ou Cancelar apagam o rascunho. */
const CAMPOS_RASCUNHO = ['f_nome', 'f_tel', 'f_veic', 'f_placa', 'f_serv', 'f_data', 'f_hora', 'f_cons', 'f_ori', 'f_status', 'f_obs', 'f_cli', 'f_nasc'];
function ligarRascunho(id, pre) {
  const chave = 'indycar_rascunho_ag_' + (id || 'novo');
  const ler = () => Object.fromEntries(CAMPOS_RASCUNHO.map(k => [k, $('#' + k)?.value ?? '']));
  const original = JSON.stringify(ler());
  const apagar = () => { try { sessionStorage.removeItem(chave); } catch { /* ok */ } };
  const gravar = debounce(() => {
    if (!modalAberto() || !$('#f_save')) return;
    const atual = ler();
    try { if (JSON.stringify(atual) === original) sessionStorage.removeItem(chave); else sessionStorage.setItem(chave, JSON.stringify({ em: Date.now(), campos: atual })); } catch { /* ok */ }
  }, 300);
  // um link de entrada (?tel=) ou "Agendar de novo" traz dados novos: não mistura com rascunho velho
  const temPre = pre && Object.values(pre).some(Boolean);
  let salvo = null;
  try { salvo = JSON.parse(sessionStorage.getItem(chave) || 'null'); } catch { salvo = null; }
  if (salvo && !temPre && Date.now() - salvo.em < 12 * 3600_000 && JSON.stringify(salvo.campos) !== original) {
    for (const [k, v] of Object.entries(salvo.campos || {})) { const el = $('#' + k); if (el && v !== undefined) el.value = v; }
    toast('Rascunho recuperado, continue de onde parou', 'ok', { acao: { rotulo: 'Descartar', fn: () => {
      apagar();
      for (const [k, v] of Object.entries(JSON.parse(original))) { const el = $('#' + k); if (el) el.value = v; }
    } } });
  }
  // no CORPO do modal (que nasce de novo a cada abertura): ouvinte velho não grava no rascunho errado
  const corpo = $('#modal .modal-body');
  corpo?.addEventListener('input', gravar);
  corpo?.addEventListener('change', gravar);
  return { apagar };
}

/* pre = campos já preenchidos num agendamento NOVO (link de entrada com ?tel=,
   "Agendar de novo" na ficha, "+ Agendar" num dia da Semana). */
window.openAgendamentoModal = async function(id, pre = {}){
  if (emPresenca()) return;
  /* rodada 6: marcado a partir de um orçamento aprovado do Orçador — o servidor liga o orçamento ao horário novo */
  const orcamentoDeOrigem = !id && pre && /^[0-9a-f-]{36}$/i.test(String(pre.orcamento_id || '')) ? pre.orcamento_id : null;
  const servicos = await servicosDoCadastro();
  state.servicos = servicos;
  /* R17: nasce na próxima meia hora livre do relógio (antes: sempre hoje 09:00, mesmo à tarde) */
  const inicio = P.inicioDoNovo(agoraSP());
  const diaDoQuadro = state.route === 'quadro' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(window.R6b?.estado?.data || '') ? window.R6b.estado.data : null;
  let a = { cliente_nome:'',telefone:'',veiculo:'',placa:'',servico:'',data:(diaDoQuadro || inicio.data),
            hora:(!diaDoQuadro || diaDoQuadro === inicio.data ? inicio.hora : '09:00'),consultor_id:'',origem:'Google',observacoes:'',status:'aguardando',confirmado:0 };
  if (id) a = await api('GET',`/agendamentos/${id}`).catch(()=>null) || a;
  else if (pre && typeof pre === 'object') {
    for (const k of ['cliente_nome','telefone','veiculo','placa','servico','data','hora','consultor_id','origem','cliente_id','observacoes'])
      if (pre[k]) a[k] = pre[k];
    if (a.telefone) a.telefone = mascaraTelefone(a.telefone);
    // encaixe da lista de espera: cai no primeiro horário livre do dia (o servidor sabe a duração do serviço)
    if (pre.espera_id && pre.data && !pre.hora) {
      const qs = new URLSearchParams({ data: pre.data }); if (pre.servico) qs.set('servico', pre.servico);
      const livre = await api('GET', '/horarios-livres/dia?' + qs, null, { repetir: false }).catch(() => null);
      if (livre?.horarios?.[0]) a.hora = livre.horarios[0].hora;
    }
  }
  openModal(`
    <div class="modal-head"><h2>${svg(I.calendar)} ${id?'Editar':'Novo'} agendamento</h2>
      <button class="modal-close" data-acao="fechar-modal" aria-label="Fechar">×</button></div>
    <div class="modal-body">
      <div id="f_rapido" class="r6c-rapido" hidden></div>
      <div id="f_ctx6c" class="r6c-ctx" aria-live="polite"></div>
      <div class="grid2">
        <div class="field"><label for="f_nome">Cliente *</label><input id="f_nome" value="${esc(a.cliente_nome)}" autocomplete="off"></div>
        <!-- Telefone em DESTAQUE: sem ele o cliente não recebe lembrete nem pós-venda e
             o funil não liga a ficha (92 dos 159 agendamentos nasceram assim). -->
        <div class="field destaque"><label for="f_tel">Telefone (WhatsApp)</label>
          <div class="campo-com-botao">
            <input id="f_tel" type="tel" inputmode="tel" value="${esc(a.telefone)}" placeholder="(12) 99999-9999" autocomplete="off">
            <button type="button" class="btn" id="f_achar" aria-label="Achar o telefone pelo nome"
                    title="Achar o telefone pelo nome, nas conversas do WhatsApp e nos clientes (ou Enter no nome)">${svg(I.search)} <span>Achar</span></button>
          </div>
          <div class="achar-lista" id="f_achar_lista" hidden></div>
          <input type="hidden" id="f_cli" value="${esc(a.cliente_id || '')}">
        </div>
      </div>
      <p class="aviso-campo" id="f_semtel" hidden>${svg(I.alerta)} <span>Sem telefone este cliente não recebe lembrete nem pós-venda, e não entra no funil.</span></p>
      <div id="f_ficha">${a.cliente_id ? '<div class="ficha-mini carregando"><span class="skel" style="height:12px;width:60%"></span></div>' : ''}</div>
      <div class="grid2">
        <div class="field"><label for="f_veic">Carro</label><input id="f_veic" value="${esc(a.veiculo)}" placeholder="Ônix"></div>
        <div class="field"><label for="f_placa">Placa</label><input id="f_placa" autocapitalize="characters" spellcheck="false" value="${esc(a.placa)}" placeholder="AURA6742" style="text-transform:uppercase"></div>
      </div>
      <div class="field"><label for="f_serv">Serviço *</label>
        <input id="f_serv" list="servListAg" value="${esc(a.servico)}" placeholder="Selecione ou digite o serviço">
        <datalist id="servListAg">${servicos.map(s=>`<option value="${esc(s.nome)}"></option>`).join('')}</datalist></div>
      <div class="grid3">
        <div class="field"><label for="f_data">Data *</label><input id="f_data" type="date" value="${esc(a.data)}"></div>
        <div class="field"><label for="f_hora">Hora *</label><input id="f_hora" type="time" value="${esc(a.hora)}" min="08:00" max="17:30" step="900"></div>
        <div class="field"><label for="f_cons">Consultor</label><select id="f_cons"><option value="">—</option>${fieldsConsultorOptions(a.consultor_id)}</select></div>
      </div>
      <!-- consultor de menor carga no horário: sugere, nunca bloqueia -->
      <div class="dica-consultor" id="f_cons_dica" aria-live="polite" hidden></div>
      <p class="aviso-campo" id="f_semcons" hidden>${svg(I.alerta)} <span>Sem consultor ninguém recebe a tarefa de confirmar nem o aviso de atraso deste carro.</span></p>
      <p class="aviso-campo" id="f_expediente" hidden>${svg(I.alerta)} <span></span> Pode salvar mesmo assim.</p>
      <!-- Duração estimada (do cadastro de serviços), conflito de horário e as
           sugestões de horário livre. Tudo aviso: nada bloqueia o salvar. -->
      <p class="info-campo" id="f_duracao" aria-live="polite" hidden></p>
      <p class="aviso-campo" id="f_conflito" role="status" hidden>${svg(I.alerta)} <span></span></p>
      <div class="sugerir">
        <button type="button" class="btn mini" id="f_sugerir" title="Mostra os horários livres do dia (pela duração do serviço) e 3 sugestões dos próximos dias">Horários livres</button>
        <div class="sugestoes" id="f_sugestoes" aria-live="polite"></div>
      </div>
      <div class="sugestoes grade-livres" id="f_grade" aria-live="polite" hidden></div>
      <div class="grid3">
        <div class="field"><label for="f_ori">Origem</label><select id="f_ori">
          ${ORIGENS.map(o=>`<option ${o==a.origem?'selected':''}>${o}</option>`).join('')}
        </select></div>
        <div class="field"><label for="f_status">Situação</label><select id="f_status">
          ${Object.entries(STATUS_LABEL).map(([k,v])=>`<option value="${k}" ${k==a.status?'selected':''}>${v}</option>`).join('')}
        </select></div>
        <!-- rodada 5: aniversário do cliente sem sair do agendamento (opcional, vai para a ficha ao salvar) -->
        <div class="field"><label for="f_nasc">Aniversário <small class="muted">(opcional)</small></label>
          <input id="f_nasc" inputmode="numeric" maxlength="10" placeholder="DD/MM" autocomplete="off" title="Vai para a ficha do cliente, o Comunicar manda os parabéns"></div>
      </div>
      <div class="field"><label for="f_obs">Observações</label><textarea id="f_obs">${esc(a.observacoes)}</textarea></div>
      ${id && a.confirmacao ? `<p class="info-campo">${svg(I.check)} ${a.confirmacao.resposta === 'confirmou' ? `Confirmou pelo link em ${esc(dataHoraBR(a.confirmacao.respondido_em))}` : a.confirmacao.resposta === 'remarcar' ? `Pediu para remarcar pelo link em ${esc(dataHoraBR(a.confirmacao.respondido_em))}` : a.confirmacao.resposta === 'nao_vem' ? `Avisou pelo link que não vem (${esc(dataHoraBR(a.confirmacao.respondido_em))})` : `Pedido de confirmação enviado em ${esc(dataHoraBR(a.confirmacao.enviado_em))}, sem resposta ainda`}</p>` : ''}
      <div id="f_patio" class="contexto-cliente" hidden></div>
      <div id="f_orc" class="contexto-cliente" hidden></div>
      <div id="f_lembrete" class="contexto-cliente" hidden></div>
      <div id="f_contexto" class="contexto-cliente"></div>
      <!-- "Não veio" pela edição: o cliente recebe o WhatsApp de falta? Pergunta antes de salvar -->
      <div class="aviso-falta" id="f_aviso_falta" role="alertdialog" aria-labelledby="f_af_tit" hidden>
        <b id="f_af_tit">Avisar o cliente pelo WhatsApp?</b>
        <p>Marcar "Não veio" manda a mensagem "sentimos sua falta" para o cliente. Quer mandar agora?</p>
        <div class="linha"><button type="button" class="btn primary" id="f_af_sim">${svg(I.wa)} Avisar o cliente</button>
          <button type="button" class="btn" id="f_af_nao">Não avisar</button></div>
      </div>
    </div>
    <div class="modal-foot">
      ${id ? `<button class="btn so-equipe" id="f_tarefa" title="Criar uma tarefa ligada a este agendamento">${svg(I.check)} Tarefa</button>` : ''}
      ${!id ? `<button class="btn" id="f_espera" title="Não achou horário? Guarda o pedido na lista de espera com o que já foi digitado">${svg(I.relogio)} Lista de espera</button>` : ''}
      ${id && podePedirConfirmacao(a) ? `<button class="btn" id="f_confirmar" title="Pedir confirmação ao cliente pelo WhatsApp">${svg(I.check)} Pedir confirmação</button>` : ''}
      <button class="btn" id="f_cancelar">Cancelar</button>
      <button class="btn primary" id="f_save">${svg(I.check)} Salvar</button>
    </div>`);
  ligarMascaraTelefone($('#f_tel'));
  $('#f_nasc').addEventListener('input', ev => { ev.target.value = mascaraAniversario(ev.target.value); });
  const rascunho = ligarRascunho(id, pre);
  $('#f_cancelar').addEventListener('click', () => { rascunho.apagar(); closeModal(); });
  $('#f_espera')?.addEventListener('click', () => {
    rascunho.apagar(); closeModal();
    openEsperaModal(null, { cliente_nome: $('#f_nome').value.trim(), telefone: $('#f_tel').value.trim(), servico: $('#f_serv').value.trim(),
      veiculo: $('#f_veic').value.trim(), placa: $('#f_placa').value.trim(), cliente_id: $('#f_cli').value || '', de: $('#f_data').value || '' });
  });
  $('#f_confirmar')?.addEventListener('click', () => pedirConfirmacao(id));
  /* "Achar pelo nome": procura nas conversas do WhatsApp e nos clientes e
     preenche telefone (+ ficha) com um clique. Enter no campo do nome também busca. */
  const mostrarFicha = (cid) => {
    const box = $('#f_ficha'); if (!box) return;
    if (!cid) { box.innerHTML = ''; return; }
    box.innerHTML = '<div class="ficha-mini carregando"><span class="skel" style="height:12px;width:60%"></span></div>';
    api('GET', `/clientes/${cid}/ficha`).then(f => {
      if (!modalAberto() || $('#f_cli')?.value !== cid) return;
      box.innerHTML = fichaMiniHtml(f);
      $('[data-ficha]', box)?.addEventListener('click', () => openClienteModal(f.id, { voltarPara: id }));
    }).catch(() => { box.innerHTML = ''; });
  };
  const acharPeloNome = async () => {
    const q = $('#f_nome').value.trim(), lista = $('#f_achar_lista'), btn = $('#f_achar');
    if (q.length < 2) { $('#f_nome').focus(); return toast('Digite pelo menos 2 letras do nome para procurar', 'err'); }
    btn.disabled = true; lista.hidden = false;
    lista.innerHTML = '<div class="achar-item muted">Procurando…</div>';
    try {
      const r = await api('GET', '/clientes/achar?q=' + encodeURIComponent(q));
      if (!r.length) { lista.innerHTML = `<div class="achar-item muted">Ninguém com "${esc(q)}" nas conversas nem nos clientes. Digite o telefone à mão.</div>`; return; }
      lista.innerHTML = r.map((c, i) => `<button type="button" class="achar-item" data-i="${i}">
          <span class="achar-ico">${svg(c.origem === 'conversa' ? I.wa : I.user)}</span>
          <span class="achar-txt"><b>${esc(c.nome || 'Sem nome')}</b>
            <small>${esc(mascaraTelefone(c.telefone))}${c.veiculo ? ' · ' + esc(c.veiculo) : ''}${c.placa ? ' · ' + esc(c.placa) : ''}${c.quando ? ' · ' + esc(dataCurtaBR(c.quando)) : ''}</small></span>
          <span class="achar-de">${c.origem === 'conversa' ? 'WhatsApp' : 'cliente'}</span></button>`).join('');
      $$('.achar-item[data-i]', lista).forEach(b => b.addEventListener('click', () => {
        const c = r[+b.dataset.i];
        $('#f_tel').value = mascaraTelefone(c.telefone);
        $('#f_cli').value = c.cliente_id || '';
        if (!$('#f_veic').value && c.veiculo) $('#f_veic').value = c.veiculo;
        if (!$('#f_placa').value && c.placa) $('#f_placa').value = c.placa;
        lista.hidden = true; lista.innerHTML = '';
        $('#f_semtel').hidden = true; $('#f_save').textContent = ''; $('#f_save').innerHTML = `${svg(I.check)} Salvar`;
        mostrarFicha(c.cliente_id);
        contextoDoCliente($('#f_contexto'), { cliente_id: c.cliente_id, telefone: c.telefone, excluir: id, nome: c.nome });
        toast(`Telefone de ${c.nome || 'contato'} preenchido`);
      }));
    } catch (e) { lista.innerHTML = `<div class="achar-item muted">${esc(e.message)}</div>`; }
    finally { btn.disabled = false; }
  };
  $('#f_achar').addEventListener('click', acharPeloNome);
  $('#f_nome').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); acharPeloNome(); } });
  // digitou um telefone diferente: a ficha antiga não vale mais
  $('#f_tel').addEventListener('input', () => {
    const d = $('#f_tel').value.replace(/\D/g, '');
    if (d.length >= 10) { $('#f_semtel').hidden = true; const s = $('#f_save'); if (/assim mesmo/.test(s.textContent)) s.innerHTML = `${svg(I.check)} Salvar`; }
    if (a.telefone && d !== String(a.telefone).replace(/\D/g, '')) { $('#f_cli').value = ''; $('#f_ficha').innerHTML = ''; }
  });
  // aviso (sem bloquear) quando o horário cai fora de seg–sáb 8h–17h30
  const conferirExpediente = () => {
    const av = $('#f_expediente'); if (!av) return;
    const d = $('#f_data').value, h = $('#f_hora').value;
    /* R17: horário que já passou (o cartão nasceria "atrasado"). Na edição só quando a pessoa mexe na data ou hora. */
    const mexeu = !id || d !== a.data || h !== String(a.hora || '').slice(0, 5);
    const passou = mexeu && P.horarioJaPassou(d, h, agoraSP()) ? (d < agoraSP().data ? 'Esse dia já passou.' : 'Esse horário de hoje já passou.') : null;
    const msg = passou || foraDoExpediente(d, h);
    av.hidden = !msg; if (msg) $('span', av).textContent = msg;
  };
  $('#f_data').addEventListener('change', conferirExpediente);
  $('#f_hora').addEventListener('input', conferirExpediente);
  conferirExpediente();
  ligarPlanejamentoNoModal(id, servicos);
  /* Consultor sugerido (menor carga, livre naquela meia hora). Agendamento novo
     sem consultor escolhido já vem com o sugerido marcado; a pessoa troca à vontade. */
  let consTocado = !!a.consultor_id || !!id;
  $('#f_cons').addEventListener('change', () => { consTocado = true; $('#f_semcons').hidden = true; });
  let vezCons = 0;
  const sugerirConsultor = async () => {
    const dica = $('#f_cons_dica'); if (!dica) return;
    const data = $('#f_data').value, hora = $('#f_hora').value;
    if (!data || !(state.consultores || []).some(c => c.ativo)) { dica.hidden = true; return; }
    const minha = ++vezCons;
    try {
      const qs = new URLSearchParams({ data }); if (hora) qs.set('hora', hora); if (id) qs.set('ignorar', id);
      const r = await api('GET', '/consultores/sugerir?' + qs);
      if (minha !== vezCons || !dica.isConnected) return;
      const cargas = (r.carga || []).map(c => `${esc(c.nome)} ${c.total}`).join(' · ');
      if (!r.sugestao) { dica.hidden = false; dica.innerHTML = `Todos os consultores já têm carro nessa meia hora. ${cargas ? '<span class="muted">(' + cargas + ' no dia)</span>' : ''}`; return; }
      if (!consTocado && !$('#f_cons').value) $('#f_cons').value = r.sugestao.id;
      const jaE = $('#f_cons').value === r.sugestao.id;
      dica.hidden = false;
      dica.innerHTML = `Sugerido: <b>${esc(r.sugestao.nome)}</b> (${esc(r.sugestao.motivo)})${jaE ? '' : ' <button type="button" class="btn mini" id="f_cons_usar">Usar</button>'}
        ${cargas ? `<span class="muted">· no dia: ${cargas}</span>` : ''}`;
      $('#f_cons_usar')?.addEventListener('click', () => { $('#f_cons').value = r.sugestao.id; consTocado = true; $('#f_semcons').hidden = true; sugerirConsultor(); });
    } catch { if (minha === vezCons) dica.hidden = true; }
  };
  $('#f_data').addEventListener('change', sugerirConsultor);
  $('#f_hora').addEventListener('change', sugerirConsultor);
  sugerirConsultor();
  $('#f_tarefa')?.addEventListener('click', () => {
    const rotulo = `${$('#f_nome').value.trim() || 'cliente'} · ${dataBR($('#f_data').value)} ${$('#f_hora').value}`;
    contaNovaTarefa({ agendamento_id: id, cliente_id: $('#f_cli').value || a.cliente_id || null, rotulo,
      titulo: 'Falar com ' + ($('#f_nome').value.trim() || 'o cliente') });
  });
  // histórico do cliente + mensagens do Comunicar + links para os outros apps
  const contexto = () => contextoDoCliente($('#f_contexto'), {
    cliente_id: $('#f_cli').value, telefone: $('#f_tel').value, excluir: id, nome: $('#f_nome').value });
  contexto();
  $('#f_tel').addEventListener('change', contexto);
  // Pátio: etapa, "Abrir no Pátio" e o link de acompanhamento do cliente
  if (id && PATIO_ST_CHEGOU.has(a.status)) blocoPatioNaFicha($('#f_patio'), { ...a, id }).catch(() => {});
  // Orçador (rodada 6): o orçamento ligado a este horário, ou "Criar orçamento" já com o cliente
  window.R6?.blocoOrcamentoNaFicha($('#f_orc'), { ...a, id: id || null }).catch(() => {});
  window.R6b?.blocoLembreteNaFicha($('#f_lembrete'), { ...a, id: id || null }).catch(() => {});
  window.R6c?.aoAbrirFormulario?.({ id, a, pre });
  // R17: já veio com o cliente (link do Atendimento/CRM, "Agendar de novo"): o próximo campo é o serviço, não o nome
  if (!id && a.cliente_nome && !a.servico) setTimeout(() => { if (modalAberto()) $('#f_serv')?.focus(); }, 60);
  // mini-ficha de quem já é cliente (última visita, próxima revisão, aniversário)
  if (a.cliente_id) mostrarFicha(a.cliente_id);
  let confirmouSemTelefone = false, confirmouSemConsultor = false, avisarFalta;
  const perguntarAvisoDeFalta = () => {
    const box = $('#f_aviso_falta'); box.hidden = false;
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    $('#f_af_sim').focus();
  };
  $('#f_af_sim').addEventListener('click', () => { avisarFalta = true; $('#f_aviso_falta').hidden = true; $('#f_save').click(); });
  $('#f_af_nao').addEventListener('click', () => { avisarFalta = false; $('#f_aviso_falta').hidden = true; $('#f_save').click(); });
  $('#f_status').addEventListener('change', () => { avisarFalta = undefined; $('#f_aviso_falta').hidden = true; });
  $('#f_save').addEventListener('click', async () => {
    const payload = {
      cliente_nome:$('#f_nome').value.trim(), telefone:$('#f_tel').value.trim(),
      veiculo:$('#f_veic').value.trim(), placa:$('#f_placa').value.trim().toUpperCase(),
      servico:$('#f_serv').value.trim(), data:$('#f_data').value, hora:$('#f_hora').value,
      consultor_id:$('#f_cons').value || null, origem:$('#f_ori').value,
      status:$('#f_status').value, confirmado:$('#f_status').value==='confirmado'?1:(a.confirmado||0),
      observacoes:$('#f_obs').value.trim(),
    };
    const cid = $('#f_cli').value.trim();
    if (cid) payload.cliente_id = cid;              // veio do "achar pelo nome": liga à ficha certa
    if(!payload.cliente_nome||!payload.servico||!payload.data||!payload.hora) return toast('Preencha os campos obrigatórios','err');
    if(!telefoneOk(payload.telefone)) { $('#f_tel').focus(); return toast('Telefone incompleto: use DDD + número, ex.: (12) 99999-9999','err'); }
    /* Sem telefone: avisa UMA vez e pede um segundo clique ("Salvar assim mesmo").
       Não bloqueia — o dono pode marcar quem passou no balcão sem WhatsApp. */
    if (!payload.telefone && !confirmouSemTelefone) {
      confirmouSemTelefone = true;
      $('#f_semtel').hidden = false;
      $('#f_save').innerHTML = `${svg(I.alerta)} Salvar assim mesmo`;
      $('#f_tel').focus();
      return;
    }
    /* Sem consultor: avisa UMA vez (não bloqueia). Só quando existe consultor ativo. */
    if (!payload.consultor_id && !confirmouSemConsultor && (state.consultores || []).some(c => c.ativo)) {
      confirmouSemConsultor = true;
      $('#f_semcons').hidden = false;
      $('#f_save').innerHTML = `${svg(I.alerta)} Salvar sem consultor`;
      $('#f_cons').focus();
      return;
    }
    /* "Não veio" pela edição manda o WhatsApp de falta: pergunta antes (o servidor também exige a resposta). */
    if (id && payload.status === 'nao_veio' && a.status !== 'nao_veio' && !a.no_show_notificado_em && avisarFalta === undefined) {
      return perguntarAvisoDeFalta();
    }
    if (avisarFalta !== undefined && payload.status === 'nao_veio') payload.avisar_cliente = avisarFalta;
    const nasc = $('#f_nasc').value.trim();
    if (nasc && !/^\d{2}\/\d{2}(\/\d{4})?$/.test(nasc)) { $('#f_nasc').focus(); return toast('Aniversário: use DD/MM ou DD/MM/AAAA (ou deixe em branco)', 'err'); }
    const btn = $('#f_save'); btn.disabled = true;
    try {
      // edição: só vai o que a pessoa MUDOU — o modal pode estar aberto há minutos e o resto (situação,
      // hora, confirmação) pode ter mudado por outra pessoa; mandar tudo desfaria a chegada marcada na recepção
      const r = id ? await api('PUT', `/agendamentos/${id}`, P.soMudancas(payload, a)) : await api('POST', '/agendamentos', orcamentoDeOrigem ? { ...payload, orcamento_id: orcamentoDeOrigem } : payload);
      esquecerDias(); rascunho.apagar();
      const aviso = r?.aviso_ausencia;
      // R17: o recado repete quem e quando (confere sem precisar achar o cartão na lista)
      toast(aviso ? recadoDeAusencia(r) : `Agendamento salvo: ${payload.cliente_nome}, ${rotuloDia(payload.data, agoraSP().data).toLowerCase()} às ${payload.hora}`, aviso && !aviso.ok ? 'err' : 'ok');
      // rodada 5: aniversário digitado vai para a ficha (sem bloquear o agendamento se falhar)
      if (nasc && r?.cliente_id) api('PUT', `/clientes/${r.cliente_id}`, { nascimento: nasc }, { repetir: false }).then(() => toast('Aniversário guardado na ficha 🎂')).catch(() => toast('O agendamento foi salvo, mas o aniversário não entrou na ficha, abra a ficha e tente de novo', 'err'));
      // veio da lista de espera ("Encaixar"): a espera vira "agendada"
      if (pre?.espera_id && r?.id) api('PATCH', `/espera/${pre.espera_id}`, { status: 'agendada', agendamento_id: r.id }, { repetir: false }).then(() => { refreshBadge(true); toast(`${payload.cliente_nome} saiu da lista de espera, encaixado ✅`); }).catch((e) => toast(e?.message || 'O agendamento foi salvo, mas a lista de espera não atualizou.', 'err'));
      closeModal(); route();
    } catch(e){
      if (e.codigo === 'confirmar_aviso') perguntarAvisoDeFalta();
      else toast(e.message,'err');
    }
    finally { btn.disabled = false; }
  });
};

/* FICHA DO CLIENTE. Além do cadastro: aniversário (DD/MM ou DD/MM/AAAA — sem o
   ano, o Comunicar só sabe o dia), a chave "aceita mensagens automáticas" (é
   ela que o Comunicar lê antes de mandar qualquer coisa), a última visita e a
   próxima revisão prevista pela regra do serviço. opts.voltarPara = id de um
   agendamento para reabrir ao fechar (quando veio da mini-ficha). */
window.openClienteModal = async function(id, opts = {}){
  let c = {nome:'',telefone:'',veiculo:'',placa:'',modelo:'',origem:'Google',observacoes:'',
           nascimento:null,nascimento_tela:'',aceita_mensagens:1,aceita_mensagens_em:null,aceita_mensagens_motivo:null,
           ultima_visita:null,proxima_revisao:null,total_agendamentos:0};
  if (id) c = await api('GET',`/clientes/${id}/ficha`).catch(()=>null) || c;
  const hoje = agoraSP().data;
  const diasAniv = diasParaAniversario(c.nascimento, hoje);
  const revAtrasada = c.proxima_revisao && c.proxima_revisao.data < hoje;
  openModal(`
    <div class="modal-head"><h2>${svg(I.user)} ${id?'Ficha do cliente':'Novo cliente'}</h2><button class="modal-close" data-acao="fechar-modal" aria-label="Fechar">×</button></div>
    <div class="modal-body">
      ${id ? `<div class="ficha-resumo">
        <div class="ficha-item"><small>Última visita</small>
          <b>${c.ultima_visita ? esc(dataBR(c.ultima_visita.data)) : '—'}</b>
          <span>${c.ultima_visita ? esc(c.ultima_visita.servico) : 'nenhum serviço concluído ainda'}</span></div>
        <div class="ficha-item${revAtrasada ? ' atrasada' : ''}"><small>Próxima revisão prevista</small>
          <b>${c.proxima_revisao ? esc(dataBR(c.proxima_revisao.data)) : '—'}</b>
          <span>${c.proxima_revisao ? `${esc(c.proxima_revisao.rotulo)} · ${c.proxima_revisao.meses} meses${revAtrasada ? ' · já passou' : ''}` : 'aparece depois da primeira visita'}</span></div>
        <div class="ficha-item"><small>Visitas marcadas</small><b>${Number(c.total_agendamentos) || 0}</b><span>no total</span></div>
      </div>` : ''}
      <div class="grid2">
        <div class="field"><label for="c_nome">Nome *</label><input id="c_nome" value="${esc(c.nome)}" autocomplete="off"></div>
        <div class="field"><label for="c_tel">Telefone</label><input id="c_tel" type="tel" inputmode="tel" value="${esc(c.telefone)}" placeholder="(12) 99999-9999" autocomplete="off"></div>
      </div>
      <div class="grid2">
        <div class="field"><label for="c_veic">Carro</label><input id="c_veic" value="${esc(c.veiculo)}" placeholder="Ônix"></div>
        <div class="field"><label for="c_placa">Placa</label><input id="c_placa" autocapitalize="characters" spellcheck="false" value="${esc(c.placa)}" style="text-transform:uppercase"></div>
      </div>
      <div class="grid3">
        <div class="field"><label for="c_mod">Ano do carro</label><input id="c_mod" inputmode="numeric" maxlength="4" placeholder="2020" value="${esc(c.modelo)}"></div>
        <div class="field"><label for="c_ori">Origem</label><select id="c_ori">${ORIGENS.map(o=>`<option ${o==c.origem?'selected':''}>${o}</option>`).join('')}</select></div>
        <div class="field"><label for="c_nasc">Aniversário</label>
          <input id="c_nasc" inputmode="numeric" maxlength="10" placeholder="DD/MM ou DD/MM/AAAA" value="${esc(c.nascimento_tela)}" autocomplete="off">
          ${diasAniv !== null && diasAniv <= 7 ? `<small class="muted">🎂 ${diasAniv === 0 ? 'É hoje!' : `Em ${diasAniv} dia${diasAniv === 1 ? '' : 's'}`}</small>` : ''}</div>
      </div>
      <div class="field opt-mensagens">
        <label class="switch"><input type="checkbox" id="c_aceita" ${c.aceita_mensagens ? 'checked' : ''}>
          <span>Aceita mensagens automáticas (lembrete, aniversário, revisão)</span></label>
        <div id="c_motivo_box" ${c.aceita_mensagens ? 'hidden' : ''}>
          <input id="c_motivo" maxlength="200" placeholder="Por quê? Ex.: pediu no balcão" value="${esc(c.aceita_mensagens_motivo || '')}">
          <small class="muted">${c.aceita_mensagens === 0 && c.aceita_mensagens_em
            ? `Desligado em ${esc(dataHoraBR(c.aceita_mensagens_em))}${c.aceita_mensagens_motivo ? ', ' + esc(c.aceita_mensagens_motivo) : ''}. O Comunicar não manda nada para este cliente.`
            : 'Desligado, o Comunicar não manda nenhuma mensagem automática para este cliente.'}</small>
        </div>
      </div>
      <div class="field"><label for="c_obs">Observações</label><textarea id="c_obs">${esc(c.observacoes)}</textarea></div>
      ${id ? '<div id="c_contexto" class="contexto-cliente"></div>' : ''}
    </div>
    <div class="modal-foot">
      ${id && c.telefone ? `<button class="btn" id="c_wa" style="margin-right:auto">${svg(I.wa)} WhatsApp</button>` : ''}
      <button class="btn" data-acao="fechar-modal">Cancelar</button>
      <button class="btn primary" id="c_save">${svg(I.check)} Salvar</button></div>`);
  ligarMascaraTelefone($('#c_tel'));
  $('#c_nasc').addEventListener('input', e => { e.target.value = mascaraAniversario(e.target.value); });
  $('#c_aceita').addEventListener('change', e => { $('#c_motivo_box').hidden = e.target.checked; if (!e.target.checked) $('#c_motivo').focus(); });
  $('#c_wa')?.addEventListener('click', () => openWhatsappModal(null, id));
  if (id) contextoDoCliente($('#c_contexto'), { cliente_id: id, telefone: c.telefone, nome: c.nome,
    veiculo: c.veiculo, placa: c.placa, comAgendar: true });
  $('#c_save').addEventListener('click', async () => {
    const nasc = $('#c_nasc').value.trim();
    if (nasc && !/^\d{2}\/\d{2}(\/\d{4})?$/.test(nasc)) { $('#c_nasc').focus(); return toast('Aniversário: use DD/MM ou DD/MM/AAAA','err'); }
    const aceita = $('#c_aceita').checked;
    const p = {nome:$('#c_nome').value.trim(),telefone:$('#c_tel').value.trim(),veiculo:$('#c_veic').value.trim(),
      placa:$('#c_placa').value.trim().toUpperCase(),modelo:$('#c_mod').value.trim(),origem:$('#c_ori').value,observacoes:$('#c_obs').value.trim(),
      nascimento: nasc || null};
    // só manda a chave quando ela MUDOU: assim não recarimba a data de quem já estava desligado
    if (aceita !== !!c.aceita_mensagens) { p.aceita_mensagens = aceita; if (!aceita) p.aceita_mensagens_motivo = $('#c_motivo').value.trim(); }
    if(!p.nome) return toast('Informe o nome','err');
    if(!telefoneOk(p.telefone)) { $('#c_tel').focus(); return toast('Telefone incompleto: use DDD + número, ex.: (12) 99999-9999','err'); }
    const btn = $('#c_save'); btn.disabled = true;
    try{ if(id) await api('PUT',`/clientes/${id}`,p); else await api('POST','/clientes',p);
      toast(id ? 'Ficha salva' : 'Cliente criado'); closeModal();
      if (opts.voltarPara) openAgendamentoModal(opts.voltarPara); else route();
    }catch(e){toast(e.message,'err');}
    finally { btn.disabled = false; }
  });
};

window.openConsultorModal = async function(id){
  let c = {nome:'',telefone:'',cor:'#e6192e',ativo:1,perfil_id:null};
  if (id) c = state.consultores.find(x=>x.id===id) || await api('GET','/consultores').then(l=>l.find(x=>x.id===id)) || c;
  // logins da equipe (só nome e função) para ligar este consultor a uma pessoa
  const nomes = await api('GET', '/equipe/nomes').catch(() => []);
  const usados = new Set((state.consultores || []).filter(x => x.id !== id && x.perfil_id).map(x => x.perfil_id));
  openModal(`
    <div class="modal-head"><h2>${svg(I.user)} ${id?'Editar':'Novo'} consultor</h2><button class="modal-close" data-acao="fechar-modal" aria-label="Fechar">×</button></div>
    <div class="modal-body">
      <div class="field"><label for="k_nome">Nome *</label><input id="k_nome" maxlength="80" value="${esc(c.nome)}"></div>
      <div class="grid2">
        <div class="field"><label for="k_tel">Telefone</label><input id="k_tel" type="tel" value="${esc(mascaraTelefone(c.telefone || ''))}"></div>
        <div class="field"><label for="k_cor">Cor</label><input id="k_cor" type="color" value="${esc(c.cor||'#e6192e')}" style="height:44px;padding:4px"></div>
      </div>
      <div class="field"><label for="k_perfil">Login desta pessoa (opcional)</label>
        <select id="k_perfil"><option value="">sem login ligado</option>
          ${nomes.map(n => `<option value="${esc(n.id)}"${n.id === c.perfil_id ? ' selected' : ''}${usados.has(n.id) ? ' disabled' : ''}>${esc(n.nome)} · ${esc(PAPEL_LABEL[n.papel] || n.papel)}${usados.has(n.id) ? ' (já ligado a outro consultor)' : ''}</option>`).join('')}
        </select>
        <small class="muted">Ligado, a pessoa vê "Minha agenda", recebe as tarefas de confirmar/reagendar e o aviso de atraso dos carros dela.</small></div>
      <div class="field"><label><input id="k_ativo" type="checkbox" ${c.ativo?'checked':''}> Ativo (aparece nas sugestões e conta na capacidade da recepção)</label></div>
    </div>
    <div class="modal-foot"><button class="btn" data-acao="fechar-modal">Cancelar</button>
      <button class="btn primary" id="k_save">${svg(I.check)} Salvar</button></div>`);
  ligarMascaraTelefone($('#k_tel'));
  $('#k_save').addEventListener('click', async () => {
    const p={nome:$('#k_nome').value.trim(),telefone:$('#k_tel').value.trim(),cor:$('#k_cor').value,ativo:$('#k_ativo').checked?1:0,
      perfil_id:$('#k_perfil').value || null};
    if(!p.nome) return toast('Informe o nome','err');
    if(!telefoneOk(p.telefone)) return toast('Telefone incompleto: use DDD + número','err');
    try{ if(id) await api('PUT',`/consultores/${id}`,p); else await api('POST','/consultores',p);
      await loadConsultores(); toast('Consultor salvo'); closeModal(); renderEquipe(); }catch(e){toast(e.message,'err');}
  });
};

// Modal de envio de WhatsApp (a partir de agendamento, cliente ou template)
window.openWhatsappModal = async function(agendamentoId, clienteId, templateId){
  const [templates, cfg] = await Promise.all([ api('GET','/whatsapp/templates'), api('GET','/whatsapp/config') ]);
  const enviaCloud = !!(cfg.ativo && cfg.phone_number_id && cfg.tem_token);
  let nome='', telefone='', agId=agendamentoId||'';
  // rodada 4: busca SÓ o registro (antes baixava a agenda inteira / todos os clientes para achar um)
  if (agendamentoId){ const a=await api('GET',`/agendamentos/${agendamentoId}`).catch(()=>null); if(a){nome=a.cliente_nome;telefone=a.telefone;} }
  else if (clienteId){ const c=await api('GET',`/clientes/${clienteId}/ficha`).catch(()=>null); if(c){nome=c.nome;telefone=c.telefone;} }
  openModal(`
    <div class="modal-head"><h2 class="titulo-wa">${svg(I.wa)} Enviar WhatsApp</h2><button type="button" class="modal-close" aria-label="Fechar" data-acao="fechar-modal">×</button></div>
    <div class="modal-body">
      <div class="grid2">
        <div class="field"><label for="w_nome">Nome</label><input id="w_nome" value="${esc(nome)}"></div>
        <div class="field"><label for="w_tel">Telefone *</label><input id="w_tel" type="tel" inputmode="tel" value="${esc(telefone)}" placeholder="(12) 99999-9999"></div>
      </div>
      <div class="field"><label for="w_tpl">Usar modelo</label><select id="w_tpl"><option value="">Mensagem livre</option>
        ${templates.map(t=>`<option value="${t.id}" ${t.id==templateId?'selected':''}>${esc(t.nome)}</option>`).join('')}</select></div>
      <div class="field"><label for="w_corpo">Mensagem *</label><textarea id="w_corpo" style="min-height:120px"></textarea></div>
      <input type="hidden" id="w_ag" value="${agId}">
      <small class="muted">${enviaCloud
        ? '⚡ A Cloud API está ativa: a mensagem será <b>enviada automaticamente</b>.'
        : '🔗 Modo link: a mensagem será registrada e o <b>WhatsApp abrirá</b> com o texto pronto.'}</small>
    </div>
    <div class="modal-foot"><button class="btn" data-acao="fechar-modal">Cancelar</button>
      <button class="btn green" id="w_send">${svg(I.send)} ${enviaCloud?'Enviar pela Cloud API':'Registrar e abrir WhatsApp'}</button></div>`);

  ligarMascaraTelefone($('#w_tel'));
  async function carregaTemplate(){
    const tid = $('#w_tpl').value;
    if (!tid){ return; }
    // template_id é uuid: nada de +tid (viraria NaN e depois null no JSON)
    const r = await api('POST','/whatsapp/preparar',{ template_id:tid, agendamento_id:agId||null, nome:$('#w_nome').value, telefone:$('#w_tel').value });
    $('#w_corpo').value = r.corpo;
  }
  const carregaTemplateSeguro = () => carregaTemplate().catch(e => toast(e.message,'err'));
  if (templateId) carregaTemplateSeguro();
  $('#w_tpl').addEventListener('change', carregaTemplateSeguro);
  $('#w_send').addEventListener('click', async () => {
    const tel=$('#w_tel').value.trim(), corpo=$('#w_corpo').value.trim();
    if(!tel||!corpo) return toast('Informe telefone e mensagem','err');
    if(!telefoneOk(tel)) { $('#w_tel').focus(); return toast('Telefone incompleto: use DDD + número, ex.: (12) 99999-9999','err'); }
    try{
      const r = await api('POST','/whatsapp/enviar',{ telefone:tel, nome:$('#w_nome').value.trim(),
        corpo, agendamento_id:agId||null, template_id:$('#w_tpl').value||null });
      if (r.modo === 'cloud') {
        if (r.status === 'enviado') toast('Mensagem enviada pela Cloud API ✅');
        else toast('Falha no envio: ' + (r.erro||'erro'), 'err');
      } else {
        toast('Mensagem registrada, abrindo WhatsApp');
        window.open(r.link, '_blank');
      }
      closeModal();
    }catch(e){toast(e.message,'err');}
  });
};

// ============================================================================
// MODO PRESENÇA — o que o papel 'agenda' (ex.: Franklin) enxerga: a agenda de
// HOJE e dois botões. O servidor já recusa todo o resto; aqui a tela só não
// oferece o que não funcionaria.
// ============================================================================
const emPresenca = () => state.perfil?.papel === 'agenda';

/* ============================================================================
   MODO RECEPÇÃO (rodada 4) — a tela do Franklin: grande, simples, de tocar.
   · Relógio e data grandes; três números (agendados · chegaram · não vieram)
     que são as próprias abas; busca por nome ou placa.
   · Cartão grande: hora, nome, carro e placa em letra grande; dois botões de
     64 px: "Chegou" e "Não veio". "Não veio" pede CONFIRMAÇÃO no próprio
     cartão (manda WhatsApp para o cliente — toque sem querer não pode).
   · "Chegou" errado → "Desfazer" no recado (o servidor só deixa desfazer a
     chegada, regras.js › presencaPodeMarcar).
   · Letra A / A+ / A++ (guardada no perfil e no aparelho), tela cheia e
     "manter a tela acesa" para o tablet do balcão; imprime a folha do dia.
   · Atualiza sozinha a cada 2 min (sem mexer no que a pessoa está tocando) e
     guarda a marcação na fila do aparelho se a conexão cair.
   Quem tem desfecho comercial (veio e fechou / não fechou) não tem botão.
   ============================================================================ */
const LETRAS = ['normal', 'grande', 'enorme'];
function letraAtual() {
  const doPerfil = state.perfil?.preferencias?.agenda_letra;
  if (LETRAS.includes(doPerfil)) return doPerfil;
  try { const l = localStorage.getItem('indycar_letra'); if (LETRAS.includes(l)) return l; } catch { /* ok */ }
  return 'normal';
}
function aplicarLetraRecepcao(l = letraAtual()) { document.body.dataset.letra = l; }
function trocarLetra(l) {
  aplicarLetraRecepcao(l);
  try { localStorage.setItem('indycar_letra', l); } catch { /* ok */ }
  if (state.perfil) state.perfil.preferencias = { ...(state.perfil.preferencias || {}), agenda_letra: l };
  api('PUT', '/perfil', { preferencias: { agenda_letra: l } }, { repetir: false }).catch(() => { /* fica no aparelho */ });
  $$('[data-letra]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.letra === l)));
}
/* "Manter a tela acesa" (tablet no balcão). O navegador solta a trava quando a
   aba some — ela é pedida de novo ao voltar. */
let _travaTela = null;
async function manterTelaAcesa(ligar) {
  try {
    if (ligar && 'wakeLock' in navigator) { _travaTela = await navigator.wakeLock.request('screen'); return true; }
    if (!ligar && _travaTela) { await _travaTela.release(); _travaTela = null; }
  } catch { return false; }
  return !!_travaTela;
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && state.telaAcesa && !_travaTela) manterTelaAcesa(true);
});

function cartaoRecepcao(a, agora) {
  const g = grupoDoDia(a);
  const rel = quandoRel(a, agora);
  const carro = [a.veiculo, a.placa].filter(Boolean).map(esc).join(' · ');
  let botoes;
  if (g === 'resolvidos') botoes = `<span class="rec-nota">${svg(I.cadeado)} A equipe já registrou o desfecho</span>`;
  else if (g === 'oficina') botoes = `<span class="rec-nota ok">${svg(I.check)} Chegou</span>`
    + (['compareceu', 'em_atendimento'].includes(a.status) ? `<button type="button" class="rec-btn rec-entrada" data-marca="entrada" title="Abre a entrada pronta no Pátio (checklist, fotos e assinatura)">🔧 Dar entrada</button>` : '')
    + (a.status === 'compareceu' ? `<button type="button" class="rec-btn rec-desfazer" data-marca="desfazer" data-antes="${a.confirmado ? 'confirmado' : 'aguardando'}">Desfazer chegada</button>` : '');
  else if (g === 'faltaram') botoes = `<span class="rec-nota falta">${svg(I.x)} Não veio</span>`
    + `<button type="button" class="rec-btn rec-chegou" data-marca="compareceu">${svg(I.check)} Chegou mesmo assim</button>`;
  else botoes = `<button type="button" class="rec-btn rec-chegou" data-marca="compareceu">${svg(I.check)} Chegou</button>
    <button type="button" class="rec-btn rec-faltou" data-marca="nao_veio">${svg(I.x)} Não veio</button>`;
  const outroDia = a.data && a.data !== agora.data;   // chegou outro dia e ainda está na casa
  return `<article class="appt rec-cartao s-${esc(a.status)}${rel && rel.tom === 'atrasado' ? ' is-atrasado' : ''}"
      data-id="${esc(a.id)}" data-status="${esc(a.status)}" data-nome="${esc(a.cliente_nome)}" aria-label="${esc(a.hora)}, ${esc(a.cliente_nome)}${outroDia ? ', desde ' + esc(rotuloDia(a.data, agora.data)) : ''}">
    <div class="rec-hora"><b>${esc(a.hora)}</b>${outroDia ? `<span class="appt-dia">desde ${esc(rotuloDia(a.data, agora.data))}</span>` : ''}${rel ? `<span class="quando ${rel.tom}">${esc(rel.txt)}</span>` : ''}</div>
    <div class="rec-quem"><h3>${esc(a.cliente_nome)}</h3>
      ${carro ? `<p class="rec-carro">${svg(I.car)} ${carro}</p>` : ''}
      <p class="rec-servico">${esc(a.servico)}${a.consultor_nome ? ` · <span>${esc(a.consultor_nome)}</span>` : ''}</p></div>
    <div class="rec-acoes">${botoes}</div>
  </article>`;
}

async function renderDia(opts = {}) {
  const list = await api('GET', '/agendamentos');   // o servidor já limita a hoje (e tira o telefone)
  if (opts.vez && opts.vez !== state._vez) return;
  state._recLista = list;
  state._recAssinatura = JSON.stringify(list.map(a => [a.id, a.status, a.hora]));
  const letra = letraAtual();
  view.innerHTML = `
    <div class="rec-topo">
      <div class="rec-relogio"><b id="recHora">${esc(agoraSP().hm)}</b><span>${esc(dataExtenso(agoraSP().data))}</span></div>
      <div class="rec-ferramentas" role="toolbar" aria-label="Ferramentas da recepção">
        <div class="rec-letras" id="recLetra" role="group" aria-label="Tamanho da letra">
          ${LETRAS.map((l, i) => `<button type="button" class="rec-ferr" data-letra="${l}" aria-pressed="${l === letra}" title="Letra ${['normal', 'grande', 'enorme'][i]}">A${'+'.repeat(i)}</button>`).join('')}
        </div>
        <button type="button" class="rec-ferr" id="recAtualizar" title="Atualizar agora (a tela se atualiza sozinha a cada 2 min)">${svg(I.relogio)} <span>Atualizar</span> <small class="muted" id="recAtualizadoEm">${esc(agoraSP().hm)}</small></button>
        <button type="button" class="rec-ferr" id="recImprimir" title="Imprimir a folha do dia" aria-label="Imprimir a folha do dia">${svg(I.imprimir)}</button>
        ${'wakeLock' in navigator ? `<button type="button" class="rec-ferr" id="recAcesa" aria-pressed="${!!state.telaAcesa}" title="Não deixa a tela apagar (tablet do balcão)">☀ <span>Tela acesa</span></button>` : ''}
        ${document.fullscreenEnabled ? '<button type="button" class="rec-ferr" id="recCheia" title="Tela cheia" aria-label="Tela cheia">⛶</button>' : ''}
        <label class="rec-ferr r7-auto-rec" title="Ao marcar Chegou, abre sozinho a entrada pronta no Pátio"><input type="checkbox" data-r7-auto ${window.R7 && window.R7.entradaAuto() ? 'checked' : ''}> entrada do Pátio sozinha</label>
      </div>
    </div>
    <!-- rodada 5: quem está NA CASA agora (inclusive de outros dias) e quem ainda chega hoje -->
    <div class="rec-resumo" id="recResumo" aria-live="polite"></div>
    <div class="rec-busca search larga">${svg(I.search)}
      <input id="recBusca" type="search" placeholder="Procurar pelo nome ou pela placa" autocomplete="off" aria-label="Procurar cliente pelo nome ou pela placa" value="${esc(state.recQ || '')}"></div>
    <div class="tabs tabs-hoje rec-abas" id="tabsHoje" role="tablist" aria-label="Agenda de hoje"></div>
    <h2 class="so-leitor">Horários de hoje</h2>
    <div class="lista rec-lista" id="agendaHoje" role="tabpanel" aria-live="polite"></div>`;

  const grupos = () => {
    const g = { agendados: [], chegaram: [], faltaram: [] };
    for (const a of state._recLista || []) {
      if (!P.casaRecepcao(a, state.recQ)) continue;
      const k = grupoDoDia(a);
      g[k === 'oficina' || k === 'resolvidos' ? 'chegaram' : k].push(a);
    }
    for (const k of Object.keys(g)) g[k].sort((x, y) => String(x.hora).localeCompare(String(y.hora)));
    return g;
  };
  const ABAS = [['agendados', 'Agendados', I.relogio], ['chegaram', 'Já chegaram', I.check], ['faltaram', 'Não vieram', I.x]];
  if (!ABAS.some(([k]) => k === state.hojeTab)) state.hojeTab = 'agendados';

  const pintar = (animar) => {
    const agora = agoraSP();
    const gr = grupos();
    const tabs = $('#tabsHoje'); if (!tabs) return;
    // resumo do balcão: na casa (chegou e não saiu), ainda chegam hoje, próximo a chegar
    const todos = state._recLista || [];
    const naCasa = todos.filter(a => ['compareceu', 'em_atendimento'].includes(a.status)).length;
    const chegam = todos.filter(a => a.data === agora.data && grupoDoDia(a) === 'agendados');
    const prox = chegam.filter(a => String(a.hora) >= agora.hm).sort((x, y) => String(x.hora).localeCompare(String(y.hora)))[0];
    const res = $('#recResumo');
    const atrasados = chegam.filter(a => quandoRel(a, agora)?.tom === 'atrasado').length;
    if (res) {
      res.innerHTML = `${atrasados ? `<button type="button" class="chip-rec atrasado" data-vai="agendados" title="Passaram da hora e ainda não chegaram">${svg(I.alerta)} <b>${atrasados}</b> ${atrasados === 1 ? 'atrasado' : 'atrasados'}</button>` : ''}
      <button type="button" class="chip-rec casa" data-vai="chegaram" title="Carros dentro da oficina agora (inclusive os que chegaram outro dia). Toque para ver">${svg(I.chave)} <b>${naCasa}</b> na casa</button>
      <button type="button" class="chip-rec" data-vai="agendados" title="Horários de hoje que ainda não chegaram. Toque para ver">${svg(I.relogio)} <b>${chegam.length}</b> ${chegam.length === 1 ? 'chega hoje' : 'chegam hoje'}</button>
      ${prox ? `<span class="proximo" title="Próximo cliente a chegar">${svg(I.user)} <b>${esc(prox.hora)}</b> ${esc(String(prox.cliente_nome).split(/\s+/).slice(0, 2).join(' '))}</span>` : ''}`;
      $$('[data-vai]', res).forEach(b => b.addEventListener('click', () => { state.hojeTab = b.dataset.vai; pintar(true); }));
    }
    tabs.innerHTML = ABAS.map(([k, rot, ico]) => `<button type="button" role="tab" class="tab ${state.hojeTab === k ? 'active' : ''}" data-hoje-tab="${k}"
        aria-selected="${state.hojeTab === k}" aria-controls="agendaHoje" tabindex="${state.hojeTab === k ? 0 : -1}">
        ${svg(ico)} <span>${rot}</span> <em class="tab-num">${gr[k].length}</em></button>`).join('');
    ligarAbas(tabs, (k) => { state.hojeTab = k; pintar(true); });
    moverTinta(tabs, !animar);
    const lista = gr[state.hojeTab], box = $('#agendaHoje');
    pintarLista(box, lista.length ? lista.map(a => cartaoRecepcao(a, agora)).join('')
      : (state.recQ ? vazio(I.search, 'Ninguém com esse nome ou placa', 'Confira a escrita, ou o cliente pode não estar na agenda de hoje.')
        : vazio(...VAZIO_DIA[state.hojeTab])), animar);
    ligarCartoesRecepcao(box);
  };
  state._recPintar = pintar;
  pintar(!opts.quieto);

  $('#recBusca').addEventListener('input', debounce((e) => { state.recQ = e.target.value.trim(); pintar(false); }, 120));
  $$('[data-letra]', view).forEach(b => b.addEventListener('click', () => { trocarLetra(b.dataset.letra); pintar(false); }));
  $('#recAtualizar').addEventListener('click', () => route());
  $('#recImprimir').addEventListener('click', () => imprimirFolha(state._recLista || [], agoraSP().data, { telefone: false }));
  $('#recAcesa')?.addEventListener('click', async (e) => {
    state.telaAcesa = !state.telaAcesa;
    const ok = await manterTelaAcesa(state.telaAcesa);
    if (state.telaAcesa && !ok) { state.telaAcesa = false; toast('Este aparelho não deixou manter a tela acesa', 'err'); }
    e.currentTarget.setAttribute('aria-pressed', String(!!state.telaAcesa));
    if (state.telaAcesa) toast('A tela vai ficar acesa enquanto a Agenda estiver aberta');
  });
  $('#recCheia')?.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => {});
  });

  /* Relógio a cada 20 s; a lista é conferida a cada 2 min — e só repinta se
     algo mudou e ninguém está no meio de um toque (cartão ocupado/confirmando). */
  let voltas = 0;
  state._cxTimer = setInterval(async () => {
    const h = $('#recHora'); if (h) { _agoraMemo = null; h.textContent = agoraSP().hm; }
    if (++voltas % 6 || document.hidden || modalAberto()) return;
    if ($('.rec-cartao.ocupado, .rec-cartao.confirmando, .rec-cartao.saindo') || document.activeElement?.id === 'recBusca' && state.recQ) return;
    try {
      const nova = await api('GET', '/agendamentos', null, { repetir: false });
      const ass = JSON.stringify(nova.map(a => [a.id, a.status, a.hora]));
      const em = $('#recAtualizadoEm'); if (em) em.textContent = agoraSP().hm;   // "atualizado às" — a pessoa sabe que a tela está viva
      if (state.route !== 'dia' || ass === state._recAssinatura) return;
      state._recLista = nova; state._recAssinatura = ass; pintar(false);
    } catch { /* sem conexão: tenta na próxima volta */ }
  }, 20_000);
  state._repintar = () => { if (state.route === 'dia') pintar(false); };
}

/* Abas acessíveis: setas esquerda/direita andam, Home/End vão às pontas. */
function ligarAbas(tabs, aoEscolher) {
  const lista = $$('[role="tab"]', tabs);
  lista.forEach((b, i) => {
    b.addEventListener('click', () => { if (!b.classList.contains('active')) aoEscolher(b.dataset.hojeTab); });
    b.addEventListener('keydown', (e) => {
      const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? lista.length - 1 : null;
      if (n === null) return;
      e.preventDefault();
      const alvo = lista[(n + lista.length) % lista.length];
      aoEscolher(alvo.dataset.hojeTab);
      setTimeout(() => $(`[data-hoje-tab="${alvo.dataset.hojeTab}"]`, tabs)?.focus(), 0);
    });
  });
}

function ligarCartoesRecepcao(box) {
  $$('[data-marca]', box).forEach(btn => btn.addEventListener('click', () => {
    const card = btn.closest('.appt'), marca = btn.dataset.marca;
    if (marca === 'nao_veio') return confirmarFaltaNoCartao(card);
    if (marca === 'desfazer') return marcarNaRecepcao(card, btn.dataset.antes || 'aguardando', { desfazendo: true });
    if (marca === 'entrada') return window.R7?.entradaDoCartao(card.dataset.id, btn);   // rodada 7: entrada pronta no Pátio
    marcarNaRecepcao(card, marca);
  }));
  decorarPatio(box).catch(() => { /* sem Pátio: cartão como sempre */ });
}
/* "Não veio" na recepção: o cartão vira a pergunta (dois botões grandes). */
function confirmarFaltaNoCartao(card) {
  const acoes = $('.rec-acoes', card); if (!acoes) return;
  const antes = acoes.innerHTML;
  card.classList.add('confirmando');
  acoes.innerHTML = `<p class="rec-pergunta" role="alert">${esc(card.dataset.nome)} não veio? O cliente recebe uma mensagem no WhatsApp.</p>
    <button type="button" class="rec-btn rec-faltou solido" data-sim>${svg(I.x)} Sim, não veio</button>
    <button type="button" class="rec-btn" data-volta>Voltar</button>`;
  $('[data-sim]', acoes).focus();
  $('[data-volta]', acoes).addEventListener('click', () => { card.classList.remove('confirmando'); acoes.innerHTML = antes; ligarCartoesRecepcao(card); });
  $('[data-sim]', acoes).addEventListener('click', () => { card.classList.remove('confirmando'); marcarNaRecepcao(card, 'nao_veio'); });
}
async function marcarNaRecepcao(card, marca, o = {}) {
  const id = card.dataset.id, nome = card.dataset.nome || 'Cliente', antes = card.dataset.status;
  const botoes = $$('button', card);
  botoes.forEach(b => { b.disabled = true; });
  card.classList.add('ocupado');
  try {
    if (navigator.onLine === false) throw new TypeError('offline');
    const r = await api('PATCH', `/agendamentos/${id}/status`, { status: marca });
    const item = (state._recLista || []).find(a => a.id === id);
    if (item) Object.assign(item, { status: r.status, compareceu: r.compareceu, confirmado: r.confirmado });
    await sairDoCartao(card);
    state._recDestino = o.desfazendo ? 'agendados' : marca === 'compareceu' ? 'chegaram' : marca === 'nao_veio' ? 'faltaram' : null;
    if (o.desfazendo) toast(`${nome}: chegada desfeita, voltou para "Agendados"${r.patio_aberta ? `. A OS nº ${r.patio_aberta.numero ?? '?'} continua aberta no Pátio: se foi engano, cancele lá` : ''}`, 'ok', r.patio_aberta ? { duracao: 12000, acoes: [{ rotulo: 'Abrir no Pátio', fn: () => window.open(r.patio_aberta.abrir, '_blank', 'noopener') }] } : {});
    else if (marca === 'compareceu') {
      // rodada 5: o nº da OS que o Pátio abriu + "Abrir no Pátio", junto com o Desfazer
      const os = recadoDaOs(nome, r);
      toast(os.msg, 'ok', { duracao: 9000, acoes: [os.entrada, os.acao, antes === 'compareceu' ? null : { rotulo: 'Desfazer', fn: async () => {
        const des = await api('PATCH', `/agendamentos/${id}/status`, { status: ['aguardando', 'confirmado'].includes(antes) ? antes : 'aguardando' });
        toast(`Desfeito · ${nome} voltou para "Agendados"${des?.patio_aberta ? `. A OS nº ${des.patio_aberta.numero ?? '?'} continua aberta no Pátio: se foi engano, cancele lá` : ''}`, 'ok', des?.patio_aberta ? { duracao: 12000, acoes: [{ rotulo: 'Abrir no Pátio', fn: () => window.open(des.patio_aberta.abrir, '_blank', 'noopener') }] } : {}); route();
      } }] });
    }
    else { toast(recadoDeAusencia(r), r.aviso_ausencia && !r.aviso_ausencia.ok ? 'err' : 'ok'); window.R7?.pedirMotivo(id, nome); }
    if (o.aoAtualizar) await o.aoAtualizar();
    else {
      state._recPintar?.(false);
      /* R14: o cartão some da aba; o número da aba de destino pisca para a pessoa ver para onde ele foi */
      const dest = state._recDestino; state._recDestino = null;
      const num = dest && $(`[data-hoje-tab="${dest}"] .tab-num`);
      if (num) { num.classList.add('pulsa'); setTimeout(() => num.classList.remove('pulsa'), 1600); }
    }
  } catch (e) {
    if (navigator.onLine === false || e instanceof TypeError || e?.fora) {
      enfileirar(id, marca, nome);
      card.classList.remove('ocupado'); card.classList.add('na-fila');
      return toast(`Sem conexão: guardei "${ROTULO_FILA[marca] || marca}" de ${nome}. Envio sozinho quando o sistema voltar.`);
    }
    botoes.forEach(b => { b.disabled = false; });
    card.classList.remove('ocupado');
    toast(e.message, 'err');
  }
}

/* ============================================================================
   RODADA 5 — LISTA DE ESPERA (encaixe): quem quer um horário e não achou. Quem
   atende anota nome, telefone, serviço e quando serve; quando um horário vaga
   ("Não veio"/cancelado/remarcado) o recado avisa quem cabe, e "Encaixar" abre
   o Novo agendamento já preenchido — ao salvar, a espera vira "agendada".
   ============================================================================ */
const PREFERENCIAS_ESPERA = ['Qualquer horário', 'Manhã', 'Tarde', 'Começo do dia', 'Fim do dia', 'Sábado'];
function itemEspera(e, hoje) {
  const quando = e.de || e.ate ? `${e.de ? 'de ' + rotuloDia(e.de, hoje) : ''}${e.ate ? ' até ' + rotuloDia(e.ate, hoje) : ''}`.trim() : 'qualquer dia';
  const dias = Math.max(0, diasEntre(String(e.created_at).slice(0, 10), hoje));
  return `<div class="espera-item ${esc(e.status)}" data-id="${esc(e.id)}" data-nome="${esc(e.cliente_nome)}" data-dias="${dias}" data-tel="${esc(String(e.telefone || '').replace(/\D/g, ''))}" data-servico="${esc(e.servico)}">
    <div class="quem"><span class="espera-desde">${e.status === 'aberta' ? (dias ? `esperando há ${dias} ${dias === 1 ? 'dia' : 'dias'}` : 'entrou hoje') : STATUS_ESPERA[e.status] || e.status}</span><br>
      <b>${esc(e.cliente_nome)}</b> <span class="muted">· ${esc(e.servico)}</span>
      <small>${e.telefone ? `<a href="${esc(linkTel(e.telefone))}">${esc(mascaraTelefone(e.telefone))}</a>` : 'sem telefone'}${e.veiculo || e.placa ? ' · ' + esc([e.veiculo, e.placa].filter(Boolean).join(' ')) : ''}</small>
      <small><span class="espera-pref">${svg(I.relogio)} ${esc(e.preferencia || 'qualquer horário')}</span><span class="espera-pref">${svg(I.calendar)} ${esc(quando)}</span>${e.observacoes ? `<span class="espera-pref" title="${esc(e.observacoes)}">📝 ${esc(e.observacoes.slice(0, 60))}</span>` : ''}</small></div>
    <div class="acoes">
      ${e.status === 'aberta' ? `<button type="button" class="btn primary mini" data-encaixar="${esc(e.id)}" title="Abre o novo agendamento já preenchido; ao salvar, sai da espera">${svg(I.plus)} Encaixar</button>
        ${e.telefone ? `<a class="btn mini" href="https://wa.me/${esc(String(e.telefone).replace(/\D/g, '').length <= 11 ? '55' + String(e.telefone).replace(/\D/g, '') : String(e.telefone).replace(/\D/g, ''))}?text=${encodeURIComponent(`Oi ${String(e.cliente_nome).trim().split(/\s+/)[0]}! Aqui é da IndyCar 🏁 Abriu um horário para ${e.servico}. Quer que eu marque pra você?`)}" target="_blank" rel="noopener" title="Chamar no WhatsApp">${svg(I.wa)}</a>` : ''}
        ${e.cliente_id ? `<button type="button" class="btn mini" data-ficha-espera="${esc(e.cliente_id)}" title="Abrir a ficha do cliente">${svg(I.user)}</button>` : ''}
        <button type="button" class="btn mini" data-editar-espera="${esc(e.id)}" title="Editar">${svg(I.edit)}</button>
        <button type="button" class="btn mini" data-cancelar-espera="${esc(e.id)}" title="Desistiu / não precisa mais">Cancelar</button>`
        : `<button type="button" class="btn mini" data-reabrir-espera="${esc(e.id)}">Voltar para a lista</button>
           <button type="button" class="btn mini red so-gestor" data-apagar-espera="${esc(e.id)}" title="Apagar de vez">${svg(I.trash)}</button>`}
    </div></div>`;
}
const STATUS_ESPERA = { aberta: 'Esperando', agendada: 'Agendada ✅', cancelada: 'Cancelada' };
async function renderEspera(opts = {}) {
  const filtro = state.esperaFiltro || 'aberta';
  const lista = await api('GET', '/espera?status=' + filtro);
  if (opts.vez && opts.vez !== state._vez) return;
  const hoje = agoraSP().data;
  const pintarLista_ = () => {
    const box = $('#esperaLista'); if (!box) return;
    box.innerHTML = lista.length ? lista.map(e => itemEspera(e, hoje)).join('')
      : vazio(I.relogio, filtro === 'aberta' ? 'Ninguém esperando' : 'Nada aqui', filtro === 'aberta'
        ? 'Quando um cliente quiser um horário que não existe, use "Entrar na lista de espera" (aqui ou no Novo agendamento). Quando um horário vagar, o recado avisa.'
        : 'As esperas agendadas ou canceladas aparecem aqui.');
    ligarEspera(box);
    window.R6b?.espera(box);
    window.R7?.decorarEspera(box);
    if (state.esperaFoco) { const el = $(`.espera-item[data-id="${state.esperaFoco}"]`, box); if (el) { el.classList.add('tour-alvo'); el.scrollIntoView({ block: 'center' }); setTimeout(() => el.classList.remove('tour-alvo'), 2500); } state.esperaFoco = null; }
  };
  if (opts.quieto && $('#esperaLista')) return pintarLista_();
  view.innerHTML = `
    <div class="toolbar"><div class="left"><h1>Lista de espera</h1>
      ${lista.length && filtro === 'aberta' ? `<span class="badge-pill bp-orange">${lista.length} ${lista.length === 1 ? 'pessoa esperando' : 'pessoas esperando'}</span>` : ''}
      <div class="pilulas-espera" role="group" aria-label="Filtro">${[['aberta', 'Esperando'], ['agendada', 'Agendadas'], ['cancelada', 'Canceladas']].map(([k, r]) =>
        `<button type="button" class="pilula ${filtro === k ? 'ativa' : ''}" data-filtro-espera="${k}" aria-pressed="${filtro === k}">${r}</button>`).join('')}</div></div>
      <button class="btn primary" id="btnNovaEspera">${svg(I.plus)} Entrar na lista de espera</button></div>
    <div class="panel"><div class="panel-body espera-lista" id="esperaLista"></div></div>
    <small class="muted">Quando alguém marca "Não veio" ou cancela um horário, o recado diz quem da lista serve para aquele dia. "Encaixar" abre o Novo agendamento já preenchido.</small>`;
  pintarLista_();
  $$('[data-filtro-espera]', view).forEach(b => b.addEventListener('click', () => { state.esperaFiltro = b.dataset.filtroEspera; route('espera'); }));
  $('#btnNovaEspera').addEventListener('click', () => openEsperaModal());
}
function ligarEspera(box) {
  $$('[data-encaixar]', box).forEach(b => b.addEventListener('click', async () => {
    const e = await api('GET', '/espera?status=aberta').then(l => l.find(x => x.id === b.dataset.encaixar)).catch(() => null);
    if (!e) return toast('Essa espera já saiu da lista', 'err');
    openAgendamentoModal(null, { cliente_nome: e.cliente_nome, telefone: e.telefone || '', veiculo: e.veiculo || '', placa: e.placa || '', servico: e.servico,
      cliente_id: e.cliente_id || '', data: e.de && e.de > agoraSP().data ? e.de : agoraSP().data, espera_id: e.id, origem: 'WhatsApp' });
  }));
  $$('[data-editar-espera]', box).forEach(b => b.addEventListener('click', () => openEsperaModal(b.dataset.editarEspera)));
  $$('[data-ficha-espera]', box).forEach(b => b.addEventListener('click', () => openClienteModal(b.dataset.fichaEspera)));
  $$('[data-cancelar-espera]', box).forEach(b => b.addEventListener('click', async () => {
    const item = b.closest('.espera-item');
    try {
      await api('PATCH', `/espera/${b.dataset.cancelarEspera}`, { status: 'cancelada' });
      toast(`${item?.dataset.nome || 'Cliente'} saiu da lista de espera`, 'ok', { acao: { rotulo: 'Desfazer', fn: async () => { await api('PATCH', `/espera/${b.dataset.cancelarEspera}`, { status: 'aberta' }); route(); } } });
      refreshBadge(true); route();
    } catch (e) { toast(e.message, 'err'); }
  }));
  $$('[data-reabrir-espera]', box).forEach(b => b.addEventListener('click', async () => {
    try { await api('PATCH', `/espera/${b.dataset.reabrirEspera}`, { status: 'aberta' }); toast('De volta à lista de espera'); refreshBadge(true); route(); }
    catch (e) { toast(e.message, 'err'); }
  }));
  $$('[data-apagar-espera]', box).forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.apagarEspera;
    apagarComDesfazer(id, 'Espera apagada', () => api('DELETE', `/espera/${id}`));
  }));
}
/* Nova/editar espera. `pre` vem do Novo agendamento ("Entrar na lista de espera" com o que já foi digitado). */
window.openEsperaModal = async function (id, pre = {}) {
  if (emPresenca()) return;
  let e = { cliente_nome: '', telefone: '', veiculo: '', placa: '', servico: '', preferencia: 'Qualquer horário', de: '', ate: '', observacoes: '', ...pre };
  if (id) e = await api('GET', '/espera?status=todas').then(l => l.find(x => x.id === id)).catch(() => null) || e;
  const servicos = state.servicos || await api('GET', '/servicos').catch(() => []);
  openModal(`
    <div class="modal-head"><h2>${svg(I.relogio)} ${id ? 'Editar espera' : 'Entrar na lista de espera'}</h2><button class="modal-close" data-acao="fechar-modal" aria-label="Fechar">×</button></div>
    <div class="modal-body">
      <p class="info-campo">Para quem quer um horário que ainda não existe. Quando vagar, o recado avisa e "Encaixar" marca com um toque.</p>
      <div class="grid2">
        <div class="field"><label for="e_nome">Cliente *</label><input id="e_nome" maxlength="120" value="${esc(e.cliente_nome)}" autocomplete="off"></div>
        <div class="field"><label for="e_tel">Telefone (WhatsApp)</label><input id="e_tel" type="tel" inputmode="tel" value="${esc(e.telefone ? mascaraTelefone(e.telefone) : '')}" placeholder="(12) 99999-9999" autocomplete="off"></div>
      </div>
      <div class="field"><label for="e_serv">Serviço *</label><input id="e_serv" list="servListEsp" value="${esc(e.servico)}" placeholder="Selecione ou digite o serviço">
        <datalist id="servListEsp">${servicos.map(s => `<option value="${esc(s.nome)}"></option>`).join('')}</datalist></div>
      <div class="grid2">
        <div class="field"><label for="e_veic">Carro</label><input id="e_veic" value="${esc(e.veiculo || '')}" placeholder="Ônix"></div>
        <div class="field"><label for="e_placa">Placa</label><input id="e_placa" value="${esc(e.placa || '')}" style="text-transform:uppercase"></div>
      </div>
      <div class="grid3">
        <div class="field"><label for="e_pref">Quando prefere</label><select id="e_pref">${PREFERENCIAS_ESPERA.map(p => `<option ${p === (e.preferencia || 'Qualquer horário') ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
        <div class="field"><label for="e_de">A partir de</label><input id="e_de" type="date" value="${esc(e.de || '')}"></div>
        <div class="field"><label for="e_ate">Até</label><input id="e_ate" type="date" value="${esc(e.ate || '')}"></div>
      </div>
      <div class="field"><label for="e_obs">Observações</label><textarea id="e_obs" maxlength="500">${esc(e.observacoes || '')}</textarea></div>
    </div>
    <div class="modal-foot"><button class="btn" data-acao="fechar-modal">Cancelar</button>
      <button class="btn primary" id="e_save">${svg(I.check)} ${id ? 'Salvar' : 'Entrar na lista'}</button></div>`);
  ligarMascaraTelefone($('#e_tel'));
  $('#e_save').addEventListener('click', async () => {
    const p = { cliente_nome: $('#e_nome').value.trim(), telefone: $('#e_tel').value.trim(), servico: $('#e_serv').value.trim(), veiculo: $('#e_veic').value.trim(),
      placa: $('#e_placa').value.trim().toUpperCase(), preferencia: $('#e_pref').value, de: $('#e_de').value || null, ate: $('#e_ate').value || null, observacoes: $('#e_obs').value.trim() };
    if (e.cliente_id) p.cliente_id = e.cliente_id;
    if (!p.cliente_nome || !p.servico) return toast('Preencha o nome e o serviço', 'err');
    if (!telefoneOk(p.telefone)) { $('#e_tel').focus(); return toast('Telefone incompleto: use DDD + número', 'err'); }
    if (p.de && p.ate && p.de > p.ate) return toast('"A partir de" não pode ser depois de "Até"', 'err');
    const btn = $('#e_save'); btn.disabled = true;
    try {
      if (id) await api('PATCH', `/espera/${id}`, p); else await api('POST', '/espera', p);
      closeModal(); toast(id ? 'Espera salva' : `${p.cliente_nome} entrou na lista de espera`); refreshBadge(true);
      if (state.route === 'espera') route(); else if (!id) toast(`${p.cliente_nome} entrou na lista de espera`, 'ok', { acao: { rotulo: 'Ver lista', fn: () => route('espera') } });
    } catch (err) { toast(err.message, 'err'); btn.disabled = false; }
  });
};

// ============================================================================
// ROTEAMENTO
// ============================================================================
/* Rodada 11: só as telas da Agenda. WhatsApp mora no Atendimento, retornos no Comunicar, CRM e relatórios
   no CRM e na Central; Ajuda, tour, Histórico, Serviços e Conectores saíram. */
const ROUTES = { inicio:renderInicio, agenda:renderAgenda, clientes:renderClientes, equipe:renderEquipe,
  configuracoes:renderConfiguracoes, dia:renderDia, semana:(o) => renderSemana(o), pendencias:renderPendencias, espera:renderEspera };
/* Título da aba do navegador (e o que o leitor de tela anuncia ao trocar de tela). */
const TITULOS = { inicio:'Hoje', agenda:'Agenda', clientes:'Clientes', equipe:'Consultores', configuracoes:'Configurações',
  dia:'Recepção', semana:'Semana', pendencias:'Pendências', espera:'Lista de espera', quadro:'Quadro' };

/* Enquanto os dados não chegam, a tela mostra o próprio FORMATO (esqueleto) em
   vez de um "Carregando…" solto: nada pula de lugar quando o conteúdo entra.
   Fica dentro de .esqueleto para NÃO herdar a animação de entrada — senão a
   tela faria dois fades seguidos (o do esqueleto e o do conteúdo). */
function esqueleto(rota) {
  const cartao = `<div class="skel-cartao"><div class="skel" style="width:66px;height:44px"></div>
    <div class="skel-linhas"><div class="skel" style="height:15px;width:52%"></div>
    <div class="skel" style="height:11px;width:78%"></div><div class="skel" style="height:32px"></div></div></div>`;
  const painel = (n) => `<div class="panel"><div class="panel-head"><div class="skel" style="height:18px;width:180px"></div></div>
    <div class="panel-body lista">${cartao.repeat(n)}</div></div>`;
  const miolo = rota === 'inicio' ? `
    <div class="hero-dia"><div><div class="skel" style="height:12px;width:210px"></div>
      <div class="skel" style="height:32px;width:min(460px,80vw);margin-top:10px"></div></div></div>
    <div class="stat-grid row2">${'<div class="skel skel-stat"></div>'.repeat(4)}</div>
    <div class="cols">${painel(2)}${painel(3)}</div>`
    : (rota === 'agenda' || rota === 'dia' || rota === 'semana') ? painel(4)
    : `<div class="panel"><div class="panel-body">
    <div class="skel" style="height:16px;width:38%"></div><div class="skel" style="height:12px;width:72%"></div>
    <div class="skel" style="height:12px;width:64%"></div><div class="skel" style="height:12px;width:48%"></div></div></div>`;
  return `<div class="esqueleto" aria-busy="true" aria-label="Carregando">${miolo}</div>`;
}
/* Esqueleto de formulário em duas colunas — para as telas que pintam em etapas
   (Configurações, WhatsApp) e antes mostravam um "Carregando…" solto. */
function esqueletoFormulario() {
  const campo = '<div class="skel" style="height:11px;width:30%"></div><div class="skel" style="height:40px"></div>';
  const painel = `<div class="panel"><div class="panel-head"><div class="skel" style="height:18px;width:160px"></div></div>
    <div class="panel-body">${campo}${campo}${campo}<div class="skel" style="height:38px;width:140px"></div></div></div>`;
  return `<div class="esqueleto" aria-busy="true" aria-label="Carregando"><div class="cols">${painel}${painel}</div></div>`;
}

/* R16: toda tela tem UM título de página (h1). Onde o título visível já é um h1 não faz nada; nas demais entra um h1 só
   para leitor de tela (a aparência não muda) e os títulos dos cartões deixam de pular nível. */
function garantirTitulo() {
  if (!view || view.querySelector('h1')) return;
  const h = document.createElement('h1');
  h.className = 'so-leitor';
  h.textContent = TITULOS[state.route] || 'Hoje';
  view.prepend(h);
}
/* route('tela')  → troca de tela: esqueleto + entrada animada.
   route()        → ATUALIZA a tela atual em silêncio (depois de salvar, marcar,
                    excluir…): sem esqueleto e sem reanimar — nada pisca.
   `vez` protege contra resposta atrasada: se o usuário já foi para outra tela,
   a resposta velha não pinta por cima da nova.
   A classe 'entrando' entra ANTES de a tela pintar: várias telas (Configurações,
   WhatsApp) pintam em mais de uma etapa, e pôr a classe só no fim fazia o que já
   estava visível sumir e reaparecer. */
async function route(r, opts = {}){
  if (state._cxTimer) { clearInterval(state._cxTimer); state._cxTimer = null; }
  const quieto = !r && opts.quieto !== false && state._pintou === true;
  if (r) state.route = r;
  if (emPresenca()) state.route = 'dia';     // papel 'agenda': só a recepção
  const vez = state._vez = (state._vez || 0) + 1;
  $$('.nav-item').forEach(n => {
    const ativa = n.dataset.route === state.route;
    n.classList.toggle('active', ativa);
    if (ativa) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current');
  });
  document.title = `${TITULOS[state.route] || 'Hoje'} · IndyCar Agenda`;
  // troca de tela anunciada para quem usa leitor de tela (a região é invisível)
  if (!quieto) { const av = $('#anuncioTela'); if (av) av.textContent = `Tela ${TITULOS[state.route] || 'Hoje'}`; }
  if (!quieto) {
    state._repintar = null;                  // o relógio da tela não repinta uma tela que está saindo
    view.classList.add('entrando');
    view.innerHTML = esqueleto(state.route);
  }
  try {
    await (ROUTES[state.route] || renderInicio)({ quieto, vez });
    if (vez === state._vez) {
      garantirTitulo();
      state._pintou = true;
      if (state._apagando.size) esconderApagando(view);   // rodada 13B: o que está para apagar não volta numa repintura
      if (!quieto) {
        clearTimeout(state._entraTimer);
        state._entraTimer = setTimeout(() => view.classList.remove('entrando'), 1200);
      }
    }
  } catch(e){
    if (vez === state._vez) {
      state._pintou = false; state._repintar = null;
      if (e?.parar) return;                  // login/acesso: a própria api() já mostrou a tela certa
      /* R15: uma atualização SILENCIOSA que falha (a rede piscou depois de marcar Chegou) não apaga a lista que a
         pessoa está usando: a tela fica como estava e o aviso com "Atualizar" diz o que fazer. */
      if (quieto && view.querySelector('.appt, .rec-cartao, .r13-heroi, .espera-item, .qd-grade') && !view.querySelector('.erro-tela')) {
        state._pintou = true;
        toast('Não consegui atualizar agora. O que está na tela pode estar desatualizado.', 'err', { acao: { rotulo: 'Atualizar', fn: () => route(state.route) } });
        refreshBadge(quieto);
        return;
      }
      // erro claro e um botão para tentar de novo (antes: "Erro ao carregar: Failed to fetch")
      view.innerHTML = `<div class="erro-tela" role="alert">${svg(I.alerta)}
        <b>Não consegui carregar esta tela.</b><p>${esc(e.message)}</p>
        <button type="button" class="btn primary" id="btnTentarDeNovo">Tentar de novo</button></div>`;
      $('#btnTentarDeNovo')?.addEventListener('click', () => route(state.route));
    }
  }
  refreshBadge(quieto);
}

/* Selo da aba Espera e os chips do Hoje (pendências do gestor, sem confirmação).
   UMA chamada barata (/api/contagens = só COUNT no banco), no máximo a cada 30 s,
   a não ser que alguém tenha acabado de gravar algo (forcar). */
let _contagensEm = 0, _contagensVez = null;
async function refreshBadge(forcar = false){
  if (emPresenca()) return;                  // a recepção não tem abas nem chips
  if (!forcar && state.contagens && Date.now() - _contagensEm < 30_000) return pintarContagens(state.contagens);
  if (_contagensVez) return _contagensVez;
  _contagensVez = api('GET', '/contagens', null, { repetir: false }).then((c) => {
    state.contagens = c; _contagensEm = Date.now(); pintarContagens(c);
  }).catch(() => { /* sem número: o selo fica como estava */ }).finally(() => { _contagensVez = null; });
  return _contagensVez;
}
function pintarContagens(c) {
  const selo = (el, n) => { if (!el) return; el.textContent = n > 99 ? '99+' : String(n || 0); el.style.display = n ? 'flex' : 'none'; };
  selo($('#badgeEspera'), c?.espera);
  // chips do Início (só o gestor recebe esses números do servidor)
  const box = $('#chipsGestor'); if (!box) return;
  const chips = [];
  if (c?.semValor) chips.push(`<button type="button" class="chip-aviso chip-valor" data-ir="pendencias" title="Serviços concluídos sem o valor: o faturamento do funil fica zerado. Toque para preencher.">
    ${svg(I.money)} ${c.semValor} ${c.semValor === 1 ? 'concluído sem valor' : 'concluídos sem valor'}</button>`);
  if (c?.antigas) chips.push(`<button type="button" class="chip-aviso" data-ir="pendencias" title="Veja os horários dos dias anteriores que ficaram sem desfecho.">
    ${svg(I.relogio)} ${c.antigas} ${c.antigas === 1 ? 'horário para fechar' : 'horários para fechar'}</button>`);
  if (c?.entregues) chips.push(`<button type="button" class="chip-aviso" data-ir="pendencias" title="O Pátio entregou o carro, mas a Agenda ainda não tem o desfecho com o valor.">
    ${svg(ICO_PATIO)} ${c.entregues} ${c.entregues === 1 ? 'entregue no Pátio sem desfecho' : 'entregues no Pátio sem desfecho'}</button>`);
  // rodada 5 (equipe toda): amanhã sem confirmação → Agenda filtrada em "sem confirmação" para pedir pelo link
  if (c?.semConfirmacao) chips.push(`<button type="button" class="chip-aviso" data-ir="agenda-semconf" title="Horários de ${esc(rotuloDia(c.proximoDia, agoraSP().data))} ainda sem confirmação, peça pelo link (✓ no cartão).">
    ${svg(I.check)} ${c.semConfirmacao} ${c.semConfirmacao === 1 ? 'horário' : 'horários'} de ${esc(rotuloDia(c.proximoDia, agoraSP().data).toLowerCase())} sem confirmação</button>`);
  box.innerHTML = chips.join('');
  $$('[data-ir]', box).forEach(b => b.addEventListener('click', () => {
    if (b.dataset.ir === 'agenda-semconf') { state.agendaQ = ''; state.agendaSemTel = false; state.agendaSemConf = true; return route('agenda'); }
    route(b.dataset.ir);
  }));
}

function debounce(fn,ms){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms);};}

async function loadConsultores(){ state.consultores = await api('GET','/consultores'); }
async function loadEmpresa(){
  state.empresa = await api('GET','/empresa');   // o nome vai na folha impressa; o topo é o padrão IndyCar
}
/* Perfil de quem entrou — só para as iniciais do rodapé e a aba Configurações.
   Falhar aqui não pode impedir o app de abrir: por isso o catch silencioso. */
async function loadPerfil(){
  try { state.perfil = await api('GET','/perfil'); aplicarPerfilNaTela(); }
  catch (e) { if (e.parar) throw e; /* segue com as iniciais padrão */ }
}
function aplicarPerfilNaTela(){
  const el = $('#avatarPerfil'), p = state.perfil;
  if (!el || !p) return;
  el.textContent = iniciais(p.nome) || 'IC';               // textContent: sem HTML
  el.setAttribute('aria-label', `${el.textContent}, sua conta. Abrir o menu`);   // o nome falado contém o que se vê
  if (/^#[0-9a-fA-F]{6}$/.test(p.avatar_cor || '')) { el.style.background = p.avatar_cor; el.style.borderColor = 'transparent'; }
  // o que só gestor/admin pode fazer some da tela de quem não é (o servidor recusa de qualquer jeito)
  document.body.classList.toggle('gestor', p.papel === 'admin' || p.papel === 'gestor');
  /* rodada 21: a recepção (papel "agenda") e o mecânico não entram no app "CRM e Atendimento": para eles o Orçador abre sozinho */
  if (window.IndyCarApps && IndyCarApps.quemEntraNoApp) IndyCarApps.quemEntraNoApp(() => ['admin', 'gestor', 'atendente'].includes(state.perfil?.papel));
  document.body.classList.toggle('admin', p.papel === 'admin');
  el.title = p.nome ? `${p.nome} · ${PAPEL_LABEL[p.papel] || p.papel || ''}`.replace(/ · $/, '')
                    : 'Sua conta';
}

// ---- init -------------------------------------------------------------------
$('#nav').addEventListener('click', e => {
  const item = e.target.closest('.nav-item'); if (!item) return;
  route(item.dataset.route);
});
// Os itens do menu são <a> sem href: pelo teclado, Enter e espaço fazem o papel do clique.
$('#nav').addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const item = e.target.closest('.nav-item'); if (!item) return;
  e.preventDefault();
  route(item.dataset.route);
});
$('#btnNovo').addEventListener('click', () => openAgendamentoModal());
$('#btnBusca')?.addEventListener('click', () => abrirBuscaGlobal());

/* Teclado: Esc fecha a janela; Ctrl+K busca; N abre um horário novo; / vai para a busca da tela. */
const digitando = (el) => el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    return closeModal();
  }
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K') && !emPresenca()
      && !document.body.classList.contains('deslogado')) { e.preventDefault(); return abrirBuscaGlobal(); }
  if (e.ctrlKey || e.metaKey || e.altKey || modalAberto() || document.body.classList.contains('deslogado')) return;
  if (digitando(e.target)) return;
  const k = e.key.toLowerCase();
  if (k === 'n' && !emPresenca()) { e.preventDefault(); openAgendamentoModal(); }
  else if (e.key === '/') {
    const busca = $('.view .search input');
    if (busca) { e.preventDefault(); busca.focus(); busca.select(); }
  }
});

// PWA: service worker + prompt de instalação
if ('serviceWorker' in navigator) navigator.serviceWorker.register(RAIZ + 'sw.js').catch(()=>{});
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); state.installPrompt = e; });

function dataCurtaBR(ts) {
  const d = new Date(ts); if (isNaN(d)) return '';
  return d.toLocaleDateString('pt-BR', { timeZone:'America/Sao_Paulo', day:'2-digit', month:'2-digit' });
}

/* ============================================================
   SEM INTERNET — faixa enquanto estiver offline; recado quando voltar.
   ============================================================ */
function marcarRede() {
  const f = $('#faixaOffline'); if (!f) return;
  f.hidden = navigator.onLine !== false;
}
window.addEventListener('offline', marcarRede);
window.addEventListener('online', () => {
  marcarRede();
  if (lerFila().length && !document.body.classList.contains('deslogado')) enviarFila();
  else toast('Conexão de volta, tudo normal de novo');
});
marcarRede();

/* ============================================================
   LOGIN — nada da Agenda aparece antes de entrar
   ============================================================ */
function mostrarLogin(mensagem){
  document.body.classList.add('deslogado');
  if (mensagem) esquecerCacheInicio();   // sessão caiu/desativado: dado de cliente não fica na aba
  $('#telaLogin').hidden = false;
  // esconde as outras telas da capa (esqueci, nova senha, código, sem acesso)
  if (typeof contaMostrarForm === 'function') contaMostrarForm('formLogin');
  // Um recado (sessão expirada, servidor fora do ar) é sobre o LOGIN. Se a tela
  // de primeiro acesso estivesse aberta, o aviso ficaria escondido atrás dela.
  if (mensagem) mostrarFormPrimeiro(false);
  const erro = $('#erroLogin');
  if (mensagem) { erro.textContent = mensagem; erro.hidden = false; } else { erro.hidden = true; }
}
function esconderLogin(){
  document.body.classList.remove('deslogado');
  $('#telaLogin').hidden = true;
  $('#erroLogin').hidden = true;
}

/* ---------------------------------------------------------------------------
   PRIMEIRO ACESSO
   Enquanto o sistema não tiver NINGUÉM, a capa de login vira "Vamos começar!" e
   deixa criar a conta do dono, que nasce administrador. Depois disso a rota se
   fecha sozinha e quem cadastra os outros é ele, em Configurações › Equipe.

   Quem cria a conta é o servidor, não o navegador: o cadastro público do
   Supabase exige confirmação por e-mail e recusa domínio que não seja de e-mail
   de verdade — o @indycartaubate.com voltava como "Email address is invalid".
   --------------------------------------------------------------------------- */
let primeiroAberto = false;      // o sistema ainda não tem NINGUÉM cadastrado

function mostrarFormPrimeiro(mostrar){
  $('#formLogin').hidden    = mostrar;
  $('#formPrimeiro').hidden = !mostrar;
  // o convite para criar conta some assim que existir alguém — não é um
  // cadastro aberto, é só o arranque do sistema
  $('#btnCriarConta').hidden = mostrar || !primeiroAberto;
  $('#erroLogin').hidden    = true;
  $('#erroPrimeiro').hidden = true;
}

async function verPrimeiroAcesso(){
  try {
    const r = await fetch(RAIZ + 'api/primeiro-acesso');
    const j = await r.json();
    primeiroAberto = j.aberto === true;
    if (primeiroAberto) mostrarFormPrimeiro(true);
  } catch { /* servidor fora do ar: a tela de login normal já avisa */ }
}

$('#btnCriarConta').addEventListener('click', () => mostrarFormPrimeiro(true));
$('#btnVoltarLogin').addEventListener('click', () => mostrarFormPrimeiro(false));

$('#formPrimeiro').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = $('#btnPrimeiro'), erro = $('#erroPrimeiro');
  const falha = (m) => { erro.textContent = m; erro.hidden = false; };
  erro.hidden = true;

  const nome  = $('#pa_nome').value.trim();
  const email = $('#pa_email').value.trim().toLowerCase();
  const senha = $('#pa_s1').value;
  if (!nome)  return falha('Escreva o seu nome.');
  if (!email) return falha('Escreva o e-mail que você vai usar para entrar.');
  if (senha.length < 8) return falha('A senha precisa ter pelo menos 8 caracteres.');
  if (senha !== $('#pa_s2').value) return falha('As duas senhas não são iguais. Confira e tente de novo.');

  btn.disabled = true; btn.textContent = 'CRIANDO…';
  try {
    const r = await fetch(RAIZ + 'api/primeiro-acesso', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, email, senha }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.erro || 'Não consegui criar a conta. Tente de novo.');
    primeiroAberto = false;          // agora existe gente: a porta se fecha

    // Já entra, sem obrigar a pessoa a digitar tudo outra vez.
    const { error } = sb ? await sb.auth.signInWithPassword({ email, password: senha })
                         : { error: new Error('sem conexão com o Supabase') };
    if (error) return mostrarLogin('Conta criada! Agora entre com o seu e-mail e a senha que você escolheu.');

    $('#pa_s1').value = ''; $('#pa_s2').value = '';
    mostrarFormPrimeiro(false);
    esconderLogin();
    await abrirApp();
    if (j.aviso) toast(j.aviso, 'err');
  } catch (err) { falha(err.message); }
  finally { btn.disabled = false; btn.textContent = 'CRIAR MINHA CONTA'; }
});

async function abrirApp(){
  // sessão antiga de quem tem duas etapas: o código vem antes de qualquer dado
  if (typeof contaExigirMfa === 'function' && !(await contaExigirMfa())) return;
  // o perfil vem PRIMEIRO: é ele que diz o que esta pessoa pode ver
  // (desativado / sem acesso / falta o código: a própria api() já mostrou a tela certa)
  try { await loadPerfil(); } catch (e) { if (e.parar) return; throw e; }
  // sem a Agenda nos apps → "você não tem acesso"; senha provisória → troca antes de entrar
  if (typeof contaPortaoDoPerfil === 'function' && !(await contaPortaoDoPerfil(state.perfil))) return;
  esconderLogin();
  if (typeof contaIniciarTopo === 'function') contaIniciarTopo();   // menu da pessoa (o sino e as tarefas moram na Central)
  if (emPresenca()) {
    // papel 'agenda' (só presença): menu e botão de novo agendamento somem;
    // o servidor recusaria tudo isso de qualquer jeito.
    document.body.classList.add('portaria', 'recepcao');
    aplicarLetraRecepcao();
    state.entrada = null;                    // link de cliente não vale para quem só marca presença
    // RODADA 4: o nome da oficina vem junto com a tela, não antes dela
    const pEmpresa = loadEmpresa().catch(() => { /* segue com o nome padrão */ });
    await route('dia');
    await pEmpresa;
    desenharFila(); enviarFila();
    return;
  }
  /* RODADA 4 (velocidade): o Início é pedido JUNTO com a oficina e os
     consultores — antes ele esperava os dois terminarem para começar. */
  const pBase = Promise.all([ loadEmpresa(), loadConsultores() ]).catch((e) => { if (e?.parar) throw e; });
  const qs = new URLSearchParams(location.search);
  const r0 = qs.get('r');
  /* R17: link de cliente (?tel= / ?novo=1 vindo do Atendimento ou do CRM): a ficha e o cadastro de serviços são
     pedidos JUNTO com a tela, e o formulário abre sem esperar o Início terminar de pintar (antes: 3 voltas em fila). */
  const entrada = state.entrada; state.entrada = null;
  const pAbrir = entrada && !entrada.agendamento ? pedirAbrir(entrada) : null;
  pAbrir?.catch(() => { /* quem trata é o abrirEntrada */ });
  if (entrada || qs.get('novo') === '1') servicosDoCadastro();
  const pRota = route(r0 && ROUTES[r0] ? r0 : 'inicio');
  if (!entrada && qs.get('novo') !== '1') await pRota;
  await pBase;
  if (entrada) await abrirEntrada(entrada, pAbrir);
  else if (qs.get('novo') === '1') await openAgendamentoModal();
  await pRota;
  desenharFila(); enviarFila();               // marcações feitas sem internet numa visita anterior
}

$('#formLogin').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, btn = $('#btnEntrar');
  /* Espera progressiva NESTE aparelho: 5 erros seguidos → 15 s, depois dobra
     (até 5 min). O Supabase também limita do lado dele. */
  const espera = typeof contaEsperaAgora === 'function' ? contaEsperaAgora() : 0;
  if (espera > 0) return mostrarLogin(`Muitas tentativas erradas. Espere ${Math.ceil(espera / 1000)} s e tente de novo, ou use "Esqueci a senha".`);
  if (!navigator.onLine) return mostrarLogin('Sem internet. Confira a conexão e tente de novo.');
  btn.disabled = true; btn.textContent = 'ENTRANDO…';
  try {
    if (!sb) throw new Error('Conexão com o Supabase não configurada.');
    const email = f.loginEmail.value.trim().toLowerCase();
    const { error } = await sb.auth.signInWithPassword({ email, password: f.loginSenha.value });
    if (error) {
      if (/invalid login|invalid credentials/i.test(error.message)) contaRegistrarErroLogin?.();
      throw new Error(typeof contaMensagemLogin === 'function' ? contaMensagemLogin(error, navigator.onLine)
        : (/invalid login/i.test(error.message) ? 'E-mail ou senha incorretos.' : error.message));
    }
    contaZerarErrosLogin?.();
    contaLembrarEmail?.(email);
    f.loginSenha.value = '';
    // duas etapas: quem ligou o código no celular digita antes de entrar
    if (typeof contaExigirMfa === 'function' && !(await contaExigirMfa())) return;
    esconderLogin();
    await abrirApp();
  } catch (err) { mostrarLogin(err.message); }
  finally { btn.disabled = false; btn.textContent = 'ENTRAR'; }
});

/* ============================================================
   TEMA CLARO / ESCURO
   O <html data-tema> já foi definido pelo script inline do <head>
   (para não piscar na abertura). Aqui só mantemos o botão, a cor da
   barra do navegador e o localStorage em dia.
   Atenção: o fundo do body NÃO tem transição — ver o comentário em
   styles.css. Com transição, o Chrome congela a cor antiga quando quem
   muda é uma variável CSS, e a página fica escura com a lateral clara.
   ============================================================ */
const TEMA_KEY = 'indycar_tema';
const temaAtual = () =>
  document.documentElement.getAttribute('data-tema') === 'claro' ? 'claro' : 'escuro';

function aplicarTema(tema){
  const claro = tema === 'claro';
  const raiz = document.documentElement;

  /* Desliga TODA transição enquanto as variáveis mudam. Sem isto, o Chrome
     congela a cor antiga em quem tem transição na propriedade afetada — foi
     medido: a barra lateral continuava com o cinza do tema escuro 2s depois
     de trocar para o claro. Ver o comentário em styles.css. */
  raiz.setAttribute('data-trocando-tema', '');
  raiz.setAttribute('data-tema', claro ? 'claro' : 'escuro');
  void (document.body || raiz).offsetHeight;       // força o recálculo agora
  // setTimeout, não requestAnimationFrame: em aba oculta o rAF não roda e a
  // marca ficaria grudada, deixando o app inteiro sem transição nenhuma.
  clearTimeout(state._temaTimer);
  state._temaTimer = setTimeout(() => raiz.removeAttribute('data-trocando-tema'), 60);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', claro ? '#eef0f4' : '#070a14');

  const ico = $('#temaIco'), txt = $('#temaTxt'), btn = $('#btnTema');
  if (ico) ico.textContent = claro ? '☀️' : '🌙';
  if (txt) txt.textContent = claro ? 'Claro' : 'Escuro';
  if (btn) btn.title = claro ? 'Mudar para o tema escuro' : 'Mudar para o tema claro';

  try { localStorage.setItem(TEMA_KEY, claro ? 'claro' : 'escuro'); } catch { /* ignora */ }
}

$('#btnTema')?.addEventListener('click', () =>
  aplicarTema(temaAtual() === 'claro' ? 'escuro' : 'claro'));

// Deixa o botão e o meta coerentes com o que o script do <head> já aplicou.
aplicarTema(temaAtual());

(async function init(){
  mostrarLogin();                        // capa primeiro: nada vaza antes da senha
  try { CONFIG = await (await fetch(RAIZ + 'api/config')).json(); }
  catch { return mostrarLogin('Não consegui falar com o servidor. Ele está rodando?'); }

  if (!CONFIG.configurado) {
    return mostrarLogin('Falta configurar o Supabase no servidor (SUPABASE_URL, '
      + 'SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY).');
  }
  if (!window.supabase?.createClient) {
    return mostrarLogin('A biblioteca do Supabase não carregou. Verifique sua conexão.');
  }
  sb = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey);
  /* Voltou do e-mail de "esqueci a senha": o Supabase avisa com PASSWORD_RECOVERY
     e a tela de senha nova abre antes de qualquer outra coisa. */
  const voltaDeRecuperacao = /type=recovery/.test(location.hash);
  sb.auth.onAuthStateChange((evento) => {
    if (evento === 'PASSWORD_RECOVERY' && typeof contaRecuperacao === 'function') contaRecuperacao();
    /* Saiu em OUTRO app da Central (mesma sessão do navegador): esta aba não pode continuar
       mostrando dado de cliente nem tentando a API com token morto. Volta ao login, para os
       relógios da tela e fecha o que estiver aberto. (Sair aqui mesmo já fazia isso; repetir é inofensivo.) */
    if (evento === 'SIGNED_OUT' && !document.body.classList.contains('deslogado')) {
      if (state._cxTimer) { clearInterval(state._cxTimer); state._cxTimer = null; }
      state._repintar = null; state._pintou = false;
      try { if (typeof closeModal === 'function') closeModal(); } catch { /* sem modal */ }
      mostrarLogin('Você saiu em outro app. Entre de novo para continuar.');
    }
  });
  if (voltaDeRecuperacao) return;

  const { data } = await sb.auth.getSession();
  if (data?.session) {
    try { await abrirApp(); } catch (err) { mostrarLogin(err.message); }
  } else {
    // Sem sessão: pode ser que ninguém tenha sido cadastrado ainda neste sistema.
    await verPrimeiroAcesso();
  }
})();
