import type { Language } from './content';

export function dailyWordId(language: Language, term: string) {
  return `daily-${language}-${term.toLocaleLowerCase(language).replaceAll(' ', '-')}`;
}

type DailyEntry = [term: string, definition: string, context: string];
type DailyPair = Record<Language, DailyEntry> & { kind: 'verb' | 'noun' | 'adjective' };

// Keep the order stable so a date selects the same concept in both languages.
export const originalDailyPairs: Record<Language, [id: string, definition: string, context: string]>[] = [
  {
    en: ['substantiate', 'To show that a claim is true by providing evidence.', 'She used photographs to ___ her claim that the package arrived damaged.'],
    sv: ['sv-styrka', 'Att visa att ett påstående stämmer genom att lägga fram bevis.', 'Hon använde fotografier för att ___ sitt påstående om att paketet var skadat när det kom fram.'],
  },
  {
    en: ['ambiguous', 'Able to be understood in two different ways.', 'The sentence was ___ because it could be read as either a warning or an instruction.'],
    sv: ['sv-tvetydig', 'Som kan uppfattas på två olika sätt.', 'Meningen var ___ eftersom den kunde läsas både som en varning och som en uppmaning.'],
  },
  {
    en: ['discrepancy', 'A difference between figures or accounts that are expected to agree.', 'The auditor found a ___ between the reported balance and the amount in the account.'],
    sv: ['sv-diskrepans', 'En skillnad mellan siffror eller uppgifter som borde stämma överens.', 'Revisorn upptäckte en ___ mellan det redovisade saldot och beloppet på kontot.'],
  },
  {
    en: ['circumvent', 'To get around a rule so its intended restriction does not apply.', 'They tried to ___ the spending limit by splitting one purchase into several smaller orders.'],
    sv: ['sv-kringga', 'Att hitta ett sätt att undvika det som en regel kräver.', 'De försökte ___ inköpsgränsen genom att dela upp ett köp i flera mindre beställningar.'],
  },
  {
    en: ['corroborate', 'To confirm an account with evidence from another source.', 'A second witness was able to ___ her account of when the shipment arrived.'],
    sv: ['sv-bestyrka', 'Att bekräfta en uppgift med stöd från en annan källa.', 'Ett annat vittne kunde ___ hennes uppgift om när lasten anlände.'],
  },
  {
    en: ['precedent', 'A court ruling that guides decisions in later, similar cases.', 'The court’s ruling set a ___ for how similar disputes would be decided.'],
    sv: ['sv-prejudikat', 'Ett domstolsavgörande som vägleder senare beslut i liknande mål.', 'Domstolens avgörande blev ett ___ för hur liknande tvister skulle bedömas.'],
  },
  {
    en: ['incentive', 'Something that encourages people to act in a particular way.', 'The discount gave commuters an ___ to take the train.'],
    sv: ['sv-incitament', 'Något som uppmuntrar människor att handla på ett visst sätt.', 'Rabatten gav pendlarna ett ___ att ta tåget.'],
  },
  {
    en: ['setback', 'An event or loss that disrupts progress.', 'The soloist’s hand injury was a major ___ for the orchestra’s tour.'],
    sv: ['sv-avbrack', 'En händelse eller förlust som märkbart stör en verksamhet eller ett framsteg.', 'Solistens handskada blev ett stort ___ för orkesterns turné.'],
  },
  {
    en: ['arbitrary', 'Decided without clear reasons or a consistent principle.', 'The limit of 50 participants seemed ___ because the organiser could give no reason for choosing that number.'],
    sv: ['sv-godtycklig', 'Bestämd utan sakliga skäl eller konsekventa principer.', 'Gränsen på 50 deltagare verkade ___ eftersom arrangören inte kunde förklara varför just den siffran valdes.'],
  },
  {
    en: ['transient', 'Lasting only a short time before passing or disappearing.', 'The temperature rise was ___ and the readings returned to normal within minutes.'],
    sv: ['sv-tillfallig', 'Som bara varar en kort tid och sedan går över.', 'Temperaturökningen var ___ och mätvärdena återgick till det normala inom några minuter.'],
  },
  {
    en: ['entrench', 'To establish a habit or practice so firmly that it is difficult to change.', 'Following the same procedure for years helped ___ it as standard practice.'],
    sv: ['sv-befasta', 'Att göra en vana eller ett arbetssätt så etablerat att det blir svårt att ändra.', 'Att följa samma rutin i flera år bidrog till att ___ den som standard på arbetsplatsen.'],
  },
  {
    en: ['calumny', 'A deliberately false accusation that can damage someone’s reputation.', 'The author spread a vicious ___ about her by falsely accusing her of theft.'],
    sv: ['sv-fortal', 'Spridning av uppgifter som kan skada en annan persons anseende.', 'Hon beskrev inlägget som ___ eftersom skribenten falskt anklagade henne för stöld.'],
  },
  {
    en: ['constraint', 'A restriction on what someone is allowed or able to do.', 'The new rule placed a ___ on residents’ right to use their own land.'],
    sv: ['sv-inskrankning', 'En begränsning av vad någon har rätt eller möjlighet att göra.', 'Den nya regeln innebar en ___ i de boendes rätt att använda sin egen mark.'],
  },
  {
    en: ['endorse', 'To formally support a proposal or recommend that an application be approved.', 'The committee voted to ___ the application and recommended that the grant be awarded.'],
    sv: ['sv-tillstyrka', 'Att formellt stödja ett förslag eller rekommendera att en ansökan beviljas.', 'Nämnden röstade för att ___ ansökan och rekommenderade att bidraget skulle beviljas.'],
  },
  {
    en: ['advocate', 'To argue in favour of a course of action or recommend it.', 'After reviewing both options, the panel decided to ___ renovating the library rather than building a new one.'],
    sv: ['sv-fororda', 'Att tala för eller rekommendera ett visst handlingsalternativ.', 'Efter att ha granskat båda alternativen valde gruppen att ___ en renovering av biblioteket framför ett nybygge.'],
  },
  {
    en: ['credible', 'Worthy of belief because it is reliable or well supported.', 'The assessment seemed ___ because it drew on verified figures and named sources.'],
    sv: ['sv-vederhaftig', 'Som är saklig, tillförlitlig och väl underbyggd.', 'Bedömningen verkade ___ eftersom den byggde på kontrollerade siffror och namngivna källor.'],
  },
  {
    en: ['consensus', 'General agreement among the people in a group.', 'The group reached a ___ on the date after everyone had a chance to speak.'],
    sv: ['sv-samforstand', 'Enighet mellan personer som förstår och accepterar varandras ståndpunkter.', 'Gruppen valde datumet i ___ efter att alla hade fått säga sitt.'],
  },
  {
    en: ['delineate', 'To define clearly what a study or project will include and where its limits lie.', 'To finish on time, she had to ___ the scope of the study, limiting it to two municipalities.'],
    sv: ['sv-avgransa', 'Att tydligt bestämma vad som ska ingå i en studie eller ett projekt och var dess gränser går.', 'För att hinna klart behövde hon ___ studien till två kommuner.'],
  },
  {
    en: ['gainsay', 'To dispute or deny that a statement is true.', 'Nobody could ___ the finding after three independent teams confirmed it.'],
    sv: ['sv-bestrida', 'Att invända mot ett påstående eller förneka att det stämmer.', 'Ingen kunde ___ resultatet efter att tre oberoende forskarlag hade bekräftat det.'],
  },
  {
    en: ['reconcile', 'To bring conflicting demands or interests into agreement.', 'The mediator tried to ___ the two sides’ conflicting demands to reach a compromise.'],
    sv: ['sv-jamka', 'Att justera krav eller ståndpunkter så att parterna kan enas.', 'Medlaren försökte ___ samman parternas motstridiga krav för att nå en kompromiss.'],
  },
];

