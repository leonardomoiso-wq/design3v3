/**
 * Questionario di fine percorso: crea il Google Form, con le stesse
 * domande del questionario della piattaforma Design Education Lab.
 * (File generato da lib/questionari.ts.)
 *
 * Come si usa:
 * 1. Apri https://script.google.com e scegli «Nuovo progetto».
 * 2. Cancella il contenuto dell'editor e incolla tutto questo file.
 * 3. Qui sotto, in PARTI, metti false alle parti che il corso non ha fatto.
 * 4. In alto scegli la funzione «creaQuestionario» e premi «Esegui».
 *    La prima volta Google chiede di autorizzare lo script: serve per
 *    creare il modulo nel tuo Drive e scaricare le schermate dal sito.
 * 5. Nel «Log di esecuzione» trovi due link: quello da mandare agli
 *    studenti e quello per modificare il modulo. Il modulo è anche in Drive.
 */

// Titolo del modulo
const TITOLO = 'Questionario di fine percorso';

// Parti da includere: false per togliere una parte (la numerazione Q1, Q2… si ricalcola)
const PARTI = {
  generale: true,        // Il corso
  casi_raccolta: true,   // Casi studio: raccogliere e classificare
  casi_confronto: true,  // Casi studio: confrontare e discutere
  hmw: true,             // Le domande «Come potremmo…»
  crazy8: true,          // Crazy 8: gli sketch
  ai: true,              // AI generativa: dallo sketch all'immagine
  aperte: true,          // Le tue parole
};

// Schermate della piattaforma sotto le domande (false = senza immagini)
const CON_SCHERMATE = true;
const SITO = 'https://design3lab.vercel.app';

const INTRO = "Con questo questionario raccogliamo la tua esperienza con le attività del corso: cosa ha funzionato, cosa no, cosa cambieresti.\n\nÈ anonimo: non chiediamo nome, team né altri dati, e leggiamo le risposte solo tutte insieme. Ci servono per migliorare le attività per le prossime classi e per capire come introdurre al meglio strumenti come l'AI generativa nella didattica del design.\n\nLe valutazioni da 1 a 5 sono obbligatorie. Le risposte aperte no, ma se riesci a scrivere anche solo qualche riga lo apprezziamo molto: è lì che capiamo meglio. Ci vogliono una decina di minuti.";

const SCALA = ['1 · Per niente', '2 · Poco', '3 · Neutro', '4 · Abbastanza', '5 · Molto'];

