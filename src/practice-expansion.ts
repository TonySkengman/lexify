import type { Language } from './content';
import { additionalDailyPairs, dailyWordId } from './daily-vocabulary';
import type { VocabularyRow } from './vocabulary';

type PracticePrompt = [term: string, english: string, swedish: string];

const prompts: Record<'Intermediate' | 'Advanced', PracticePrompt[]> = {
  Intermediate: [
    ['Harvest', 'The farmers brought in the wheat ___ before the first frost.', 'Bönderna hann få in årets ___ av vete före den första frosten.'],
    ['Burden', 'Paying two rents became a heavy financial ___ for the family.', 'Att betala dubbla hyror blev en tung ekonomisk ___ för familjen.'],
    ['Courage', 'It took ___ to speak up despite the threats.', 'Det krävdes ___ för att säga ifrån trots hoten.'],
    ['Advantage', 'Knowing the local roads gave our driver an ___ over the other racers.', 'Lokalkännedomen gav vår förare en ___ framför de andra tävlande.'],
    ['Clue', 'A muddy footprint was the first ___ that helped the police solve the mystery.', 'Ett lerigt fotspår var den första ___ som hjälpte polisen att lösa gåtan.'],
    ['Habit', 'Checking the doors every evening soon became a nightly ___.', 'Att kontrollera dörrarna varje kväll blev snart en ___.'],
    ['Complaint', 'The guest filed a ___ about the noise from the kitchen.', 'Gästen lämnade in ett ___ på bullret från köket.'],
    ['Destination', 'After three train changes we finally reached our holiday ___.', 'Efter tre tågbyten nådde vi äntligen vårt ___.'],
    ['Assemble', 'The shelf arrived in pieces, so we had to ___ it ourselves.', 'Hyllan kom i delar, så vi fick ___ den själva.'],
    ['Borrow', 'Could I ___ your bike and return it this evening?', 'Får jag ___ din cykel och lämna tillbaka den i kväll?'],
    ['Avoid', 'We took the back road to ___ the queue at the bridge.', 'Vi tog en mindre väg för att ___ kön vid bron.'],
    ['Compare', 'Put the two maps side by side to ___ the routes.', 'Lägg kartorna bredvid varandra för att ___ rutterna.'],
    ['Attract', 'The sweet scent helps the flowers ___ bees.', 'Den söta doften hjälper blommorna att ___ bin.'],
    ['Attach', 'Use a safety pin to ___ the number to your shirt.', 'Använd en säkerhetsnål för att ___ nummerlappen på tröjan.'],
    ['Bargain', 'At the market she tried to ___ for a lower price.', 'På marknaden försökte hon ___ för att få ett lägre pris.'],
    ['Admire', 'I greatly ___ her courage in speaking out.', 'Jag kan verkligen ___ hennes mod att säga ifrån.'],
    ['Fragile', 'Wrap the vase carefully because it is very ___.', 'Slå in vasen försiktigt eftersom den är mycket ___.'],
    ['Annual', 'The festival takes place every June and has become an ___ tradition.', 'Festivalen hålls varje juni och har blivit en ___ tradition.'],
    ['Familiar', 'I recognised the singer as soon as I heard that ___ voice.', 'Jag kände igen sångaren så fort jag hörde en ___ röst.'],
    ['Fair', 'The referee applied the same rules to both teams and was praised for being ___.', 'Domaren tillämpade samma regler för båda lagen och fick beröm för att vara ___.'],
    ['Curious', 'The child was ___ about how the clock worked and asked dozens of questions.', 'Barnet var ___ på hur klockan fungerade och ställde massor av frågor.'],
    ['Generous', 'Our neighbour was so ___ that she shared half her harvest with us.', 'Vår granne var så ___ att hon delade med sig av halva sin skörd.'],
    ['Reliable', 'Even in the coldest weather the engine starts every time, so we consider it ___.', 'Även i sträng kyla startar motorn varje gång, så vi tycker att den är ___.'],
  ],
  Advanced: [
    ['Assumption', 'The plan rests on the untested ___ that every family owns a car.', 'Planen bygger på ett oprövat ___ om att varje familj har bil.'],
    ['Endurance', 'The last ten kilometres of the marathon tested her ___.', 'De sista tio kilometrarna av maratonloppet satte hennes ___ på prov.'],
    ['Commitment', 'Caring for a guide dog is a long-term ___ that requires daily work.', 'Att ta hand om en ledarhund är ett långsiktigt ___ som kräver dagligt arbete.'],
    ['Coincidence', 'It was pure ___ that we booked seats next to each other.', 'Att vi bokade platser bredvid varandra var ett rent ___.'],
    ['Dispute', 'A mediator helped the neighbours settle a ___ over the property line.', 'En medlare hjälpte grannarna att lösa en ___ om tomtgränsen.'],
    ['Downturn', 'Falling orders signalled a sharp ___ in the economy.', 'Färre beställningar tydde på en kraftig ___ i ekonomin.'],
    ['Deadline', 'The editor set a short ___ for submitting the final draft.', 'Redaktören satte en kort ___ för att lämna in det sista utkastet.'],
    ['Expertise', 'Restoring the old fresco required specialist ___ in art conservation.', 'Att restaurera fresken krävde särskild ___ inom konstkonservering.'],
    ['Conceal', 'She pulled her sleeve over the tattoo to ___ it from view.', 'Hon drog ärmen över tatueringen för att ___ den.'],
    ['Acknowledge', 'Faced with the recording, he finally had to ___ his mistake.', 'När han fick höra inspelningen var han till slut tvungen att ___ sitt misstag.'],
    ['Distinguish', 'Through the thick fog we could barely ___ the outline of the pier.', 'I den täta dimman kunde vi knappt ___ konturerna av bryggan.'],
    ['Compile', 'Use the attendance records to ___ a list of everyone who took part.', 'Använd närvarolistorna för att ___ en förteckning över alla deltagare.'],
    ['Appeal', 'The tenant asked a higher court to review the ruling and decided to ___ it.', 'Hyresgästen ville få domen prövad i högre instans och beslöt att ___ den.'],
    ['Assign', 'The organiser will ___ each volunteer a specific task.', 'Arrangören ska ___ varje volontär en särskild uppgift.'],
    ['Convert', 'Wind turbines ___ the energy of moving air into electricity.', 'Vindkraftverk kan ___ vindens energi till el.'],
    ['Decline', 'I had to politely ___ the invitation because I was already booked.', 'Jag fick artigt ___ inbjudan eftersom jag redan var upptagen.'],
    ['Adjacent', 'We booked a room and an ___ suite with a connecting door.', 'Vi bokade ett rum och en ___ svit med en dörr emellan.'],
    ['Mandatory', 'Attendance is ___ for everyone, with no exemptions.', 'Närvaro är ___ för alla utan undantag.'],
    ['Mutual', 'Each side trusted the other, so the trust was ___.', 'Båda parter litade på varandra, så tilliten var ___.'],
    ['Deliberate', 'She chose to leave out the name, so the omission was ___.', 'Hon valde att utelämna namnet, så utelämningen var ___.'],
    ['Comprehensive', 'The review was ___ and covered every department in the company.', 'Granskningen var ___ och omfattade alla avdelningar i företaget.'],
    ['Impartial', 'The mediator must remain ___ and give both sides an equal hearing.', 'Medlaren måste vara ___ och låta båda sidor komma till tals på lika villkor.'],
    ['Provisional', 'The date is still ___ until the venue confirms our booking.', 'Tidpunkten är fortfarande ___ tills lokalen är bokad.'],
  ],
};