export const additionalDailyPairs: DailyPair[] = [
  {
    kind: 'adjective',
    en: ['Durable', 'Able to withstand wear.', 'We need a ___ bag.'],
    sv: ['Hållbar', 'Som tål slitage.', 'Vi behöver en ___ väska.'],
  },
  {
    kind: 'adjective',
    en: ['Neutral', 'Taking no side.', 'The mediator remained ___.'],
    sv: ['Neutral', 'Som inte tar ställning.', 'Medlaren förblev ___.'],
  },
  {
    kind: 'adjective',
    en: ['Appropriate', 'Suitable for the situation.', 'This time is ___ for a meeting.'],
    sv: ['Lämplig', 'Som passar situationen.', 'Denna tid är ___ för ett möte.'],
  },
  {
    kind: 'noun',
    en: ['Harvest', 'Crops gathered from fields.', 'We had a good ___.'],
    sv: ['Skörd', 'Grödor som samlats in.', 'Vi fick en god ___.'],
  },
  {
    kind: 'verb',
    en: ['Accompany', 'To go together with.', 'A guide will ___ the group.'],
    sv: ['Åtfölja', 'Att följa med.', 'En guide ska ___ gruppen.'],
  },
  {
    kind: 'adjective',
    en: ['Constant', 'Remaining unchanged.', 'The speed was ___.'],
    sv: ['Konstant', 'Som förblir oförändrad.', 'Hastigheten var ___.'],
  },
  {
    kind: 'verb',
    en: ['Cite', 'To repeat exact words.', 'May I ___ your opening sentence?'],
    sv: ['Citera', 'Att återge ordagrant.', 'Får jag ___ din första mening?'],
  },
  {
    kind: 'noun',
    en: ['Distinction', 'A separation between concepts.', 'We make a ___ between fact and opinion.'],
    sv: ['Åtskillnad', 'En uppdelning mellan begrepp.', 'Vi gör ___ mellan fakta och åsikter.'],
  },
  {
    kind: 'verb',
    en: ['Assure', 'To tell someone confidently.', 'I can ___ you that it works.'],
    sv: ['Försäkra', 'Att ge någon ett säkert besked.', 'Jag kan ___ dig om att det fungerar.'],
  },
  {
    kind: 'noun',
    en: ['Encounter', 'A meeting by chance.', 'A chance ___ changed everything.'],
    sv: ['Möte', 'Ett oväntat sammanträffande.', 'Ett oväntat ___ förändrade allt.'],
  },
  {
    kind: 'noun',
    en: ['Burden', 'A heavy responsibility.', 'The debt became a ___.'],
    sv: ['Börda', 'Ett tungt ansvar.', 'Skulden blev en ___.'],
  },
  {
    kind: 'verb',
    en: ['Define', 'To state the exact meaning of.', 'Can you ___ the term?'],
    sv: ['Definiera', 'Att ange den exakta betydelsen av.', 'Kan du ___ begreppet?'],
  },
  {
    kind: 'adjective',
    en: ['Capable', 'Having the necessary ability.', 'He is ___ of leading the team.'],
    sv: ['Kapabel', 'Som har den förmåga som krävs.', 'Han är ___ att leda laget.'],
  },
  {
    kind: 'noun',
    en: ['Competition', 'Rivalry for the same goal.', 'New firms increased ___.'],
    sv: ['Konkurrens', 'Tävlan om samma mål.', 'Nya företag ledde till ökad ___.'],
  },
  {
    kind: 'adjective',
    en: ['Basic', 'Forming the foundation.', 'Reading is a ___ skill.'],
    sv: ['Grundläggande', 'Som utgör grunden.', 'Läsning är en ___ färdighet.'],
  },
  {
    kind: 'noun',
    en: ['Assumption', 'An idea accepted without proof.', 'The forecast rests on one ___.'],
    sv: ['Antagande', 'Något man tar för givet utan bevis.', 'Prognosen bygger på ett ___.'],
  },
  {
    kind: 'adjective',
    en: ['Logical', 'Following sound reasoning.', 'The conclusion was ___.'],
    sv: ['Logisk', 'Som följer ett hållbart resonemang.', 'Slutsatsen var ___.'],
  },
  {
    kind: 'verb',
    en: ['Commence', 'To begin formally.', 'They will ___ negotiations tomorrow.'],
    sv: ['Inleda', 'Att påbörja formellt.', 'De ska ___ förhandlingarna i morgon.'],
  },
  {
    kind: 'verb',
    en: ['Assemble', 'To fit parts together.', 'We had to ___ the bookshelf.'],
    sv: ['Montera', 'Att sätta ihop delar.', 'Vi fick ___ bokhyllan.'],
  },
  {
    kind: 'noun',
    en: ['Courage', 'Strength to face fear.', 'Speaking up takes ___.'],
    sv: ['Mod', 'Styrka att möta rädsla.', 'Det krävs ___ för att säga ifrån.'],
  },
  {
    kind: 'adjective',
    en: ['Apparent', 'Easy to see.', 'The difference was ___.'],
    sv: ['Uppenbar', 'Lätt att se.', 'Skillnaden var ___.'],
  },
  {
    kind: 'adjective',
    en: ['Fair', 'Treating people equally.', 'The teacher was ___.'],
    sv: ['Rättvis', 'Som behandlar människor lika.', 'Läraren var ___.'],
  },
  {
    kind: 'noun',
    en: ['Conflict', 'A serious disagreement.', 'A ___ arose over pay.'],
    sv: ['Konflikt', 'En allvarlig motsättning.', 'En ___ uppstod om lönen.'],
  },
  {
    kind: 'noun',
    en: ['Freedom', 'The right to choose or act.', 'We want the ___ to choose.'],
    sv: ['Frihet', 'Rätten att välja eller handla.', 'Vi vill ha ___ att välja.'],
  },
  {
    kind: 'noun',
    en: ['Goal', 'A desired result.', 'We reached our ___.'],
    sv: ['Mål', 'Ett önskat resultat.', 'Vi nådde vårt ___.'],
  },
  {
    kind: 'noun',
    en: ['Advantage', 'A favourable condition.', 'Experience is an ___.'],
    sv: ['Fördel', 'En gynnsam omständighet.', 'Erfarenhet är en ___.'],
  },
  {
    kind: 'verb',
    en: ['Analyse', 'To study systematically.', 'We will ___ the results.'],
    sv: ['Analysera', 'Att undersöka systematiskt.', 'Vi ska ___ resultaten.'],
  },
  {
    kind: 'adjective',
    en: ['Obscure', 'Difficult to understand.', 'The reference was ___.'],
    sv: ['Oklar', 'Svår att förstå.', 'Hänvisningen var ___.'],
  },
  {
    kind: 'adjective',
    en: ['Conventional', 'Following established practice.', 'They chose a ___ solution.'],
    sv: ['Konventionell', 'Som följer gängse bruk.', 'De valde en ___ lösning.'],
  },
  {
    kind: 'noun',
    en: ['Judgement', 'Ability to make sound decisions.', 'She showed good ___.'],
    sv: ['Omdöme', 'Förmåga att fatta kloka beslut.', 'Hon visade gott ___.'],
  },
  {
    kind: 'noun',
    en: ['Accuracy', 'Closeness to the correct value.', 'We checked the instrument’s ___.'],
    sv: ['Noggrannhet', 'Närhet till rätt värde.', 'Vi kontrollerade instrumentets ___.'],
  },
  {
    kind: 'verb',
    en: ['Improvise', 'To create without preparation.', 'The pianist had to ___ a solo.'],
    sv: ['Improvisera', 'Att skapa utan förberedelser.', 'Pianisten fick ___ ett solo.'],
  },
  {
    kind: 'adjective',
    en: ['Adverse', 'Working against success.', 'The wind was ___ for sailing.'],
    sv: ['Ogynnsam', 'Som minskar chansen att lyckas.', 'Vinden var ___ för segling.'],
  },
  {
    kind: 'noun',
    en: ['Initiative', 'A first step towards action.', 'The school launched a new ___.'],
    sv: ['Initiativ', 'Ett första steg till handling.', 'Skolan tog ett nytt ___.'],
  },
  {
    kind: 'adjective',
    en: ['Empirical', 'Based on observations.', 'The study is ___.'],
    sv: ['Empirisk', 'Grundad på observationer.', 'Studien är ___.'],
  },
  {
    kind: 'verb',
    en: ['Annex', 'To seize territory.', 'The empire sought to ___ the island.'],
    sv: ['Annektera', 'Att ta över ett landområde.', 'Imperiet ville ___ ön.'],
  },
  {
    kind: 'noun',
    en: ['Doubt', 'A feeling of uncertainty.', 'The discovery cast ___ on the theory.'],
    sv: ['Tvivel', 'En känsla av osäkerhet.', 'Upptäckten väckte ___ om teorin.'],
  },
  {
    kind: 'noun',
    en: ['Certainty', 'Freedom from doubt.', 'We need ___ before acting.'],
    sv: ['Visshet', 'Full säkerhet om något.', 'Vi behöver ___ innan vi agerar.'],
  },
  {
    kind: 'adjective',
    en: ['Cautious', 'Taking care to avoid risk.', 'The driver was ___.'],
    sv: ['Försiktig', 'Som undviker risker.', 'Föraren var ___.'],
  },
  {
    kind: 'verb',
    en: ['Withstand', 'To resist a force.', 'The roof must ___ strong winds.'],
    sv: ['Motstå', 'Att stå emot en kraft.', 'Taket måste ___ kraftiga vindar.'],
  },
  {
    kind: 'noun',
    en: ['Feature', 'A distinctive quality.', 'Flexibility is a useful ___.'],
    sv: ['Egenskap', 'Ett utmärkande drag.', 'Flexibilitet är en användbar ___.'],
  },
  {
    kind: 'verb',
    en: ['Collapse', 'To fall down suddenly.', 'The roof could ___ under the snow.'],
    sv: ['Rasa', 'Att plötsligt falla samman.', 'Taket kan ___ under snön.'],
  },
  {
    kind: 'adjective',
    en: ['Feasible', 'Possible in practice.', 'The idea seems ___.'],
    sv: ['Genomförbar', 'Möjlig att utföra.', 'Idén verkar ___.'],
  },
  {
    kind: 'noun',
    en: ['Demand', 'Willingness to buy.', 'There is strong ___ for bicycles.'],
    sv: ['Efterfrågan', 'Vilja att köpa.', 'Det finns stor ___ på cyklar.'],
  },
  {
    kind: 'verb',
    en: ['Prevent', 'To stop before it happens.', 'Helmets can ___ injuries.'],
    sv: ['Förebygga', 'Att hindra i förväg.', 'Hjälmar kan ___ skador.'],
  },
  {
    kind: 'verb',
    en: ['Incite', 'To urge others to rebel.', 'He tried to ___ the crowd to revolt.'],
    sv: ['Uppvigla', 'Att hetsa andra till uppror.', 'Han försökte ___ folkmassan till uppror.'],
  },
  {
    kind: 'noun',
    en: ['Explanation', 'An account of why something happened.', 'He offered a simple ___.'],
    sv: ['Förklaring', 'En redogörelse för varför något hände.', 'Han gav en enkel ___.'],
  },
  {
    kind: 'verb',
    en: ['Combine', 'To bring together.', 'We can ___ work and travel.'],
    sv: ['Kombinera', 'Att förena.', 'Vi kan ___ arbete och resor.'],
  },
  {
    kind: 'verb',
    en: ['Acknowledge', 'To admit openly.', 'She refused to ___ her mistake.'],
    sv: ['Erkänna', 'Att medge öppet.', 'Hon vägrade ___ sitt misstag.'],
  },
  {
    kind: 'noun',
    en: ['Expertise', 'Specialist knowledge.', 'We need technical ___.'],
    sv: ['Sakkunskap', 'Specialiserad kunskap.', 'Vi behöver teknisk ___.'],
  },
  {
    kind: 'verb',
    en: ['Enumerate', 'To list individually.', 'Please ___ the main reasons.'],
    sv: ['Räkna upp', 'Att ange en i taget.', 'Kan du ___ de viktigaste skälen?'],
  },
  {
    kind: 'noun',
    en: ['Claim', 'A statement presented as true.', 'Can you prove your ___?'],
    sv: ['Påstående', 'En uppgift som framställs som sann.', 'Kan du bevisa ditt ___?'],
  },
  {
    kind: 'adjective',
    en: ['Reliable', 'Worthy of trust.', 'The engine is ___.'],
    sv: ['Pålitlig', 'Som man kan lita på.', 'Motorn är ___.'],
  },
  {
    kind: 'noun',
    en: ['Method', 'A way of tackling a problem.', 'We tried a new ___.'],
    sv: ['Metod', 'Ett sätt att ta sig an ett problem.', 'Vi prövade en ny ___.'],
  },
  {
    kind: 'noun',
    en: ['Bias', 'Unfair preference for one side.', 'The judge was accused of ___.'],
    sv: ['Partiskhet', 'Orättvist gynnande av ena sidan.', 'Domaren anklagades för ___.'],
  },
  {
    kind: 'noun',
    en: ['Leadership', 'Ability to guide a group.', 'The crisis required strong ___.'],
    sv: ['Ledarskap', 'Förmåga att leda en grupp.', 'Krisen krävde starkt ___.'],
  },
  {
    kind: 'adjective',
    en: ['Frequent', 'Occurring often.', 'Bus service is ___ during rush hour.'],
    sv: ['Frekvent', 'Som händer ofta.', 'Busstrafiken är ___ under rusningstid.'],
  },
  {
    kind: 'verb',
    en: ['Curb', 'To keep under control.', 'The measures aim to ___ inflation.'],
    sv: ['Stävja', 'Att hålla tillbaka.', 'Åtgärderna ska ___ inflationen.'],
  },
  {
    kind: 'adjective',
    en: ['Controversial', 'Causing disagreement.', 'The reform remains ___.'],
    sv: ['Omstridd', 'Som väcker oenighet.', 'Reformen är fortfarande ___.'],
  },
  {
    kind: 'adjective',
    en: ['Indirect', 'Acting through another factor.', 'The effect was ___.'],
    sv: ['Indirekt', 'Som verkar genom ett mellanled.', 'Effekten var ___.'],
  },
  {
    kind: 'adjective',
    en: ['Authentic', 'Genuine in origin.', 'The painting is ___.'],
    sv: ['Äkta', 'Av verkligt ursprung.', 'Tavlan är ___.'],
  },
  {
    kind: 'verb',
    en: ['Refute', 'To prove false.', 'One counterexample can ___ the claim.'],
    sv: ['Vederlägga', 'Att visa att något är fel.', 'Ett motexempel kan ___ påståendet.'],
  },
  {
    kind: 'adjective',
    en: ['Permanent', 'Lasting indefinitely.', 'They sought a ___ solution.'],
    sv: ['Varaktig', 'Som består över tid.', 'De sökte en ___ lösning.'],
  },
  {
    kind: 'adjective',
    en: ['Aggressive', 'Ready to attack.', 'The dog became ___.'],
    sv: ['Aggressiv', 'Beredd att anfalla.', 'Hunden blev ___.'],
  },
  {
    kind: 'adjective',
    en: ['Versatile', 'Able to do many things well.', 'She is a ___ musician.'],
    sv: ['Mångsidig', 'Som behärskar många olika saker.', 'Hon är en ___ musiker.'],
  },
  {
    kind: 'noun',
    en: ['Dependence', 'A need to rely on something.', 'We reduced our ___ on oil.'],
    sv: ['Beroende', 'Ett behov av något för att klara sig.', 'Vi minskade vårt ___ av olja.'],
  },
  {
    kind: 'adjective',
    en: ['Coherent', 'Logically connected.', 'She gave a ___ account.'],
    sv: ['Sammanhängande', 'Logiskt sammanbunden.', 'Hon gav en ___ redogörelse.'],
  },
  {
    kind: 'verb',
    en: ['Admire', 'To regard with respect.', 'We all ___ her courage.'],
    sv: ['Beundra', 'Att se upp till.', 'Vi kan alla ___ hennes mod.'],
  },
  {
    kind: 'noun',
    en: ['Achievement', 'Something accomplished through effort.', 'Finishing the race was an ___.'],
    sv: ['Prestation', 'Något som uppnåtts genom arbete.', 'Att fullfölja loppet var en ___.'],
  },
  {
    kind: 'adjective',
    en: ['Adjacent', 'Right beside something.', 'They bought an ___ plot.'],
    sv: ['Intilliggande', 'Som ligger precis bredvid.', 'De köpte en ___ tomt.'],
  },
  {
    kind: 'adjective',
    en: ['Civil', 'Unrelated to the military.', 'He chose a ___ career.'],
    sv: ['Civil', 'Som hör till livet utanför militären.', 'Han valde en ___ karriär.'],
  },
  {
    kind: 'adjective',
    en: ['Deliberate', 'Done on purpose.', 'The delay was ___.'],
    sv: ['Avsiktlig', 'Gjord med avsikt.', 'Förseningen var ___.'],
  },
  {
    kind: 'adjective',
    en: ['Dominant', 'More powerful than others.', 'The firm holds a ___ position.'],
    sv: ['Dominerande', 'Starkare än andra.', 'Företaget har en ___ ställning.'],
  },
  {
    kind: 'noun',
    en: ['Democracy', 'Government by the people.', 'Free elections strengthen our ___.'],
    sv: ['Demokrati', 'Folkstyre.', 'Fria val stärker vår ___.'],
  },
  {
    kind: 'adjective',
    en: ['Competent', 'Having the skills needed.', 'They hired a ___ engineer.'],
    sv: ['Kompetent', 'Som har rätt kunskaper.', 'De anställde en ___ ingenjör.'],
  },
  {
    kind: 'verb',
    en: ['Confirm', 'To state that something is correct.', 'Can you ___ the address?'],
    sv: ['Bekräfta', 'Att intyga att något stämmer.', 'Kan du ___ adressen?'],
  },
  {
    kind: 'noun',
    en: ['Measure', 'An action to address a problem.', 'The ban is a temporary ___.'],
    sv: ['Åtgärd', 'En handling för att lösa ett problem.', 'Förbudet är en tillfällig ___.'],
  },
  {
    kind: 'verb',
    en: ['Imply', 'To suggest indirectly.', 'Did you mean to ___ that I lied?'],
    sv: ['Antyda', 'Att uttrycka indirekt.', 'Menade du att ___ att jag ljög?'],
  },
  {
    kind: 'adjective',
    en: ['Plausible', 'Seemingly believable.', 'The explanation sounded ___.'],
    sv: ['Rimlig', 'Som verkar trovärdig.', 'Förklaringen lät ___.'],
  },
  {
    kind: 'noun',
    en: ['Experience', 'Knowledge gained through practice.', 'She has extensive ___ in sales.'],
    sv: ['Erfarenhet', 'Kunskap från praktiskt arbete.', 'Hon har stor ___ av försäljning.'],
  },
  {
    kind: 'adjective',
    en: ['Chronic', 'Persisting for a long time.', 'The pain became ___.'],
    sv: ['Kronisk', 'Som varar länge.', 'Smärtan blev ___.'],
  },
  {
    kind: 'noun',
    en: ['Downturn', 'A decrease over time.', 'Sales showed a steady ___.'],
    sv: ['Nedgång', 'En minskning över tid.', 'Försäljningen visade en stadig ___.'],
  },
  {
    kind: 'verb',
    en: ['Attract', 'To draw people in.', 'The festival may ___ new visitors.'],
    sv: ['Locka', 'Att dra till sig människor.', 'Festivalen kan ___ nya besökare.'],
  },
  {
    kind: 'adjective',
    en: ['Admirable', 'Deserving respect.', 'Her persistence was ___.'],
    sv: ['Beundransvärd', 'Värd respekt.', 'Hennes envishet var ___.'],
  },
  {
    kind: 'noun',
    en: ['Ambition', 'A strong desire to succeed.', 'Her ___ impressed us.'],
    sv: ['Ambition', 'En stark vilja att lyckas.', 'Hennes ___ imponerade på oss.'],
  },
  {
    kind: 'noun',
    en: ['Environment', 'Surrounding conditions.', 'Plants need a suitable ___.'],
    sv: ['Miljö', 'Omgivande förhållanden.', 'Växter behöver en lämplig ___.'],
  },
  {
    kind: 'adjective',
    en: ['Abrupt', 'Happening without warning.', 'The change was ___.'],
    sv: ['Plötslig', 'Som sker utan förvarning.', 'Förändringen var ___.'],
  },
  {
    kind: 'noun',
    en: ['Defect', 'A flaw in something.', 'Tests revealed a serious ___.'],
    sv: ['Brist', 'Ett fel i något.', 'Tester avslöjade en allvarlig ___.'],
  },
  {
    kind: 'verb',
    en: ['Decline', 'To politely refuse.', 'I had to ___ the invitation.'],
    sv: ['Avböja', 'Att tacka nej till.', 'Jag var tvungen att ___ inbjudan.'],
  },
  {
    kind: 'adjective',
    en: ['Comprehensive', 'Covering a wide range.', 'They conducted a ___ survey.'],
    sv: ['Omfattande', 'Som täcker ett stort område.', 'De genomförde en ___ undersökning.'],
  },
  {
    kind: 'noun',
    en: ['Gap', 'A missing part.', 'The study fills a ___ in our knowledge.'],
    sv: ['Lucka', 'En del som saknas.', 'Studien fyller en ___ i vår kunskap.'],
  },
  {
    kind: 'noun',
    en: ['Attitude', 'A way of thinking about something.', 'His ___ towards work changed.'],
    sv: ['Inställning', 'Ett sätt att se på något.', 'Hans ___ till arbetet förändrades.'],
  },
  {
    kind: 'noun',
    en: ['Confidence', 'Belief in your own ability.', 'Practice gave her ___.'],
    sv: ['Självförtroende', 'Tro på den egna förmågan.', 'Övning gav henne ___.'],
  },
  {
    kind: 'adjective',
    en: ['Precise', 'Very specific and accurate.', 'We need a ___ measurement.'],
    sv: ['Exakt', 'Helt riktig och tydligt angiven.', 'Vi behöver en ___ mätning.'],
  },
  {
    kind: 'adjective',
    en: ['Definite', 'Firmly decided.', 'We need a ___ time.'],
    sv: ['Bestämd', 'Klart avgjord.', 'Vi behöver en ___ tidpunkt.'],
  },
  {
    kind: 'noun',
    en: ['Comparison', 'An examination of similarities and differences.', 'The report includes a ___ of prices.'],
    sv: ['Jämförelse', 'En undersökning av likheter och skillnader.', 'Rapporten innehåller en ___ av priser.'],
  },
  {
    kind: 'adjective',
    en: ['Compact', 'Packed into little space.', 'The camera is small and ___.'],
    sv: ['Kompakt', 'Tätt sammanpackad.', 'Kameran är liten och ___.'],
  },
  {
    kind: 'noun',
    en: ['Barrier', 'Something blocking progress.', 'Cost became a ___.'],
    sv: ['Hinder', 'Något som står i vägen.', 'Kostnaden blev ett ___.'],
  },
  {
    kind: 'noun',
    en: ['Endurance', 'Ability to keep going.', 'Running builds ___.'],
    sv: ['Uthållighet', 'Förmåga att fortsätta länge.', 'Löpning bygger upp ___.'],
  },
  {
    kind: 'verb',
    en: ['Adopt', 'To take up a new practice.', 'Many schools now ___ this method.'],
    sv: ['Anamma', 'Att ta till sig ett nytt arbetssätt.', 'Många skolor börjar nu ___ metoden.'],
  },
  {
    kind: 'adjective',
    en: ['External', 'Coming from outside.', 'An ___ force moved the wheel.'],
    sv: ['Yttre', 'Som kommer utifrån.', 'En ___ kraft satte hjulet i rörelse.'],
  },
  {
    kind: 'verb',
    en: ['Cease', 'To come to an end.', 'The noise must ___ by midnight.'],
    sv: ['Upphöra', 'Att ta slut.', 'Bullret måste ___ senast vid midnatt.'],
  },
  {
    kind: 'verb',
    en: ['Concede', 'To admit reluctantly.', 'I must ___ that you were right.'],
    sv: ['Medge', 'Att motvilligt erkänna.', 'Jag måste ___ att du hade rätt.'],
  },
  {
    kind: 'verb',
    en: ['Advance', 'To help something develop.', 'Grants can ___ research.'],
    sv: ['Främja', 'Att bidra till utvecklingen av.', 'Bidrag kan ___ forskning.'],
  },
  {
    kind: 'adjective',
    en: ['Ancient', 'Extremely old.', 'They found an ___ tomb.'],
    sv: ['Uråldrig', 'Mycket gammal.', 'De hittade en ___ grav.'],
  },
  {
    kind: 'noun',
    en: ['Context', 'The setting that explains meaning.', 'Read the quote in its original ___.'],
    sv: ['Sammanhang', 'Det som omger och förklarar något.', 'Läs citatet i sitt ursprungliga ___.'],
  },
  {
    kind: 'adjective',
    en: ['Initial', 'Coming first.', 'We made an ___ assessment.'],
    sv: ['Inledande', 'Som kommer först.', 'Vi gjorde en ___ bedömning.'],
  },
  {
    kind: 'adjective',
    en: ['Current', 'Relevant at present.', 'This is a ___ issue.'],
    sv: ['Aktuell', 'Som gäller just nu.', 'Det här är en ___ fråga.'],
  },
  {
    kind: 'adjective',
    en: ['Convincing', 'Likely to persuade.', 'Her explanation was ___.'],
    sv: ['Övertygande', 'Som lätt får någon att tro på något.', 'Hennes förklaring var ___.'],
  },
  {
    kind: 'verb',
    en: ['Conceal', 'To keep out of sight.', 'Fog can ___ the cliffs.'],
    sv: ['Dölja', 'Att hålla utom synhåll.', 'Dimma kan ___ klipporna.'],
  },
  {
    kind: 'adjective',
    en: ['Innovative', 'Introducing new ideas.', 'The design is ___.'],
    sv: ['Nyskapande', 'Som inför nya idéer.', 'Formgivningen är ___.'],
  },
  {
    kind: 'verb',
    en: ['Distort', 'To misrepresent the meaning of.', 'Selective quotes can ___ the message.'],
    sv: ['Förvanska', 'Att förvränga innebörden av.', 'Utvalda citat kan ___ budskapet.'],
  },
  {
    kind: 'verb',
    en: ['Presuppose', 'To assume in advance.', 'We cannot ___ prior knowledge.'],
    sv: ['Förutsätta', 'Att ta för givet på förhand.', 'Vi kan inte ___ förkunskaper.'],
  },
  {
    kind: 'adjective',
    en: ['Explicit', 'Stated directly.', 'She gave an ___ instruction.'],
    sv: ['Uttrycklig', 'Klart uttalad.', 'Hon gav en ___ instruktion.'],
  },
  {
    kind: 'verb',
    en: ['Emulate', 'To imitate a model.', 'Young players often ___ their heroes.'],
    sv: ['Efterlikna', 'Att ta efter en förebild.', 'Unga spelare brukar ___ sina idoler.'],
  },
  {
    kind: 'noun',
    en: ['Criterion', 'A standard used for judgement.', 'Safety is our main ___.'],
    sv: ['Kriterium', 'En grund för bedömning.', 'Säkerhet är vårt främsta ___.'],
  },
  {
    kind: 'noun',
    en: ['Hypothesis', 'A proposed explanation to test.', 'The researchers tested a ___.'],
    sv: ['Hypotes', 'En föreslagen förklaring att pröva.', 'Forskarna testade en ___.'],
  },
  {
    kind: 'verb',
    en: ['Describe', 'To give an account of.', 'Can you ___ the scene?'],
    sv: ['Beskriva', 'Att berätta hur något är.', 'Kan du ___ scenen?'],
  },
  {
    kind: 'verb',
    en: ['Construct', 'To create a structure.', 'They plan to ___ a bridge.'],
    sv: ['Bygga', 'Att uppföra en konstruktion.', 'De planerar att ___ en bro.'],
  },
  {
    kind: 'adjective',
    en: ['Provisional', 'Subject to later confirmation.', 'The date is ___.'],
    sv: ['Preliminär', 'Som ska bekräftas senare.', 'Tidpunkten är ___.'],
  },
  {
    kind: 'verb',
    en: ['Scrutinise', 'To examine closely.', 'Auditors will ___ every receipt.'],
    sv: ['Granska', 'Att undersöka noggrant.', 'Revisorerna ska ___ varje kvitto.'],
  },
  {
    kind: 'verb',
    en: ['Avoid', 'To keep away from.', 'We left early to ___ traffic.'],
    sv: ['Undvika', 'Att hålla sig borta från.', 'Vi åkte tidigt för att ___ trafiken.'],
  },
  {
    kind: 'adjective',
    en: ['Broad', 'Covering many subjects.', 'She has a ___ education.'],
    sv: ['Bred', 'Som omfattar många ämnen.', 'Hon har en ___ utbildning.'],
  },
  {
    kind: 'adjective',
    en: ['Internal', 'Within an organisation.', 'They began an ___ investigation.'],
    sv: ['Intern', 'Inom en organisation.', 'De inledde en ___ utredning.'],
  },
  {
    kind: 'noun',
    en: ['Extent', 'How great something is.', 'We assessed the ___ of the damage.'],
    sv: ['Omfattning', 'Hur stort något är.', 'Vi bedömde skadans ___.'],
  },
  {
    kind: 'verb',
    en: ['Boost', 'To increase a level.', 'Training can ___ morale.'],
    sv: ['Höja', 'Att öka en nivå.', 'Träning kan ___ moralen.'],
  },
  {
    kind: 'noun',
    en: ['Justice', 'Fair treatment.', 'The families demanded ___.'],
    sv: ['Rättvisa', 'Behandling på lika villkor.', 'Familjerna krävde ___.'],
  },
  {
    kind: 'adjective',
    en: ['Independent', 'Free from outside control.', 'The review was ___.'],
    sv: ['Oberoende', 'Fri från andras kontroll.', 'Granskningen var ___.'],
  },
  {
    kind: 'noun',
    en: ['Consequence', 'A result of an action.', 'The delay was a ___ of the strike.'],
    sv: ['Följd', 'Ett resultat av en handling.', 'Förseningen var en ___ av strejken.'],
  },
  {
    kind: 'verb',
    en: ['Bargain', 'To negotiate a lower price.', 'We tried to ___ at the market.'],
    sv: ['Pruta', 'Att förhandla om lägre pris.', 'Vi försökte ___ på marknaden.'],
  },
  {
    kind: 'noun',
    en: ['Cause', 'What makes something happen.', 'The fire had a natural ___.'],
    sv: ['Orsak', 'Det som får något att hända.', 'Branden hade en naturlig ___.'],
  },
  {
    kind: 'verb',
    en: ['Conserve', 'To use sparingly.', 'We must ___ water during the drought.'],
    sv: ['Spara', 'Att använda sparsamt.', 'Vi måste ___ vatten under torkan.'],
  },
  {
    kind: 'noun',
    en: ['Duty', 'A moral obligation.', 'She felt a ___ to help.'],
    sv: ['Plikt', 'En moralisk skyldighet.', 'Hon kände en ___ att hjälpa.'],
  },
  {
    kind: 'adjective',
    en: ['Curious', 'Eager to learn more.', 'The pupil was ___ about space.'],
    sv: ['Nyfiken', 'Som gärna vill veta mer.', 'Eleven var ___ på rymden.'],
  },
  {
    kind: 'adjective',
    en: ['Annual', 'Occurring once a year.', 'The fair is an ___ tradition.'],
    sv: ['Årlig', 'Som sker en gång om året.', 'Mässan är en ___ tradition.'],
  },
  {
    kind: 'verb',
    en: ['Deduce', 'To derive logically.', 'We can ___ the formula from these rules.'],
    sv: ['Härleda', 'Att komma fram till genom logiska steg.', 'Vi kan ___ formeln ur dessa regler.'],
  },
  {
    kind: 'adjective',
    en: ['Careful', 'Paying attention to details.', 'She made a ___ inspection.'],
    sv: ['Noggrann', 'Som är uppmärksam på detaljer.', 'Hon gjorde en ___ inspektion.'],
  },
  {
    kind: 'noun',
    en: ['Coincidence', 'A chance occurrence of related events.', 'Our meeting was pure ___.'],
    sv: ['Sammanträffande', 'En slumpmässig koppling mellan händelser.', 'Vårt möte var ett rent ___.'],
  },
  {
    kind: 'noun',
    en: ['Conviction', 'A firmly held belief.', 'She spoke with ___.'],
    sv: ['Övertygelse', 'En fast tro.', 'Hon talade med ___.'],
  },
  {
    kind: 'verb',
    en: ['Delegate', 'To entrust work to others.', 'Managers must learn to ___ tasks.'],
    sv: ['Delegera', 'Att överlåta arbete åt andra.', 'Chefer måste lära sig att ___ uppgifter.'],
  },
  {
    kind: 'noun',
    en: ['Legacy', 'Something left to later generations.', 'The park is her lasting ___.'],
    sv: ['Arv', 'Något som lämnas till kommande generationer.', 'Parken är hennes bestående ___.'],
  },
  {
    kind: 'verb',
    en: ['Accumulate', 'To gather gradually.', 'It is easy to ___ debts.'],
    sv: ['Samla på sig', 'Att samla efter hand.', 'Det är lätt att ___ skulder.'],
  },
  {
    kind: 'verb',
    en: ['Arise', 'To come into existence.', 'Problems may ___ during winter.'],
    sv: ['Uppstå', 'Att börja finnas.', 'Problem kan ___ under vintern.'],
  },
  {
    kind: 'adjective',
    en: ['Essential', 'Absolutely needed.', 'Ventilation is ___.'],
    sv: ['Nödvändig', 'Som man måste ha.', 'Ventilation är ___.'],
  },
  {
    kind: 'noun',
    en: ['Debate', 'A public exchange of views.', 'The election prompted a lively ___.'],
    sv: ['Debatt', 'Ett offentligt meningsutbyte.', 'Valet ledde till en livlig ___.'],
  },
  {
    kind: 'noun',
    en: ['Commitment', 'A promise to do something.', 'The project is a long-term ___.'],
    sv: ['Åtagande', 'Ett löfte att göra något.', 'Projektet är ett långsiktigt ___.'],
  },
  {
    kind: 'noun',
    en: ['Influence', 'Power to affect decisions.', 'Residents want more ___.'],
    sv: ['Inflytande', 'Makt att påverka beslut.', 'De boende vill ha större ___.'],
  },
  {
    kind: 'verb',
    en: ['Adapt', 'To adjust to new conditions.', 'We must ___ the course to beginners.'],
    sv: ['Anpassa', 'Att ändra efter nya förhållanden.', 'Vi måste ___ kursen för nybörjare.'],
  },
  {
    kind: 'adjective',
    en: ['Bold', 'Willing to take risks.', 'It was a ___ plan.'],
    sv: ['Djärv', 'Beredd att ta risker.', 'Det var en ___ plan.'],
  },
  {
    kind: 'adjective',
    en: ['Confidential', 'Intended for a restricted audience.', 'The report is ___.'],
    sv: ['Konfidentiell', 'Avsedd för en begränsad krets.', 'Rapporten är ___.'],
  },
  {
    kind: 'adjective',
    en: ['Enormous', 'Extremely large.', 'The task seemed ___.'],
    sv: ['Enorm', 'Mycket stor.', 'Uppgiften verkade ___.'],
  },
  {
    kind: 'noun',
    en: ['Development', 'A process of gradual change.', 'The region saw rapid ___.'],
    sv: ['Utveckling', 'En gradvis förändring.', 'Regionen upplevde snabb ___.'],
  },
  {
    kind: 'verb',
    en: ['Relinquish', 'To give up voluntarily.', 'She agreed to ___ her claim.'],
    sv: ['Avstå från', 'Att frivilligt ge upp.', 'Hon gick med på att ___ sitt anspråk.'],
  },
  {
    kind: 'adjective',
    en: ['Efficient', 'Producing results with little waste.', 'The new engine is more ___.'],
    sv: ['Effektiv', 'Som ger resultat med liten resursåtgång.', 'Den nya motorn är mer ___.'],
  },
  {
    kind: 'adjective',
    en: ['Absolute', 'Without exceptions.', 'The rule is ___.'],
    sv: ['Absolut', 'Utan undantag.', 'Regeln är ___.'],
  },
  {
    kind: 'noun',
    en: ['Advice', 'Guidance on what to do.', 'He asked for ___.'],
    sv: ['Råd', 'Vägledning om hur man bör göra.', 'Han bad om ___.'],
  },
  {
    kind: 'noun',
    en: ['Identity', 'Who someone is.', 'Please confirm your ___.'],
    sv: ['Identitet', 'Vem någon är.', 'Bekräfta din ___.'],
  },
  {
    kind: 'noun',
    en: ['Authority', 'The right to make decisions.', 'Who has the ___ to sign?'],
    sv: ['Befogenhet', 'Rätten att fatta beslut.', 'Vem har ___ att skriva under?'],
  },
  {
    kind: 'verb',
    en: ['Activate', 'To put into operation.', 'Press here to ___ the alarm.'],
    sv: ['Aktivera', 'Att sätta i funktion.', 'Tryck här för att ___ larmet.'],
  },
  {
    kind: 'verb',
    en: ['Cultivate', 'To grow crops.', 'Farmers can ___ rice here.'],
    sv: ['Odla', 'Att driva upp grödor.', 'Bönder kan ___ ris här.'],
  },
  {
    kind: 'verb',
    en: ['Accelerate', 'To make happen faster.', 'Heat can ___ the reaction.'],
    sv: ['Påskynda', 'Att få att gå snabbare.', 'Värme kan ___ reaktionen.'],
  },
  {
    kind: 'verb',
    en: ['Ensure', 'To make certain.', 'Tests help ___ product quality.'],
    sv: ['Säkerställa', 'Att se till att något blir säkert.', 'Tester bidrar till att ___ produktkvaliteten.'],
  },
  {
    kind: 'verb',
    en: ['Consent', 'To give permission.', 'Both parents must ___ to treatment.'],
    sv: ['Samtycka', 'Att ge sitt medgivande.', 'Båda föräldrarna måste ___ till behandlingen.'],
  },
  {
    kind: 'adjective',
    en: ['Consistent', 'Following the same principles.', 'The referee was ___.'],
    sv: ['Konsekvent', 'Som följer samma principer.', 'Domaren var ___.'],
  },
  {
    kind: 'noun',
    en: ['Argument', 'A reason supporting a view.', 'She presented a strong ___.'],
    sv: ['Argument', 'Ett skäl för en åsikt.', 'Hon lade fram ett starkt ___.'],
  },
  {
    kind: 'adjective',
    en: ['Mandatory', 'Required by a rule.', 'Attendance is ___.'],
    sv: ['Obligatorisk', 'Som krävs enligt en regel.', 'Närvaro är ___.'],
  },
  {
    kind: 'noun',
    en: ['Condition', 'A requirement for something to happen.', 'Payment is a ___ for entry.'],
    sv: ['Villkor', 'Ett krav som måste uppfyllas.', 'Betalning är ett ___ för inträde.'],
  },
  {
    kind: 'adjective',
    en: ['Concrete', 'Specific and tangible.', 'We need a ___ plan.'],
    sv: ['Konkret', 'Bestämd och påtaglig.', 'Vi behöver en ___ plan.'],
  },
  {
    kind: 'verb',
    en: ['Infer', 'To reach a conclusion from clues.', 'From the stamp one can ___ the date.'],
    sv: ['Sluta sig till', 'Att dra en slutsats av ledtrådar.', 'Av stämpeln kan man ___ vilket datum det var.'],
  },
  {
    kind: 'adjective',
    en: ['Central', 'Of main importance.', 'Trust plays a ___ role.'],
    sv: ['Central', 'Av stor betydelse.', 'Tillit spelar en ___ roll.'],
  },
  {
    kind: 'adjective',
    en: ['Eligible', 'Meeting the formal requirements.', 'She is ___ to apply.'],
    sv: ['Behörig', 'Som uppfyller de formella kraven.', 'Hon är ___ att söka.'],
  },
  {
    kind: 'noun',
    en: ['Clue', 'A hint that helps solve a mystery.', 'The key was our first ___.'],
    sv: ['Ledtråd', 'En upplysning som hjälper till att lösa en gåta.', 'Nyckeln var vår första ___.'],
  },
  {
    kind: 'noun',
    en: ['Clarity', 'Ease of understanding.', 'We value ___ in instructions.'],
    sv: ['Tydlighet', 'Det att vara lätt att förstå.', 'Vi värdesätter ___ i instruktioner.'],
  },
  {
    kind: 'verb',
    en: ['Distinguish', 'To perceive clearly.', 'I could barely ___ the outline.'],
    sv: ['Urskilja', 'Att uppfatta tydligt.', 'Jag kunde knappt ___ konturen.'],
  },
  {
    kind: 'verb',
    en: ['Connect', 'To link to a system.', 'You can ___ the printer here.'],
    sv: ['Ansluta', 'Att koppla till ett system.', 'Du kan ___ skrivaren här.'],
  },
  {
    kind: 'verb',
    en: ['Amend', 'To revise existing wording.', 'Parliament voted to ___ the law.'],
    sv: ['Ändra', 'Att justera en befintlig formulering.', 'Riksdagen röstade för att ___ lagen.'],
  },
  {
    kind: 'verb',
    en: ['Convince', 'To make someone believe.', 'The evidence may ___ the jury.'],
    sv: ['Övertyga', 'Att få någon att tro.', 'Bevisen kan ___ juryn.'],
  },
  {
    kind: 'noun',
    en: ['Loss', 'The state of losing something.', 'The closure was a great ___.'],
    sv: ['Förlust', 'Det att mista något.', 'Stängningen var en stor ___.'],
  },
  {
    kind: 'verb',
    en: ['Adjust', 'To make a small change to.', 'Please ___ the height of the seat.'],
    sv: ['Justera', 'Att göra en liten ändring i.', 'Kan du ___ sitsens höjd?'],
  },
  {
    kind: 'noun',
    en: ['Contrast', 'A striking difference.', 'White creates a sharp ___ with black.'],
    sv: ['Kontrast', 'En tydlig skillnad.', 'Vitt skapar en skarp ___ mot svart.'],
  },
  {
    kind: 'adjective',
    en: ['Active', 'Engaged in action.', 'She took an ___ role.'],
    sv: ['Aktiv', 'Som deltar i handling.', 'Hon tog en ___ roll.'],
  },
  {
    kind: 'noun',
    en: ['Growth', 'An increase in size.', 'Warmth promotes plant ___.'],
    sv: ['Tillväxt', 'En ökning i storlek.', 'Värme främjar växternas ___.'],
  },
  {
    kind: 'adjective',
    en: ['Familiar', 'Recognised from before.', 'The voice sounded ___.'],
    sv: ['Bekant', 'Känd sedan tidigare.', 'Rösten lät ___.'],
  },
  {
    kind: 'adjective',
    en: ['Brief', 'Lasting a short time.', 'The pause was ___.'],
    sv: ['Kortvarig', 'Som varar en kort tid.', 'Pausen var ___.'],
  },
  {
    kind: 'adjective',
    en: ['Comparable', 'Similar enough for comparison.', 'The cost is ___ to last year’s.'],
    sv: ['Jämförbar', 'Tillräckligt lik för en jämförelse.', 'Kostnaden är ___ med fjolårets.'],
  },
  {
    kind: 'verb',
    en: ['Compare', 'To look for similarities and differences.', 'It pays to ___ prices.'],
    sv: ['Jämföra', 'Att söka likheter och skillnader.', 'Det lönar sig att ___ priser.'],
  },
  {
    kind: 'verb',
    en: ['Ban', 'To make unlawful.', 'The city may ___ parking here.'],
    sv: ['Förbjuda', 'Att göra otillåtet.', 'Staden kan ___ parkering här.'],
  },
  {
    kind: 'noun',
    en: ['Diversity', 'The presence of many different kinds.', 'The forest has rich biological ___.'],
    sv: ['Mångfald', 'Förekomst av många olika sorter.', 'Skogen har stor biologisk ___.'],
  },
  {
    kind: 'verb',
    en: ['Delay', 'To make late.', 'Fog may ___ the flight.'],
    sv: ['Försena', 'Att få något att ske senare än planerat.', 'Dimma kan ___ flyget.'],
  },
  {
    kind: 'noun',
    en: ['Dispute', 'A disagreement between parties.', 'They settled a ___ over land.'],
    sv: ['Tvist', 'En oenighet mellan parter.', 'De löste en ___ om mark.'],
  },
  {
    kind: 'verb',
    en: ['Fulfil', 'To make good on a promise.', 'She hopes to ___ her promise.'],
    sv: ['Infria', 'Att hålla ett löfte.', 'Hon hoppas kunna ___ sitt löfte.'],
  },
  {
    kind: 'verb',
    en: ['Approve', 'To accept officially.', 'The board must ___ the budget.'],
    sv: ['Godkänna', 'Att formellt acceptera.', 'Styrelsen måste ___ budgeten.'],
  },
  {
    kind: 'noun',
    en: ['Knowledge', 'Understanding gained by learning.', 'Practice deepens our ___.'],
    sv: ['Kunskap', 'Förståelse genom lärande.', 'Övning fördjupar vår ___.'],
  },
  {
    kind: 'adjective',
    en: ['Urgent', 'Needing prompt attention.', 'The matter is ___.'],
    sv: ['Brådskande', 'Som måste hanteras snabbt.', 'Frågan är ___.'],
  },
  {
    kind: 'adjective',
    en: ['Adequate', 'Enough for the purpose.', 'The lighting was ___.'],
    sv: ['Tillräcklig', 'Som räcker för ändamålet.', 'Belysningen var ___.'],
  },
  {
    kind: 'verb',
    en: ['Attain', 'To reach through effort.', 'Training helped him ___ his goal.'],
    sv: ['Uppnå', 'Att nå genom arbete.', 'Träning hjälpte honom att ___ sitt mål.'],
  },
  {
    kind: 'verb',
    en: ['Admit', 'To allow entry to.', 'They can ___ fifty visitors.'],
    sv: ['Släppa in', 'Att ge tillträde till.', 'De kan ___ femtio besökare.'],
  },
  {
    kind: 'adjective',
    en: ['Distinct', 'Clearly recognisable.', 'The spice has a ___ flavour.'],
    sv: ['Distinkt', 'Tydligt urskiljbar.', 'Kryddan har en ___ smak.'],
  },
  {
    kind: 'noun',
    en: ['Conclusion', 'A judgement reached by reasoning.', 'We drew the same ___.'],
    sv: ['Slutsats', 'Ett omdöme grundat på resonemang.', 'Vi drog samma ___.'],
  },
  {
    kind: 'noun',
    en: ['Intention', 'A plan to do something.', 'My ___ was to help.'],
    sv: ['Avsikt', 'En plan att göra något.', 'Min ___ var att hjälpa.'],
  },
  {
    kind: 'noun',
    en: ['Contribution', 'Something given to a shared effort.', 'Every ___ helps the project.'],
    sv: ['Bidrag', 'Något som ges till en gemensam insats.', 'Varje ___ hjälper projektet.'],
  },
  {
    kind: 'noun',
    en: ['Circumstance', 'A fact affecting a situation.', 'The judge noted a mitigating ___.'],
    sv: ['Omständighet', 'Ett förhållande som påverkar en situation.', 'Domaren noterade en förmildrande ___.'],
  },
  {
    kind: 'adjective',
    en: ['Fragile', 'Easily damaged.', 'The vase is ___.'],
    sv: ['Ömtålig', 'Som lätt skadas.', 'Vasen är ___.'],
  },
  {
    kind: 'verb',
    en: ['Consider', 'To think carefully about.', 'We should ___ every option.'],
    sv: ['Överväga', 'Att noga tänka igenom.', 'Vi bör ___ varje alternativ.'],
  },
  {
    kind: 'adjective',
    en: ['Vivid', 'Full of striking detail.', 'She gave a ___ description.'],
    sv: ['Livfull', 'Rik på levande detaljer.', 'Hon gav en ___ beskrivning.'],
  },
  {
    kind: 'adjective',
    en: ['Concise', 'Using few words.', 'The summary was ___.'],
    sv: ['Kortfattad', 'Uttryckt med få ord.', 'Sammanfattningen var ___.'],
  },
  {
    kind: 'adjective',
    en: ['Crucial', 'Deciding the outcome.', 'Timing was ___.'],
    sv: ['Avgörande', 'Som avgör utgången.', 'Tidpunkten var ___.'],
  },
  {
    kind: 'verb',
    en: ['Contribute', 'To give something to a joint effort.', 'Everyone can ___ to the project.'],
    sv: ['Bidra', 'Att göra en insats för ett gemensamt mål.', 'Alla kan ___ till projektet.'],
  },
  {
    kind: 'noun',
    en: ['Difference', 'A way in which things differ.', 'I noticed a slight ___.'],
    sv: ['Skillnad', 'Något som skiljer två saker åt.', 'Jag märkte en liten ___.'],
  },
  {
    kind: 'noun',
    en: ['Awareness', 'Knowledge that something exists.', 'The campaign raised ___ of the risks.'],
    sv: ['Medvetenhet', 'Insikt om att något finns.', 'Kampanjen ökade människors ___ om riskerna.'],
  },
  {
    kind: 'verb',
    en: ['Approach', 'To move closer to.', 'The boat began to ___ the shore.'],
    sv: ['Närma sig', 'Att komma närmare.', 'Båten började ___ stranden.'],
  },
  {
    kind: 'adjective',
    en: ['Bitter', 'Having a sharp unpleasant taste.', 'The chocolate tasted ___.'],
    sv: ['Bitter', 'Med skarp och besk smak.', 'Chokladen smakade ___.'],
  },
  {
    kind: 'verb',
    en: ['Affect', 'To have an effect on.', 'Noise can ___ sleep.'],
    sv: ['Påverka', 'Att ha inverkan på.', 'Buller kan ___ sömnen.'],
  },
  {
    kind: 'verb',
    en: ['Certify', 'To confirm a copy is genuine.', 'Two witnesses must ___ the copy.'],
    sv: ['Vidimera', 'Att intyga att en kopia stämmer.', 'Två vittnen måste ___ kopian.'],
  },
  {
    kind: 'adjective',
    en: ['Abundant', 'Present in large amounts.', 'Rainfall was ___.'],
    sv: ['Riklig', 'Som finns i stor mängd.', 'Nederbörden var ___.'],
  },
  {
    kind: 'noun',
    en: ['Interpretation', 'A way of understanding meaning.', 'She offered a different ___ of the poem.'],
    sv: ['Tolkning', 'Ett sätt att förstå innebörden.', 'Hon gav en annan ___ av dikten.'],
  },
  {
    kind: 'verb',
    en: ['Attribute', 'To regard as caused by.', 'Can we ___ the change to chance?'],
    sv: ['Tillskriva', 'Att ange något som orsak till en händelse.', 'Kan vi ___ förändringen slumpen?'],
  },
  {
    kind: 'adjective',
    en: ['Alert', 'Quick to notice danger.', 'The guard stayed ___.'],
    sv: ['Vaksam', 'Uppmärksam på faror.', 'Vakten förblev ___.'],
  },
  {
    kind: 'adjective',
    en: ['Intense', 'Very strong.', 'The heat was ___.'],
    sv: ['Intensiv', 'Mycket stark.', 'Hettan var ___.'],
  },
  {
    kind: 'adjective',
    en: ['Certain', 'Free from doubt.', 'She was ___ of victory.'],
    sv: ['Säker', 'Utan tvivel.', 'Hon var ___ på seger.'],
  },
  {
    kind: 'adjective',
    en: ['Abstract', 'Existing as an idea.', 'The theory seemed ___.'],
    sv: ['Abstrakt', 'Som finns på idéplanet.', 'Teorin verkade ___.'],
  },
  {
    kind: 'verb',
    en: ['Alter', 'To make different.', 'A dam can ___ the landscape.'],
    sv: ['Förändra', 'Att göra annorlunda.', 'En damm kan ___ landskapet.'],
  },
  {
    kind: 'verb',
    en: ['Concentrate', 'To focus on one point.', 'Lenses can ___ sunlight.'],
    sv: ['Koncentrera', 'Att rikta mot en punkt.', 'Linser kan ___ solljus.'],
  },
  {
    kind: 'noun',
    en: ['Impact', 'A noticeable effect.', 'Sleep has a major ___ on memory.'],
    sv: ['Inverkan', 'En märkbar påverkan.', 'Sömn har stor ___ på minnet.'],
  },
  {
    kind: 'noun',
    en: ['Community', 'A sense of belonging together.', 'The choir gives us a sense of ___.'],
    sv: ['Gemenskap', 'En känsla av samhörighet.', 'Kören ger oss en känsla av ___.'],
  },
  {
    kind: 'noun',
    en: ['Depth', 'Distance below the surface.', 'We measured the lake’s ___.'],
    sv: ['Djup', 'Avstånd under ytan.', 'Vi mätte sjöns ___.'],
  },
  {
    kind: 'noun',
    en: ['Discovery', 'A finding previously unknown.', 'The team made a remarkable ___.'],
    sv: ['Upptäckt', 'Ett tidigare okänt fynd.', 'Gruppen gjorde en anmärkningsvärd ___.'],
  },
  {
    kind: 'adjective',
    en: ['Accessible', 'Easy to reach.', 'The beach is ___ by bus.'],
    sv: ['Tillgänglig', 'Lätt att nå.', 'Stranden är ___ med buss.'],
  },
  {
    kind: 'verb',
    en: ['Borrow', 'To take for temporary use.', 'May I ___ your umbrella?'],
    sv: ['Låna', 'Att ta för tillfälligt bruk.', 'Får jag ___ ditt paraply?'],
  },
  {
    kind: 'noun',
    en: ['Independence', 'Freedom from outside control.', 'The country gained ___.'],
    sv: ['Självständighet', 'Frihet från andras kontroll.', 'Landet vann ___.'],
  },
  {
    kind: 'noun',
    en: ['Definition', 'An explanation of meaning.', 'The dictionary gives a short ___.'],
    sv: ['Definition', 'En förklaring av betydelsen.', 'Ordboken ger en kort ___.'],
  },
  {
    kind: 'noun',
    en: ['Guidance', 'Help in making choices.', 'Students can get career ___.'],
    sv: ['Vägledning', 'Hjälp att göra val.', 'Studenter kan få ___ i yrkesvalet.'],
  },
  {
    kind: 'noun',
    en: ['Decision', 'A choice made after consideration.', 'We made a joint ___.'],
    sv: ['Beslut', 'Ett val efter övervägande.', 'Vi fattade ett gemensamt ___.'],
  },
  {
    kind: 'adjective',
    en: ['Automatic', 'Operating without human control.', 'The door is ___.'],
    sv: ['Automatisk', 'Som fungerar av sig själv.', 'Dörren är ___.'],
  },
  {
    kind: 'adjective',
    en: ['Artificial', 'Made by humans.', 'The lake is ___.'],
    sv: ['Konstgjord', 'Tillverkad av människor.', 'Sjön är ___.'],
  },
  {
    kind: 'adjective',
    en: ['Collective', 'Shared by a group.', 'It was a ___ effort.'],
    sv: ['Gemensam', 'Som delas av en grupp.', 'Det var en ___ insats.'],
  },
  {
    kind: 'verb',
    en: ['Create', 'To bring into existence.', 'The project will ___ jobs.'],
    sv: ['Skapa', 'Att ge upphov till.', 'Projektet ska ___ arbetstillfällen.'],
  },
  {
    kind: 'adjective',
    en: ['Detailed', 'Planned in detail.', 'They had a ___ plan.'],
    sv: ['Detaljerad', 'Planerad i detalj.', 'De hade en ___ plan.'],
  },
  {
    kind: 'adjective',
    en: ['Gradual', 'Happening in stages.', 'We noticed a ___ improvement.'],
    sv: ['Gradvis', 'Som sker stegvis.', 'Vi märkte en ___ förbättring.'],
  },
  {
    kind: 'noun',
    en: ['Complaint', 'An expression of dissatisfaction.', 'We received one ___.'],
    sv: ['Klagomål', 'Ett uttryck för missnöje.', 'Vi fick ett ___.'],
  },
  {
    kind: 'noun',
    en: ['Deadline', 'A time limit for completion.', 'They gave us a short ___.'],
    sv: ['Tidsfrist', 'En gräns för när något måste vara klart.', 'De gav oss en kort ___.'],
  },
  {
    kind: 'verb',
    en: ['Acquire', 'To gain ownership of.', 'They plan to ___ the factory.'],
    sv: ['Förvärva', 'Att skaffa sig äganderätt till.', 'De tänker ___ fabriken.'],
  },
  {
    kind: 'verb',
    en: ['Cope with', 'To deal with a difficulty.', 'She learned to ___ stress.'],
    sv: ['Hantera', 'Att klara av en svårighet.', 'Hon lärde sig att ___ stress.'],
  },
  {
    kind: 'noun',
    en: ['Majority', 'More than half.', 'A ___ voted yes.'],
    sv: ['Majoritet', 'Mer än hälften.', 'En ___ röstade ja.'],
  },
  {
    kind: 'verb',
    en: ['Alleviate', 'To ease discomfort.', 'Rest may ___ the pain.'],
    sv: ['Lindra', 'Att minska obehag.', 'Vila kan ___ smärtan.'],
  },
  {
    kind: 'adjective',
    en: ['Complex', 'Having many connected parts.', 'The issue is ___.'],
    sv: ['Komplex', 'Med många samverkande delar.', 'Frågan är ___.'],
  },
  {
    kind: 'verb',
    en: ['Consult', 'To ask for advice.', 'We should ___ an expert.'],
    sv: ['Rådfråga', 'Att be om råd.', 'Vi bör ___ en expert.'],
  },
  {
    kind: 'verb',
    en: ['Capture', 'To record a fleeting moment.', 'She managed to ___ the moment on film.'],
    sv: ['Fånga', 'Att föreviga ett ögonblick.', 'Hon lyckades ___ ögonblicket på film.'],
  },
  {
    kind: 'verb',
    en: ['Circulate', 'To move around a system.', 'A pump helps the water ___.'],
    sv: ['Cirkulera', 'Att röra sig i ett kretslopp.', 'En pump hjälper vattnet att ___.'],
  },
  {
    kind: 'adjective',
    en: ['Dense', 'Closely packed.', 'We entered a ___ forest.'],
    sv: ['Tät', 'Med små mellanrum.', 'Vi gick in i en ___ skog.'],
  },
  {
    kind: 'verb',
    en: ['Manage', 'To take care of assets.', 'They will ___ the pension fund.'],
    sv: ['Förvalta', 'Att ansvara för tillgångar.', 'De ska ___ pensionsfonden.'],
  },
  {
    kind: 'noun',
    en: ['Memory', 'Ability to recall information.', 'He has an excellent ___.'],
    sv: ['Minne', 'Förmåga att komma ihåg.', 'Han har ett utmärkt ___.'],
  },
  {
    kind: 'noun',
    en: ['Exchange', 'A mutual sharing.', 'The visit encouraged an ___ of ideas.'],
    sv: ['Utbyte', 'Ett ömsesidigt delande.', 'Besöket främjade ett ___ av idéer.'],
  },
  {
    kind: 'adjective',
    en: ['Generous', 'Willing to give freely.', 'Our host was ___.'],
    sv: ['Generös', 'Som gärna delar med sig.', 'Vår värd var ___.'],
  },
  {
    kind: 'verb',
    en: ['Complete', 'To finish a task.', 'We need another day to ___ the work.'],
    sv: ['Slutföra', 'Att göra klart en uppgift.', 'Vi behöver en dag till för att ___ arbetet.'],
  },
  {
    kind: 'verb',
    en: ['Anticipate', 'To see coming.', 'Nobody could ___ the delay.'],
    sv: ['Förutse', 'Att se i förväg.', 'Ingen kunde ___ förseningen.'],
  },
  {
    kind: 'noun',
    en: ['Dilemma', 'A difficult choice between alternatives.', 'The offer presented a ___.'],
    sv: ['Dilemma', 'Ett svårt val mellan alternativ.', 'Erbjudandet skapade ett ___.'],
  },
  {
    kind: 'adjective',
    en: ['Beneficial', 'Having a positive effect.', 'The warmth was ___ for growth.'],
    sv: ['Gynnsam', 'Som har en positiv effekt.', 'Värmen var ___ för tillväxten.'],
  },
  {
    kind: 'adjective',
    en: ['Exceptional', 'Unusually good.', 'Her performance was ___.'],
    sv: ['Exceptionell', 'Ovanligt bra.', 'Hennes prestation var ___.'],
  },
  {
    kind: 'verb',
    en: ['Defend', 'To protect against attack.', 'They had to ___ the fortress.'],
    sv: ['Försvara', 'Att skydda mot angrepp.', 'De fick ___ fästningen.'],
  },
  {
    kind: 'noun',
    en: ['Insight', 'A deeper understanding.', 'The interview gave us a new ___.'],
    sv: ['Insikt', 'En djupare förståelse.', 'Intervjun gav oss en ny ___.'],
  },
  {
    kind: 'noun',
    en: ['Landscape', 'The visible terrain of an area.', 'Hills dominate the local ___.'],
    sv: ['Landskap', 'Den synliga naturen i ett område.', 'Kullar dominerar traktens ___.'],
  },
  {
    kind: 'adjective',
    en: ['Relevant', 'Connected to the issue.', 'The question is ___.'],
    sv: ['Relevant', 'Som hör till saken.', 'Frågan är ___.'],
  },
  {
    kind: 'verb',
    en: ['Appreciate', 'To recognise the value of.', 'I have learned to ___ silence.'],
    sv: ['Uppskatta', 'Att inse värdet av.', 'Jag har lärt mig att ___ tystnaden.'],
  },
  {
    kind: 'adjective',
    en: ['Subtle', 'Hard to notice.', 'There was a ___ difference.'],
    sv: ['Subtil', 'Svår att märka.', 'Det fanns en ___ skillnad.'],
  },
  {
    kind: 'noun',
    en: ['Alternative', 'Another possible choice.', 'Is there a cheaper ___?'],
    sv: ['Alternativ', 'Ett annat möjligt val.', 'Finns det ett billigare ___?'],
  },
  {
    kind: 'adjective',
    en: ['Common', 'Frequently encountered.', 'This bird is ___ here.'],
    sv: ['Vanlig', 'Som förekommer ofta.', 'Den här fågeln är ___ här.'],
  },
  {
    kind: 'verb',
    en: ['Criticise', 'To point out faults in.', 'Readers began to ___ the article.'],
    sv: ['Kritisera', 'Att påpeka brister i.', 'Läsarna började ___ artikeln.'],
  },
  {
    kind: 'adjective',
    en: ['Harmful', 'Causing damage.', 'The smoke is ___.'],
    sv: ['Skadlig', 'Som orsakar skada.', 'Röken är ___.'],
  },
  {
    kind: 'noun',
    en: ['Habit', 'A repeated behaviour.', 'Reading became a daily ___.'],
    sv: ['Vana', 'Ett återkommande beteende.', 'Läsning blev en daglig ___.'],
  },
  {
    kind: 'verb',
    en: ['Compensate', 'To make up for a loss.', 'They offered to ___ passengers for the delay.'],
    sv: ['Kompensera', 'Att gottgöra en förlust.', 'De erbjöd sig att ___ resenärerna för förseningen.'],
  },
  {
    kind: 'verb',
    en: ['Assign', 'To give a specific task or resource.', 'We will ___ each guest a room.'],
    sv: ['Tilldela', 'Att ge en särskild uppgift eller resurs.', 'Vi ska ___ varje gäst ett rum.'],
  },
  {
    kind: 'verb',
    en: ['Classify', 'To sort into categories.', 'Scientists can ___ rocks by origin.'],
    sv: ['Klassificera', 'Att dela in i kategorier.', 'Forskare kan ___ bergarter efter ursprung.'],
  },
  {
    kind: 'noun',
    en: ['Failure', 'An unsuccessful attempt.', 'The experiment ended in ___.'],
    sv: ['Misslyckande', 'Ett försök som inte lyckas.', 'Experimentet slutade med ett ___.'],
  },
  {
    kind: 'adjective',
    en: ['Direct', 'Without intermediate steps.', 'We took a ___ route.'],
    sv: ['Direkt', 'Utan mellansteg.', 'Vi tog en ___ väg.'],
  },
  {
    kind: 'verb',
    en: ['Facilitate', 'To make easier.', 'Maps can ___ navigation.'],
    sv: ['Underlätta', 'Att göra enklare.', 'Kartor kan ___ navigeringen.'],
  },
  {
    kind: 'verb',
    en: ['Convert', 'To change into another form.', 'Panels can ___ sunlight into electricity.'],
    sv: ['Omvandla', 'Att ge en annan form.', 'Paneler kan ___ solljus till el.'],
  },
  {
    kind: 'verb',
    en: ['Clarify', 'To make clearer.', 'Could you ___ the final rule?'],
    sv: ['Förtydliga', 'Att göra tydligare.', 'Kan du ___ den sista regeln?'],
  },
  {
    kind: 'verb',
    en: ['Coordinate', 'To organise joint efforts.', 'We need to ___ the rescue efforts.'],
    sv: ['Samordna', 'Att organisera gemensamma insatser.', 'Vi behöver ___ räddningsinsatserna.'],
  },
  {
    kind: 'adjective',
    en: ['Mutual', 'Felt by both sides.', 'The respect was ___.'],
    sv: ['Ömsesidig', 'Som båda parter känner.', 'Respekten var ___.'],
  },
  {
    kind: 'verb',
    en: ['Contain', 'To have inside.', 'These boxes may ___ glass.'],
    sv: ['Innehålla', 'Att rymma inom sig.', 'Dessa lådor kan ___ glas.'],
  },
  {
    kind: 'verb',
    en: ['Appeal', 'To request a higher review of.', 'You may ___ the decision.'],
    sv: ['Överklaga', 'Att begära omprövning i högre instans av.', 'Du får ___ beslutet.'],
  },
  {
    kind: 'verb',
    en: ['Abolish', 'To officially put an end to.', 'They voted to ___ the tax.'],
    sv: ['Avskaffa', 'Att formellt göra slut på.', 'De röstade för att ___ skatten.'],
  },
  {
    kind: 'adjective',
    en: ['Stable', 'Resistant to change.', 'The temperature stayed ___.'],
    sv: ['Stabil', 'Som inte lätt förändras.', 'Temperaturen förblev ___.'],
  },
  {
    kind: 'verb',
    en: ['Correct', 'To remove an error.', 'Please ___ the spelling mistake.'],
    sv: ['Rätta', 'Att åtgärda ett fel.', 'Kan du ___ stavfelet?'],
  },
  {
    kind: 'noun',
    en: ['Curiosity', 'A desire to know more.', 'The map sparked my ___.'],
    sv: ['Nyfikenhet', 'En lust att veta mer.', 'Kartan väckte min ___.'],
  },
  {
    kind: 'verb',
    en: ['Allocate', 'To divide resources.', 'We must ___ the funds fairly.'],
    sv: ['Fördela', 'Att dela upp resurser.', 'Vi måste ___ pengarna rättvist.'],
  },
  {
    kind: 'noun',
    en: ['Limit', 'A restriction on what is possible.', 'Time is our biggest ___.'],
    sv: ['Begränsning', 'Ett hinder för vad som är möjligt.', 'Tiden är vår största ___.'],
  },
  {
    kind: 'adjective',
    en: ['Exclusive', 'Reserved for a select few.', 'They joined an ___ club.'],
    sv: ['Exklusiv', 'Avsedd för ett fåtal.', 'De gick med i en ___ klubb.'],
  },
  {
    kind: 'verb',
    en: ['Prolong', 'To make last longer.', 'They agreed to ___ the truce.'],
    sv: ['Förlänga', 'Att öka varaktigheten av.', 'De enades om att ___ vapenvilan.'],
  },
  {
    kind: 'verb',
    en: ['Appoint', 'To select for a role.', 'We must ___ a chairperson.'],
    sv: ['Utse', 'Att välja till en uppgift.', 'Vi måste ___ en ordförande.'],
  },
  {
    kind: 'verb',
    en: ['Compile', 'To collect into one document.', 'Please ___ a list of names.'],
    sv: ['Sammanställa', 'Att samla i ett dokument.', 'Kan du ___ en namnlista?'],
  },
  {
    kind: 'adjective',
    en: ['Aware', 'Knowing about something.', 'He was ___ of the risk.'],
    sv: ['Medveten', 'Som känner till något.', 'Han var ___ om risken.'],
  },
  {
    kind: 'adjective',
    en: ['Formal', 'Following official procedure.', 'She submitted a ___ request.'],
    sv: ['Formell', 'Som följer officiella regler.', 'Hon lämnade in en ___ begäran.'],
  },
  {
    kind: 'noun',
    en: ['Heritage', 'Traditions inherited from earlier generations.', 'The songs are part of our ___.'],
    sv: ['Kulturarv', 'Traditioner från tidigare generationer.', 'Sångerna är en del av vårt ___.'],
  },
  {
    kind: 'verb',
    en: ['Determine', 'To establish with certainty.', 'Tests will ___ the cause.'],
    sv: ['Fastställa', 'Att avgöra med säkerhet.', 'Tester ska ___ orsaken.'],
  },
  {
    kind: 'noun',
    en: ['Benefit', 'A positive effect.', 'The public gained little ___ from the reform.'],
    sv: ['Nytta', 'En positiv effekt.', 'Allmänheten hade liten ___ av reformen.'],
  },
  {
    kind: 'noun',
    en: ['Evidence', 'Facts supporting a claim.', 'We need more ___.'],
    sv: ['Bevis', 'Fakta som styrker ett påstående.', 'Vi behöver fler ___.'],
  },
  {
    kind: 'verb',
    en: ['Absorb', 'To take in a substance.', 'Sponges can ___ water.'],
    sv: ['Absorbera', 'Att ta upp ett ämne.', 'Svampar kan ___ vatten.'],
  },
  {
    kind: 'noun',
    en: ['Equality', 'Equal rights and opportunities.', 'They campaigned for greater ___.'],
    sv: ['Jämlikhet', 'Lika rättigheter och möjligheter.', 'De kämpade för ökad ___.'],
  },
  {
    kind: 'noun',
    en: ['Agreement', 'A formal arrangement.', 'They signed an ___.'],
    sv: ['Avtal', 'En formell överenskommelse.', 'De skrev under ett ___.'],
  },
  {
    kind: 'verb',
    en: ['Assess', 'To evaluate carefully.', 'Experts will ___ the damage.'],
    sv: ['Bedöma', 'Att värdera noggrant.', 'Experter ska ___ skadan.'],
  },
  {
    kind: 'adjective',
    en: ['Absent', 'Away from the expected place.', 'One student was ___.'],
    sv: ['Frånvarande', 'Som inte är på plats.', 'En elev var ___.'],
  },
  {
    kind: 'noun',
    en: ['Determination', 'A firm will to succeed.', 'Her ___ inspired us.'],
    sv: ['Beslutsamhet', 'En fast vilja att lyckas.', 'Hennes ___ inspirerade oss.'],
  },
  {
    kind: 'adjective',
    en: ['Ambitious', 'Aiming high.', 'The plan is ___.'],
    sv: ['Ambitiös', 'Som siktar högt.', 'Planen är ___.'],
  },
  {
    kind: 'noun',
    en: ['Collaboration', 'Working together.', 'The research requires close ___.'],
    sv: ['Samarbete', 'Gemensamt arbete.', 'Forskningen kräver nära ___.'],
  },
  {
    kind: 'verb',
    en: ['Comply with', 'To act according to.', 'All staff must ___ the rules.'],
    sv: ['Efterleva', 'Att handla i enlighet med.', 'All personal måste ___ reglerna.'],
  },
  {
    kind: 'adjective',
    en: ['Impartial', 'Favouring neither side.', 'A judge must be ___.'],
    sv: ['Opartisk', 'Som inte gynnar någondera sidan.', 'En domare måste vara ___.'],
  },
  {
    kind: 'noun',
    en: ['Controversy', 'A public disagreement.', 'The proposal sparked a ___.'],
    sv: ['Kontrovers', 'En offentlig tvist.', 'Förslaget väckte en ___.'],
  },
  {
    kind: 'adjective',
    en: ['Clear', 'Easy to understand.', 'The explanation was ___.'],
    sv: ['Tydlig', 'Lätt att förstå.', 'Förklaringen var ___.'],
  },
  {
    kind: 'noun',
    en: ['Exception', 'A case outside the rule.', 'They made one ___.'],
    sv: ['Undantag', 'Ett fall som faller utanför regeln.', 'De gjorde ett ___.'],
  },
  {
    kind: 'verb',
    en: ['Disseminate', 'To share widely.', 'Libraries help ___ knowledge.'],
    sv: ['Sprida', 'Att föra ut till många.', 'Bibliotek hjälper till att ___ kunskap.'],
  },
  {
    kind: 'verb',
    en: ['Hamper', 'To make more difficult.', 'Snow may ___ the search.'],
    sv: ['Försvåra', 'Att göra svårare.', 'Snö kan ___ sökandet.'],
  },
  {
    kind: 'noun',
    en: ['Ancestor', 'A male relative from an earlier generation.', 'My ___ lived here in 1750.'],
    sv: ['Förfader', 'En manlig släkting från en tidigare generation.', 'Min ___ bodde här år 1750.'],
  },
  {
    kind: 'verb',
    en: ['Demonstrate', 'To show how something works.', 'She will ___ the technique.'],
    sv: ['Demonstrera', 'Att visa hur något fungerar.', 'Hon ska ___ tekniken.'],
  },
  {
    kind: 'noun',
    en: ['Capacity', 'The maximum amount something can hold.', 'The tank has a ___ of ten litres.'],
    sv: ['Kapacitet', 'Den största mängd något kan rymma.', 'Tanken har en ___ på tio liter.'],
  },
  {
    kind: 'adjective',
    en: ['Acute', 'Requiring immediate action.', 'The crisis became ___.'],
    sv: ['Akut', 'Som kräver omedelbar handling.', 'Krisen blev ___.'],
  },
  {
    kind: 'noun',
    en: ['Estimate', 'An approximate calculation.', 'We made a rough ___.'],
    sv: ['Uppskattning', 'En ungefärlig beräkning.', 'Vi gjorde en grov ___.'],
  },
  {
    kind: 'noun',
    en: ['Foundation', 'A supporting base.', 'Trust is a solid ___.'],
    sv: ['Grund', 'Ett bärande underlag.', 'Tillit är en stabil ___.'],
  },
  {
    kind: 'noun',
    en: ['Compromise', 'A solution involving mutual concessions.', 'They reached a ___.'],
    sv: ['Kompromiss', 'En lösning där båda sidor ger efter.', 'De enades om en ___.'],
  },
  {
    kind: 'noun',
    en: ['Anxiety', 'A feeling of unease about the future.', 'Uncertainty can cause ___.'],
    sv: ['Oro', 'En känsla av obehag inför framtiden.', 'Ovisshet kan skapa ___.'],
  },
  {
    kind: 'verb',
    en: ['Exacerbate', 'To make worse.', 'Stress can ___ the symptoms.'],
    sv: ['Förvärra', 'Att göra värre.', 'Stress kan ___ symtomen.'],
  },
  {
    kind: 'adjective',
    en: ['Identical', 'Exactly the same.', 'The copy is ___ to the original.'],
    sv: ['Identisk', 'Helt likadan.', 'Kopian är ___ med originalet.'],
  },
  {
    kind: 'noun',
    en: ['Income', 'Money received regularly.', 'Rent takes half my ___.'],
    sv: ['Inkomst', 'Pengar som kommer in regelbundet.', 'Hyran tar halva min ___.'],
  },
  {
    kind: 'verb',
    en: ['Challenge', 'To test the limits of.', 'The puzzle will ___ your logical thinking.'],
    sv: ['Utmana', 'Att pröva gränserna för.', 'Gåtan kommer att ___ ditt logiska tänkande.'],
  },
  {
    kind: 'adjective',
    en: ['Scarce', 'In short supply.', 'Water is a ___ resource.'],
    sv: ['Knapp', 'Som det finns lite av.', 'Vatten är en ___ resurs.'],
  },
  {
    kind: 'adjective',
    en: ['Immediate', 'Without delay.', 'The response was ___.'],
    sv: ['Omedelbar', 'Utan dröjsmål.', 'Reaktionen var ___.'],
  },
  {
    kind: 'adjective',
    en: ['Domestic', 'From within the country.', 'Demand for ___ production rose.'],
    sv: ['Inhemsk', 'Från det egna landet.', 'Efterfrågan på ___ produktion ökade.'],
  },
  {
    kind: 'verb',
    en: ['Attach', 'To fasten in place.', 'Use tape to ___ the label.'],
    sv: ['Fästa', 'Att sätta fast.', 'Använd tejp för att ___ etiketten.'],
  },
  {
    kind: 'adjective',
    en: ['Legitimate', 'Rightful or justified.', 'Her concern was ___.'],
    sv: ['Legitim', 'Berättigad.', 'Hennes oro var ___.'],
  },
  {
    kind: 'noun',
    en: ['Emphasis', 'Special importance given to something.', 'The course places ___ on pronunciation.'],
    sv: ['Tonvikt', 'Särskild vikt vid något.', 'Kursen lägger ___ på uttal.'],
  },
  {
    kind: 'verb',
    en: ['Confront', 'To face directly.', 'She decided to ___ her rival.'],
    sv: ['Konfrontera', 'Att möta direkt.', 'Hon bestämde sig för att ___ sin rival.'],
  },
  {
    kind: 'noun',
    en: ['Effort', 'Work requiring energy.', 'The climb took considerable ___.'],
    sv: ['Ansträngning', 'Arbete som kräver kraft.', 'Klättringen krävde stor ___.'],
  },
  {
    kind: 'verb',
    en: ['Detect', 'To notice something hidden.', 'Sensors can ___ smoke.'],
    sv: ['Upptäcka', 'Att lägga märke till något dolt.', 'Sensorer kan ___ rök.'],
  },
  {
    kind: 'adjective',
    en: ['Flexible', 'Able to adapt.', 'Our team is ___.'],
    sv: ['Flexibel', 'Som kan anpassa sig.', 'Vår grupp är ___.'],
  },
  {
    kind: 'adjective',
    en: ['Accurate', 'Free from errors.', 'The translation was ___.'],
    sv: ['Korrekt', 'Fri från fel.', 'Översättningen var ___.'],
  },
  {
    kind: 'adjective',
    en: ['Inevitable', 'Impossible to prevent.', 'The collision was ___.'],
    sv: ['Oundviklig', 'Omöjlig att förhindra.', 'Kollisionen var ___.'],
  },
  {
    kind: 'adjective',
    en: ['Constructive', 'Helping to improve something.', 'The criticism was ___.'],
    sv: ['Konstruktiv', 'Som bidrar till förbättring.', 'Kritiken var ___.'],
  },
  {
    kind: 'verb',
    en: ['Deny', 'To say something is untrue.', 'He continued to ___ the rumours.'],
    sv: ['Förneka', 'Att säga att något är osant.', 'Han fortsatte att ___ ryktena.'],
  },
  {
    kind: 'noun',
    en: ['Boundary', 'A line separating areas.', 'The river forms a natural ___.'],
    sv: ['Gräns', 'En linje som skiljer områden åt.', 'Floden bildar en naturlig ___.'],
  },
  {
    kind: 'adjective',
    en: ['Affordable', 'Within financial reach.', 'The rent is ___ for students.'],
    sv: ['Överkomlig', 'Som man har råd med.', 'Hyran är ___ för studenter.'],
  },
  {
    kind: 'verb',
    en: ['Obtain', 'To get from a source.', 'First ___ written consent.'],
    sv: ['Inhämta', 'Att skaffa från en källa.', 'Börja med att ___ skriftligt samtycke.'],
  },
  {
    kind: 'verb',
    en: ['Retain', 'To keep possession of.', 'You may ___ the original.'],
    sv: ['Behålla', 'Att ha kvar.', 'Du får ___ originalet.'],
  },
  {
    kind: 'verb',
    en: ['Mitigate', 'To make less severe.', 'Trees can ___ the effects of heat.'],
    sv: ['Mildra', 'Att göra mindre allvarlig.', 'Träd kan ___ effekterna av värme.'],
  },
  {
    kind: 'noun',
    en: ['Destination', 'The place a traveller is heading for.', 'Rome was our final ___.'],
    sv: ['Resmål', 'Platsen som en resenär är på väg till.', 'Rom var vårt sista ___.'],
  },
];
