import { exercises, quizLevels, words, type Exercise, type Language, type Rewrite, type Word } from './content';

type WordEntry = [id: string, term: string, definition: string, example: string, plain: string];

function entries(kind: string, list: WordEntry[]): Word[] {
  return list.map(([id, term, definition, example, plain]) => ({ id, term, kind, definition, example, plain }));
}

const advancedWords = [
  ...entries('verb', [
    ['corroborate', 'Corroborate', 'To confirm a statement or account with independent evidence.', 'Two witnesses corroborated her account.', 'Confirm independently'],
    ['obviate', 'Obviate', 'To make something unnecessary by dealing with the underlying need.', 'A shared calendar obviates the need for daily reminders.', 'Remove the need for'],
    ['equivocate', 'Equivocate', 'To speak vaguely to avoid committing to a clear position.', 'The spokesperson began to equivocate when asked for a deadline.', 'Avoid giving a direct answer'],
    ['repudiate', 'Repudiate', 'To reject a claim, agreement, or association outright.', 'The organization repudiated its former director’s remarks.', 'Reject outright'],
  ]),
  ...entries('noun', [
    ['provenance', 'Provenance', 'The origin and ownership history of an object or record.', 'The museum verified the painting’s provenance.', 'Documented origin'],
    ['intransigence', 'Intransigence', 'An unwillingness to change a position or compromise.', 'The negotiations stalled because of both sides’ intransigence.', 'Refusal to compromise'],
    ['vicissitude', 'Vicissitude', 'A change in fortune or circumstances, often an unwelcome one.', 'The business survived the vicissitudes of a turbulent market.', 'Change of fortune'],
  ]),
  ...entries('adjective', [
    ['perfunctory', 'Perfunctory', 'Done with minimal effort or interest, usually out of duty.', 'He offered a perfunctory apology and changed the subject.', 'Going through the motions'],
    ['inchoate', 'Inchoate', 'Only partly formed or developed.', 'The team had an inchoate idea for the new service.', 'Still taking shape'],
    ['recalcitrant', 'Recalcitrant', 'Stubbornly resistant to authority or instructions.', 'Officials struggled to enforce the rules on recalcitrant operators.', 'Defiant'],
  ]),
];