const MODULI = [
  {
    "id": "generale",
    "titolo": "Il corso",
    "domande": [
      {
        "tipo": "matrice",
        "testo": "Quanto ciascuno di questi passaggi del metodo di esplorazione ha reso il tuo apprendimento più concreto e applicabile alle sfide reali del design?",
        "approfondimento": "Per i passaggi a cui hai dato 1 o 5, racconta cosa li ha resi così utili, o così poco utili.",
        "voci": [
          "Esplorazione del tema",
          "Analisi dei futuri possibili",
          "Analisi dei sotto-ambiti",
          "Definizione dei possibili contesti di progetto",
          "Formulazione dei concept",
          "Modellazione 3D o fisica"
        ]
      },
      {
        "tipo": "scala",
        "testo": "Credi che usare Design Education Lab, la piattaforma del corso, per raccogliere, condividere e rivedere il lavoro abbia contribuito al tuo coinvolgimento nel corso?",
        "approfondimento": "Specifica cosa della piattaforma ti è stato utile, o cosa non ha funzionato per te.",
        "immagine": "/questionario/q-piattaforma.jpg",
        "schermata": "la home del corso con le attività"
      }
    ]
  },
  {
    "id": "casi_raccolta",
    "titolo": "Casi studio: raccogliere e classificare",
    "domande": [
      {
        "tipo": "scala",
        "testo": "Credi che compilare la scheda di ogni caso studio (dati, fonte, immagine, descrizione) ti abbia aiutato a leggere i progetti con più attenzione?",
        "approfondimento": "Specifica cosa ha reso la scheda del caso studio particolarmente utile o inadeguata per te."
      },
      {
        "tipo": "scala",
        "testo": "Credi che classificare i casi con i temi (tag) e valutarli sui 4 driver abbia contribuito a migliorare la tua comprensione dell'innovazione?",
        "approfondimento": "Specifica come tag e driver hanno influenzato positivamente o negativamente la tua analisi."
      }
    ]
  },
  {
    "id": "casi_confronto",
    "titolo": "Casi studio: confrontare e discutere",
    "domande": [
      {
        "tipo": "scala",
        "testo": "Quanto sei stato soddisfatto, a livello personale, della revisione tra pari e del voto in aula sui casi studio?",
        "approfondimento": "Quali aspetti della revisione e del voto in aula ti hanno soddisfatto o deluso, e perché?",
        "immagine": "/questionario/q-voto.jpg",
        "schermata": "il voto in aula"
      }
    ]
  },
  {
    "id": "hmw",
    "titolo": "Le domande «Come potremmo…»",
    "domande": [
      {
        "tipo": "scala",
        "testo": "Credi che comporre le domande con la formula «Come potremmo … per … così che …?» ti abbia aiutato a definire meglio il problema?",
        "approfondimento": "Specifica cosa ha reso la formula particolarmente utile o inadeguata per te.",
        "immagine": "/questionario/q-formula.jpg",
        "schermata": "la formula a spazi delle domande"
      },
      {
        "tipo": "scala",
        "testo": "Credi che leggere insieme le domande sul wall, ritoccarle e chiederne una nuova lettura abbia migliorato la qualità delle vostre domande?",
        "approfondimento": "Specifica come il wall e il confronto in aula hanno influenzato positivamente o negativamente le vostre domande.",
        "immagine": "/questionario/q-wall.jpg",
        "schermata": "il wall delle domande"
      }
    ]
  },
  {
    "id": "crazy8",
    "titolo": "Crazy 8: gli sketch",
    "domande": [
      {
        "tipo": "scala",
        "testo": "Credi che disegnare da 5 a 8 sketch a tempo ti abbia aiutato a generare idee diverse e a superare la prima idea?",
        "approfondimento": "Specifica cosa ti ha aiutato o ostacolato nel disegnare gli sketch a tempo."
      }
    ]
  },
  {
    "id": "ai",
    "titolo": "AI generativa: dallo sketch all'immagine",
    "domande": [
      {
        "tipo": "scala",
        "testo": "Credi che la tecnica image-to-image (generare l'immagine partendo dal tuo sketch) ti abbia permesso di mantenere il controllo sull'idea, rispetto a generare un'immagine solo da un testo?",
        "approfondimento": "Spiega in che modo partire dallo sketch ha guidato, o limitato, il risultato dell'AI."
      },
      {
        "tipo": "scala",
        "testo": "Credi che il configuratore del prompt ti abbia aiutato a capire come scrivere un prompt efficace?",
        "approfondimento": "Specifica cosa del configuratore ti è stato utile, o cosa ti è mancato.",
        "immagine": "/questionario/q-configuratore.jpg",
        "schermata": "il configuratore del prompt"
      },
      {
        "tipo": "scala",
        "testo": "Quanto le immagini generate dall'AI sono rimaste fedeli alle idee dei vostri sketch?",
        "approfondimento": "Descrivi cosa l'AI ha aggiunto, perso o cambiato rispetto agli sketch."
      },
      {
        "tipo": "matrice",
        "testo": "Quanto le immagini generate hanno aggiunto valore agli sketch su ciascuno di questi aspetti?",
        "approfondimento": "Fai un esempio di un'immagine generata che ha migliorato, o peggiorato, uno sketch.",
        "voci": [
          "Comunicare meglio l'idea",
          "Scoprire varianti del concept",
          "Rendere il concept più credibile"
        ]
      },
      {
        "tipo": "scala",
        "testo": "Ritieni che l'approccio adottato (prima lo sketch a mano, poi il prompt costruito passo per passo, poi l'AI) abbia migliorato e reso più consapevole il tuo utilizzo dell'AI generativa?",
        "approfondimento": "Spiega cosa è cambiato nel tuo modo di usare l'AI, o perché non è cambiato."
      },
      {
        "tipo": "scala",
        "testo": "Credi che l'AI generativa sia uno strumento da introdurre maggiormente nei corsi di design?",
        "approfondimento": "Spiega perché."
      },
      {
        "tipo": "matrice",
        "testo": "In quali altri momenti del percorso avresti voluto usare strumenti e metodi di AI proposti nel corso?",
        "approfondimento": "Per i momenti a cui hai dato 1 o 5, spiega perché, e cosa cambieresti nel modo in cui abbiamo introdotto l'AI.",
        "voci": [
          "Esplorazione del tema",
          "Analisi dei futuri possibili",
          "Analisi dei sotto-ambiti",
          "Definizione dei possibili contesti di progetto",
          "Formulazione dei concept",
          "Modellazione 3D o fisica"
        ]
      },
      {
        "tipo": "aperta",
        "testo": "Come pensi di usare l'AI generativa nei tuoi prossimi progetti?"
      },
      {
        "tipo": "aperta",
        "testo": "Quali vincoli e criticità vedi nell'uso di strumenti di AI nel flusso di lavoro del designer?"
      }
    ]
  },
  {
    "id": "aperte",
    "titolo": "Le tue parole",
    "domande": [
      {
        "tipo": "aperta",
        "testo": "Potresti fornire esempi di come le attività hanno influenzato, positivamente o negativamente, il vostro progetto e il tuo apprendimento?"
      },
      {
        "tipo": "aperta",
        "testo": "Quali elementi del corso ti hanno lasciato una sensazione positiva, e perché?"
      },
      {
        "tipo": "aperta",
        "testo": "Quali aspetti della piattaforma andrebbero migliorati per renderla più coinvolgente e più semplice da usare?"
      }
    ]
  }
];

