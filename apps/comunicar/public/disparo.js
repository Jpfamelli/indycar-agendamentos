/* ===================== IndyCar Comunicar — Rodada 22 (09/12/2026) · disparo por arquivo =====================
   Campanhas › "Disparo por arquivo": um CSV (ou a lista colada) com nome e número, a mensagem e o disparo.
   1. Lista     o arquivo é lido AQUI, no navegador (disparo-lista.js); o servidor confere quem pediu PARAR
   2. Mensagem  texto com {nome} (primeiro nome) e a prévia com um contato de verdade da lista
   3. Disparar  resumo, tempo pelo ritmo do carteiro, teste no meu celular e a confirmação digitando o número
   O disparo vira uma campanha de sempre: aparece no Histórico, com "Pausar", "Retomar" e "Cancelar o que falta".
   Usa as funções do app.js (api, openModal, toast, esc, svg, I, state, route…). esc() em TODO dado que vira HTML.
   ============================================================================================================ */
(function () {
  'use strict';
  const L = window.DisparoLista;
  const D = {};
  const n0 = (n) => Number(n || 0).toLocaleString('pt-BR');
  const contatosTxt = (n) => `${n0(n)} ${n === 1 ? 'contato' : 'contatos'}`;
  const megas = (b) => (b / 1048576).toLocaleString('pt-BR', { maximumFractionDigits: 1 });

  let abertura = 0;
  D.abrir = function () {
    if (!pode('disparo')) return toast('Só gestor dispara mensagem para uma lista de arquivo.', 'err');
    const vez = ++abertura;
    const c = { passo: 1, arquivo: '', colado: '', texto: '', lido: null, conf: null, carregando: false, erro: '', corpo: window.R4?.lerRascunho('disparo') || '', confirma: '' };
    let consulta = 0;

    openModal(`<div class="modal-head"><h3>${svg(I.upload)} Disparo por arquivo</h3><button type="button" class="modal-close" aria-label="Fechar">×</button></div>
      <div class="passos" aria-label="Passos">
        <span class="passo" data-passo="1"><span class="pn">1</span><span class="pt">Lista</span></span><span class="passo-sep"></span>
        <span class="passo" data-passo="2"><span class="pn">2</span><span class="pt">Mensagem</span></span><span class="passo-sep"></span>
        <span class="passo" data-passo="3"><span class="pn">3</span><span class="pt">Conferir e disparar</span></span>
      </div>
      <div class="modal-body dsp" id="dspBody"></div>
      <div class="modal-foot dsp-pe"><button type="button" class="btn ghost esq" id="dspVoltar">${svg(I.voltar)} Voltar</button>
        <button type="button" class="btn" data-fechar>Cancelar</button><button type="button" class="btn primary" id="dspAvancar"></button></div>`, { larga: true, classe: 'com-passos' });
    const body = $('#dspBody');
    const aberto = () => vez === abertura && body.isConnected && modalAberto();
    const prontos = () => c.conf?.prontos || 0;

    /** A lista lida aqui vai ao servidor, que devolve a conta certa (PARAR, celular de verdade, tempo). Nada é gravado. */
    async function conferir(texto, arquivo) {
      const minha = ++consulta;
      c.lido = null; c.conf = null; c.erro = ''; c.confirma = '';
      c.arquivo = arquivo || ''; c.texto = texto;
      const lido = L.lerContatos(texto);
      if (lido.erro) { c.erro = lido.erro; return pintarResultado(); }
      c.lido = lido;
      if (!lido.contatos.length) { c.conf = { prontos: 0, repetidos: 0, invalidos: [], invalidosTotal: 0, parar: 0, teto: 0, amostra: [] }; return pintarResultado(); }
      c.carregando = true; pintarResultado();
      try {
        const r = await api('POST', '/disparo/conferir', { contatos: lido.contatos });
        if (minha !== consulta || !aberto()) return;
        c.conf = r;
      } catch (e) {
        if (minha !== consulta || !aberto()) return;
        c.lido = null; c.erro = e.message || 'Não consegui conferir a lista agora. Tente de novo.';
      } finally { if (minha === consulta) c.carregando = false; }
      pintarResultado();
    }

    async function lerArquivo(arquivo) {
      if (!arquivo) return;
      if (arquivo.size > L.LIMITES.bytes) {
        consulta++; c.lido = null; c.conf = null; c.arquivo = '';
        c.erro = `O arquivo tem ${megas(arquivo.size)} MB. O limite é ${megas(L.LIMITES.bytes)} MB (uma lista de ${n0(L.LIMITES.linhas)} contatos tem bem menos): salve só as colunas de nome e número, em CSV.`;
        return pintarResultado();
      }
      let texto;
      try { texto = L.decodificar(new Uint8Array(await arquivo.arrayBuffer())); }
      catch { consulta++; c.lido = null; c.conf = null; c.erro = 'Não consegui ler esse arquivo. Salve a planilha como CSV e tente de novo.'; return pintarResultado(); }
      if (!aberto()) return;
      c.colado = '';
      const ta = $('#dspTexto'); if (ta) ta.value = '';
      await conferir(texto, arquivo.name || 'arquivo.csv');
    }

    function pintarResultado() {
      const box = $('#dspResultado'); if (!box) return;
      $('#dspAvancar').disabled = c.passo === 1 && !prontos();
      if (c.erro) { box.innerHTML = `<p class="form-msg erro" role="alert">${esc(c.erro)}</p>`; return; }
      if (c.carregando) { box.innerHTML = `<p class="dsp-lendo" role="status">Conferindo ${esc(contatosTxt(c.lido?.contatos.length || 0))}…</p>`; return; }
      if (!c.lido || !c.conf) { box.innerHTML = ''; return; }
      const r = c.conf;
      const invalidos = [...c.lido.invalidos, ...(r.invalidos || [])].sort((a, b) => a.linha - b.linha);
      const totalInv = c.lido.invalidos.length + (r.invalidosTotal || 0);
      const repetidos = c.lido.repetidos + (r.repetidos || 0);
      box.innerHTML = `
        ${c.arquivo ? `<p class="dsp-arquivo">${svg(I.check)}<span><b>${esc(c.arquivo)}</b> · ${n0(c.lido.linhas)} ${c.lido.linhas === 1 ? 'linha' : 'linhas'}</span></p>` : ''}
        <div class="dsp-nums">
          <div class="dsp-num forte"><b>${n0(r.prontos)}</b><small>${r.prontos === 1 ? 'contato pronto' : 'contatos prontos'}</small></div>
          <div class="dsp-num"><b>${n0(repetidos)}</b><small>${repetidos === 1 ? 'repetido juntado' : 'repetidos juntados'}</small></div>
          <div class="dsp-num${totalInv ? ' alerta' : ''}"><b>${n0(totalInv)}</b><small>${totalInv === 1 ? 'inválido' : 'inválidos'}</small></div>
          <div class="dsp-num"><b>${n0(r.parar)}</b><small>${r.parar === 1 ? 'pediu PARAR' : 'pediram PARAR'}</small></div>
        </div>
        ${c.lido.dddAssumido ? `<p class="dica">${n0(c.lido.dddAssumido)} ${c.lido.dddAssumido === 1 ? 'número veio sem DDD e ficou' : 'números vieram sem DDD e ficaram'} com o ${esc(L.DDD_PADRAO)}.</p>` : ''}
        ${r.parar ? `<p class="dica">Quem pediu PARAR fica de fora, sempre.</p>` : ''}
        ${r.teto ? `<p class="dica">${n0(r.teto)} já ${r.teto === 1 ? 'recebeu' : 'receberam'} ${r.tetoMax} campanhas em 30 dias e ${r.teto === 1 ? 'fica' : 'ficam'} de fora desta vez.</p>` : ''}
        ${totalInv ? `<details class="dsp-invalidos"><summary>Ver ${totalInv === 1 ? 'o inválido' : `os ${n0(totalInv)} inválidos`}</summary>
          <ul class="dsp-inv">${invalidos.slice(0, 200).map((i) => `<li><b>${esc(i.nome || 'sem nome')}</b><span>${esc(i.telefone || 'sem número')}</span><small>linha ${esc(i.linha)} · ${esc(i.motivo)}</small></li>`).join('')}</ul>
          ${invalidos.length > 200 ? `<small class="dica">Mostrando os 200 primeiros.</small>` : ''}</details>` : ''}
        ${r.amostra?.length ? `<div class="dsp-previa"><small>Primeiras linhas</small>
          <div class="tabela-rolagem"><table class="table"><thead><tr><th>Nome</th><th>Número</th></tr></thead>
          <tbody>${r.amostra.map((a) => `<tr><td>${esc(a.nome || 'sem nome')}</td><td>${esc(L.mostrarTelefone(a.telefone))}</td></tr>`).join('')}</tbody></table></div></div>`
          : `<p class="form-msg erro">Não sobrou ninguém para receber nessa lista.</p>`}`;
    }

    const passo1 = () => {
      body.innerHTML = `
        <div class="dsp-solta" id="dspSolta" role="button" tabindex="0" aria-label="Escolher o arquivo CSV">
          ${svg(I.upload)}<b>Arraste o CSV aqui ou toque para escolher</b>
          <small>Colunas de nome e número, em qualquer ordem. Até ${n0(L.LIMITES.linhas)} linhas.</small>
          <input type="file" id="dspArquivo" accept=".csv,.txt,text/csv,text/plain" hidden>
        </div>
        <div class="field"><label for="dspTexto">Ou cole a lista</label>
          <textarea id="dspTexto" placeholder="Maria Souza; 12 99999-0001&#10;João Lima; 12 98888-0002">${esc(c.colado)}</textarea></div>
        <div id="dspResultado" aria-live="polite"></div>`;
      const solta = $('#dspSolta'), entrada = $('#dspArquivo'), ta = $('#dspTexto');
      solta.addEventListener('click', (e) => { if (e.target !== entrada) entrada.click(); });
      solta.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); entrada.click(); } });
      entrada.addEventListener('change', () => { lerArquivo(entrada.files?.[0]); entrada.value = ''; });
      for (const ev of ['dragenter', 'dragover']) solta.addEventListener(ev, (e) => { e.preventDefault(); solta.classList.add('sobre'); });
      for (const ev of ['dragleave', 'drop']) solta.addEventListener(ev, (e) => { e.preventDefault(); solta.classList.remove('sobre'); });
      solta.addEventListener('drop', (e) => lerArquivo(e.dataTransfer?.files?.[0]));
      ta.addEventListener('input', debounce(() => {
        c.colado = ta.value;
        if (!ta.value.trim()) { if (!c.arquivo) { consulta++; c.lido = null; c.conf = null; c.erro = ''; pintarResultado(); } return; }
        conferir(ta.value, '');
      }, 500));
      pintarResultado();
    };

    /** Um contato de verdade da lista para a prévia: o primeiro com nome (ou o primeiro que houver). */
    const exemplo = () => (c.conf?.amostra || []).find((a) => a.nome) || c.conf?.amostra?.[0] || { nome: '' };
    const semNome = () => (c.lido?.contatos || []).filter((x) => !x.nome).length;

    const passo2 = () => {
      const ex = exemplo(), faltam = semNome();
      body.innerHTML = `
        <div class="field"><label for="dspCorpo">Mensagem</label>
          <textarea id="dspCorpo" maxlength="${L.LIMITES.texto}" style="min-height:130px" placeholder="Oi {nome}! …">${esc(c.corpo)}</textarea>
          <div class="var-chips"><button type="button" class="var-chip" id="dspNome" title="Vira o primeiro nome de cada contato">{nome}</button></div>
          <div class="contador" id="dspCont">0 / ${n0(L.LIMITES.texto)}</div>
          <p class="form-msg erro" id="dspVarErro" role="alert" hidden></p></div>
        <div class="previa"><small>Prévia · como ${esc(L.primeiroNome(ex.nome) || 'o contato')} vê no celular</small>${celularWA('<div class="bolha wa-rec" id="dspBolha"></div>')}</div>
        ${faltam ? `<p class="dica" id="dspSemNome"></p>` : ''}
        ${c.conf?.rodape ? `<p class="dica">No fim vai o rodapé das campanhas, com o "responda PARAR".</p>` : ''}`;
      const ta = $('#dspCorpo'), cont = $('#dspCont'), erro = $('#dspVarErro');
      const pintar = () => {
        c.corpo = ta.value;
        window.R4?.guardarRascunho('disparo', c.corpo);
        pintarBolha($('#dspBolha'), L.mensagem(c.corpo, ex.nome), horaBR(new Date()), 'Escreva para ver a prévia.');
        cont.textContent = `${n0(c.corpo.length)} / ${n0(L.LIMITES.texto)}`; cont.classList.toggle('alto', c.corpo.length > 700);
        const fora = L.variaveisEstranhas(c.corpo);
        erro.hidden = !fora.length;
        erro.textContent = fora.length ? `Neste disparo só existe {nome}: a lista traz nome e número. Tire ${fora.join(', ')} do texto.` : '';
        const sn = $('#dspSemNome');
        if (sn) sn.textContent = `${contatosTxt(faltam)} sem nome na lista: para ${faltam === 1 ? 'ele' : 'eles'} sai "${L.mensagem(c.corpo, '').slice(0, 90) || '…'}"`;
      };
      ta.addEventListener('input', pintar); pintar();
      $('#dspNome').addEventListener('click', () => {
        const ini = ta.selectionStart ?? ta.value.length, fim = ta.selectionEnd ?? ini;
        if (ta.value.length - (fim - ini) + 6 > ta.maxLength) return toast(`A mensagem chegou ao limite de ${n0(L.LIMITES.texto)} caracteres.`, 'err');
        ta.setRangeText('{nome}', ini, fim, 'end'); ta.focus(); pintar();
      });
      ta.focus();
    };

    const passo3 = () => {
      const r = c.conf, n = prontos();
      const repetidos = c.lido.repetidos + (r.repetidos || 0), inval = c.lido.invalidos.length + (r.invalidosTotal || 0);
      const fora = [repetidos ? `${n0(repetidos)} ${repetidos === 1 ? 'repetido' : 'repetidos'}` : '', inval ? `${n0(inval)} ${inval === 1 ? 'inválido' : 'inválidos'}` : '',
        r.parar ? `${n0(r.parar)} ${r.parar === 1 ? 'pediu' : 'pediram'} PARAR` : '', r.teto ? `${n0(r.teto)} no teto de campanhas` : ''].filter(Boolean).join(' · ');
      const tempo = L.estimativa({ total: n, porDia: r.porDia, limitePorDia: r.limitePorDia, limitePorHora: r.limitePorHora, limitePorMinuto: r.limitePorMinuto });
      const parado = state.envioParado;
      body.innerHTML = `
        ${parado ? `<p class="r18-aviso" role="status"><span class="selo selo-ruim">Retidas</span><span>${parado === 'pausa' ? 'O envio está em pausa' : 'O WhatsApp da oficina está parado'}: as ${n0(n)} ${n === 1 ? 'mensagem entra' : 'mensagens entram'} na fila e ${n === 1 ? 'fica retida' : 'ficam retidas'}. Nada sai até ${parado === 'pausa' ? 'a pausa ser tirada em Ajustes' : 'a chave do WhatsApp ser colada'}. Se passar de 3 dias, elas vencem sem sair.</span></p>` : ''}
        <div class="resumo-env">
          <div><span>Vão receber</span><b>${esc(contatosTxt(n))}</b></div>
          ${fora ? `<div><span>Ficam de fora</span><b>${esc(fora)}</b></div>` : ''}
          <div><span>Lista</span><b>${esc(c.arquivo || 'colada')}</b></div>
          <div><span>Mensagem</span><b>${n0(c.corpo.trim().length)} caracteres</b></div>
          <div><span>Tempo estimado</span><b>${esc(parado ? `só conta quando ${parado === 'pausa' ? 'a pausa sair' : 'o WhatsApp voltar'}` : tempo.texto)}</b></div>
          ${!parado && r.foraDoHorario ? `<div class="dica">Agora está fora do horário de envio (${r.janela.inicio}h às ${r.janela.fim}h): começa a sair no próximo dia de envio.</div>` : ''}
        </div>
        <div class="previa"><small>Como chega</small>${celularWA(`<div class="bolha wa-rec" id="dspBolha3"></div>`, { mini: true })}</div>
        <button type="button" class="btn dsp-teste" id="dspTeste">${svg(I.send)} Mandar um teste para mim</button>
        <div class="field dsp-confirma"><label for="dspConfirma">Para disparar, digite o número de contatos: <b>${n}</b></label>
          <input id="dspConfirma" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="${n}" value="${esc(c.confirma)}"></div>`;
      pintarBolha($('#dspBolha3'), L.mensagem(c.corpo, exemplo().nome), horaBR(new Date()));
      $('#dspTeste').addEventListener('click', (e) => {
        if (parado) return toast(parado === 'pausa' ? 'O envio está em pausa: o teste não sai agora.' : 'O WhatsApp da oficina está parado: o teste não sai agora.', 'err', 5000);
        window.R5?.testeMeu(L.modelo(c.corpo, true), e.currentTarget);
      });
      const campo = $('#dspConfirma');
      const conferido = () => { c.confirma = campo.value; $('#dspAvancar').disabled = campo.value.replace(/\D/g, '') !== String(n); };
      campo.addEventListener('input', conferido); conferido();
    };

    const ir = (n) => {
      c.passo = n;
      $$('.passo', modal).forEach((p) => {
        const k = Number(p.dataset.passo);
        p.classList.toggle('ativo', k === n); p.classList.toggle('feito', k < n);
        if (k === n) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current');
      });
      $('#dspVoltar').hidden = n === 1;
      const b = $('#dspAvancar');
      b.disabled = false;
      b.innerHTML = n === 3 ? `${svg(I.send)} Disparar para ${esc(contatosTxt(prontos()))}` : `Avançar ${svg(I.seta)}`;
      [passo1, passo2, passo3][n - 1]();
    };

    async function disparar(confirmarLinks) {
      const b = $('#dspAvancar'); b.disabled = true;
      try {
        const r = await api('POST', '/disparo', { contatos: c.lido.contatos, corpo: c.corpo.trim(), arquivo: c.arquivo || undefined, confirmar: prontos(), ...(confirmarLinks ? { confirmar_links_externos: true } : {}) });
        window.R4?.guardarRascunho('disparo', '');
        toast(`${window.R18 ? window.R18.textoNaFila(r.enfileirados, state.envioParado) : `${r.enfileirados} mensagens na fila`}${r.dias > 1 ? ` · em ${r.dias} dias (até ${r.limitePorDia} por dia)` : ''}.`, 'ok', 6500);
        if (aberto()) closeModal();
        state.route === 'campanhas' ? route(null, { quieto: true }) : route('campanhas');
      } catch (e) {
        if (!aberto()) return;
        if (e.codigo === 'link_externo' && !confirmarLinks) { if (confirm(`${e.message}`)) return disparar(true); b.disabled = false; return; }
        toast(e.message || 'Não consegui disparar agora.', 'err', 7000);
        if (e.codigo === 'lista_mudou') { ir(1); return conferir(c.texto || '', c.arquivo).catch(() => {}); }
        b.disabled = false;
      }
    }

    $('#dspVoltar').addEventListener('click', () => ir(c.passo - 1));
    $('#dspAvancar').addEventListener('click', () => {
      if (c.passo === 1) return prontos() ? ir(2) : toast('Escolha uma lista com pelo menos um contato pronto.', 'err');
      if (c.passo === 2) {
        if (!c.corpo.trim()) return toast('Escreva a mensagem.', 'err');
        if (L.variaveisEstranhas(c.corpo).length) return toast('Neste disparo só existe {nome}. Tire as outras variáveis do texto.', 'err', 5000);
        return ir(3);
      }
      if ($('#dspConfirma').value.replace(/\D/g, '') !== String(prontos())) return toast('Digite o número de contatos para confirmar.', 'err');
      disparar(false);
    });
    Promise.resolve(window.R18?.estado()).catch(() => null);   // o passo 3 já sabe se o WhatsApp está parado
    ir(1);
  };

  /** Campanhas › Histórico: o lote que veio de arquivo ganha o selo; qualquer campanha com fila ganha Pausar/Retomar (gestor). */
  D.pintarCampanhas = async function (vez) {
    const cartoes = $$('.camp[data-lote]', view);
    if (!cartoes.length) return;
    const gestor = pode('cancelar_qualquer');
    const FEITO = {
      pausar: (r) => `${n0(r.pausadas)} ${r.pausadas === 1 ? 'mensagem em pausa' : 'mensagens em pausa'}. O que já saiu não muda.`,
      retomar: (r) => `${n0(r.retomadas)} de volta à fila${r.pulados ? ` · ${n0(r.pulados)} de fora (pediu PARAR)` : ''}${r.dias > 1 ? ` · em ${r.dias} dias` : ''}.`,
    };
    /** Pausar/Retomar de um cartão, pelos números dele (refeitos quando chega o andamento exato). */
    const botoes = (a) => {
      $$('.dsp-acao', a).forEach((b) => b.remove());
      const alvo = $('.camp-txt', a); if (!alvo || !gestor) return;
      const fila = Number(a.dataset.fila) || 0, pausa = Number(a.dataset.pausa) || 0;
      if (fila) alvo.insertAdjacentHTML('beforeend', `<button type="button" class="btn btn-mini dsp-acao" data-dsp="pausar">${svg(I.pausa)} Pausar (${n0(fila)})</button>`);
      if (pausa) alvo.insertAdjacentHTML('beforeend', `<button type="button" class="btn btn-mini dsp-acao" data-dsp="retomar">${svg(I.play)} Retomar (${n0(pausa)})</button>`);
      $$('.dsp-acao', a).forEach((b) => b.addEventListener('click', async () => {
        b.disabled = true;
        try { const r = await api('POST', `/lotes/${a.dataset.lote}/${b.dataset.dsp}`, {}); toast(FEITO[b.dataset.dsp](r), 'ok', 5500); if (vez === state._vez) await route(null, { quieto: true }); }
        catch (e) { toast(e.message || 'Não consegui agora.', 'err', 6000); b.disabled = false; }
      }));
    };
    cartoes.forEach(botoes);

    let lotes;
    try { lotes = (await api('GET', '/lotes')).lista || []; } catch { return; }
    if (vez !== state._vez) return;
    const deArquivo = lotes.filter((l) => l.origem === 'arquivo').map((l) => ({ l, a: $(`.camp[data-lote="${l.lote}"]`, view) })).filter((x) => x.a).slice(0, 10);
    if (!deArquivo.length) return;
    /* a tela lê só as últimas 1.000 mensagens de campanha: o disparo por arquivo mostra a conta exata do banco */
    const estadoWa = window.R18 ? await window.R18.estado().catch(() => null) : null;
    await Promise.all(deArquivo.map(async (x) => { x.n = await api('GET', `/lotes/${x.l.lote}/andamento`).catch(() => null); }));
    if (vez !== state._vez) return;
    for (const { l, a, n } of deArquivo) {
      const d = $('.camp-txt .d', a); if (!d) continue;
      const selo = `<span class="dsp-selo">${esc(l.detalhe || 'Arquivo')}</span>`;
      if (!n) { if (!$('.dsp-selo', d)) d.insertAdjacentHTML('afterbegin', `${selo} · `); continue; }
      a.dataset.fila = n.na_fila; a.dataset.pausa = n.em_pausa;
      const fila = n.na_fila ? (window.R18 ? window.R18.rotuloFila(n.na_fila, estadoWa) : `${n.na_fila} na fila`) : '';
      d.innerHTML = [selo, esc(rotuloDia(diaSP(l.created_at))), fila ? `<span style="color:var(--orange-txt)">${esc(fila)}</span>` : '',
        n.em_pausa ? `<span style="color:var(--orange-txt)">${n0(n.em_pausa)} em pausa</span>` : '', n.falharam ? `<span style="color:var(--red-txt)">${n0(n.falharam)} falharam</span>` : '',
        l.criado_por_nome ? `por ${esc(l.criado_por_nome)}` : ''].filter(Boolean).join(' · ');
      const nums = $$('.camp-nums b', a);
      [n.enviadas, n.responderam, n.agendaram].forEach((v, i) => { if (nums[i]) nums[i].textContent = n0(v); });
      const cancelar = $('[data-cancelar-lote]', a);
      if (cancelar) { if (n.na_fila) { cancelar.dataset.n = n.na_fila; cancelar.textContent = `Cancelar o que falta (${n0(n.na_fila)})`; } else cancelar.remove(); }
      botoes(a);
    }
  };

  window.Disparo = D;
})();
