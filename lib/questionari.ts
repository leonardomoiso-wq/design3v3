// Questionari anonimi di fine percorso, sul modello dei questionari
// «Feedback Game» e «Territorial Quest»:
// - domande da 1 a 5, obbligatorie; se la risposta è estrema (1 o 5) un
//   perché facoltativo (Q1.1, Q2.1…), con la domanda di approfondimento;
// - risposte aperte (Q14–Q17).
// Le domande sui team del modello (Q4–Q5, Q8–Q13) qui non ci sono: i team
// cambiano da un'attività all'altra e le risposte sarebbero poco confrontabili.
// Ogni corso compone il suo questionario scegliendo le parti (moduli) e
// le singole domande: non tutte le classi fanno tutte le attività.
// Le domande hanno un id stabile (es. 'casi_scheda'), così i risultati si
// confrontano tra corsi; il numero (Q1, Q2…) dipende da cosa si sceglie.

// schermata: cosa mostra l'immagine della piattaforma sotto la domanda;
// immagine: la schermata predefinita (in /public/questionario), che il
// docente può sostituire o nascondere dal pannello
export type Domanda =
  | { id: string; tipo: 'scala'; testo: string; approfondimento?: string; schermata?: string; immagine?: string }
  // più voci, ognuna con la sua scala da 1 a 5 (risposte in <id>__<voce>)
  | { id: string; tipo: 'matrice'; testo: string; righe: { id: string; etichetta: string }[]; approfondimento?: string; schermata?: string; immagine?: string }
  | { id: string; tipo: 'aperta'; testo: string; schermata?: string; immagine?: string };

// La schermata da mostrare: quella caricata dal docente, se c'è; "" = nascosta
export const schermataDi = (d: Domanda, caricate?: Record<string, string>): string | null => {
  const c = caricate?.[d.id];
  if (c === '') return null;
  return c || d.immagine || null;
};

// i sei passaggi del metodo di esplorazione (Q1 e momenti dell'AI)
const PASSAGGI = [
  { id: 'tema', etichetta: 'Esplorazione del tema' },
  { id: 'futuri', etichetta: 'Analisi dei futuri possibili' },
  { id: 'sottoambiti', etichetta: 'Analisi dei sotto-ambiti' },
  { id: 'contesti', etichetta: 'Definizione dei possibili contesti di progetto' },
  { id: 'concept', etichetta: 'Formulazione dei concept' },
  { id: 'prototipazione', etichetta: 'Modellazione 3D o fisica' },
];

// chiave della risposta di una voce di una domanda a matrice
export const chiaveRiga = (domanda: string, riga: string) => `${domanda}__${riga}`;

export type Modulo = {
  id: string;
  titolo: string;          // come appare allo studente
  descrizione: string;     // per il docente, nel pannello
  attivita?: string;       // tipo di attività a cui si riferisce
  // domande «valuta l'impatto…» raggruppate sotto una frase comune
  gruppo?: string;
  domande: Domanda[];
};

// Apertura di ogni questionario, se il docente non ne scrive una sua
export const INTRO_PREDEFINITA = [
  'Con questo questionario raccogliamo la tua esperienza con le attività del corso: cosa ha funzionato, cosa no, cosa cambieresti.',
  'È anonimo: non chiediamo nome, team né altri dati, e leggiamo le risposte solo tutte insieme. Ci servono per migliorare le attività per le prossime classi e per capire come introdurre al meglio strumenti come l\'AI generativa nella didattica del design.',
  'Le valutazioni da 1 a 5 sono obbligatorie. Le risposte aperte no, ma se riesci a scrivere anche solo qualche riga lo apprezziamo molto: è lì che capiamo meglio. Ci vogliono una decina di minuti.',
];

export const SCALA = [
  { valore: 1, etichetta: 'Per niente' },
  { valore: 2, etichetta: 'Poco' },
  { valore: 3, etichetta: 'Neutro' },
  { valore: 4, etichetta: 'Abbastanza' },
  { valore: 5, etichetta: 'Molto' },
] as const;

export const chiedeApprofondimento = (valore: unknown) => valore === 1 || valore === 5;

