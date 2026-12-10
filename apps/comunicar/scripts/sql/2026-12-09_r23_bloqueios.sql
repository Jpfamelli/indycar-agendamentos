-- Rodada 23 (09/12/2026) — LISTA DE BLOQUEIO POR TELEFONE do Comunicar.
--
-- Antes: o PARAR só ficava gravado no cadastro do cliente (clientes.aceita_mensagens) ou, para quem
-- não é cliente, no envio respondido nas últimas 72 h. Um número de fora do cadastro (lista do disparo
-- por arquivo) que pedisse PARAR depois disso não ficava em lugar nenhum e podia receber de novo.
-- Agora: todo PARAR pelo WhatsApp grava o telefone em comunicar_bloqueios, seja cliente ou não, com ou
-- sem envio recente. "Voltar" pelo WhatsApp tira o número da lista (mesma regra de 180 dias do cliente).
-- A tabela só é lida e escrita pelo servidor (service_role) e pelos gatilhos; nada de navegador.

create table if not exists public.comunicar_bloqueios (
  telefone   text primary key check (telefone ~ '^[0-9]{8,20}$'),   -- DDD + número, como normalizar_telefone devolve
  origem     text not null default 'whatsapp' check (origem in ('whatsapp', 'equipe')),
  texto      text,                                                  -- o que a pessoa escreveu (até 80 caracteres)
  criado_por text,
  criado_em  timestamptz not null default now()
);
comment on table public.comunicar_bloqueios is 'Telefones que pediram para não receber mensagens da oficina (PARAR), clientes ou não. O Comunicar nunca envia para um número desta lista.';

alter table public.comunicar_bloqueios enable row level security;
revoke all on public.comunicar_bloqueios from anon, authenticated;
grant select, insert, update, delete on public.comunicar_bloqueios to service_role;

-- quem já tinha pedido PARAR antes desta lista existir
insert into public.comunicar_bloqueios (telefone, texto, criado_em)
select distinct on (x.t) x.t, left(x.resposta, 80), coalesce(x.respondido_em, now())
  from (select public.normalizar_telefone(e.telefone) as t, e.resposta, e.respondido_em
          from public.posvenda_envios e where e.resposta_tipo = 'parar') x
 where x.t ~ '^[0-9]{8,20}$'
   and not exists (select 1 from public.clientes c where c.telefone_e164 = x.t and c.aceita_mensagens)
 order by x.t, x.respondido_em
on conflict (telefone) do nothing;

insert into public.comunicar_bloqueios (telefone, texto, criado_em)
select distinct on (c.telefone_e164) c.telefone_e164, left(replace(c.aceita_mensagens_motivo, 'pediu pelo WhatsApp: ', ''), 80), coalesce(c.aceita_mensagens_em, now())
  from public.clientes c
 where c.aceita_mensagens is false and c.aceita_mensagens_motivo like 'pediu pelo WhatsApp:%' and c.telefone_e164 ~ '^[0-9]{8,20}$'
 order by c.telefone_e164, c.aceita_mensagens_em
on conflict (telefone) do nothing;

create or replace function public.comunicar_registrar_resposta()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_env public.posvenda_envios%rowtype;
  v_tel text; v_txt text; v_tipo text; v_cli uuid; v_cfg public.posvenda_config%rowtype;
  v_corpo text; v_primeiro text; v_parar boolean;