const swedishWords = [
  ...entries('verb', [
    ['sv-styrka', 'Styrka', 'Att visa med bevis eller underlag att något stämmer.', 'Du behöver styrka din behörighet med ett intyg.', 'Bevisa'],
    ['sv-avvakta', 'Avvakta', 'Att vänta med att agera tills man vet mer.', 'Vi valde att avvakta tills vi fått svar.', 'Vänta och se'],
    ['sv-bestrida', 'Bestrida', 'Att invända mot ett krav eller förneka att det är riktigt.', 'Hon bestämde sig för att bestrida fakturan.', 'Invända mot'],
    ['sv-franga', 'Frångå', 'Att göra ett avsteg från en regel, plan eller vana.', 'I det här fallet får vi frångå den ordinarie rutinen.', 'Gå ifrån'],
    ['sv-infria', 'Infria', 'Att uppfylla ett löfte eller en förväntan.', 'Företaget kunde inte infria sitt löfte om leverans i tid.', 'Uppfylla'],
    ['sv-foregripa', 'Föregripa', 'Att ta ut något i förskott, till exempel ett beslut som ännu inte har fattats.', 'Jag vill inte föregripa utredningens slutsatser.', 'Ta ut i förskott'],
    ['sv-stavja', 'Stävja', 'Att hejda något innan det får större omfattning.', 'Tidiga insatser kan stävja ryktesspridningen.', 'Hejda'],
    ['sv-tillstyrka', 'Tillstyrka', 'Att rekommendera att en ansökan eller ett förslag godkänns.', 'Nämnden valde att tillstyrka förslaget.', 'Rekommendera godkännande'],
  ]),
  ...entries('noun', [
    ['sv-forbehall', 'Förbehåll', 'Ett villkor eller en reservation som begränsar ett besked.', 'Erbjudandet lämnades med förbehåll för styrelsens godkännande.', 'Reservation'],
    ['sv-vederlag', 'Vederlag', 'Ersättning som lämnas för något, exempelvis i pengar.', 'Marken överläts mot ett överenskommet vederlag.', 'Ersättning'],
    ['sv-ravrum', 'Rådrum', 'Tid som någon får för att tänka eller förbereda sig.', 'Hon bad om rådrum innan hon fattade beslutet.', 'Betänketid'],
    ['sv-missforhallande', 'Missförhållande', 'Ett tillstånd där något allvarligt fungerar dåligt eller sköts fel.', 'Inspektionen avslöjade ett allvarligt missförhållande.', 'Allvarlig brist'],
    ['sv-gangse', 'Gängse bruk', 'Det sätt som en grupp vanligen brukar göra något på.', 'Det är gängse bruk att svara inom några arbetsdagar.', 'Sedvana'],
    ['sv-ansats', 'Ansats', 'Ett första försök eller ett sätt att ta sig an ett problem.', 'Rapporten beskriver en ny ansats till problemet.', 'Angreppssätt'],
  ]),
  ...entries('adjective', [
    ['sv-vedertagen', 'Vedertagen', 'Allmänt accepterad inom en grupp eller ett område.', 'Metoden är vedertagen inom branschen.', 'Allmänt accepterad'],
    ['sv-omstridd', 'Omstridd', 'Omdebatterad och föremål för oenighet.', 'Förslaget är fortfarande omstritt.', 'Omdebatterad'],
    ['sv-entydig', 'Entydig', 'Möjlig att tolka på endast ett sätt.', 'Anvisningen måste vara entydig.', 'Utan tolkningsutrymme'],
    ['sv-forbehallslos', 'Förbehållslös', 'Given utan villkor eller reservationer.', 'Hon gav idén sitt förbehållslösa stöd.', 'Villkorslös'],
    ['sv-forganglig', 'Förgänglig', 'Som inte består utan med tiden försvinner eller bryts ned.', 'Blommornas skönhet är förgänglig.', 'Kortvarig'],
    ['sv-pakallad', 'Påkallad', 'Nödvändig eller motiverad i en viss situation.', 'En ny kontroll var påkallad efter det som hänt.', 'Befogad'],
  ]),
];

export const wordBanks: Record<Language, Word[]> = { en: [...words, ...advancedWords], sv: swedishWords };
export const levelsByLanguage = {
  en: [...quizLevels, { name: 'Level 3', wordIds: advancedWords.map(word => word.id) }],
  sv: [
    { name: 'Level 1', wordIds: ['sv-styrka', 'sv-avvakta', 'sv-bestrida', 'sv-franga', 'sv-infria', 'sv-forbehall', 'sv-missforhallande', 'sv-vedertagen', 'sv-omstridd', 'sv-entydig'] },
    { name: 'Level 2', wordIds: ['sv-foregripa', 'sv-stavja', 'sv-tillstyrka', 'sv-vederlag', 'sv-ravrum', 'sv-gangse', 'sv-ansats', 'sv-forbehallslos', 'sv-forganglig', 'sv-pakallad'] },
  ],
};

function tones(natural: string, professional: string, diplomatic: string): Rewrite[] {
  return [
    { tone: 'Natural', text: natural, use: 'For everyday conversation or a quick message.' },
    { tone: 'Professional', text: professional, use: 'For a work message, report, or meeting.' },
    { tone: 'Diplomatic', text: diplomatic, use: 'When raising a sensitive point or trying to reduce friction.' },
  ];
}

