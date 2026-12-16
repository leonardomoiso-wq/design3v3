-- =============================================================
-- Questionari: una schermata della piattaforma per domanda.
-- Il docente carica l'immagine dal pannello (Storage, bucket "crazy8",
-- cartella del corso) e la domanda la mostra sotto il testo, per
-- ricordare la sessione a cui si riferisce.
-- Solo una colonna e funzioni nuove (le vecchie restano come sono):
-- rieseguibile e senza effetti sulle funzioni già in produzione.
-- =============================================================

alter table questionari add column if not exists immagini jsonb not null default '{}'::jsonb;

-- Pagina pubblica: come info_questionario, con le schermate
create or replace function info_questionario_v2(p_id uuid)
returns table(id uuid, titolo text, intro text, domande text[], aperto boolean, corso_nome text, immagini jsonb)
language sql security definer set search_path = public, extensions
as $$
  select q.id, q.titolo, q.intro, q.domande, q.aperto, c.nome, q.immagini
  from questionari q join corsi c on c.id = q.corso_id
  where q.id = p_id;
$$;
grant execute on function info_questionario_v2(uuid) to anon;

-- Docente: come docente_questionari, con le schermate
create or replace function docente_questionari_v2(p_corso_id uuid, p_passcode text)
returns table(id uuid, titolo text, intro text, domande text[], aperto boolean, created_at timestamptz, risposte bigint, immagini jsonb)
language plpgsql security definer set search_path = public, extensions
as $$
begin
  perform richiedi_docente(p_corso_id, p_passcode);
  return query
  select q.id, q.titolo, q.intro, q.domande, q.aperto, q.created_at,
         (select count(*) from risposte_questionario r where r.questionario_id = q.id),
         q.immagini
  from questionari q where q.corso_id = p_corso_id
  order by q.created_at;
end;
$$;
grant execute on function docente_questionari_v2(uuid, text) to anon;

-- Docente: imposta la schermata di una domanda (p_url nullo = torna alla
-- predefinita della piattaforma, '' = nessuna schermata)
create or replace function docente_imposta_schermata_questionario(p_corso_id uuid, p_passcode text, p_id uuid, p_domanda text, p_url text)
returns jsonb
language plpgsql security definer set search_path = public, extensions
as $$
declare
  v jsonb;
begin
  perform richiedi_docente(p_corso_id, p_passcode);
  if p_domanda is null or p_domanda !~ '^[a-z0-9_]{2,60}$' then raise exception 'domanda_non_valida'; end if;
  -- '' = schermata nascosta (anche quella predefinita)
  if p_url is not null and p_url <> '' and (length(p_url) > 2000000 or p_url !~ '^(https://|data:image/)') then raise exception 'immagine_non_valida'; end if;
  update questionari
  set immagini = case when p_url is null then immagini - p_domanda else immagini || jsonb_build_object(p_domanda, p_url) end
  where id = p_id and corso_id = p_corso_id
  returning immagini into v;
  if v is null then raise exception 'questionario_non_trovato'; end if;
  return v;
end;
$$;
grant execute on function docente_imposta_schermata_questionario(uuid, text, uuid, text, text) to anon;
