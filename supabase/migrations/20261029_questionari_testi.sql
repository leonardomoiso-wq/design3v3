-- =============================================================
-- Questionari: testi delle domande correggibili dal pannello.
-- Per ogni questionario si possono riscrivere il testo di una domanda,
-- il suo approfondimento e le voci delle matrici, senza toccare il
-- codice. Le correzioni stanno in questionari.testi:
--   { "<id domanda>": "testo", "<id>__approfondimento": "…",
--     "<id>__<voce>": "etichetta della voce" }
-- Solo una colonna e funzioni nuove: rieseguibile, non tocca le altre.
-- =============================================================

alter table questionari add column if not exists testi jsonb not null default '{}'::jsonb;

-- Pagina pubblica: come info_questionario_v2, con i testi corretti
create or replace function info_questionario_v3(p_id uuid)
returns table(id uuid, titolo text, intro text, domande text[], aperto boolean, corso_nome text, immagini jsonb, testi jsonb)
language sql security definer set search_path = public, extensions
as $$
  select q.id, q.titolo, q.intro, q.domande, q.aperto, c.nome, q.immagini, q.testi
  from questionari q join corsi c on c.id = q.corso_id
  where q.id = p_id;
$$;
grant execute on function info_questionario_v3(uuid) to anon;

-- Docente: come docente_questionari_v2, con i testi corretti
create or replace function docente_questionari_v3(p_corso_id uuid, p_passcode text)
returns table(id uuid, titolo text, intro text, domande text[], aperto boolean, created_at timestamptz, risposte bigint, immagini jsonb, testi jsonb)
language plpgsql security definer set search_path = public, extensions
as $$
begin
  perform richiedi_docente(p_corso_id, p_passcode);
  return query
  select q.id, q.titolo, q.intro, q.domande, q.aperto, q.created_at,
         (select count(*) from risposte_questionario r where r.questionario_id = q.id),
         q.immagini, q.testi
  from questionari q where q.corso_id = p_corso_id
  order by q.created_at;
end;
$$;
grant execute on function docente_questionari_v3(uuid, text) to anon;

-- Docente: imposta i testi corretti di una domanda. p_testi contiene le
-- chiavi di quella domanda (testo, approfondimento, voci); un valore
-- nullo o vuoto torna al testo originale.
create or replace function docente_imposta_testi_questionario(p_corso_id uuid, p_passcode text, p_id uuid, p_domanda text, p_testi jsonb)
returns jsonb
language plpgsql security definer set search_path = public, extensions
as $$
declare
  v jsonb;
  k text;
  t text;
begin
  perform richiedi_docente(p_corso_id, p_passcode);
  if p_domanda is null or p_domanda !~ '^[a-z0-9_]{2,60}$' then raise exception 'domanda_non_valida'; end if;
  if p_testi is null or jsonb_typeof(p_testi) <> 'object' or length(p_testi::text) > 20000 then raise exception 'testi_non_validi'; end if;
  select testi into v from questionari where id = p_id and corso_id = p_corso_id;
  if v is null then raise exception 'questionario_non_trovato'; end if;
  for k, t in select key, value #>> '{}' from jsonb_each(p_testi) loop
    -- solo chiavi di questa domanda: <id> oppure <id>__<qualcosa>
    if k <> p_domanda and k !~ ('^' || p_domanda || '__[a-z0-9_]{1,40}$') then raise exception 'chiave_non_valida'; end if;
    if t is null or btrim(t) = '' then v := v - k;
    elsif length(t) > 1000 then raise exception 'testo_troppo_lungo';
    else v := v || jsonb_build_object(k, btrim(t));
    end if;
  end loop;
  update questionari set testi = v where id = p_id and corso_id = p_corso_id;
  return v;
end;
$$;
grant execute on function docente_imposta_testi_questionario(uuid, text, uuid, text, jsonb) to anon;