const existingTones: Record<string, Rewrite[]> = {
  e1: tones('You haven’t shown any proof.', 'You haven’t substantiated your claim.', 'I haven’t seen any evidence that supports your claim yet.'),
  e2: tones('What you’re doing is making things worse.', 'Your actions are exacerbating the situation.', 'I’m concerned that your current approach is making the situation worse.'),
  e3: tones('That’s something I’m not responsible for.', 'That issue falls outside my responsibilities.', 'I understand this is difficult, but the issue falls outside my remit.'),
  e4: tones('It’s up to you.', 'The decision is at your discretion.', 'I’m happy to leave that decision up to you.'),
  e5: tones('I’ll admit you have a point.', 'I concede that your argument has merit.', 'I can see the merit in what you’re saying.'),
  e6: tones('We don’t need that extra explanation.', 'The additional explanation is superfluous.', 'I think the point is clear without that extra explanation.'),
  a1: tones('I’m not keen on the idea because it’s hard to follow.', 'I have reservations about the proposal because some details are ambiguous.', 'I have a few reservations because parts of the idea aren’t clear to me.'),
  a2: tones('What made you come to that conclusion?', 'Could you explain the reasoning behind your conclusion?', 'I’d like to understand your reasoning better. Could you walk me through it?'),
  a3: tones('This is making things more difficult.', 'This approach introduces unnecessary complexity.', 'I’m concerned that this approach is adding complexity we don’t need.'),
  a4: tones('I disagree overall, but I think you’ve made some good points.', 'I disagree with the conclusion, although several of your points have merit.', 'I see the value in some of your points, even though I reach a different conclusion.'),
  a5: tones('That detail barely affects the outcome.', 'That detail is largely inconsequential to the overall outcome.', 'I don’t think that detail will make much difference to the outcome.'),
  a6: tones('We need to make it easier for everyone to work together.', 'We need to facilitate closer collaboration across the team.', 'Let’s find ways to make it easier for everyone to work together.'),
};

function styled(id: string, prompt: string, note: string, natural: string, professional: string, diplomatic: string): Exercise {
  return { id, prompt, answer: professional, note, rewrites: tones(natural, professional, diplomatic) };
}

function simplify(entries: [string, string, string, string][]): Exercise[] {
  return entries.map(([id, prompt, answer, note]) => ({ id, prompt, answer, note }));
}

