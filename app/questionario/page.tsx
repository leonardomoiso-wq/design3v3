'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Solidi } from '@/components/moiso/Moiso';
import { INTRO_PREDEFINITA, SCALA, chiaveRiga, chiedeApprofondimento, componi, schermataDi, valutazioni, type Risposte } from '@/lib/questionari';

// Questionario anonimo, aperto da un link diretto (/questionario?q=<id>):
// non serve accedere al corso e non si salvano nome, team o dispositivo.
// Sullo stesso dispositivo si può riaprire e correggere quanto inviato.

type Info = { id: string; titolo: string; intro: string | null; domande: string[]; aperto: boolean; corso_nome: string; immagini?: Record<string, string>; testi?: Record<string, string> };
type Mio = { id: string; token: string };

const chiaveBozza = (q: string) => `edu_questionario_bozza_${q}`;
const chiaveInvio = (q: string) => `edu_questionario_inviato_${q}`;
const leggi = <T,>(k: string): T | null => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } };
const scrivi = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* non bloccante */ } };
const nuovoToken = () => {
  try { return crypto.randomUUID() + crypto.randomUUID(); } catch { return Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2); }
};

export default function QuestionarioPage() {
  const [id, setId] = useState<string | null>(null);
  const [info, setInfo] = useState<Info | null | undefined>(undefined);
  const [risposte, setRisposte] = useState<Risposte>({});
  const [mio, setMio] = useState<Mio | null>(null);
  const [stato, setStato] = useState<'compila' | 'invio' | 'grazie'>('compila');
  const [errore, setErrore] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    setId(q);
    if (!q) { setInfo(null); return; }
    // con le schermate (migrazione 20261028); se manca, senza
    (async () => {
      // con testi corretti (20261029) e schermate (20261028); se mancano, senza
      let { data, error } = await supabase.rpc('info_questionario_v3', { p_id: q });
      if (error) ({ data, error } = await supabase.rpc('info_questionario_v2', { p_id: q }));
      if (error) ({ data, error } = await supabase.rpc('info_questionario', { p_id: q }));
      const r = (Array.isArray(data) ? data[0] : data) as Info | undefined;
      setInfo(error || !r ? null : r);
    })();
    const inviato = leggi<Mio>(chiaveInvio(q));
    if (inviato) { setMio(inviato); setStato('grazie'); }
    setRisposte(leggi<Risposte>(chiaveBozza(q)) || {});
  }, []);

  const voci = useMemo(() => componi(info?.domande || [], info?.testi), [info]);
  // ogni valutazione da 1 a 5 da dare: una per domanda a scala, una per voce di matrice
  const daDare = useMemo(() => valutazioni(info?.domande || []), [info]);
  const daScala = daDare;
  const date = daDare.filter(k => typeof risposte[k] === 'number').length;
  const completo = daDare.length > 0 && date === daDare.length;

  const imposta = (chiave: string, valore: number | string) => {
    setRisposte(prev => {
      const nuove = { ...prev, [chiave]: valore };
      if (id) scrivi(chiaveBozza(id), nuove);
      return nuove;
    });
  };

  const invia = async () => {
    if (!id || !info) return;
    setErrore('');
    setStato('invio');
    // si salvano solo le domande del questionario, e il perché solo se serve
    const pulite: Risposte = {};
    for (const v of voci) for (const { domanda } of v.domande) {
      const r = risposte[domanda.id];
      if (domanda.tipo === 'scala' && typeof r === 'number') {
        pulite[domanda.id] = r;
        const perche = risposte[`${domanda.id}__perche`];
        if (domanda.approfondimento && chiedeApprofondimento(r) && typeof perche === 'string' && perche.trim()) pulite[`${domanda.id}__perche`] = perche.trim();
      }
      if (domanda.tipo === 'matrice') {
        const voti = domanda.righe.map(riga => risposte[chiaveRiga(domanda.id, riga.id)]);
        domanda.righe.forEach((riga, i) => { if (typeof voti[i] === 'number') pulite[chiaveRiga(domanda.id, riga.id)] = voti[i]; });
        const perche = risposte[`${domanda.id}__perche`];
        if (domanda.approfondimento && voti.some(chiedeApprofondimento) && typeof perche === 'string' && perche.trim()) pulite[`${domanda.id}__perche`] = perche.trim();
      }
      if (domanda.tipo === 'aperta' && typeof r === 'string' && r.trim()) pulite[domanda.id] = r.trim();
    }
    const token = mio?.token || nuovoToken();
    const { data, error } = await supabase.rpc('invia_questionario', { p_id: id, p_risposte: pulite, p_token: token, p_risposta_id: mio?.id || null });
    if (error || !data) {
      setStato('compila');
      setErrore(error?.message === 'questionario_chiuso' ? 'Il questionario è stato chiuso: non accetta più risposte.' : 'Invio non riuscito. Controllate la connessione e riprovate.');
      return;
    }
    const nuovo = { id: data as string, token };
    setMio(nuovo);
    scrivi(chiaveInvio(id), nuovo);
    setStato('grazie');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (info === undefined) {
    return <main className="mz" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}><span className="mz-mono mz-breathe">Caricamento…</span></main>;
  }

  if (info === null || (!info.aperto && stato !== 'grazie')) {
    return (
      <main className="mz mz-vetrina">
        <header className="mz-rail"><span className="mz-mono">Questionario</span></header>
        <section className="mz-ingresso">
          <div className="mz-ingresso-testo mz-in">
            <h1 className="mz-display mz-eroe-titolo">Questionario<span className="mz-sup">({info ? 'chiuso' : 'non trovato'})</span></h1>
            <p className="mz-ingresso-lead">{info ? 'Questo questionario non accetta risposte in questo momento.' : 'Il link non porta a nessun questionario: controllate di averlo copiato per intero.'}</p>
          </div>
          <div className="mz-in" style={{ animationDelay: '120ms' }}><Solidi cadono /></div>
        </section>
      </main>
    );
  }

  if (stato === 'grazie') {
    return (
      <main className="mz mz-vetrina">
        <header className="mz-rail"><span className="mz-mono" style={{ color: 'var(--ink)' }}>{info.corso_nome}</span></header>
        <section className="mz-ingresso">
          <div className="mz-ingresso-testo mz-in">
            <h1 className="mz-display mz-eroe-titolo">Grazie<span className="mz-sup">({info.titolo})</span></h1>
            <p className="mz-ingresso-lead">Le tue risposte sono arrivate, in forma anonima. Ci aiutano a migliorare le attività per chi verrà dopo di te.</p>
            {info.aperto && (
              <div><button type="button" className="mz-pill o" onClick={() => setStato('compila')}>Correggi le risposte</button></div>
            )}
          </div>
          <div className="mz-in" style={{ animationDelay: '120ms' }}><Solidi cadono /></div>
        </section>
      </main>
    );
  }

  return (
    <main className="mz q-pagina">
      <header className="mz-rail">
        <span className="mz-mono mz-abbrevia" style={{ color: 'var(--ink)', maxWidth: '60vw' }}>{info.corso_nome}</span>
        <span className="mz-mono" style={{ whiteSpace: 'nowrap' }} aria-live="polite">{date} / {daScala.length} risposte</span>
      </header>
      <div className="q-avanzamento" aria-hidden="true"><i style={{ transform: `scaleX(${daScala.length ? date / daScala.length : 0})` }} /></div>

      <header className="q-testata mz-in">
        <h1 className="mz-display" style={{ fontSize: 'clamp(44px, 8vw, 104px)', margin: 0, lineHeight: .95 }}>{info.titolo}<span className="mz-sup">(anonimo)</span></h1>
        <div className="q-intro">
          {(info.intro ? info.intro.split(/\n+/) : INTRO_PREDEFINITA).map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <p className="mz-mono" style={{ textTransform: 'none', letterSpacing: 0 }}>Da 1 (per niente) a 5 (molto). Se scegli 1 o 5 ti chiediamo di dirci di più: è facoltativo, ma ci aiuta tantissimo.</p>
      </header>

      <form className="q-corpo" onSubmit={e => { e.preventDefault(); if (completo) invia(); }}>
        {voci.map(v => (
          <section key={v.modulo.id} className="q-parte">
            <h2 className="q-parte-titolo">{v.modulo.titolo}</h2>
            {v.domande.every(d => d.domanda.tipo === 'aperta') && (
              <p className="q-nota">Non sono obbligatorie, ma sono le risposte che ci fanno capire di più: anche poche righe sono preziose.</p>
            )}
            {v.domande.map(({ domanda, numero }) => {
              const valore = risposte[domanda.id];
              const perche = `${domanda.id}__perche`;
              const fatta = domanda.tipo === 'matrice'
                ? domanda.righe.every(r => typeof risposte[chiaveRiga(domanda.id, r.id)] === 'number')
                : typeof valore === 'number';
              return (
                <div key={domanda.id} role="group" aria-labelledby={`t-${domanda.id}`} className={`q-domanda ${fatta ? 'risposta' : ''}`}>
                  <p id={`t-${domanda.id}`} className="q-testo"><span className="q-numero">{numero}</span>{domanda.testo}</p>
                  {schermataDi(domanda, info.immagini) && (
                    <a className="q-schermata" href={schermataDi(domanda, info.immagini)!} target="_blank" rel="noreferrer" aria-label="Apri la schermata in grande">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={schermataDi(domanda, info.immagini)!} alt={`Schermata della piattaforma: ${domanda.schermata || 'la sessione a cui si riferisce la domanda'}`} loading="lazy" />
                      <span>La schermata a cui si riferisce la domanda · tocca per ingrandire</span>
                    </a>
                  )}
                  {domanda.tipo === 'matrice' ? (
                    <>
                      <p className="q-matrice-guida">Una valutazione per ogni voce, da 1 (per niente) a 5 (molto).</p>
                      <div className="q-matrice">
                        <div className="q-matrice-testa" aria-hidden="true">
                          <span />
                          {SCALA.map(s => <span key={s.valore}><b>{s.valore}</b>{s.etichetta}</span>)}
                        </div>
                        {domanda.righe.map(riga => {
                          const k = chiaveRiga(domanda.id, riga.id);
                          const v = risposte[k];
                          return (
                            <div key={riga.id} className={`q-matrice-riga ${typeof v === 'number' ? 'fatta' : ''}`} role="radiogroup" aria-label={`${riga.etichetta}: da 1 a 5`}>
                              <span className="q-matrice-voce">{riga.etichetta}</span>
                              {SCALA.map(s => (
                                <button key={s.valore} type="button" role="radio" aria-checked={v === s.valore} aria-label={`${s.valore}, ${s.etichetta}`} className={`q-voto q-voto-piccolo ${v === s.valore ? 'on' : ''}`} onClick={() => imposta(k, s.valore)}>
                                  <b>{s.valore}</b>
                                </button>
                              ))}
                            </div>
                          );
                        })}
                      </div>
                      <div className="q-scala-estremi" aria-hidden="true"><span>1 · Per niente</span><span>5 · Molto</span></div>
                      {domanda.approfondimento && domanda.righe.some(r => chiedeApprofondimento(risposte[chiaveRiga(domanda.id, r.id)])) && (
                        <Perche
                          numero={`${numero}.1`}
                          domanda={domanda.approfondimento}
                          valore={(risposte[perche] as string) || ''}
                          onCambia={t => imposta(perche, t)}
                        />
                      )}
                    </>
                  ) : domanda.tipo === 'scala' ? (
                    <>
                      <div className="q-scala" role="radiogroup" aria-label={`${numero}: da 1 a 5`}>
                        {SCALA.map(s => (
                          <button key={s.valore} type="button" role="radio" aria-checked={valore === s.valore} className={`q-voto ${valore === s.valore ? 'on' : ''}`} onClick={() => imposta(domanda.id, s.valore)}>
                            <b>{s.valore}</b><span>{s.etichetta}</span>
                          </button>
                        ))}
                      </div>
                      <div className="q-scala-estremi" aria-hidden="true"><span>1 · Per niente</span><span>5 · Molto</span></div>
                      {domanda.approfondimento && chiedeApprofondimento(valore) && (
                        <Perche
                          numero={`${numero}.1`}
                          domanda={domanda.approfondimento || 'Vuoi dirci perché?'}
                          valore={(risposte[perche] as string) || ''}
                          onCambia={t => imposta(perche, t)}
                        />
                      )}
                    </>
                  ) : (
                    <Perche aperta domanda={domanda.testo} valore={(valore as string) || ''} onCambia={t => imposta(domanda.id, t)} />
                  )}
                </div>
              );
            })}
          </section>
        ))}

        <div className="q-invio">
          <p className="q-grazie">La tua compilazione ci è molto utile: grazie!</p>
          {errore && <p role="alert" className="text-sm text-red-700 m-0">{errore}</p>}
          {!completo && <span className="mz-mono" style={{ textTransform: 'none', letterSpacing: 0 }}>Mancano {daScala.length - date} valutazioni da 1 a 5. Le risposte aperte sono facoltative, ma molto apprezzate.</span>}
          <button type="submit" className="mz-pill b lg" disabled={!completo || stato === 'invio'}>{stato === 'invio' ? 'Invio…' : mio ? 'Aggiorna le risposte →' : 'Invia, in forma anonima →'}</button>
        </div>
      </form>
    </main>
  );
}

