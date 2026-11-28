/* ============================================================================
   APPS DO ECOSSISTEMA INDYCAR — UM lugar só com os endereços dos outros apps
   (rodada 5, preparação da IndyCar Central). Carregado ANTES de tudo.

   Quando a Central servir a Agenda sob /agenda/ junto com /crm/, /atendimento/
   e /comunicar/, ela define `window.INDYCAR_APPS` (ex.: { crm: { url: '/crm/' } })
   num <script> antes deste arquivo — e todo link cruzado passa a apontar para o
   caminho novo sem mexer em mais nada. Rodando sozinha, valem os endereços de
   produção abaixo. `IndyCarApps.raiz()` é a raiz DESTE app ("/" ou "/agenda/"),
   para os fetch e os links internos serem relativos.
   ============================================================================ */
(function (root) {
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
  const PADRAO = {
    agenda:      { nome: 'Agenda',       desc: 'horários e presença',      url: 'https://indycar-agendamentos.onrender.com' },
    crm:         { nome: 'CRM e Atendimento', desc: 'conversas, funil e clientes', url: 'https://indycar-crm.onrender.com' },
    atendimento: { nome: 'CRM e Atendimento', desc: 'conversas do WhatsApp',    url: 'https://indycar-atendimento.onrender.com' },
    comunicar:   { nome: 'Comunicar',    desc: 'lembretes e réguas',       url: 'https://indycar-posvenda.onrender.com' },
    orcador:     { nome: 'Orçador',      desc: 'orçamentos com IA',        url: 'https://indycar-orcador.netlify.app' },
    patio:       { nome: 'Pátio',        desc: 'carro dentro da oficina',  url: 'https://indycar-patio.netlify.app' },
    site:        { nome: 'Site',         desc: 'indycar-taubate',          url: 'https://indycar-taubate.netlify.app' },
    ads:         { nome: 'Tráfego pago', desc: 'Meta e Google',            url: null },
  };
  const extra = (root.INDYCAR_APPS && typeof root.INDYCAR_APPS === 'object') ? root.INDYCAR_APPS : {};
  const apps = {};
  for (const k of Object.keys(PADRAO)) apps[k] = Object.assign({}, PADRAO[k], extra[k] || {});
  for (const k of Object.keys(extra)) if (!apps[k]) apps[k] = Object.assign({ nome: k, desc: '' }, extra[k]);
  /* IndyCar Central (16/10): a página está sob /agenda/ (ou outro irmão) — os quatro apps
     que moram juntos usam a origem ATUAL (mesmo domínio = mesmo login), salvo se a
     Central já mandou outro endereço em INDYCAR_APPS. */
  try {
    if (root.location && /^\/(agenda|crm|atendimento|comunicar)(\/|$)/.test(root.location.pathname) && /^https?:/.test(root.location.origin)) {
      for (const k of ['agenda', 'crm', 'atendimento', 'comunicar']) if (!(extra[k] && extra[k].url)) apps[k].url = root.location.origin + '/' + k;
      /* rodada 13B: a Central serve o Orçador em /orcador/ (mesmo domínio = mesmo login, sem passar pelo Netlify antigo) */
      if (!(extra.orcador && extra.orcador.url)) apps.orcador.url = root.location.origin + '/orcador';
    }
  } catch { /* fora do navegador */ }

  /** Raiz deste app na barra de endereço: "/" sozinho, "/agenda/" na Central. Sempre termina com "/". */
  function raiz() {
    try { return new URL('./', root.location.href).pathname; } catch { return '/'; }
  }
  /** Endereço absoluto da raiz deste app (para links que saem daqui: e-mail de senha, link do cliente). */
  function raizAbsoluta() {
    try { return new URL('./', root.location.href).href.replace(/\/+$/, '') + '/'; } catch { return '/'; }
  }
  /**
   * URL de um app com um caminho/consulta opcional: url('crm', '?lead=123').
   * Caminhos relativos ("/crm/") viram absolutos a partir da raiz do site.
   */
  function url(app, caminho) {
    const base = apps[app] && apps[app].url;
    if (!base) return null;
    let b = String(base);
    if (!/^https?:\/\//i.test(b)) { try { b = new URL(b, root.location.origin).href; } catch { /* fica como está */ } }
    b = b.replace(/\/+$/, '');
    const c = String(caminho || '');
    if (!c) return b;
    return b + (c.startsWith('?') || c.startsWith('#') ? '/' + c : (c.startsWith('/') ? '' : '/') + c);
  }
  /** O host (ou prefixo) de um app bate com este link? (para só abrir links do ecossistema). */
  function ehDoEcossistema(href) {
    try {
      const u = new URL(href, root.location.href);
      return Object.keys(apps).some((k) => {
        const b = url(k); if (!b) return false;
        const ub = new URL(b);
        return ub.host === u.host && u.pathname.startsWith(ub.pathname.replace(/\/+$/, ''));
      });
    } catch { return false; }
  }
  /* rodada 13C: link antigo do Orçador (Netlify, gravado no banco) → o mesmo orçamento em /orcador/ da Central. */
  const ORCADOR_ANTIGO = PADRAO.orcador.url;
  function naCentral(href) {
    try {
      const u = new URL(href, root.location.href);
      const b = url('orcador');
      if (u.origin === ORCADOR_ANTIGO && b && new URL(b).origin !== u.origin) return b + '/' + u.search + u.hash;
    } catch { /* segue como veio */ }
    return href;
  }
  /** Qual app é dono deste endereço? ('crm', 'patio', 'orcador'…) ou null. Rodada 6: abre cada app na aba NOMEADA dele. */
  function appDoLink(href) {
    try {
      const u = new URL(naCentral(href), root.location.href);
      let achado = null, melhor = -1;
      for (const k of Object.keys(apps)) {
        const b = url(k); if (!b) continue;
        const ub = new URL(b);
        const base = ub.pathname.replace(/\/+$/, '');
        if (ub.origin !== u.origin) continue;
        if (base === '' || u.pathname === base || u.pathname.startsWith(base + '/')) {
          if (base.length > melhor) { achado = k; melhor = base.length; }   // o prefixo mais específico vence (/crm/ antes de /)
        }
      }
      return achado;
    } catch { return null; }
  }
  /* rodada 21: CRM, Atendimento e Orçador são um app só (/crm/), numa aba só. A recepção (papel "agenda") não entra
     nele: para ela o Orçador continua abrindo sozinho. O app.js avisa quem está logado (quemEntraNoApp). */
  let entraNoApp = () => true;
  function quemEntraNoApp(fn) { if (typeof fn === 'function') entraNoApp = fn; }
  const opcoesDaPassagem = () => ({ base: root.location && root.location.href, orcadorNoApp: !!entraNoApp() });
  /** O endereço como sai daqui: conversa e orçamento vão para dentro de /crm/; qualquer outro volta como veio. */
  function passar(href) {
    if (!href) return href;
    const d = IndyCarPassagens.destino(naCentral(href), opcoesDaPassagem());
    return d ? d.url : href;
  }
  /** Este endereço abre no app "CRM e Atendimento"? */
  const noAppUnificado = (href) => !!(href && IndyCarPassagens.destino(naCentral(href), opcoesDaPassagem()));
  /** window.open(url, 'indycar-<app>'): clicar de novo volta para a aba do app em vez de empilhar abas. */
  function abrir(href) {
    href = naCentral(href);
    /* rodada 21: a aba única do app; com ele já aberto, o pedido vai sem recarregar a página */
    const noApp = IndyCarPassagens.abrir(href, opcoesDaPassagem());
    if (noApp !== undefined) return !!noApp;
    const k = appDoLink(href);
    const w = root.open(href, k ? 'indycar-' + k : '_blank');
    try { w && w.focus(); } catch { /* outra origem */ }
    return !!w;
  }
  root.IndyCarApps = Object.freeze({ apps, url, raiz, raizAbsoluta, ehDoEcossistema, appDoLink, abrir, naCentral, passar, noAppUnificado, quemEntraNoApp, passagens: IndyCarPassagens, aqui: 'agenda' });
})(typeof globalThis !== 'undefined' ? globalThis : window);