const englishWriting = {
  elevate: [
    ...exercises.elevate.map(item => ({ ...item, rewrites: existingTones[item.id] })),
    styled('e7', 'The numbers in the two reports don’t match.', 'Discrepancy is useful when two records are expected to agree.', 'The two reports give different numbers.', 'There is a discrepancy between the figures in the two reports.', 'I noticed a discrepancy between the two reports and would like to confirm the figures.'),
    styled('e8', 'She backed up his story with her own records.', 'Corroborate emphasizes independent confirmation.', 'Her records backed up his account.', 'She corroborated his account with her own records.', 'Her records appear to corroborate his account.'),
    styled('e9', 'They won’t budge on any part of the deal.', 'Intransigence describes a refusal to compromise.', 'They refuse to compromise on any part of the deal.', 'Their intransigence extends to every term of the agreement.', 'So far, they haven’t indicated that any of the terms are open to negotiation.'),
    styled('e10', 'This means we don’t need to check each form by hand.', 'Obviate names a requirement that has been removed.', 'We can now skip the manual check on each form.', 'This obviates the need to inspect each form manually.', 'With this change, we should no longer need to check each form by hand.'),
    styled('e11', 'I left your name off by mistake.', 'Inadvertent emphasizes the absence of intent.', 'I accidentally left out your name.', 'The omission of your name was inadvertent.', 'I’m sorry I left your name out. It was an oversight.'),
    styled('e12', 'The apology sounded like a box they had to tick.', 'Perfunctory describes minimal effort or interest.', 'The apology sounded like they were going through the motions.', 'The apology came across as perfunctory.', 'I had the impression that the apology was more of a formality.'),
    styled('e13', 'The plan is still just a rough idea.', 'Inchoate is useful for something that has yet to take shape.', 'The plan is still taking shape.', 'The plan remains inchoate.', 'The plan is still in its early stages.'),
    styled('e14', 'We don’t know where this painting came from.', 'Provenance is especially apt for artworks and historical objects.', 'We don’t know the painting’s origin.', 'The painting’s provenance is unknown.', 'We haven’t been able to establish the painting’s provenance.'),
  ],
  articulate: [
    ...exercises.articulate.map(item => ({ ...item, rewrites: existingTones[item.id] })),
    styled('a7', 'I need you to answer by Friday or we can’t start Monday.', 'Linking the deadline to its consequence explains the urgency.', 'Please reply by Friday so we can start on Monday.', 'We need your response by Friday to begin work on Monday.', 'Could you reply by Friday? That would let us keep our Monday start.'),
    styled('a8', 'Your update says we’re done, but we’re still testing.', 'State the discrepancy and the current status.', 'The update says we’re done, but testing is still underway.', 'The update lists the work as complete, though testing is ongoing.', 'Could we update the status to show that testing is still underway? It currently says we’re done.'),
    styled('a9', 'That meeting didn’t get us anywhere because we never made a decision.', 'Name the unresolved outcome.', 'We left the meeting without making a decision.', 'The meeting ended without a decision, so the issue remains open.', 'We didn’t reach a decision in the meeting, so the issue is still open.'),
    styled('a10', 'Don’t send it to the client before I’ve checked it.', 'A clear sequence tells the reader exactly what to do.', 'Let me check it before you send it to the client.', 'Please send it to me for review before sharing it with the client.', 'Could you give me a chance to review it before it goes to the client?'),
    styled('a11', 'We picked this because it costs less and we can get it sooner.', 'Separate cost and delivery as the two criteria.', 'We chose it because it’s cheaper and arrives sooner.', 'We selected this option for its lower cost and shorter delivery time.', 'We went with this option because it costs less and can arrive sooner.'),
    styled('a12', 'I don’t have enough time to take on this task today.', 'A clear boundary lets the other person plan.', 'I can’t fit this in today.', 'I don’t have capacity to take on this task today.', 'I’d like to help, but I don’t have time to take this on today.'),
    styled('a13', 'This guide is wrong about where to submit the form.', 'Identify the exact part of the guide that needs a correction.', 'The guide gives the wrong place to submit the form.', 'The form submission location listed in the guide is incorrect.', 'Could we correct the submission location in the guide? It points readers to the wrong place.'),
    styled('a14', 'This result looks good but we only tried it with two people.', 'Distinguish a promising result from the limited evidence behind it.', 'The result looks promising, but we only tested it with two people.', 'The initial result is promising, though the test involved only two participants.', 'This is encouraging. We’ve only tested it with two people so far.'),
  ],
  simplify: [
    ...exercises.simplify.map(item => ({ ...item, ...({
      s1: { answer: 'Our agreement doesn’t cover this problem. I hope you can sort it out.', note: 'Keep both the limit of the agreement and the wish for success.' },
      s2: { answer: 'There’s no reasonable basis for what you’re saying.', note: 'Use plain language while keeping the strength of the disagreement.' },
      s4: { answer: 'We don’t need any more comments right now.', note: 'Keep the time limit and the neutral tone.' },
    } as Record<string, Partial<Exercise>>)[item.id] })),
    ...simplify([
      ['s7', 'Access will be reinstated upon receipt of the required documentation.', 'You’ll get access back once we receive the documents we need.', 'Keep the condition for restoring access.'],
      ['s8', 'The committee deferred deliberation pending clarification of the proposal.', 'The committee put off discussing the proposal until it’s clearer.', 'Use direct verbs for the delay and its reason.'],
      ['s9', 'This measure obviates the need for a separate verification step.', 'This means we don’t need to check it separately.', 'Name what can now be skipped.'],
      ['s10', 'The discrepancy was attributable to an inadvertent omission.', 'The numbers differed because something was left out by mistake.', 'Keep the cause and the fact that it was accidental.'],
      ['s11', 'The policy is applicable solely to applications submitted after the effective date.', 'The rule only applies to applications sent after it takes effect.', 'Keep the scope and the timing.'],
      ['s12', 'Requests exceeding the allocation will be considered on an individual basis.', 'We’ll look at each request that goes over the limit separately.', 'Keep both the limit and the case-by-case process.'],
      ['s13', 'We cannot substantiate the assertion on the basis of the available records.', 'The records we have don’t let us prove the claim.', 'Distinguish a lack of proof from proof that the claim is false.'],
      ['s14', 'Please indicate whether you intend to relinquish your reservation.', 'Please tell us if you plan to give up your booking.', 'Keep the request and what the person would give up.'],
    ]),
  ],
};