function creaQuestionario() {
  const form = FormApp.create(TITOLO);
  form.setDescription(INTRO + '\n\nDa 1 (per niente) a 5 (molto). Se scegli 1 o 5, sotto la domanda puoi dirci di più: è facoltativo, ma ci aiuta tantissimo.');
  form.setCollectEmail(false);           // anonimo: nessun indirizzo email
  form.setProgressBar(true);
  form.setShowLinkToRespondAgain(false);
  form.setConfirmationMessage('La tua compilazione ci è molto utile: grazie!');
  try { form.setRequireLogin(false); } catch (e) { /* solo per gli account di un'organizzazione */ }

  let n = 0;
  let prima = true;
  MODULI.filter(m => PARTI[m.id]).forEach(m => {
    // ogni parte è una pagina del modulo
    if (prima) form.addSectionHeaderItem().setTitle(m.titolo);
    else form.addPageBreakItem().setTitle(m.titolo);
    prima = false;
    if (m.id === 'aperte') {
      form.addSectionHeaderItem().setHelpText('Non sono obbligatorie, ma sono le risposte che ci fanno capire di più: anche poche righe sono preziose.');
    }

    m.domande.forEach(d => {
      n++;
      const num = 'Q' + n;
      if (CON_SCHERMATE && d.immagine) {
        try {
          const blob = UrlFetchApp.fetch(SITO + d.immagine).getBlob();
          form.addImageItem().setImage(blob).setTitle('La schermata a cui si riferisce la ' + num + ': ' + d.schermata);
        } catch (e) { Logger.log('Schermata non scaricata per ' + num + ': ' + e); }
      }
      if (d.tipo === 'scala') {
        form.addScaleItem().setTitle(num + '. ' + d.testo).setBounds(1, 5).setLabels('Per niente', 'Molto').setRequired(true);
      } else if (d.tipo === 'matrice') {
        form.addGridItem().setTitle(num + '. ' + d.testo)
          .setHelpText('Una valutazione per ogni voce, da 1 (per niente) a 5 (molto).')
          .setRows(d.voci).setColumns(SCALA).setRequired(true);
      } else {
        form.addParagraphTextItem().setTitle(num + '. ' + d.testo).setHelpText('Facoltativa, ma molto apprezzata.');
      }
      if (d.approfondimento) {
        form.addParagraphTextItem().setTitle(num + '.1 ' + d.approfondimento)
          .setHelpText('Facoltativa: rispondi se hai dato 1 o 5' + (d.tipo === 'matrice' ? ' ad almeno una voce.' : '.'));
      }
    });
  });

  Logger.log('Link da mandare agli studenti: ' + form.getPublishedUrl());
  Logger.log('Link per modificare il modulo: ' + form.getEditUrl());
}
