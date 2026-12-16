// Crea il questionario di fine percorso su Tally (tally.so), con le stesse
// domande della piattaforma (lib/questionari.ts). Come sulla piattaforma,
// l'approfondimento «Qn.1» compare solo se si risponde 1 o 5 alla scala.
// Sulle matrici Tally non permette condizioni: lì l'approfondimento resta
// visibile e facoltativo.
//
// Uso:
//   TALLY_API_KEY=tly-... node strumenti/tally-questionario.mjs [opzioni]
// Opzioni:
//   --senza=casi_raccolta,casi_confronto   parti da togliere (id dei moduli)
//   --titolo="Questionario di fine percorso · Design 3"
//   --bozza                                crea il modulo come bozza
//   --aggiorna=<id>                        rifà le domande di un modulo esistente (stesso link)
//   --immagini=<url>                       cartella pubblica delle schermate (default: il sito)
//   --prova                                stampa il JSON senza inviarlo
//
// Da questo container la richiesta passa dal proxy: aggiungere
//   NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const radice = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ts = require(path.join(radice, 'node_modules/typescript'));

// Carica lib/questionari.ts senza build
const sorgente = readFileSync(path.join(radice, 'lib/questionari.ts'), 'utf8');
const js = ts.transpileModule(sorgente, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } }).outputText;
const modulo = { exports: {} };
new Function('module', 'exports', 'require', js)(modulo, modulo.exports, require);
const { MODULI, INTRO_PREDEFINITA } = modulo.exports;

const arg = (nome) => process.argv.find(a => a.startsWith(`--${nome}`));
const senza = (arg('senza')?.split('=')[1] || '').split(',').filter(Boolean);
const titolo = arg('titolo')?.split('=').slice(1).join('=') || 'Questionario di fine percorso';
const SITO = 'https://design3lab.vercel.app';
const cartellaImmagini = arg('immagini')?.split('=').slice(1).join('=').replace(/\/$/, '');

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const blocchi = [];
const blocco = (type, payload, groupType = type, groupUuid) => {
  const uuid = randomUUID();
  blocchi.push({ uuid, type, groupUuid: groupUuid || uuid, groupType, payload });
  return uuid;
};
const titoloDomanda = (html, extra = {}) => blocco('TITLE', { html, ...extra }, 'QUESTION');
const testo = (html, extra = {}) => blocco('TEXT', { html, ...extra });

// Pagine: copertina + una per parte + pagina di ringraziamento
const parti = MODULI.filter(m => !senza.includes(m.id));
const nPagine = parti.length + 1; // page break: uno per parte + il ringraziamento
let indicePagina = 0;
const pagina = (nome, extra = {}) => {
  const i = indicePagina++;
  return blocco('PAGE_BREAK', { index: i, isFirst: i === 0, isLast: i === nPagine - 1, name: nome, ...extra });
};

blocco('FORM_TITLE', { title: titolo, html: esc(titolo) }, 'FORM_TITLE');
for (const p of INTRO_PREDEFINITA) testo(esc(p));
testo('Da 1 (per niente) a 5 (molto). <b>Se scegli 1 o 5 ti chiediamo di dirci di più</b>: è facoltativo, ma ci aiuta tantissimo.');