const swedishSimplify = simplify([
  ['sv-s1', 'Ansökan handläggs först efter att fullständiga uppgifter har inkommit.', 'Vi börjar behandla din ansökan när vi har fått alla uppgifter.', 'Säg vem som gör vad och när.'],
  ['sv-s2', 'Kommunen avser att vidta åtgärder för att stävja utvecklingen.', 'Kommunen planerar att göra något för att hejda utvecklingen.', 'Skriv ut vad åtgärderna ska åstadkomma.'],
  ['sv-s3', 'Sökanden ska styrka sin behörighet genom uppvisande av giltigt intyg.', 'Du behöver visa ett giltigt intyg för att bevisa att du är behörig.', 'Behåll kravet på ett giltigt intyg.'],
  ['sv-s4', 'Beslutet gäller med förbehåll för att finansiering tillkommer.', 'Beslutet gäller bara om vi får pengar till det.', 'Gör villkoret tydligt.'],
  ['sv-s5', 'Bestämmelsen äger inte tillämpning på ärenden som redan avgjorts.', 'Regeln gäller inte ärenden som redan har avgjorts.', 'Behåll undantaget och dess avgränsning.'],
  ['sv-s6', 'Ytterligare kontroll är påkallad till följd av de brister som framkommit.', 'Vi behöver göra en till kontroll eftersom vi har hittat brister.', 'Sätt orsaken efter det som behöver göras.'],
  ['sv-s7', 'Nämnden har tillstyrkt att försöket förlängs.', 'Nämnden rekommenderar att försöket förlängs.', 'En rekommendation är ett steg före det slutliga beslutet.'],
  ['sv-s8', 'Om betalning uteblir kan tjänsten komma att upphöra.', 'Om du inte betalar kan tjänsten stängas av.', 'Behåll att det kan hända och ange villkoret.'],
  ['sv-s9', 'Undantag från rutinen medges endast om särskilda skäl föreligger.', 'Du kan bara få undantag från rutinen om det finns särskilda skäl.', 'Behåll att undantaget kräver särskilda skäl.'],
  ['sv-s10', 'Vi avvaktar med ett ställningstagande till dess att utredningen slutförts.', 'Vi tar ställning när utredningen är klar.', 'Ange när ställningstagandet sker.'],
  ['sv-s11', 'Vederlag ska erläggas senast trettio dagar efter leverans.', 'Du ska betala senast 30 dagar efter leveransen.', 'Behåll den exakta tidsfristen.'],
  ['sv-s12', 'Instruktionen bör formuleras entydigt för att undvika feltolkningar.', 'Skriv instruktionen så att den bara kan tolkas på ett sätt.', 'Beskriv vad en tydlig instruktion ska göra möjligt.'],
]);

export const writingByLanguage = {
  en: englishWriting,
  sv: { elevate: [], simplify: swedishSimplify, articulate: [] },
};

export const contextsByLanguage: Record<Language, [wordId: string, sentence: string][]> = {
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
  ],
};
