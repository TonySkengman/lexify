import type { Language } from './content';

export function dailyWordId(language: Language, term: string) {
  return `daily-${language}-${term.toLocaleLowerCase(language).replaceAll(' ', '-')}`;
}

type DailyEntry = [term: string, definition: string, context: string, bonusExample: string];
type DailyPair = Record<Language, DailyEntry> & { kind: 'verb' | 'noun' | 'adjective' };

// Keep the order stable so a date selects the same concept in both languages.
export const originalDailyPairs: Record<Language, [id: string, definition: string, context: string, bonusExample: string]>[] = [
  {
    en: ['substantiate', 'To show that a claim is true by providing evidence.', 'She used photographs to ___ her claim that the package arrived damaged.', 'The receipt can substantiate her expense claim.'],
    sv: ['sv-styrka', 'Att visa att ett påstående stämmer genom att lägga fram bevis.', 'Hon använde fotografier för att ___ sitt påstående om att paketet var skadat när det kom fram.', 'Kvittona kan styrka hennes uppgifter om utgifterna.'],
  },
  {
    en: ['ambiguous', 'Able to be understood in two different ways.', 'The sentence was ___ because it could be read as either a warning or an instruction.', 'The sign was ambiguous about whether cyclists could enter.'],
    sv: ['sv-tvetydig', 'Som kan uppfattas på två olika sätt.', 'Meningen var ___ eftersom den kunde läsas både som en varning och som en uppmaning.', 'Skylten var tvetydig om huruvida cyklister fick passera.'],
  },
  {
    en: ['discrepancy', 'A difference between figures or accounts that are expected to agree.', 'The auditor found a ___ between the reported balance and the amount in the account.', 'A discrepancy between the two invoices prompted a review.'],
    sv: ['sv-diskrepans', 'En skillnad mellan siffror eller uppgifter som borde stämma överens.', 'Revisorn upptäckte en ___ mellan det redovisade saldot och beloppet på kontot.', 'En diskrepans mellan fakturorna ledde till en granskning.'],
  },
  {
    en: ['circumvent', 'To get around a rule so its intended restriction does not apply.', 'They tried to ___ the spending limit by splitting one purchase into several smaller orders.', 'The landlord tried to circumvent the rules on rent increases.'],
    sv: ['sv-kringga', 'Att hitta ett sätt att undvika det som en regel kräver.', 'De försökte ___ inköpsgränsen genom att dela upp ett köp i flera mindre beställningar.', 'Hyresvärden försökte kringgå reglerna för hyreshöjningar.'],
  },
  {
    en: ['corroborate', 'To confirm an account with evidence from another source.', 'A second witness was able to ___ her account of when the shipment arrived.', 'The GPS records may corroborate his account of the journey.'],
    sv: ['sv-bestyrka', 'Att bekräfta en uppgift med stöd från en annan källa.', 'Ett annat vittne kunde ___ hennes uppgift om när lasten anlände.', 'GPS-loggen kan bestyrka hans redogörelse för resan.'],
  },
  {
    en: ['precedent', 'A court ruling that guides decisions in later, similar cases.', 'The court’s ruling set a ___ for how similar disputes would be decided.', 'The lawyers cited a precedent from an earlier custody dispute.'],
    sv: ['sv-prejudikat', 'Ett domstolsavgörande som vägleder senare beslut i liknande mål.', 'Domstolens avgörande blev ett ___ för hur liknande tvister skulle bedömas.', 'Advokaterna hänvisade till ett prejudikat från en tidigare vårdnadstvist.'],
  },
  {
    en: ['incentive', 'Something that encourages people to act in a particular way.', 'The discount gave commuters an ___ to take the train.', 'Free delivery gives customers an incentive to order online.'],
    sv: ['sv-incitament', 'Något som uppmuntrar människor att handla på ett visst sätt.', 'Rabatten gav pendlarna ett ___ att ta tåget.', 'Fri frakt ger kunderna ett incitament att beställa på nätet.'],
  },
  {
    en: ['setback', 'An event or loss that disrupts progress.', 'The soloist’s hand injury was a major ___ for the orchestra’s tour.', 'The power failure was a setback for the research team.'],
    sv: ['sv-avbrack', 'En händelse eller förlust som märkbart stör en verksamhet eller ett framsteg.', 'Solistens handskada blev ett stort ___ för orkesterns turné.', 'Strömavbrottet blev ett avbräck för forskargruppen.'],
  },
  {
    en: ['arbitrary', 'Decided without clear reasons or a consistent principle.', 'The limit of 50 participants seemed ___ because the organiser could give no reason for choosing that number.', 'The marking scheme seemed arbitrary because identical answers received different scores.'],
    sv: ['sv-godtycklig', 'Bestämd utan sakliga skäl eller konsekventa principer.', 'Gränsen på 50 deltagare verkade ___ eftersom arrangören inte kunde förklara varför just den siffran valdes.', 'Poängsättningen verkade godtycklig eftersom likadana svar fick olika poäng.'],
  },
  {
    en: ['transient', 'Lasting only a short time before passing or disappearing.', 'The temperature rise was ___ and the readings returned to normal within minutes.', 'Her discomfort was transient and passed within an hour.'],
    sv: ['sv-tillfallig', 'Som bara varar en kort tid och sedan går över.', 'Temperaturökningen var ___ och mätvärdena återgick till det normala inom några minuter.', 'Smärtan var tillfällig och gick över inom en timme.'],
  },
  {
    en: ['entrench', 'To establish a habit or practice so firmly that it is difficult to change.', 'Following the same procedure for years helped ___ it as standard practice.', 'The new rules may entrench existing inequalities.'],
    sv: ['sv-befasta', 'Att göra en vana eller ett arbetssätt så etablerat att det blir svårt att ändra.', 'Att följa samma rutin i flera år bidrog till att ___ den som standard på arbetsplatsen.', 'De nya reglerna kan befästa rådande orättvisor.'],
  },
  {
    en: ['calumny', 'A deliberately false accusation that can damage someone’s reputation.', 'The author spread a vicious ___ about her by falsely accusing her of theft.', 'The newspaper withdrew the calumny about the treasurer.'],
    sv: ['sv-fortal', 'Spridning av uppgifter som kan skada en annan persons anseende.', 'Hon beskrev inlägget som ___ eftersom skribenten falskt anklagade henne för stöld.', 'Tidningen drog tillbaka anklagelsen som hade lett till en anmälan om förtal.'],
  },
  {
    en: ['constraint', 'A restriction on what someone is allowed or able to do.', 'The new rule placed a ___ on residents’ right to use their own land.', 'A tight budget is a constraint on our plans to expand.'],
    sv: ['sv-inskrankning', 'En begränsning av vad någon har rätt eller möjlighet att göra.', 'Den nya regeln innebar en ___ i de boendes rätt att använda sin egen mark.', 'Förslaget innebär en inskränkning i rätten att demonstrera.'],
  },
  {
    en: ['endorse', 'To formally support a proposal or recommend that an application be approved.', 'The committee voted to ___ the application and recommended that the grant be awarded.', 'The board decided to endorse the proposal for a new cycle path.'],
    sv: ['sv-tillstyrka', 'Att formellt stödja ett förslag eller rekommendera att en ansökan beviljas.', 'Nämnden röstade för att ___ ansökan och rekommenderade att bidraget skulle beviljas.', 'Styrelsen beslutade att tillstyrka förslaget om en ny cykelväg.'],
  },
  {
    en: ['advocate', 'To argue in favour of a course of action or recommend it.', 'After reviewing both options, the panel decided to ___ renovating the library rather than building a new one.', 'Several teachers advocate giving pupils more time to read.'],
    sv: ['sv-fororda', 'Att tala för eller rekommendera ett visst handlingsalternativ.', 'Efter att ha granskat båda alternativen valde gruppen att ___ en renovering av biblioteket framför ett nybygge.', 'Flera lärare förordar att eleverna får mer tid att läsa.'],
  },
  {
    en: ['credible', 'Worthy of belief because it is reliable or well supported.', 'The assessment seemed ___ because it drew on verified figures and named sources.', 'The investigators found her account credible.'],
    sv: ['sv-vederhaftig', 'Som är saklig, tillförlitlig och väl underbyggd.', 'Bedömningen verkade ___ eftersom den byggde på kontrollerade siffror och namngivna källor.', 'Recensenten gav en vederhäftig bild av forskningsläget.'],
  },
  {
    en: ['consensus', 'General agreement among the people in a group.', 'The group reached a ___ on the date after everyone had a chance to speak.', 'The neighbours reached a consensus on how to share the garden.'],
    sv: ['sv-samforstand', 'Enighet mellan personer som förstår och accepterar varandras ståndpunkter.', 'Gruppen valde datumet i ___ efter att alla hade fått säga sitt.', 'Grannarna kom i samförstånd fram till hur trädgården skulle delas.'],
  },
  {
    en: ['delineate', 'To define clearly what a study or project will include and where its limits lie.', 'To finish on time, she had to ___ the scope of the study, limiting it to two municipalities.', "The contract should delineate each partner's responsibilities."],
    sv: ['sv-avgransa', 'Att tydligt bestämma vad som ska ingå i en studie eller ett projekt och var dess gränser går.', 'För att hinna klart behövde hon ___ studien till två kommuner.', 'Projektledaren behövde avgränsa arbetet till de två första etapperna.'],
  },
  {
    en: ['gainsay', 'To dispute or deny that a statement is true.', 'Nobody could ___ the finding after three independent teams confirmed it.', 'She could hardly gainsay the figures in her own report.'],
    sv: ['sv-bestrida', 'Att invända mot ett påstående eller förneka att det stämmer.', 'Ingen kunde ___ resultatet efter att tre oberoende forskarlag hade bekräftat det.', 'Hon kunde knappast bestrida siffrorna i sin egen rapport.'],
  },
  {
    en: ['reconcile', 'To bring conflicting demands or interests into agreement.', 'The mediator tried to ___ the two sides’ conflicting demands to reach a compromise.', 'The director tried to reconcile the need to cut costs with the plan to hire more staff.'],
    sv: ['sv-jamka', 'Att justera krav eller ståndpunkter så att parterna kan enas.', 'Medlaren försökte ___ samman parternas motstridiga krav för att nå en kompromiss.', 'Förhandlaren sökte en lösning genom att jämka parternas lönekrav.'],
  },
];