let n = 0;
for (const m of parti) {
  pagina(m.titolo);
  blocco('HEADING_2', { html: esc(m.titolo) });
  if (m.id === 'aperte') testo('Non sono obbligatorie, ma sono le risposte che ci fanno capire di più: anche poche righe sono preziose.');

  for (const d of m.domande) {
    n++;
    const num = `Q${n}`;
    if (d.immagine) {
      blocco('IMAGE', {
        images: [{ name: d.immagine.split('/').pop(), url: cartellaImmagini ? `${cartellaImmagini}/${d.immagine.split('/').pop()}` : SITO + d.immagine }],
        hasCaption: true, caption: d.schermata || 'La schermata a cui si riferisce la domanda',
        hasAltText: true, altText: d.schermata || num,
      });
    }
    titoloDomanda(`<b>${num}.</b> ${esc(d.testo)}`);

    let scala = null;
    if (d.tipo === 'scala') {
      scala = blocco('LINEAR_SCALE', {
        isRequired: true, start: 1, end: 5, step: 1,
        hasLeftLabel: true, leftLabel: 'Per niente', hasRightLabel: true, rightLabel: 'Molto', name: num,
      });
    } else if (d.tipo === 'matrice') {
      testo('Una valutazione per ogni voce, da 1 (per niente) a 5 (molto).');
      const g = blocco('MATRIX', { isRequired: true, name: num });
      [1, 2, 3, 4, 5].forEach((v, i, a) => blocco('MATRIX_COLUMN', { index: i, isFirst: i === 0, isLast: i === a.length - 1, text: String(v), html: String(v) }, 'MATRIX', g));
      d.righe.forEach((r, i, a) => blocco('MATRIX_ROW', { index: i, isFirst: i === 0, isLast: i === a.length - 1, text: r.etichetta, html: esc(r.etichetta) }, 'MATRIX', g));
    } else {
      blocco('TEXTAREA', { isRequired: false, placeholder: 'Facoltativa, ma molto apprezzata…', name: num });
    }

    if (d.approfondimento) {
      const nascosto = d.tipo === 'scala'; // sulla scala compare solo con 1 o 5
      const nota = ' <i>(facoltativa)</i>';
      const t = titoloDomanda(`<b>${num}.1</b> ${esc(d.approfondimento)}${nota}`, nascosto ? { isHidden: true } : {});
      const a = blocco('TEXTAREA', {
        isRequired: false, placeholder: 'Anche una riga ci aiuta a capire…', name: `${num}.1`, ...(nascosto ? { isHidden: true } : {}),
      });
      if (nascosto) {
        const campo = { uuid: scala, type: 'INPUT_FIELD', questionType: 'LINEAR_SCALE', blockGroupUuid: scala, title: num };
        blocco('CONDITIONAL_LOGIC', {
          logicalOperator: 'OR',
          conditionals: [1, 5].map(v => ({ uuid: randomUUID(), type: 'SINGLE', payload: { field: campo, comparison: 'EQUAL', value: v } })),
          actions: [{ uuid: randomUUID(), type: 'SHOW_BLOCKS', payload: { showBlocks: [t, a] } }],
        });
      }
    }
  }
}

pagina('Grazie', { isThankYouPage: true });
blocco('HEADING_2', { html: 'Grazie!' });
testo('La tua compilazione ci è molto utile: grazie!');

const corpo = {
  status: arg('bozza') ? 'DRAFT' : 'PUBLISHED',
  blocks: blocchi,
  settings: { language: 'it', hasProgressBar: true, saveForLater: true },
};

if (arg('prova')) {
  console.log(JSON.stringify(corpo, null, 2));
  console.error(`${n} domande, ${blocchi.length} blocchi`);
} else {
  const chiave = process.env.TALLY_API_KEY;
  if (!chiave) { console.error('Manca TALLY_API_KEY (Tally → Settings → API keys).'); process.exit(1); }
  const aggiorna = arg('aggiorna')?.split('=')[1];
  const r = await fetch(`https://api.tally.so/forms${aggiorna ? '/' + aggiorna : ''}`, {
    method: aggiorna ? 'PATCH' : 'POST',
    headers: { Authorization: `Bearer ${chiave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  const risposta = await r.text();
  if (!r.ok) { console.error(`Errore ${r.status}: ${risposta}`); process.exit(1); }
  const f = aggiorna ? { id: aggiorna, name: titolo } : JSON.parse(risposta);
  console.log(`${aggiorna ? 'Aggiornato' : 'Creato'} «${f.name}» con ${n} domande.`);
  console.log(`Link per gli studenti: https://tally.so/r/${f.id}`);
  console.log(`Per modificarlo:       https://tally.so/forms/${f.id}/edit`);
}