export const MODULI: Modulo[] = [
  {
    id: 'generale',
    titolo: 'Il corso',
    descrizione: 'L\'approccio del corso nel suo insieme.',
    domande: [
      {
        id: 'gen_approcci', tipo: 'matrice',
        testo: 'Quanto ciascuno di questi passaggi del metodo di esplorazione ha reso il tuo apprendimento più concreto e applicabile alle sfide reali del design?',
        righe: PASSAGGI,
        approfondimento: 'Per i passaggi a cui hai dato 1 o 5, racconta cosa li ha resi così utili, o così poco utili.',
      },
      {
        id: 'gen_piattaforma', tipo: 'scala',
        testo: 'Credi che usare Design Education Lab, la piattaforma del corso, per raccogliere, condividere e rivedere il lavoro abbia contribuito al tuo coinvolgimento nel corso?',
        approfondimento: 'Specifica cosa della piattaforma ti è stato utile, o cosa non ha funzionato per te.',
        schermata: 'la home del corso con le attività',
        immagine: '/questionario/q-piattaforma.jpg',
      },
    ],
  },
  {
    id: 'casi_raccolta',
    titolo: 'Casi studio: raccogliere e classificare',
    descrizione: 'Prima parte dei casi studio: scheda del caso, temi (tag), valutazione sui 4 driver.',
    attivita: 'design_case_studies',
    domande: [
      {
        id: 'casi_scheda', tipo: 'scala',
        testo: 'Credi che compilare la scheda di ogni caso studio (dati, fonte, immagine, descrizione) ti abbia aiutato a leggere i progetti con più attenzione?',
        approfondimento: 'Specifica cosa ha reso la scheda del caso studio particolarmente utile o inadeguata per te.',
        schermata: 'la scheda del caso studio',
        immagine: '/questionario/q-scheda.jpg',
      },
      {
        id: 'casi_classifica', tipo: 'scala',
        testo: 'Credi che classificare i casi con i temi (tag) e valutarli sui 4 driver abbia contribuito a migliorare la tua comprensione dell\'innovazione?',
        approfondimento: 'Specifica come tag e driver hanno influenzato positivamente o negativamente la tua analisi.',
        schermata: 'i temi del caso studio',
        immagine: '/questionario/q-temi.jpg',
      },
    ],
  },
  {
    id: 'casi_confronto',
    titolo: 'Casi studio: confrontare e discutere',
    descrizione: 'Seconda parte dei casi studio: revisione tra pari e voto in aula.',
    attivita: 'design_case_studies',
    domande: [
      {
        id: 'casi_revisione', tipo: 'scala',
        testo: 'Quanto sei stato soddisfatto, a livello personale, della revisione tra pari e del voto in aula sui casi studio?',
        approfondimento: 'Quali aspetti della revisione e del voto in aula ti hanno soddisfatto o deluso, e perché?',
        schermata: 'il voto in aula dal telefono',
        immagine: '/questionario/q-voto.jpg',
      },
    ],
  },
  {
    id: 'hmw',
    titolo: 'Le domande «Come potremmo…»',
    descrizione: 'HMW: formula a spazi, contesti, lettura insieme sul wall.',
    attivita: 'crazy8_ai',
    domande: [
      {
        id: 'hmw_formula', tipo: 'scala',
        testo: 'Credi che comporre le domande con la formula «Come potremmo … per … così che …?» ti abbia aiutato a definire meglio il problema?',
        approfondimento: 'Specifica cosa ha reso la formula particolarmente utile o inadeguata per te.',
        schermata: 'la formula a spazi delle domande',
        immagine: '/questionario/q-formula.jpg',
      },
      {
        id: 'hmw_wall', tipo: 'scala',
        testo: 'Credi che leggere insieme le domande sul wall, ritoccarle e chiederne una nuova lettura abbia migliorato la qualità delle vostre domande?',
        approfondimento: 'Specifica come il wall e il confronto in aula hanno influenzato positivamente o negativamente le vostre domande.',
        schermata: 'il wall delle domande',
        immagine: '/questionario/q-wall.jpg',
      },
    ],
  },
  {
    id: 'crazy8',
    titolo: 'Crazy 8: gli sketch',
    descrizione: 'Sketch a mano, a tempo.',
    attivita: 'crazy8_ai',
    domande: [
      {
        id: 'c8_sketch', tipo: 'scala',
        testo: 'Credi che disegnare da 5 a 8 sketch a tempo ti abbia aiutato a generare idee diverse e a superare la prima idea?',
        approfondimento: 'Specifica cosa ti ha aiutato o ostacolato nel disegnare gli sketch a tempo.',
        schermata: 'la galleria degli sketch e delle immagini',
        immagine: '/questionario/q-sketch.jpg',
      },
    ],
  },
  {
    id: 'ai',
    titolo: 'AI generativa: dallo sketch all\'immagine',
    descrizione: 'Image-to-image, configuratore del prompt, risultati rispetto agli sketch, uso consapevole dell\'AI e suo posto nella didattica.',
    attivita: 'crazy8_ai',
    domande: [
      {
        id: 'ai_img2img', tipo: 'scala',
        testo: 'Credi che la tecnica image-to-image (generare l\'immagine partendo dal tuo sketch) ti abbia permesso di mantenere il controllo sull\'idea, rispetto a generare un\'immagine solo da un testo?',
        approfondimento: 'Spiega in che modo partire dallo sketch ha guidato, o limitato, il risultato dell\'AI.',
        schermata: 'uno sketch e l\'immagine generata',
        immagine: '/questionario/q-img2img.jpg',
      },
      {
        id: 'ai_prompt', tipo: 'scala',
        testo: 'Credi che il configuratore del prompt ti abbia aiutato a capire come scrivere un prompt efficace?',
        approfondimento: 'Specifica cosa del configuratore ti è stato utile, o cosa ti è mancato.',
        schermata: 'il configuratore del prompt',
        immagine: '/questionario/q-configuratore.jpg',
      },
      {
        id: 'ai_fedelta', tipo: 'scala',
        testo: 'Quanto le immagini generate dall\'AI sono rimaste fedeli alle idee dei vostri sketch?',
        approfondimento: 'Descrivi cosa l\'AI ha aggiunto, perso o cambiato rispetto agli sketch.',
      },
      {
        id: 'ai_valore', tipo: 'matrice',
        testo: 'Quanto le immagini generate hanno aggiunto valore agli sketch su ciascuno di questi aspetti?',
        righe: [
          { id: 'comunicare', etichetta: 'Comunicare meglio l\'idea' },
          { id: 'varianti', etichetta: 'Scoprire varianti del concept' },
          { id: 'credibile', etichetta: 'Rendere il concept più credibile' },
        ],
        approfondimento: 'Fai un esempio di un\'immagine generata che ha migliorato, o peggiorato, uno sketch.',
      },
      {
        id: 'ai_consapevole', tipo: 'scala',
        testo: 'Ritieni che l\'approccio adottato (prima lo sketch a mano, poi il prompt costruito passo per passo, poi l\'AI) abbia migliorato e reso più consapevole il tuo utilizzo dell\'AI generativa?',
        approfondimento: 'Spiega cosa è cambiato nel tuo modo di usare l\'AI, o perché non è cambiato.',
      },
      {
        id: 'ai_introdurre', tipo: 'scala',
        testo: 'Credi che l\'AI generativa sia uno strumento da introdurre maggiormente nei corsi di design?',
        approfondimento: 'Spiega perché.',
      },
      {
        id: 'ai_momenti', tipo: 'matrice',
        testo: 'In quali altri momenti del percorso avresti voluto usare strumenti e metodi di AI proposti nel corso?',
        righe: PASSAGGI,
        approfondimento: 'Per i momenti a cui hai dato 1 o 5, spiega perché, e cosa cambieresti nel modo in cui abbiamo introdotto l\'AI.',
      },
      { id: 'ai_futuro', tipo: 'aperta', testo: 'Come pensi di usare l\'AI generativa nei tuoi prossimi progetti?' },
      { id: 'ai_criticita', tipo: 'aperta', testo: 'Quali vincoli e criticità vedi nell\'uso di strumenti di AI nel flusso di lavoro del designer?' },
    ],
  },
  {
    id: 'aperte',
    titolo: 'Le tue parole',
    descrizione: 'Risposte aperte, come Q14–Q17 nel modello.',
    domande: [
      { id: 'ap_esempi', tipo: 'aperta', testo: 'Potresti fornire esempi di come le attività hanno influenzato, positivamente o negativamente, il vostro progetto e il tuo apprendimento?' },
      { id: 'ap_positivo', tipo: 'aperta', testo: 'Quali elementi del corso ti hanno lasciato una sensazione positiva, e perché?' },
      { id: 'ap_migliorare', tipo: 'aperta', testo: 'Quali aspetti della piattaforma andrebbero migliorati per renderla più coinvolgente e più semplice da usare?' },
    ],
  },
];