// Il perché facoltativo (Q1.1, Q2.1…) e le risposte aperte: un invito a
// scrivere, con l'inizio di una frase che si scrive da sola finché il
// campo è vuoto, e un grazie appena si scrive qualcosa.
const INIZI = ['Mi è servito perché…', 'Avrei preferito…', 'Mi ha colpito che…', 'Cambierei…', 'Non mi ha convinto…'];

function Perche({ numero, domanda, valore, onCambia, aperta = false }: {
  numero?: string; domanda: string; valore: string; onCambia: (t: string) => void; aperta?: boolean;
}) {
  const [fuoco, setFuoco] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);
  const scritto = valore.trim().length >= 3;
  // la frase cambia a ogni giro dell'animazione CSS (nessun timer in JS)
  const [frase, setFrase] = useState(() => Math.floor(Math.random() * INIZI.length));

  return (
    <div className={`q-perche ${aperta ? 'aperta' : 'entra-sezione'} ${scritto ? 'scritto' : ''}`} onClick={() => campo.current?.focus()}>
      {!aperta && (
        <div className="q-perche-testa">
          <span className="q-matita" aria-hidden="true">✎</span>
          <span className="mz-mono">{numero} · facoltativa</span>
          {scritto && <span className="q-grazie-mini" role="status">Grazie ✓</span>}
        </div>
      )}
      {!aperta && <span className="q-perche-testo">{domanda}</span>}
      <div className="q-perche-campo">
        <textarea
          ref={campo}
          className="mz-input"
          rows={aperta ? 4 : 3}
          aria-label={domanda}
          value={valore}
          onChange={e => onCambia(e.target.value)}
          onFocus={() => setFuoco(true)}
          onBlur={() => setFuoco(false)}
        />
        {!valore && (
          <span className="q-suggerimento" aria-hidden="true">
            {fuoco
              ? <>Anche una riga va benissimo<i className="q-cursore" /></>
              : <span key={frase} className="q-battitura" onAnimationIteration={() => setFrase(f => (f + 1) % INIZI.length)}>{INIZI[frase]}<i className="q-cursore" /></span>}
          </span>
        )}
      </div>
      {aperta && scritto && <span className="q-grazie-mini" role="status">Grazie, ci aiuta molto ✓</span>}
    </div>
  );
}
