import { quizLevels, words, type DifficultyLevel, type Language, type Word } from './content';
import { additionalBank, additionalWords } from './additional-words';

type WordEntry = [id: string, term: string, definition: string, example: string];

function entries(kind: string, list: WordEntry[]): Word[] {
  return list.map(([id, term, definition, example]) => ({ id, term, kind, definition, example }));
}

const advancedWords = [
  ...entries('verb', [
    ['corroborate', 'Corroborate', 'To confirm a statement or account with independent evidence.', 'Two witnesses corroborated her account.'],
    ['obviate', 'Obviate', 'To make something unnecessary by dealing with the underlying need.', 'A shared calendar obviates the need for daily reminders.'],
    ['equivocate', 'Equivocate', 'To speak vaguely to avoid committing to a clear position.', 'The spokesperson began to equivocate when asked for a deadline.'],
    ['repudiate', 'Repudiate', 'To reject a claim, agreement, or association outright.', 'The organization repudiated its former director’s remarks.'],
  ]),
  ...entries('noun', [
    ['provenance', 'Provenance', 'The origin and ownership history of an object or record.', 'The museum verified the painting’s provenance.'],
    ['intransigence', 'Intransigence', 'An unwillingness to change a position or compromise.', 'The negotiations stalled because of both sides’ intransigence.'],
    ['vicissitude', 'Vicissitude', 'A change in fortune or circumstances, often an unwelcome one.', 'The business survived the vicissitudes of a turbulent market.'],
  ]),
  ...entries('adjective', [
    ['perfunctory', 'Perfunctory', 'Done with minimal effort or interest, usually out of duty.', 'He offered a perfunctory apology and changed the subject.'],
    ['inchoate', 'Inchoate', 'Only partly formed or developed.', 'The team had an inchoate idea for the new service.'],
    ['recalcitrant', 'Recalcitrant', 'Stubbornly resistant to authority or instructions.', 'Officials struggled to enforce the rules on recalcitrant operators.'],
  ]),
];

const swedishWords = [
  ...entries('verb', [
    ['sv-styrka', 'Styrka', 'Att visa med bevis eller underlag att något stämmer.', 'Du behöver styrka din behörighet med ett intyg.'],
    ['sv-avvakta', 'Avvakta', 'Att vänta med att agera tills man vet mer.', 'Vi valde att avvakta tills vi fått svar.'],
    ['sv-bestrida', 'Bestrida', 'Att invända mot ett krav eller förneka att det är riktigt.', 'Hon bestämde sig för att bestrida fakturan.'],
    ['sv-franga', 'Frångå', 'Att göra ett avsteg från en regel, plan eller vana.', 'I det här fallet får vi frångå den ordinarie rutinen.'],
    ['sv-infria', 'Infria', 'Att uppfylla ett löfte eller en förväntan.', 'Företaget kunde inte infria sitt löfte om leverans i tid.'],
    ['sv-foregripa', 'Föregripa', 'Att ta ut något i förskott, till exempel ett beslut som ännu inte har fattats.', 'Jag vill inte föregripa utredningens slutsatser.'],
    ['sv-stavja', 'Stävja', 'Att hejda något innan det får större omfattning.', 'Tidiga insatser kan stävja ryktesspridningen.'],
    ['sv-tillstyrka', 'Tillstyrka', 'Att rekommendera att en ansökan eller ett förslag godkänns.', 'Nämnden valde att tillstyrka förslaget.'],
  ]),
  ...entries('noun', [
    ['sv-forbehall', 'Förbehåll', 'Ett villkor eller en reservation som begränsar ett besked.', 'Erbjudandet lämnades med förbehåll för styrelsens godkännande.'],
    ['sv-vederlag', 'Vederlag', 'Ersättning som lämnas för något, exempelvis i pengar.', 'Marken överläts mot ett överenskommet vederlag.'],
    ['sv-ravrum', 'Rådrum', 'Tid som någon får för att tänka eller förbereda sig.', 'Hon bad om rådrum innan hon fattade beslutet.'],
    ['sv-missforhallande', 'Missförhållande', 'Ett tillstånd där något allvarligt fungerar dåligt eller sköts fel.', 'Inspektionen avslöjade ett allvarligt missförhållande.'],
    ['sv-gangse', 'Gängse bruk', 'Det sätt som en grupp vanligen brukar göra något på.', 'Det är gängse bruk att svara inom några arbetsdagar.'],
    ['sv-ansats', 'Ansats', 'Ett första försök eller ett sätt att ta sig an ett problem.', 'Rapporten beskriver en ny ansats till problemet.'],
  ]),
  ...entries('adjective', [
    ['sv-vedertagen', 'Vedertagen', 'Allmänt accepterad inom en grupp eller ett område.', 'Metoden är vedertagen inom branschen.'],
    ['sv-omstridd', 'Omstridd', 'Omdebatterad och föremål för oenighet.', 'Förslaget är fortfarande omstritt.'],
    ['sv-entydig', 'Entydig', 'Möjlig att tolka på endast ett sätt.', 'Anvisningen måste vara entydig.'],
    ['sv-forbehallslos', 'Förbehållslös', 'Given utan villkor eller reservationer.', 'Hon gav idén sitt förbehållslösa stöd.'],
    ['sv-forganglig', 'Förgänglig', 'Som inte består utan med tiden försvinner eller bryts ned.', 'Blommornas skönhet är förgänglig.'],
    ['sv-pakallad', 'Påkallad', 'Nödvändig eller motiverad i en viss situation.', 'En ny kontroll var påkallad efter det som hänt.'],
  ]),
];