export const TUTTE_LE_DOMANDE = MODULI.flatMap(m => m.domande);

// Proposta iniziale in base alle attività del corso: le parti generali
// sempre, quelle delle attività solo se il corso le ha.
export function domandePredefinite(tipiAttivita: string[]): string[] {
  return MODULI.filter(m => !m.attivita || tipiAttivita.includes(m.attivita)).flatMap(m => m.domande.map(d => d.id));
}

export type Voce = { modulo: Modulo; domande: { domanda: Domanda; numero: string }[] };

// Il questionario così come lo vede lo studente: solo le domande scelte,
// nell'ordine dei moduli, numerate Q1, Q2…
// La prima domanda era una scala unica (gen_concreto): ora è la matrice
// degli approcci. I questionari già creati la mostrano al suo posto.
const SOSTITUITE: Record<string, string> = { gen_concreto: 'gen_approcci', ai_modo: 'ai_momenti' };
// Domande nate dopo: entrano nei questionari che hanno già quella accanto
const INSIEME_A: Record<string, string[]> = { ai_futuro: ['ai_criticita'] };

// Le domande di un questionario aggiornate alla versione attuale
export function normalizzaScelte(scelte: string[]): string[] {
  const set = new Set(scelte.map(id => SOSTITUITE[id] || id));
  for (const id of Array.from(set)) for (const altra of INSIEME_A[id] || []) set.add(altra);
  return MODULI.flatMap(m => m.domande.map(d => d.id)).filter(id => set.has(id));
}

