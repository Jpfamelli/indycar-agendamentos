# Melhorias — IndyCar Comunicar

Só o que ficou feito e verificado. Cada linha é uma melhoria.

## Tela (09/10/2026)

Marca e PWA

1. App vira **IndyCar Comunicar** em tudo: título da aba, topo ("Central de comunicação com o cliente" + "Quem conhece, Indyca! 🏎"), tela de login, manifest e descrição.
2. `manifest.json` novo: nome, short_name "Comunicar", scope, idioma e atalhos (Nova campanha, Mensagens).
3. `sw.js` com cache `comunicar-v1`: nunca guarda `/api`, só guarda resposta boa do próprio domínio, inclui o logo na casca.

Casca, navegação e acessibilidade

4. Barra lateral com as 6 telas (Início, Réguas, Mensagens, Campanhas, Clientes, Satisfação), `aria-label` em cada item (o texto some no celular) e `aria-current` na tela ativa.
5. Seletor **Ecossistema IndyCar** (Agenda, CRM, Atendimento, Comunicar "você está aqui", Orçador, Site) em popover: abre pelo botão Apps, fecha com Esc ou clique fora e devolve o foco.
6. Faixa de saúde no topo de **todas** as telas quando `GET /api/saude` traz problema (texto pronto para `codewords-fora` + link "Abrir Atendimento"), rechecada a cada 5 min.
7. Faixa "sem internet" enquanto o navegador estiver offline, com recado quando voltar.
8. Selo na aba Mensagens com a quantidade na fila (99+ quando passa).
9. Esqueleto por tela enquanto carrega + entrada suave dos cartões; os números dos cartões sobem de 0 até o valor (respeita `prefers-reduced-motion`).
10. Atalhos de teclado: **N** abre nova campanha, **/** foca a busca da tela, **Esc** fecha popover, modal ou gaveta (nessa ordem).
11. Modal com foco preso (Tab e Shift+Tab não saem), foco no primeiro campo ao abrir e devolvido a quem abriu ao fechar; botão × com `aria-label`; `aria-labelledby` no título.
12. Gaveta lateral (ficha do cliente) com a mesma disciplina de foco, Esc e clique fora; trava a rolagem do fundo enquanto aberta.
13. Toast novo (ícone, barra de tempo, erro em vermelho), sempre por `textContent` — nome de cliente nunca vira HTML.
14. Tema claro/escuro mantido (`indycar_tema`, `data-trocando-tema`, body sem transition) e balão de WhatsApp com cor própria em cada tema.
15. `[hidden]{display:none!important}`, `esc()` em todo dado que vira HTML (inclui aspas simples) e 375 px sem rolagem lateral em todas as telas e modais.
16. Visual da família: numerais em Barlow Condensed (cartões, Por régua, 48 h, ficha, campanhas), cartões com barra colorida e brilho, hover que levanta o cartão.

Início

17. Abertura com a data por extenso e manchete que muda: "N mensagens na fila · X saíram hoje", "Fila limpa" ou "Envios pausados".
18. Faixa de situação: WhatsApp conectado / desconectado / **chave recusada** / sem resposta (chega depois de a tela pintar, com "verificando…"), última rodada do carteiro ("há 27 min · 3 enviadas"), janela de envio e domingo, falhas em 30 dias (último erro no `title`), chips das réguas ligadas; fica vermelha com a pausa geral.
19. Cinco cartões: Na fila (com atrasadas há +2 h), Enviadas 7 dias (quantas hoje), Responderam 7 dias (% das enviadas), Agendaram pela mensagem 30 dias (receita em R$ quando houver) e Satisfação % (nota média · respostas).
20. "Por régua" em grade com enviadas / responderam / agendaram, chip ligada/desligada e "N pediu p/ parar"; no celular os cabeçalhos encurtam (Env. · Resp. · Agend.) e nada rola de lado.
21. "Próximas 48 h" com o número grande, se a régua de lembrete está ligada, e quantos clientes pediram para não receber.
22. "Aniversariantes do mês" (dia, nome, telefone), até 8 com atalho "ver todos em Clientes".
23. **Rodar agora** (`POST /api/rodar-agora`): resumo em toast (novas na fila, enviadas, falhas, puladas, aviso) e tela atualizada sem piscar.
24. **Prévia de hoje** (`GET /api/previa`) em modal: chips por régua com contagem (marca as desligadas), lista nome/telefone/corpo, seções Pulados e Adiados com o motivo, erros do servidor.

Réguas

25. Faixa **Envio**: hora de envio, janela início/fim (0–24 h), intervalo mínimo com explicação de uma linha, telefone de teste com máscara, domingo e **Pausa geral** em vermelho destacado.
26. Oito cartões na ordem pedida, cada um com cor, ícone, interruptor animado (Ligada/Desligada) — desligado fica apagado.
27. Parâmetro numérico inline em cada régua ("Mandar **20** horas antes do horário · 1–72"); fora da faixa o campo fica destacado e o salvar é barrado.
28. Mensagem com chips de variáveis clicáveis (comuns + específicas `{quando}`, `{meses}`, `{link_avaliacao}`) inseridos onde está o cursor.
29. Prévia em balão de WhatsApp com cliente de exemplo, atualizada a cada letra, com a hora de envio e ✓✓ — usa a mesma troca de variáveis do servidor.
30. "Quem receberia hoje" por régua (`GET /api/previa?regua=`) e "Mandar teste para mim" (`POST /api/envios/teste`), com o erro do servidor (502) em toast.
31. Régua **Avaliação**: campo do link do Google e explicação de uma linha ("dispara sozinha quando o cliente responde bem ao pós-venda; sem o link, não sai").
32. Régua **Revisão**: prazos por serviço com edição inline (nome, palavras, meses, ativo), mensagem própria opcional (lápis), apagar com confirmação e linha para adicionar — salva na hora (`GET/POST/PUT/DELETE /api/regras-retorno`).
33. Só o que mudou vai no `PUT /api/comunicar/config`; barra flutuante "N alterações sem salvar" com Descartar/Salvar, cartão alterado ganha borda, Salvar também no topo.
34. Validações antes de salvar: janela começa antes de terminar, link começa com `https://`, telefone de teste com 10+ dígitos.
35. Papel não gestor: aviso "só gestor altera as réguas", campos travados e 403 do servidor vira aviso claro.

Mensagens

36. Pílulas de status (todas, na fila, enviadas, falharam, canceladas, puladas) + filtro por tipo + busca por nome/telefone/texto (`GET /api/envios?status&tipo&q`) e contador "N na lista".
37. Filtros e busca atualizam só a lista — o campo mantém o foco e o cursor de quem digita.
38. Cartão com ícone e rótulo do tipo, nome (abre a ficha) e telefone, corpo, "sai/programada/enviada em", tentativas, erro, motivo pulado e selo "agendou depois".
39. Resposta do cliente em balão colorido pelo tom: positiva (gostou), negativa (reclamou), parar (pediu para parar), neutra — com a hora.
40. Ações: Cancelar (na fila), Reenviar (falhou/cancelada/pulada) e Abrir conversa (Atendimento).

Campanhas

41. Modal **Nova campanha** em 3 passos com indicador (Para quem → Mensagem → Quando), Voltar/Avançar e validação por passo.
42. Passo 1: grupo por segmento (`GET /api/segmentos`) com valor editável quando houver e prévia ao vivo (total + amostra), ou um cliente específico com busca e sugestões (bloqueia quem pediu para parar).
43. Passo 2: modelos prontos por categoria (`GET /api/modelos`) para começar, chips de variáveis (inclui `{detalhe}`), contador de caracteres (alerta acima de 700) e prévia com o primeiro cliente da amostra.
44. Passo 3: agora (dentro da janela) ou dia e hora, resumo (para quem, tamanho, quando) e `POST /api/envios` por segmento ou por destinos; toast com enfileirados e pulados.
45. Histórico agrupado por mensagem e dia (ou por `lote`, quando o servidor mandar) com enviadas / responderam / agendaram, "na fila" e falhas.
46. "Nova campanha" no topo da tela e na barra superior; a ficha do cliente abre a campanha já com ele escolhido.

Clientes

47. Busca por nome, telefone ou placa (`GET /api/clientes?q`) sem perder o foco; contadores (total, com aniversário, fora da lista).
48. Linha do cliente: avatar com iniciais, nome (abre a ficha), telefone formatado, carro + placa, aniversário com lápis e interruptor "Mensagens"; selo "não quer mensagens"; no celular vira duas linhas sem esmagar o nome.
49. Desligar mensagens pede confirmação com motivo opcional (`PUT {aceita_mensagens:false, motivo}`); religar é direto; o interruptor volta se cancelar.
50. Aniversário aceita DD/MM/AAAA ou só DD/MM (ano 1904 aparece como dia/mês).
51. Ficha em gaveta: próxima revisão em destaque (vencida fica laranja), serviços / faltas / satisfação, últimas mensagens com resposta e selo "agendou depois", satisfação com origem, últimos agendamentos com status legível; interruptor e aniversário na própria ficha; botão "Mandar mensagem".
52. Importar planilha continua (CSV ou colar do Excel), com prévia e avisos do servidor.

Satisfação

53. Quatro cartões: Satisfeitos (quantos vieram do WhatsApp sozinhos), Insatisfeitos, Satisfação % e Nota média.
54. Lista com origem (💬 WhatsApp automático ou ✍️ manual), estrelas, comentário, quem registrou e apagar.
55. Registro manual com busca de cliente (sugestões), botões Satisfeito/Insatisfeito, estrelas clicáveis (radiogroup) e comentário.

Ferramentas

56. `scripts/mock-server.mjs` (`npm run mock`, porta 3511): serve o `public/` real, dublê do Supabase já logado, todas as rotas com dados coerentes, modos `?papel=atendente` e `?saude=ok`; usa `renderTemplate`, `REGUAS`, `ROTULO_TIPO`, `SEGMENTOS`, `prazoDeRetorno`, `quandoRelativo` e `classificarResposta` do `dados.js` real.
57. `package.json` com `mock`, `dev` e `check`; README reescrito para o Comunicar.

### Como foi verificado (09/10/2026)

- `node --check` em app.js, sw.js, mock-server.mjs, server.js e dados.js; manifest e package.json parseados.
- Capturas com puppeteer-core + Chrome (desktop 1366×900 e celular 375×812 @2x): 30 telas/estados (as 6 telas, prévia, campanha nos 3 passos, ficha, aniversário, filtro de mensagens, tema claro) — zero rolagem lateral, zero erro de console.
- 50 fluxos automatizados contra o mock limpo: rodar agora, ecossistema, tema, atalhos, Tab preso, prévia por régua, teste de WhatsApp (sucesso e 502), chips, faixa numérica, descartar, regras inline (editar/adicionar), pausa geral, filtros/busca/cancelar/reenviar, ficha pela mensagem, campanha completa (segmento com valor, modelo, contador, sem data, na fila, histórico), clientes (busca, opt-out com motivo, religar, aniversário DD/MM, ficha → mandar mensagem, importar), satisfação manual, papel atendente (travas + 403), faixa de saúde + chave recusada, celular (pílulas, nome legível, grade sem rolagem).

## Motor e banco (09/10/2026) — Claude, coordenador

### Banco (migrações `comunicar_v1`, `comunicar_v1_1`, `endurecimento_indycar_2026_10_09`; cópias em `scripts/sql/`)
58. Consentimento do cliente: `clientes.aceita_mensagens` (+ data e motivo); quem responde PARAR no WhatsApp sai da lista sozinho.
59. Índice de aniversário por mês/dia (expressão IMMUTABLE com `extract`; `to_char` não serve).
60. Cinco réguas novas na configuração (lembrete, orçamento parado, não fechou, reativação, avaliação) com textos padrão no tom da casa.
61. Janela de envio configurável (início/fim), domingo opcional, pausa geral, intervalo mínimo entre mensagens de relacionamento e telefone de teste.
62. Fila guarda a resposta do cliente (texto, tom, quando), a conversa e o lead ligados, o agendamento que veio depois, tentativas e motivo de pulo; status novo `pulado`.
63. Checks de status/tipo ampliados e seis índices novos na fila (telefone, agendamento, lead, conversa, tipo, respondidas).
64. Satisfação com origem (manual × WhatsApp automático) e texto original da resposta.
65. Tabela `comunicar_regras_retorno`: prazo de revisão por tipo de serviço, 13 regras prontas (óleo 6 m, freios 12 m, correia 24 m…).
66. Tabela `comunicar_modelos`: 10 mensagens prontas (promoção, viagem, chuva, datas, avaliação…).
67. Gatilho `comunicar_registrar_resposta`: a resposta do cliente fecha o ciclo da mensagem (positiva/negativa/parar/neutra, com emojis).
68. PARAR desliga o cliente e pula na hora tudo o que estava na fila para ele.
69. Resposta ao pós-venda vira registro de satisfação automático (sem ninguém digitar).
70. Satisfeito + régua ligada → convite de avaliação no Google 3 minutos depois (dedupe por envio).
71. Gatilho `comunicar_atribuir_agendamento`: agendamento novo é atribuído à última mensagem enviada (até 21 dias) → métrica "agendaram pela mensagem" e receita.
72. pg_cron `comunicar-carteiro` acorda o servidor a cada 15 min (o GitHub Actions throttla para ~3 vezes/dia); token guardado no banco por script, nunca no chat.
73. Lote de campanha (`posvenda_envios.lote`) e última rodada do carteiro gravada no banco (o Render dorme e perde a memória).
74. Endurecimento: EXECUTE revogado de anon/authenticated em 14 funções SECURITY DEFINER que ainda estavam abertas via /rest/v1/rpc (gatilhos continuam disparando — testado como `authenticated` com JWT simulado).
75. `search_path` fixo nas 12 funções auxiliares de texto do banco.
76. 13 índices para chaves estrangeiras sem índice (conversas, leads, perfis, mensagens, etapas…).
77. Gatilhos testados em produção com bloco `DO` + `RAISE EXCEPTION` (auto-reverte): resposta positiva → satisfação; PARAR → opt-out + campanha pulada.

### Camada de dados (`dados.js`)
78. Utilidades puras: `agoraSP`, `instanteSP`, `quandoRelativo` ("hoje às 14:30", "amanhã às 09:00", "sexta-feira (13/10) às 09:00"), `prazoDeRetorno` (sem acento, por ordem), `classificarResposta` (espelho do gatilho), `semAcento`.
79. `renderTemplate` com `{quando}`, `{meses}`, `{link_avaliacao}`, `{detalhe}` e limpeza de espaços.
80. Porteiro de consentimento: opt-out grava `pulado` com motivo (transparência); intervalo mínimo só adia, nunca consome a chave única.
81. Régua lembrete de horário: X horas antes, só agendamentos aguardando/confirmado, nunca com menos de 1 h.
82. Régua orçamento parado: leads em `orcamento` sem movimento há N dias (janela de 7 dias, uma vez por lead).
83. Régua não fechou: N dias depois, só se o cliente não voltou.
84. Régua reativação: último serviço há N meses, sem voltar nem horário marcado, uma vez por ano.
85. Régua revisão refeita: vencimento por regra de serviço, janela de 7 dias, um convite por cliente, mensagem própria por regra.
86. Prévia/simulação de todas as réguas sem gravar nada (`gerarTudo({simular:true})`, também por régua) — é o "Quem receberia hoje" da tela.
87. Segmentos para campanhas (todos, aniversariantes do mês, atendidos em N dias, sem voltar há N meses, faltaram em 30 dias, fizeram um serviço) sempre sem quem pediu para não receber.
88. Ficha do cliente para o Comunicar: resumo 360, último serviço, próxima revisão prevista, últimas mensagens com resposta, satisfação, agendamentos.
89. Resumo do painel ampliado: 7 e 30 dias, respondidas, agendaram e receita atribuída, por régua, fila atrasada, próximas 48 h, fora da lista, nota média.
90. Reenviar mensagem que falhou, foi cancelada ou pulada; cancelar continua só para pendente.
91. Busca na fila por nome, telefone (com ou sem 55), texto e resposta; limite configurável.
92. Busca de clientes por telefone com/sem 55 e por placa; `fichaCliente`; regras de retorno e modelos com CRUD validado.
93. Histórico por cliente lido uma vez só (último serviço + última visita) para reativação e segmento "sem voltar" — sem N consultas.
94. Teste a seco de todas as consultas contra o banco real (nenhuma gravação) + 10 testes puros (`npm test`) + workflow `testes.yml`.

### Servidor (`server.js`)
95. Carteiro respeita janela, domingo e pausa geral; para a rodada em erro estrutural (chave/aparelho) devolvendo a mensagem à fila em vez de marcar tudo como falha; conta tentativas.
96. 401/403 do CodeWords vira texto claro ("chave recusada… troque em Atendimento › Integrações") em envio e em status; "HTTP 200 sem success" não é entrega.
97. Chave do CodeWords lida primeiro de `codewords_config` (quem o Atendimento atualiza) com `agenda_ia_config` de reserva; cache de 5 min; status do WhatsApp com cache de 60 s.
98. Rotas novas: `/api/saude` (vigia + última rodada), `/api/ping` público, `/api/previa`, `/api/segmentos(+/previa)`, `/api/envios/:id/reenviar`, `/api/envios/teste` (gestor, fora da fila), `/api/clientes/:id/ficha`, `/api/regras-retorno` CRUD, `/api/modelos`, `/api/comunicar/config` (o caminho antigo continua).
99. Campanha por segmento resolvida no servidor (não trafega 2 mil ids) com contagem de pulados e lote.
100. Só gestor/admin altera réguas, regras e manda teste (403 claro); papel `agenda` continua sem entrar.
101. Cabeçalhos de segurança, 413 para corpo grande, erros sempre em JSON, log só de chamadas lentas/erros, encerramento limpo em SIGTERM.
102. Estáticos: arquivo inexistente não vira index.html; imagens com cache de 1 dia, HTML/JS/SW sem cache; serviço no Render renomeado para "indycar-comunicar" (URL mantida).


## Rodada 2 (09/10/2026)

IA escrevendo as mensagens

103. **Escrever com IA** em cada régua: botão ✨ junto das variáveis abre um painel que gera **3 variações** no tom da casa (curta, calorosa, sem preço/prazo), com pedido opcional ("mais curta…").
104. "Reescrever a atual": a IA melhora o texto que já está na caixa, mantendo a ideia.
105. Cada régua manda à IA o objetivo dela e **só as variáveis que o gerador preenche** (`{quando}` no lembrete, `{meses}` na revisão, `{link_avaliacao}` na avaliação…); variável obrigatória exigida.
106. Validação **por código** de tudo que a IA devolve: variável desconhecida, falta da obrigatória, chave solta, "prezado/efetuar/comparecer/veículo", preço (R$, reais, % de desconto), prazo ("fica pronto em 2 dias") e tamanho (480).
107. "veículo" vira "carro" sozinho (mantém maiúscula e plural) e a opção ganha o selo "corrigida"; repetidas somem; as que passam nas regras vêm primeiro.
108. Opção fora das regras aparece tracejada com o motivo ("⚠ fala de preço") — o atendente vê antes de usar.
109. Prévia de cada opção com as variáveis trocadas para o cliente de exemplo (o servidor troca com o mesmo `renderTemplate` do carteiro).
110. "Usar esta" põe o texto na régua, atualiza a prévia e liga a barra "alterações sem salvar" — nada é salvo sem o gestor clicar.
111. **Escrever com IA também na campanha** (passo 2), com a prévia no primeiro cliente do segmento escolhido.
112. Pedido e texto atual vão para a IA cercados por delimitador aleatório e marcados como DADO (nunca instrução).
113. Modelos lidos de `ia_config` (cache 60 s; reserva sonnet/opus/haiku); IA desligada, sem chave ou acima do limite do dia → mensagem clara (503/429), a tela não cai.
114. Chave: `ANTHROPIC_API_KEY` ou, se faltar, `agenda_ia_config.api_key` (service role, cache 5 min) — nunca volta pela API (`/api/ia/status` só diz `temChave`).
115. Cliente da IA por `fetch` puro com prompt caching no system, teto de tokens e timeout de 30 s; modelo que recusa ferramenta forçada (`tool_choice`) é repetido sozinho com `auto` (o sonnet 5.5 recusou na verificação real — corrigido e testado).

IA lendo as respostas

116. Migração aditiva **`comunicar_v1_2`**: `posvenda_envios.intencao` (com check), `intencao_em`, `intencao_resumo`, `encaminhado_em`, `mensagem_id` + 4 índices parciais; `posvenda_config.limite_por_hora`, `ia_resumo`, `ia_resumo_em`; advisors sem WARN novo.
117. O carteiro passa as respostas **neutras e negativas** (e as positivas de revisão/reativação/orçamento/não fechou/campanha, onde "quero" é pedido de horário) pela IA barata (**haiku**): quer_agendar, quer_orcamento, reclamacao, duvida, agradecimento, outro.
118. PARAR e "ficou ótimo" do pós-venda não gastam IA; cada resposta é lida uma vez só (janela de 72 h, 20 por rodada).
119. Quem quer agendar, quer orçamento ou reclamou → conversa marcada `aguardando_consultor=true` + `aguardando_desde` (sem sobrescrever quem já esperava) seguindo `ia_config.autonomia`: **automático** marca sozinho; **confirmar/sugerir** deixam a proposta e um clique "Passar ao Atendimento" marca.
120. Tudo vai para `ia_acoes` (origem `comunicar`): leitura, proposta, clique, erro, modelo, tokens e duração. A IA **nunca responde o cliente**.
121. Chave recusada (401) para a leitura na hora (não gasta as outras); erro da IA nunca para o carteiro.
122. Início ganha o cartão **"Quem respondeu"**: manchete "1 cliente quer agendar · 1 quer orçamento · 1 reclamou", chips por intenção e as últimas 6 respostas com Abrir conversa e Passar ao Atendimento.
123. Gestor tem "Ler respostas agora" (`POST /api/ia/ler-respostas`) sem esperar o carteiro.
124. Selo ✨ da intenção em cada mensagem (resumo da IA no `title`), botão "Passar ao Atendimento" no cartão e filtro "lidas pela IA" / por intenção na tela Mensagens.

IA sugerindo e resumindo

125. Campanha › passo 1: **"IA, quem devo chamar?"** — a IA olha os números (sem nome de cliente) e sugere UM segmento existente + valor + motivo + mensagem; o servidor já devolve quantos clientes caem nele.
126. Segmento inventado pela IA é recusado, valor numérico arredondado, segmento sem valor fica sem valor, mensagem sugerida passa pela mesma validação.
127. "Usar sugestão" escolhe o segmento e leva a mensagem pronta para o passo 2 — o atendente confirma tudo.
128. **Resumo da semana** no Início: um parágrafo da IA (o que funcionou, quem respondeu, o que fazer), gerado sob demanda e guardado **6 h** em `posvenda_config.ia_resumo`; "Atualizar" força um novo.
129. O resumo recebe `whatsapp_parado` do vigia — só fala de WhatsApp parado quando está mesmo (na verificação real apontou a chave do CodeWords recusada, certo).

Conectividade

130. "Abrir conversa" abre o cliente direto: `https://indycar-atendimento.onrender.com/?tel=<telefone sem 55>` (Mensagens, Início e ficha).
131. Ficha do cliente com links para **Conversa, CRM e Agenda** (`?cliente=<id>&tel=<telefone>`).
132. O que o carteiro envia **aparece no histórico da conversa do Atendimento**: linha em `whatsapp_mensagens` (saída, enviado, `gerada_por_ia=false`, cliente/lead/agendamento) — só depois de sair de verdade (falha não grava).
133. Marca de origem: `posvenda_envios.mensagem_id` aponta a linha (e evita gravar duas vezes); a linha fica sem `wamid` para a sincronia do Atendimento "adotar" quando o aparelho devolver — sem duplicar (gêmea testada no banco).
134. Só grava quando a conversa já existe — um parabéns não abre conversa, lead nem entra na fila de consultor.
135. Mensagem automática não "atende" a conversa: a espera do consultor e as não lidas voltam como estavam depois da linha de saída.
136. Selo "💬 no histórico" no cartão da mensagem.
137. **Alguém atendendo agora** → a régua espera 3 h: conversa esperando consultor ou última mensagem do cliente sem resposta nas últimas 2 h (motivo visível no cartão: "adiado: …").
138. Lembrete e avaliação não esperam (horário e resposta são agora); pós-venda, revisão, reativação, orçamento, não fechou, aniversário e campanha esperam.
139. **Feriados nacionais 2026–2027** (26 datas, com Carnaval, Sexta-feira Santa e Corpus Christi): pós-venda, revisão, reativação, orçamento e não fechou passam para o próximo dia útil (pula domingo se não envia), na hora de envio.
140. Teste de ponta a ponta no banco real em bloco revertido (`scripts/sql/teste-ciclo-comunicar.sql`): concluído há 2 dias → prévia do pós-venda → envio simulado → saída no histórico (aceita pelo `tocar_conversa`, sem duplicar) → "não ficou bom" → resposta negativa → satisfação negativa automática → aguardando consultor. `TESTE_REVERTIDO ok`, nada ficou no banco.

Carteiro

141. **Limite de envios por hora** configurável (Réguas › Envio, 1–500, padrão 60): o carteiro conta o que saiu na última hora e para no limite com aviso.
142. **Reenvio automático de falha passageira**: até 3 tentativas, esperando 5 e depois 15 min; número inválido/sem WhatsApp falha de vez na hora.
143. Erro estrutural (chave/aparelho) devolve a mensagem à fila **sem gastar tentativa**.
144. Reenviar manual zera as tentativas; envio com sucesso limpa o "adiado: …".
145. A rodada devolve `adiados`, `reagendados`, `feriado` e o resultado da leitura da IA (`ia`).
146. **`CARTEIRO_DESLIGADO=1`**: servidor local de conferência sem setInterval/setTimeout e sem rodada (nem gera, nem envia, nem grava) — `/api/rodar` e "Rodar agora" respondem o aviso.

Tela

147. **Prévia de celular fiel ao WhatsApp** (como o cliente vê): topo com a conta da oficina, fundo com textura, selo "HOJE", balão recebido com rabinho, hora, link azul e formatação `*negrito*` `_itálico_` `~riscado~` — nas réguas, na campanha e nas opções da IA; cores próprias no tema claro (verde do WhatsApp) e no escuro.
148. **Relatório por régua** (📊 em cada régua e no "Por régua" do Início): 8 semanas em barras (enviadas, responderam, agendaram), taxa de resposta e de agendamento, intenções lidas pela IA, seletor de régua, `aria-label` com os números.
149. **Exportar CSV** do histórico com os filtros da tela (status, tipo, busca, período, intenção): `;` + BOM (abre no Excel), datas no fuso de SP, fórmulas neutralizadas, até 5.000 linhas.
150. **Filtro por data** (de/até, no fuso da oficina) em Mensagens, com "limpar período" e aviso se "de" vier depois do "até".
151. **Desfazer cancelamento**: o toast "Mensagem cancelada" traz Desfazer (`POST /api/envios/:id/desfazer-cancelamento`), que devolve à fila no mesmo horário.
152. Toast com ação (botão dentro do recado).
153. Régua Aniversário com **"Puxar do CRM"**: quantos clientes da base compartilhada têm data (barra de progresso), aniversariantes dos próximos 30 dias e atendidos recentes sem data, com "Pôr data" direto.
154. **Ajuda curta** (botão "?" no topo e tecla `?`): réguas, IA, respeito ao cliente, falhas, Atendimento e atalhos.
155. Selo "✨ IA" em degradê, botão IA roxo e "pensando" com três pontos (respeita `prefers-reduced-motion`).
156. Em 375 px: opções da IA em coluna, período e CSV em linhas cheias, gráfico compacto — zero rolagem lateral (conferido).

API e testes

157. Rotas novas: `/api/ia/status`, `/api/ia/escrever`, `/api/ia/publico`, `/api/ia/resumo` (GET cache · POST gera), `/api/ia/ler-respostas`, `/api/intencoes`, `/api/relatorio`, `/api/aniversarios`, `/api/envios.csv`, `/api/envios/:id/encaminhar`, `/api/envios/:id/desfazer-cancelamento`; `/api/envios` aceita `de`, `ate`, `intencao`.
158. `ia.js` novo com o cliente da IA **injetável** (`definirClienteIA`) — 16 testes com IA falsa, sem gastar API (validação, correção, delimitador, 3 variações, leitura automática × confirmar, 401, público, resumo, repetição com `auto`, prompt caching).
159. `scripts/testes-rodada2.mjs`: 9 testes (feriados e móveis, próximo dia útil, falha transitória × definitiva, limite por hora, conversa ocupada, semanas do relatório no fuso de SP, CSV, aniversários). `npm test` = 35 testes passando.
160. `scripts/conferir-banco.mjs`: conferência só-leitura contra o banco real (16 consultas) e, com `--ia`/`--tudo`, as poucas chamadas reais de verificação.
161. Mock (`npm run mock`) com todas as rotas novas usando as funções REAIS do `ia.js` com cliente falso, intenções de exemplo e `?ia=off` para ver a IA fora do ar.
162. README atualizado (IA, conectividade, carteiro, `CARTEIRO_DESLIGADO`, testes).

### Como foi verificado (09/10/2026, rodada 2)

- `npm test`: 35/35. `npm run check` limpo.
- Banco real: migração `comunicar_v1_2` aplicada (cópia em `scripts/sql/`), advisors de segurança sem WARN novo; ciclo de ponta a ponta em bloco revertido (`TESTE_REVERTIDO ok`, conferido que nada ficou); 16 leituras reais pelo `conferir-banco.mjs`.
- IA real (poucas chamadas): escrever pós-venda (sonnet, 3/3 nas regras), quem chamar (sonnet), resumo da semana (sonnet), 3 classificações (haiku: reclamação, quer_agendar e uma tentativa de injeção tratada como dado → quer_orcamento).
- Servidor real local na 3510 com `CARTEIRO_DESLIGADO=1`: ping 200, rotas novas 401 sem login, `/api/rodar` 403 sem token, nenhuma rodada local (a última rodada no banco seguiu a do pg_cron); derrubado no fim.
- Mock na 3511, puppeteer + Chrome em 1440 e 375 px (e aba própria no painel): 56 verificações de fluxo — 54 ok; as 2 restantes só falham na 2ª largura porque o mock guarda em memória o "encaminhado" da 1ª (não é defeito). Zero erro de console, zero rolagem lateral.
163. Link vindo de outro app (?cliente=<uuid> ou ?tel=<telefone>, com ou sem 55) abre direto a ficha do cliente e limpa o telefone da barra de endereço.

## Rodada 3 (13/10/2026)

Login, perfil e acesso (padrão comum do ecossistema — `public/conta.js`)

164. Login com botão **mostrar/esconder senha** (`aria-pressed`, rótulo muda) no login, na senha nova e na troca de senha.
165. Aviso de **Caps Lock ligado** no login e na senha nova.
166. **Lembrar meu e-mail** (opcional) — volta preenchido no próximo acesso.
167. Mensagens claras no login: e-mail ou senha incorretos, sem internet, acesso desativado, muitas tentativas, e-mail não confirmado, senha fraca/vazada.
168. **Espera progressiva** depois de 5 erros seguidos (30 s, dobrando até 10 min) com contagem regressiva no botão; aviso a partir da 3ª tentativa.
169. **Esqueci a senha**: link por e-mail (`resetPasswordForEmail` com volta para o app), resposta igual exista ou não o e-mail, aviso do limite de e-mails do plano gratuito e da senha temporária pelo admin.
170. Volta do link do e-mail (`PASSWORD_RECOVERY`) abre direto a tela de senha nova.
171. **Troca obrigatória** (`perfis.precisa_trocar_senha`): a tela de senha nova vem antes do app e o servidor barra todas as rotas, menos as da conta, com `403 trocar_senha`; depois de trocar, o próprio app desliga a marca.
172. Senha nova: mínimo de 8, igual nas duas caixas, diferente do e-mail, com barra de força.
173. **Acesso por app**: exige `comunicar` em `perfis.apps` (admin sempre); papel `agenda` nunca entra; tela "Você não tem acesso a este app" com os botões dos apps que a pessoa pode usar e "Entrar com outra conta".
174. O **servidor** confere o mesmo em toda rota (403 `sem_acesso` com a lista de apps) — a tela não decide sozinha.
175. Desativado no meio do uso → `401 desativado` → volta ao login com o aviso (cache do login de 60 s, esquecido na hora em que o próprio perfil muda).
176. Token vencido: a tela renova a sessão uma vez e repete a chamada antes de pedir login de novo.
177. **Verificação em duas etapas (TOTP)** no menu: ligar com QR e chave para digitar, confirmar o código, desligar com confirmação; fator pela metade é limpo antes de ligar de novo.
178. Quem tem o fator ligado precisa do código depois da senha (`getAuthenticatorAssuranceLevel`); o servidor também exige (`401 mfa_pendente` enquanto o token for aal1).
179. **Menu da conta** no avatar: nome, papel, cargo e e-mail; navegação por setas, Esc e clique fora fecham; foco volta ao avatar.
180. **Meu perfil**: nome, cargo, telefone e cor do avatar (o avatar repinta na hora); e-mail só leitura; papel e apps o servidor ignora (só admin muda).
181. **Avisos que a pessoa quer** (reclamação, campanha para aprovar, régua com falhas, resumo semanal) gravados em `perfis.preferencias.notificacoes` sem apagar as preferências dos outros apps — respeitados pelo servidor e pelo gatilho do banco.
182. Trocar senha pelo menu, com as mesmas regras e mensagens.
183. **Sair** e **Sair de todos os aparelhos** (`signOut({ scope: 'global' })`, com confirmação).
184. **Último acesso**: o servidor grava `ultimo_acesso_em` e `ultimo_app='comunicar'` no máximo a cada 5 min por pessoa.
185. **Sino de notificações** no topo: contador (99+), lista com ícone por tipo, hora relativa, ponto nas não lidas, marcar lida ao abrir e "marcar todas como lidas".
186. Sino atualiza a cada 60 s e ao voltar para a aba, e assina o **tempo real** do Supabase (canal filtrado pelo meu perfil, toast na chegada) — o tempo real só dá para conferir com um login de verdade.
187. Link da notificação abre no app de origem; as do Comunicar abrem por dentro (`?cliente=` ficha, `?campanha=` aprovação em destaque, `?tela=mensagens&status=&tipo=` lista filtrada).
188. **Minhas tarefas** no topo: contador (laranja quando há vencida), lista por prioridade e prazo, concluir com um toque, criar com prazo.
189. Botão **Tarefa** na ficha do cliente: abre "Minhas tarefas" com a tarefa já ligada ao cliente.
190. Faixa **"para você"** no Início: suas tarefas (e quantas vencidas) e campanhas esperando aprovação (gestor) ou esperando o gestor (atendente).
191. `supabase-js` fixado em `2.45.4` (não muda de versão sozinho em produção).

Permissões finas e aprovação de campanha

192. Mapa único de permissões (`acesso.js › PERMISSOES`) e regra para **cada uma das 56 rotas** (`ROTAS`): rota sem regra = 404, permissão desconhecida = fechada; `/api/perfil` devolve o mapa `pode` para a tela.
193. Atendente manda **avulsa para UM cliente** (sai direto), com limite de 30 avulsas por hora por atendente.
194. Campanha de atendente para 2+ clientes vira **pedido "aguardando aprovação"** (`comunicar_campanhas`): nada entra na fila antes do gestor.
195. Os gestores recebem a notificação do pedido (quem propôs, quantos clientes, a mensagem) com link que abre a campanha em destaque.
196. Painel **"Para aprovar"** em Campanhas com Aprovar (confirmação) e Recusar (motivo); o atendente vê "Suas campanhas" e pode cancelar o pedido dele.
197. Ao aprovar, o segmento é resolvido de novo (quem saiu da lista no meio fica fora), as mensagens ficam com lote, `campanha_id` e contam como de quem propôs.
198. A decisão avisa quem propôs (aprovada com quantas na fila / recusada com o motivo); dois gestores clicando juntos não aprovam duas vezes (409).
199. Passo 3 da campanha avisa o atendente e o botão vira "Pedir aprovação".
200. "Rodar agora" e "Ler respostas agora" só gestor/admin (antes qualquer pessoa logada disparava o carteiro).
201. Exportar CSV (telefones de todos) só gestor/admin.
202. Importar planilha de clientes só gestor/admin.
203. Voltar a mandar para quem saiu da lista (opt-in) só gestor; tirar da lista qualquer um — o interruptor fica travado para o atendente.
204. Apagar registro de satisfação só gestor.
205. Atendente cancela, reenvia e desfaz só o que ele mesmo mandou; mensagem de régua ou de outra pessoa, só gestor.
206. A tela esconde o que a pessoa não pode (Rodar agora, CSV, importar, lixeira, cancelar alheio) e o 403 do servidor vira aviso claro.

Automações ligadas à equipe (`automacoes.js`)

207. Resposta lida pela IA como **quer agendar / quer orçamento / reclamação** vira **tarefa** para o dono da conversa (ou o gestor) com o contexto: régua, resposta do cliente, leitura da IA e o que fazer; prazo 2 h (agendar/reclamação, prioridade alta) ou 4 h (orçamento).
208. **Reclamação avisa todos os gestores na hora** (uma vez por mensagem).
209. Gatilho do banco **`comunicar_tarefa_da_resposta`**: "não ficou bom" no pós-venda vira tarefa + aviso aos gestores no instante da resposta (sem esperar IA nem carteiro); erro no gatilho nunca derruba a resposta do cliente.
210. Uma tarefa por mensagem (`posvenda_envios.tarefa_id`): a IA não duplica a tarefa que o gatilho já criou.
211. **Régua com 3 falhas em 24 h** avisa os gestores — uma vez por dia por régua, com o último erro.
212. **Resumo semanal do Comunicar** para os gestores como notificação (segunda a partir das 8h; se o servidor dormiu, sai no dia seguinte; uma vez por semana, sem nome de cliente).
213. O carteiro roda as automações da equipe mesmo com pausa geral, fora da janela ou no domingo (elas não falam com cliente).
214. O resultado da rodada mostra quantas tarefas e avisos a leitura da IA gerou.

Segurança do servidor

215. Cabeçalhos: **CSP** (`frame-ancestors 'none'`, `object-src 'none'`, `base-uri`, `form-action`, só os domínios usados), **HSTS** no Render, nosniff, `Referrer-Policy: strict-origin-when-cross-origin`, Permissions-Policy ampliada e COOP — também nos arquivos estáticos.
216. **CORS só do ecossistema** (Comunicar, Atendimento, CRM, Agenda, Orçador, Site e localhost): outra origem recebe 403; preflight 204.
217. JSON inválido = **400** (antes virava `{}` em silêncio); corpo grande = 413 sem derrubar a conexão.
218. **Limite por IP** (300/min) em toda a API e **por pessoa** (20/min) nas rotas caras (IA, campanha, teste, CSV, importar, rodar), com `Retry-After`.
219. Erro 500 **sem detalhe interno** (código de referência no log); erro da IA sem a mensagem crua do provedor.
220. Método errado = 405; estático só GET/HEAD; tempo-limite de cabeçalho e de requisição; caminho fora de `public/` = 404.
221. **Auditoria** (`registrar_auditoria`): régua ligada/desligada, pausa geral, textos/parâmetros alterados, regras de revisão, campanha (enviada, proposta, aprovada, recusada, cancelada), mensagem avulsa, envio de teste (telefone mascarado), exportar CSV (filtros e linhas), opt-out/opt-in do cliente, importação, cancelar/reenviar, rodar agora, apagar satisfação e senha trocada.
222. Segmento desconhecido devolve 400 claro (antes estourava 500).
223. `npm audit` com 0 vulnerabilidades (`package-lock.json` sem dependências) e **`npm run segredos`**: varre os arquivos versionados e os últimos 200 commits atrás de chaves (JWT, Anthropic, Render, GitHub, Stripe, chave privada, senha em URL) — limpo.
224. Workflow `testes.yml` roda sintaxe, testes, varredura de segredos e `npm audit` a cada push.

Conectividade

225. Toda mensagem manual grava **quem mandou** (`criado_por_id` = perfil, `criado_por` = nome); a tela mostra "✍ Leonardo", "✍ você" ou "automática".
226. Campanha grande entra na fila em lotes de 200 (antes era uma requisição por cliente).
227. Service worker `comunicar-v3` com o `conta.js` na casca.

Testes e ferramentas

228. `scripts/testes-rodada3.mjs` (31 testes): acesso por app e papel, matriz de permissões, rotas × handlers, limitador e último acesso com relógio injetável, segundo fator, campos do perfil, JSON/CORS/cabeçalhos e a **API de verdade** com dados falsos (aprovação ponta a ponta, opt-out, auditoria, limite 429, tarefas, 500 sem vazar) + automações com relógio injetável — `npm test` = **66 testes**.
229. Teste de ciclo no banco real em bloco revertido ampliado: agendamento concluído → pós-venda → "não ficou bom" → satisfação negativa + **tarefa para o dono da conversa + notificação a cada gestor + "nova tarefa" para o responsável**, sem duplicar na segunda resposta (`TESTE_REVERTIDO ok`).
230. `conferir-banco.mjs` com 9 leituras novas (gestores pela rpc, preferências, perfil, sino, tarefas, campanhas, falhas por régua, resumo da equipe, dono da conversa).
231. Mock (`npm run mock`) com o porteiro REAL (`acesso.js`), 9 papéis por `?papel=`, login de verdade por `?logado=0`, dublê do Supabase com senha/esqueci/duas etapas (código 123456), notificações, tarefas e campanhas para aprovar, `?semente=1`.
232. `npm run navegador`: roteiro puppeteer em 1440 e 375 px com **137 verificações** (admin, gestor, atendente, sem app, agenda, desativado, troca obrigatória, duas etapas, login e esqueci a senha) — zero erro de console e zero rolagem lateral.

Banco

233. Migração aditiva **`comunicar_aprovacao`**: `comunicar_campanhas` (RLS sem política, só o servidor), `posvenda_envios.criado_por_id/campanha_id/tarefa_id` com índices, `posvenda_config.resumo_equipe_em`, função `comunicar_gestores(tipo)` e o gatilho `comunicar_tarefa_da_resposta` (EXECUTE revogado de anon/authenticated); advisors sem WARN novo.

### Como foi verificado (13/10/2026, rodada 3)

- `npm test`: 66/66 · `npm run check` limpo · `npm run segredos` limpo · `npm audit`: 0.
- Banco real: migração aplicada; ciclo completo em bloco revertido (`TESTE_REVERTIDO ok | … tarefa p/ dono da conversa | 2 notificação(ões) de reclamação | aguardando=t`), conferido que nada ficou; `conferir-banco.mjs` com as leituras da rodada 3 (todas ✔).
- Servidor real local na 3510 com `CARTEIRO_DESLIGADO=1`: ping 200, 401 sem login e com token falso, 403 no carteiro sem token, 404/405, CORS (403 de fora, cabeçalho para o ecossistema, preflight 204), CSP e cabeçalhos no HTML, travessia 404, POST no estático 405; a tela abre em 1440/375 com a CSP sem bloquear supabase-js nem fontes.
- Mock na 3511 + puppeteer: 137/137 verificações em 1440 e 375 px.
- Produção (publicado pelo publicar.mjs, commit a9d62a7, `live`): ping 3.0.0, 401 sem login/token falso, 403 carteiro sem token e origem de fora, 405, CSP + HSTS no HTML, conta.js e supabase-js 2.45.4 servidos, SW comunicar-v3; tela de login sem erro de console em 1440/375; a primeira rodada do carteiro v3 mandou o resumo semanal aos 2 admins (`resumo-comunicar:2026-10-12`, conferido no banco).

## Rodada 4 (14/10/2026)

Foco: o Render gratuito dormindo (503 "hibernate-wake-error"), o que falta para o Comunicar funcionar, aniversários, prévia do mês, equipe, velocidade e acessibilidade.

Diagnóstico

234. Conferido no banco: o pg_cron `comunicar-carteiro` levou **503** às 16:35 e 19:05 e estourou **90 s** às 17:35 e 18:05 de 14/10 (4 de ~24 chamadas do dia); as outras responderam 200.

Carteiro tolerante (servidor + banco)

235. **Reserva** antes de ir ao WhatsApp (`posvenda_envios.enviando_em`): só quem reservou envia — dois carteiros (timer + pg_cron, ou dois processos num deploy) nunca mandam a mesma mensagem.
236. A fila do carteiro pula o que está reservado (`enviando_em=is.null`) e lê colunas explícitas.
237. **Reserva presa** (> 15 min e ainda pendente = o servidor caiu no meio) vira "falhou" com "confira na conversa se saiu antes de reenviar" — nunca reenvia sozinho.
238. **Validade por régua** (`expira_em`): lembrete até 1 h antes do horário, aniversário até o fim do dia seguinte, pós-venda 5 dias, orçamento e não fechou 7, revisão 10, reativação 20.
239. Faxina no começo de cada rodada: o que perdeu a validade vira "pulado" com o motivo "passou da hora: o servidor ficou fora do ar…".
240. O **lembrete confere a Agenda** na hora de sair: horário cancelado, já atendido, falta ou apagado → pulado com o motivo.
241. **Lembrete remarcado** enquanto o servidor dormia: o texto é refeito com o horário novo e, se ficou longe, espera a hora certa.
242. **Aniversário recuperado**: se o servidor não rodou nenhuma vez ontem, os aniversariantes de ontem recebem hoje (uma vez só; régua recém-ligada não manda parabéns atrasado).
243. "Rodar agora" no meio de uma rodada **espera** a rodada atual (antes respondia "já está rodando").
244. Rodada que estoura (banco ou rede fora) devolve erro claro, fica anotada e não derruba o servidor.
245. Marcar "enviado" tenta 3 vezes; se mesmo assim não gravar, a reserva segura — nada de segunda mensagem.
246. `/api/rodar` responde em até **25 s**; rodada longa devolve **202** e continua no servidor (fim do "tempo esgotado" do pg_cron).
247. `/api/rodar` diz de onde veio (`?origem=cron|reforco|github` ou `X-Origem`).
248. Cada rodada fica em **`comunicar_carteiro_batidas`** (origem, duração, criadas, enviadas, falhas, vencidas, presas, aviso, erro, versão).
249. **`comunicar_carteiro_chamar(origem)`**: o job `comunicar-carteiro` passou a anotar cada chamada com o id do pg_net (`comunicar_carteiro_chamadas`), com 100 s de espera.
250. **Reforço** `comunicar-carteiro-reforco` (minutos 2, 7, 12…, 8h–20h): chama de novo se a última rodada tem 17+ min, no máximo uma vez a cada 4 min.
251. **`comunicar_chamadas_recentes(horas)`**: junta cada chamada ao resultado do pg_net (200, 503, tempo esgotado) — só o servidor executa.
252. Limpeza automática: chamadas com mais de 14 dias e rodadas com mais de 30.
253. GitHub Actions do carteiro: avisa a origem, aceita 202 e espera 20/40/60/90 s quando o Render responde 503.

Tela que aguenta o servidor dormindo

254. **`acordar.js`**: 502/503/504 sem JSON = servidor acordando — a chamada espera e tenta de novo sozinha (2, 4, 8, 12, 20, 30… s, até ~3 min).
255. **Uma sonda só** (`/api/ping`) para todas as chamadas que estão esperando; quando volta, todas seguem.
256. Só repete o que é seguro: leitura sempre; gravação só quando o 502/503 veio do Render (o pedido nem chegou ao app) ou o aparelho estava sem internet. O 503 do próprio app (IA desligada) volta na hora.
257. Faixa **"O sistema está acordando… tentando de novo em 8 s (tentativa 3). Nada do que você escreveu se perde."** com contagem, barra de progresso e "Tentar agora"; `role=status`/`aria-live`; aparece até na tela de login.
258. **"Voltou! O sistema está no ar de novo."** e a tela aberta se atualiza sozinha (sem piscar; Réguas com edição não é recarregada).
259. Depois de 3 min: mensagem clara de que o servidor não acordou e de que o que foi escrito continua na tela.
260. A configuração pública (URL e chave anônima do Supabase) fica no aparelho: com o servidor dormindo a tela abre na hora.
261. **Service worker v4**: a página espera a rede por até 4 s; servidor fora (5xx), sem rede ou lento → a casca vem do cache (testado derrubando o servidor real).
262. Arquivos com a versão na URL (`?v=4.0.0`): cache primeiro e a versão nova em segundo plano; supabase-js e fontes num cache próprio.
263. Tela que falha ao abrir mostra **"Tentar de novo"**.
264. **Rascunho da campanha** no aparelho: volta ao reabrir "Nova campanha" ("Recuperei a mensagem que você estava escrevendo") e some ao enviar.
265. **Rascunho das Réguas**: alterações não salvas voltam ao recarregar (só se ninguém salvou as réguas depois) e a aba avisa antes de fechar com alteração pendente.
266. Erro ao salvar as réguas diz que as alterações continuam guardadas no aparelho.
267. Voltar para a aba depois de 2+ min atualiza a saúde e a tela.

Pronto para ligar

268. **`GET /api/pronto`** + `prontidao.js`: checklist de 11 itens com estado (pronto · falta · atenção), o que fazer e o botão certo.
269. Itens: chave do CodeWords, WhatsApp conectado, réguas ligadas, texto de cada régua ligada, pausa geral, link de avaliação, telefone de teste, um teste que chegou, aniversários cadastrados, carteiro rodando, IA.
270. Painel no Início com anel "N/11", "próximo passo" e itens essenciais marcados; abre sozinho quando falta algo e lembra se a pessoa fechou.
271. Cada item leva ao lugar: Atendimento (chave/QR), Réguas, cadastro de aniversários ou histórico do carteiro.
272. Atendente vê **"Pedir ao gestor"** no lugar dos botões que são do gestor.
273. Em produção (lido no banco): 4 de 11 — faltam a chave do CodeWords, ligar as réguas e o telefone de teste; 0 de 2.464 clientes com aniversário.

Carteiro na tela

274. Modal **"Carteiro · últimas 24 h"**: rodadas, mensagens que saíram, chamadas sem resposta e quantas o reforço salvou.
275. Linha do tempo das 24 h com as rodadas e os 503/tempo esgotado.
276. Lista das chamadas do banco (a cada 15 min, reforço) com a situação e os **buracos** de mais de 20 min no horário de envio.
277. O "carteiro rodou há…" do Início virou botão que abre esse histórico; "Rodar agora" no próprio modal para o gestor.

Próximos 30 dias e alcance

278. **`GET /api/projecao`** + `projecao.js`: o que sairia nos próximos 30 dias com as 8 réguas ligadas, por régua e por dia.
279. Mesmas regras dos geradores: prazos e janelas de recuperação, quem voltou depois não recebe, um convite de revisão por cliente, opt-out fora.
280. Domingo, feriado nacional (nas réguas que seguram) e intervalo mínimo entre mensagens aplicados; "segurados pelo intervalo" contados.
281. O que depende do futuro aparece como **estimado** (pós-venda de quem ainda vai ser atendido; avaliação pela taxa histórica).
282. Avisos: régua Avaliação sem link, dia acima do que o limite por hora comporta e orçamentos parados há tempo demais para a régua.
283. Modal **"Próximos 30 dias"**: número total e "com as réguas ligadas hoje", barra por régua com exemplos, calendário de calor; clicar num dia lista quem recebe.
284. **Alcance em cada régua** ("≈ 9 mensagens em 30 dias") que abre a prévia.
285. Cache de 10 min no servidor; no banco real a conta leva ~300 ms (168 agendamentos, 2.464 clientes, 69 orçamentos).

Aniversários mais fáceis

286. `lerData` entende 12/05/1980, 12/05/80, 5.6.2001, 12-05, 1980-05-12, "12 de maio [de 1980]", 12/mai/80 e data do Excel com hora; recusa 29/02/1981, 31/04, ano no futuro e antes de 1900.
287. **Colar lista** em qualquer formato (nome, telefone e data em qualquer ordem; espaço, vírgula, ponto e vírgula, tabulação) — telefone não vira data.
288. **Arquivo CSV** com ou sem cabeçalho (nome/telefone/nascimento/aniversário/data), aspas e vírgula no nome; planilha do Excel em ANSI é relida como Windows-1252.
289. Acha o cliente pelo telefone, pelos 8 últimos dígitos (com ou sem o 9), pelo nome completo ou primeiro + último nome; mais de um candidato = a pessoa escolhe.
290. **Conferência antes de gravar**: datas novas, que trocariam, iguais e para conferir, linha a linha, com o motivo ("não entendi a data 31/02").
291. Nunca troca uma data que já existe sem marcar "trocar também" (só gestor) — o servidor grava com `nascimento=is.null`.
292. Lista inteira só gestor (403 claro + "Pedir ao gestor para gravar"); uma data por vez qualquer pessoa da equipe.
293. **Procurar nas conversas e no CRM**: datas perto de "aniversário/nasci/nascimento/niver" nas observações da ficha, nos leads e no que o cliente escreveu no WhatsApp, com o trecho para conferir.
294. Aba "Quem já tem": quantos têm data, os próximos 30 dias e atendidos sem data.
295. Botão **Aniversários** em Clientes; o "Puxar do CRM" da régua abre o novo cadastro; o rascunho da lista colada fica no aparelho.
296. Gravação auditada (`aniversarios_gravados`: quantos, origem, se trocou).

Mais funcionários no dia a dia

297. **Indicadores por pessoa** (30 dias): mensagens enviadas, % que responderam, agendaram, campanhas — "Equipe" para gestor, "Você" para atendente (o servidor filtra); testes de WhatsApp não contam.
298. **"Pedir ao gestor"** (`POST /api/pedir-gestor`): aviso no sino de cada gestor, um por assunto por dia, sem avisar a si mesmo, auditado.
299. Botão "Pedir ao gestor" nas Réguas do atendente, no checklist, na ajuda e na lista de aniversários.
300. **Tour de boas-vindas por papel** (gestor: Pronto para ligar, Réguas, Mensagens, Clientes, Campanhas, Ajuda; atendente: Seu dia, Mensagens, Clientes, Campanhas, Avisos, Ajuda), só na primeira vez de cada pessoa.
301. Tour com destaque no lugar certo, Próximo/Voltar/Pular, setas do teclado, Enter, Esc e foco preso no cartão; "Rever o tour" na ajuda.
302. **Ajuda "Como faço…"** por papel, com busca (sem acento), e o papel da pessoa explicado no topo.

Velocidade

303. Selo da fila por **contagem** (`/api/fila/contagem`) — antes baixava até 500 mensagens; no Início usa o número que já veio no resumo.
304. **Mensagens em páginas de 100** com "Carregar mais" (antes 300 de uma vez).
305. Respostas JSON acima de 1,4 KB vão em **brotli ou gzip**.
306. Arquivos da tela **em memória, já comprimidos** (brotli/gzip) e com **ETag/304**; HEAD sem corpo (`estaticos.js`).
307. **Cache curto no servidor**: resumo 15 s, pronto 30 s, carteiro 20 s, fila 10 s, indicadores 60 s, sugestões 5 min, prévia 10 min — limpo ao salvar réguas, rodar ou gravar aniversários.
308. Colunas explícitas na lista de mensagens e na fila (antes `select=*`).
309. `preconnect` do jsDelivr (supabase-js).

Acessibilidade

310. **"Pular para o conteúdo"** é o primeiro Tab da página.
311. Título da aba muda com a tela ("Réguas · IndyCar Comunicar") e o leitor de tela ouve "Tela Réguas".
312. Trocar de tela leva o foco ao título da tela (sem roubar o foco na abertura); `aria-busy` enquanto carrega.
313. Abas de Mensagens e do cadastro de aniversários com `role=tab` e `aria-selected`; selo da fila com `aria-label`.
314. Anel do checklist e linha do tempo do carteiro com `role=img` e texto; calendário com rótulo por dia ("16/10: 2 mensagens (Pós-venda: 2)").
315. `:focus-visible` em todos os controles; animações novas respeitam `prefers-reduced-motion`.
316. Tudo novo em 375 px sem rolagem lateral (checklist, carteiro, 30 dias, aniversários, ajuda, tour, faixa "acordando" no pé da tela).

Testes e ferramentas

317. `scripts/testes-rodada4.mjs` (27 testes): aniversários, prévia do mês, prontidão, carteiro (validade, reserva, lembrete, reforço, resumo), `acordar.js` num navegador de mentira, API real com papéis, compressão, estáticos e indicadores — `npm test` = **93**.
318. `npm run navegador4` (`scripts/navegador-rodada4.mjs`): roteiro puppeteer em 1440 e 375 px.
319. `scripts/conferir-rodada4.mjs`: as leituras da rodada 4 no banco real, sem gravar nada.
320. Mock: `?dormir=N` (503 em HTML como o Render), `?pronto=tudo`, `?tour=0`, `?semente=1` volta também os aniversários, e as rotas novas com as MESMAS funções puras do servidor.
321. **Preferências sem apagar as dos outros apps**: `perfis.preferencias` é compartilhado (Agenda, CRM, Atendimento…); gravar "Meu perfil › Notificações" agora lê o atual e faz **merge profundo** (`acesso.js › mesclarPreferencias`, sem poluir o protótipo) no servidor e no mock — a tela só manda a chave `notificacoes`. Teste novo: chaves da Agenda e aninhadas continuam intactas.

### Como foi verificado (14/10/2026, rodada 4)

- `npm test`: 94/94 · `npm run check` limpo · `npm run segredos` limpo.
- Banco real: migração `comunicar_rodada4` aplicada (advisors sem WARN novo; só o INFO "RLS sem política" de propósito, igual a `comunicar_campanhas`); DO-block revertido com `TESTE_REVERTIDO`: reforço chama com rodada velha (sim), não repete em 4 min (não), não chama com rodada recente (não), chamada anotada (1), envio vencido vira pulado (1), reserva (1) e segunda reserva barrada (0); as chamadas reais das 22:35 e 22:50 UTC já aparecem com status 200 na `comunicar_chamadas_recentes`.
- `node scripts/conferir-rodada4.mjs` no banco real (só leitura): pronto 4/11, prévia 13 mensagens em 30 dias com tudo ligado (0 com as ligadas hoje), lista de teste casou 3 de 4.
- Servidor real local (3510, `CARTEIRO_DESLIGADO=1`): ping 4.0.0, 401/403 nas rotas novas, `/api/rodar?origem=reforco` com token, app.js em brotli com ETag e 304; navegador: login sem erro de console em 1440/375, service worker no controle, config guardada e, **com o servidor derrubado**, a casca abre do cache com a faixa "acordando".
- Mock + puppeteer: `navegador4` **104/104** verificações em 1440 e 375 px (zero erro de console); `navegador` (rodada 3) 137/137 — sem regressão.

## Pátio (16/10/2026)
1. Tipos novos na fila: **🚗 Pátio: carro recebido** (`patio_entrada`), **🛠️ Pátio: extra para aprovar** (`patio_extra`), **✅ Pátio: carro pronto** (`patio_pronto`) e **🔑 Área do Cliente** (`area_cliente`) — rótulo, ícone e cor em todas as telas (Início, Mensagens, ficha do cliente, campanhas).
2. Filtro "tipo" das Mensagens e seletor do Relatório com os quatro tipos; relatório por tipo aceita os novos (`TIPOS_ENVIO`), e o painel "por régua" mostra os do Pátio quando houver envio.
3. Rótulos também no servidor (`ROTULO_TIPO`, CSV, automações e notificações).
4. **"Pronto para ligar"** ganhou o item "Avisos do Pátio": lê `patio_config` (carro recebido / extra / pronto ligados), avisa se estão desligados ou se há aviso parado na fila há mais de 2 h, com o botão "Abrir o Pátio".
5. **O carteiro confere a ordem antes de mandar** (pela `chave_unica` `patio_<tipo>:<os_id>`): "pronto" não sai se o carro já foi entregue ou voltou para o serviço; "extra" não sai se o cliente já decidiu; "recebido" não sai se já está pronto/entregue; ordem cancelada/apagada → pulado com o motivo.
6. Validade dos avisos do Pátio: recebido 24 h, extra 48 h, pronto 72 h — passou disso, vira "pulado" (o servidor pode ter dormido).
7. Os avisos do Pátio não esperam feriado nem atendimento em andamento (são operacionais) e **não contam no intervalo mínimo** das réguas de relacionamento.
8. **Pós-venda continua igual**: `patio_pronto` não substitui nem duplica a régua (ela sai dias depois do serviço, como sempre); teste garante.
9. Variável **`{link_area}`** nas campanhas e avulsas: cada cliente recebe um link NOVO e só dele para a Área do Cliente (rpc `cliente_gerar_acesso`, o banco guarda só o hash); o envio vira tipo `area_cliente`.
10. Sem cadastro de cliente não manda convite com link quebrado (pulado com o motivo); no máximo 300 convites por vez (400 com recado claro); links gerados de 5 em 5.
11. Chip `{link_area}` no editor de campanha, prévia com o link de exemplo e dica explicando "um link por cliente".
12. **Modelo pronto "Convite para a Área do Cliente"** na biblioteca (`comunicar_modelos`, categoria relacionamento; SQL em `scripts/sql/2026-10-16_comunicar_modelo_area_cliente.sql`, só dado).
13. `patio.js` com as regras puras e `scripts/testes-patio.mjs` (9 testes: tipos, pós-venda, chave → ordem, conferência do carteiro, `{link_area}`, Pronto para ligar e as rotas de campanha/avulsa por HTTP).
14. Mock com avisos do Pátio na fila (enviado, na fila, respondido) e o modelo novo; roteiro de navegador 1440/375: filtro com os 4 tipos, lista filtrada, "Pronto para ligar" com o item do Pátio, sem rolagem lateral.

## Rodada 5 (16/10/2026)

Foco: carteiro à prova de falhas (CodeWords volta → a fila escoa com cadência segura), réguas com prévia real e links do Pátio/Área do Cliente, campanhas por segmento salvas, conectar com os outros apps pela ficha 360, e o preparo para a IndyCar Central (handler exportado, prefixo, caminhos relativos).

Carteiro à prova de falhas (`whatsapp.js` novo, `carteiro.js`, `server.js`)

1. A fiação do WhatsApp saiu do `server.js` para **`whatsapp.js`** (`criarWhatsApp({ configWhatsapp, fetchFn })`): enviar e status com a configuração e o `fetch` injetados — testável com um CodeWords de mentira.
2. **Classes de erro** (`classificarErro`): `chave_recusada` ≠ `sem_chave` ≠ `sem_aparelho` ≠ `desconectado` ≠ `limite` ≠ `numero_invalido` ≠ `nao_entregue` ≠ `instabilidade` ≠ `desconhecido` — cada uma com título, motivo em português, "o que fazer" e para onde o botão leva.
3. Cada classe diz se é **estrutural** (todos falhariam igual → a rodada para e a mensagem volta à fila sem gastar tentativa) ou **definitiva** (número sem WhatsApp → falha de vez) — antes isto era uma regex solta no `server.js`.
4. `{"success": false}` com HTTP 200 **não é mais entrega** (antes `/success/i` no corpo casava com `"success":false`); a entrega exige `success: true` ou `status: success/sent/ok`.
5. `status` do aparelho **"disconnected" não é mais lido como "connected"** (a regex antiga casava a substring); entra como classe `desconectado`, com o texto "ligue o celular da oficina / leia o QR de novo".
6. Status do aparelho distingue **sem o aparelho na lista** (`sem_aparelho`) de **aparelho desconectado** (`desconectado`) e devolve o número.
7. Timeout do CodeWords (20 s) vira classe `instabilidade` com texto claro ("demorou mais de 20 s"), não um `TimeoutError` cru.
8. 429 do CodeWords vira classe `limite` ("pediu para esperar") — tenta de novo com espera, sem parar a rodada.
9. **Re-tentativas com espera crescente**: 5, 15 e 45 min (`ESPERAS_MIN`), `MAX_TENTATIVAS = 4` (3 re-tentativas) — antes 5 e 15 e falhava na 3ª.
10. `decidirFalha` aceita o veredito `definitivo` da classe (vale mais que a regex antiga, que continua como reserva).
11. A classe do erro fica gravada em **`posvenda_envios.erro_classe`** (migração `comunicar_rodada5`, com índice parcial) em cada falha e em cada re-tentativa; limpa ao sair.
12. **Limite por minuto** (`limite_por_minuto`, padrão 10, 1–60): pausa entre dois envios = 60 s ÷ limite (mínimo 1,2 s) com ±10 % de variação — sem rajada quando a fila acumulou.
13. **Limite por dia** (`limite_por_dia`, padrão 300, 1–5.000): o carteiro para no limite com aviso "o resto sai amanhã"; conta o que saiu hoje no fuso da oficina (`enviadasHoje`).
14. `vagasPorCadencia` junta os três limites (hora, dia, minuto × 15 min de rodada) e o lote máximo — testado.
15. **Fila por prioridade** (`PRIORIDADE`/`ordenarFila`): pátio pronto › extra › lembrete › pátio recebido › avaliação › pós-venda › Área do Cliente › avulsa › revisão › orçamento › não fechou › aniversário › reativação › campanha; empate pela hora. Todo tipo tem prioridade (teste garante).
16. Índice `posvenda_envios_pendente_tipo_idx (tipo, enviar_em) where status='pendente'` para a fila ordenada por tipo.
17. **Intervalo entre mensagens ao mesmo cliente** (`intervalo_mesmo_cliente_min`, padrão 60, 0 desliga): dois avisos para o mesmo telefone na mesma rodada → o segundo é adiado N minutos com o motivo visível ("outra mensagem para o mesmo cliente saiu agora"); lembrete e avisos do Pátio nunca esperam (`separarMesmoCliente`, com/sem 55).
18. **"Só horário da loja"** (`so_horario_comercial`): seg–sáb 8h–17h30 (`dentroDoHorarioComercial`) — fora disso o carteiro espera com o aviso certo; o padrão continua a janela 8h–20h.
19. A rodada devolve `porClasse` (falhas por classe), `cadencia` (vagas, pausa, enviadas hoje) e `classe` do erro que parou — vai para `comunicar_carteiro_batidas`/`ultima_rodada`.
20. O carteiro **grava o estado do WhatsApp que viu** (`posvenda_config.whatsapp_estado/_em/_motivo`, só quando muda): o painel sabe que a chave está recusada mesmo com o servidor recém-acordado e antes de falar com o CodeWords.
21. A reserva (`enviando_em`) e a validade (`expira_em`) da rodada 4 seguem valendo; `enviosDevidos` continua pulando reservas e lendo colunas explícitas — sem regressão (testes da rodada 4 passam).
22. **CodeWords de mentira nos testes** (`scripts/testes-rodada5.mjs`): um servidor HTTP local que responde 401, `success`, `skip`, número não registrado, `device offline`, 500, 429 e lento; confere URL (`/proxy/send/message?phone_id=`), telefone com 55, `Authorization` com a chave crua, e que sem chave/sem aparelho **não chama a rede**.
23. `/api/rodar` e o "Rodar agora" continuam iguais; a rodada em andamento continua sendo compartilhada (rodada 4).

Saúde do WhatsApp (Início)

24. **Painel "Saúde do WhatsApp"** (`montarSaude`, puro; `GET /api/whatsapp/saude`, cache 20 s): estado (ok · chave recusada · sem chave · sem aparelho · desconectado · instável · sem resposta · desconhecido), cor, título, motivo e "o que fazer" em português.
25. **Botão que leva ao lugar certo**: chave recusada/sem chave/sem aparelho/desconectado → "Colar a chave no Atendimento" abre `indycar-atendimento.onrender.com/?aba=integracoes` (Atendimento › Configurações › Integrações); número sem WhatsApp → "Ver as que falharam" abre Mensagens › Falharam.
26. Conectado mas com 3+ falhas de instabilidade/não entregue nas 24 h → estado **"WhatsApp conectado, mas com falhas"** (laranja) com o último erro.
27. Falhas das últimas 24 h **por classe** (`falhasPorClasse`, lê `erro_classe` e classifica os antigos pelo texto) como chips: "Número sem WhatsApp · 2", "Instabilidade · 5"…
28. Detalhes: fila (pendentes e atrasadas há mais de 2 h, `resumoDaFila`), "carteiro rodou há N min" e chamadas do banco que acharam o servidor dormindo.
29. Linha da **cadência** no painel: até N/min, N/h, N/dia · N min entre avisos ao mesmo cliente · janela · "só horário da loja".
30. **"Conferir agora"** (gestor, `POST /api/whatsapp/reconferir`): esquece a chave em cache (5 min) e o status (60 s) — o João cola a chave nova e vê o verde na hora, sem esperar o cache; auditado (`whatsapp_reconferido`).
31. Sem leitura ao vivo o painel usa o estado gravado pelo carteiro; sem nada, "ainda verificando" com "Conferir agora".
32. Painel em vermelho quando a chave está recusada; ponto pulsante quando conectado; atendente vê tudo, só não tem o "Conferir agora".
33. O "Pronto para ligar" aponta o item da chave para **Integrações** direto (`LINKS.integracoes()`), não mais para a raiz do Atendimento.
34. Textos de todas as classes conferidos por teste contra o vocabulário proibido (prezado/efetuar/comparecer/veículo).

Réguas

35. Variável **`{link_os}`** (acompanhar a ordem do Pátio ligada ao agendamento) no lembrete e no pós-venda — o gerador busca `patio_os.token_publico` pelo `agendamento_id` e monta `{link_base}/acompanhar/?t=…` (`linkOs`, `ordensPorAgendamento`).
36. Variável **`{link_area}`** (Área do Cliente, um link novo por cliente pela rpc `cliente_gerar_acesso`) em todas as réguas, com teto de 60 links por rodada.
37. **Sem o link a mensagem não sai**: cliente sem cadastro (`{link_area}`) ou horário sem ordem no Pátio (`{link_os}`) vão para "pulados" da prévia com o motivo — nunca um link vazio para o cliente (`faltaLink`, `corpoDaRegua`).
38. Os links são resolvidos **só quando o texto pede** (nenhuma consulta a mais nas réguas que não usam) e com cache por rodada (`ctx.links`).
39. Em simulação (prévia) o `{link_area}` vira um marcador e **não gera token** de verdade.
40. Chips `{link_os}`/`{link_area}` (tracejados, com dica) no editor de cada régua que os aceita; a prévia de exemplo mostra o link do Pátio.
41. **"Ver como um cliente real"** em cada régua (`GET /api/previa/mensagem`): busca o cliente, mostra nome/carro/placa, o último horário dele, a mensagem como ele recebe (com os links dele) e avisa quando para ele a mensagem não sairia; lembra o último cliente escolhido.
42. Cada cartão mostra a **prioridade** na fila e a **janela de silêncio** ("silêncio 7 d" para as réguas de relacionamento; "não espera silêncio" para lembrete, pós-venda, avaliação) — o chip acompanha o intervalo mínimo enquanto você digita.
43. Faixa Envio ganhou **Por minuto**, **Por dia**, **Mesmo cliente** e **Só horário da loja** (salvos pelo `PUT /api/comunicar/config` com faixas validadas no servidor; mudar acende "1 alteração sem salvar").
44. **Relatório por régua com período**: 8 semanas · 30 dias · 90 dias · este mês · escolher datas (de/até no fuso da oficina); `GET /api/relatorio?de&ate` (400 se "de" vem depois do "até").
45. O relatório ganhou **pediram para parar** (opt-out), **negativas** e **falharam**, com taxa de opt-out; o gráfico de 8 semanas continua.
46. **Tabela "Por régua"** no mesmo período (`GET /api/relatorio/reguas`, cache 60 s): enviadas, responderam (%), agendaram depois, pediram para parar, falharam — réguas sem envio aparecem zeradas; ordenado por enviadas.
47. O período escolhido fica lembrado no aparelho.

Campanhas

48. **Segmentos salvos** (tabela `comunicar_segmentos`, RLS sem política = só o servidor): nome, filtro, valor, quem salvou, usos e último uso.
49. Chips "Meus segmentos" no passo 1: clicar escolhe filtro e valor; o `×` apaga (confirmação).
50. **"Salvar segmento"** na prévia (nome sugerido pelo filtro); qualquer um da equipe salva; **apagar segmento de outra pessoa só gestor** (403 claro "Só gestor apaga segmento salvo por outra pessoa"); nome com menos de 2 letras e filtro inventado = 400.
51. Campanha disparada por um segmento salvo **conta o uso** (`usos`, `usado_em`) — os mais usados aparecem primeiro.
52. **Prévia honesta**: quantos recebem e **quantos ficam de fora, com o motivo** (pediram para parar, sem telefone, repetidos) — `peneirarSegmento` é a MESMA peneira do envio (`/api/segmentos/previa` → `bruto`, `pulados`).
53. Quem recebeu outra mensagem da oficina há menos de N dias aparece como **aviso** ("já receberam outra há menos de 7 dias — recebem mesmo assim"): campanha é decisão de gente, e a prévia bate com o que sai.
54. **"Mandar para o meu celular"** no passo 2 (`POST /api/envios/teste-meu`, qualquer um da equipe): o texto chega no telefone do **próprio perfil**, prefixado "[teste]", fora da fila; sem telefone no perfil → aviso e abre "Meu perfil"; WhatsApp recusado → 502 com a classe; auditado com o telefone mascarado.
55. **Limite diário nas campanhas**: o que não cabe hoje é **escalonado nos dias seguintes** na hora de envio, pulando domingo (se não envia) e feriado (`distribuirPorDia`); a resposta diz "escalonadas em N dias (limite de 300/dia)" e o passo 3 avisa antes.
56. A campanha aprovada pelo gestor passa pela mesma distribuição diária.
57. Resultado da campanha traz `puladosDetalhe` (quem pediu para parar × sem link da Área) e `porDia`.
58. Agendamento da campanha ("Em uma data") continua e agora respeita o limite diário do dia escolhido.

Conectar (ficha 360 e ligações)

59. **`public/apps.js`**: UM lugar para os endereços dos apps (Agenda, CRM, Atendimento, Comunicar, Orçador, Pátio, Site) e os links que abrem o registro certo (`LINKS.conversa/conversaTel/lead/clienteCrm/agendamento/os/orcamento/integracoes`) — vale para a tela (`window.IndyApps`) e para o servidor (`globalThis.IndyApps`, importado por `acesso.js`). O mesmo arquivo roda nos dois lados (teste garante que não usa export/require).
60. `acesso.APPS`, `conta.js`, `app.js` (ecossistema, ficha, "Abrir conversa"), `prontidao.js` e o `rodada5.js` leem de lá — nenhum endereço duplicado; o Pátio entrou no seletor "Ecossistema IndyCar".
61. **Ficha do cliente › "Nos outros apps"** (rpc `cliente_360(p_telefone)` pelo telefone normalizado, `ligacoesDoCliente`/`montarLigacoes`): conversa no Atendimento (etapa, com quem está, esperando consultor → `/?conversa=`), **carro na oficina** (OS, etapa → `/?os=`), leads no CRM (status, serviço, responsável → `/?lead=`), horário na Agenda (`/?agendamento=`), orçamento (`/?orcamento=`), ficha completa no CRM.
62. Na ficha: **tarefas abertas** ligadas ao cliente (com quem), indicações ("Indicou 2 amigos" / "Veio por indicação de…") e um resumo (mensagens trocadas, leads abertos, gasto, última visita).
63. Sem a rpc (papel sem direito, cliente sem conversa) a ficha mostra os links pelo telefone — nada quebra.
64. **"Onde toca"** em cada mensagem (`GET /api/envios/:id/ligacoes`): conversa (pelo `conversa_id` ou pelo telefone), lead, horário na Agenda, ordem do Pátio (pela `chave_unica` `patio_*` ou pela OS do agendamento) e ficha no CRM; diz quando a mensagem só está ligada à conversa.
65. **`GET /api/clientes/360?tel=`** (com ou sem 55, com máscara): a ficha 360 de um telefone mesmo sem cadastro de cliente; modal "Ficha 360" (`R5.abrir360`).
66. Busca de mensagens por telefone usa **`telefone_e164`** (coluna gerada, com índice): 10+ dígitos = igualdade exata, com ou sem 55; menos dígitos = contém (telefone e telefone_e164).
67. `enviosDoTelefone(tel)` para a ficha 360 e o relatório por telefone.
68. Links do sino/"sem acesso" e o "Abrir conversa" continuam funcionando — agora pelo `apps.js`.

Preparo para a IndyCar Central (onda B2)

69. **`server.js` exporta `{ handler, iniciar, ligarCarteiro, desligarCarteiro, normalizarPrefixo, VERSAO }`**; o `listen`, os timers do carteiro e os `SIGTERM/SIGINT` só acontecem quando o arquivo é o programa principal (`node server.js`) — importar o módulo não sobe servidor nem roda carteiro (teste importa e usa o handler).
70. **`req.prefixo`** (mandado pela Central) ou a variável **`PREFIXO`** (`/comunicar`): o handler tira o prefixo do caminho antes de decidir entre API e arquivo; `GET /api/config` devolve `prefixo` para a tela.
71. `normalizarPrefixo` aceita `comunicar/`, `/comunicar`, `/` → sem barra final, nunca `//`.
72. **Frontend com caminhos RELATIVOS**: `api/…` (não `/api/…`) no `app.js`, `acordar.js` (sonda `api/ping` pela `baseURI`) e no CSV; `register('sw.js')`; `manifest.json`, `styles.css`, ícones, logo e scripts sem barra inicial — funciona em `/` e em `/comunicar/` (testado contra o servidor real com `PREFIXO=/comunicar`).
73. **Service worker relativo** (`BASE = new URL('./', self.location).pathname`): casca, API (`${BASE}api/`) e navegação pelo prefixo; versão `comunicar-v5.0.0` (a antiga é apagada no `activate`).
74. **Manifest relativo**: `start_url`/`scope` `./`, ícones `./icon-…`, atalhos `./?abrir=campanha` e `./?tela=mensagens`.
75. O atalho do manifest **`?abrir=campanha`** passou a funcionar (abre "Nova campanha" e limpa a URL).
76. `conta.js`: "esqueci a senha" volta para a raiz do app (`new URL('./', location)`), e "sair" recarrega a raiz do app — não `/` fixo.
77. Versão `5.0.0` em `package.json`, `/api/ping`, `?v=5.0.0` nos arquivos e no service worker.
78. **URL do pg_cron documentada** (README › Carteiro externo e `scripts/sql/trocar-carteiro-url.sql`): `posvenda_config.carteiro_url` = `https://indycar-posvenda.onrender.com/api/rodar`; trocar = um UPDATE (não foi trocado) + a URL fixa do `carteiro.yml`; o `RUNNER_TOKEN` da Central tem de ser o mesmo `runner_token`.
79. `GET /api/ping` sem prefixo continua respondendo quando o prefixo está ligado (o vigia e o `publicar.mjs` não quebram).

Banco (migração `comunicar_rodada5`, cópia em `scripts/sql/2026-10-16_comunicar_rodada5.sql`)

80. `posvenda_config`: `limite_por_minuto`, `limite_por_dia`, `intervalo_mesmo_cliente_min`, `so_horario_comercial`, `whatsapp_estado` (check), `whatsapp_estado_em`, `whatsapp_motivo` — todas com padrão e check.
81. `posvenda_envios.erro_classe` (check) + índice parcial; `posvenda_envios_pendente_tipo_idx`.
82. `comunicar_segmentos` (check de filtro, FK em perfis, RLS ligado sem política, `revoke` de anon/authenticated, índice por criador) — mesmo padrão de `comunicar_campanhas`.
83. Comentários nas colunas e na tabela; advisors de segurança sem WARN novo (só o INFO "RLS sem política" de propósito, igual às outras `comunicar_*`); nada das funções da base, de `patio_*` nem de `tocar_conversa` foi tocado.

Mock, testes e ferramentas

84. Mock (`npm run mock`): `?whatsapp=ok|recusada|desconectado|instavel` pinta cada estado da saúde; segmentos salvos de exemplo (reset com `?semente=1`); prévia do segmento com a peneira REAL; `/api/whatsapp/saude`, `/reconferir`, `/segmentos/salvos` (GET/POST/DELETE com a regra do dono), `/envios/teste-meu`, `/clientes/360`, `/envios/:id/ligacoes`, `/relatorio/reguas`, `/previa/mensagem`, ficha com `ligacoes` (dublê do `cliente_360`), `/api/config` com `prefixo`.
85. `scripts/testes-rodada5.mjs` (**23 testes**, `npm test` = **126**): classes de erro, espera crescente, CodeWords falso (envio e status), prioridade, cadência, intervalo por cliente, horário comercial, limite diário por dias, saúde em todos os estados, `{link_os}`/`faltaLink`, relatório com opt-out/período/por régua, peneira do segmento, `montarLigacoes`, `apps.js` nos dois lados, caminhos relativos (varre `public/`), **handler exportado com prefixo** (sobe o `server.js` real sem listen), e a API de verdade: saúde/reconferir (403 para atendente), segmentos salvos (dono × gestor, 400, uso contado), escalonamento diário, teste-meu (sem telefone 400, recusado 502, auditoria mascarada), 360, ligações, relatório, prévia real, mapa de rotas e permissões.
86. `scripts/navegador-rodada5.mjs` (`npm run navegador5`): **96 verificações** em 1440 e 375 px — saúde recusada/ok/conferir agora, cadência, chips de link, prioridade/silêncio, prévia real, salvar cadência, relatório com período e por régua, segmentos salvos (usar, salvar, apagar alheio = 403), pulados com motivo, teste no meu celular, "Onde toca", busca por telefone, ficha 360, atendente, atalho `?abrir=campanha`; zero erro de console, zero rolagem lateral.
87. Roteiros antigos atualizados e verdes: rodada 4 (o "Pronto para ligar" tem 12 itens desde o Pátio) **104/104**; rodada 3 **137/137** (espera da campanha ajustada).
88. `npm run check` cobre `whatsapp.js`, `public/apps.js` e `public/rodada5.js`; `capturas-r5/` no `.gitignore`.
89. Corrigido na passada: `$$` virando `$` em dois seletores (bug do próprio patch, pego pelo roteiro de navegador — "`$(…).forEach is not a function`").

Avisos do coordenador (fim da rodada)

90. Tipo **`remarcacao`** (aviso de horário remarcado que a Agenda manda; antes entrava como `avulsa`): rótulo "Horário remarcado" e ícone 🔄 em todas as telas, filtro de Mensagens, seletor do relatório, rótulo nas automações/CSV, **prioridade igual à do lembrete** e sai na hora mesmo que o cliente tenha recebido outra mensagem agora (operacional).
91. Campanha proposta pelo **CRM** (`comunicar_campanhas` com `aguardando`, lista de `destinos`, `criado_por_nome`; notificação `/?campanha=<id>`): a tela Campanhas abre a proposta em destaque e mostra o selo **"veio do CRM"** (coluna nova `comunicar_campanhas.origem`, padrão `comunicar`, migração `comunicar_rodada5_origem`; sem a coluna preenchida, lista de destinos sem segmento é lida como vinda do CRM); "lista de N clientes" no lugar de "clientes escolhidos"; aprovar enfileira pela lista com a mesma peneira.

### Como foi verificado (16/10/2026, rodada 5)

- `npm run check` limpo · `npm test` **127/127** (24 novos) · `npm run segredos` limpo.
- Banco real: migrações `comunicar_rodada5` e `comunicar_rodada5_origem` aplicadas pelo MCP (`apply_migration`), colunas e tabela conferidas por leitura (`limite_por_minuto=10`, `limite_por_dia=300`, `intervalo_mesmo_cliente_min=60`, `whatsapp_estado=null`, `carteiro_url=https://indycar-posvenda.onrender.com/api/rodar`); `comunicar_segmentos` com RLS ligado e 0 políticas (de propósito); advisors de segurança sem WARN novo. Nada foi gravado na fila nem enviado.
- Servidor real local (`CARTEIRO_DESLIGADO=1`, `PORT=3510`, `PREFIXO=/comunicar`): `/comunicar/api/ping` 5.0.0, `/comunicar/api/config` → `prefixo: "/comunicar"`, `/comunicar/api/whatsapp/saude` 401 sem login, `/comunicar/api/rodar` 403 sem token, `/comunicar/sw.js` e `/comunicar/app.js` (brotli) 200, `/api/ping` sem prefixo continua 200.
- Mock na 3511 + puppeteer + Chrome: `navegador5` **96/96**, `navegador4` **104/104**, `navegador` (rodada 3) **137/137**, em 1440 e 375 px, zero erro de console, zero rolagem lateral. Capturas em `capturas-r5/`.
- Produção (commit d105b31, deploy dep-db9336brjlhs73e1uefg `live`): ping 5.0.0, `/api/config` com `prefixo`, index com os 6 scripts `?v=5.0.0` relativos, manifest `./`, SW 5.0.0, `apps.js`/`rodada5.js` 200; sem login 401 em saúde/segmentos/teste-meu/360, carteiro 403 sem token, origem de fora 403, CSP + HSTS; a primeira rodada da v5 (`inicio`, 14:16 UTC) ficou anotada em `comunicar_carteiro_batidas` com `versao=5.0.0`, ok, 0 falhas.

### Pendências (rodada 5)

- O Atendimento ainda não abre a aba Integrações por `?aba=integracoes` — o link do Comunicar já manda assim (o botão abre o Atendimento e o João clica em Integrações até o agente do Atendimento ler o parâmetro).
- O limite diário escalona campanhas, mas as **réguas** não são escalonadas (param no limite do dia e saem no dia seguinte, como antes).
- Quando a Central nascer: trocar `posvenda_config.carteiro_url` (modelo em `scripts/sql/trocar-carteiro-url.sql`) e a URL do `carteiro.yml`; abrir o app sempre como `/comunicar/` (com a barra).

## Verificação C8 (16/10/2026) — bugs achados e corrigidos

1. **A prioridade da fila só valia dentro das 40 mensagens mais antigas**: uma fila velha de campanha escondia o "seu carro está pronto" novo. Agora os avisos urgentes (pátio, lembrete, pós-venda, avaliação) são buscados à parte (`enviosDevidos` com `tipos`/`exceto`).
2. **O intervalo "mesmo cliente" só valia dentro de UMA rodada** e não havia teto por dia: o cliente podia receber 5 mensagens no dia (uma por rodada). Agora lê o que já saiu hoje (`contatosDoDia`): intervalo vale entre rodadas e o teto é 3 mensagens não operacionais por cliente por dia (as sobras vão para o próximo dia útil); aviso de pátio e lembrete nunca esperam, mas contam.
3. **Campanha/avulsa/avaliação/convite da Área do Cliente nunca venciam**: com o WhatsApp fora por dias, tudo saía de uma vez quando a chave voltasse. `expirarAtrasados` pula campanha/convite > 72 h, avulsa/avaliação > 48 h, remarcação > 24 h e avisos do pátio por idade (24/48/72 h) direto no banco, antes de montar a fila.
4. **Quem pediu PARAR depois de a mensagem entrar na fila ainda recebia**: o carteiro não conferia `aceita_mensagens` na hora de enviar. Agora confere (por cliente e por telefone, com ou sem 55) e pula com o motivo.
5. **429 do CodeWords gastava uma das 4 tentativas de CADA mensagem** (a rajada inteira falhava de vez). Agora para a rodada, devolve a mensagem sem gastar tentativa e adia 10 min.
6. **"Preciso cancelar meu horário" tirava o cliente de TODAS as mensagens** (o gatilho `comunicar_registrar_resposta` tratava "cancelar", "sair" e "remover" em qualquer lugar da frase como PARAR). Migração `r5c_c8_parar_sem_falso_positivo`: PARAR é a palavra sozinha ou frase clara; vale mesmo sem envio nas últimas 72 h e para número sem cadastro ligado (acha pelo telefone). Espelho em `ehPedidoDeParar`.
7. **Campanha com o mesmo telefone em dois cadastros mandava duas vezes**, e telefone curto entrava na fila. `executarCampanha` deduplica pelo telefone normalizado e pula número < 10 dígitos.
8. **Faltava "cancelar a campanha no meio"**: só dava para cancelar mensagem por mensagem. Nova rota `POST /api/lotes/:id/cancelar` (gestor) e botão "Cancelar o que falta (N)" na tela Campanhas.
9. **Duplo clique em "Enviar campanha" enfileirava tudo de novo**: pedido idêntico (2+ clientes) em 30 s volta 409.
10. A parte da rodada que fala com o cliente saiu do `server.js` para `rodada.js` (injeção de dependências) e ganhou 21 testes de ponta a ponta com banco e CodeWords de mentira (`scripts/testes-rodada5-c8.mjs`); o teste intermitente do CodeWords falso (timeout de 150 ms na 1ª conexão) foi aquecido.

Como verifiquei: `npm test` 148 verdes; `navegador-rodada3/4/5` e `navegador-c8` contra o mock em 1440 e 375 px; consultas novas rodadas em modo leitura no banco real; gatilho novo testado em DO-block revertido.

## Decisão do João (16/10/2026) — timeout do WhatsApp não duplica
- **Antes**: CodeWords demorando mais de 20 s (ou a conexão caindo no meio) contava como "instabilidade" e o carteiro tentava de novo em 5 min — se a mensagem tinha saído, o cliente recebia duas.
- **Agora** (`whatsapp.js`): timeout ou conexão caída **depois** de mandar o pedido (`semConfirmacaoDoErro`: TimeoutError/AbortError, ECONNRESET, UND_ERR_SOCKET, "other side closed"…) vira a classe nova **`sem_confirmacao`** ("Não sabemos se chegou"). Recusa ANTES de enviar (ECONNREFUSED, DNS, TLS), 4xx e 5xx com resposta seguem como sempre (re-tenta 5/15/45 min; 401 para a rodada).
- **Carteiro** (`rodada.js`): envio sem confirmação fica `status = 'falhou'` + `erro_classe = 'sem_confirmacao'` (sai da fila, nada de nova tentativa) e a rodada para (o resto da fila espera a próxima, sem risco). Reserva presa (servidor caiu no meio do envio) também vira `sem_confirmacao`. Testes de envio pela tela ("Mandar teste") gravam a classe.
- **Banco**: migração aditiva `r5c_comunicar_sem_confirmacao` (só acrescenta `sem_confirmacao` ao CHECK de `erro_classe` + índice parcial); `status` continua com os valores de antes.
- **Tela**: Mensagens ganhou o filtro "❓ Sem confirmação"; o cartão mostra "❓ Sem confirmação" e "Não sabemos se chegou — confira no WhatsApp", com **Chegou** (`POST /api/envios/:id/chegou` → enviado; só vale para sem confirmação) e **Reenviar** (volta para pendente, pede confirmação antes) e "Abrir conversa". "Saúde do WhatsApp" conta as sem confirmação, fica laranja e leva direto ao filtro. SW `comunicar-v5.0.1`.
- **Testes**: CodeWords falso de verdade (timeout, conexão derrubada no meio, porta fechada, 500, 401) em `testes-rodada5.mjs`; rodada de ponta a ponta (timeout/caiu não retentam nem na rodada seguinte; recusa e 500 retentam) e `confirmarChegou`/`reenfileirar`/filtro/reserva presa em `testes-rodada5-c8.mjs`; roteiro `scripts/navegador-sem-confirmacao.mjs` (gestor e atendente, 1440 e 375).

## Rodada 6 (21/10/2026)

Foco: réguas ligadas aos eventos reais do Pátio e do Orçador, anti-spam e "nada duplicado quando o WhatsApp voltar". Regras puras em `conexoes.js`; testes em `scripts/testes-rodada6.mjs`; migração `r6_c4_conexoes` (cópia em `scripts/sql/` e em `indycar-ferramentas/sql/`).

Lote 1 — eventos dos outros sistemas

92. 🔗 **Pós-venda pela entrega no Pátio**: carro entregue (sem horário na Agenda) recebe o "ficou tudo certo?" N dias depois, mesma janela de 5 dias de recuperação.
93. 🔗 Chave igual à do pós-venda da Agenda quando a ordem veio de um horário: o carro entregue nunca recebe duas mensagens (também na prévia, `ctx.vistas`).
94. 🔗 Cliente que deu **nota 1–3 no Pátio** não recebe a pergunta automática: vira "pulado" com o motivo e a equipe cuida.
95. 🔗 Nota 4–5 no Pátio vai **direto ao convite do Google** (se a régua de avaliação e o link estão prontos).
96. 🔗 **Revisão pelo histórico do Pátio**: ordem entregue cujo prazo (regra por serviço) vence entra na régua de revisão.
97. 🔗 Chave `retorno:patio:<os>` idêntica à do gatilho do Pátio — a mesma revisão não sai duas vezes; um convite por cliente somando Agenda e Pátio.
98. 🔗 Bug real: "voltou depois" (revisão e não fechou) agora vê as passagens pelo Pátio; antes o cliente de balcão recebia convite logo depois de visitar a oficina.
99. 🔗 Bug real: reativação e segmento "sem voltar" usam serviço e visita do Pátio (carro na oficina agora conta como visita).
100. 🔗 **Orçador → lembrete**: orçamento enviado e sem decisão há N dias vira lembrete com o link público do orçamento (`#/o/<token>`).
101. 🔗 Dois textos: quem **abriu** o orçamento ("ficou alguma dúvida?") e quem nem abriu ("conseguiu abrir?"); quem abriu há menos de 1 dia espera.
102. 🔗 Na hora de enviar, orçamento aprovado/recusado/expirado/apagado/voltou a rascunho cancela o lembrete com o motivo.
103. 🔗 O lead do CRM que nasceu do orçamento não recebe o mesmo lembrete por outro caminho.
104. 🔗 **Extra do Pátio sem resposta**: depois de N horas (padrão 3) um lembrete por ordem com o link de acompanhar, respeitando o "avisar extra" do Pátio.
105. 🔗 O lembrete do extra só sai depois do aviso inicial ter saído de verdade e some se o cliente decidir (conferido na hora).
106. 🔗 Lembrete de horário não sai se o carro já está na oficina (ordem aberta ou entregue).
107. 🔗 Aniversário, reativação, não fechou, revisão e orçamento **esperam enquanto o carro está na oficina**.
108. 🔗 Os mesmos tipos esperam enquanto há **reclamação sem resolver** (resposta negativa recente e tarefa aberta).
109. 🔗 Revisão conferida na hora do envio: se o cliente voltou desde que a mensagem entrou na fila, é pulada.
110. 🔗 `posvenda_envios.os_id` e `orcamento_id` (gatilho preenche pela chave, inclusive os avisos que o próprio Pátio enfileira; legado preenchido).
111. 🔗 "Onde toca" ganhou o orçamento e usa `os_id` para achar a ordem.
112. 🔗 Bug de risco: links do servidor (CRM, Atendimento, Comunicar) apontavam para os serviços antigos que o João pode desligar; agora vão para a Central.
113. 🔗 `LINKS.orcamento` usa a rota real do Orçador (`#/orcamento/<id>`), mais `orcamentoCliente(token)` e `novoOrcamento({cliente,tel,nome,carro,placa,servico})`.
114. Migração `r6_c4_conexoes`: interruptores `usa_patio_posvenda/revisao`, `usa_orcador`, `ativo_extra_lembrete`, horas, três textos novos, bloqueios e retomada; filtros de segmento ampliados.

Lote 1 — segurança

115. **Texto repetido**: o mesmo texto (ignorando acento, emoji e link) para o mesmo número em 48 h é pulado, olhando também as saídas do Atendimento.
116. **Retomada gradual**: WhatsApp que volta de queda séria (chave recusada, sem aparelho, desconectado) solta no máximo 8 mensagens nos primeiros 30 min e 25 até 2 h, descontando o que já saiu.
117. Bug: `gravarEstadoWhatsapp` nunca era chamado (estado sempre nulo); o carteiro agora confere o status antes de enviar e grava.
118. O estado de antes fica guardado (`whatsapp_estado_anterior`), base da retomada.
119. Textos novos validados por código (variável desconhecida, link obrigatório, chave solta, vocabulário proibido).

Verificação do lote 1: `npm test` 172 verdes (20 novos em testes-rodada6); migração aplicada e gatilho testado em DO-block revertido (`TESTE_REVERTIDO`).

Lote 2 — agenda, diagnóstico, resultados e conexões (API + dados; tela no lote 3)

120. **Agenda de envios** (`GET /api/agenda`): tudo que está na fila agrupado por dia (fuso da oficina), com o teto diário, domingo e feriado calculados.
121. **Adiar à mão** (`POST /api/envios/:id/adiar`): só mensagem pendente, nunca além da validade; atendente só adia as que ele mesmo criou; auditado.
122. **"Por que não saiu"** (`GET /api/envios/:id/porque`): monta o contexto de agora e usa a mesma ordem de decisão do carteiro (pausa, janela, limite, PARAR, carro na oficina, reclamação, texto repetido, feriado, WhatsApp).
123. **Simular a rodada** (`POST /api/rodada/simular`, só quem pode rodar o carteiro): devolve o que sairia, pularia, adiaria e reagendaria; teste prova que o banco fica intacto.
124. 🔗 **Resultados** (`GET /api/resultados`, `GET /api/lotes/:id/resultado`): respondeu → agendou → voltou → faturou por régua e por lote; cada visita, orçamento aprovado ou serviço pago vai para a ÚLTIMA mensagem dos 30 dias anteriores; faturou = maior entre Agenda, CRM e Orçador (o mesmo serviço aparece nos três).
125. Mensagens de teste saem fora da fila ("mandar para o meu celular"), por isso nunca entram nos resultados — e o filtro `criado_por = 'teste'` fica de garantia; período invertido e régua desconhecida viram 400.
126. 🔗 **Conexões** (`GET /api/conexoes`): números reais do Pátio (entregues, na oficina, extras esperando, avaliações), do Orçador (enviados, parados) e do CRM (leads em orçamento), dizendo o que está ligado.
127. **Prévia exata da campanha** (`POST /api/campanhas/previa`): as mesmas linhas que seriam enfileiradas (nome, texto final, dia), repetidos e inválidos contados, sem gravar nada.
128. **"Não repetir para quem recebeu campanha há N dias"** (`evitar_dias`, até 90): conta em `pulados.recente`, na prévia e no envio.
129. **Link de fora da IndyCar** no texto de mensagem para clientes: atendente recebe 403; gestor recebe 409 até confirmar; a confirmação fica na auditoria. Links da casa (Orçador, Pátio, Google) passam.
130. 🔗 **Segmentos novos** vindos dos outros sistemas: carro entregue no Pátio, nota 4–5 no Pátio, extra recusado, orçamento sem resposta, orçamento recusado, leads em orçamento, leads perdidos e quem indicou.
131. Bug de risco: cliente sem cadastro (avulso) agora também respeita o PARAR pelo telefone (antes só pelo id) — `peneirarSegmento` com `optOutTels`.
132. 🔗 Orçamento do Orçador sem link público é pulado com o motivo (nunca sai texto sem o link prometido).
133. `esquecerConfigDoPatio()` e um **banco falso** (`scripts/banco-falso.mjs`): os testes rodam os geradores, a rodada do carteiro e a API de verdade, sem rede e sem produção.

Verificação do lote 2: 35 testes novos (geradores 18, carteiro 9, API 8) ponta a ponta com o banco falso — pós-venda/avaliação/revisão do Pátio, orçamento visto e não visto, extra pendente, PARAR, carro na oficina, reclamação aberta, texto repetido, retomada gradual, sem confirmação sem reenvio, rotas novas e permissões.

Lote 3 — a tela (rodada6.js; ganchos pequenos no app.js; tudo com esc() e testado a 1440 e 375 px)

134. 🔗 **Início › "Ligações e resultados"**: 7 ligações com o Pátio, o Orçador e o CRM com o número real de cada uma, "sem leitura agora" quando um sistema não responde e "usando / desligado" conforme as réguas.
135. 🔗 **Funil dos últimos 30 dias** no Início: enviadas → responderam → agendaram → voltaram → faturou, com a taxa e o valor por mensagem.
136. **Mensagens › Agenda de envios**: um cartão por dia com a barra do teto diário, avisos de domingo, feriado, "passa do teto: o resto sai no dia seguinte" e atrasadas, quantas de cada tipo e as primeiras 40 mensagens.
137. **"Por que não saiu?"** em toda mensagem da fila (e dentro da agenda): veredito (pronta / esperando / segurada) e cada motivo com ícone, na ordem da decisão do carteiro.
138. **Adiar**: atalhos (1 hora, amanhã 9h30, 2 dias, semana que vem) ou data e hora; as opções que passam da validade somem; o erro do servidor aparece no próprio modal.
139. **Simular rodada** (só quem roda o carteiro): sairiam, seriam puladas (com o motivo), adiadas e reagendadas, e a frase "nada foi enviado".
140. 🔗 **Resultados** (modal): período e tipo, funil, uma linha por tipo e por campanha (data + começo do texto) e "como contamos"; período invertido avisa em vez de calcular.
141. 🔗 **Campanhas › histórico**: cada campanha mostra quantos voltaram e quanto faturou.
142. **Réguas › Ligações com Pátio e Orçador**: interruptores do pós-venda e da revisão pelo Pátio, do lembrete do Orçador e do extra esperando OK (com as horas).
143. **Réguas › Cuidado com o cliente**: esperar com carro na oficina, esperar com reclamação aberta (dias), retomada gradual, "não repetir o mesmo texto" (horas) e o padrão de "não repetir campanha" (dias).
144. **Réguas › textos novos**: três textos com botões de variável, aviso na hora (variável que não existe, falta o link) e prévia no celular com dados de exemplo.
145. Bug real: o servidor ignorava em silêncio um texto novo inválido ("salvo" sem salvar); agora responde 400 com o motivo e a tela barra o salvar antes (número fora da faixa também).
146. **Campanha › passo 3 com a prévia exata**: as linhas que vão para a fila, com o nome e o telefone de cada um, quantos ficam de fora e por quê — sai sozinha ao chegar no passo.
147. **"Não repetir para quem já recebeu campanha há N dias"**: ligado por padrão em campanha para grupo, com o N que a régua sugere.
148. **Link de fora da IndyCar** na campanha: aviso vermelho com os links; o gestor confirma marcando a caixa; o atendente é barrado com o motivo; o botão final conferido na tela.
149. A prévia mostra o escalonamento quando a campanha passa do teto diário (quantas por dia).
150. 🔗 Resposta lida como "quer orçamento" ganha **Criar orçamento**: abre a cotação nova no Orçador já com cliente, telefone e nome.
151. Atendente vê o painel novo das Réguas só para olhar (campos desabilitados) e não vê "Simular rodada"; verificado no navegador.
152. Versão 6.0.0 em tudo (servidor, pacote, página, service worker com `rodada6.js` no cache, mock) e o teste confere.
153. 🔗 Cada lote nos resultados guarda quando saiu, o tipo e o começo do texto (`descreverLotes`) — a tela diz "campanha de 14/10: Oi, tudo bem…" em vez de um código.
154. Roteiro de navegador `scripts/navegador-rodada6.mjs` (gestor e atendente, 1440 e 375 px, sem rolagem lateral, zero erro de console) e o mock com as rotas novas.

Lote 4 — três passadas de caça a bug (celular 375 px · atacante · ponta a ponta com os outros sistemas)

155. Passada do celular: cada modal novo (agenda, por que não saiu, adiar, simular, resultados, prévia da campanha) conferido a 375 px sem rolagem lateral — inclusive com nome, tipo e link compridos sem espaço (`overflow-wrap`).
156. Passada do atacante no navegador (`navegador-rodada6-ataque.mjs`): toda resposta nova da API vem recheada de HTML e JavaScript; nada executa e nada vira elemento, em 1440 e 375 px.
157. Bug real: link "pelado" no texto da campanha (`evil.com/oferta`, `bit.ly/x`) passava pela proteção de link de fora; agora é pego. Testados golpe com domínio da casa como prefixo, `@`, letra russa e `www.`; e-mail, "R$ 1.500,00" e horários não dão falso alarme.
158. Bug real: a prévia da campanha não limitava o tamanho do texto (aceitava 100 KB); agora 400 acima de 2.000 caracteres, igual ao envio.
159. API sob ataque: datas, tipos e ids com lixo ou injeção de filtro (`)or(1.eq.1`, `;drop table`, `%00`, `../`) viram 400 ou 404, nunca 500 nem outro lote; destinos acima de 2.000 são cortados; "não repetir" fora da faixa é limitado.
160. 🔗 Conferido no banco REAL (só leitura): as 71 colunas que as leituras novas usam existem no Pátio, no Orçador, no CRM e na Agenda; RLS ligado sem política (só o servidor lê); a função do gatilho tem `search_path` vazio, não é SECURITY DEFINER e o anon não executa; `get_advisors` sem aviso novo.
161. 🔗 Bug real de ponta a ponta: o "ficou tudo certo?" da Agenda saía POR CIMA da nota baixa que o cliente deu no Pátio (e do convite do Google já mandado) quando o horário era o mesmo, porque os geradores rodavam na ordem errada. Agora o Pátio vai primeiro e segura a mesma chave `posvenda:<horário>` (pulado com o motivo), também na prévia; 3 testes que falham sem a correção.
162. 🔗 Formato do telefone conferido no banco real: `telefone_e164` dos envios e das mensagens é o número SEM o 55 — as conferências (reclamação, texto repetido) e os testes usam esse formato.
163. 🔗 Reclamação aberta confirmada contra os dados reais: `tarefas.status = 'aberta'` e `posvenda_envios.resposta_tipo = 'negativa'` são os valores que a conferência usa.

Lote 5 — orçamento aberto, prontidão e datas

164. 🔗 **Orçamento esperando resposta segura a reativação e o "não fechou"** (48 h, e só enquanto o orçamento está dentro da validade): ninguém recebe "sumiu?" de quem está com proposta na mão. Teste puro e teste do carteiro com banco falso.
165. 🔗 Migração `r6_c4_orcamento_aberto`: coluna `bloquear_com_orcamento_aberto` (padrão ligado) em `posvenda_config`; aditiva, cópia em `scripts/sql/` e em `indycar-ferramentas/sql/`; `get_advisors` sem alerta novo.
166. O interruptor novo aparece em Réguas › Cuidado com o cliente (agora 8 interruptores) e o roteiro do navegador conta os 8.
167. 🔗 A conferência de orçamento aberto usa a validade do orçamento no dia de São Paulo: orçamento vencido não segura mais ninguém.
168. 🔗 **Prontidão: textos novos** — o checklist de prontidão aponta qual dos três textos tem erro (variável inexistente, falta de link) e leva direto para Réguas.
169. 🔗 **Prontidão: orçamentos parados** com o lembrete desligado, e orçamento enviado **sem link público** (esse não recebe lembrete) com a contagem.
170. 🔗 **Prontidão: pós-venda dos carros entregues no Pátio** — avisa quando há entrega recente e a régua está desligada, ou quando só a Agenda alimenta o pós-venda.
171. 🔗 **Prontidão: leitura do Pátio/Orçador** — se a leitura falhou, diz qual e que a régua segue sem aquela conferência.
172. **Prontidão: retomada gradual** do WhatsApp aparece como aviso ("sai devagar de propósito") em vez de parecer defeito.
173. A rota `/api/pronto` devolve o fato `r6` (itens, semLink, retomada) e os itens só existem quando o fato vem — telas antigas não quebram.
174. Bug real: `GET /api/resultados?de=2026-13-45` (e `ate=2026-02-31`, e `ate=2026-99-99`) estourava 500 no banco; agora `diaValido` barra e a rota responde 400 "Data inválida: use o formato AAAA-MM-DD.".
175. Bug real: `dataBanco` aceitava 31/02 e 31/04 vindos de planilha e mandava ao banco; agora valida o calendário (bissexto incluso) e devolve nulo. Teste com 8 datas impossíveis e 4 válidas.
176. A contagem de orçamentos sem link (`semLink`) entra em "Ligações" do Início e na prontidão com o mesmo número.

Lote 6 — adiar o dia, resultados em planilha, origem, projeção

177. **Adiar o dia todo** (`POST /api/agenda/adiar-dia`): todas as mensagens que ainda não saíram naquele dia (fuso da oficina) vão para o novo horário numa só ação; as que estão sendo enviadas e as já enviadas não mudam.
178. A mensagem que passaria da validade **fica onde está** e a resposta diz quantas foram e quantas ficaram ("3 ficaram onde estavam: passariam da validade").
179. Só quem pode cancelar qualquer mensagem (gestor) adia o dia; atendente leva 403; cada uso entra na auditoria (`dia_adiado`, com o dia, o destino e as contagens).
180. Dia inexistente (31/02), horário já passado, texto qualquer e mais de 60 dias à frente viram 400 com o motivo — nunca 500.
181. Botão **"Adiar o dia todo"** em cada dia da Agenda (só gestor): três atalhos (amanhã, 2 dias, semana que vem às 9h30) ou data e hora; volta para a Agenda atualizada. Conferido no navegador a 1440 e 375 px.
182. Teste de ponta a ponta na API: mexe só no dia certo, deixa a mensagem de validade curta, o outro dia e a já enviada intactos.
183. 🔗 **Resultados › "Quem voltou"**: os 40 primeiros clientes que voltaram depois da mensagem (Agenda, Pátio, orçamento aprovado ou serviço pago), quem faturou primeiro, com o tipo e "orçamento aprovado" quando for o caso.
184. A lista completa de clientes nunca sai pelo JSON: sem `detalhe=1` a resposta não tem nome nem telefone, e com ele só vêm os que voltaram (teste confere que `linhas` não vaza).
185. 🔗 **Planilha dos resultados** (`/api/resultados.csv`, botão "Baixar planilha"): uma linha por mensagem com respondeu / agendou / voltou / aprovou / faturou; só gestor baixa (mesma regra do CSV do histórico), com auditoria.
186. A planilha abre direto no Excel pt-BR: separador `;`, BOM, vírgula decimal, e nome de cliente que começa com `=` vira texto (`'=SOMA(A1)`) — sem injeção de fórmula.
187. Planilha e tela respondem 400 a data inválida, período invertido e régua inventada; o atendente nem vê o botão (conferido no navegador).
188. 🔗 **Mensagens › "De onde veio"**: filtro por Agenda, Pátio, Orçador ou CRM, usando a ordem de serviço, o orçamento ou o lead ligado à mensagem (a "Agenda" exclui as que nasceram no Pátio e no Orçador).
189. Origem inventada ou com injeção de filtro (`patio)or(1.eq.1`) dá 400 — na lista e na planilha do histórico, que respeita o mesmo filtro.
190. 🔗 **Projeção do mês enxerga o Orçador**: orçamento enviado e sem decisão entra no dia certo (envio + N dias) com a origem marcada, como o gerador faz de verdade.
191. 🔗 Fora da projeção, de propósito: orçamento sem link público (com aviso e contagem), já decidido, com validade vencida antes do dia e com o Orçador desligado.
192. 🔗 O lead do CRM que nasceu de um orçamento do Orçador não conta em dobro na projeção (e volta a contar se o Orçador for desligado) — mesma regra do gerador.
193. 🔗 A leitura da projeção traz do Orçador só o que espera decisão (teste com enviado, decidido e aprovado).
194. Bug que eu mesmo criei e o navegador pegou: ao colar o código novo, `$$` virou `$` (substituição de texto) e quebrou o botão "Adiar" da Agenda; corrigido e o roteiro agora cobre o clique de cada botão novo.
195. Roteiro do navegador ampliado: adiar o dia (3 atalhos, cabe na tela), quem voltou + planilha (gestor), sem planilha nem "dia todo" para o atendente, filtro de origem com 5 opções; e o roteiro do atacante cobre o nome malicioso em "quem voltou".

Lote 7 — nota baixa que não se perde, ficha com a fila, teto por cliente

196. 🔗 **Nota baixa (1 a 3) no Pátio vira tarefa urgente**: o pós-venda automático já ficava guardado como "pulado", mas ninguém era chamado; agora nasce uma tarefa de 24 h ("Nota 2 no Pátio: falar com Fulano", com a ordem, o serviço e o comentário limpo) ligada ao registro e ao cliente.
197. 🔗 Os gestores que recebem reclamação são avisados na hora; a chave `nota-baixa:<ordem>` impede aviso repetido.
198. Rodar de novo não cria outra tarefa nem outro aviso (só quando o registro guardado é novo); nota 4 não gera nada; sem gestor cadastrado a tarefa nasce sem dono e nada quebra; a simulação não grava tarefa nem aviso. Dois testes.
199. 🔗 **Nota baixa no Pátio segura aniversário e reativação** enquanto a tarefa da equipe está aberta (conta como reclamação, pelo telefone da ordem) — antes o cliente que deu nota 1 podia receber "parabéns" dois dias depois.
200. 🔗 Tarefa concluída libera o cliente na rodada seguinte; nota 5 nunca segura nada (teste com o carteiro de ponta a ponta).
201. 🔗 **Ficha do cliente › "Na fila para este cliente"**: o que ainda vai sair para ele, pelo cadastro OU pelo telefone (mensagem avulsa não tem cliente), em ordem de horário, sem enviadas, canceladas nem de outro cliente.
202. Cada mensagem da fila na ficha tem "Por que não saiu?" e "Adiar" (os mesmos botões da lista); conferido no navegador a 1440 e 375 px, sem rolagem lateral.
203. Teste da ficha com os cinco casos (cadastro, só telefone, enviada, outro cliente, cancelada) e o histórico antigo intacto.
204. **Teto de mensagens por cliente no dia virou configuração** (1 a 10, padrão 3 = o de sempre): campo novo em Réguas › Cuidado com o cliente, lido pelo carteiro e pelo "Por que não saiu?".
205. 🔗 Migração `r6_c4_limite_cliente_dia` (coluna com padrão 3 e check de 1 a 10); cópias em `scripts/sql/` e `indycar-ferramentas/sql/`; `get_advisors` sem alerta novo (só o aviso antigo de RLS sem política, que é de propósito).
206. Com o teto em 1, a segunda mensagem do mesmo cliente no dia não se perde: continua na fila, vai para outro dia e diz o motivo; com 2, as duas saem na mesma rodada. Teste com o carteiro.
207. A configuração só aceita inteiros de 1 a 10 (0, 11, -1, 2,5, texto e vazio são recusados; 5 e 10 passam); sem o campo no banco vale 3.
208. Bug de português corrigido: "já recebeu 1 mensagens hoje" virou "1 mensagem" no motivo da fila e no "Por que não saiu?".
209. "Por que não saiu?" mostra o teto que está configurado, não um número fixo: com teto 2 e uma mensagem hoje, não segura nada.
210. Roteiro do navegador confere o campo novo (1 a 10, vem com 3, editável pelo gestor) e o do atendente continua só olhando.

Lote 8 — "por que não saiu?" completo, retomada na Saúde, limites

211. 🔗 **"Por que não saiu?" agora diz o que o carteiro vai conferir no Pátio**: aviso de "pronto" com o carro já entregue, ordem cancelada ou apagada, aviso velho — "Será pulada: …". Antes a tela mostrava "nada segura" e o carteiro pulava a mensagem.
212. 🔗 O mesmo para o **Orçador**: lembrete de orçamento já aprovado, recusado, expirado ou apagado diz que será pulado; orçamento ainda aberto não aparece como problema.
213. 🔗 O mesmo para a **Agenda e o Pátio juntos**: convite de revisão de quem já voltou à oficina (horário ou nova ordem) diz que será pulado.
214. 🔗 O mesmo para o **Atendimento**: cliente esperando o consultor faz as automáticas esperarem 3 horas ("Alguém está atendendo este cliente agora"); o lembrete de horário não espera. Quatro testes novos, um por sistema.
215. 🔗 **Saúde do WhatsApp mostra a retomada gradual**: logo depois da volta de uma queda séria a tela diz "a fila sai devagar de propósito" e quanto ainda cabe naquela fase (os 8 da primeira meia hora menos os que já saíram).
216. A linha some sozinha passadas as 2 horas ou quando a retomada é desligada em Réguas (teste de API com os três cenários).
217. Conferido no navegador a 1440 e 375 px: a linha da retomada aparece na Saúde do Início, com "Ainda cabem 5", sem rolagem lateral.
218. Bug real (memória): o cache de leituras do servidor nunca esquecia nada e as chaves de Resultados vêm da URL — girar as datas encheria a memória. Agora tem teto de 200 entradas (descarta as vencidas e depois as mais antigas); teste com 252 consultas diferentes.
219. Resultados e o resultado de cada campanha viraram rotas "caras": 20 consultas por minuto por pessoa e depois 429 com o tempo de espera; outra pessoa não é afetada (teste).
220. A Agenda de envios não conta mais a menos em silêncio: acima de 3.000 mensagens na fila a resposta vem com `cortada: true` e o limite (teste nos três casos: acima, abaixo, exatamente no limite).
221. A tela da Agenda avisa em vermelho "a fila é maior que 3.000 mensagens: os dias mais distantes não aparecem aqui" (conferido no roteiro do atacante).
222. Cobertura (sem mudança de código, nenhum erro achado): os sete públicos de campanha que nascem no Pátio, no Orçador e no CRM (nota alta, extra recusado, orçamento sem resposta, orçamento recusado, leads parados, leads perdidos, quem indicou) tinham zero teste; agora cada um tem — prazo, status, quem pediu PARAR, valor absurdo e fila vazia.

### Como verifiquei

- **131 melhorias numeradas (92 a 222), 61 com ligação entre sistemas (🔗).** O item 222 é só cobertura de teste; os outros mudam o comportamento ou a tela.
- `npm test`: **253 testes verdes** (os da Rodada 6 estão em `testes-rodada6.mjs` regras puras, `-geradores` pós-venda/revisão/orçamento/extra/nota baixa/segmentos/ficha/resultados/"por que", `-carteiro` a rodada de envio de ponta a ponta e `-api` as rotas com permissão). Tudo roda contra o **banco falso** (`scripts/banco-falso.mjs`), que recusa qualquer chamada para fora da própria máquina.
- Cada bug que encontrei entrou como teste que falhava antes da correção: mensagem do pós-venda da Agenda por cima da nota baixa do Pátio, link "pelado" na campanha, prévia sem limite de texto, datas impossíveis dando 500, cache sem teto, "1 mensagens".
- **Navegador de verdade** (Chrome + puppeteer-core, 1440 px e 375 px, gestor e atendente): `scripts/navegador-rodada6.mjs` (fluxos completos, sem rolagem lateral, zero erro de console) e `scripts/navegador-rodada6-ataque.mjs` (respostas da API recheadas de HTML e JavaScript: nada executa, nada vira elemento). Um erro meu (`$$` virando `$` ao colar código) foi pego aqui e corrigido.
- **Banco real, só leitura ou revertido:** colunas usadas pelas leituras novas conferidas em `information_schema` (Pátio, Orçador, CRM, Agenda, tarefas, envios); `tarefa` criada com os campos da nota baixa nasce "aberta"; o teto por cliente grava 5 e o `check` barra 11 (bloco `DO` terminado em `TESTE_REVERTIDO`). Nenhuma linha foi criada.
- **Migrações:** `r6_c4_conexoes`, `r6_c4_orcamento_aberto`, `r6_c4_limite_cliente_dia` (aditivas; cópias em `scripts/sql/` e `indycar-ferramentas/sql/`); `get_advisors` sem alerta novo (só o aviso antigo e proposital de RLS sem política).
- **Nada foi publicado**; nenhum usuário de teste foi criado; nenhuma mensagem real saiu.

### Pendências

- **Chave do WhatsApp:** continua recusada até o João trocar. Quando voltar: a retomada gradual segura a fila (8 mensagens na primeira meia hora, 25 até duas horas), "sem confirmação" nunca reenvia sozinha e as chaves únicas impedem mensagem em dobro — tudo testado, mas só dá para ver ao vivo depois da troca.
- **Dados reais ainda vazios:** `patio_os`, `patio_extras` e `orc_orcamentos` estão sem linhas em produção. As ligações foram provadas com o banco falso e com o esquema real; no primeiro dia use "Simular a rodada" e "Por que não saiu?" antes de confiar.
- **"Repetir esta campanha":** não fiz. O texto guardado já vem com o nome de cada cliente dentro; repetir mandaria o nome do primeiro para todos. Precisa guardar o modelo (com as variáveis) junto do lote.
- **Pedido ao Pátio:** o gatilho `patio_os_encerra_avisos_v3` não cancela os lembretes de extra (`patio_extra_lembrete:`); o Comunicar já pula na hora de enviar ("o cliente já decidiu os extras"), mas o ideal é o gatilho cancelar também.
- **Pedido ao Atendimento:** o botão "Conferir agora" da Saúde aponta para `?aba=integracoes`; o Atendimento precisa abrir essa aba (hoje abre na página inicial).
- **Tarefa da nota baixa** vai para o primeiro gestor que recebe reclamação; se quiserem por rodízio ou para o consultor da ordem, é só trocar o responsável em `cuidarNotaBaixa` (dados.js).
- **Publicar:** é com o coordenador (Central). Depois de publicar, rodar uma vez `Simular a rodada` e olhar a Agenda de envios.

## Rodada 7 (25/10/2026) — C5

Foco: os três pedidos abertos da Rodada 6 (reabordar recusados, fila de verdade para o Pátio, Repetir sem mandar o nome do primeiro cliente para todos), réguas ligadas a todos os eventos reais, anti-spam, hora exata de saída, resultados e o dia em que o WhatsApp volta. Regras puras em `r7.js`; camada de dados em `dados7.js`; rotas em `rotas7.js`; tela em `public/rodada7.js`. Migrações `r7_c5_comunicar_base`, `r7_c5_regras_extra`, `r7_c5_lotes_politica` (cópias em `indycar-ferramentas/sql/2026-10-25_r7_c5_*.sql`; contrato em `indycar-ferramentas/r6/CONTRATOS.md`, seção 15).

Lote 1 — pedidos abertos: reabordar recusados

223. 🔗 **Campanha "Reabordar recusados"**: lê os orçamentos recusados que ainda dá para recuperar direto do Orçador (`orc_recusados_recuperaveis`) e mostra quantos podem receber e quanto dinheiro está em jogo (teste de API e navegador: "3 podem receber", "R$ 4.200").
224. 🔗 A lista vem agrupada **por motivo da recusa** (valor, prazo, sem urgência, sem motivo), cada grupo com o seu total e o seu valor.
225. 🔗 Cada motivo tem um texto próprio e editável; os quatro modelos padrão passam na validação (teste puro).
226. O texto nunca promete preço, desconto ou promoção, não aceita variável inventada e evita "prezado/efetuar/comparecer/veículo" (testes puros e de API: 400 com o campo que errou).
227. O erro do texto aparece **embaixo do campo certo**, não só como aviso solto (navegador, gestor, 1440 e 375).
228. 🔗 Fora da lista, com a contagem: quem pediu PARAR, quem tem reclamação aberta, quem está com o carro na oficina (Pátio) e quem tem celular ruim.
229. 🔗 Orçamento reabordado uma vez nunca recebe a segunda (chave `reabordar:orc:<id>`; teste: repetir o envio não duplica).
230. 🔗 **Na hora de sair**, se o cliente já ganhou um orçamento novo (enviado ou aprovado) depois do recusado, a reabordagem é pulada com o motivo (teste do carteiro).
231. Só o gestor enfileira (atendente recebe 403 e nem vê o botão de enfileirar; teste de API e navegador).
232. A lista é **recalculada no servidor** na hora de enfileirar: o navegador só diz quais motivos e quais textos, nunca quem (teste: sem candidatos devolve 400 `sem_candidatos`).
233. 🔗 O público "orçamento recuperável" também virou segmento das campanhas normais (aparece junto dos outros públicos).
234. A reabordagem aparece no histórico como lote de origem `recusados`, com os textos usados.
235. Intervalo de 1 a 180 dias para olhar para trás, com limite de 500 por vez.

Lote 1 — pedidos abertos: fila de verdade para o Pátio

236. 🔗 **Função `r7_c5_fila_do_patio`**: o Pátio conta as mensagens na fila de cada ordem (na fila, prontas para sair, programadas, seguradas, falharam, enviadas) em vez de só ver o que ele mesmo gravou. Testada no banco real, como gestor, dentro de uma transação revertida.
237. 🔗 Roda como o usuário logado (INVOKER) e uma policy estreita deixa ler a fila só quem é da equipe ou tem acesso ao Pátio; não criou nenhum aviso novo no linter (conferido com `get_advisors`).
238. 🔗 Devolve, por ordem, a próxima hora de saída e os itens (tipo, status, quando), para a tela da ordem mostrar "a mensagem de pronto sai às 15h".
239. 🔗 Também por HTTP (`GET /api/patio/fila`), com validação: identificador que não é UUID, mais de 300 ordens ou data inválida viram 400, não erro interno (teste de API).
240. Índice novo em `posvenda_envios(os_id)` para a consulta não varrer a tabela.

Lote 1 — pedidos abertos: Repetir pelo modelo

241. **A campanha passa a guardar o MODELO** (com `{primeiro_nome}`, `{carro}`…), nunca o texto já preenchido do primeiro cliente (tabela `comunicar_lotes`; teste de API).
242. O botão **Repetir** no histórico abre a campanha com o modelo e o público da original (navegador, 1440 e 375, gestor e atendente: o texto chega com `{primeiro_nome}`).
243. A repetição guarda de quem veio (`repete_lote`) e entra no histórico como `repeticao`.
244. Se a campanha original foi para uma lista escolhida na mão, o Repetir avisa que é preciso escolher para quem vai, em vez de mandar para todo mundo.
245. Lote de antes do Repetir devolve 404 com a explicação ("é de antes do Repetir, escreva de novo"), não um erro seco (teste de API).

Lote 2 — réguas ligadas a todos os eventos reais

246. 🔗 **Régua "Aprovou, falta o horário"**: orçamento aprovado no Orçador há N horas (padrão 4), sem horário na Agenda, convida a marcar. Rodar de novo não duplica (chave `aprovou:orc:<id>`).
247. 🔗 Não convida se o cliente já marcou horário depois de aprovar (Agenda), se o carro já tem ordem no Pátio, se aprovou há pouco ou há mais de 7 dias, ou se a régua está desligada (quatro testes).
248. 🔗 **Na hora de sair**, se o cliente marcou horário enquanto a mensagem esperava, ela é pulada com o motivo.
249. 🔗 **Régua "Faltou ao horário"**: N horas depois do horário perdido (padrão 2, até 48 h), convida a remarcar, sem cobrança.
250. 🔗 Quem remarcou ou veio não recebe; na hora de sair o carteiro confere de novo.
251. 🔗 **Régua "Orçamento vencendo"**: orçamento enviado e sem decisão que vence em até N dias (padrão 1) ganha o aviso da validade com o link e a data.
252. 🔗 Não repete o lembrete de "orçamento parado" do mesmo dia; decidido, vencido ou longe do vencimento não entra.
253. 🔗 Sem link público no orçamento ele não é inventado: a mensagem fica de fora com o motivo.
254. 🔗 **Régua "Carro pronto esperando"**: só depois que o aviso de pronto do Pátio saiu, N horas depois (padrão 24), com o link de acompanhar; respeita o "avisar pronto" do próprio Pátio.
255. 🔗 O lembrete usa a chave que o Pátio já entende (`patio_pronto_lembrete:<os>`), então a fila dele aparece na ordem certa.
256. Cada uma das quatro réguas liga e desliga sozinha, com o número de horas/dias que o gestor quer, dentro de uma faixa validada (testes de configuração).
257. Os quatro textos novos são validados: variável que não existe, falta do link obrigatório, promessa de preço e vocabulário proibido são recusados com a mensagem em português (testes puros e de API: 400 com o campo).
258. Navegador: o painel "Eventos reais" mostra as quatro réguas com texto e variáveis clicáveis, e um texto sem o link obrigatório mostra o erro na hora (1440 e 375).
259. Atendente vê o painel de réguas mas todos os campos ficam desativados (navegador).

Lote 3 — anti-spam

260. **Rodapé "responda PARAR"** em campanha e réguas de marketing, acrescentado só na hora de sair (o texto guardado na fila continua o original; teste do carteiro).
261. Lembrete de horário e avisos do carro não levam rodapé; texto que já diz PARAR não ganha o segundo; o rodapé nunca estoura as 2.000 letras (testes puros).
262. Frase do rodapé editável; precisa conter PARAR (400 com o campo se não tiver; navegador mostra o erro ao digitar).
263. **Só celular de verdade**: telefone fixo, DDD que não existe, número curto/longo e número de mentira (dígitos repetidos) ficam de fora com o motivo, antes de gastar cadência (testes puros e do carteiro).
264. 🔗 Número que já falhou como "sem WhatsApp" no Atendimento/WhatsApp no último ano não é tentado de novo.
265. A campanha e a prévia contam à parte os pulados por celular ruim (teste de API).
266. **Campanha não sai depois das 18h** (configurável, 8 a 24): espera o dia seguinte; pós-venda e avisos continuam saindo (teste do carteiro).
267. **Teto de campanhas por cliente em 30 dias** (padrão 3, 0 desliga): a quarta é pulada com o motivo (teste do carteiro e na criação da campanha).
268. **Freio automático**: se 5% (configurável) de quem recebeu a campanha pediu PARAR, o que falta é cancelado no meio, o lote é marcado e os gestores são chamados uma vez só (teste do carteiro).
269. 🔗 O aviso do freio cai no sino da Casa de cada gestor e de quem criou a campanha.
270. **Mensagem avulsa repetida** (mesmo texto, mesmo número, nos últimos 10 minutos) é recusada com 409: era o duplo clique que mandava duas vezes (teste puro).
271. Avulsa para fixo ou DDD inexistente não vira mensagem; devolve o motivo.
272. 🔗 **VOLTAR pelo WhatsApp**: quem saiu respondendo PARAR e depois escreve "VOLTAR / quero receber / pode mandar / reativar" volta à lista sozinho (gatilho no banco, testado em transação revertida).
273. 🔗 O gatilho não volta quem a equipe tirou na mão e não reage a texto comum (testado no banco).
274. **Painel "Cuidado com o cliente"** no Início: pediram PARAR, taxa, voltaram pelo WhatsApp, barrados por motivo (pediu para parar, número ruim, texto repetido, teto de campanhas) e campanhas freadas, com o nível (ok, atenção, alto) em português (navegador, 1440 e 375).
275. A taxa de PARAR acima de 3% fica em vermelho com o que fazer ("revise os textos e o público").
276. Rodapé, celular, teto, horário de marketing, freio e duplicata ficam configuráveis nas Réguas, com faixa validada no servidor.
277. Simular a rodada mostra o texto final com o rodapé e não grava nada (teste).

Lote 4 — hora exata de saída, agenda e resultados

278. **Prévia exata**: roda as réguas em simulação e mostra, para cada mensagem, o texto final (com rodapé) e **a hora exata em que ela sai**, respeitando janela, domingo, feriado, limites por rodada, por hora e por dia (navegador).
279. A simulação reproduz o carteiro rodada a rodada: rodadas de 15 em 15 minutos, lote máximo de 25, prioridade por tipo e depois pela hora (testes puros).
280. Teto de mensagens por cliente por dia e feriado entram na conta (teste puro).
281. A prévia diz também quem ficaria de fora e por quê, e que "nada foi gravado nem enviado".
282. **"Quando sai?"** em cada mensagem da fila: "hoje às 15:05, nº 4 da fila", com a ressalva de que é estimativa.
283. **Agenda por hora**: quantas saem em cada hora do dia e de que tipo, e quantas não cabem nos próximos dias (navegador).
284. Planilha da fila com o texto final e a hora estimada, só para quem exporta (gestor; atendente não vê o botão e a rota dá 403).
285. **Antecipar**: traz uma mensagem pendente para a próxima rodada (só gestor ou quem criou; recusa a que já foi pega pelo carteiro ou venceu).
286. Adiar o dia inteiro agora aceita um **tipo** ("adiar só as campanhas de sexta").
287. **Melhor horário e melhor dia** para enviar, calculados com as respostas reais e só quando há amostra mínima (teste puro).
288. **Tempo típico até responder** (mediana).
289. **Comparação com o período anterior** de mesmo tamanho: enviadas, responderam, agendaram e pediram PARAR, com a variação em % (verde/vermelho).
290. **Teste A/B** na campanha: metade recebe cada texto, a divisão é estável por telefone e equilibrada, e exige 40 clientes (teste de API: 400 com menos).
291. Os dois lados do A/B ficam ligados no mesmo grupo e aparecem nos Resultados com o vencedor só quando a diferença não é sorte (testes puros).
292. Ranking das campanhas com mais resposta no período.
293. 🔗 **Respostas que ninguém atendeu**: cliente respondeu a uma campanha ou régua e a conversa do Atendimento não tem resposta da equipe depois; lista no Início com o tempo de espera (PARAR não entra).
294. Todos os filtros novos de data e tipo viram 400 claro quando inválidos (teste de API com cinco casos).

Lote 5 — o dia em que o WhatsApp volta

295. 🔗 **Plano da retomada**: quantas saem na primeira meia hora (8), até 2 horas (25), quando a última sai e quanto sairia sem o freio (teste puro e navegador).
296. Os limites da retomada passaram a ser configuráveis (1–100 e 1–300) em vez de fixos no código.
297. 🔗 **Nas primeiras 2 horas só o essencial**: campanhas esperam; lembrete de horário e avisos do carro saem (teste do carteiro).
298. 🔗 **Triagem da fila acumulada**: por tipo, quanto espera há tempo demais e perdeu o sentido (lembrete do dia anterior, por exemplo), com sugestão de cancelar ou manter.
299. O gestor cancela só o que perdeu o sentido nos tipos marcados (confirmação antes; atendente só lê; navegador).
300. 🔗 **Aviso aos gestores**: "o WhatsApp parou, N mensagens esperando" e "o WhatsApp voltou, a fila sai devagar", uma vez por queda e uma por volta, no sino.
301. Banner no Início enquanto a retomada está em andamento, com o plano e o botão "ver o plano".
302. O gestor pode **encerrar a retomada** quando vê que o WhatsApp está firme (rota restrita a quem roda o carteiro).
303. "Por que não saiu?" agora explica a retomada: "o WhatsApp acabou de voltar, campanhas esperam as 2 primeiras horas".

Lote 6 — "por que não saiu" e detalhes de tela

304. "Por que não saiu?" explica celular que não é celular e número que já falhou como "sem WhatsApp" (teste de API).
305. Explica a campanha segurada depois das 18h e o teto de campanhas em 30 dias.
306. Diz, em tom de aviso e não de bloqueio, que a mensagem vai ganhar o rodapé PARAR na hora de sair (teste de API; nível `info`).
307. Corrigido: um passo de "informação" na explicação era mostrado como bloqueio; agora o nível `info` é respeitado.
308. O app passa a mostrar o campo que errou quando o servidor recusa um texto (o erro da API carrega o `campo`), usado nos textos das réguas e da reabordagem.
309. Servidor e app na versão 7.0.0 (cache e service worker novos; `rodada7.js` entra no cache offline).

Lote 7 — telas no celular e no ataque

310. Todos os painéis e janelas novos sem rolagem lateral a 375 px (Início, Mensagens, Campanhas, Réguas, prévia exata, por hora, retomada, reabordar; navegador).
311. **Ataque**: nome de cliente, resposta e texto com `<img onerror>`, `<script>` e `<b>` vindos do servidor aparecem como texto, nunca como elemento (navegador, pessoa com HTML no nome).
312. O atendente vê tudo o que é leitura (painel, prévia, por hora, retomada, reabordar) mas não vê o que é de gestor: planilha, cancelar na triagem, enfileirar (navegador, 1440 e 375).
313. Zero erro de console em todos os roteiros (gestor e atendente, 1440 e 375).
314. Rotas novas só existem com regra em `acesso.js`; sem login dão 401 e com papel errado, 403 (testes de API para oito rotas).
315. As rotas caras (prévia exata, reabordar, resultados avançados, planilha) entram no limite de 20 por minuto.
316. Nenhum segredo novo no código (`npm run segredos` sem achado novo).

Lote 8 — cada rota e cada aviso conferidos um a um (testes de API e do carteiro)

317. 🔗 A prévia exata roda com as quatro réguas novas (aprovou, faltou, vencendo, carro pronto esperando), testadas uma por uma.
318. A tela de prévia antiga (`/api/previa?regua=`) também aceita as réguas novas; régua inventada dá 400.
319. Antecipar uma mensagem que o carteiro já pegou dá 409, sem mexer nela.
320. Antecipar uma mensagem vencida dá 409.
321. Antecipar uma mensagem que não existe dá 404.
322. Antecipar: o atendente só mexe na que ele mesmo criou (403 na dos outros, 200 na dele).
323. A triagem cancela o lembrete velho que perdeu o sentido e **mantém** a campanha que ainda vale.
324. Encerrar a retomada: atendente recebe 403, gestor 200.
325. 🔗 A fila do Pátio por HTTP responde no formato `versao: r7` (teste de API).
326. A lista de lotes guardados responde para a equipe (sem devolver o texto inteiro de cada um).
327. Reabordar com `dias=9999` olha no máximo 180 dias.
328. 🔗 Aviso do WhatsApp: se não há nada na fila, uma queda não incomoda ninguém.
329. 🔗 Com fila, a queda avisa os dois gestores (teste do carteiro).
330. 🔗 A chave do aviso é a da queda: o sino não repete o mesmo aviso a cada rodada.
331. 🔗 O aviso de volta diz os limites da primeira meia hora (8).
332. 🔗 WhatsApp normal não gera aviso nenhum.
333. 🔗 Reabordar: quem pediu para não receber fica de fora da lista (teste com banco falso).
334. Reabordar: o telefone fixo fica de fora da lista.
335. Reabordar: enfileirar de novo o mesmo orçamento não cria a segunda mensagem (1 criada, 1 repetida).
336. 🔗 Depois de enfileirar, a leitura seguinte já conta o orçamento como "já reabordado".
337. As rotas caras (prévia exata, resultados, planilha) dão 429 depois de 20 por minuto.
338. O limite é por pessoa: o atendente continua usando enquanto o gestor espera.
339. "Quando sai?" responde pela API com o rótulo da saída.
340. A agenda por hora responde com as horas e o tamanho da fila.
341. A planilha da fila abre para o gestor (200).

### Como verifiquei

- **119 melhorias numeradas (223 a 341), 39 com ligação entre sistemas (🔗).** Os itens 223 a 245 são os três pedidos abertos.
- `npm test`: **307 testes verdes** (253 de antes + 54 desta rodada: 19 de regras puras em `testes-rodada7.mjs`, 7 de geradores, 13 do carteiro e 15 de API). O teste de versão da Rodada 5 foi atualizado para 7.0.0.
- `npm run check` limpo (inclui `rotas7.js`, `r7.js`, `dados7.js`, `public/rodada7.js` e o roteiro de navegador).
- **Navegador de verdade** (Chrome + puppeteer-core, 1440 px e 375 px, gestor e atendente, porta 3951 com o mock): `scripts/navegador-rodada7.mjs`, 82 verificações, sem rolagem lateral e sem erro de console.
- **Banco real, só leitura ou revertido:** VOLTAR e a função da fila do Pátio testados em blocos que terminam em `RAISE EXCEPTION 'TESTE_REVERTIDO'`; `get_advisors` de segurança sem alerta novo (só os 3 avisos que já existiam).
- **Migrações:** `r7_c5_comunicar_base`, `r7_c5_regras_extra`, `r7_c5_lotes_politica`.
- **Nada foi publicado**; nenhum usuário de teste criado; nenhuma mensagem real saiu.

### Pendências

- **Prontidão e projeção** (painéis do Início) ainda não conhecem as quatro réguas novas; elas funcionam e aparecem na prévia exata.
- **Pátio:** passar a chamar `r7_c5_fila_do_patio` na tela da ordem (contrato na seção 15 do CONTRATOS.md).
- **Atendimento:** abrir a conversa direto pelo `conversa_id` da lista de respostas sem atender.
- **Publicar:** é com o coordenador (Central); depois rodar "Prévia exata" uma vez e olhar a retomada se o WhatsApp tiver caído.


## Rodada 9 (19-20/11/2026)

- **R9-COM-001** · aviso · O Início explica onde trocar a chave recusada do WhatsApp. · `9301455`
- **R9-COM-002** · texto · O histórico vazio orienta a conferir a conexão e as réguas. · `9301455`
- **R9-COM-003** · enxugar · O Início remove a data decorativa acima do título. · `9301455`
- **R9-COM-004** · tela · Prévia de hoje ganha prioridade visual. · `9301455`
- **R9-COM-005** · enxugar · Rodar agora e ações secundárias ficam em Mais ações. · `9301455`
- **R9-COM-006** · enxugar · Indicadores detalhados ficam em Mais indicadores. · `9301455`
- **R9-COM-007** · enxugar · Campanhas, Clientes e Satisfação ficam em Mais. · `9301455`
- **R9-COM-008** · tela · Mais sinaliza quando uma de suas telas está ativa. · `9301455`
- **R9-COM-009** · acessibilidade · Textos secundários ganham contraste nos dois temas. · `9301455`
- **R9-COM-010** · celular · Navegação e botões da tela têm área mínima de 44 px. · `9301455`
- **R9-COM-011** · acessibilidade · Controles exibem contorno visível ao navegar com teclado. · `9301455`
- **R9-COM-012** · tela · Números dos indicadores mantêm largura uniforme. · `9301455`
- **R9-COM-013** · conserto · Atualizar o Início mantém Mais ações e Mais indicadores abertos. · `9c68d71`
- **R9-COM-014** · conserto · Uma abertura lenta do Início não substitui a tela para a qual a pessoa já navegou. · `9c68d71`
- **R9-COM-015** · conserto · A resposta do WhatsApp atualiza apenas o cartão que iniciou a consulta. · `9c68d71`
- **R9-COM-016** · acessibilidade · Requisições antigas não retiram o indicador de carregamento da tela atual. · `9c68d71`
- **R9-COM-017** · teste · O Chrome verifica por clique e teclado os painéis dos dois apps com tráfego externo bloqueado. · `9c68d71`
- **R9-COM-018** · conserto · Respostas atrasadas de Réguas, Mensagens, Campanhas, Clientes e Satisfação deixam a aba atual intacta. · `e6bc7ed`
- **R9-COM-019** · conserto · Uma atualização em segundo plano deixa a navegação em andamento terminar. · `e6bc7ed`
- **R9-COM-020** · aviso · Falha ao atualizar em segundo plano mantém a tela visível e dá um aviso. · `e6bc7ed`
- **R9-COM-021** · texto · A contagem inicial de Mensagens indica quando a lista continua em outra página. · `290e36a`
- **R9-COM-022** · acessibilidade · O leitor de tela recebe a contagem atualizada de mensagens. · `290e36a`
- **R9-COM-023** · conserto · Carregar mais descarta a página atrasada de um filtro que já mudou. · `290e36a`
- **R9-COM-024** · conserto · Carregar mais mantém um único manipulador para ações da lista. · `290e36a`
- **R9-COM-025** · conserto · A busca de mensagens pendente é descartada quando a pessoa sai da lista. · `290e36a`
- **R9-COM-026** · conserto · Um período invertido preserva o filtro válido e deixa a opção de limpar visível. · `290e36a`
- **R9-COM-027** · conserto · A busca de clientes mostra apenas resultados do texto atual. · `290e36a`
- **R9-COM-028** · aviso · Falha ao buscar clientes mostra um aviso e preserva os resultados anteriores. · `290e36a`
- **R9-COM-029** · teste · O roteiro protegido confere e captura os painéis nos temas claro e escuro. · `8e5b653`
- **R9-COM-030** · teste · O Chrome reproduz a navegação durante consulta atrasada e uma atualização que falha. · `8e5b653`
- **R9-COM-031** · teste · O roteiro verifica que um período invertido preserva o filtro e pode ser limpo. · `8e5b653`
- **R9-COM-032** · conserto · A ficha de um cliente ignora respostas de outra ficha ou de uma ficha já fechada. · `ea9c56f`
- **R9-COM-033** · aviso · A abertura da ficha pode ser repetida pelo aviso de erro. · `ea9c56f`
- **R9-COM-034** · aviso · Uma falha de atualização mantém a ficha atual visível. · `ea9c56f`
- **R9-COM-035** · acessibilidade · A ficha recebe foco ao abrir e o recupera após atualizar os controles. · `ea9c56f`
- **R9-COM-036** · conserto · A resposta da prévia não altera outra janela aberta durante a consulta. · `e5040f5`
- **R9-COM-037** · aviso · A prévia oferece nova tentativa quando a consulta falha. · `e5040f5`
- **R9-COM-038** · conserto · A lista de aniversários ignora respostas de uma janela que já foi fechada. · `e5040f5`
- **R9-COM-039** · aviso · A lista de aniversários oferece nova tentativa quando a consulta falha. · `e5040f5`
- **R9-COM-040** · acessibilidade · A prévia e os aniversários indicam carregamento para tecnologia assistiva. · `e5040f5`
- **R9-COM-041** · acessibilidade · Ao fechar uma janela cujo conteúdo foi substituído, o foco volta ao controle que a abriu. · `e5040f5`
- **R9-COM-042** · acessibilidade · O foco entra na janela imediatamente e prioriza o primeiro controle visível do formulário. · `e5040f5`
- **R9-COM-043** · conserto · O cancelamento de campanha atualiza o histórico só enquanto a aba ainda é a mesma. · `044da23`
- **R9-COM-044** · aviso · Falha ao cancelar campanha aparece como erro. · `044da23`
- **R9-COM-045** · conserto · A abertura da campanha descarta a consulta se outra abertura, janela ou navegação tomar seu lugar. · `044da23`
- **R9-COM-046** · aviso · A abertura da campanha informa quando a lista de segmentos não pode ser carregada. · `044da23`
- **R9-COM-047** · conserto · Mudar o segmento ou seu valor invalida a contagem anterior antes de permitir avançar. · `044da23`
- **R9-COM-048** · conserto · Uma resposta atrasada deixa intacta a prévia do público selecionado depois. · `044da23`
- **R9-COM-049** · aviso · A prévia de segmento pode ser repetida após uma falha. · `044da23`
- **R9-COM-050** · acessibilidade · A prévia do segmento sinaliza a consulta e anuncia o resultado. · `044da23`
- **R9-COM-051** · conserto · Editar o valor ou adotar uma sugestão desvincula o segmento salvo anteriormente. · `044da23`
- **R9-COM-052** · conserto · A sugestão da IA deixa intacto o assistente que substituiu o passo de origem. · `044da23`
- **R9-COM-053** · conserto · A busca de destinatário avulso descarta resultados de consultas anteriores. · `044da23`
- **R9-COM-054** · aviso · A busca de destinatário informa falha de consulta separadamente da lista vazia. · `044da23`
- **R9-COM-055** · conserto · Os botões de IA e teste no próprio celular deixam de inserir uma variável inexistente no texto. · `044da23`
- **R9-COM-056** · conserto · As variáveis respeitam o limite de 2.000 caracteres ao editar a mensagem. · `044da23`
- **R9-COM-057** · acessibilidade · O assistente anuncia o passo atual para leitores de tela. · `044da23`
- **R9-COM-058** · conserto · O assistente recusa agendamento inválido ou passado antes de tentar gravar. · `044da23`
- **R9-COM-059** · conserto · A confirmação atrasada do envio preserva a janela e o rascunho abertos depois. · `044da23`
- **R9-COM-060** · teste · O cenário de adiamento seletivo usa validade posterior ao novo horário e confere a data gravada. · `fb90dce`
- **R9-COM-061** · teste · O Chrome verifica o bloqueio do avanço com a prévia desatualizada nos dois temas e larguras, com escritas e rede externa bloqueadas. · `ee3c8a5`
- **R9-COM-062** · aviso · Falha ao carregar prazos aparece separada de uma lista vazia. · `41fc2d5`
- **R9-COM-063** · conserto · A nova tentativa recupera prazos sem perder edições nas réguas. · `41fc2d5`
- **R9-COM-064** · acessibilidade · Após recuperar prazos, o foco passa para o primeiro controle disponível. · `41fc2d5`
- **R9-COM-065** · conserto · Descartar limpa o rascunho local. · `41fc2d5`
- **R9-COM-066** · conserto · O botão de IA fica fora do tratamento dos chips de variáveis. · `41fc2d5`
- **R9-COM-067** · conserto · A inserção de uma variável respeita o limite da mensagem. · `41fc2d5`
- **R9-COM-068** · acessibilidade · A pausa geral tem nome estável para leitor de tela. · `41fc2d5`
- **R9-COM-069** · acessibilidade · O alternador de domingo identifica a ação de envio. · `41fc2d5`
- **R9-COM-070** · acessibilidade · O alternador de horário comercial identifica a restrição. · `41fc2d5`
- **R9-COM-071** · acessibilidade · O total de alterações pendentes é anunciado. · `41fc2d5`
- **R9-COM-072** · conserto · Mudar o horário atualiza a prévia de todas as réguas. · `41fc2d5`
- **R9-COM-073** · conserto · Restaurar o valor padrão limpa o estado de alteração. · `41fc2d5`
- **R9-COM-074** · conserto · O salvamento ignora cliques repetidos. · `41fc2d5`
- **R9-COM-075** · acessibilidade · Uma janela invertida leva o foco ao horário inicial. · `41fc2d5`
- **R9-COM-076** · acessibilidade · Um link inválido leva o foco ao campo de avaliação e explica os formatos aceitos. · `41fc2d5`
- **R9-COM-077** · conserto · O formulário evita edições e descarte durante o salvamento. · `41fc2d5`
- **R9-COM-078** · conserto · A resposta do salvamento preserva a tela aberta após sair de Réguas. · `41fc2d5`
- **R9-COM-079** · acessibilidade · O botão da mensagem de regra anuncia se ela está aberta. · `41fc2d5`
- **R9-COM-080** · acessibilidade · O nome Regra ativa é associado diretamente à caixa de seleção. · `41fc2d5`
- **R9-COM-081** · conserto · Criar uma regra usa o retorno da gravação e elimina uma consulta que podia indicar falha após o cadastro. · `41fc2d5`
- **R9-COM-082** · conserto · Os totais em Clientes acompanham os resultados da busca. · `d6e492a`
- **R9-COM-083** · acessibilidade · A lista de clientes anuncia o carregamento da pesquisa. · `d6e492a`
- **R9-COM-084** · aviso · A busca de clientes exibe a falha e permite repetir o mesmo termo. · `d6e492a`
- **R9-COM-085** · texto · O resultado vazio orienta a conferir nome, telefone ou placa. · `d6e492a`
- **R9-COM-086** · conserto · O alternador impede uma segunda ação enquanto libera mensagens. · `d6e492a`
- **R9-COM-087** · conserto · A ficha aberta reflete a nova permissão de mensagens e atualiza suas ações. · `d6e492a`
- **R9-COM-088** · conserto · A confirmação de parar mensagens bloqueia cliques repetidos. · `d6e492a`
- **R9-COM-089** · conserto · A resposta do pedido de parar preserva uma janela aberta depois. · `d6e492a`
- **R9-COM-090** · conserto · O alternador permanece desligado após a confirmação, inclusive se a janela tiver sido fechada durante a gravação. · `d6e492a`
- **R9-COM-091** · acessibilidade · Uma data em formato inválido devolve o foco ao campo de aniversário. · `d6e492a`
- **R9-COM-092** · conserto · Salvar aniversário bloqueia gravações repetidas enquanto aguarda resposta. · `d6e492a`
- **R9-COM-093** · conserto · Salvar aniversário preserva a janela aberta depois. · `d6e492a`
- **R9-COM-094** · acessibilidade · As opções de satisfação anunciam qual foi selecionada. · `d6e492a`
- **R9-COM-095** · acessibilidade · O erro no registro de satisfação é anunciado. · `d6e492a`
- **R9-COM-096** · conserto · A busca de satisfação ignora resultados de pesquisas antigas. · `d6e492a`
- **R9-COM-097** · conserto · Editar a busca limpa o cliente selecionado antes de permitir salvar. · `d6e492a`
- **R9-COM-098** · aviso · A busca de satisfação distingue erro de consulta de resultado vazio. · `d6e492a`
- **R9-COM-099** · acessibilidade · O registro incompleto leva o foco ao cliente ou à escolha de satisfação. · `d6e492a`
- **R9-COM-100** · conserto · O retorno de um registro de satisfação preserva a tela aberta depois. · `d6e492a`

## Rodada 10 (20/11/2026)

- **R10-COM-001** ? seguran?a ? Roteiro compartilhado confirma a identidade dos dois mocks antes de abrir o Chrome (teste testes-r10-mock.mjs) ? `4cbe2d9`
- **R10-COM-002** · conserto · O checklist mantém o aviso se o último teste de envio estiver datado no futuro (teste R10-COM-002 em testes-r10-prontidao.mjs) · `4debb38`
- **R10-COM-003** · conserto · O checklist mantém o aviso se a última rodada do carteiro estiver datada no futuro (teste R10-COM-003 em testes-r10-prontidao.mjs) · `4debb38`
- **R10-COM-004** · segurança · Nome do perfil recusa valores que não sejam texto (teste R10-COM-004 em testes-r10-perfil.mjs) · `c2b65f6`
- **R10-COM-005** · segurança · Cargo do perfil recusa objetos e mantém a opção de limpar o campo (teste R10-COM-005 em testes-r10-perfil.mjs) · `c2b65f6`
- **R10-COM-006** · segurança · Telefone do perfil recusa listas e preserva a normalização do DDD (teste R10-COM-006 em testes-r10-perfil.mjs) · `c2b65f6`
- **R10-COM-007** · segurança · A cor do perfil exige texto hexadecimal ou campo limpo (teste R10-COM-007 em testes-r10-perfil.mjs) · `c2b65f6`
- **R10-COM-008** · segurança · Preferências do perfil recusam listas em vez de tratá-las como configuração vazia (teste R10-COM-008 em testes-r10-perfil.mjs) · `c2b65f6`
- **R10-COM-009** · segurança · A validação de perfil recusa corpo nulo ou de tipo incompatível (teste R10-COM-009 em testes-r10-perfil.mjs) · `3a4944f`
- **R10-COM-010** · conserto · Cargo acima de 60 caracteres recebe aviso antes de salvar (teste R10-COM-010 em testes-r10-perfil.mjs) · `3a4944f`
- **R10-COM-011** · conserto · Telefone com letras recebe aviso e a máscara comum continua aceita (teste R10-COM-011 em testes-r10-perfil.mjs) · `3a4944f`
- **R10-COM-012** · conserto · Preferências de notificação inválidas recebem aviso antes de salvar (teste R10-COM-012 em testes-r10-perfil.mjs) · `3a4944f`
- **R10-COM-013** · segurança · A API exige título de tarefa em texto (teste R10-COM-013 em testes-rodada7-api.mjs) · `5d99dff`
- **R10-COM-014** · segurança · A API recusa descrição de tarefa enviada como objeto (teste R10-COM-014 em testes-rodada7-api.mjs) · `5d99dff`
- **R10-COM-015** · conserto · Descrição de tarefa acima de 2.000 caracteres recebe aviso antes de salvar (teste R10-COM-015 em testes-rodada7-api.mjs) · `5d99dff`
- **R10-COM-016** · conserto · Prioridade de tarefa fora da escala recebe aviso antes de salvar (teste R10-COM-016 em testes-rodada7-api.mjs) · `5d99dff`
- **R10-COM-017** · conserto · Prazo de tarefa de tipo incompatível recebe aviso antes de salvar (teste R10-COM-017 em testes-rodada7-api.mjs) · `5d99dff`
- **R10-COM-018** · segurança · Atualização de consentimento exige valor booleano explícito (teste R10-COM-018 em testes-rodada7-api.mjs) · `5d99dff`
- **R10-COM-019** · segurança · A reabordagem rejeita listas no lugar do mapa de textos (teste R10-COM-019 em testes-rodada7-api.mjs) · `782301e`
- **R10-COM-020** · segurança · Cada mensagem de reabordagem exige texto (teste R10-COM-020 em testes-rodada7-api.mjs) · `782301e`
- **R10-COM-021** · conserto · Horário de envio recusa valores booleanos (teste R10-COM-021 em testes-rodada7-api.mjs) · `782301e`
- **R10-COM-022** · segurança · A reabordagem rejeita seleções inválidas de orçamentos antes de consultar o público (teste R10-COM-022 em testes-rodada7-api.mjs) · `782301e`
- **R10-COM-023** · segurança · O filtro de reabordagem só aceita motivos conhecidos (teste R10-COM-023 em testes-rodada7-api.mjs) · `782301e`
- **R10-COM-024** · segurança · O escopo da triagem exige valor booleano quando informado (teste R10-COM-024 em testes-rodada7-api.mjs) · `782301e`
- **R10-COM-025** · conserto · Resultados avançados recusam datas inexistentes antes de consultar o período (teste R10-COM-025 em testes-rodada7-api.mjs) · `c7fa7c2`
- **R10-COM-026** · conserto · O relatório de uma régua recusa datas inválidas (teste R10-COM-026 em testes-rodada7-api.mjs) · `c7fa7c2`
- **R10-COM-027** · conserto · A comparação entre réguas explica o formato esperado quando recebe data inválida (teste R10-COM-027 em testes-rodada7-api.mjs) · `c7fa7c2`

- **R10-COM-028** · segurança · A nota de satisfação aceita somente valores de 1 a 5 (teste R10-COM-028 em testes-rodada7-api.mjs). · `6e9e897`
- **R10-COM-029** · segurança · A API recusa comentários acima de 1.000 caracteres antes de gravar (teste R10-COM-029 em testes-rodada7-api.mjs). · `6e9e897`
- **R10-COM-030** · conserto · Um ID inválido de envio bloqueia o registro de satisfação e informa qual vínculo corrigir (teste R10-COM-030 em testes-rodada7-api.mjs). · `6e9e897`
- **R10-COM-031** · conserto · Um ID inválido de agendamento bloqueia o registro de satisfação e informa qual vínculo corrigir (teste R10-COM-031 em testes-rodada7-api.mjs). · `6e9e897`
- **R10-COM-032** · segurança · O nome de segmento precisa ser texto de 2 a 60 caracteres após normalizar os espaços (testes R10-COM-032 em testes-rodada7-api.mjs). · `6e9e897`
- **R10-COM-033** · teste · Chrome cobre carregamento, nova tentativa e foco nas janelas de prévia e aniversários (navegador-janelas-r10.mjs). · `73c64a1`
- **R10-COM-034** · segurança · A triagem rejeita toda a seleção se houver um tipo inválido, antes de cancelar mensagens (teste R10-COM-034 em testes-rodada7-api.mjs). · `ba22840`
- **R10-COM-035** · segurança · Reagendar um dia recusa tipo desconhecido, evitando ampliar o reagendamento para todas as mensagens (teste R10-COM-035 em testes-rodada7-api.mjs). · `5524d71`
- **R10-COM-036** · conserto · A data do reagendamento em lote exige texto em formato AAAA-MM-DD (teste R10-COM-036 em testes-rodada7-api.mjs). · `5524d71`
- **R10-COM-037** · segurança · A análise de aniversários rejeita listas JSON no campo de texto (teste R10-COM-037 em testes-rodada7-api.mjs). · `5524d71`
- **R10-COM-038** · conserto · Um aniversário inválido bloqueia a gravação parcial e indica qual seleção conferir (teste R10-COM-038 em testes-rodada7-api.mjs). · `5524d71`
- **R10-COM-039** · segurança · A gravação recusa lotes com mais de 3.000 aniversários e informa o limite (teste R10-COM-039 em testes-rodada7-api.mjs). · `5524d71`
- **R10-COM-040** · segurança · O detalhe do pedido ao gestor exige texto (teste R10-COM-040 em testes-rodada7-api.mjs). · `5524d71`
- **R10-COM-041** · segurança · Prévia de campanha exige mensagem em texto. (teste R10-COM-041 em testes-rodada7-api.mjs) · `f410f11`
- **R10-COM-042** · segurança · Envio de campanha recusa objetos no campo da mensagem. (teste R10-COM-042 em testes-rodada7-api.mjs) · `f410f11`
- **R10-COM-043** · segurança · Envio de teste recusa listas no campo de telefone. (teste R10-COM-043 em testes-rodada7-api.mjs) · `f410f11`
- **R10-COM-044** · segurança · Envio de teste recusa listas no campo da mensagem. (teste R10-COM-044 em testes-rodada7-api.mjs) · `f410f11`
- **R10-COM-045** · segurança · Atualização do resumo exige confirmação booleana quando informada. (teste R10-COM-045 em testes-rodada7-api.mjs) · `f410f11`
- **R10-COM-046** · segurança · Recusa de campanha exige motivo em texto quando informado. (teste R10-COM-046 em testes-rodada7-api.mjs) · `f410f11`
- **R10-COM-047** · segurança · A importação informa quando a planilha ultrapassa 2.000 linhas, antes de gravar (teste testes-rodada7-api) · `66d554d`
- **R10-COM-048** · segurança · A importação rejeita linhas que não são objetos antes de gravar (teste testes-rodada7-api) · `66d554d`
- **R10-COM-049** · segurança · O reagendamento de uma mensagem rejeita data enviada como lista (teste testes-rodada7-api) · `66d554d`
- **R10-COM-050** · segurança · O reagendamento do dia rejeita data enviada como lista (teste testes-rodada7-api) · `66d554d`
- **R10-COM-051** · segurança · O rodapé de saída exige texto com a palavra PARAR (teste testes-rodada7-api) · `66d554d`
- **R10-COM-052** · segurança · A escrita com IA exige um pedido em texto (teste testes-rodada7-api) · `66d554d`

- **R10-COM-053** · conserto · Reagendamento individual informa conflito quando o carteiro assume o envio antes da atualização (teste R10-COM-053 em testes-rodada7-api.mjs) · `058cbaf`
- **R10-COM-054** · conserto · Reagendamento do dia só conta mensagens efetivamente atualizadas (teste R10-COM-054 em testes-rodada7-api.mjs) · `058cbaf`

- **R10-COM-055** · segurança · Reabordagem exige período inteiro entre 1 e 180 dias (teste R10-COM-055 em testes-rodada7-api.mjs) · 482076c
- **R10-COM-056** · segurança · Reabordagem recusa uma seleção explícita de motivos vazia (teste R10-COM-056 em testes-rodada7-api.mjs) · 482076c
- **R10-COM-057** · conserto · Reabordagem sinaliza modelos enviados para motivos desconhecidos (teste R10-COM-057 em testes-rodada7-api.mjs) · 482076c
- **R10-COM-058** · segurança · A consulta de orçamentos recusados exige período em dias inteiros (teste R10-COM-058 em testes-rodada7-api.mjs) · 2cdceea
- **R10-COM-059** · segurança · A fila do Pátio recusa intervalo de horas não finito ou fora da faixa (teste R10-COM-059 em testes-rodada7-api.mjs) · 2cdceea
- **R10-COM-060** · conserto · Respostas pendentes sinalizam intervalo inválido antes de consultar (teste R10-COM-060 em testes-rodada7-api.mjs) · 2cdceea
- **R10-COM-061** · conserto · A prévia exata sinaliza opção inválida de inclusão da fila (teste R10-COM-061 em testes-rodada7-api.mjs) · 2cdceea
- **R10-COM-062** · conserto · A agenda por hora distingue dia omitido de dia vazio (teste R10-COM-062 em testes-rodada7-api.mjs) · 2cdceea
- **R10-COM-063** · segurança · A reabordagem recusa data de calendário impossível antes de montar a fila (teste R10-COM-063 em testes-rodada7-api.mjs) · 2cdceea
- **R10-COM-064** · segurança · Réguas exigem booleanos nos alternadores e evitam desligamento por texto (teste R10-COM-064 em testes-rodada7-api.mjs) · 5090769
- **R10-COM-065** · segurança · Réguas recusam mensagens que não sejam texto preenchido dentro do limite (teste R10-COM-065 em testes-rodada7-api.mjs) · 5090769
- **R10-COM-066** · segurança · Horas da janela de envio exigem números inteiros (teste R10-COM-066 em testes-rodada7-api.mjs) · 5090769
- **R10-COM-067** · conserto · Hora de envio recusa texto extra após o horário (teste R10-COM-067 em testes-rodada7-api.mjs) · 5090769
- **R10-COM-068** · segurança · Link de avaliação inválido recebe erro sem limpar a configuração gravada (teste R10-COM-068 em testes-rodada7-api.mjs) · 5090769
- **R10-COM-069** · conserto · Rodapé de descadastro informa quando está fora do limite aceito (teste R10-COM-069 em testes-rodada7-api.mjs) · 5090769
- **R10-COM-070** · segurança · Cadastro e edição de regra exigem nome preenchido em texto (teste R10-COM-070 em testes-rodada7-api.mjs) · 4db1b9e
- **R10-COM-071** · segurança · Regras aceitam somente termos de serviço em texto e dentro do limite (teste R10-COM-071 em testes-rodada7-api.mjs) · 4db1b9e
- **R10-COM-072** · conserto · Regras informam erro ao receber prazo fracionário (teste R10-COM-072 em testes-rodada7-api.mjs) · 4db1b9e
- **R10-COM-073** · conserto · Regras informam erro em mensagem longa antes de truncar o conteúdo (teste R10-COM-073 em testes-rodada7-api.mjs) · 4db1b9e
- **R10-COM-074** · segurança · O estado da regra exige confirmação booleana no cadastro e na edição (teste R10-COM-074 em testes-rodada7-api.mjs) · 4db1b9e
- **R10-COM-075** · segurança · A ordem da regra exige inteiro dentro da faixa da coluna (teste R10-COM-075 em testes-rodada7-api.mjs) · 4db1b9e

## Rodada 22 (09/12/2026) — disparo por arquivo

Pedido do chefe: "coloca um arquivo CSV com nome e número, mostra a quantia de contatos, coloca a mensagem e ele dispara".
Mora em Campanhas › **Disparo por arquivo** (só gestor/admin, permissão `disparo`). Relato: `indycar-ferramentas/r8/feito/R22-disparador.md`.

- **R22-COM-001** · novo · Leitor da lista no navegador (`public/disparo-lista.js`, o mesmo arquivo que o servidor importa): vírgula, ponto e vírgula ou tab, com ou sem cabeçalho, colunas em qualquer ordem, aspas, UTF-8, Windows-1252 e UTF-16, lista colada; junta repetidos e separa inválidos com linha e motivo (teste testes-r22)
- **R22-COM-002** · novo · `POST /api/disparo/conferir` e `POST /api/disparo` (`rotas22.js`): a lista vira uma campanha de sempre (`executarCampanha`): mesma fila, carteiro, limite por dia, rodapé PARAR, freio automático e "retida" com o WhatsApp parado; ninguém vira cliente nem lead (teste testes-r22)
- **R22-COM-003** · segurança · Quem respondeu PARAR sem ter cadastro fica de fora pelo telefone do envio respondido (`telefonesQuePararam`); o número confirmado na tela tem de bater com a conta do servidor (409 `lista_mudou`) (teste testes-r22)
- **R22-COM-004** · novo · Pausar e Retomar um lote (`/api/lotes/:id/pausar|retomar`, `dados22.js`), sem coluna nova: as pendentes viram `cancelado` com o motivo "disparo em pausa" e voltam espalhadas pelo limite do dia (teste testes-r22)
- **R22-COM-005** · conserto · O fechar (×) das janelas tem 44 px de toque no celular