const swedishExpertWords = [
  ...entries('verb', [
    ['sv-beivra', 'Beivra', 'Att ingripa mot en överträdelse genom rättsliga eller disciplinära åtgärder.', 'Åklagaren beslutade att beivra överträdelsen.'],
    ['sv-vidimera', 'Vidimera', 'Att intyga att en kopia överensstämmer med originalet.', 'Två personer fick vidimera kopian av examensbeviset.'],
    ['sv-vederlagga', 'Vederlägga', 'Att visa med argument eller bevis att ett påstående är felaktigt.', 'Forskarna kunde vederlägga hypotesen med nya mätningar.'],
    ['sv-utverka', 'Utverka', 'Att få något beviljat eller genomfört efter en ansträngning.', 'Efter flera möten lyckades de utverka ett undantag.'],
  ]),
  ...entries('noun', [
    ['sv-prejudikat', 'Prejudikat', 'Ett domstolsavgörande som vägleder hur liknande mål ska bedömas.', 'Domen blev ett prejudikat för liknande tvister.'],
    ['sv-interregnum', 'Interregnum', 'En period då en tidigare härskare har lämnat makten och efterträdaren ännu inte har tillträtt.', 'Efter kungens död följde ett kort interregnum.'],
    ['sv-apori', 'Apori', 'En tankemässig återvändsgränd där ingen tillfredsställande lösning går att finna.', 'Samtalet om fri vilja slutade i en apori.'],
  ]),
  ...entries('adjective', [
    ['sv-disparat', 'Disparat', 'Som skiljer sig påtagligt från annat i samma grupp eller sammanhang.', 'Förslaget kändes disparat i en samling annars mycket lika idéer.'],
    ['sv-graverande', 'Graverande', 'Som är allvarligt belastande för någon eller något.', 'Granskningen avslöjade graverande uppgifter om bokföringen.'],
    ['sv-vederborlig', 'Vederbörlig', 'Som krävs eller förväntas enligt regler eller god ordning.', 'De fattade beslutet efter vederbörlig prövning.'],
  ]),
];

export const dailyWordBanks: Record<Language, Word[]> = { en: [...words, ...advancedWords], sv: [...swedishWords, ...swedishExpertWords] };
export const wordBanks: Record<Language, Word[]> = {
  en: [...dailyWordBanks.en, ...additionalBank('en')],
  sv: [...dailyWordBanks.sv, ...additionalBank('sv')],
};
const baseLevels: Record<Language, DifficultyLevel[]> = {
  en: [...quizLevels, { name: 'Expert', scoreKey: 'Level 3', wordIds: advancedWords.map(word => word.id) }],
  sv: [
    { name: 'Intermediate', scoreKey: 'Level 1', wordIds: ['sv-styrka', 'sv-avvakta', 'sv-bestrida', 'sv-franga', 'sv-infria', 'sv-forbehall', 'sv-missforhallande', 'sv-vedertagen', 'sv-omstridd', 'sv-entydig'] },
    { name: 'Advanced', scoreKey: 'Level 2', wordIds: ['sv-foregripa', 'sv-stavja', 'sv-tillstyrka', 'sv-vederlag', 'sv-ravrum', 'sv-gangse', 'sv-ansats', 'sv-forbehallslos', 'sv-forganglig', 'sv-pakallad'] },
    { name: 'Expert', scoreKey: 'Level 3', wordIds: swedishExpertWords.map(word => word.id) },
  ],
};

function expandedLevels(language: Language): DifficultyLevel[] {
  return baseLevels[language].map(level => ({
    ...level,
    wordIds: [...level.wordIds, ...additionalWords[language][level.name].map(([id]) => id)],
  }));
}

export const levelsByLanguage = { en: expandedLevels('en'), sv: expandedLevels('sv') };

