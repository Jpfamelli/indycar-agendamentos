/* ===================== IndyCar Comunicar — Rodada 22 · disparo por arquivo =====================
   A parte PURA do disparador: ler a lista (CSV do Excel, do Google ou colada), arrumar nome e
   telefone, juntar repetidos e montar o texto de cada pessoa. Nada aqui fala com a rede nem com a
   tela: o navegador usa para ler o arquivo e mostrar a prévia; o servidor importa o MESMO arquivo
   para montar a mensagem (rotas22.js), então a prévia é o que sai. Testado em scripts/testes-r22.mjs.

   Telefone: a regra é a que o app já usa (dados.js › telefoneNacional + r7.js › validarCelular):
   DDD + número, sem o 55. Número sem DDD (8 dígitos, ou 9 começando com 9) ganha o DDD da oficina,
   12 (decisão do dono, 11/12), e a prévia conta quantos foram.
   =============================================================================================== */
(function (raiz) {
  'use strict';

  const DDD_PADRAO = '12';
  const LIMITES = { linhas: 2000, bytes: 1024 * 1024, texto: 2000, nome: 80 };
  const BOM = String.fromCharCode(0xfeff);
  const MARCA = String.fromCharCode(1);
  const ASPAS = '"';
  const QUEBRA = String.fromCharCode(10), RETORNO = String.fromCharCode(13), TAB = String.fromCharCode(9);
  const MIUDAS = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);

  const semAcento = (s) => String(s == null ? '' : s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const soDigitos = (s) => String(s == null ? '' : s).replace(/\D/g, '');
  const temLetra = (s) => /\p{L}/u.test(String(s == null ? '' : s));

  /** Bytes do arquivo → texto. UTF-8 (com ou sem BOM), UTF-16 do "Texto Unicode" do Excel e Windows-1252 (o "CSV" comum do Excel). */
  function decodificar(bytes) {
    const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
    let t;
    if (u8.length >= 2 && u8[0] === 0xff && u8[1] === 0xfe) t = new TextDecoder('utf-16le').decode(u8);
    else {
      try { t = new TextDecoder('utf-8', { fatal: true }).decode(u8); }
      catch { t = new TextDecoder('windows-1252').decode(u8); }
    }
    return t.split(BOM).join('');
  }

  /** O separador que aparece em mais linhas (fora de aspas) nas 20 primeiras: tab, ponto e vírgula ou vírgula. */
  function detectarSeparador(texto) {
    const linhasCom = { [TAB]: 0, ';': 0, ',': 0 };
    let aspas = false, visto = {}, linhas = 0;
    const t = String(texto || '');
    for (let i = 0; i <= t.length && linhas < 20; i++) {
      const ch = i < t.length ? t[i] : QUEBRA;
      if (ch === ASPAS) { aspas = !aspas; continue; }
      if (aspas) continue;
      if (ch === QUEBRA) { for (const k of Object.keys(visto)) linhasCom[k]++; visto = {}; linhas++; continue; }
      if (ch in linhasCom) visto[ch] = true;
    }
    let melhor = ';', n = 0;
    for (const k of [TAB, ';', ',']) if (linhasCom[k] > n) { melhor = k; n = linhasCom[k]; }
    return melhor;
  }

  /** CSV → linhas de células. Aspas duplas, aspas dobradas dentro da célula, quebra de linha dentro de aspas, CRLF; linha vazia some. */
  function lerCsv(texto, separador) {
    const t = String(texto || '').split(BOM).join('');
    const sep = separador || detectarSeparador(t);
    const linhas = [];
    let cel = '', linha = [], aspas = false, numero = 1, inicio = 1, comAspas = false;
    const fecharCelula = () => { linha.push(comAspas ? cel : cel.trim()); cel = ''; comAspas = false; };
    const fecharLinha = () => {
      fecharCelula();
      if (linha.some((c) => String(c).trim() !== '')) linhas.push({ n: inicio, celulas: linha.map((c) => String(c).trim()) });
      linha = [];
    };
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (aspas) {
        if (ch === ASPAS) { if (t[i + 1] === ASPAS) { cel += ASPAS; i++; } else aspas = false; }
        else { if (ch === QUEBRA) numero++; if (ch !== RETORNO) cel += ch; }
        continue;
      }
      if (ch === ASPAS && cel.trim() === '') { aspas = true; comAspas = true; cel = ''; continue; }
      if (ch === sep) { fecharCelula(); continue; }
      if (ch === RETORNO) continue;
      if (ch === QUEBRA) { fecharLinha(); numero++; inicio = numero; continue; }
      cel += ch;
    }
    if (cel !== '' || linha.length) fecharLinha();
    return { separador: sep, linhas };
  }

  /**
   * Telefone como veio → { nacional } (DDD + número, só dígitos) ou { nacional:'', motivo }.
   * Tira +55, zero da frente, parênteses, traço, espaço e o ".0" que a planilha põe em número.
   */
  function normalizarTelefone(bruto) {
    let s = String(bruto == null ? '' : bruto).trim();
    if (!s) return { nacional: '', motivo: 'sem telefone' };
    if (/^\d(?:[.,]\d+)?e\+?\d+$/i.test(s)) return { nacional: '', motivo: 'a planilha estragou o número (ficou em formato científico): formate a coluna como texto' };
    if (/^\d+[.,]0+$/.test(s)) s = s.replace(/[.,]0+$/, '');
    let d = soDigitos(s).replace(/^0+/, '');
    if ((d.length === 12 || d.length === 13) && d.startsWith('55')) d = d.slice(2);
    if (!d) return { nacional: '', motivo: 'sem telefone' };
    if (d.length === 8 || (d.length === 9 && d[0] === '9')) return { nacional: DDD_PADRAO + d, dddAssumido: true };
    if (d.length < 10) return { nacional: '', motivo: `número curto demais (${d.length} dígitos)` };
    if (d.length > 11) return { nacional: '', motivo: `número longo demais (${d.length} dígitos)` };
    return { nacional: d };
  }

  /** "MARIA APARECIDA  SOUZA" → "Maria Aparecida Souza"; "Souza, Maria" → "Maria Souza"; nome sem letra nenhuma (um número, um traço) vira vazio. */
  function arrumarNome(nome) {
    let n = String(nome == null ? '' : nome).replace(/\s+/g, ' ').trim().replace(/^["']+|["']+$/g, '').trim();
    if (!n || !temLetra(n)) return '';
    const invertido = /^([^,;]+)[,;]\s*([^,;]+)$/.exec(n);   // "Souza, Maria" (sobrenome na frente) → "Maria Souza"
    if (invertido && temLetra(invertido[1]) && temLetra(invertido[2])) n = invertido[2].trim() + ' ' + invertido[1].trim();
    if (n === n.toUpperCase() || n === n.toLowerCase()) {
      n = n.toLowerCase().split(' ').map((p, i) => (i > 0 && MIUDAS.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1))).join(' ');
    }
    return n.slice(0, LIMITES.nome);
  }
  const primeiroNome = (nome) => String(nome || '').trim().split(/\s+/)[0] || '';

  const ehCabecalhoNome = (c) => /(^nome|name$|^cliente|^contato|^pessoa)/.test(c);
  const ehCabecalhoTel = (c) => /(telefone|celular|whats|fone|phone|mobile|^numero|^tel$|^cel$|^zap$)/.test(c);
  const pareceTelefone = (c) => { const d = soDigitos(c); return d.length >= 8 && d.length <= 14 && !temLetra(c); };

  /** "Maria Souza 12 99999-0001" numa célula só → [nome, telefone]. */
  function partirNomeTelefone(celula) {
    const m = /^(.*?)[\s:;,\-–]*(\+?\(?\d[\d\s().\-]{7,})$/.exec(String(celula || '').trim());
    return m && temLetra(m[1]) ? [m[1].trim(), m[2].trim()] : null;
  }

  /**
   * O texto do arquivo (ou colado) → os contatos.
   * { contatos:[{ nome, telefone, linha }], invalidos:[{ linha, nome, telefone, motivo }], repetidos, linhas, cabecalho, separador, erro }
   * `erro` (lista vazia, sem coluna de telefone, passou do limite) vem com `contatos` vazio: nada é disparado pela metade.
   */
  function lerContatos(texto, opcoes) {
    const limite = (opcoes && opcoes.limite) || LIMITES.linhas;
    const vazio = (erro, extra) => ({ contatos: [], invalidos: [], repetidos: 0, linhas: 0, cabecalho: false, separador: ';', erro, ...(extra || {}) });
    const { separador, linhas: brutas } = lerCsv(texto);
    if (!brutas.length) return vazio('A lista está vazia.');

    let linhas = brutas, cabecalho = false, colNome = -1, colsTel = [];
    const primeira = brutas[0].celulas.map((c) => semAcento(c).replace(/[^a-z0-9]/g, ''));
    if (!brutas[0].celulas.some(pareceTelefone) && primeira.some((c) => ehCabecalhoNome(c) || ehCabecalhoTel(c))) {
      cabecalho = true;
      linhas = brutas.slice(1);
      primeira.forEach((c, i) => { if (ehCabecalhoTel(c)) colsTel.push(i); });
      colNome = primeira.findIndex((c, i) => ehCabecalhoNome(c) && !colsTel.includes(i));
    }
    if (!linhas.length) return vazio('O arquivo só tem o cabeçalho: nenhum contato.', { cabecalho, separador });
    if (linhas.length > limite) {
      return vazio(`A lista tem ${linhas.length.toLocaleString('pt-BR')} linhas. O limite é ${limite.toLocaleString('pt-BR')} por disparo: divida o arquivo em partes.`, { cabecalho, separador, linhas: linhas.length });
    }

    // sem cabeçalho que diga onde está o telefone: a linha com UMA célula preenchida se resolve sozinha
    // ("Maria 12 99999-0001", ou só o número); as outras vão pela coluna que mais parece telefone
    const diretas = new Map();
    if (!colsTel.length) {
      for (const l of linhas) {
        const cheias = l.celulas.filter((c) => c !== '');
        if (cheias.length !== 1) continue;
        const p = partirNomeTelefone(cheias[0]);
        if (p) diretas.set(l, { nome: p[0], tel: p[1] });
        else if (pareceTelefone(cheias[0])) diretas.set(l, { nome: '', tel: cheias[0] });
      }
      const pontos = [];
      for (const l of linhas) if (!diretas.has(l)) l.celulas.forEach((c, i) => { if (pareceTelefone(c)) pontos[i] = (pontos[i] || 0) + 1; });
      let melhor = -1;
      pontos.forEach((p, i) => { if (p && (melhor < 0 || p > pontos[melhor])) melhor = i; });
      if (melhor < 0 && !diretas.size) return vazio('Não achei a coluna do telefone. A lista precisa de uma coluna com o número (com DDD).', { cabecalho, separador, linhas: linhas.length });
      if (melhor >= 0) colsTel = [melhor];
    }
    if (colNome < 0) {
      const letras = [];
      for (const l of linhas) if (!diretas.has(l)) l.celulas.forEach((c, i) => { if (!colsTel.includes(i) && temLetra(c) && !c.includes('@')) letras[i] = (letras[i] || 0) + 1; });
      let melhor = -1;
      letras.forEach((p, i) => { if (p && (melhor < 0 || p > letras[melhor])) melhor = i; });
      colNome = melhor;
    }

    const contatos = [], invalidos = [], porTelefone = new Map();
    let repetidos = 0, dddAssumido = 0;
    for (const l of linhas) {
      const direta = diretas.get(l);
      const nome = arrumarNome(direta ? direta.nome : (colNome >= 0 ? l.celulas[colNome] : ''));
      const bruto = direta ? direta.tel : (colsTel.map((i) => l.celulas[i]).find((c) => String(c || '').trim() !== '') || '');
      const tel = normalizarTelefone(bruto);
      if (!tel.nacional) { invalidos.push({ linha: l.n, nome, telefone: String(bruto).slice(0, 40), motivo: tel.motivo }); continue; }
      const ja = porTelefone.get(tel.nacional);
      if (ja) { repetidos++; if (!ja.nome && nome) ja.nome = nome; continue; }
      if (tel.dddAssumido) dddAssumido++;
      const c = { nome, telefone: tel.nacional, linha: l.n };
      porTelefone.set(tel.nacional, c);
      contatos.push(c);
    }
    return { contatos, invalidos, repetidos, dddAssumido, linhas: linhas.length, cabecalho, separador, erro: null };
  }

  /** As variáveis do texto que este disparo NÃO tem (a lista só traz nome e número). */
  function variaveisEstranhas(texto) {
    const fora = new Set();
    String(texto || '').replace(/\{(\w+)\}/g, (_, k) => { if (k.toLowerCase() !== 'nome') fora.add(`{${k}}`); return ''; });
    return [...fora];
  }

  /** Linha sem nome: o {nome} some junto com a vírgula/espaço que o cercava ("Oi {nome}, tudo bem?" → "Oi, tudo bem?"). */
  function tirarNome(texto) {
    let t = String(texto || '');
    t = t.replace(/^[ \t]*\{nome\}[ \t]*[,!:;.]*[ \t]*/gim, MARCA);
    t = t.replace(new RegExp(MARCA + '(\\p{Ll})', 'gu'), (_, l) => l.toUpperCase()).split(MARCA).join('');
    return t.replace(/[ \t]*,?[ \t]*\{nome\}/gi, '');
  }

  /**
   * O texto que a pessoa escreveu → o MODELO que o carteiro entende ({primeiro_nome}).
   * No disparo por arquivo {nome} é sempre o primeiro nome; quem veio sem nome recebe o texto sem o chamado.
   */
  function modelo(texto, temNome) {
    const t = temNome ? String(texto || '') : tirarNome(texto);
    return t.replace(/\{nome\}/gi, '{primeiro_nome}');
  }

  /** A mensagem pronta de um contato (a mesma conta do servidor: modelo + dados.js › renderTemplate). */
  function mensagem(texto, nome) {
    const primeiro = primeiroNome(nome);
    return modelo(texto, !!primeiro).replace(/\{(\w+)\}/g, (_, k) => (k === 'primeiro_nome' ? primeiro : '')).replace(/[ \t]{2,}/g, ' ').trim();
  }

  const mostrarTelefone = (nacional) => {
    const d = soDigitos(nacional);
    if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return String(nacional || '');
  };

  /**
   * Quanto tempo leva, pelo ritmo do carteiro. `porDia` = { 'AAAA-MM-DD': quantas } (a distribuição do servidor).
   * Devolve { dias, ultimoDia, texto }.
   */
  function estimativa(dados) {
    const o = dados || {};
    const total = Math.max(0, Number(o.total) || 0);
    const porHora = Math.max(1, Number(o.limitePorHora) || 60), porMinuto = Math.max(1, Number(o.limitePorMinuto) || 10);
    const porDia = Math.max(1, Number(o.limitePorDia) || 300);
    const datas = Object.keys(o.porDia || {}).sort();
    const dias = datas.length || (total ? 1 : 0);
    if (!total) return { dias: 0, ultimoDia: null, texto: 'Ninguém para receber.' };
    if (dias <= 1) {
      const texto = total <= porHora ? `cerca de ${Math.max(1, Math.ceil(total / porMinuto))} min, até ${porMinuto} por minuto.` : `cerca de ${Math.ceil(total / porHora)} h, até ${porHora} por hora.`;
      return { dias: 1, ultimoDia: datas[0] || null, texto };
    }
    const fim = datas[datas.length - 1];
    return { dias, ultimoDia: fim, texto: `${dias} dias de envio: até ${porDia} por dia, termina em ${fim.slice(8, 10)}/${fim.slice(5, 7)}.` };
  }

  raiz.DisparoLista = {
    LIMITES, DDD_PADRAO, decodificar, detectarSeparador, lerCsv, normalizarTelefone, arrumarNome, primeiroNome, lerContatos,
    variaveisEstranhas, tirarNome, modelo, mensagem, mostrarTelefone, estimativa,
  };
})(typeof window !== 'undefined' ? window : globalThis);