begin
  if new.direcao is distinct from 'entrada' then return new; end if;
  v_txt := lower(trim(coalesce(new.corpo, '')));
  if v_txt = '' then return new; end if;
  v_tel := public.normalizar_telefone(new.telefone);
  if v_tel is null then return new; end if;

  v_parar := v_txt ~ '^[^[:alnum:]]*(parar|pare|p[aá]ra|stop|sair|remover|cancelar|descadastrar|descadastre)[^[:alnum:]]*$'
          or v_txt ~ 'descadastr'
          or v_txt ~ '(^|[^[:alnum:]])chega de mensag'
          or v_txt ~ '(^|[^[:alnum:]])n[aã]o quero (mais )?(receber|mensag)'
          or v_txt ~ '(^|[^[:alnum:]])(parar|pare|p[aá]ra) (de )?(me )?(mandar|enviar|receber)'
          or v_txt ~ '(^|[^[:alnum:]])(sair|me (tire|tira|remov[ae]|exclu[ai]))[^.!?]{0,15}(lista|contato|n[uú]mero)';

  -- rodada 23: o telefone entra na lista de bloqueio, seja cliente ou não, com ou sem envio recente
  if v_parar then
    begin
      insert into public.comunicar_bloqueios (telefone, texto) values (v_tel, left(new.corpo, 80))
      on conflict (telefone) do nothing;
    exception when others then null;
    end;
  end if;

  select e.* into v_env from public.posvenda_envios e
   where e.status = 'enviado' and e.respondido_em is null
     and e.enviado_em > now() - interval '72 hours'
     and public.normalizar_telefone(e.telefone) = v_tel
   order by e.enviado_em desc limit 1;

  if not found then
    if v_parar then
      update public.clientes set aceita_mensagens = false, aceita_mensagens_em = now(),
             aceita_mensagens_motivo = 'pediu pelo WhatsApp: ' || left(new.corpo, 80)
       where telefone_e164 = v_tel and aceita_mensagens;
      update public.posvenda_envios set status = 'pulado', motivo_pulado = 'cliente pediu para parar'
       where status = 'pendente' and public.normalizar_telefone(telefone) = v_tel;
    end if;
    return new;
  end if;

  if v_parar then
    v_tipo := 'parar';
  elsif v_txt ~ '(^|[^[:alnum:]])(n[aã]o|nao ficou|ruim|p[eé]ssim|problema|reclama|insatisf|piorou|voltou|barulho|defeito|👎|😞|😡|😠)([^[:alnum:]]|$)' then
    v_tipo := 'negativa';
  elsif v_txt ~ '(^|[^[:alnum:]])(sim|ok|certo|tudo certo|tudo bem|[oó]tim|excelente|perfeito|show|top|maravilh|obrigad|valeu|gostei|ficou bom|confirm|pode ser|quero|vamos|bora|beleza|👍|🙏|😀|😊|❤|🏁)([^[:alnum:]]|$)' then
    v_tipo := 'positiva';
  else
    v_tipo := 'neutra';
  end if;

  update public.posvenda_envios
     set respondido_em = coalesce(new.created_at, now()), resposta = left(new.corpo, 500),
         resposta_tipo = v_tipo, conversa_id = coalesce(conversa_id, new.conversa_id)
   where id = v_env.id;

  v_cli := coalesce(v_env.cliente_id, new.cliente_id);
  if v_cli is null and v_tipo = 'parar' then
    select c.id into v_cli from public.clientes c where c.telefone_e164 = v_tel limit 1;
  end if;

  if v_tipo = 'parar' then
    if v_cli is not null then
      update public.clientes set aceita_mensagens = false, aceita_mensagens_em = now(),
             aceita_mensagens_motivo = 'pediu pelo WhatsApp: ' || left(new.corpo, 80)
       where id = v_cli and aceita_mensagens;
    end if;
    update public.posvenda_envios set status = 'pulado', motivo_pulado = 'cliente pediu para parar'
     where status = 'pendente' and ((v_cli is not null and cliente_id = v_cli) or public.normalizar_telefone(telefone) = v_tel);
  end if;

  if v_env.tipo = 'posvenda' and v_tipo in ('positiva','negativa') and v_cli is not null then
    insert into public.posvenda_respostas (cliente_id, envio_id, agendamento_id, satisfeito, comentario,
                                          registrado_por, origem, texto_original)
    values (v_cli, v_env.id, v_env.agendamento_id, v_tipo = 'positiva', left(new.corpo, 300),
            'WhatsApp (automático)', 'whatsapp', left(new.corpo, 500));

    select * into v_cfg from public.posvenda_config where id = true;
    if v_tipo = 'positiva' and v_cfg.ativo_avaliacao and coalesce(v_cfg.link_avaliacao, '') <> '' then
      v_primeiro := split_part(trim(coalesce(v_env.nome, '')), ' ', 1);
      v_corpo := replace(replace(replace(v_cfg.msg_avaliacao, '{primeiro_nome}', v_primeiro),
                                 '{nome}', coalesce(v_env.nome, '')), '{link_avaliacao}', v_cfg.link_avaliacao);
      insert into public.posvenda_envios (cliente_id, agendamento_id, telefone, nome, tipo, corpo, enviar_em, chave_unica, criado_por)
      values (v_cli, v_env.agendamento_id, v_env.telefone, v_env.nome, 'avaliacao', v_corpo,
              now() + interval '3 minutes', 'avaliacao:' || v_env.id, 'gatilho')
      on conflict (chave_unica) do nothing;
    end if;
  end if;
  return new;
exception when others then
  return new;
end
$function$;

create or replace function public.r7_c5_voltar_pelo_whatsapp()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare v_txt text; v_tel text;
begin
  if new.direcao is distinct from 'entrada' then return new; end if;
  v_txt := lower(trim(coalesce(new.corpo, '')));
  if v_txt !~ '^[^[:alnum:]]*(voltar|pode voltar|quero voltar a receber|quero receber|pode mandar|pode enviar|reativar|reativa)[^[:alnum:]]*$' then return new; end if;
  v_tel := public.normalizar_telefone(new.telefone);
  if v_tel is null then return new; end if;
  -- rodada 23: quem pediu PARAR pelo WhatsApp e pede para voltar sai da lista de bloqueio (o que a equipe bloqueou, só a equipe solta)
  begin
    delete from public.comunicar_bloqueios
     where telefone = v_tel and origem = 'whatsapp' and criado_em > now() - interval '180 days';
  exception when others then null;
  end;
  update public.clientes
     set aceita_mensagens = true, aceita_mensagens_em = now(), aceita_mensagens_motivo = 'voltou pelo WhatsApp: ' || left(new.corpo, 60)
   where telefone_e164 = v_tel and aceita_mensagens is false
     and aceita_mensagens_motivo like 'pediu pelo WhatsApp:%' and aceita_mensagens_em > now() - interval '180 days';
  return new;
exception when others then
  return new;
end $function$;