export const dailyContexts: Record<Language, [wordId: string, sentence: string][]> = {
  en: [
    ['substantiate', 'Before publishing the allegation, ask the source to ___ it with documents that support the claim.'],
    ['exacerbate', 'Driving through the roadworks at rush hour would ___ the congestion already there.'],
    ['ambiguous', 'The wording was ___, so two readers reached different but equally reasonable interpretations.'],
    ['relinquish', 'Under the agreement, you must ___ ownership and give the artwork to the museum.'],
    ['discrepancy', 'We found a ___ between the €80 on the invoice and the €100 charged to the card.'],
    ['nuance', 'She caught the tiny ___ in his wording that made the offer sound less certain.'],
    ['inadvertent', 'The file deletion was ___; I clicked the wrong button by mistake.'],
    ['scrupulous', 'Faced with donated money, the treasurer was ___ about following the rules and recording every cent.'],
    ['provenance', 'The gallery traced the painting’s ___ by finding records of its first owner and each subsequent sale.'],
    ['perfunctory', 'He gave a ___ apology, going through the motions before quickly turning away.'],
    ['equivocate', 'Whenever asked to choose a side, the spokesperson would ___ so she could avoid stating a position.'],
    ['inchoate', 'The project is still ___, with no plan beyond a few ideas sketched on paper.'],
    ['obviate', 'The self-cleaning filter will ___ the need to remove and wash it every day.'],
    ['recalcitrant', 'The operator remained ___, defying every instruction to close the store for repairs.'],
    ['assertion', 'She showed the security footage to support her ___ that nobody had entered the room.'],
    ['predicament', 'With the last train gone and nowhere to stay, he found himself in a difficult ___.'],
    ['commence', 'The ceremony will ___ at nine, when the first procession enters the hall.'],
    ['facilitate', 'The new ramp will ___ access to the building for visitors who use wheelchairs.'],
    ['superfluous', 'The second reminder was ___ because everyone had already confirmed attendance.'],
    ['circumvent', 'They tried to ___ the spending limit by exploiting a loophole in the rules.'],
    ['intransigence', 'The talks failed because of both sides’ ___: neither would compromise on a single point.'],
  ],
  sv: [
    ['sv-styrka', 'Du kan ___ din identitet genom att visa ditt pass.'],
    ['sv-bestrida', 'Om fakturan gäller något du inte har köpt kan du skriftligen ___ betalningskravet.'],
    ['sv-franga', 'Vid en nödsituation får vi ___ rutinen och lösa problemet på annat sätt.'],
    ['sv-infria', 'Genom att leverera på utsatt dag lyckades de ___ sitt löfte.'],
    ['sv-avvakta', 'Vi bör ___ med att sälja huset tills vi vet hur mycket renoveringen kostar.'],
    ['sv-stavja', 'Skolan satte in tidiga åtgärder för att ___ mobbningen innan den spred sig.'],
    ['sv-vederlag', 'Säljaren fick ett ___ på 50 000 kronor i utbyte mot marken.'],
    ['sv-ravrum', 'Hon bad om ___ för att hinna tänka igenom avtalet innan hon skrev under.'],
    ['sv-vedertagen', 'Standardmetoden är ___ inom branschen och används av nästan alla.'],
    ['sv-omstridd', 'Reformen är fortfarande ___ och väcker debatt på båda sidor.'],
    ['sv-entydig', 'Anvisningen är ___ och går bara att tolka på ett sätt.'],
    ['sv-forbehallslos', 'Hennes uppslutning bakom förslaget var ___ och kom utan några villkor.'],
    ['sv-foregripa', 'Innan rösterna är räknade vill jag inte ___ valresultatet genom att utropa en vinnare.'],
    ['sv-tillstyrka', 'Utredaren tänker ___ ansökan eftersom hon rekommenderar att den beviljas.'],
    ['sv-forganglig', 'Skönheten hos isfiguren är ___, eftersom den snart smälter.'],
    ['sv-beivra', 'Åklagaren beslutade att ___ den redan begångna överträdelsen genom att väcka åtal.'],
    ['sv-vidimera', 'Hon bad två kollegor att ___ kopian genom att intyga att den stämde med originalet.'],
    ['sv-vederlagga', 'Mätningarna räckte för att ___ påståendet genom att visa att det var fel.'],
    ['sv-utverka', 'Efter månader av förhandlingar lyckades de ___ ett undantag från avtalet.'],
    ['sv-prejudikat', 'Domstolens avgörande blev ett ___ som andra domstolar kunde luta sig mot i liknande mål.'],
    ['sv-interregnum', 'Efter kungens död följde ett ___ innan efterträdaren tillträdde.'],
    ['sv-apori', 'Resonemanget slutade i en ___: varje svar skapade en ny motsägelse.'],
    ['sv-disparat', 'Den futuristiska tavlan kändes ___ bland alla traditionella porträtt.'],
    ['sv-graverande', 'Revisorn fann ___ uppgifter som tydde på att ledningen hade förfalskat räkenskaperna.'],
    ['sv-vederborlig', 'Ansökan godkändes först efter ___ prövning enligt de fastställda reglerna.'],
  ],
};