type Entry = [term: string, definition: string, context: string];

const expertPairs: (Record<Language, Entry> & { kind: string })[] = [
  {
    kind: 'verb',
    en: ['Resuscitate', 'To bring something inactive back to life.', 'The grant helped ___ a theatre tradition that had died out decades ago.'],
    sv: ['Återuppliva', 'Att ge nytt liv åt något som har upphört.', 'Bidraget hjälpte oss att ___ en teatertradition som dött ut för flera decennier sedan.'],
  },
  {
    kind: 'verb',
    en: ['Circumscribe', 'To restrict something by setting limits around it.', 'Parliament sought to ___ the minister’s powers by imposing strict conditions.'],
    sv: ['Kringgärda', 'Att omge något med begränsningar eller villkor.', 'Riksdagen ville ___ ministerns befogenheter med stränga villkor.'],
  },
  {
    kind: 'verb',
    en: ['Usurp', 'To take power without having the right to it.', 'The general plotted to ___ the elected council’s authority.'],
    sv: ['Tillskansa sig', 'Att på otillbörligt sätt skaffa sig något.', 'Generalen planerade att ___ det folkvalda rådets makt.'],
  },
  {
    kind: 'verb',
    en: ['Conciliate', 'To win back goodwill by easing anger.', 'The director offered a refund to ___ the furious guests.'],
    sv: ['Blidka', 'Att dämpa någons vrede och återvinna välvilja.', 'Direktören erbjöd återbetalning för att ___ de rasande gästerna.'],
  },
  {
    kind: 'verb',
    en: ['Exonerate', 'To clear someone of blame for wrongdoing.', 'The newly discovered footage could ___ the wrongly accused driver.'],
    sv: ['Rentvå', 'Att befria någon från en anklagelse om skuld.', 'Den nyfunna filmen kunde ___ den felaktigt anklagade föraren.'],
  },
  {
    kind: 'verb',
    en: ['Promulgate', 'To announce a new law officially.', 'The government will ___ the new regulations in its official gazette.'],
    sv: ['Kungöra', 'Att officiellt tillkännage en ny lag eller föreskrift.', 'Regeringen ska ___ de nya föreskrifterna i sin officiella tidning.'],
  },
  {
    kind: 'verb',
    en: ['Obliterate', 'To destroy something so thoroughly that no trace remains.', 'A single wave can ___ every footprint in the sand.'],
    sv: ['Utplåna', 'Att förstöra något så fullständigt att inga spår återstår.', 'En enda våg kan ___ alla fotspår i sanden.'],
  },
  {
    kind: 'verb',
    en: ['Vindicate', 'To show that someone criticised unfairly was right.', 'The findings finally served to ___ the scientist whose warnings had been mocked.'],
    sv: ['Ge upprättelse åt', 'Att visa att någon som fått utstå orättvis kritik hade rätt.', 'Resultaten kunde äntligen ___ forskaren vars varningar hade hånats.'],
  },
  {
    kind: 'noun',
    en: ['Acquiescence', 'Acceptance of a decision without active opposition.', 'The chair interpreted their silence as tacit ___.'],
    sv: ['Medgivande', 'Ett godtagande av ett beslut utan aktivt motstånd.', 'Ordföranden tolkade deras tystnad som ett tyst ___.'],
  },
  {
    kind: 'noun',
    en: ['Anomaly', 'A deviation from an expected pattern.', 'The lone summer frost was an ___ in the weather records.'],
    sv: ['Anomali', 'En avvikelse från ett förväntat mönster.', 'Den enda frostnatten på sommaren var en ___ i väderstatistiken.'],
  },
  {
    kind: 'noun',
    en: ['Ambivalence', 'Simultaneous conflicting feelings about something.', 'Her excitement and dread about leaving home reflected her ___.'],
    sv: ['Ambivalens', 'Motstridiga känslor inför samma sak på en gång.', 'Hennes glädje och oro inför att flytta hemifrån speglade hennes ___.'],
  },
  {
    kind: 'noun',
    en: ['Discretionary power', 'Authority to decide how to act within given limits.', 'The rules give judges some ___ when setting fines.'],
    sv: ['Handlingsutrymme', 'Frihet att själv välja hur man agerar inom givna ramar.', 'Reglerna ger domare visst ___ när de bestämmer bötesbelopp.'],
  },
  {
    kind: 'noun',
    en: ['Euphemism', 'A mild expression used in place of a harsher one.', 'The speaker used “passed away” as a ___ for “died”.'],
    sv: ['Eufemism', 'Ett mildare uttryck som ersätter ett hårdare.', 'Talaren använde ”gick bort” som en ___ för ”dog”.'],
  },
  {
    kind: 'noun',
    en: ['Impunity', 'Freedom from punishment for wrongdoing.', 'The officials believed they could break the law with ___.'],
    sv: ['Straffrihet', 'Frihet från straff för en begången gärning.', 'Tjänstemännen räknade med ___ trots att de bröt mot lagen.'],
  },
  {
    kind: 'noun',
    en: ['Omission', 'A failure to do something required.', 'The inspector criticised the company’s ___ of a required safety check.'],
    sv: ['Underlåtenhet', 'Det att inte göra något man är skyldig att göra.', 'Inspektören kritiserade företagets ___ att genomföra en obligatorisk säkerhetskontroll.'],
  },
  {
    kind: 'noun',
    en: ['Rebuttal', 'A reply arguing against a claim or criticism.', 'The newspaper published her detailed ___ of the accusations.'],
    sv: ['Genmäle', 'Ett svar som bemöter ett påstående eller kritik.', 'Tidningen publicerade ett utförligt ___ där hon bemötte anklagelserna.'],
  },
  {
    kind: 'adjective',
    en: ['Equivocal', 'Open to several interpretations and lacking a clear conclusion.', 'The minister’s reply was so ___ that both sides claimed his support.'],
    sv: ['Mångtydig', 'Som kan tolkas på flera sätt och saknar en klar innebörd.', 'Ministerns replik var så ___ att båda sidor ansåg sig ha hans stöd.'],
  },
  {
    kind: 'adjective',
    en: ['Irrevocable', 'Impossible to withdraw once made.', 'Once signed, the transfer is ___.'],
    sv: ['Oåterkallelig', 'Som inte kan tas tillbaka när den väl har gjorts.', 'När avtalet har undertecknats är överlåtelsen ___.'],
  },
  {
    kind: 'adjective',
    en: ['Meticulous', 'Showing exceptional attention to every detail.', 'The archivist made a ___ inventory of every letter and enclosure.'],
    sv: ['Minutiös', 'Som präglas av yttersta noggrannhet i varje detalj.', 'Arkivarien gjorde en ___ inventering av varje brev och bilaga.'],
  },
  {
    kind: 'adjective',
    en: ['Ostensible', 'Appearing real while possibly concealing the truth.', 'Their ___ agreement masked a deep disagreement over funding.'],
    sv: ['Skenbar', 'Som tycks verklig men kan dölja det verkliga förhållandet.', 'Deras ___ enighet dolde en djup konflikt om finansieringen.'],
  },
  {
    kind: 'adjective',
    en: ['Precarious', 'Uncertain and involving considerable risk.', 'Crossing the glacier was a ___ undertaking because the ice was cracking.'],
    sv: ['Riskfylld', 'Osäker och förenad med betydande risk.', 'Att korsa glaciären var en ___ uppgift eftersom isen sprack.'],
  },
  {
    kind: 'adjective',
    en: ['Superficial', 'Considering only what is immediately visible.', 'The analysis was ___ and ignored the underlying causes.'],
    sv: ['Ytlig', 'Som bara tar hänsyn till det som syns på ytan.', 'Analysen var ___ och förbisåg de bakomliggande orsakerna.'],
  },
  {
    kind: 'adjective',
    en: ['Ubiquitous', 'Seemingly present everywhere at once.', 'The brand was ___, appearing on every street corner.'],
    sv: ['Allestädes närvarande', 'Som tycks finnas överallt samtidigt.', 'Varumärket var ___ och syntes i varje gathörn.'],
  },
  {
    kind: 'adjective',
    en: ['Unassailable', 'Impossible to challenge successfully.', 'Every objection failed because her reasoning was ___.'],
    sv: ['Oangriplig', 'Som inte går att invända mot med framgång.', 'Alla invändningar föll eftersom hennes argumentation var ___.'],
  },
];

export function practiceExpansion(language: Language): VocabularyRow[] {
  const rows: VocabularyRow[] = [];
  for (const difficulty of ['Intermediate', 'Advanced'] as const) {
    for (const [englishTerm, english, swedish] of prompts[difficulty]) {
      const pair = additionalDailyPairs.find(entry => entry.en[0] === englishTerm);
      if (!pair) throw new Error(`Missing daily pair for ${englishTerm}`);
      const [term, definition, context] = pair[language];
      const lower = term.toLocaleLowerCase(language);
      rows.push({
        id: dailyWordId(language, term), language, difficulty, term, kind: pair.kind, definition,
        example: context.replace('___', lower), contexts: [language === 'en' ? english : swedish],
      });
    }
  }
  for (const pair of expertPairs) {
    const [term, definition, context] = pair[language];
    const lower = term.toLocaleLowerCase(language);
    rows.push({
      id: `expert-${language}-${lower.replaceAll(' ', '-')}`, language, difficulty: 'Expert', term,
      kind: pair.kind, definition, example: context.replace('___', lower), contexts: [context],
    });
  }
  return rows;
}
