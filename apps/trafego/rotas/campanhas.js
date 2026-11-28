/* ============================================================
   Rotas das campanhas (rodada 8, frente T2a) — contrato da API §5.4.

     GET /api/campanhas[?periodo=…|de=&ate=][&plataforma=meta|google][&fresco=1]
     GET /api/campanhas/:plataforma/:chave[?periodo=…]
         :plataforma = meta | google | anuncio (contato de anúncio sem plataforma conhecida)
         :chave      = o identificador da campanha na plataforma, ou "nome:<nome>" para a campanha que só os
                       contatos conhecem (o campo `chave` de cada campanha da lista já vem pronto)

   A montagem mora em motor/campanhas.js. Erros: 400 entrada inválida; 404 campanha que não aparece no período;
   503 { codigo: "leitura" } quando o banco não respondeu.
   ============================================================ */
'use strict';

const Campanhas = require('../motor/campanhas');
const { comLeitura } = require('../motor/rota');

module.exports = (ctx) => {
  /* Rodada 21: quem abre a lista com a coleta atrasada (mais de 3 h) dispara a busca em segundo plano, se o servidor
     deixar (coletor.aberturaLigada). A resposta sai na hora com o que há e diz estado.coleta.buscando: true. */
  ctx.rota('GET', '/api/campanhas', comLeitura(ctx, async ({ q, pedido }) => {
    const r = await Campanhas.responderLista({ q, pedido });
    const coleta = r && r.estado && r.estado.coleta;
    if (!coleta || !module.exports.dependencias.coletor.buscarSeAtrasada(coleta)) return r;
    return { ...r, estado: { ...r.estado, coleta: { ...coleta, buscando: true } } };
  }));
  ctx.rota('GET', /^\/api\/campanhas\/([a-z]+)\/([^/]+)$/, comLeitura(ctx, async ({ q, pedido, m }) => {
    const r = await Campanhas.responderDetalhe({ plataforma: m[1], chave: m[2], q, pedido });
    if (!r) throw new ctx.ErroHttp(404, 'Essa campanha não aparece neste período.', { codigo: 'sem_campanha' });
    return r;
  }));
};
/* Trocável nos testes. */
module.exports.dependencias = { get coletor() { return require('../coletor'); } };