// Testi corretti dal docente per un questionario (questionari.testi):
// <id> = testo, <id>__approfondimento, <id>__<voce> = voce di una matrice
export type Testi = Record<string, string>;
export const chiaveApprofondimento = (id: string) => `${id}__approfondimento`;

export function applicaTesti(d: Domanda, testi?: Testi): Domanda {
  if (!testi) return d;
  const testo = testi[d.id] || d.testo;
  if (d.tipo === 'aperta') return { ...d, testo };
  const approfondimento = testi[chiaveApprofondimento(d.id)] || d.approfondimento;
  if (d.tipo === 'matrice') return { ...d, testo, approfondimento, righe: d.righe.map(r => ({ ...r, etichetta: testi[chiaveRiga(d.id, r.id)] || r.etichetta })) };
  return { ...d, testo, approfondimento };
}

// vero se il docente ha corretto qualcosa di questa domanda
export const testiCorretti = (id: string, testi?: Testi) => !!testi && Object.keys(testi).some(k => k === id || k.startsWith(`${id}__`));

export function componi(scelte: string[], testi?: Testi): Voce[] {
  const set = new Set(normalizzaScelte(scelte));
  let n = 0;
  return MODULI
    .map(modulo => ({ modulo, domande: modulo.domande.filter(d => set.has(d.id)).map(domanda => ({ domanda: applicaTesti(domanda, testi), numero: `Q${++n}` })) }))
    .filter(v => v.domande.length > 0);
}

// Colonne per risultati e CSV: domanda e, se c'è, il suo approfondimento
export function colonne(scelte: string[], testi?: Testi): { chiave: string; numero: string; testo: string; tipo: 'scala' | 'testo' }[] {
  return componi(scelte, testi).flatMap(v => v.domande.flatMap(({ domanda, numero }) => [
    ...(domanda.tipo === 'matrice'
      ? domanda.righe.map(r => ({ chiave: chiaveRiga(domanda.id, r.id), numero, testo: r.etichetta, tipo: 'scala' as const }))
      : [{ chiave: domanda.id, numero, testo: domanda.testo, tipo: domanda.tipo === 'scala' ? 'scala' as const : 'testo' as const }]),
    ...(domanda.tipo !== 'aperta' && domanda.approfondimento ? [{ chiave: `${domanda.id}__perche`, numero: `${numero}.1`, testo: domanda.approfondimento, tipo: 'testo' as const }] : []),
  ]));
}

// Valutazioni da 1 a 5 che lo studente deve dare (una per domanda a scala,
// una per ogni voce di una matrice)
export function valutazioni(scelte: string[]): string[] {
  return componi(scelte).flatMap(v => v.domande.flatMap(({ domanda }) =>
    domanda.tipo === 'scala' ? [domanda.id] : domanda.tipo === 'matrice' ? domanda.righe.map(r => chiaveRiga(domanda.id, r.id)) : []));
}

export type Risposte = Record<string, number | string>;
