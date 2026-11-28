/* ===================== Ecossistema IndyCar — endereços dos apps =====================
   UM lugar só para os links entre os apps (rodada 5, preparo para a IndyCar Central).
   Vale para a TELA (window.IndyApps) e para o SERVIDOR (import './public/apps.js' →
   globalThis.IndyApps). Quando a Central nascer, basta trocar as URLs aqui: os
   endereços antigos continuam respondendo com redirecionamento (308).

   Como abrir um registro em cada app (contratos da rodada 5):
     Atendimento  /?conversa=<uuid>  /?tel=<DDDNÚMERO>   (Integrações: /?aba=integracoes)
     CRM          /?lead=<uuid>      /?cliente=<uuid>&tel=
     Agenda       /?agendamento=<uuid>  /?cliente=<uuid>&tel=
     Comunicar    /?cliente=<uuid>   /?tel=  /?tela=mensagens&status=&tipo=
     Pátio        /?os=<uuid>  (cliente: /acompanhar/?t=<token>  Área: /minha/?c=<token>)
     Orçador      /#/orcamento/<uuid>  /#/o/<token> (cliente)  /?cliente=&tel=&nome=&carro=&placa=&servico= (cotação nova)
   ======================================================================================= */
(function (raiz) {
  'use strict';
  /* >>> passagens (rodada 21, 28/11/2026): bloco IGUAL em casa/logica.js, public/apps.js (Agenda) e apps/comunicar/public/apps.js.
     Conferido por tests/r21-passagens.test.mjs: mudou num, copie para os outros dois.
     CRM, Atendimento e Orçador são UM app, em /crm/ ("CRM e Atendimento"), e ele mora numa aba só do navegador
     ("indycar-crm"). Todo link de conversa, cliente ou orçamento que sai de outro app passa por aqui:
       /atendimento/?tel=…  ou ?conversa=<id>   -> /crm/?aba=conversas&painel=1&atd=tel%3D…   (painel da conversa do cliente)
       /atendimento/  (ou ?tarefas, ?aba=integracoes)  -> /crm/?aba=conversas[&atd=…]         (a mesma regra do servidor)
       /orcador/?tel=…#/historico/<id>           -> /crm/?aba=orcador&tel=…#/historico/<id>   (aba Orçador)
       /crm/?lead=…  /crm/?cliente=…&tel=…       -> como está
     Com o app JÁ aberto em outra aba (ele avisa pelo canal "indycar-crm"), o pedido vai no "#" (/crm/#ir=…): a página
     não recarrega e a ficha pela metade continua lá. Sem o aviso, vale o endereço inteiro (abre ou recarrega a aba). */
  const IndyCarPassagens = (function (raiz) {
    const ABA = 'indycar-crm', NOME = 'CRM e Atendimento', CANAL = 'indycar-crm';
    const PAGINA = (app) => new RegExp('^/' + app + '(/(index\\.html)?)?$');
    const NO_CRM = PAGINA('crm'), NO_ATD = PAGINA('atendimento'), NO_ORC = PAGINA('orcador');
    const ler = (href, base) => {
      try { const u = new URL(String(href), base || 'http://central.local/'); return /^https?:$/.test(u.protocol) ? u : null; } catch { return null; }
    };
    /**
     * Para onde vai um endereço do app unificado: { url, tipo } ('crm' | 'conversa' | 'conversas' | 'orcador').
     * null = não é do app (segue como sempre). `orcadorNoApp: false` deixa o Orçador abrir sozinho (quem não entra no app).
     */
    function destino(href, { base, orcadorNoApp = true } = {}) {
      const u = ler(href, base);
      if (!u) return null;
      if (NO_CRM.test(u.pathname)) return { url: u.origin + '/crm/' + u.search + u.hash, tipo: 'crm' };
      if (NO_ATD.test(u.pathname)) {
        const q = new URLSearchParams(u.search);
        if (q.get('embutido') === '1') return null;   // a moldura que o próprio app monta
        q.delete('embutido'); q.delete('painel');
        const resto = q.toString();
        const conversa = !!(q.get('tel') || q.get('conversa')) && !q.get('aba');
        return { url: u.origin + '/crm/?aba=conversas' + (conversa ? '&painel=1' : '') + (resto ? '&atd=' + encodeURIComponent(resto) : '') + u.hash, tipo: conversa ? 'conversa' : 'conversas' };
      }
      /* "#/o/<código>" é a página que o CLIENTE vê (sem login): não é tela do app */
      if (NO_ORC.test(u.pathname) && orcadorNoApp && !/^#\/o\//.test(u.hash)) {
        return { url: u.origin + '/crm/?aba=orcador' + (u.search.length > 1 ? '&' + u.search.slice(1) : '') + u.hash, tipo: 'orcador' };
      }
      return null;
    }
    /** O mesmo pedido para uma aba do app que já está aberta: só o "#" muda (não recarrega). null = não é endereço do app. */
    function noLugar(url, base) {
      const u = ler(url, base);
      if (!u || !NO_CRM.test(u.pathname)) return null;
      return u.origin + '/crm/#ir=' + encodeURIComponent(u.search.slice(1) + u.hash);
    }
    /** Lado de quem recebe: "#ir=…" -> { busca: '?aba=…' | '', fragmento: '#/…' | '' }; outro "#" -> null. */
    function lerNoLugar(hash) {
      const m = /^#ir=(.*)$/.exec(String(hash || ''));
      if (!m) return null;
      let s;
      try { s = decodeURIComponent(m[1]); } catch { return null; }
      if (s.length > 900) return null;
      const i = s.indexOf('#');
      const busca = i < 0 ? s : s.slice(0, i);
      return { busca: busca ? '?' + busca : '', fragmento: i < 0 ? '' : s.slice(i) };
    }

    /* ---- o app está aberto em outra aba? Ele responde "indycar:crm-aqui" ao nascer e a cada "indycar:crm-ping" ---- */
    let aqui = false, canal = null;
    const perguntar = () => { try { if (canal) canal.postMessage({ tipo: 'indycar:crm-ping' }); } catch { /* canal fechado */ } };
    function ouvir(dado) {
      const t = dado && dado.tipo;
      if (t === 'indycar:crm-aqui') aqui = true;
      else if (t === 'indycar:crm-saiu') { aqui = false; perguntar(); }   // outra aba do app pode continuar aberta: ela responde
    }
    if (raiz.document && raiz.location && typeof raiz.BroadcastChannel === 'function' && !NO_CRM.test(raiz.location.pathname)) {
      try {
        canal = new raiz.BroadcastChannel(CANAL);
        canal.onmessage = (e) => ouvir(e && e.data);
        perguntar();
        raiz.document.addEventListener('visibilitychange', () => { if (raiz.document.visibilityState === 'visible') { aqui = false; perguntar(); } });   // voltou para esta aba: o app pode ter fechado sem avisar
      } catch { canal = null; }
    }

    /**
     * Abre um endereço do app unificado na aba única. Devolve a janela; null = o navegador bloqueou a aba;
     * undefined = o endereço não é do app (quem chamou segue com a regra dele).
     */
    function abrir(href, opcoes = {}) {
      const janela = opcoes.janela || raiz;
      const aquiHref = janela.location && janela.location.href;
      const d = destino(href, { base: opcoes.base || aquiHref, orcadorNoApp: opcoes.orcadorNoApp });
      if (!d) return undefined;
      let url = d.url;
      if (aqui && janela.location && url.startsWith(janela.location.origin + '/')) url = noLugar(url) || url;
      const w = janela.open(url, ABA);
      try { if (w) w.focus(); } catch { /* outra origem */ }
      return w || null;
    }
    return Object.freeze({ ABA, NOME, CANAL, destino, noLugar, lerNoLugar, abrir, ouvir, crmAberto: () => aqui });
  })(typeof globalThis !== 'undefined' ? globalThis : window);
  /* <<< passagens */
  const APPS = {
    agenda:      { nome: 'Agenda',      desc: 'horários e presença',    url: 'https://indycar-agendamentos.onrender.com' },
    crm:         { nome: 'CRM e Atendimento', desc: 'conversas, funil e clientes', url: 'https://indycar-agendamentos.onrender.com/crm' },
    atendimento: { nome: 'CRM e Atendimento', desc: 'conversas do WhatsApp',  url: 'https://indycar-agendamentos.onrender.com/atendimento' },
    comunicar:   { nome: 'Comunicar',   desc: 'lembretes e réguas',     url: 'https://indycar-agendamentos.onrender.com/comunicar' },
    orcador:     { nome: 'Orçador',     desc: 'orçamentos com IA',      url: 'https://indycar-agendamentos.onrender.com/orcador' },   // rodada 13C: mora na Central (o Netlify só redireciona)
    patio:       { nome: 'Pátio',       desc: 'carro dentro da oficina', url: 'https://indycar-patio.netlify.app' },
    site:        { nome: 'Site',        desc: 'indycar-taubate',        url: 'https://indycar-taubate.netlify.app' },
    ads:         { nome: 'Ads',         desc: 'tráfego pago',           url: null },
  };
  /* IndyCar Central (16/10): a página está sob /comunicar/ — os quatro apps que moram
     juntos usam a origem ATUAL (mesmo domínio = mesmo login). No servidor, nada muda. */
  try {
    if (raiz.location && /^\/(agenda|crm|atendimento|comunicar)(\/|$)/.test(raiz.location.pathname) && /^https?:/.test(raiz.location.origin)) {
      for (const k of ['agenda', 'crm', 'atendimento', 'comunicar']) APPS[k].url = raiz.location.origin + '/' + k;
      /* rodada 13C: o Orçador também mora na Central (/orcador/, mesmo login): nada de passar pelo Netlify antigo */
      APPS.orcador.url = raiz.location.origin + '/orcador';
    }
  } catch { /* fora do navegador */ }
  /* Rodada 13C: link antigo do Orçador (Netlify, vindo do banco) → o mesmo orçamento no endereço atual do Orçador. */
  const ORCADOR_ANTIGO = 'https://indycar-orcador.netlify.app';
  function naCentral(href) {
    try {
      const u = new URL(String(href), raiz.location ? raiz.location.href : undefined);
      if (u.origin === ORCADOR_ANTIGO && APPS.orcador.url && new URL(APPS.orcador.url).origin !== u.origin) return APPS.orcador.url + '/' + u.search + u.hash;
    } catch { /* segue como veio */ }
    return href;
  }
  /** De qual app é este endereço? (o prefixo mais comprido vence: /crm/ antes da raiz da Agenda) ou null. */
  function appDoLink(href) {
    try {
      const u = new URL(String(href), raiz.location ? raiz.location.href : undefined);
      let achado = null, melhor = -1;
      for (const [k, a] of Object.entries(APPS)) {
        if (!a.url) continue;
        const b = new URL(a.url);
        if (b.origin !== u.origin) continue;
        const base = b.pathname.replace(/\/+$/, '');
        if ((base === '' || u.pathname === base || u.pathname.startsWith(base + '/')) && base.length > melhor) { achado = k; melhor = base.length; }
      }
      return achado;
    } catch { return null; }
  }
  /** Rodada 13C (regra única da Central): cada app abre na SUA aba nomeada "indycar-<app>"; clicar de novo volta
   *  para a mesma aba. Os links do próprio Comunicar continuam nesta janela. */
  /* Rodada 21: conversa, contato e orçamento abrem no app "CRM e Atendimento" (/crm/), que mora numa aba só.
     `passar` devolve o endereço de dentro do app; os outros voltam como vieram. */
  function passar(href) {
    if (!href) return href;
    const d = IndyCarPassagens.destino(naCentral(href), { base: raiz.location && raiz.location.href });
    return d ? d.url : href;
  }
  function abrir(href) {
    const alvo = naCentral(href);
    /* rodada 21: a aba única do app; com ele já aberto, o pedido vai sem recarregar a página */
    const noApp = IndyCarPassagens.abrir(alvo, { base: raiz.location && raiz.location.href });
    if (noApp !== undefined) {
      if (!noApp) { try { raiz.location.assign(passar(alvo)); } catch { /* bloqueado */ } }
      return noApp;
    }
    const k = appDoLink(alvo);
    if (!k || k === 'comunicar') return null;
    const w = raiz.open(alvo, 'indycar-' + k);
    if (w) { try { w.focus(); } catch { /* outra origem */ } } else { try { raiz.location.assign(alvo); } catch { /* bloqueado */ } }
    return w;
  }
  if (raiz.document && raiz.document.addEventListener) {
    raiz.document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const a = e.target && e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      const k = appDoLink(naCentral(a.href));
      if (!k || k === 'comunicar') return;
      e.preventDefault();
      abrir(a.href);
    }, true);
  }
  const limpo = (v) => encodeURIComponent(String(v ?? '').trim());
  const semDDI = (tel) => String(tel ?? '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  /** Links prontos para o lugar certo em cada app (todos devolvem null sem o dado). */
  const LINKS = {
    conversa:     (id)  => (id ? `${APPS.atendimento.url}/?conversa=${limpo(id)}` : null),
    conversaTel:  (tel) => (semDDI(tel) ? `${APPS.atendimento.url}/?tel=${limpo(semDDI(tel))}` : null),
    integracoes:  ()    => `${APPS.atendimento.url}/?aba=integracoes`,
    lead:         (id)  => (id ? `${APPS.crm.url}/?lead=${limpo(id)}` : null),
    clienteCrm:   (id, tel) => (id ? `${APPS.crm.url}/?cliente=${limpo(id)}${semDDI(tel) ? `&tel=${limpo(semDDI(tel))}` : ''}` : null),
    agendamento:  (id)  => (id ? `${APPS.agenda.url}/?agendamento=${limpo(id)}` : null),
    clienteAgenda:(id, tel) => (id ? `${APPS.agenda.url}/?cliente=${limpo(id)}${semDDI(tel) ? `&tel=${limpo(semDDI(tel))}` : ''}` : null),
    os:           (id)  => (id ? `${APPS.patio.url}/?os=${limpo(id)}` : null),
    orcamento:    (id)  => (id ? `${APPS.orcador.url}/#/orcamento/${limpo(id)}` : null),   // rota real do Orçador (Histórico, no orçamento)
    /** Página que o CLIENTE vê (sem login): #/o/<token_publico>. */
    orcamentoCliente: (token) => (/^[A-Za-z0-9_-]{12,128}$/.test(String(token || '')) ? `${APPS.orcador.url}/#/o/${token}` : null),
    /** "Criar orçamento": abre a cotação nova já com o cliente e o carro (o Orçador lê estes parâmetros). */
    novoOrcamento: (c = {}) => {
      const p = new URLSearchParams();
      if (c.cliente_id) p.set('cliente', String(c.cliente_id));
      const t = semDDI(c.telefone); if (t) p.set('tel', t);
      for (const k of ['nome', 'carro', 'placa', 'servico']) if (c[k]) p.set(k, String(c[k]).trim().slice(0, 80));
      const q = p.toString();
      return q ? `${APPS.orcador.url}/?${q}` : APPS.orcador.url;
    },
    patioHome:    ()    => APPS.patio.url,
    clienteComunicar: (id) => (id ? `${APPS.comunicar.url}/?cliente=${limpo(id)}` : null),
  };
  raiz.IndyApps = { APPS, LINKS, semDDI, naCentral, appDoLink, abrir, passar, passagens: IndyCarPassagens, atual: 'comunicar' };
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