export const additionalDailyPairs: DailyPair[] = [
  {
    kind: 'adjective',
    en: ['Durable', 'Able to withstand wear.', 'We need a ___ bag.', 'They chose durable tiles for the school hallway.'],
    sv: ['Hållbar', 'Som tål slitage.', 'Vi behöver en ___ väska.', 'De valde ett hållbart golv till skolans korridor.'],
  },
  {
    kind: 'adjective',
    en: ['Neutral', 'Taking no side.', 'The mediator remained ___.', 'The chair stayed neutral throughout the dispute.'],
    sv: ['Neutral', 'Som inte tar ställning.', 'Medlaren förblev ___.', 'Ordföranden höll sig neutral under hela tvisten.'],
  },
  {
    kind: 'adjective',
    en: ['Appropriate', 'Suitable for the situation.', 'This time is ___ for a meeting.', 'Boots are appropriate for the muddy trail.'],
    sv: ['Lämplig', 'Som passar situationen.', 'Denna tid är ___ för ett möte.', 'Stövlar är ett lämpligt val på den leriga stigen.'],
  },
  {
    kind: 'noun',
    en: ['Harvest', 'Crops gathered from fields.', 'We had a good ___.', 'Frost damaged the apple harvest.'],
    sv: ['Skörd', 'Grödor som samlats in.', 'Vi fick en god ___.', 'Frosten skadade äppelodlingens skörd.'],
  },
  {
    kind: 'verb',
    en: ['Accompany', 'To go together with.', 'A guide will ___ the group.', 'A nurse will accompany the patient to the ward.'],
    sv: ['Åtfölja', 'Att följa med.', 'En guide ska ___ gruppen.', 'En sjuksköterska ska åtfölja patienten till avdelningen.'],
  },
  {
    kind: 'adjective',
    en: ['Constant', 'Remaining unchanged.', 'The speed was ___.', 'The motor needs a constant supply of power.'],
    sv: ['Konstant', 'Som förblir oförändrad.', 'Hastigheten var ___.', 'Motorn behöver konstant strömförsörjning.'],
  },
  {
    kind: 'verb',
    en: ['Cite', 'To repeat exact words.', 'May I ___ your opening sentence?', 'The reporter chose to cite two lines from the letter.'],
    sv: ['Citera', 'Att återge ordagrant.', 'Får jag ___ din första mening?', 'Reportern valde att citera två rader ur brevet.'],
  },
  {
    kind: 'noun',
    en: ['Distinction', 'A separation between concepts.', 'We make a ___ between fact and opinion.', 'The law draws a distinction between ownership and possession.'],
    sv: ['Åtskillnad', 'En uppdelning mellan begrepp.', 'Vi gör ___ mellan fakta och åsikter.', 'Lagen gör åtskillnad mellan ägande och innehav.'],
  },
  {
    kind: 'verb',
    en: ['Assure', 'To tell someone confidently.', 'I can ___ you that it works.', 'I can assure you that your keys are safe.'],
    sv: ['Försäkra', 'Att ge någon ett säkert besked.', 'Jag kan ___ dig om att det fungerar.', 'Jag kan försäkra dig om att dina nycklar är i tryggt förvar.'],
  },
  {
    kind: 'noun',
    en: ['Encounter', 'A meeting by chance.', 'A chance ___ changed everything.', 'An encounter with a fox stopped us in our tracks.'],
    sv: ['Möte', 'Ett oväntat sammanträffande.', 'Ett oväntat ___ förändrade allt.', 'Ett möte med en räv fick oss att stanna upp.'],
  },
  {
    kind: 'noun',
    en: ['Burden', 'A heavy responsibility.', 'The debt became a ___.', 'The paperwork placed a burden on small businesses.'],
    sv: ['Börda', 'Ett tungt ansvar.', 'Skulden blev en ___.', 'Pappersarbetet blev en börda för småföretagen.'],
  },
  {
    kind: 'verb',
    en: ['Define', 'To state the exact meaning of.', 'Can you ___ the term?', 'The policy should define what counts as an emergency.'],
    sv: ['Definiera', 'Att ange den exakta betydelsen av.', 'Kan du ___ begreppet?', 'Policyn bör definiera vad som räknas som ett nödläge.'],
  },
  {
    kind: 'adjective',
    en: ['Capable', 'Having the necessary ability.', 'He is ___ of leading the team.', 'The crane is capable of lifting ten tonnes.'],
    sv: ['Kapabel', 'Som har den förmåga som krävs.', 'Han är ___ att leda laget.', 'Kranen är kapabel att lyfta tio ton.'],
  },
  {
    kind: 'noun',
    en: ['Competition', 'Rivalry for the same goal.', 'New firms increased ___.', 'Competition between cafés kept prices low.'],
    sv: ['Konkurrens', 'Tävlan om samma mål.', 'Nya företag ledde till ökad ___.', 'Konkurrens mellan kaféerna höll priserna nere.'],
  },
  {
    kind: 'adjective',
    en: ['Basic', 'Forming the foundation.', 'Reading is a ___ skill.', 'The course covers basic first aid.'],
    sv: ['Grundläggande', 'Som utgör grunden.', 'Läsning är en ___ färdighet.', 'Kursen tar upp grundläggande första hjälpen.'],
  },
  {
    kind: 'noun',
    en: ['Assumption', 'An idea accepted without proof.', 'The forecast rests on one ___.', 'We made the assumption that everyone could swim.'],
    sv: ['Antagande', 'Något man tar för givet utan bevis.', 'Prognosen bygger på ett ___.', 'Vi gjorde antagandet att alla kunde simma.'],
  },
  {
    kind: 'adjective',
    en: ['Logical', 'Following sound reasoning.', 'The conclusion was ___.', 'Repairing the leak first was a logical choice.'],
    sv: ['Logisk', 'Som följer ett hållbart resonemang.', 'Slutsatsen var ___.', 'Det var logiskt att laga läckan först.'],
  },
  {
    kind: 'verb',
    en: ['Commence', 'To begin formally.', 'They will ___ negotiations tomorrow.', 'The trial will commence on Monday.'],
    sv: ['Inleda', 'Att påbörja formellt.', 'De ska ___ förhandlingarna i morgon.', 'Domstolen ska inleda rättegången på måndag.'],
  },
  {
    kind: 'verb',
    en: ['Assemble', 'To fit parts together.', 'We had to ___ the bookshelf.', 'Two people are needed to assemble the bed.'],
    sv: ['Montera', 'Att sätta ihop delar.', 'Vi fick ___ bokhyllan.', 'Det behövs två personer för att montera sängen.'],
  },
  {
    kind: 'noun',
    en: ['Courage', 'Strength to face fear.', 'Speaking up takes ___.', 'It took courage to admit the mistake in public.'],
    sv: ['Mod', 'Styrka att möta rädsla.', 'Det krävs ___ för att säga ifrån.', 'Det krävdes mod att erkänna misstaget offentligt.'],
  },
  {
    kind: 'adjective',
    en: ['Apparent', 'Easy to see.', 'The difference was ___.', 'The fault became apparent when the lights went out.'],
    sv: ['Uppenbar', 'Lätt att se.', 'Skillnaden var ___.', 'Felet blev uppenbart när lamporna slocknade.'],
  },
  {
    kind: 'adjective',
    en: ['Fair', 'Treating people equally.', 'The teacher was ___.', 'The referee made a fair decision.'],
    sv: ['Rättvis', 'Som behandlar människor lika.', 'Läraren var ___.', 'Domaren fattade ett rättvist beslut.'],
  },
  {
    kind: 'noun',
    en: ['Conflict', 'A serious disagreement.', 'A ___ arose over pay.', 'The neighbours had a conflict over the fence.'],
    sv: ['Konflikt', 'En allvarlig motsättning.', 'En ___ uppstod om lönen.', 'Grannarna hade en konflikt om staketet.'],
  },
  {
    kind: 'noun',
    en: ['Freedom', 'The right to choose or act.', 'We want the ___ to choose.', 'She valued the freedom to work from home.'],
    sv: ['Frihet', 'Rätten att välja eller handla.', 'Vi vill ha ___ att välja.', 'Hon uppskattade friheten att arbeta hemifrån.'],
  },
  {
    kind: 'noun',
    en: ['Goal', 'A desired result.', 'We reached our ___.', 'Their goal is to raise enough money for a playground.'],
    sv: ['Mål', 'Ett önskat resultat.', 'Vi nådde vårt ___.', 'Deras mål är att samla in tillräckligt med pengar till en lekplats.'],
  },
  {
    kind: 'noun',
    en: ['Advantage', 'A favourable condition.', 'Experience is an ___.', 'Knowing the route gave us an advantage.'],
    sv: ['Fördel', 'En gynnsam omständighet.', 'Erfarenhet är en ___.', 'Att känna till vägen gav oss en fördel.'],
  },
  {
    kind: 'verb',
    en: ['Analyse', 'To study systematically.', 'We will ___ the results.', 'The lab will analyse the water samples.'],
    sv: ['Analysera', 'Att undersöka systematiskt.', 'Vi ska ___ resultaten.', 'Laboratoriet ska analysera vattenproverna.'],
  },
  {
    kind: 'adjective',
    en: ['Obscure', 'Difficult to understand.', 'The reference was ___.', 'The meaning of the inscription remains obscure.'],
    sv: ['Oklar', 'Svår att förstå.', 'Hänvisningen var ___.', 'Inskriftens innebörd är fortfarande oklar.'],
  },
  {
    kind: 'adjective',
    en: ['Conventional', 'Following established practice.', 'They chose a ___ solution.', 'A conventional oven was cheaper than a steam oven.'],
    sv: ['Konventionell', 'Som följer gängse bruk.', 'De valde en ___ lösning.', 'En konventionell ugn kostade mindre än en ångugn.'],
  },
  {
    kind: 'noun',
    en: ['Judgement', 'Ability to make sound decisions.', 'She showed good ___.', 'He trusted her judgement about when to turn back.'],
    sv: ['Omdöme', 'Förmåga att fatta kloka beslut.', 'Hon visade gott ___.', 'Han litade på hennes omdöme när det gällde att avgöra när de borde vända.'],
  },
  {
    kind: 'noun',
    en: ['Accuracy', 'Closeness to the correct value.', 'We checked the instrument’s ___.', 'She tested the accuracy of the scale with a known weight.'],
    sv: ['Noggrannhet', 'Närhet till rätt värde.', 'Vi kontrollerade instrumentets ___.', 'Hon kontrollerade vågens noggrannhet med en känd vikt.'],
  },
  {
    kind: 'verb',
    en: ['Improvise', 'To create without preparation.', 'The pianist had to ___ a solo.', 'The actors had to improvise when a prop broke.'],
    sv: ['Improvisera', 'Att skapa utan förberedelser.', 'Pianisten fick ___ ett solo.', 'Skådespelarna fick improvisera när en del av rekvisitan gick sönder.'],
  },
  {
    kind: 'adjective',
    en: ['Adverse', 'Working against success.', 'The wind was ___ for sailing.', 'The seedlings struggled in adverse weather.'],
    sv: ['Ogynnsam', 'Som minskar chansen att lyckas.', 'Vinden var ___ för segling.', 'Plantorna hade svårt att klara det ogynnsamma vädret.'],
  },
  {
    kind: 'noun',
    en: ['Initiative', 'A first step towards action.', 'The school launched a new ___.', 'The initiative brought free swimming lessons to the area.'],
    sv: ['Initiativ', 'Ett första steg till handling.', 'Skolan tog ett nytt ___.', 'Initiativet gav barn i området gratis simlektioner.'],
  },
  {
    kind: 'adjective',
    en: ['Empirical', 'Based on observations.', 'The study is ___.', 'The theory still lacks empirical support.'],
    sv: ['Empirisk', 'Grundad på observationer.', 'Studien är ___.', 'Teorin saknar fortfarande empiriskt stöd.'],
  },
  {
    kind: 'verb',
    en: ['Annex', 'To seize territory.', 'The empire sought to ___ the island.', 'The ruler threatened to annex the neighbouring province.'],
    sv: ['Annektera', 'Att ta över ett landområde.', 'Imperiet ville ___ ön.', 'Härskaren hotade att annektera grannprovinsen.'],
  },
  {
    kind: 'noun',
    en: ['Doubt', 'A feeling of uncertainty.', 'The discovery cast ___ on the theory.', 'The missing receipts raised doubt about the report.'],
    sv: ['Tvivel', 'En känsla av osäkerhet.', 'Upptäckten väckte ___ om teorin.', 'De saknade kvittona väckte tvivel om rapporten.'],
  },
  {
    kind: 'noun',
    en: ['Certainty', 'Freedom from doubt.', 'We need ___ before acting.', 'Nobody knows with certainty when the bridge was built.'],
    sv: ['Visshet', 'Full säkerhet om något.', 'Vi behöver ___ innan vi agerar.', 'Ingen kan med visshet säga när bron byggdes.'],
  },
  {
    kind: 'adjective',
    en: ['Cautious', 'Taking care to avoid risk.', 'The driver was ___.', 'She was cautious on the icy steps.'],
    sv: ['Försiktig', 'Som undviker risker.', 'Föraren var ___.', 'Hon var försiktig i den isiga trappan.'],
  },
  {
    kind: 'verb',
    en: ['Withstand', 'To resist a force.', 'The roof must ___ strong winds.', 'The old wall could withstand heavy rain.'],
    sv: ['Motstå', 'Att stå emot en kraft.', 'Taket måste ___ kraftiga vindar.', 'Den gamla muren kunde motstå kraftigt regn.'],
  },
  {
    kind: 'noun',
    en: ['Feature', 'A distinctive quality.', 'Flexibility is a useful ___.', 'A key feature of this fabric is its ability to repel water.'],
    sv: ['Egenskap', 'Ett utmärkande drag.', 'Flexibilitet är en användbar ___.', 'En viktig egenskap hos tyget är att det stöter bort vatten.'],
  },
  {
    kind: 'verb',
    en: ['Collapse', 'To fall down suddenly.', 'The roof could ___ under the snow.', 'The old wall could collapse in a storm.'],
    sv: ['Rasa', 'Att plötsligt falla samman.', 'Taket kan ___ under snön.', 'Den gamla muren kan rasa i en storm.'],
  },
  {
    kind: 'adjective',
    en: ['Feasible', 'Possible in practice.', 'The idea seems ___.', 'Finishing the repairs by Friday looks feasible.'],
    sv: ['Genomförbar', 'Möjlig att utföra.', 'Idén verkar ___.', 'Det verkar genomförbart att slutföra reparationerna till fredag.'],
  },
  {
    kind: 'noun',
    en: ['Demand', 'Willingness to buy.', 'There is strong ___ for bicycles.', 'Demand for firewood rose during the cold spell.'],
    sv: ['Efterfrågan', 'Vilja att köpa.', 'Det finns stor ___ på cyklar.', 'Efterfrågan på ved ökade under köldknäppen.'],
  },
  {
    kind: 'verb',
    en: ['Prevent', 'To stop before it happens.', 'Helmets can ___ injuries.', 'Regular backups can prevent data loss.'],
    sv: ['Förebygga', 'Att hindra i förväg.', 'Hjälmar kan ___ skador.', 'Regelbundna säkerhetskopior kan förebygga dataförlust.'],
  },
  {
    kind: 'verb',
    en: ['Incite', 'To urge others to rebel.', 'He tried to ___ the crowd to revolt.', 'The speech was intended to incite a riot.'],
    sv: ['Uppvigla', 'Att hetsa andra till uppror.', 'Han försökte ___ folkmassan till uppror.', 'Talet var avsett att uppvigla åhörarna till upplopp.'],
  },
  {
    kind: 'noun',
    en: ['Explanation', 'An account of why something happened.', 'He offered a simple ___.', 'We asked for an explanation of the extra charge.'],
    sv: ['Förklaring', 'En redogörelse för varför något hände.', 'Han gav en enkel ___.', 'Vi bad om en förklaring till den extra avgiften.'],
  },
  {
    kind: 'verb',
    en: ['Combine', 'To bring together.', 'We can ___ work and travel.', 'You can combine oats and yoghurt for a quick breakfast.'],
    sv: ['Kombinera', 'Att förena.', 'Vi kan ___ arbete och resor.', 'Du kan kombinera havregryn och yoghurt till en snabb frukost.'],
  },
  {
    kind: 'verb',
    en: ['Acknowledge', 'To admit openly.', 'She refused to ___ her mistake.', 'He chose to acknowledge that he had missed the deadline.'],
    sv: ['Erkänna', 'Att medge öppet.', 'Hon vägrade ___ sitt misstag.', 'Han valde att erkänna att han hade missat tidsfristen.'],
  },
  {
    kind: 'noun',
    en: ['Expertise', 'Specialist knowledge.', 'We need technical ___.', 'Restoring the organ requires considerable expertise.'],
    sv: ['Sakkunskap', 'Specialiserad kunskap.', 'Vi behöver teknisk ___.', 'Att restaurera orgeln kräver stor sakkunskap.'],
  },
  {
    kind: 'verb',
    en: ['Enumerate', 'To list individually.', 'Please ___ the main reasons.', "The guide began to enumerate the building's former owners."],
    sv: ['Räkna upp', 'Att ange en i taget.', 'Kan du ___ de viktigaste skälen?', 'Guiden började räkna upp byggnadens tidigare ägare.'],
  },
  {
    kind: 'noun',
    en: ['Claim', 'A statement presented as true.', 'Can you prove your ___?', 'The claim that the water was safe needed testing.'],
    sv: ['Påstående', 'En uppgift som framställs som sann.', 'Kan du bevisa ditt ___?', 'Påståendet att vattnet var säkert behövde undersökas.'],
  },
  {
    kind: 'adjective',
    en: ['Reliable', 'Worthy of trust.', 'The engine is ___.', 'We needed a reliable way to reach the village in winter.'],
    sv: ['Pålitlig', 'Som man kan lita på.', 'Motorn är ___.', 'Vi behövde ett pålitligt sätt att ta oss till byn på vintern.'],
  },
  {
    kind: 'noun',
    en: ['Method', 'A way of tackling a problem.', 'We tried a new ___.', 'This method uses less water than hand washing.'],
    sv: ['Metod', 'Ett sätt att ta sig an ett problem.', 'Vi prövade en ny ___.', 'Den här metoden använder mindre vatten än handtvätt.'],
  },
  {
    kind: 'noun',
    en: ['Bias', 'Unfair preference for one side.', 'The judge was accused of ___.', 'The hiring review found evidence of bias against older applicants.'],
    sv: ['Partiskhet', 'Orättvist gynnande av ena sidan.', 'Domaren anklagades för ___.', 'Granskningen visade tecken på partiskhet mot äldre sökande.'],
  },
  {
    kind: 'noun',
    en: ['Leadership', 'Ability to guide a group.', 'The crisis required strong ___.', 'Her leadership helped the team recover from the setback.'],
    sv: ['Ledarskap', 'Förmåga att leda en grupp.', 'Krisen krävde starkt ___.', 'Hennes ledarskap hjälpte laget att resa sig efter motgången.'],
  },
  {
    kind: 'adjective',
    en: ['Frequent', 'Occurring often.', 'Bus service is ___ during rush hour.', 'Frequent interruptions made the work difficult.'],
    sv: ['Frekvent', 'Som händer ofta.', 'Busstrafiken är ___ under rusningstid.', 'Frekventa avbrott gjorde arbetet svårt.'],
  },
  {
    kind: 'verb',
    en: ['Curb', 'To keep under control.', 'The measures aim to ___ inflation.', 'The city hopes to curb speeding near schools.'],
    sv: ['Stävja', 'Att hålla tillbaka.', 'Åtgärderna ska ___ inflationen.', 'Staden hoppas kunna stävja fortkörningen nära skolor.'],
  },
  {
    kind: 'adjective',
    en: ['Controversial', 'Causing disagreement.', 'The reform remains ___.', 'The decision to close the pool was controversial.'],
    sv: ['Omstridd', 'Som väcker oenighet.', 'Reformen är fortfarande ___.', 'Beslutet att stänga bassängen var omstritt.'],
  },
  {
    kind: 'adjective',
    en: ['Indirect', 'Acting through another factor.', 'The effect was ___.', 'The storm caused indirect damage by cutting the power.'],
    sv: ['Indirekt', 'Som verkar genom ett mellanled.', 'Effekten var ___.', 'Stormen orsakade indirekta skador genom att slå ut strömmen.'],
  },
  {
    kind: 'adjective',
    en: ['Authentic', 'Genuine in origin.', 'The painting is ___.', 'An expert confirmed that the signature was authentic.'],
    sv: ['Äkta', 'Av verkligt ursprung.', 'Tavlan är ___.', 'En expert bekräftade att namnteckningen var äkta.'],
  },
  {
    kind: 'verb',
    en: ['Refute', 'To prove false.', 'One counterexample can ___ the claim.', 'The new measurements may refute the theory.'],
    sv: ['Vederlägga', 'Att visa att något är fel.', 'Ett motexempel kan ___ påståendet.', 'De nya mätningarna kan vederlägga teorin.'],
  },
  {
    kind: 'adjective',
    en: ['Permanent', 'Lasting indefinitely.', 'They sought a ___ solution.', 'The club found a permanent home in the old station.'],
    sv: ['Varaktig', 'Som består över tid.', 'De sökte en ___ lösning.', 'Föreningen hittade en varaktig lösning på lokalfrågan i den gamla stationen.'],
  },
  {
    kind: 'adjective',
    en: ['Aggressive', 'Ready to attack.', 'The dog became ___.', 'His tone grew aggressive during the argument.'],
    sv: ['Aggressiv', 'Beredd att anfalla.', 'Hunden blev ___.', 'Hans ton blev aggressiv under grälet.'],
  },
  {
    kind: 'adjective',
    en: ['Versatile', 'Able to do many things well.', 'She is a ___ musician.', 'This versatile tool can cut wire and grip small nuts.'],
    sv: ['Mångsidig', 'Som behärskar många olika saker.', 'Hon är en ___ musiker.', 'Det här mångsidiga verktyget kan klippa ståltråd och greppa små muttrar.'],
  },
  {
    kind: 'noun',
    en: ['Dependence', 'A need to rely on something.', 'We reduced our ___ on oil.', "The island's dependence on imported food became clear."],
    sv: ['Beroende', 'Ett behov av något för att klara sig.', 'Vi minskade vårt ___ av olja.', 'Öns beroende av importerad mat blev tydligt.'],
  },
  {
    kind: 'adjective',
    en: ['Coherent', 'Logically connected.', 'She gave a ___ account.', 'The opening scene and the ending form a coherent whole.'],
    sv: ['Sammanhängande', 'Logiskt sammanbunden.', 'Hon gav en ___ redogörelse.', 'Inledningsscenen och slutet bildar en sammanhängande helhet.'],
  },
  {
    kind: 'verb',
    en: ['Admire', 'To regard with respect.', 'We all ___ her courage.', 'I admire the patience it takes to restore old books.'],
    sv: ['Beundra', 'Att se upp till.', 'Vi kan alla ___ hennes mod.', 'Jag beundrar det tålamod som krävs för att restaurera gamla böcker.'],
  },
  {
    kind: 'noun',
    en: ['Achievement', 'Something accomplished through effort.', 'Finishing the race was an ___.', 'Publishing her first novel was a major achievement.'],
    sv: ['Prestation', 'Något som uppnåtts genom arbete.', 'Att fullfölja loppet var en ___.', 'Att ge ut sin första roman var en stor prestation.'],
  },
  {
    kind: 'adjective',
    en: ['Adjacent', 'Right beside something.', 'They bought an ___ plot.', 'The adjacent room is used for storage.'],
    sv: ['Intilliggande', 'Som ligger precis bredvid.', 'De köpte en ___ tomt.', 'Det intilliggande rummet används som förråd.'],
  },
  {
    kind: 'adjective',
    en: ['Civil', 'Unrelated to the military.', 'He chose a ___ career.', 'After leaving the navy he returned to civil life.'],
    sv: ['Civil', 'Som hör till livet utanför militären.', 'Han valde en ___ karriär.', 'Efter åren i flottan återvände han till ett civilt liv.'],
  },
  {
    kind: 'adjective',
    en: ['Deliberate', 'Done on purpose.', 'The delay was ___.', 'Leaving the window open was a deliberate choice.'],
    sv: ['Avsiktlig', 'Gjord med avsikt.', 'Förseningen var ___.', 'Att lämna fönstret öppet var ett avsiktligt val.'],
  },
  {
    kind: 'adjective',
    en: ['Dominant', 'More powerful than others.', 'The firm holds a ___ position.', 'Copper is the dominant export of the region.'],
    sv: ['Dominerande', 'Starkare än andra.', 'Företaget har en ___ ställning.', 'Koppar är den dominerande exportvaran i regionen.'],
  },
  {
    kind: 'noun',
    en: ['Democracy', 'Government by the people.', 'Free elections strengthen our ___.', 'A free press is important in a democracy.'],
    sv: ['Demokrati', 'Folkstyre.', 'Fria val stärker vår ___.', 'En fri press är viktig i en demokrati.'],
  },
  {
    kind: 'adjective',
    en: ['Competent', 'Having the skills needed.', 'They hired a ___ engineer.', 'A competent guide knows when to turn back.'],
    sv: ['Kompetent', 'Som har rätt kunskaper.', 'De anställde en ___ ingenjör.', 'En kompetent guide vet när det är dags att vända.'],
  },
  {
    kind: 'verb',
    en: ['Confirm', 'To state that something is correct.', 'Can you ___ the address?', 'Please confirm that you received the parcel.'],
    sv: ['Bekräfta', 'Att intyga att något stämmer.', 'Kan du ___ adressen?', 'Bekräfta gärna att du har fått paketet.'],
  },
  {
    kind: 'noun',
    en: ['Measure', 'An action to address a problem.', 'The ban is a temporary ___.', 'Lowering the speed limit was a safety measure.'],
    sv: ['Åtgärd', 'En handling för att lösa ett problem.', 'Förbudet är en tillfällig ___.', 'Den sänkta hastighetsgränsen var en säkerhetsåtgärd.'],
  },
  {
    kind: 'verb',
    en: ['Imply', 'To suggest indirectly.', 'Did you mean to ___ that I lied?', 'Her silence seemed to imply that she disagreed.'],
    sv: ['Antyda', 'Att uttrycka indirekt.', 'Menade du att ___ att jag ljög?', 'Hennes tystnad verkade antyda att hon inte höll med.'],
  },
  {
    kind: 'adjective',
    en: ['Plausible', 'Seemingly believable.', 'The explanation sounded ___.', 'A loose cable is a plausible cause of the noise.'],
    sv: ['Rimlig', 'Som verkar trovärdig.', 'Förklaringen lät ___.', 'En lös kabel är en rimlig förklaring till ljudet.'],
  },
  {
    kind: 'noun',
    en: ['Experience', 'Knowledge gained through practice.', 'She has extensive ___ in sales.', 'His experience as a carpenter helped with the renovation.'],
    sv: ['Erfarenhet', 'Kunskap från praktiskt arbete.', 'Hon har stor ___ av försäljning.', 'Hans erfarenhet som snickare kom till nytta under renoveringen.'],
  },
  {
    kind: 'adjective',
    en: ['Chronic', 'Persisting for a long time.', 'The pain became ___.', 'She receives treatment for chronic asthma.'],
    sv: ['Kronisk', 'Som varar länge.', 'Smärtan blev ___.', 'Hon får behandling för kronisk astma.'],
  },
  {
    kind: 'noun',
    en: ['Downturn', 'A decrease over time.', 'Sales showed a steady ___.', 'The downturn in tourism left many rooms empty.'],
    sv: ['Nedgång', 'En minskning över tid.', 'Försäljningen visade en stadig ___.', 'Nedgången i turismen gjorde att många rum stod tomma.'],
  },
  {
    kind: 'verb',
    en: ['Attract', 'To draw people in.', 'The festival may ___ new visitors.', 'Bright flowers attract bees to the garden.'],
    sv: ['Locka', 'Att dra till sig människor.', 'Festivalen kan ___ nya besökare.', 'De färgstarka blommorna lockar bin till trädgården.'],
  },
  {
    kind: 'adjective',
    en: ['Admirable', 'Deserving respect.', 'Her persistence was ___.', 'The volunteers showed admirable patience.'],
    sv: ['Beundransvärd', 'Värd respekt.', 'Hennes envishet var ___.', 'Volontärerna visade ett beundransvärt tålamod.'],
  },
  {
    kind: 'noun',
    en: ['Ambition', 'A strong desire to succeed.', 'Her ___ impressed us.', 'His ambition was to open a bakery in his village.'],
    sv: ['Ambition', 'En stark vilja att lyckas.', 'Hennes ___ imponerade på oss.', 'Hans ambition var att öppna ett bageri i hembyn.'],
  },
  {
    kind: 'noun',
    en: ['Environment', 'Surrounding conditions.', 'Plants need a suitable ___.', 'Frogs thrive in a damp environment.'],
    sv: ['Miljö', 'Omgivande förhållanden.', 'Växter behöver en lämplig ___.', 'Grodor trivs i en fuktig miljö.'],
  },
  {
    kind: 'adjective',
    en: ['Abrupt', 'Happening without warning.', 'The change was ___.', 'The film came to an abrupt end.'],
    sv: ['Plötslig', 'Som sker utan förvarning.', 'Förändringen var ___.', 'Filmen fick ett plötsligt slut.'],
  },
  {
    kind: 'noun',
    en: ['Defect', 'A flaw in something.', 'Tests revealed a serious ___.', 'A defect in the seal allowed water inside.'],
    sv: ['Brist', 'Ett fel i något.', 'Tester avslöjade en allvarlig ___.', 'En brist i tätningen gjorde att vatten trängde in.'],
  },
  {
    kind: 'verb',
    en: ['Decline', 'To politely refuse.', 'I had to ___ the invitation.', 'She decided to decline the offer of a second interview.'],
    sv: ['Avböja', 'Att tacka nej till.', 'Jag var tvungen att ___ inbjudan.', 'Hon valde att avböja erbjudandet om en andra intervju.'],
  },
  {
    kind: 'adjective',
    en: ['Comprehensive', 'Covering a wide range.', 'They conducted a ___ survey.', 'The museum published a comprehensive guide to the collection.'],
    sv: ['Omfattande', 'Som täcker ett stort område.', 'De genomförde en ___ undersökning.', 'Museet gav ut en omfattande guide till samlingen.'],
  },
  {
    kind: 'noun',
    en: ['Gap', 'A missing part.', 'The study fills a ___ in our knowledge.', 'There is a gap in the records for 1910.'],
    sv: ['Lucka', 'En del som saknas.', 'Studien fyller en ___ i vår kunskap.', 'Det finns en lucka i arkivet för år 1910.'],
  },
  {
    kind: 'noun',
    en: ['Attitude', 'A way of thinking about something.', 'His ___ towards work changed.', 'Her positive attitude made it easier to try again.'],
    sv: ['Inställning', 'Ett sätt att se på något.', 'Hans ___ till arbetet förändrades.', 'Hennes positiva inställning gjorde det lättare att försöka igen.'],
  },
  {
    kind: 'noun',
    en: ['Confidence', 'Belief in your own ability.', 'Practice gave her ___.', 'Finishing the course boosted his confidence.'],
    sv: ['Självförtroende', 'Tro på den egna förmågan.', 'Övning gav henne ___.', 'Att slutföra kursen stärkte hans självförtroende.'],
  },
  {
    kind: 'adjective',
    en: ['Precise', 'Very specific and accurate.', 'We need a ___ measurement.', 'We need the precise location of the leak.'],
    sv: ['Exakt', 'Helt riktig och tydligt angiven.', 'Vi behöver en ___ mätning.', 'Vi behöver veta den exakta platsen för läckan.'],
  },
  {
    kind: 'adjective',
    en: ['Definite', 'Firmly decided.', 'We need a ___ time.', 'The builders asked for a definite start date.'],
    sv: ['Bestämd', 'Klart avgjord.', 'Vi behöver en ___ tidpunkt.', 'Byggarna bad om ett bestämt startdatum.'],
  },
  {
    kind: 'noun',
    en: ['Comparison', 'An examination of similarities and differences.', 'The report includes a ___ of prices.', 'A comparison of the two maps revealed a missing path.'],
    sv: ['Jämförelse', 'En undersökning av likheter och skillnader.', 'Rapporten innehåller en ___ av priser.', 'En jämförelse mellan kartorna visade att en stig saknades.'],
  },
  {
    kind: 'adjective',
    en: ['Compact', 'Packed into little space.', 'The camera is small and ___.', 'The pram folds into a compact shape.'],
    sv: ['Kompakt', 'Tätt sammanpackad.', 'Kameran är liten och ___.', 'Barnvagnen går att fälla ihop till ett kompakt paket.'],
  },
  {
    kind: 'noun',
    en: ['Barrier', 'Something blocking progress.', 'Cost became a ___.', 'The language barrier made the instructions hard to follow.'],
    sv: ['Hinder', 'Något som står i vägen.', 'Kostnaden blev ett ___.', 'Språket blev ett hinder när de skulle följa anvisningarna.'],
  },
  {
    kind: 'noun',
    en: ['Endurance', 'Ability to keep going.', 'Running builds ___.', 'The long hike tested their endurance.'],
    sv: ['Uthållighet', 'Förmåga att fortsätta länge.', 'Löpning bygger upp ___.', 'Den långa vandringen prövade deras uthållighet.'],
  },
  {
    kind: 'verb',
    en: ['Adopt', 'To take up a new practice.', 'Many schools now ___ this method.', 'The club voted to adopt a new approach to training.'],
    sv: ['Anamma', 'Att ta till sig ett nytt arbetssätt.', 'Många skolor börjar nu ___ metoden.', 'Klubben röstade för att anamma ett nytt sätt att träna.'],
  },
  {
    kind: 'adjective',
    en: ['External', 'Coming from outside.', 'An ___ force moved the wheel.', 'The box protected the equipment from external pressure.'],
    sv: ['Yttre', 'Som kommer utifrån.', 'En ___ kraft satte hjulet i rörelse.', 'Lådan skyddade utrustningen från yttre tryck.'],
  },
  {
    kind: 'verb',
    en: ['Cease', 'To come to an end.', 'The noise must ___ by midnight.', 'The rain finally ceased at dawn.'],
    sv: ['Upphöra', 'Att ta slut.', 'Bullret måste ___ senast vid midnatt.', 'Regnet upphörde till slut i gryningen.'],
  },
  {
    kind: 'verb',
    en: ['Concede', 'To admit reluctantly.', 'I must ___ that you were right.', 'She had to concede that the plan needed more time.'],
    sv: ['Medge', 'Att motvilligt erkänna.', 'Jag måste ___ att du hade rätt.', 'Hon fick medge att planen krävde mer tid.'],
  },
  {
    kind: 'verb',
    en: ['Advance', 'To help something develop.', 'Grants can ___ research.', 'The workshop aims to advance cooperation between schools.'],
    sv: ['Främja', 'Att bidra till utvecklingen av.', 'Bidrag kan ___ forskning.', 'Workshopen syftar till att främja samarbetet mellan skolor.'],
  },
  {
    kind: 'adjective',
    en: ['Ancient', 'Extremely old.', 'They found an ___ tomb.', 'An ancient oak stood beside the road.'],
    sv: ['Uråldrig', 'Mycket gammal.', 'De hittade en ___ grav.', 'En uråldrig ek stod intill vägen.'],
  },
  {
    kind: 'noun',
    en: ['Context', 'The setting that explains meaning.', 'Read the quote in its original ___.', 'Knowing the historical context makes the joke easier to understand.'],
    sv: ['Sammanhang', 'Det som omger och förklarar något.', 'Läs citatet i sitt ursprungliga ___.', 'Skämtet blir lättare att förstå om man känner till det historiska sammanhanget.'],
  },
  {
    kind: 'adjective',
    en: ['Initial', 'Coming first.', 'We made an ___ assessment.', 'The initial talks took place in June.'],
    sv: ['Inledande', 'Som kommer först.', 'Vi gjorde en ___ bedömning.', 'De inledande samtalen hölls i juni.'],
  },
  {
    kind: 'adjective',
    en: ['Current', 'Relevant at present.', 'This is a ___ issue.', 'Our current opening hours are posted on the door.'],
    sv: ['Aktuell', 'Som gäller just nu.', 'Det här är en ___ fråga.', 'De aktuella öppettiderna står på dörren.'],
  },
  {
    kind: 'adjective',
    en: ['Convincing', 'Likely to persuade.', 'Her explanation was ___.', 'The lawyer gave a convincing account of the timeline.'],
    sv: ['Övertygande', 'Som lätt får någon att tro på något.', 'Hennes förklaring var ___.', 'Advokaten gav en övertygande redogörelse för händelseförloppet.'],
  },
  {
    kind: 'verb',
    en: ['Conceal', 'To keep out of sight.', 'Fog can ___ the cliffs.', 'The thick curtain concealed the door.'],
    sv: ['Dölja', 'Att hålla utom synhåll.', 'Dimma kan ___ klipporna.', 'Den tjocka gardinen dolde dörren.'],
  },
  {
    kind: 'adjective',
    en: ['Innovative', 'Introducing new ideas.', 'The design is ___.', 'The prize went to an innovative method for recycling fabric.'],
    sv: ['Nyskapande', 'Som inför nya idéer.', 'Formgivningen är ___.', 'Priset gick till en nyskapande metod för att återvinna tyg.'],
  },
  {
    kind: 'verb',
    en: ['Distort', 'To misrepresent the meaning of.', 'Selective quotes can ___ the message.', 'The headline distorted what she had said.'],
    sv: ['Förvanska', 'Att förvränga innebörden av.', 'Utvalda citat kan ___ budskapet.', 'Rubriken förvanskade det hon hade sagt.'],
  },
  {
    kind: 'verb',
    en: ['Presuppose', 'To assume in advance.', 'We cannot ___ prior knowledge.', 'The exercise presupposes familiarity with fractions.'],
    sv: ['Förutsätta', 'Att ta för givet på förhand.', 'Vi kan inte ___ förkunskaper.', 'Uppgiften förutsätter att man kan räkna med bråk.'],
  },
  {
    kind: 'adjective',
    en: ['Explicit', 'Stated directly.', 'She gave an ___ instruction.', 'They left without her explicit permission.'],
    sv: ['Uttrycklig', 'Klart uttalad.', 'Hon gav en ___ instruktion.', 'De gick utan hennes uttryckliga tillåtelse.'],
  },
  {
    kind: 'verb',
    en: ['Emulate', 'To imitate a model.', 'Young players often ___ their heroes.', "The students tried to emulate the potter's movements."],
    sv: ['Efterlikna', 'Att ta efter en förebild.', 'Unga spelare brukar ___ sina idoler.', 'Eleverna försökte efterlikna krukmakarens rörelser.'],
  },
  {
    kind: 'noun',
    en: ['Criterion', 'A standard used for judgement.', 'Safety is our main ___.', 'Experience is one criterion for the job.'],
    sv: ['Kriterium', 'En grund för bedömning.', 'Säkerhet är vårt främsta ___.', 'Erfarenhet är ett kriterium för tjänsten.'],
  },
  {
    kind: 'noun',
    en: ['Hypothesis', 'A proposed explanation to test.', 'The researchers tested a ___.', 'Her hypothesis was that light affected seed growth.'],
    sv: ['Hypotes', 'En föreslagen förklaring att pröva.', 'Forskarna testade en ___.', 'Hennes hypotes var att ljuset påverkade hur fröna grodde.'],
  },
  {
    kind: 'verb',
    en: ['Describe', 'To give an account of.', 'Can you ___ the scene?', 'The witness could describe the bicycle in detail.'],
    sv: ['Beskriva', 'Att berätta hur något är.', 'Kan du ___ scenen?', 'Vittnet kunde beskriva cykeln i detalj.'],
  },
  {
    kind: 'verb',
    en: ['Construct', 'To create a structure.', 'They plan to ___ a bridge.', 'Volunteers helped construct a footpath along the stream.'],
    sv: ['Bygga', 'Att uppföra en konstruktion.', 'De planerar att ___ en bro.', 'Frivilliga hjälpte till att bygga en gångstig längs bäcken.'],
  },
  {
    kind: 'adjective',
    en: ['Provisional', 'Subject to later confirmation.', 'The date is ___.', 'The schedule is provisional until the venue confirms.'],
    sv: ['Preliminär', 'Som ska bekräftas senare.', 'Tidpunkten är ___.', 'Schemat är preliminärt tills lokalen är bokad.'],
  },
  {
    kind: 'verb',
    en: ['Scrutinise', 'To examine closely.', 'Auditors will ___ every receipt.', 'The editor will scrutinise the figures before publication.'],
    sv: ['Granska', 'Att undersöka noggrant.', 'Revisorerna ska ___ varje kvitto.', 'Redaktören ska granska siffrorna före publicering.'],
  },
  {
    kind: 'verb',
    en: ['Avoid', 'To keep away from.', 'We left early to ___ traffic.', 'Wear gloves to avoid touching the dye.'],
    sv: ['Undvika', 'Att hålla sig borta från.', 'Vi åkte tidigt för att ___ trafiken.', 'Använd handskar för att undvika att röra färgen.'],
  },
  {
    kind: 'adjective',
    en: ['Broad', 'Covering many subjects.', 'She has a ___ education.', 'The festival offers a broad selection of films.'],
    sv: ['Bred', 'Som omfattar många ämnen.', 'Hon har en ___ utbildning.', 'Festivalen erbjuder ett brett urval av filmer.'],
  },
  {
    kind: 'adjective',
    en: ['Internal', 'Within an organisation.', 'They began an ___ investigation.', 'The proposal was shared at an internal meeting.'],
    sv: ['Intern', 'Inom en organisation.', 'De inledde en ___ utredning.', 'Förslaget delades på ett internt möte.'],
  },
  {
    kind: 'noun',
    en: ['Extent', 'How great something is.', 'We assessed the ___ of the damage.', 'The full extent of the flooding was visible from the hill.'],
    sv: ['Omfattning', 'Hur stort något är.', 'Vi bedömde skadans ___.', 'Översvämningens hela omfattning syntes från kullen.'],
  },
  {
    kind: 'verb',
    en: ['Boost', 'To increase a level.', 'Training can ___ morale.', 'The new timetable should boost attendance.'],
    sv: ['Höja', 'Att öka en nivå.', 'Träning kan ___ moralen.', 'Det nya schemat bör höja deltagandet.'],
  },
  {
    kind: 'noun',
    en: ['Justice', 'Fair treatment.', 'The families demanded ___.', 'The victims spent years seeking justice.'],
    sv: ['Rättvisa', 'Behandling på lika villkor.', 'Familjerna krävde ___.', 'Offren ägnade flera år åt att söka rättvisa.'],
  },
  {
    kind: 'adjective',
    en: ['Independent', 'Free from outside control.', 'The review was ___.', 'An independent lab verified the results.'],
    sv: ['Oberoende', 'Fri från andras kontroll.', 'Granskningen var ___.', 'Ett oberoende laboratorium kontrollerade resultaten.'],
  },
  {
    kind: 'noun',
    en: ['Consequence', 'A result of an action.', 'The delay was a ___ of the strike.', 'The loss of power was a consequence of the storm.'],
    sv: ['Följd', 'Ett resultat av en handling.', 'Förseningen var en ___ av strejken.', 'Strömavbrottet var en följd av stormen.'],
  },
  {
    kind: 'verb',
    en: ['Bargain', 'To negotiate a lower price.', 'We tried to ___ at the market.', 'She managed to bargain for a lower price on the rug.'],
    sv: ['Pruta', 'Att förhandla om lägre pris.', 'Vi försökte ___ på marknaden.', 'Hon lyckades pruta på mattan.'],
  },
  {
    kind: 'noun',
    en: ['Cause', 'What makes something happen.', 'The fire had a natural ___.', 'A broken pipe was the cause of the leak.'],
    sv: ['Orsak', 'Det som får något att hända.', 'Branden hade en naturlig ___.', 'Ett trasigt rör var orsaken till läckan.'],
  },
  {
    kind: 'verb',
    en: ['Conserve', 'To use sparingly.', 'We must ___ water during the drought.', 'Turning down the heat at night helps conserve energy.'],
    sv: ['Spara', 'Att använda sparsamt.', 'Vi måste ___ vatten under torkan.', 'Lägre värme på natten hjälper oss att spara energi.'],
  },
  {
    kind: 'noun',
    en: ['Duty', 'A moral obligation.', 'She felt a ___ to help.', 'The guard felt a duty to report the damage.'],
    sv: ['Plikt', 'En moralisk skyldighet.', 'Hon kände en ___ att hjälpa.', 'Vakten kände att det var hans plikt att rapportera skadan.'],
  },
  {
    kind: 'adjective',
    en: ['Curious', 'Eager to learn more.', 'The pupil was ___ about space.', 'The children were curious about the strange tracks.'],
    sv: ['Nyfiken', 'Som gärna vill veta mer.', 'Eleven var ___ på rymden.', 'Barnen var nyfikna på de märkliga spåren.'],
  },
  {
    kind: 'adjective',
    en: ['Annual', 'Occurring once a year.', 'The fair is an ___ tradition.', 'The club publishes an annual report.'],
    sv: ['Årlig', 'Som sker en gång om året.', 'Mässan är en ___ tradition.', 'Föreningen ger ut en årlig rapport.'],
  },
  {
    kind: 'verb',
    en: ['Deduce', 'To derive logically.', 'We can ___ the formula from these rules.', 'Using the two known angles, we can deduce the third.'],
    sv: ['Härleda', 'Att komma fram till genom logiska steg.', 'Vi kan ___ formeln ur dessa regler.', 'Med hjälp av de två kända vinklarna kan vi härleda den tredje.'],
  },
  {
    kind: 'adjective',
    en: ['Careful', 'Paying attention to details.', 'She made a ___ inspection.', 'A careful search turned up the missing letter.'],
    sv: ['Noggrann', 'Som är uppmärksam på detaljer.', 'Hon gjorde en ___ inspektion.', 'En noggrann genomsökning gjorde att det saknade brevet kom fram.'],
  },
  {
    kind: 'noun',
    en: ['Coincidence', 'A chance occurrence of related events.', 'Our meeting was pure ___.', 'It was a coincidence that we booked the same hotel.'],
    sv: ['Sammanträffande', 'En slumpmässig koppling mellan händelser.', 'Vårt möte var ett rent ___.', 'Det var ett sammanträffande att vi bokade samma hotell.'],
  },
  {
    kind: 'noun',
    en: ['Conviction', 'A firmly held belief.', 'She spoke with ___.', 'She defended her proposal with conviction.'],
    sv: ['Övertygelse', 'En fast tro.', 'Hon talade med ___.', 'Hon försvarade sitt förslag med övertygelse.'],
  },
  {
    kind: 'verb',
    en: ['Delegate', 'To entrust work to others.', 'Managers must learn to ___ tasks.', 'The director decided to delegate the hiring to her deputy.'],
    sv: ['Delegera', 'Att överlåta arbete åt andra.', 'Chefer måste lära sig att ___ uppgifter.', 'Chefen valde att delegera rekryteringen till sin ställföreträdare.'],
  },
  {
    kind: 'noun',
    en: ['Legacy', 'Something left to later generations.', 'The park is her lasting ___.', "The scholarship is part of the teacher's legacy."],
    sv: ['Arv', 'Något som lämnas till kommande generationer.', 'Parken är hennes bestående ___.', 'Stipendiet är en del av lärarens arv.'],
  },
  {
    kind: 'verb',
    en: ['Accumulate', 'To gather gradually.', 'It is easy to ___ debts.', 'Old clothes tend to accumulate in the attic.'],
    sv: ['Samla på sig', 'Att samla efter hand.', 'Det är lätt att ___ skulder.', 'Det är lätt att samla på sig gamla kläder om man har en stor vind.'],
  },
  {
    kind: 'verb',
    en: ['Arise', 'To come into existence.', 'Problems may ___ during winter.', 'Confusion may arise when the instructions change.'],
    sv: ['Uppstå', 'Att börja finnas.', 'Problem kan ___ under vintern.', 'Förvirring kan uppstå när anvisningarna ändras.'],
  },
  {
    kind: 'adjective',
    en: ['Essential', 'Absolutely needed.', 'Ventilation is ___.', 'Clean water is essential for the shelter.'],
    sv: ['Nödvändig', 'Som man måste ha.', 'Ventilation är ___.', 'Rent vatten är nödvändigt för att härbärget ska fungera.'],
  },
  {
    kind: 'noun',
    en: ['Debate', 'A public exchange of views.', 'The election prompted a lively ___.', 'The new zoning plan sparked a debate.'],
    sv: ['Debatt', 'Ett offentligt meningsutbyte.', 'Valet ledde till en livlig ___.', 'Den nya detaljplanen väckte debatt.'],
  },
  {
    kind: 'noun',
    en: ['Commitment', 'A promise to do something.', 'The project is a long-term ___.', 'Caring for a horse is a serious commitment.'],
    sv: ['Åtagande', 'Ett löfte att göra något.', 'Projektet är ett långsiktigt ___.', 'Att ta hand om en häst är ett stort åtagande.'],
  },
  {
    kind: 'noun',
    en: ['Influence', 'Power to affect decisions.', 'Residents want more ___.', 'The committee had little influence over the final decision.'],
    sv: ['Inflytande', 'Makt att påverka beslut.', 'De boende vill ha större ___.', 'Kommittén hade litet inflytande över det slutliga beslutet.'],
  },
  {
    kind: 'verb',
    en: ['Adapt', 'To adjust to new conditions.', 'We must ___ the course to beginners.', 'We had to adapt the recipe to a smaller pan.'],
    sv: ['Anpassa', 'Att ändra efter nya förhållanden.', 'Vi måste ___ kursen för nybörjare.', 'Vi fick anpassa receptet till en mindre form.'],
  },
  {
    kind: 'adjective',
    en: ['Bold', 'Willing to take risks.', 'It was a ___ plan.', 'Building the station underground was a bold choice.'],
    sv: ['Djärv', 'Beredd att ta risker.', 'Det var en ___ plan.', 'Att bygga stationen under jord var ett djärvt val.'],
  },
  {
    kind: 'adjective',
    en: ['Confidential', 'Intended for a restricted audience.', 'The report is ___.', 'The details of the agreement are confidential.'],
    sv: ['Konfidentiell', 'Avsedd för en begränsad krets.', 'Rapporten är ___.', 'Avtalets innehåll är konfidentiellt.'],
  },
  {
    kind: 'adjective',
    en: ['Enormous', 'Extremely large.', 'The task seemed ___.', 'An enormous oak shaded the courtyard.'],
    sv: ['Enorm', 'Mycket stor.', 'Uppgiften verkade ___.', 'En enorm ek skuggade gården.'],
  },
  {
    kind: 'noun',
    en: ['Development', 'A process of gradual change.', 'The region saw rapid ___.', "The railway sped up the town's development."],
    sv: ['Utveckling', 'En gradvis förändring.', 'Regionen upplevde snabb ___.', 'Järnvägen påskyndade stadens utveckling.'],
  },
  {
    kind: 'verb',
    en: ['Relinquish', 'To give up voluntarily.', 'She agreed to ___ her claim.', 'He decided to relinquish control of the company.'],
    sv: ['Avstå från', 'Att frivilligt ge upp.', 'Hon gick med på att ___ sitt anspråk.', 'Han valde att avstå från kontrollen över företaget.'],
  },
  {
    kind: 'adjective',
    en: ['Efficient', 'Producing results with little waste.', 'The new engine is more ___.', 'The new layout makes the kitchen more efficient.'],
    sv: ['Effektiv', 'Som ger resultat med liten resursåtgång.', 'Den nya motorn är mer ___.', 'Den nya planlösningen gör arbetet i köket effektivare.'],
  },
  {
    kind: 'adjective',
    en: ['Absolute', 'Without exceptions.', 'The rule is ___.', 'The order called for absolute silence.'],
    sv: ['Absolut', 'Utan undantag.', 'Regeln är ___.', 'Ordern krävde absolut tystnad.'],
  },
  {
    kind: 'noun',
    en: ['Advice', 'Guidance on what to do.', 'He asked for ___.', 'My aunt gave me some advice about moving abroad.'],
    sv: ['Råd', 'Vägledning om hur man bör göra.', 'Han bad om ___.', 'Min moster gav mig några råd om att flytta utomlands.'],
  },
  {
    kind: 'noun',
    en: ['Identity', 'Who someone is.', 'Please confirm your ___.', "The journalist protected the witness's identity."],
    sv: ['Identitet', 'Vem någon är.', 'Bekräfta din ___.', 'Journalisten skyddade vittnets identitet.'],
  },
  {
    kind: 'noun',
    en: ['Authority', 'The right to make decisions.', 'Who has the ___ to sign?', 'The inspector has the authority to close the kitchen.'],
    sv: ['Befogenhet', 'Rätten att fatta beslut.', 'Vem har ___ att skriva under?', 'Inspektören har befogenhet att stänga köket.'],
  },
  {
    kind: 'verb',
    en: ['Activate', 'To put into operation.', 'Press here to ___ the alarm.', 'A timer will activate the pump at dawn.'],
    sv: ['Aktivera', 'Att sätta i funktion.', 'Tryck här för att ___ larmet.', 'En timer aktiverar pumpen i gryningen.'],
  },
  {
    kind: 'verb',
    en: ['Cultivate', 'To grow crops.', 'Farmers can ___ rice here.', 'We can cultivate herbs on the balcony.'],
    sv: ['Odla', 'Att driva upp grödor.', 'Bönder kan ___ ris här.', 'Vi kan odla örter på balkongen.'],
  },
  {
    kind: 'verb',
    en: ['Accelerate', 'To make happen faster.', 'Heat can ___ the reaction.', 'Extra staff could accelerate the repairs.'],
    sv: ['Påskynda', 'Att få att gå snabbare.', 'Värme kan ___ reaktionen.', 'Mer personal kan påskynda reparationerna.'],
  },
  {
    kind: 'verb',
    en: ['Ensure', 'To make certain.', 'Tests help ___ product quality.', 'Check the locks to ensure that the hall is secure.'],
    sv: ['Säkerställa', 'Att se till att något blir säkert.', 'Tester bidrar till att ___ produktkvaliteten.', 'Kontrollera låsen för att säkerställa att lokalen är låst.'],
  },
  {
    kind: 'verb',
    en: ['Consent', 'To give permission.', 'Both parents must ___ to treatment.', 'Participants must consent before interviews are recorded.'],
    sv: ['Samtycka', 'Att ge sitt medgivande.', 'Båda föräldrarna måste ___ till behandlingen.', 'Deltagarna måste samtycka innan intervjuerna spelas in.'],
  },
  {
    kind: 'adjective',
    en: ['Consistent', 'Following the same principles.', 'The referee was ___.', 'The coach was consistent in applying the rules.'],
    sv: ['Konsekvent', 'Som följer samma principer.', 'Domaren var ___.', 'Tränaren var konsekvent när hon tillämpade reglerna.'],
  },
  {
    kind: 'noun',
    en: ['Argument', 'A reason supporting a view.', 'She presented a strong ___.', 'Cost was their strongest argument against the proposal.'],
    sv: ['Argument', 'Ett skäl för en åsikt.', 'Hon lade fram ett starkt ___.', 'Kostnaden var deras starkaste argument mot förslaget.'],
  },
  {
    kind: 'adjective',
    en: ['Mandatory', 'Required by a rule.', 'Attendance is ___.', 'A helmet is mandatory on this tour.'],
    sv: ['Obligatorisk', 'Som krävs enligt en regel.', 'Närvaro är ___.', 'Hjälm är obligatorisk på den här turen.'],
  },
  {
    kind: 'noun',
    en: ['Condition', 'A requirement for something to happen.', 'Payment is a ___ for entry.', 'Speaking French is a condition of employment.'],
    sv: ['Villkor', 'Ett krav som måste uppfyllas.', 'Betalning är ett ___ för inträde.', 'Att kunna franska är ett villkor för anställning.'],
  },
  {
    kind: 'adjective',
    en: ['Concrete', 'Specific and tangible.', 'We need a ___ plan.', 'The letter made a concrete proposal for improving the park.'],
    sv: ['Konkret', 'Bestämd och påtaglig.', 'Vi behöver en ___ plan.', 'Brevet innehöll ett konkret förslag på hur parken kunde förbättras.'],
  },
  {
    kind: 'verb',
    en: ['Infer', 'To reach a conclusion from clues.', 'From the stamp one can ___ the date.', 'From the empty nest, we can infer that the chicks have left.'],
    sv: ['Sluta sig till', 'Att dra en slutsats av ledtrådar.', 'Av stämpeln kan man ___ vilket datum det var.', 'Av det tomma boet kan vi sluta oss till att ungarna har lämnat det.'],
  },
  {
    kind: 'adjective',
    en: ['Central', 'Of main importance.', 'Trust plays a ___ role.', 'Water rights are central to the dispute.'],
    sv: ['Central', 'Av stor betydelse.', 'Tillit spelar en ___ roll.', 'Rätten till vattnet är central i tvisten.'],
  },
  {
    kind: 'adjective',
    en: ['Eligible', 'Meeting the formal requirements.', 'She is ___ to apply.', 'Local schools are eligible for the grant.'],
    sv: ['Behörig', 'Som uppfyller de formella kraven.', 'Hon är ___ att söka.', 'Lokala skolor är behöriga att söka bidraget.'],
  },
  {
    kind: 'noun',
    en: ['Clue', 'A hint that helps solve a mystery.', 'The key was our first ___.', 'The footprints were a clue to where she had gone.'],
    sv: ['Ledtråd', 'En upplysning som hjälper till att lösa en gåta.', 'Nyckeln var vår första ___.', 'Fotspåren gav en ledtråd till vart hon hade gått.'],
  },
  {
    kind: 'noun',
    en: ['Clarity', 'Ease of understanding.', 'We value ___ in instructions.', 'The manual was praised for its clarity.'],
    sv: ['Tydlighet', 'Det att vara lätt att förstå.', 'Vi värdesätter ___ i instruktioner.', 'Handboken fick beröm för sin tydlighet.'],
  },
  {
    kind: 'verb',
    en: ['Distinguish', 'To perceive clearly.', 'I could barely ___ the outline.', 'I could distinguish two voices through the wall.'],
    sv: ['Urskilja', 'Att uppfatta tydligt.', 'Jag kunde knappt ___ konturen.', 'Jag kunde urskilja två röster genom väggen.'],
  },
  {
    kind: 'verb',
    en: ['Connect', 'To link to a system.', 'You can ___ the printer here.', 'Use this cable to connect the monitor to the computer.'],
    sv: ['Ansluta', 'Att koppla till ett system.', 'Du kan ___ skrivaren här.', 'Använd den här kabeln för att ansluta skärmen till datorn.'],
  },
  {
    kind: 'verb',
    en: ['Amend', 'To revise existing wording.', 'Parliament voted to ___ the law.', 'The board agreed to amend the bylaws.'],
    sv: ['Ändra', 'Att justera en befintlig formulering.', 'Riksdagen röstade för att ___ lagen.', 'Styrelsen enades om att ändra stadgarna.'],
  },
  {
    kind: 'verb',
    en: ['Convince', 'To make someone believe.', 'The evidence may ___ the jury.', 'We tried to convince him to finish the course.'],
    sv: ['Övertyga', 'Att få någon att tro.', 'Bevisen kan ___ juryn.', 'Vi försökte övertyga honom om att slutföra kursen.'],
  },
  {
    kind: 'noun',
    en: ['Loss', 'The state of losing something.', 'The closure was a great ___.', 'The fire caused the loss of several paintings.'],
    sv: ['Förlust', 'Det att mista något.', 'Stängningen var en stor ___.', 'Branden ledde till förlusten av flera målningar.'],
  },
  {
    kind: 'verb',
    en: ['Adjust', 'To make a small change to.', 'Please ___ the height of the seat.', 'Can you adjust the volume of the speakers?'],
    sv: ['Justera', 'Att göra en liten ändring i.', 'Kan du ___ sitsens höjd?', 'Kan du justera volymen på högtalarna?'],
  },
  {
    kind: 'noun',
    en: ['Contrast', 'A striking difference.', 'White creates a sharp ___ with black.', 'The contrast between the bright hall and the dark stairwell was striking.'],
    sv: ['Kontrast', 'En tydlig skillnad.', 'Vitt skapar en skarp ___ mot svart.', 'Kontrasten mellan den ljusa hallen och det mörka trapphuset var slående.'],
  },
  {
    kind: 'adjective',
    en: ['Active', 'Engaged in action.', 'She took an ___ role.', 'He remained active in the local club after retiring.'],
    sv: ['Aktiv', 'Som deltar i handling.', 'Hon tog en ___ roll.', 'Han förblev aktiv i den lokala föreningen efter pensionen.'],
  },
  {
    kind: 'noun',
    en: ['Growth', 'An increase in size.', 'Warmth promotes plant ___.', "The lack of rain slowed the trees' growth."],
    sv: ['Tillväxt', 'En ökning i storlek.', 'Värme främjar växternas ___.', 'Bristen på regn bromsade trädens tillväxt.'],
  },
  {
    kind: 'adjective',
    en: ['Familiar', 'Recognised from before.', 'The voice sounded ___.', 'The tune was familiar to everyone in the room.'],
    sv: ['Bekant', 'Känd sedan tidigare.', 'Rösten lät ___.', 'Melodin var bekant för alla i rummet.'],
  },
  {
    kind: 'adjective',
    en: ['Brief', 'Lasting a short time.', 'The pause was ___.', 'The interruption was brief but distracting.'],
    sv: ['Kortvarig', 'Som varar en kort tid.', 'Pausen var ___.', 'Avbrottet var kortvarigt men störande.'],
  },
  {
    kind: 'adjective',
    en: ['Comparable', 'Similar enough for comparison.', 'The cost is ___ to last year’s.', 'The two houses are comparable in size.'],
    sv: ['Jämförbar', 'Tillräckligt lik för en jämförelse.', 'Kostnaden är ___ med fjolårets.', 'De två husen är jämförbara i storlek.'],
  },
  {
    kind: 'verb',
    en: ['Compare', 'To look for similarities and differences.', 'It pays to ___ prices.', 'We should compare the two schedules before choosing.'],
    sv: ['Jämföra', 'Att söka likheter och skillnader.', 'Det lönar sig att ___ priser.', 'Vi bör jämföra de två tidtabellerna innan vi väljer.'],
  },
  {
    kind: 'verb',
    en: ['Ban', 'To make unlawful.', 'The city may ___ parking here.', 'The school plans to ban phones during lessons.'],
    sv: ['Förbjuda', 'Att göra otillåtet.', 'Staden kan ___ parkering här.', 'Skolan planerar att förbjuda mobiler under lektionerna.'],
  },
  {
    kind: 'noun',
    en: ['Diversity', 'The presence of many different kinds.', 'The forest has rich biological ___.', "The festival celebrates the city's cultural diversity."],
    sv: ['Mångfald', 'Förekomst av många olika sorter.', 'Skogen har stor biologisk ___.', 'Festivalen firar stadens kulturella mångfald.'],
  },
  {
    kind: 'verb',
    en: ['Delay', 'To make late.', 'Fog may ___ the flight.', 'A missing signature could delay the shipment.'],
    sv: ['Försena', 'Att få något att ske senare än planerat.', 'Dimma kan ___ flyget.', 'En utebliven underskrift kan försena leveransen.'],
  },
  {
    kind: 'noun',
    en: ['Dispute', 'A disagreement between parties.', 'They settled a ___ over land.', 'The dispute over noise lasted several months.'],
    sv: ['Tvist', 'En oenighet mellan parter.', 'De löste en ___ om mark.', 'Tvisten om bullret pågick i flera månader.'],
  },
  {
    kind: 'verb',
    en: ['Fulfil', 'To make good on a promise.', 'She hopes to ___ her promise.', 'The company failed to fulfil its obligations under the contract.'],
    sv: ['Infria', 'Att hålla ett löfte.', 'Hon hoppas kunna ___ sitt löfte.', 'Företaget lyckades inte infria de löften som det hade gett i avtalet.'],
  },
  {
    kind: 'verb',
    en: ['Approve', 'To accept officially.', 'The board must ___ the budget.', 'The inspector needs to approve the renovation.'],
    sv: ['Godkänna', 'Att formellt acceptera.', 'Styrelsen måste ___ budgeten.', 'Inspektören behöver godkänna renoveringen.'],
  },
  {
    kind: 'noun',
    en: ['Knowledge', 'Understanding gained by learning.', 'Practice deepens our ___.', 'Her knowledge of local plants helped the group.'],
    sv: ['Kunskap', 'Förståelse genom lärande.', 'Övning fördjupar vår ___.', 'Hennes kunskap om traktens växter hjälpte gruppen.'],
  },
  {
    kind: 'adjective',
    en: ['Urgent', 'Needing prompt attention.', 'The matter is ___.', 'The clinic received an urgent call.'],
    sv: ['Brådskande', 'Som måste hanteras snabbt.', 'Frågan är ___.', 'Kliniken fick ett brådskande samtal.'],
  },
  {
    kind: 'adjective',
    en: ['Adequate', 'Enough for the purpose.', 'The lighting was ___.', 'The team had adequate supplies for the trip.'],
    sv: ['Tillräcklig', 'Som räcker för ändamålet.', 'Belysningen var ___.', 'Laget hade tillräckliga förråd för resan.'],
  },
  {
    kind: 'verb',
    en: ['Attain', 'To reach through effort.', 'Training helped him ___ his goal.', 'With practice, she hopes to attain fluency in French.'],
    sv: ['Uppnå', 'Att nå genom arbete.', 'Träning hjälpte honom att ___ sitt mål.', 'Med övning hoppas hon uppnå en flytande nivå i franska.'],
  },
  {
    kind: 'verb',
    en: ['Admit', 'To allow entry to.', 'They can ___ fifty visitors.', 'The museum can admit another group at noon.'],
    sv: ['Släppa in', 'Att ge tillträde till.', 'De kan ___ femtio besökare.', 'Museet kan släppa in ytterligare en grupp vid lunchtid.'],
  },
  {
    kind: 'adjective',
    en: ['Distinct', 'Clearly recognisable.', 'The spice has a ___ flavour.', 'The bell made a distinct, metallic sound.'],
    sv: ['Distinkt', 'Tydligt urskiljbar.', 'Kryddan har en ___ smak.', 'Klockan gav ifrån sig ett distinkt metalliskt ljud.'],
  },
  {
    kind: 'noun',
    en: ['Conclusion', 'A judgement reached by reasoning.', 'We drew the same ___.', 'The researchers came to a surprising conclusion.'],
    sv: ['Slutsats', 'Ett omdöme grundat på resonemang.', 'Vi drog samma ___.', 'Forskarna drog en överraskande slutsats.'],
  },
  {
    kind: 'noun',
    en: ['Intention', 'A plan to do something.', 'My ___ was to help.', 'She had no intention of selling the cottage.'],
    sv: ['Avsikt', 'En plan att göra något.', 'Min ___ var att hjälpa.', 'Hon hade ingen avsikt att sälja stugan.'],
  },
  {
    kind: 'noun',
    en: ['Contribution', 'Something given to a shared effort.', 'Every ___ helps the project.', 'His contribution paid for two new instruments.'],
    sv: ['Bidrag', 'Något som ges till en gemensam insats.', 'Varje ___ hjälper projektet.', 'Hans bidrag räckte till två nya instrument.'],
  },
  {
    kind: 'noun',
    en: ['Circumstance', 'A fact affecting a situation.', 'The judge noted a mitigating ___.', 'One circumstance made the repair harder: the road was closed.'],
    sv: ['Omständighet', 'Ett förhållande som påverkar en situation.', 'Domaren noterade en förmildrande ___.', 'En omständighet gjorde reparationen svårare: vägen var avstängd.'],
  },
  {
    kind: 'adjective',
    en: ['Fragile', 'Easily damaged.', 'The vase is ___.', 'The fragile pages tore easily.'],
    sv: ['Ömtålig', 'Som lätt skadas.', 'Vasen är ___.', 'De ömtåliga sidorna gick lätt sönder.'],
  },
  {
    kind: 'verb',
    en: ['Consider', 'To think carefully about.', 'We should ___ every option.', 'We should consider moving the meeting online.'],
    sv: ['Överväga', 'Att noga tänka igenom.', 'Vi bör ___ varje alternativ.', 'Vi bör överväga att hålla mötet digitalt.'],
  },
  {
    kind: 'adjective',
    en: ['Vivid', 'Full of striking detail.', 'She gave a ___ description.', 'She told a vivid story about her first voyage.'],
    sv: ['Livfull', 'Rik på levande detaljer.', 'Hon gav en ___ beskrivning.', 'Hon berättade en livfull historia om sin första sjöresa.'],
  },
  {
    kind: 'adjective',
    en: ['Concise', 'Using few words.', 'The summary was ___.', 'The email was concise and easy to understand.'],
    sv: ['Kortfattad', 'Uttryckt med få ord.', 'Sammanfattningen var ___.', 'Mejlet var kortfattat och lätt att förstå.'],
  },
  {
    kind: 'adjective',
    en: ['Crucial', 'Deciding the outcome.', 'Timing was ___.', 'The last witness provided crucial information.'],
    sv: ['Avgörande', 'Som avgör utgången.', 'Tidpunkten var ___.', 'Det sista vittnet lämnade avgörande uppgifter.'],
  },
  {
    kind: 'verb',
    en: ['Contribute', 'To give something to a joint effort.', 'Everyone can ___ to the project.', 'Neighbours offered to contribute to the cost of the new fence.'],
    sv: ['Bidra', 'Att göra en insats för ett gemensamt mål.', 'Alla kan ___ till projektet.', 'Grannarna erbjöd sig att bidra till kostnaden för det nya staketet.'],
  },
  {
    kind: 'noun',
    en: ['Difference', 'A way in which things differ.', 'I noticed a slight ___.', 'There is a noticeable difference in colour between the samples.'],
    sv: ['Skillnad', 'Något som skiljer två saker åt.', 'Jag märkte en liten ___.', 'Det finns en tydlig skillnad i färg mellan proverna.'],
  },
  {
    kind: 'noun',
    en: ['Awareness', 'Knowledge that something exists.', 'The campaign raised ___ of the risks.', 'The course increased awareness of how scams work.'],
    sv: ['Medvetenhet', 'Insikt om att något finns.', 'Kampanjen ökade människors ___ om riskerna.', 'Kursen ökade medvetenheten om hur bedrägerier går till.'],
  },
  {
    kind: 'verb',
    en: ['Approach', 'To move closer to.', 'The boat began to ___ the shore.', 'We watched the train approach the station.'],
    sv: ['Närma sig', 'Att komma närmare.', 'Båten började ___ stranden.', 'Vi såg tåget närma sig stationen.'],
  },
  {
    kind: 'adjective',
    en: ['Bitter', 'Having a sharp unpleasant taste.', 'The chocolate tasted ___.', 'The tea was bitter after steeping too long.'],
    sv: ['Bitter', 'Med skarp och besk smak.', 'Chokladen smakade ___.', 'Teet smakade bittert efter att ha dragit för länge.'],
  },
  {
    kind: 'verb',
    en: ['Affect', 'To have an effect on.', 'Noise can ___ sleep.', 'Cold weather can affect battery life.'],
    sv: ['Påverka', 'Att ha inverkan på.', 'Buller kan ___ sömnen.', 'Kyla kan påverka batteritiden.'],
  },
  {
    kind: 'verb',
    en: ['Certify', 'To confirm a copy is genuine.', 'Two witnesses must ___ the copy.', 'The clerk asked her to certify the document as a true copy.'],
    sv: ['Vidimera', 'Att intyga att en kopia stämmer.', 'Två vittnen måste ___ kopian.', 'Handläggaren bad henne vidimera dokumentkopian.'],
  },
  {
    kind: 'adjective',
    en: ['Abundant', 'Present in large amounts.', 'Rainfall was ___.', 'Fresh fruit was abundant in the market.'],
    sv: ['Riklig', 'Som finns i stor mängd.', 'Nederbörden var ___.', 'Det fanns rikligt med färsk frukt på marknaden.'],
  },
  {
    kind: 'noun',
    en: ['Interpretation', 'A way of understanding meaning.', 'She offered a different ___ of the poem.', "His interpretation of the law differed from the judge's."],
    sv: ['Tolkning', 'Ett sätt att förstå innebörden.', 'Hon gav en annan ___ av dikten.', 'Hans tolkning av lagen skilde sig från domarens.'],
  },
  {
    kind: 'verb',
    en: ['Attribute', 'To regard as caused by.', 'Can we ___ the change to chance?', 'The team attributed its success to careful preparation.'],
    sv: ['Tillskriva', 'Att ange något som orsak till en händelse.', 'Kan vi ___ förändringen slumpen?', 'Laget tillskrev framgången noggranna förberedelser.'],
  },
  {
    kind: 'adjective',
    en: ['Alert', 'Quick to notice danger.', 'The guard stayed ___.', 'Drivers must stay alert on the winding road.'],
    sv: ['Vaksam', 'Uppmärksam på faror.', 'Vakten förblev ___.', 'Förare måste vara vaksamma på den slingriga vägen.'],
  },
  {
    kind: 'adjective',
    en: ['Intense', 'Very strong.', 'The heat was ___.', 'The storm brought an hour of intense rain.'],
    sv: ['Intensiv', 'Mycket stark.', 'Hettan var ___.', 'Stormen förde med sig en timme av intensivt regn.'],
  },
  {
    kind: 'adjective',
    en: ['Certain', 'Free from doubt.', 'She was ___ of victory.', 'He was certain that he had locked the door.'],
    sv: ['Säker', 'Utan tvivel.', 'Hon var ___ på seger.', 'Han var säker på att han hade låst dörren.'],
  },
  {
    kind: 'adjective',
    en: ['Abstract', 'Existing as an idea.', 'The theory seemed ___.', 'Freedom can seem abstract until it is taken away.'],
    sv: ['Abstrakt', 'Som finns på idéplanet.', 'Teorin verkade ___.', 'Frihet kan verka abstrakt tills man förlorar den.'],
  },
  {
    kind: 'verb',
    en: ['Alter', 'To make different.', 'A dam can ___ the landscape.', "A new timetable could alter people's travel habits."],
    sv: ['Förändra', 'Att göra annorlunda.', 'En damm kan ___ landskapet.', 'En ny tidtabell kan förändra människors resvanor.'],
  },
  {
    kind: 'verb',
    en: ['Concentrate', 'To focus on one point.', 'Lenses can ___ sunlight.', 'Boiling the sauce helps concentrate its flavour.'],
    sv: ['Koncentrera', 'Att rikta mot en punkt.', 'Linser kan ___ solljus.', 'När såsen kokas ihop koncentreras smaken.'],
  },
  {
    kind: 'noun',
    en: ['Impact', 'A noticeable effect.', 'Sleep has a major ___ on memory.', 'The new bus route had an impact on local shops.'],
    sv: ['Inverkan', 'En märkbar påverkan.', 'Sömn har stor ___ på minnet.', 'Den nya busslinjen hade en inverkan på butikerna i området.'],
  },
  {
    kind: 'noun',
    en: ['Community', 'A sense of belonging together.', 'The choir gives us a sense of ___.', 'The rowing club gave her a sense of community.'],
    sv: ['Gemenskap', 'En känsla av samhörighet.', 'Kören ger oss en känsla av ___.', 'Roddklubben gav henne en känsla av gemenskap.'],
  },
  {
    kind: 'noun',
    en: ['Depth', 'Distance below the surface.', 'We measured the lake’s ___.', 'The divers checked the depth before entering the cave.'],
    sv: ['Djup', 'Avstånd under ytan.', 'Vi mätte sjöns ___.', 'Dykarna kontrollerade djupet innan de simmade in i grottan.'],
  },
  {
    kind: 'noun',
    en: ['Discovery', 'A finding previously unknown.', 'The team made a remarkable ___.', 'The discovery of the letters changed our view of the author.'],
    sv: ['Upptäckt', 'Ett tidigare okänt fynd.', 'Gruppen gjorde en anmärkningsvärd ___.', 'Upptäckten av breven förändrade vår bild av författaren.'],
  },
  {
    kind: 'adjective',
    en: ['Accessible', 'Easy to reach.', 'The beach is ___ by bus.', 'The upper floor is accessible by lift.'],
    sv: ['Tillgänglig', 'Lätt att nå.', 'Stranden är ___ med buss.', 'Övervåningen är tillgänglig med hiss.'],
  },
  {
    kind: 'verb',
    en: ['Borrow', 'To take for temporary use.', 'May I ___ your umbrella?', 'Can I borrow your ladder for an hour?'],
    sv: ['Låna', 'Att ta för tillfälligt bruk.', 'Får jag ___ ditt paraply?', 'Kan jag låna din stege i en timme?'],
  },
  {
    kind: 'noun',
    en: ['Independence', 'Freedom from outside control.', 'The country gained ___.', 'Moving out gave her greater independence.'],
    sv: ['Självständighet', 'Frihet från andras kontroll.', 'Landet vann ___.', 'Att flytta hemifrån gav henne större självständighet.'],
  },
  {
    kind: 'noun',
    en: ['Definition', 'An explanation of meaning.', 'The dictionary gives a short ___.', 'The teacher asked for a definition of erosion.'],
    sv: ['Definition', 'En förklaring av betydelsen.', 'Ordboken ger en kort ___.', 'Läraren bad om en definition av erosion.'],
  },
  {
    kind: 'noun',
    en: ['Guidance', 'Help in making choices.', 'Students can get career ___.', 'New volunteers need guidance on handling donations.'],
    sv: ['Vägledning', 'Hjälp att göra val.', 'Studenter kan få ___ i yrkesvalet.', 'Nya volontärer behöver vägledning i hur de ska hantera gåvor.'],
  },
  {
    kind: 'noun',
    en: ['Decision', 'A choice made after consideration.', 'We made a joint ___.', 'The decision to reopen the road came on Friday.'],
    sv: ['Beslut', 'Ett val efter övervägande.', 'Vi fattade ett gemensamt ___.', 'Beslutet att öppna vägen igen kom på fredagen.'],
  },
  {
    kind: 'adjective',
    en: ['Automatic', 'Operating without human control.', 'The door is ___.', 'The lights go out when the automatic timer stops.'],
    sv: ['Automatisk', 'Som fungerar av sig själv.', 'Dörren är ___.', 'Lamporna slocknar när den automatiska timern stängs av.'],
  },
  {
    kind: 'adjective',
    en: ['Artificial', 'Made by humans.', 'The lake is ___.', 'The rink uses artificial ice.'],
    sv: ['Konstgjord', 'Tillverkad av människor.', 'Sjön är ___.', 'Banan har konstgjord is.'],
  },
  {
    kind: 'adjective',
    en: ['Collective', 'Shared by a group.', 'It was a ___ effort.', 'The garden was the result of a collective effort.'],
    sv: ['Gemensam', 'Som delas av en grupp.', 'Det var en ___ insats.', 'Trädgården blev till genom en gemensam insats.'],
  },
  {
    kind: 'verb',
    en: ['Create', 'To bring into existence.', 'The project will ___ jobs.', 'The workshop lets children create their own puppets.'],
    sv: ['Skapa', 'Att ge upphov till.', 'Projektet ska ___ arbetstillfällen.', 'I verkstaden får barnen skapa sina egna dockor.'],
  },
  {
    kind: 'adjective',
    en: ['Detailed', 'Planned in detail.', 'They had a ___ plan.', 'The guide includes a detailed map of the island.'],
    sv: ['Detaljerad', 'Planerad i detalj.', 'De hade en ___ plan.', 'Guiden innehåller en detaljerad karta över ön.'],
  },
  {
    kind: 'adjective',
    en: ['Gradual', 'Happening in stages.', 'We noticed a ___ improvement.', 'A gradual rise in prices went almost unnoticed.'],
    sv: ['Gradvis', 'Som sker stegvis.', 'Vi märkte en ___ förbättring.', 'En gradvis prisökning gick nästan obemärkt förbi.'],
  },
  {
    kind: 'noun',
    en: ['Complaint', 'An expression of dissatisfaction.', 'We received one ___.', 'Their complaint concerned noise from the kitchen.'],
    sv: ['Klagomål', 'Ett uttryck för missnöje.', 'Vi fick ett ___.', 'Deras klagomål gällde buller från köket.'],
  },
  {
    kind: 'noun',
    en: ['Deadline', 'A time limit for completion.', 'They gave us a short ___.', 'The deadline for submitting entries is Friday.'],
    sv: ['Tidsfrist', 'En gräns för när något måste vara klart.', 'De gav oss en kort ___.', 'Tidsfristen för att lämna in bidrag går ut på fredag.'],
  },
  {
    kind: 'verb',
    en: ['Acquire', 'To gain ownership of.', 'They plan to ___ the factory.', 'The museum hopes to acquire the collection.'],
    sv: ['Förvärva', 'Att skaffa sig äganderätt till.', 'De tänker ___ fabriken.', 'Museet hoppas kunna förvärva samlingen.'],
  },
  {
    kind: 'verb',
    en: ['Cope with', 'To deal with a difficulty.', 'She learned to ___ stress.', 'She found ways to cope with the uncertainty.'],
    sv: ['Hantera', 'Att klara av en svårighet.', 'Hon lärde sig att ___ stress.', 'Hon hittade sätt att hantera ovissheten.'],
  },
  {
    kind: 'noun',
    en: ['Majority', 'More than half.', 'A ___ voted yes.', 'A majority of members supported the change.'],
    sv: ['Majoritet', 'Mer än hälften.', 'En ___ röstade ja.', 'En majoritet av medlemmarna stödde förändringen.'],
  },
  {
    kind: 'verb',
    en: ['Alleviate', 'To ease discomfort.', 'Rest may ___ the pain.', 'A cold compress can alleviate the swelling.'],
    sv: ['Lindra', 'Att minska obehag.', 'Vila kan ___ smärtan.', 'En kall kompress kan lindra svullnaden.'],
  },
  {
    kind: 'adjective',
    en: ['Complex', 'Having many connected parts.', 'The issue is ___.', 'The contract was too complex to read quickly.'],
    sv: ['Komplex', 'Med många samverkande delar.', 'Frågan är ___.', 'Avtalet var för komplext för att läsa snabbt.'],
  },
  {
    kind: 'verb',
    en: ['Consult', 'To ask for advice.', 'We should ___ an expert.', 'We should consult an electrician before moving the outlet.'],
    sv: ['Rådfråga', 'Att be om råd.', 'Vi bör ___ en expert.', 'Vi bör rådfråga en elektriker innan vi flyttar uttaget.'],
  },
  {
    kind: 'verb',
    en: ['Capture', 'To record a fleeting moment.', 'She managed to ___ the moment on film.', 'The photo captures the mood of the evening.'],
    sv: ['Fånga', 'Att föreviga ett ögonblick.', 'Hon lyckades ___ ögonblicket på film.', 'Fotot fångar kvällens stämning.'],
  },
  {
    kind: 'verb',
    en: ['Circulate', 'To move around a system.', 'A pump helps the water ___.', 'Opening both windows lets the air circulate.'],
    sv: ['Cirkulera', 'Att röra sig i ett kretslopp.', 'En pump hjälper vattnet att ___.', 'Om man öppnar båda fönstren kan luften cirkulera.'],
  },
  {
    kind: 'adjective',
    en: ['Dense', 'Closely packed.', 'We entered a ___ forest.', 'Dense fog hid the harbour.'],
    sv: ['Tät', 'Med små mellanrum.', 'Vi gick in i en ___ skog.', 'Tät dimma dolde hamnen.'],
  },
  {
    kind: 'verb',
    en: ['Manage', 'To take care of assets.', 'They will ___ the pension fund.', 'A local trust will manage the estate.'],
    sv: ['Förvalta', 'Att ansvara för tillgångar.', 'De ska ___ pensionsfonden.', 'En lokal stiftelse ska förvalta egendomen.'],
  },
  {
    kind: 'noun',
    en: ['Memory', 'Ability to recall information.', 'He has an excellent ___.', 'Her memory for names made her a good host.'],
    sv: ['Minne', 'Förmåga att komma ihåg.', 'Han har ett utmärkt ___.', 'Hennes goda minne för namn gjorde henne till en bra värd.'],
  },
  {
    kind: 'noun',
    en: ['Exchange', 'A mutual sharing.', 'The visit encouraged an ___ of ideas.', 'The schools arranged an exchange of teaching materials.'],
    sv: ['Utbyte', 'Ett ömsesidigt delande.', 'Besöket främjade ett ___ av idéer.', 'Skolorna ordnade ett utbyte av undervisningsmaterial.'],
  },
  {
    kind: 'adjective',
    en: ['Generous', 'Willing to give freely.', 'Our host was ___.', 'A generous neighbour donated the paint.'],
    sv: ['Generös', 'Som gärna delar med sig.', 'Vår värd var ___.', 'En generös granne skänkte färgen.'],
  },
  {
    kind: 'verb',
    en: ['Complete', 'To finish a task.', 'We need another day to ___ the work.', 'The builders hope to complete the bridge by September.'],
    sv: ['Slutföra', 'Att göra klart en uppgift.', 'Vi behöver en dag till för att ___ arbetet.', 'Byggarna hoppas kunna slutföra arbetet med bron till september.'],
  },
  {
    kind: 'verb',
    en: ['Anticipate', 'To see coming.', 'Nobody could ___ the delay.', 'The forecast failed to anticipate the sharp drop in sales.'],
    sv: ['Förutse', 'Att se i förväg.', 'Ingen kunde ___ förseningen.', 'Prognosen lyckades inte förutse det kraftiga försäljningstappet.'],
  },
  {
    kind: 'noun',
    en: ['Dilemma', 'A difficult choice between alternatives.', 'The offer presented a ___.', 'Choosing between a steady job and further study was a dilemma.'],
    sv: ['Dilemma', 'Ett svårt val mellan alternativ.', 'Erbjudandet skapade ett ___.', 'Valet mellan en trygg anställning och vidare studier var ett dilemma.'],
  },
  {
    kind: 'adjective',
    en: ['Beneficial', 'Having a positive effect.', 'The warmth was ___ for growth.', 'The change was beneficial to local wildlife.'],
    sv: ['Gynnsam', 'Som har en positiv effekt.', 'Värmen var ___ för tillväxten.', 'Förändringen var gynnsam för djurlivet i området.'],
  },
  {
    kind: 'adjective',
    en: ['Exceptional', 'Unusually good.', 'Her performance was ___.', 'The apprentice showed exceptional skill with glass.'],
    sv: ['Exceptionell', 'Ovanligt bra.', 'Hennes prestation var ___.', 'Lärlingen visade exceptionell skicklighet i arbetet med glas.'],
  },
  {
    kind: 'verb',
    en: ['Defend', 'To protect against attack.', 'They had to ___ the fortress.', 'Soldiers were sent to defend the port.'],
    sv: ['Försvara', 'Att skydda mot angrepp.', 'De fick ___ fästningen.', 'Soldater skickades för att försvara hamnen.'],
  },
  {
    kind: 'noun',
    en: ['Insight', 'A deeper understanding.', 'The interview gave us a new ___.', 'The diary gave her a new insight into her father’s life at sea.'],
    sv: ['Insikt', 'En djupare förståelse.', 'Intervjun gav oss en ny ___.', 'Dagboken gav henne en ny insikt om hur hennes pappa hade haft det till sjöss.'],
  },
  {
    kind: 'noun',
    en: ['Landscape', 'The visible terrain of an area.', 'Hills dominate the local ___.', 'The railway cut across a flat landscape.'],
    sv: ['Landskap', 'Den synliga naturen i ett område.', 'Kullar dominerar traktens ___.', 'Järnvägen gick genom ett flackt landskap.'],
  },
  {
    kind: 'adjective',
    en: ['Relevant', 'Connected to the issue.', 'The question is ___.', 'Only two of the documents were relevant to the case.'],
    sv: ['Relevant', 'Som hör till saken.', 'Frågan är ___.', 'Bara två av handlingarna var relevanta för ärendet.'],
  },
  {
    kind: 'verb',
    en: ['Appreciate', 'To recognise the value of.', 'I have learned to ___ silence.', 'You learn to appreciate a warm meal after a day outdoors.'],
    sv: ['Uppskatta', 'Att inse värdet av.', 'Jag har lärt mig att ___ tystnaden.', 'Man lär sig att uppskatta varm mat efter en dag utomhus.'],
  },
  {
    kind: 'adjective',
    en: ['Subtle', 'Hard to notice.', 'There was a ___ difference.', 'The soup had a subtle hint of lemon.'],
    sv: ['Subtil', 'Svår att märka.', 'Det fanns en ___ skillnad.', 'Soppan hade en subtil ton av citron.'],
  },
  {
    kind: 'noun',
    en: ['Alternative', 'Another possible choice.', 'Is there a cheaper ___?', 'Walking is an alternative to taking the tram.'],
    sv: ['Alternativ', 'Ett annat möjligt val.', 'Finns det ett billigare ___?', 'Att gå är ett alternativ till att ta spårvagnen.'],
  },
  {
    kind: 'adjective',
    en: ['Common', 'Frequently encountered.', 'This bird is ___ here.', 'It is common to see deer here at dawn.'],
    sv: ['Vanlig', 'Som förekommer ofta.', 'Den här fågeln är ___ här.', 'Det är vanligt att se rådjur här i gryningen.'],
  },
  {
    kind: 'verb',
    en: ['Criticise', 'To point out faults in.', 'Readers began to ___ the article.', 'The residents met to criticise the new parking rules.'],
    sv: ['Kritisera', 'Att påpeka brister i.', 'Läsarna började ___ artikeln.', 'De boende träffades för att kritisera de nya parkeringsreglerna.'],
  },
  {
    kind: 'adjective',
    en: ['Harmful', 'Causing damage.', 'The smoke is ___.', 'Too much salt can be harmful to these plants.'],
    sv: ['Skadlig', 'Som orsakar skada.', 'Röken är ___.', 'För mycket salt kan vara skadligt för de här växterna.'],
  },
  {
    kind: 'noun',
    en: ['Habit', 'A repeated behaviour.', 'Reading became a daily ___.', 'He got into the habit of checking the weather before breakfast.'],
    sv: ['Vana', 'Ett återkommande beteende.', 'Läsning blev en daglig ___.', 'Han gjorde det till en vana att kolla vädret före frukost.'],
  },
  {
    kind: 'verb',
    en: ['Compensate', 'To make up for a loss.', 'They offered to ___ passengers for the delay.', 'The shop agreed to compensate her for the damaged goods.'],
    sv: ['Kompensera', 'Att gottgöra en förlust.', 'De erbjöd sig att ___ resenärerna för förseningen.', 'Butiken gick med på att kompensera henne för de skadade varorna.'],
  },
  {
    kind: 'verb',
    en: ['Assign', 'To give a specific task or resource.', 'We will ___ each guest a room.', 'The teacher will assign each group a different topic.'],
    sv: ['Tilldela', 'Att ge en särskild uppgift eller resurs.', 'Vi ska ___ varje gäst ett rum.', 'Läraren ska tilldela varje grupp ett eget ämne.'],
  },
  {
    kind: 'verb',
    en: ['Classify', 'To sort into categories.', 'Scientists can ___ rocks by origin.', 'Librarians classify books by subject.'],
    sv: ['Klassificera', 'Att dela in i kategorier.', 'Forskare kan ___ bergarter efter ursprung.', 'Bibliotekarier klassificerar böcker efter ämne.'],
  },
  {
    kind: 'noun',
    en: ['Failure', 'An unsuccessful attempt.', 'The experiment ended in ___.', 'The launch was a failure because the engine would not start.'],
    sv: ['Misslyckande', 'Ett försök som inte lyckas.', 'Experimentet slutade med ett ___.', 'Uppskjutningen blev ett misslyckande eftersom motorn inte startade.'],
  },
  {
    kind: 'adjective',
    en: ['Direct', 'Without intermediate steps.', 'We took a ___ route.', 'A direct train links the two cities.'],
    sv: ['Direkt', 'Utan mellansteg.', 'Vi tog en ___ väg.', 'Ett direkttåg ger en direkt förbindelse mellan städerna.'],
  },
  {
    kind: 'verb',
    en: ['Facilitate', 'To make easier.', 'Maps can ___ navigation.', 'Clear signs facilitate access to the building.'],
    sv: ['Underlätta', 'Att göra enklare.', 'Kartor kan ___ navigeringen.', 'Tydliga skyltar underlättar tillträdet till byggnaden.'],
  },
  {
    kind: 'verb',
    en: ['Convert', 'To change into another form.', 'Panels can ___ sunlight into electricity.', 'The plan would convert the warehouse into flats.'],
    sv: ['Omvandla', 'Att ge en annan form.', 'Paneler kan ___ solljus till el.', 'Förslaget går ut på att omvandla lagret till bostäder.'],
  },
  {
    kind: 'verb',
    en: ['Clarify', 'To make clearer.', 'Could you ___ the final rule?', 'Could you clarify who needs to sign the form?'],
    sv: ['Förtydliga', 'Att göra tydligare.', 'Kan du ___ den sista regeln?', 'Kan du förtydliga vem som behöver skriva under blanketten?'],
  },
  {
    kind: 'verb',
    en: ['Coordinate', 'To organise joint efforts.', 'We need to ___ the rescue efforts.', 'One person will coordinate all deliveries to the site.'],
    sv: ['Samordna', 'Att organisera gemensamma insatser.', 'Vi behöver ___ räddningsinsatserna.', 'En person ska samordna alla leveranser till byggplatsen.'],
  },
  {
    kind: 'adjective',
    en: ['Mutual', 'Felt by both sides.', 'The respect was ___.', 'The agreement was based on mutual trust.'],
    sv: ['Ömsesidig', 'Som båda parter känner.', 'Respekten var ___.', 'Avtalet byggde på ömsesidigt förtroende.'],
  },
  {
    kind: 'verb',
    en: ['Contain', 'To have inside.', 'These boxes may ___ glass.', 'That sauce may contain peanuts.'],
    sv: ['Innehålla', 'Att rymma inom sig.', 'Dessa lådor kan ___ glas.', 'Den såsen kan innehålla jordnötter.'],
  },
  {
    kind: 'verb',
    en: ['Appeal', 'To request a higher review of.', 'You may ___ the decision.', 'The tenant decided to appeal the ruling.'],
    sv: ['Överklaga', 'Att begära omprövning i högre instans av.', 'Du får ___ beslutet.', 'Hyresgästen valde att överklaga beslutet.'],
  },
  {
    kind: 'verb',
    en: ['Abolish', 'To officially put an end to.', 'They voted to ___ the tax.', 'The council voted to abolish the entrance fee.'],
    sv: ['Avskaffa', 'Att formellt göra slut på.', 'De röstade för att ___ skatten.', 'Fullmäktige röstade för att avskaffa inträdesavgiften.'],
  },
  {
    kind: 'adjective',
    en: ['Stable', 'Resistant to change.', 'The temperature stayed ___.', 'Prices remained stable throughout the winter.'],
    sv: ['Stabil', 'Som inte lätt förändras.', 'Temperaturen förblev ___.', 'Priserna förblev stabila hela vintern.'],
  },
  {
    kind: 'verb',
    en: ['Correct', 'To remove an error.', 'Please ___ the spelling mistake.', 'Please correct the date on the invitation.'],
    sv: ['Rätta', 'Att åtgärda ett fel.', 'Kan du ___ stavfelet?', 'Rätta gärna datumet på inbjudan.'],
  },
  {
    kind: 'noun',
    en: ['Curiosity', 'A desire to know more.', 'The map sparked my ___.', 'Her curiosity about insects led her to study biology.'],
    sv: ['Nyfikenhet', 'En lust att veta mer.', 'Kartan väckte min ___.', 'Hennes nyfikenhet på insekter fick henne att börja läsa biologi.'],
  },
  {
    kind: 'verb',
    en: ['Allocate', 'To divide resources.', 'We must ___ the funds fairly.', 'The organisers must allocate enough time for questions.'],
    sv: ['Fördela', 'Att dela upp resurser.', 'Vi måste ___ pengarna rättvist.', 'Arrangörerna måste fördela tiden så att det finns utrymme för frågor.'],
  },
  {
    kind: 'noun',
    en: ['Limit', 'A restriction on what is possible.', 'Time is our biggest ___.', 'The number of seats puts a limit on how many people we can invite.'],
    sv: ['Begränsning', 'Ett hinder för vad som är möjligt.', 'Tiden är vår största ___.', 'Antalet sittplatser sätter en begränsning för hur många vi kan bjuda.'],
  },
  {
    kind: 'adjective',
    en: ['Exclusive', 'Reserved for a select few.', 'They joined an ___ club.', 'The restaurant offers an exclusive event for members.'],
    sv: ['Exklusiv', 'Avsedd för ett fåtal.', 'De gick med i en ___ klubb.', 'Restaurangen ordnar ett exklusivt evenemang för medlemmarna.'],
  },
  {
    kind: 'verb',
    en: ['Prolong', 'To make last longer.', 'They agreed to ___ the truce.', 'One more round of talks could prolong the negotiations.'],
    sv: ['Förlänga', 'Att öka varaktigheten av.', 'De enades om att ___ vapenvilan.', 'Ytterligare ett möte kan förlänga förhandlingarna.'],
  },
  {
    kind: 'verb',
    en: ['Appoint', 'To select for a role.', 'We must ___ a chairperson.', 'The board will appoint a new director in June.'],
    sv: ['Utse', 'Att välja till en uppgift.', 'Vi måste ___ en ordförande.', 'Styrelsen ska utse en ny chef i juni.'],
  },
  {
    kind: 'verb',
    en: ['Compile', 'To collect into one document.', 'Please ___ a list of names.', 'She helped compile the exhibition catalogue.'],
    sv: ['Sammanställa', 'Att samla i ett dokument.', 'Kan du ___ en namnlista?', 'Hon hjälpte till att sammanställa utställningskatalogen.'],
  },
  {
    kind: 'adjective',
    en: ['Aware', 'Knowing about something.', 'He was ___ of the risk.', 'The drivers were aware that the bridge was closed.'],
    sv: ['Medveten', 'Som känner till något.', 'Han var ___ om risken.', 'Förarna var medvetna om att bron var avstängd.'],
  },
  {
    kind: 'adjective',
    en: ['Formal', 'Following official procedure.', 'She submitted a ___ request.', 'The complaint led to a formal investigation.'],
    sv: ['Formell', 'Som följer officiella regler.', 'Hon lämnade in en ___ begäran.', 'Klagomålet ledde till en formell utredning.'],
  },
  {
    kind: 'noun',
    en: ['Heritage', 'Traditions inherited from earlier generations.', 'The songs are part of our ___.', "The old buildings are part of the town's heritage."],
    sv: ['Kulturarv', 'Traditioner från tidigare generationer.', 'Sångerna är en del av vårt ___.', 'De gamla husen är en del av stadens kulturarv.'],
  },
  {
    kind: 'verb',
    en: ['Determine', 'To establish with certainty.', 'Tests will ___ the cause.', 'Samples from the site will help determine the age of the ruins.'],
    sv: ['Fastställa', 'Att avgöra med säkerhet.', 'Tester ska ___ orsaken.', 'Prover från platsen kan hjälpa oss att fastställa ruinernas ålder.'],
  },
  {
    kind: 'noun',
    en: ['Benefit', 'A positive effect.', 'The public gained little ___ from the reform.', 'A major benefit of the new path is safer access to the school.'],
    sv: ['Nytta', 'En positiv effekt.', 'Allmänheten hade liten ___ av reformen.', 'Den nya gångvägen gör stor nytta genom att göra skolvägen säkrare.'],
  },
  {
    kind: 'noun',
    en: ['Evidence', 'Facts supporting a claim.', 'We need more ___.', 'The photographs provided evidence of the damage.'],
    sv: ['Bevis', 'Fakta som styrker ett påstående.', 'Vi behöver fler ___.', 'Fotografierna var bevis för att skadan hade uppstått.'],
  },
  {
    kind: 'verb',
    en: ['Absorb', 'To take in a substance.', 'Sponges can ___ water.', 'The cloth will absorb the spilled milk.'],
    sv: ['Absorbera', 'Att ta upp ett ämne.', 'Svampar kan ___ vatten.', 'Trasans tyg kan absorbera den utspillda mjölken.'],
  },
  {
    kind: 'noun',
    en: ['Equality', 'Equal rights and opportunities.', 'They campaigned for greater ___.', 'The new policy aims to promote equality at work.'],
    sv: ['Jämlikhet', 'Lika rättigheter och möjligheter.', 'De kämpade för ökad ___.', 'Den nya policyn ska främja jämlikhet på arbetsplatsen.'],
  },
  {
    kind: 'noun',
    en: ['Agreement', 'A formal arrangement.', 'They signed an ___.', 'The agreement allows both clubs to use the hall.'],
    sv: ['Avtal', 'En formell överenskommelse.', 'De skrev under ett ___.', 'Avtalet ger båda föreningarna rätt att använda hallen.'],
  },
  {
    kind: 'verb',
    en: ['Assess', 'To evaluate carefully.', 'Experts will ___ the damage.', 'We asked a mechanic to assess the condition of the car.'],
    sv: ['Bedöma', 'Att värdera noggrant.', 'Experter ska ___ skadan.', 'Vi bad en mekaniker bedöma bilens skick.'],
  },
  {
    kind: 'adjective',
    en: ['Absent', 'Away from the expected place.', 'One student was ___.', 'Two members were absent from the meeting.'],
    sv: ['Frånvarande', 'Som inte är på plats.', 'En elev var ___.', 'Två medlemmar var frånvarande från mötet.'],
  },
  {
    kind: 'noun',
    en: ['Determination', 'A firm will to succeed.', 'Her ___ inspired us.', 'His determination helped him finish the course after his injury.'],
    sv: ['Beslutsamhet', 'En fast vilja att lyckas.', 'Hennes ___ inspirerade oss.', 'Hans beslutsamhet hjälpte honom att slutföra utbildningen efter skadan.'],
  },
  {
    kind: 'adjective',
    en: ['Ambitious', 'Aiming high.', 'The plan is ___.', 'The museum launched an ambitious renovation project.'],
    sv: ['Ambitiös', 'Som siktar högt.', 'Planen är ___.', 'Museet drog i gång ett ambitiöst renoveringsprojekt.'],
  },
  {
    kind: 'noun',
    en: ['Collaboration', 'Working together.', 'The research requires close ___.', 'The exhibition grew out of a collaboration between two museums.'],
    sv: ['Samarbete', 'Gemensamt arbete.', 'Forskningen kräver nära ___.', 'Utställningen växte fram ur ett samarbete mellan två museer.'],
  },
  {
    kind: 'verb',
    en: ['Comply with', 'To act according to.', 'All staff must ___ the rules.', 'The landlord must comply with the fire regulations.'],
    sv: ['Efterleva', 'Att handla i enlighet med.', 'All personal måste ___ reglerna.', 'Hyresvärden måste efterleva brandskyddsreglerna.'],
  },
  {
    kind: 'adjective',
    en: ['Impartial', 'Favouring neither side.', 'A judge must be ___.', 'An impartial observer reviewed the election results.'],
    sv: ['Opartisk', 'Som inte gynnar någondera sidan.', 'En domare måste vara ___.', 'En opartisk observatör granskade valresultatet.'],
  },
  {
    kind: 'noun',
    en: ['Controversy', 'A public disagreement.', 'The proposal sparked a ___.', 'The decision to sell the park caused controversy.'],
    sv: ['Kontrovers', 'En offentlig tvist.', 'Förslaget väckte en ___.', 'Beslutet att sälja parken väckte kontrovers.'],
  },
  {
    kind: 'adjective',
    en: ['Clear', 'Easy to understand.', 'The explanation was ___.', 'Each map comes with clear instructions.'],
    sv: ['Tydlig', 'Lätt att förstå.', 'Förklaringen var ___.', 'Varje karta kommer med tydliga anvisningar.'],
  },
  {
    kind: 'noun',
    en: ['Exception', 'A case outside the rule.', 'They made one ___.', 'Everyone must pay, with the exception of children under five.'],
    sv: ['Undantag', 'Ett fall som faller utanför regeln.', 'De gjorde ett ___.', 'Alla måste betala, med undantag för barn under fem år.'],
  },
  {
    kind: 'verb',
    en: ['Disseminate', 'To share widely.', 'Libraries help ___ knowledge.', 'The association uses newsletters to disseminate research findings.'],
    sv: ['Sprida', 'Att föra ut till många.', 'Bibliotek hjälper till att ___ kunskap.', 'Föreningen använder nyhetsbrev för att sprida forskningsresultat.'],
  },
  {
    kind: 'verb',
    en: ['Hamper', 'To make more difficult.', 'Snow may ___ the search.', 'A lack of staff could hamper the investigation.'],
    sv: ['Försvåra', 'Att göra svårare.', 'Snö kan ___ sökandet.', 'Personalbristen kan försvåra utredningen.'],
  },
  {
    kind: 'noun',
    en: ['Ancestor', 'A male relative from an earlier generation.', 'My ___ lived here in 1750.', 'An ancestor of mine worked on this farm.'],
    sv: ['Förfader', 'En manlig släkting från en tidigare generation.', 'Min ___ bodde här år 1750.', 'En av mina förfäder arbetade på den här gården.'],
  },
  {
    kind: 'verb',
    en: ['Demonstrate', 'To show how something works.', 'She will ___ the technique.', 'The instructor will demonstrate how to sharpen the knife.'],
    sv: ['Demonstrera', 'Att visa hur något fungerar.', 'Hon ska ___ tekniken.', 'Instruktören ska demonstrera hur kniven slipas.'],
  },
  {
    kind: 'noun',
    en: ['Capacity', 'The maximum amount something can hold.', 'The tank has a ___ of ten litres.', 'The hall has a capacity of two hundred people.'],
    sv: ['Kapacitet', 'Den största mängd något kan rymma.', 'Tanken har en ___ på tio liter.', 'Salen har kapacitet för tvåhundra personer.'],
  },
  {
    kind: 'adjective',
    en: ['Acute', 'Requiring immediate action.', 'The crisis became ___.', 'The town is facing an acute shortage of drinking water.'],
    sv: ['Akut', 'Som kräver omedelbar handling.', 'Krisen blev ___.', 'Staden står inför akut brist på dricksvatten.'],
  },
  {
    kind: 'noun',
    en: ['Estimate', 'An approximate calculation.', 'We made a rough ___.', 'The builder gave us an estimate of the cost.'],
    sv: ['Uppskattning', 'En ungefärlig beräkning.', 'Vi gjorde en grov ___.', 'Byggaren gav oss en uppskattning av kostnaden.'],
  },
  {
    kind: 'noun',
    en: ['Foundation', 'A supporting base.', 'Trust is a solid ___.', 'The early experiments laid the foundation for later research.'],
    sv: ['Grund', 'Ett bärande underlag.', 'Tillit är en stabil ___.', 'De tidiga försöken lade grunden för senare forskning.'],
  },
  {
    kind: 'noun',
    en: ['Compromise', 'A solution involving mutual concessions.', 'They reached a ___.', 'Sharing the hall on alternate days was a sensible compromise.'],
    sv: ['Kompromiss', 'En lösning där båda sidor ger efter.', 'De enades om en ___.', 'Att turas om att använda salen varannan dag var en rimlig kompromiss.'],
  },
  {
    kind: 'noun',
    en: ['Anxiety', 'A feeling of unease about the future.', 'Uncertainty can cause ___.', 'He felt anxiety while waiting for the results.'],
    sv: ['Oro', 'En känsla av obehag inför framtiden.', 'Ovisshet kan skapa ___.', 'Han kände oro medan han väntade på resultatet.'],
  },
  {
    kind: 'verb',
    en: ['Exacerbate', 'To make worse.', 'Stress can ___ the symptoms.', 'A dry spell could exacerbate the water shortage.'],
    sv: ['Förvärra', 'Att göra värre.', 'Stress kan ___ symtomen.', 'En torrperiod kan förvärra vattenbristen.'],
  },
  {
    kind: 'adjective',
    en: ['Identical', 'Exactly the same.', 'The copy is ___ to the original.', 'The keys looked identical, but only one worked.'],
    sv: ['Identisk', 'Helt likadan.', 'Kopian är ___ med originalet.', 'Nycklarna såg identiska ut, men bara en fungerade.'],
  },
  {
    kind: 'noun',
    en: ['Income', 'Money received regularly.', 'Rent takes half my ___.', 'She earns extra income by repairing bicycles.'],
    sv: ['Inkomst', 'Pengar som kommer in regelbundet.', 'Hyran tar halva min ___.', 'Hon får en extra inkomst genom att laga cyklar.'],
  },
  {
    kind: 'verb',
    en: ['Challenge', 'To test the limits of.', 'The puzzle will ___ your logical thinking.', 'The advanced course will challenge even experienced swimmers.'],
    sv: ['Utmana', 'Att pröva gränserna för.', 'Gåtan kommer att ___ ditt logiska tänkande.', 'Fortsättningskursen kommer att utmana även erfarna simmare.'],
  },
  {
    kind: 'adjective',
    en: ['Scarce', 'In short supply.', 'Water is a ___ resource.', 'Food was scarce after the long winter.'],
    sv: ['Knapp', 'Som det finns lite av.', 'Vatten är en ___ resurs.', 'Tillgången på mat var knapp efter den långa vintern.'],
  },
  {
    kind: 'adjective',
    en: ['Immediate', 'Without delay.', 'The response was ___.', 'The nurse said the wound needed immediate treatment.'],
    sv: ['Omedelbar', 'Utan dröjsmål.', 'Reaktionen var ___.', 'Sjuksköterskan sa att såret behövde omedelbar behandling.'],
  },
  {
    kind: 'adjective',
    en: ['Domestic', 'From within the country.', 'Demand for ___ production rose.', 'The company buys most of its wool from domestic producers.'],
    sv: ['Inhemsk', 'Från det egna landet.', 'Efterfrågan på ___ produktion ökade.', 'Företaget köper det mesta av sin ull från inhemska producenter.'],
  },
  {
    kind: 'verb',
    en: ['Attach', 'To fasten in place.', 'Use tape to ___ the label.', 'Attach the shelf to the wall with two brackets.'],
    sv: ['Fästa', 'Att sätta fast.', 'Använd tejp för att ___ etiketten.', 'Fäst hyllan i väggen med två konsoler.'],
  },
  {
    kind: 'adjective',
    en: ['Legitimate', 'Rightful or justified.', 'Her concern was ___.', 'The neighbours had a legitimate reason to question the permit.'],
    sv: ['Legitim', 'Berättigad.', 'Hennes oro var ___.', 'De boende hade ett legitimt skäl att ifrågasätta tillståndet.'],
  },
  {
    kind: 'noun',
    en: ['Emphasis', 'Special importance given to something.', 'The course places ___ on pronunciation.', 'The programme puts particular emphasis on practical training.'],
    sv: ['Tonvikt', 'Särskild vikt vid något.', 'Kursen lägger ___ på uttal.', 'Programmet lägger särskild tonvikt vid praktisk utbildning.'],
  },
  {
    kind: 'verb',
    en: ['Confront', 'To face directly.', 'She decided to ___ her rival.', 'He decided to confront his colleague about the missing money.'],
    sv: ['Konfrontera', 'Att möta direkt.', 'Hon bestämde sig för att ___ sin rival.', 'Han valde att konfrontera sin kollega om de försvunna pengarna.'],
  },
  {
    kind: 'noun',
    en: ['Effort', 'Work requiring energy.', 'The climb took considerable ___.', 'It took a lot of effort to push the boat back into the water.'],
    sv: ['Ansträngning', 'Arbete som kräver kraft.', 'Klättringen krävde stor ___.', 'Det krävdes stor ansträngning för att skjuta ut båten i vattnet igen.'],
  },
  {
    kind: 'verb',
    en: ['Detect', 'To notice something hidden.', 'Sensors can ___ smoke.', 'The tests can detect small traces of lead.'],
    sv: ['Upptäcka', 'Att lägga märke till något dolt.', 'Sensorer kan ___ rök.', 'Testerna kan upptäcka små spår av bly.'],
  },
  {
    kind: 'adjective',
    en: ['Flexible', 'Able to adapt.', 'Our team is ___.', 'We need a flexible schedule during the holidays.'],
    sv: ['Flexibel', 'Som kan anpassa sig.', 'Vår grupp är ___.', 'Vi behöver ett flexibelt schema under lovet.'],
  },
  {
    kind: 'adjective',
    en: ['Accurate', 'Free from errors.', 'The translation was ___.', 'The map gives an accurate picture of the coastline.'],
    sv: ['Korrekt', 'Fri från fel.', 'Översättningen var ___.', 'Kartan ger en korrekt bild av kustlinjen.'],
  },
  {
    kind: 'adjective',
    en: ['Inevitable', 'Impossible to prevent.', 'The collision was ___.', 'Once the dam failed, flooding downstream was inevitable.'],
    sv: ['Oundviklig', 'Omöjlig att förhindra.', 'Kollisionen var ___.', 'När dammen brast blev översvämningen nedströms oundviklig.'],
  },
  {
    kind: 'adjective',
    en: ['Constructive', 'Helping to improve something.', 'The criticism was ___.', 'Her feedback was constructive and gave us a way forward.'],
    sv: ['Konstruktiv', 'Som bidrar till förbättring.', 'Kritiken var ___.', 'Hennes återkoppling var konstruktiv och hjälpte oss att gå vidare.'],
  },
  {
    kind: 'verb',
    en: ['Deny', 'To say something is untrue.', 'He continued to ___ the rumours.', 'The company continued to deny the allegation.'],
    sv: ['Förneka', 'Att säga att något är osant.', 'Han fortsatte att ___ ryktena.', 'Företaget fortsatte att förneka anklagelsen.'],
  },
  {
    kind: 'noun',
    en: ['Boundary', 'A line separating areas.', 'The river forms a natural ___.', 'A stone wall marks the boundary between the gardens.'],
    sv: ['Gräns', 'En linje som skiljer områden åt.', 'Floden bildar en naturlig ___.', 'En stenmur markerar gränsen mellan trädgårdarna.'],
  },
  {
    kind: 'adjective',
    en: ['Affordable', 'Within financial reach.', 'The rent is ___ for students.', 'The town needs more affordable housing.'],
    sv: ['Överkomlig', 'Som man har råd med.', 'Hyran är ___ för studenter.', 'Staden behöver fler bostäder till överkomliga priser.'],
  },
  {
    kind: 'verb',
    en: ['Obtain', 'To get from a source.', 'First ___ written consent.', 'The researchers must obtain permission before opening the archive.'],
    sv: ['Inhämta', 'Att skaffa från en källa.', 'Börja med att ___ skriftligt samtycke.', 'Forskarna måste inhämta tillstånd innan de öppnar arkivet.'],
  },
  {
    kind: 'verb',
    en: ['Retain', 'To keep possession of.', 'You may ___ the original.', 'Retain the receipt in case you need to return the coat.'],
    sv: ['Behålla', 'Att ha kvar.', 'Du får ___ originalet.', 'Behåll kvittot om du behöver lämna tillbaka kappan.'],
  },
  {
    kind: 'verb',
    en: ['Mitigate', 'To make less severe.', 'Trees can ___ the effects of heat.', 'Better drainage could mitigate the effects of heavy rain.'],
    sv: ['Mildra', 'Att göra mindre allvarlig.', 'Träd kan ___ effekterna av värme.', 'Bättre dränering kan mildra följderna av kraftiga regn.'],
  },
  {
    kind: 'noun',
    en: ['Destination', 'The place a traveller is heading for.', 'Rome was our final ___.', 'The island became a popular destination for hikers.'],
    sv: ['Resmål', 'Platsen som en resenär är på väg till.', 'Rom var vårt sista ___.', 'Ön blev ett populärt resmål för vandrare.'],
  },
];
