import type { Language } from './content';

type Translation = [term: string, definition: string, context: string];
export type PracticePair = Record<Language, Translation>;

// Each list is keyed by the language of the original practice catalog.
export const practiceTranslations: Record<Language, PracticePair[]> = {
  en: [
    {
      en: ['Unfounded', 'Lacking evidence.', 'The accusation was ___ because no evidence supported it.'],
      sv: ['Ogrundad', 'Utan stöd i fakta.', 'Anklagelsen var ___ eftersom det saknades bevis.'],
    },
    {
      en: ['Predicament', 'A difficult situation.', 'We found ourselves in a ___.'],
      sv: ['Knipa', 'En besvärlig situation.', 'Vi hamnade i en ___.'],
    },
    {
      en: ['Assertion', 'A statement presented as true.', 'The witness made a surprising ___.'],
      sv: ['Utsaga', 'Ett påstående som framförs som sant.', 'Vittnet kom med en överraskande ___.'],
    },
    {
      en: ['Nuance', 'A subtle difference in meaning.', 'The translation lost an important ___.'],
      sv: ['Nyans', 'En liten betydelseskillnad.', 'Översättningen missade en viktig ___.'],
    },
    {
      en: ['Implication', 'A meaning suggested indirectly.', 'The remark had an unstated ___.'],
      sv: ['Underförstådd betydelse', 'En innebörd som antyds.', 'Kommentaren hade en ___.'],
    },
    {
      en: ['Dispel', 'To make something disappear.', 'The sun began to ___ the mist.'],
      sv: ['Skingra', 'Att få något att försvinna.', 'Solen började ___ dimman.'],
    },
    {
      en: ['Bolster', 'To give extra support to.', 'New evidence could ___ the argument.'],
      sv: ['Stärka', 'Att ge ytterligare stöd åt.', 'Nya bevis kan ___ argumentet.'],
    },
    {
      en: ['Discern', 'To perceive something faint.', 'We could barely ___ the coast.'],
      sv: ['Skönja', 'Att svagt kunna urskilja något.', 'Vi kunde knappt ___ kusten.'],
    },
    {
      en: ['Gauge', 'To estimate roughly.', 'It was hard to ___ the distance.'],
      sv: ['Uppskatta', 'Att bedöma ungefärligt.', 'Det var svårt att ___ avståndet.'],
    },
    {
      en: ['Refine', 'To improve through small changes.', 'The team continued to ___ the design.'],
      sv: ['Förfina', 'Att förbättra genom små ändringar.', 'Gruppen fortsatte att ___ utformningen.'],
    },
    {
      en: ['Misconception', 'A mistaken belief.', 'The teacher corrected a common ___.'],
      sv: ['Missuppfattning', 'En felaktig föreställning.', 'Läraren rättade till en vanlig ___.'],
    },
    {
      en: ['Rationale', 'The reasoning behind a decision.', 'The board provided a clear ___.'],
      sv: ['Motivering', 'Skälen bakom ett beslut.', 'Styrelsen gav en tydlig ___.'],
    },
    {
      en: ['Threshold', 'A level at which something begins.', 'The alarm sounds when the temperature crosses a preset ___.'],
      sv: ['Tröskel', 'En nivå där något börjar.', 'Larmet går när temperaturen passerar en förinställd ___.'],
    },
    {
      en: ['Methodical', 'Following an orderly procedure.', 'Her approach was ___.'],
      sv: ['Metodisk', 'Som följer en bestämd arbetsgång.', 'Hennes arbetsgång var ___.'],
    },
    {
      en: ['Tentative', 'Expressing uncertainty.', 'She offered a ___ explanation.'],
      sv: ['Försiktig', 'Som uttrycker osäkerhet.', 'Hon gav en ___ förklaring.'],
    },
    {
      en: ['Transparent', 'Easy for outsiders to examine.', 'The process must be ___.'],
      sv: ['Öppen', 'Som utomstående kan granska.', 'Processen måste vara ___.'],
    },
    {
      en: ['Viable', 'Able to survive over time.', 'The colony proved ___.'],
      sv: ['Livskraftig', 'Som kan överleva på sikt.', 'Kolonin visade sig vara ___.'],
    },
    {
      en: ['Disclose', 'To reveal previously private information.', 'She refused to ___ the source.'],
      sv: ['Avslöja', 'Att röja tidigare hemliga uppgifter.', 'Hon vägrade ___ källan.'],
    },
    {
      en: ['Elaborate', 'To explain in more detail.', 'Could you ___ on your proposal?'],
      sv: ['Utveckla', 'Att förklara mer utförligt.', 'Kan du ___ ditt förslag?'],
    },
    {
      en: ['Benchmark', 'A standard for comparison.', 'The first result became our ___.'],
      sv: ['Riktmärke', 'En måttstock för jämförelser.', 'Det första resultatet blev vårt ___.'],
    },
    {
      en: ['Rigour', 'Strict precision in reasoning.', 'The proof lacked mathematical ___.'],
      sv: ['Stringens', 'Strikt noggrannhet i resonemang.', 'Beviset saknade matematisk ___.'],
    },
    {
      en: ['Salient', 'Especially noticeable.', 'Cost was a ___ issue.'],
      sv: ['Framträdande', 'Som märks särskilt tydligt.', 'Kostnaden var en ___ fråga.'],
    },
    {
      en: ['Sceptical', 'Inclined to doubt.', 'The editor remained ___.'],
      sv: ['Skeptisk', 'Benägen att tvivla.', 'Redaktören förblev ___.'],
    },
    {
      en: ['Sporadic', 'Occurring at irregular intervals.', 'Contact was ___.'],
      sv: ['Sporadisk', 'Som förekommer då och då.', 'Kontakten var ___.'],
    },
    {
      en: ['Discretion', 'Freedom to decide.', 'The director has full ___ over spending.'],
      sv: ['Bestämmanderätt', 'Frihet att fatta beslut.', 'Chefen har full ___ över utgifterna.'],
    },
    {
      en: ['Superfluous', 'More than is needed.', 'A second copy was ___.'],
      sv: ['Överflödig', 'Som inte behövs.', 'En andra kopia var ___.'],
    },
    {
      en: ['Inconsequential', 'Having no important effect.', 'The discrepancy was ___.'],
      sv: ['Betydelselös', 'Utan nämnvärd inverkan.', 'Avvikelsen var ___.'],
    },
    {
      en: ['Inadvertent', 'Done by accident.', 'The omission was ___.'],
      sv: ['Oavsiktlig', 'Som sker av misstag.', 'Utelämningen var ___.'],
    },
    {
      en: ['Scrupulous', 'Extremely careful about doing things properly.', 'The auditor was ___.'],
      sv: ['Samvetsgrann', 'Mycket noga med att göra rätt.', 'Revisorn var ___.'],
    },
    {
      en: ['Elicit', 'To draw out a response.', 'The question failed to ___ a response.'],
      sv: ['Framkalla', 'Att få fram en reaktion.', 'Frågan lyckades inte ___ någon reaktion.'],
    },
    {
      en: ['Illicit', 'Forbidden by law.', 'The trade was ___.'],
      sv: ['Olaglig', 'Förbjuden enligt lag.', 'Handeln var ___.'],
    },
    {
      en: ['Conflate', 'To treat different things as identical.', 'Do not ___ price and value.'],
      sv: ['Sammanblanda', 'Att behandla olika saker som samma sak.', 'Man bör inte ___ pris och värde.'],
    },
    {
      en: ['Contingency', 'A possible unexpected event.', 'We planned for every ___.'],
      sv: ['Oförutsedd händelse', 'Något oväntat som kan inträffa.', 'Vi planerade för varje ___.'],
    },
    {
      en: ['Abate', 'To become less intense.', 'The wind began to ___.'],
      sv: ['Avta', 'Att minska i styrka.', 'Vinden började ___.'],
    },
    {
      en: ['Allude', 'To refer indirectly.', 'The title may ___ to a myth.'],
      sv: ['Anspela', 'Att syfta på något indirekt.', 'Titeln kan ___ på en myt.'],
    },
    {
      en: ['Arbitrate', 'To settle a dispute as a neutral party.', 'They asked a lawyer to ___ in the dispute.'],
      sv: ['Agera skiljedomare', 'Att avgöra en tvist som opartisk part.', 'De bad en jurist att ___ i tvisten.'],
    },
    {
      en: ['Ascertain', 'To establish a fact with certainty.', 'We must ___ who signed.'],
      sv: ['Ta reda på', 'Att skaffa säker kunskap om något.', 'Vi måste ___ vem som skrev under.'],
    },
    {
      en: ['Encroach', 'To intrude on another’s rights.', 'The policy may ___ on privacy.'],
      sv: ['Inkräkta', 'Att göra intrång i någon annans rättigheter.', 'Policyn kan ___ på privatlivet.'],
    },
    {
      en: ['Expedite', 'To make a process faster.', 'Can we ___ delivery?'],
      sv: ['Snabba på', 'Att få en process att gå fortare.', 'Kan vi ___ leveransen?'],
    },
    {
      en: ['Preclude', 'To make impossible.', 'The rules are deemed to ___ all exceptions.'],
      sv: ['Utesluta', 'Att göra omöjligt.', 'Reglerna anses ___ alla undantag.'],
    },
    {
      en: ['Recant', 'To withdraw a public statement.', 'He refused to ___ his testimony.'],
      sv: ['Ta tillbaka', 'Att återkalla ett offentligt uttalande.', 'Han vägrade ___ sitt vittnesmål.'],
    },
    {
      en: ['Redress', 'To remedy a wrong.', 'We must ___ this injustice.'],
      sv: ['Gottgöra', 'Att rätta till en oförrätt.', 'Vi måste ___ denna orättvisa.'],
    },
    {
      en: ['Rescind', 'To cancel formally.', 'They voted to ___ the decision.'],
      sv: ['Upphäva', 'Att formellt sätta ur kraft.', 'De röstade för att ___ beslutet.'],
    },
    {
      en: ['Conundrum', 'A puzzling problem.', 'The missing key presented a ___.'],
      sv: ['Gåta', 'Ett svårlöst problem.', 'Den försvunna nyckeln var en ___.'],
    },
    {
      en: ['Deference', 'Respectful regard for another.', 'They treated the elder with ___.'],
      sv: ['Vördnad', 'Djup respekt för någon.', 'De behandlade den äldre med ___.'],
    },
    {
      en: ['Fallacy', 'An error in reasoning.', 'His argument contained a logical ___.'],
      sv: ['Felslut', 'Ett fel i ett resonemang.', 'Hans argument innehöll ett logiskt ___.'],
    },
    {
      en: ['Impasse', 'A situation where progress stops.', 'The talks reached an ___.'],
      sv: ['Dödläge', 'Ett läge där ingen kommer vidare.', 'Samtalen hamnade i ett ___.'],
    },
    {
      en: ['Repercussion', 'An indirect consequence.', 'The shortage was an unexpected ___ of the strike.'],
      sv: ['Följdverkan', 'En indirekt konsekvens.', 'Bristen var en oväntad ___ av strejken.'],
    },
    {
      en: ['Tenet', 'A central principle of a belief system.', 'Equality is a central ___ of the movement.'],
      sv: ['Grundsats', 'En central princip i en lära.', 'Jämlikhet är en central ___ inom rörelsen.'],
    },
    {
      en: ['Cogent', 'Persuasive through sound reasoning.', 'She gave a ___ analysis.'],
      sv: ['Övertygande', 'Som övertygar genom goda skäl.', 'Hon gav en ___ analys.'],
    },
    {
      en: ['Intrinsic', 'Belonging to the nature of something.', 'The material has an ___ strength.'],
      sv: ['Inneboende', 'Som hör till något i sig.', 'Materialet har en ___ styrka.'],
    },
    {
      en: ['Nominal', 'Existing in name only.', 'His authority was purely ___ because the board made every decision.'],
      sv: ['Nominell', 'Som bara finns till namnet.', 'Hans makt var rent ___ eftersom styrelsen fattade alla beslut.'],
    },
    {
      en: ['Opaque', 'Blocking the passage of light.', 'The liquid was ___.'],
      sv: ['Ogenomskinlig', 'Som inte släpper igenom ljus.', 'Vätskan var ___.'],
    },
    {
      en: ['Acquiesce', 'To accept without protest.', 'She refused to ___ in the decision.'],
      sv: ['Finna sig', 'Att godta utan protest.', 'Hon vägrade ___ i beslutet.'],
    },
    {
      en: ['Adjudicate', 'To decide a dispute officially.', 'The court will ___ the dispute.'],
      sv: ['Avgöra', 'Att fatta ett formellt beslut i en tvist.', 'Domstolen ska ___ tvisten.'],
    },
    {
      en: ['Juxtapose', 'To place side by side for comparison.', 'Which images should we ___?'],
      sv: ['Ställa bredvid varandra', 'Att placera sida vid sida för jämförelse.', 'Vilka bilder ska vi ___?'],
    },
    {
      en: ['Relegate', 'To move to a less important position.', 'Editors may ___ the story to the last page.'],
      sv: ['Förpassa', 'Att flytta till en undanskymd plats.', 'Redaktörer kan ___ nyheten till sista sidan.'],
    },
    {
      en: ['Acumen', 'Sharp practical judgement.', 'The negotiator showed great ___.'],
      sv: ['Skarpsinne', 'Förmåga att snabbt bedöma en situation.', 'Förhandlaren visade stort ___.'],
    },
    {
      en: ['Corollary', 'A conclusion following directly from another result.', 'The theorem has a useful ___.'],
      sv: ['Följdsats', 'En slutsats som följer direkt av ett annat resultat.', 'Satsen har en användbar ___.'],
    },
    {
      en: ['Dissonance', 'A clash between musical tones.', 'The chord introduced a sharp ___.'],
      sv: ['Dissonans', 'En samklang som skapar spänning.', 'Ackordet skapade en skarp ___.'],
    },
    {
      en: ['Hegemony', 'Dominance over other groups.', 'The empire sought regional ___.'],
      sv: ['Hegemoni', 'Herravälde över andra grupper.', 'Imperiet eftersträvade regional ___.'],
    },
    {
      en: ['Heuristic', 'A practical shortcut for solving problems.', 'We used a simple ___ to estimate costs.'],
      sv: ['Tumregel', 'En enkel praktisk regel för problemlösning.', 'Vi använde en enkel ___ för att uppskatta kostnaderna.'],
    },
    {
      en: ['Immutable', 'Unable to change.', 'The rule seemed ___.'],
      sv: ['Oföränderlig', 'Som inte kan ändras.', 'Regeln verkade ___.'],
    },
    {
      en: ['Salutary', 'Beneficial as a lesson.', 'The defeat was a ___ lesson.'],
      sv: ['Nyttig', 'Som ger en värdefull lärdom.', 'Förlusten blev en ___ läxa.'],
    },
    {
      en: ['Tenuous', 'Poorly supported by evidence.', 'The link was ___.'],
      sv: ['Svag', 'Med bristfälligt stöd i fakta.', 'Kopplingen var ___.'],
    },
    {
      en: ['Obviate', 'To remove a need.', 'A timer can ___ the need for reminders.'],
      sv: ['Undanröja', 'Att få ett behov att försvinna.', 'En timer kan ___ behovet av påminnelser.'],
    },
    {
      en: ['Equivocate', 'To avoid a clear answer.', 'The minister continued to ___.'],
      sv: ['Svara undvikande', 'Att undvika ett tydligt besked.', 'Ministern fortsatte att ___.'],
    },
    {
      en: ['Repudiate', 'To reject publicly.', 'The party voted to ___ the statement.'],
      sv: ['Ta avstånd från', 'Att offentligt förkasta.', 'Partiet röstade för att ___ uttalandet.'],
    },
    {
      en: ['Provenance', 'The origin and ownership history of an object.', 'The museum checked the painting’s ___.'],
      sv: ['Proveniens', 'Ett föremåls ursprung och ägarhistoria.', 'Museet kontrollerade tavlans ___.'],
    },
    {
      en: ['Intransigence', 'Refusal to compromise.', 'Their ___ stalled the talks.'],
      sv: ['Omedgörlighet', 'Vägran att kompromissa.', 'Deras ___ stoppade samtalen.'],
    },
    {
      en: ['Vicissitude', 'A change in fortune.', 'The sudden loss was another ___ of life.'],
      sv: ['Omskiftning', 'En förändring i livets villkor.', 'Den plötsliga förlusten var ännu en ___ i livet.'],
    },
    {
      en: ['Perfunctory', 'Done with little care or interest.', 'The inspection was ___.'],
      sv: ['Slentrianmässig', 'Utförd utan större omsorg eller intresse.', 'Inspektionen var ___.'],
    },
    {
      en: ['Inchoate', 'Only partly formed.', 'The idea was still ___.'],
      sv: ['Outvecklad', 'Som ännu inte fått fast form.', 'Idén var ännu ___.'],
    },
    {
      en: ['Recalcitrant', 'Resisting instructions.', 'The pupil remained ___.'],
      sv: ['Motsträvig', 'Som motsätter sig anvisningar.', 'Eleven förblev ___.'],
    },
    {
      en: ['Disinterested', 'Free from personal interest.', 'The judge must be ___ and have no stake in the outcome.'],
      sv: ['Opartisk', 'Fri från egenintresse.', 'Domaren måste vara ___ och sakna eget intresse i utgången.'],
    },
    {
      en: ['Uninterested', 'Feeling no curiosity.', 'The listener seemed ___.'],
      sv: ['Ointresserad', 'Utan intresse.', 'Lyssnaren verkade ___.'],
    },
    {
      en: ['Desultory', 'Lacking a clear direction.', 'The discussion was ___.'],
      sv: ['Planlös', 'Utan tydlig riktning.', 'Diskussionen var ___.'],
    },
    {
      en: ['Attenuate', 'To reduce intensity.', 'Foam can ___ the sound.'],
      sv: ['Dämpa', 'Att minska styrkan hos något.', 'Skum kan ___ ljudet.'],
    },
    {
      en: ['Equanimity', 'Calmness under pressure.', 'She met the crisis with ___.'],
      sv: ['Sinnesro', 'Lugn under press.', 'Hon mötte krisen med ___.'],
    },
    {
      en: ['Abrogate', 'To abolish an agreement formally.', 'They voted to ___ the treaty.'],
      sv: ['Upphäva', 'Att formellt sätta ett avtal ur kraft.', 'De röstade för att ___ fördraget.'],
    },
    {
      en: ['Adumbrate', 'To outline briefly.', 'The report will ___ the plan.'],
      sv: ['Skissera', 'Att beskriva i stora drag.', 'Rapporten ska ___ planen.'],
    },
    {
      en: ['Contemn', 'To regard with contempt.', 'They came to ___ his cowardice.'],
      sv: ['Förakta', 'Att se ner på.', 'De började ___ hans feghet.'],
    },
    {
      en: ['Decry', 'To criticise publicly.', 'Residents gathered to ___ the violence.'],
      sv: ['Fördöma', 'Att offentligt rikta skarp kritik mot.', 'Invånarna samlades för att ___ våldet.'],
    },
    {
      en: ['Enjoin', 'To order someone formally.', 'The court may ___ the owner to pay.'],
      sv: ['Ålägga', 'Att formellt kräva något av någon.', 'Domstolen kan ___ ägaren att betala.'],
    },
    {
      en: ['Excoriate', 'To criticise severely.', 'Critics began to ___ the film.'],
      sv: ['Såga', 'Att kritisera mycket hårt.', 'Kritikerna började ___ filmen.'],
    },
    {
      en: ['Exculpate', 'To clear of blame.', 'New evidence could ___ the accused.'],
      sv: ['Fria', 'Att befria från skuld.', 'Nya bevis kan ___ den åtalade.'],
    },
    {
      en: ['Mollify', 'To ease someone’s anger.', 'She tried to ___ the angry crowd.'],
      sv: ['Lugna', 'Att mildra någons ilska.', 'Hon försökte ___ den arga folkmassan.'],
    },
    {
      en: ['Ossify', 'To become rigid and resistant to change.', 'Institutions can ___ over time.'],
      sv: ['Förstelnas', 'Att bli stel och svår att förändra.', 'Institutioner kan ___ med tiden.'],
    },
    {
      en: ['Palliate', 'To ease symptoms without curing the cause.', 'The treatment can ___ the symptoms.'],
      sv: ['Lindra', 'Att mildra symtom utan att bota orsaken.', 'Behandlingen kan ___ symtomen.'],
    },
    {
      en: ['Perambulate', 'To walk around a place.', 'We decided to ___ the gardens.'],
      sv: ['Promenera genom', 'Att gå omkring på en plats.', 'Vi beslöt att ___ trädgårdarna.'],
    },
    {
      en: ['Propitiate', 'To seek favour by appeasing.', 'They offered gifts to ___ the gods.'],
      sv: ['Blidka', 'Att vinna välvilja genom att stilla vrede.', 'De gav gåvor för att ___ gudarna.'],
    },
    {
      en: ['Anomie', 'A breakdown of social norms.', 'The sociologist studied urban ___.'],
      sv: ['Normlöshet', 'Ett sammanbrott för sociala normer.', 'Sociologen studerade ___ i städer.'],
    },
    {
      en: ['Apotheosis', 'The highest point of development.', 'The finale was the ___ of her career.'],
      sv: ['Höjdpunkt', 'Det högsta stadiet i en utveckling.', 'Finalen blev en ___ i hennes karriär.'],
    },
    {
      en: ['Exegesis', 'A detailed interpretation of a text.', 'The scholar published an ___ of the passage.'],
      sv: ['Textutläggning', 'En utförlig tolkning av en text.', 'Forskaren publicerade en ___ av avsnittet.'],
    },
    {
      en: ['Palimpsest', 'A manuscript written over erased text.', 'Faint letters revealed a ___.'],
      sv: ['Palimpsest', 'En handskrift med ny text över en bortskrapad äldre text.', 'Svaga bokstäver avslöjade en ___.'],
    },
    {
      en: ['Synecdoche', 'A figure of speech using a part for the whole.', 'Using “hands” for workers is an example of ___.'],
      sv: ['Synekdoke', 'En stilfigur där en del betecknar helheten.', 'Att kalla arbetare för ”händer” är ett exempel på ___.'],
    },
    {
      en: ['Cenotaph', 'A memorial tomb without a body.', 'The town erected a ___ for the missing sailors.'],
      sv: ['Kenotaf', 'En tom grav som minnesmärke.', 'Staden reste en ___ över de saknade sjömännen.'],
    },
    {
      en: ['Antediluvian', 'Extremely outdated.', 'Their equipment seemed ___.'],
      sv: ['Gammalmodig', 'Mycket föråldrad.', 'Deras utrustning verkade ___.'],
    },
    {
      en: ['Chthonic', 'Relating to the mythical underworld.', 'The myth describes a ___ deity.'],
      sv: ['Underjordisk', 'Som hör till den mytiska underjorden.', 'Myten beskriver en ___ gudom.'],
    },
    {
      en: ['Contumacious', 'Wilfully defying authority.', 'The witness remained ___.'],
      sv: ['Trotsig', 'Som medvetet trotsar auktoriteter.', 'Den som vittnade förblev ___.'],
    },
    {
      en: ['Pellucid', 'Exceptionally clear.', 'The liquid was ___.'],
      sv: ['Kristallklar', 'Ovanligt klar.', 'Vätskan var ___.'],
    },
    {
      en: ['Recondite', 'Difficult for nonexperts to understand.', 'The theory seemed ___.'],
      sv: ['Svårbegriplig', 'Svår att förstå för den oinvigde.', 'Teorin verkade ___.'],
    },
    {
      en: ['Abjure', 'To renounce solemnly.', 'He had to ___ his former allegiance.'],
      sv: ['Avsvärja sig', 'Att högtidligt ta avstånd från.', 'Han fick ___ sin tidigare trohet.'],
    },
    {
      en: ['Accrete', 'To build up in layers.', 'Minerals can ___ slowly on the walls.'],
      sv: ['Ansamlas', 'Att samlas lager för lager.', 'Mineraler kan ___ långsamt på väggarna.'],
    },
    {
      en: ['Aver', 'To state confidently.', 'They continue to ___ their innocence.'],
      sv: ['Hävda', 'Att bestämt påstå.', 'De fortsätter att ___ sin oskuld.'],
    },
    {
      en: ['Demur', 'To raise an objection.', 'Nobody dared to ___.'],
      sv: ['Invända', 'Att uttrycka en invändning.', 'Ingen vågade ___.'],
    },
    {
      en: ['Expatiate', 'To speak at length.', 'He likes to ___ on history.'],
      sv: ['Breda ut sig', 'Att tala utförligt och länge.', 'Han brukar ___ om historia.'],
    },
    {
      en: ['Fulminate', 'To protest angrily.', 'She began to ___ against the cuts.'],
      sv: ['Dundra', 'Att högljutt uttrycka ilska.', 'Hon började ___ mot nedskärningarna.'],
    },
    {
      en: ['Obfuscate', 'To make meaning harder to grasp.', 'Jargon can ___ the meaning.'],
      sv: ['Fördunkla', 'Att göra innebörden svår att förstå.', 'Fackspråk kan ___ innebörden.'],
    },
    {
      en: ['Reify', 'To treat an abstraction as an object.', 'The model tends to ___ social relations.'],
      sv: ['Förtingliga', 'Att behandla något abstrakt som ett ting.', 'Modellen tenderar att ___ sociala relationer.'],
    },
    {
      en: ['Anagnorisis', 'A moment of recognition in drama.', 'The final scene contains a moment of ___.'],
      sv: ['Igenkänning', 'Ett ögonblick av insikt i ett drama.', 'Slutscenen innehåller ett ögonblick av ___.'],
    },
    {
      en: ['Augury', 'A sign of things to come.', 'The eclipse was seen as an ___.'],
      sv: ['Järtecken', 'Ett tecken på vad som väntar.', 'Förmörkelsen sågs som ett ___.'],
    },
    {
      en: ['Exigency', 'An urgent need.', 'The shortage created an unexpected ___.'],
      sv: ['Trängande behov', 'Ett akut behov.', 'Bristen skapade ett oväntat ___.'],
    },
    {
      en: ['Liminality', 'The state between two stages.', 'The ritual marks a period of ___.'],
      sv: ['Gränstillstånd', 'Tillståndet mellan två stadier.', 'Ritualen markerar ett ___.'],
    },
    {
      en: ['Quiddity', 'The essential nature of something.', 'The essay explores the ___ of art.'],
      sv: ['Väsen', 'Det som utgör något i grunden.', 'Uppsatsen utforskar konstens ___.'],
    },
    {
      en: ['Apocryphal', 'Of doubtful authenticity.', 'The story is probably ___.'],
      sv: ['Tvivelaktig', 'Av osäker äkthet.', 'Berättelsen är troligen ___.'],
    },
    {
      en: ['Inveterate', 'Deeply established by habit.', 'He is an ___ collector.'],
      sv: ['Inbiten', 'Djupt rotad genom vana.', 'Han är en ___ samlare.'],
    },
    {
      en: ['Procrustean', 'Forcing everything into one rigid pattern.', 'The committee adopted a ___ policy that forced every school into the same mould.'],
      sv: ['Likriktande', 'Som tvingar in allt i samma mall.', 'Kommittén antog en ___ policy som tvingade in alla skolor i samma mall.'],
    },
  ],
  sv: [
    {
      sv: ['Avvakta', 'Att vänta innan man agerar.', 'Vi bör ___ tills vi vet mer.'],
      en: ['Wait', 'To pause before acting.', 'We should ___ until we know more.'],
    },
    {
      sv: ['Frångå', 'Att göra avsteg från.', 'Vi måste ___ planen.'],
      en: ['Depart from', 'To deviate from.', 'We must ___ the plan.'],
    },
    {
      sv: ['Förbehåll', 'Ett villkor som begränsar ett besked.', 'Hon godkände planen med ett ___.'],
      en: ['Reservation', 'A qualification limiting agreement.', 'She approved the plan with one ___.'],
    },
    {
      sv: ['Missförhållande', 'En allvarlig brist i en verksamhet.', 'Granskningen avslöjade ett ___.'],
      en: ['Irregularity', 'A serious fault in an operation.', 'The review revealed an ___.'],
    },
    {
      sv: ['Vedertagen', 'Allmänt accepterad.', 'Metoden är ___.'],
      en: ['Established', 'Generally accepted.', 'The method is well ___.'],
    },
    {
      sv: ['Entydig', 'Möjlig att tolka på endast ett sätt.', 'Instruktionen var ___.'],
      en: ['Unambiguous', 'Having only one interpretation.', 'The instruction was ___.'],
    },
    {
      sv: ['Invändning', 'Ett argument mot ett förslag.', 'Hon framförde en ___.'],
      en: ['Objection', 'An argument against a proposal.', 'She raised an ___.'],
    },
    {
      sv: ['Tillgodose', 'Att uppfylla ett behov.', 'Vi måste ___ barnens behov.'],
      en: ['Meet', 'To satisfy a need.', 'We must ___ the children’s needs.'],
    },
    {
      sv: ['Anföra', 'Att lägga fram som argument.', 'Hon kunde ___ flera skäl.'],
      en: ['Put forward', 'To present as an argument.', 'She could ___ several reasons.'],
    },
    {
      sv: ['Avråda', 'Att rekommendera någon att avstå.', 'Vi måste ___ från resan.'],
      en: ['Advise against', 'To recommend avoiding something.', 'We must ___ the trip.'],
    },
    {
      sv: ['Framhålla', 'Att särskilt betona.', 'Jag vill ___ en detalj.'],
      en: ['Emphasise', 'To give special importance to.', 'I want to ___ one detail.'],
    },
    {
      sv: ['Hänvisa', 'Att leda någon vidare.', 'Vi kan ___ dig till en expert.'],
      en: ['Refer', 'To direct someone elsewhere.', 'We can ___ you to an expert.'],
    },
    {
      sv: ['Unna', 'Att gärna låta någon få något gott.', 'Du kan ___ dig en paus.'],
      en: ['Allow', 'To gladly let someone enjoy something.', 'You can ___ yourself a break.'],
    },
    {
      sv: ['Dragkraft', 'Förmåga att locka.', 'Festivalen har stor ___.'],
      en: ['Appeal', 'Power to attract.', 'The festival has great ___.'],
    },
    {
      sv: ['Fordran', 'Ett krav på betalning.', 'Banken har en ___ på bolaget.'],
      en: ['Claim', 'A demand for payment.', 'The bank has a ___ against the company.'],
    },
    {
      sv: ['Genomslag', 'Märkbar effekt på många.', 'Kampanjen fick stort ___.'],
      en: ['Impact', 'A noticeable effect on many people.', 'The campaign had a major ___.'],
    },
    {
      sv: ['Insyn', 'Möjlighet att granska en verksamhet.', 'Allmänheten kräver ___ i beslutsprocessen.'],
      en: ['Access', 'Opportunity to examine an organisation’s work.', 'The public demands ___ to the decision-making process.'],
    },
    {
      sv: ['Förutsättning', 'Något som måste finnas först.', 'Tillit är en ___ för samarbete.'],
      en: ['Prerequisite', 'Something required beforehand.', 'Trust is a ___ for cooperation.'],
    },
    {
      sv: ['Tillgång', 'Något värdefullt eller användbart.', 'Hennes erfarenhet är en ___.'],
      en: ['Asset', 'Something valuable or useful.', 'Her experience is an ___.'],
    },
    {
      sv: ['Avsevärd', 'Stor till omfattningen.', 'Skillnaden är ___.'],
      en: ['Considerable', 'Large in extent.', 'The difference is ___.'],
    },
    {
      sv: ['Betryggande', 'Som skapar trygghet.', 'Marginalen var ___.'],
      en: ['Reassuring', 'Giving confidence or comfort.', 'The margin was ___.'],
    },
    {
      sv: ['Förtrolig', 'Avsedd att hållas hemlig.', 'Informationen är ___.'],
      en: ['Confidential', 'Intended to be kept private.', 'The information is ___.'],
    },
    {
      sv: ['Likvärdig', 'Av samma värde.', 'De erbjöd en ___ ersättning.'],
      en: ['Equivalent', 'Of equal value.', 'They offered an ___ replacement.'],
    },
    {
      sv: ['Avse', 'Att syfta på.', 'Vad kan författaren ___ med ordet?'],
      en: ['Mean', 'To refer to.', 'What might the author ___ by that word?'],
    },
    {
      sv: ['Beakta', 'Att ta hänsyn till.', 'Vi måste ___ riskerna.'],
      en: ['Consider', 'To take into account.', 'We must ___ the risks.'],
    },
    {
      sv: ['Bemöta', 'Att svara på kritik.', 'Hon fick ___ kritiken.'],
      en: ['Address', 'To respond to criticism.', 'She had to ___ the criticism.'],
    },
    {
      sv: ['Eftersträva', 'Att aktivt försöka uppnå.', 'Vi bör ___ jämlikhet.'],
      en: ['Pursue', 'To actively seek to achieve.', 'We should ___ equality.'],
    },
    {
      sv: ['Framföra', 'Att ge uttryck för.', 'Jag vill ___ mitt tack.'],
      en: ['Express', 'To put into words.', 'I want to ___ my thanks.'],
    },
    {
      sv: ['Synliggöra', 'Att göra tydligt för andra.', 'Diagrammet ska ___ skillnaderna.'],
      en: ['Highlight', 'To bring to people’s attention.', 'The chart will ___ the differences.'],
    },
    {
      sv: ['Avvikelse', 'En skillnad från det normala.', 'Mätningen visade en liten ___.'],
      en: ['Deviation', 'A departure from the norm.', 'The measurement showed a slight ___.'],
    },
    {
      sv: ['Ersättning', 'Betalning för en förlust.', 'Hon fick ___ för skadan.'],
      en: ['Compensation', 'Payment for a loss.', 'She received ___ for the damage.'],
    },
    {
      sv: ['Fördelning', 'Uppdelning mellan flera mottagare.', 'Vi vill ha en rättvis ___ av resurserna.'],
      en: ['Distribution', 'Allocation among several recipients.', 'We want a fair ___ of resources.'],
    },
    {
      sv: ['Målsättning', 'Ett resultat man strävar efter.', 'Vår ___ är att minska svinnet.'],
      en: ['Objective', 'A result one aims to achieve.', 'Our ___ is to reduce waste.'],
    },
    {
      sv: ['Bedömd', 'Som har värderats.', 'Risken är redan ___.'],
      en: ['Assessed', 'Having been evaluated.', 'The risk has already been ___.'],
    },
    {
      sv: ['Särpräglad', 'Med tydliga egna drag.', 'Hon har en ___ stil.'],
      en: ['Distinctive', 'Having recognisable features.', 'She has a ___ style.'],
    },
    {
      sv: ['Föregripa', 'Att dra en slutsats i förväg.', 'Vi vill inte ___ utredningens resultat.'],
      en: ['Prejudge', 'To judge before the facts are known.', 'We do not want to ___ the outcome of the inquiry.'],
    },
    {
      sv: ['Vederlag', 'Ersättning i utbyte mot något.', 'Han fick mark som ___ för arbetet.'],
      en: ['Consideration', 'Payment given in exchange for something.', 'He received land as ___ for the work.'],
    },
    {
      sv: ['Rådrum', 'Tid att överväga ett beslut.', 'Hon bad om ___ innan hon svarade.'],
      en: ['Time to think', 'An opportunity to consider a decision.', 'She asked for ___ before answering.'],
    },
    {
      sv: ['Gängse bruk', 'Det vanliga sättet att göra något.', 'Det är ___ att svara skriftligt.'],
      en: ['Common practice', 'The usual way of doing something.', 'It is ___ to reply in writing.'],
    },
    {
      sv: ['Ansats', 'Ett sätt att angripa ett problem.', 'Studien prövar en ny ___.'],
      en: ['Approach', 'A way to tackle a problem.', 'The study tests a new ___.'],
    },
    {
      sv: ['Förbehållslös', 'Utan villkor.', 'Hennes kärlek var ___.'],
      en: ['Unconditional', 'Without conditions.', 'Her love was ___.'],
    },
    {
      sv: ['Förgänglig', 'Som snart försvinner.', 'Skönheten är ___.'],
      en: ['Fleeting', 'Lasting only briefly.', 'Beauty is ___.'],
    },
    {
      sv: ['Påkallad', 'Motiverad av omständigheterna.', 'En ny kontroll är ___.'],
      en: ['Warranted', 'Justified by circumstances.', 'Another check is ___.'],
    },
    {
      sv: ['Avstyrka', 'Att föreslå avslag.', 'Nämnden tänker ___ ansökan.'],
      en: ['Recommend rejecting', 'To advise against approval.', 'The committee intends to ___ the application.'],
    },
    {
      sv: ['Omintetgöra', 'Att få en plan att misslyckas.', 'Regnet kan ___ våra planer.'],
      en: ['Thwart', 'To prevent a plan from succeeding.', 'Rain may ___ our plans.'],
    },
    {
      sv: ['Förment', 'Påstådd men tvivelaktig.', 'En ___ expert uttalade sig.'],
      en: ['Supposed', 'Claimed but doubtful.', 'A ___ expert spoke.'],
    },
    {
      sv: ['Vedermöda', 'En svår prövning.', 'Resan innebar stor ___.'],
      en: ['Hardship', 'A severe difficulty.', 'The journey involved great ___.'],
    },
    {
      sv: ['Avväga', 'Att väga olika intressen mot varandra.', 'Vi måste ___ riskerna mot nyttan.'],
      en: ['Balance', 'To weigh competing interests.', 'We must ___ the risks against the benefits.'],
    },
    {
      sv: ['Delge', 'Att formellt underrätta.', 'Vi ska ___ henne beslutet.'],
      en: ['Inform', 'To notify formally.', 'We will ___ her of the decision.'],
    },
    {
      sv: ['Föranleda', 'Att ge anledning till.', 'Felet kan ___ en utredning.'],
      en: ['Prompt', 'To give rise to.', 'The error may ___ an inquiry.'],
    },
    {
      sv: ['Förankra', 'Att skaffa stöd för.', 'Vi måste ___ förslaget i gruppen.'],
      en: ['Build support for', 'To gain acceptance for.', 'We must ___ the proposal within the group.'],
    },
    {
      sv: ['Förefalla', 'Att ge intryck av att vara.', 'Uppgiften kan ___ enkel.'],
      en: ['Seem', 'To appear to be.', 'The task may ___ simple.'],
    },
    {
      sv: ['Gardera', 'Att skydda mot möjliga förluster.', 'Vi bör ___ oss mot kursfall.'],
      en: ['Hedge', 'To protect against possible losses.', 'We should ___ against falling prices.'],
    },
    {
      sv: ['Utebli', 'Att inte komma som väntat.', 'Vittnet kan ___ från förhandlingen.'],
      en: ['Fail to appear', 'To be absent when expected.', 'The witness may ___ at the hearing.'],
    },
    {
      sv: ['Eftergift', 'Något man ger upp i en förhandling.', 'De gjorde en liten ___.'],
      en: ['Concession', 'Something yielded in negotiation.', 'They made a small ___.'],
    },
    {
      sv: ['Evidens', 'Vetenskapligt stöd.', 'Det finns stark ___ för metoden.'],
      en: ['Evidence', 'Scientific support.', 'There is strong ___ for the method.'],
    },
    {
      sv: ['Förbistring', 'Brist på ömsesidig förståelse.', 'Språkskillnaderna skapade ___.'],
      en: ['Confusion', 'A lack of mutual understanding.', 'Language differences caused ___.'],
    },
    {
      sv: ['Förevändning', 'Ett svepskäl som döljer det verkliga motivet.', 'Han använde vädret som ___.'],
      en: ['Pretext', 'An excuse concealing the real motive.', 'He used the weather as a ___.'],
    },
    {
      sv: ['Fog', 'Sakliga skäl.', 'Det finns ___ för oro.'],
      en: ['Grounds', 'Valid reasons.', 'There are ___ for concern.'],
    },
    {
      sv: ['Flyktig', 'Som snabbt går över.', 'Hon kastade en ___ blick på klockan.'],
      en: ['Brief', 'Passing quickly.', 'She took a ___ glance at the clock.'],
    },
    {
      sv: ['Förmätlig', 'Som tar sig för stora friheter.', 'Frågan verkade ___.'],
      en: ['Presumptuous', 'Taking undue liberties.', 'The question seemed ___.'],
    },
    {
      sv: ['Oförenlig', 'Som inte går att förena.', 'Planen är ___ med lagen.'],
      en: ['Incompatible', 'Unable to coexist.', 'The plan is ___ with the law.'],
    },
    {
      sv: ['Obeveklig', 'Som inte ger efter.', 'Pressen var ___.'],
      en: ['Relentless', 'Never yielding.', 'The pressure was ___.'],
    },
    {
      sv: ['Avhandla', 'Att behandla ett ämne.', 'Vi ska ___ frågan i dag.'],
      en: ['Discuss', 'To examine a subject in conversation.', 'We will ___ the issue today.'],
    },
    {
      sv: ['Konkretisera', 'Att göra en idé mer påtaglig.', 'Vilka idéer kan vi ___?'],
      en: ['Make concrete', 'To give an idea practical form.', 'Which ideas can we ___?'],
    },
    {
      sv: ['Tillmötesgå', 'Att uppfylla någons önskemål.', 'Vi kan ___ din begäran.'],
      en: ['Accommodate', 'To meet someone’s wishes.', 'We can ___ your request.'],
    },
    {
      sv: ['Undandra', 'Att hålla något borta från någon.', 'De försökte ___ allmänheten information.'],
      en: ['Withhold', 'To keep something from someone.', 'They tried to ___ information from the public.'],
    },
    {
      sv: ['Beskaffenhet', 'Hur något är beskaffat.', 'Vi undersökte markens ___.'],
      en: ['Nature', 'The inherent qualities of something.', 'We examined the ___ of the soil.'],
    },
    {
      sv: ['Diskretion', 'Förmåga att hantera känsliga uppgifter varsamt.', 'Uppdraget kräver ___.'],
      en: ['Discretion', 'Care in handling private information.', 'The assignment requires ___.'],
    },
    {
      sv: ['Efterspel', 'Det som följer på en händelse.', 'Skandalen fick ett långt ___.'],
      en: ['Aftermath', 'The events following an incident.', 'The scandal had a long ___.'],
    },
    {
      sv: ['Förordning', 'En bindande föreskrift.', 'Regeringen utfärdade en ny ___.'],
      en: ['Regulation', 'A binding rule.', 'The government issued a new ___.'],
    },
    {
      sv: ['Föremål', 'En fysisk sak.', 'Hon hittade ett främmande ___.'],
      en: ['Object', 'A physical item.', 'She found a foreign ___.'],
    },
    {
      sv: ['Härledd', 'Som har räknats fram ur något annat.', 'Formeln är ___ ur en äldre modell.'],
      en: ['Derived', 'Obtained from something else.', 'The formula is ___ from an older model.'],
    },
    {
      sv: ['Tvärsäker', 'Alltför säker på sin sak.', 'Han verkade ___.'],
      en: ['Overconfident', 'Excessively sure of oneself.', 'He seemed ___.'],
    },
    {
      sv: ['Vansklig', 'Förenad med osäkerhet.', 'Resan var ___.'],
      en: ['Risky', 'Involving uncertainty.', 'The journey was ___.'],
    },
    {
      sv: ['Beivra', 'Att ingripa rättsligt mot.', 'Åklagaren vill ___ brottet.'],
      en: ['Prosecute', 'To take legal action against.', 'The prosecutor intends to ___ the offence.'],
    },
    {
      sv: ['Utverka', 'Att genom ansträngning få något beviljat.', 'Hon lyckades ___ ett undantag.'],
      en: ['Secure', 'To obtain through effort.', 'She managed to ___ an exemption.'],
    },
    {
      sv: ['Interregnum', 'Tiden mellan två regenter.', 'Ett kort ___ följde kungens död.'],
      en: ['Interregnum', 'The interval between two reigns.', 'A brief ___ followed the king’s death.'],
    },
    {
      sv: ['Apori', 'En olöslig tankesvårighet.', 'Resonemanget ledde till en ___.'],
      en: ['Aporia', 'An apparently insoluble puzzle in reasoning.', 'The reasoning led to an ___.'],
    },
    {
      sv: ['Disparat', 'Påtagligt olik.', 'Gruppen var en ___ samling konstnärer.'],
      en: ['Disparate', 'Markedly different.', 'The group was a ___ collection of artists.'],
    },
    {
      sv: ['Graverande', 'Starkt belastande.', 'Polisen fann en ___ uppgift.'],
      en: ['Incriminating', 'Strongly suggesting guilt.', 'The police found an ___ detail.'],
    },
    {
      sv: ['Vederbörlig', 'Som krävs enligt gällande ordning.', 'Ansökan fick ___ prövning.'],
      en: ['Due', 'Required by proper procedure.', 'The application received ___ consideration.'],
    },
    {
      sv: ['Vederfara', 'Att hända någon.', 'Vad kan ___ oss här?'],
      en: ['Befall', 'To happen to someone.', 'What might ___ us here?'],
    },
    {
      sv: ['Konkludent', 'Som framgår av ett handlande.', 'Betalningen utgjorde en ___ accept.'],
      en: ['Implied', 'Indicated by conduct.', 'Payment constituted ___ acceptance.'],
    },
    {
      sv: ['Rekvisit', 'Ett villkor som måste vara uppfyllt enligt lag.', 'Uppsåt är ett ___ för brottet.'],
      en: ['Legal element', 'A condition required by law.', 'Intent is a required ___ of the offence.'],
    },
    {
      sv: ['Adjungera', 'Att tillfälligt knyta en person till en grupp.', 'Styrelsen vill ___ en expert.'],
      en: ['Co-opt', 'To bring someone onto a committee by invitation.', 'The board wants to ___ an expert.'],
    },
    {
      sv: ['Anmoda', 'Att formellt uppmana.', 'Vi måste ___ er att svara.'],
      en: ['Request', 'To ask formally.', 'We must ___ that you respond.'],
    },
    {
      sv: ['Dementera', 'Att offentligt förneka en uppgift.', 'Ministern valde att ___ ryktet.'],
      en: ['Deny', 'To publicly reject a report as false.', 'The minister chose to ___ the rumour.'],
    },
    {
      sv: ['Desavouera', 'Att offentligt ta avstånd från.', 'Partiet valde att ___ sin talesperson.'],
      en: ['Disavow', 'To publicly disclaim support for.', 'The party chose to ___ its spokesperson.'],
    },
    {
      sv: ['Dispensera', 'Att ge undantag från ett krav.', 'De kan ___ henne från kravet.'],
      en: ['Exempt', 'To release from a requirement.', 'They may ___ her from the requirement.'],
    },
    {
      sv: ['Dissimulera', 'Att avsiktligt dölja en känsla.', 'Hon försökte ___ sin besvikelse.'],
      en: ['Disguise', 'To conceal a feeling deliberately.', 'She tried to ___ her disappointment.'],
    },
    {
      sv: ['Excerpera', 'Att skriva av valda textstycken.', 'Han började ___ texten.'],
      en: ['Excerpt', 'To copy selected passages.', 'He began to ___ the text.'],
    },
    {
      sv: ['Expropriera', 'Att tvångsvis ta över egendom.', 'Staten vill ___ marken.'],
      en: ['Expropriate', 'To take property compulsorily.', 'The state wants to ___ the land.'],
    },
    {
      sv: ['Inhibera', 'Att tillfälligt stoppa verkställigheten av.', 'Domstolen kan ___ beslutet.'],
      en: ['Stay', 'To temporarily suspend enforcement of.', 'The court may ___ the order.'],
    },
    {
      sv: ['Interpellera', 'Att ställa en formell fråga i parlamentet.', 'Ledamoten vill ___ ministern.'],
      en: ['Interpellate', 'To question formally in parliament.', 'The member wants to ___ the minister.'],
    },
    {
      sv: ['Prolongera', 'Att förlänga giltighetstiden för.', 'Banken kan ___ lånet.'],
      en: ['Extend', 'To lengthen the validity of.', 'The bank can ___ the loan.'],
    },
    {
      sv: ['Sanktionera', 'Att formellt godkänna.', 'Rådet måste ___ åtgärden.'],
      en: ['Sanction', 'To give official approval to.', 'The council must ___ the measure.'],
    },
    {
      sv: ['Subsumera', 'Att inordna under en större kategori.', 'Vi kan ___ fallet under regeln.'],
      en: ['Subsume', 'To include under a broader category.', 'We can ___ the case under the rule.'],
    },
    {
      sv: ['Aforism', 'En kort kärnfull tanke.', 'Boken börjar med en ___.'],
      en: ['Aphorism', 'A concise statement of insight.', 'The book begins with an ___.'],
    },
    {
      sv: ['Anakronism', 'Något som hör till fel tid.', 'Klockan i medeltidsfilmen var en ___.'],
      en: ['Anachronism', 'Something placed in the wrong historical period.', 'The watch in the medieval film was an ___.'],
    },
    {
      sv: ['Antites', 'En direkt motsats.', 'Hat framställdes som kärlekens ___.'],
      en: ['Antithesis', 'A direct opposite.', 'Hatred was presented as the ___ of love.'],
    },
    {
      sv: ['Eskatologi', 'Läran om den yttersta tiden.', 'Kursen handlar om ___.'],
      en: ['Eschatology', 'The study of the end times.', 'The course covers ___.'],
    },
    {
      sv: ['Hävd', 'En rätt eller sed grundad på långvarigt bruk.', 'Av gammal ___ får alla använda stigen.'],
      en: ['Custom', 'A practice established by long usage.', 'By long-standing ___ everyone may use the path.'],
    },
    {
      sv: ['Insinuation', 'En indirekt beskyllning.', 'Frågan innehöll en ___.'],
      en: ['Insinuation', 'An indirect accusation.', 'The question contained an ___.'],
    },
    {
      sv: ['Kautel', 'En försiktighetsåtgärd mot risk.', 'Klausulen var en ___ mot missbruk.'],
      en: ['Safeguard', 'A precaution against risk.', 'The clause was a ___ against abuse.'],
    },
    {
      sv: ['Kasuistisk', 'Som resonerar utifrån enskilda fall.', 'Metoden var ___.'],
      en: ['Casuistic', 'Reasoning from individual cases.', 'The method was ___.'],
    },
    {
      sv: ['Kongenial', 'Som stämmer väl med någons natur.', 'Uppgiften var ___ med hennes läggning.'],
      en: ['Congenial', 'Suited to someone’s nature.', 'The task was ___ to her temperament.'],
    },
    {
      sv: ['Obsolet', 'Föråldrad och ur bruk.', 'Tekniken är ___.'],
      en: ['Obsolete', 'Outdated and no longer used.', 'The technology is ___.'],
    },
    {
      sv: ['Perifer', 'Av underordnad betydelse.', 'Frågan var ___.'],
      en: ['Peripheral', 'Of secondary importance.', 'The issue was ___.'],
    },
    {
      sv: ['Approbera', 'Att formellt godkänna.', 'Nämnden ska ___ planen.'],
      en: ['Approve', 'To accept formally.', 'The committee will ___ the plan.'],
    },
    {
      sv: ['Betänka', 'Att noga överväga.', 'Vi måste ___ följderna.'],
      en: ['Ponder', 'To consider carefully.', 'We must ___ the consequences.'],
    },
    {
      sv: ['Depreciera', 'Att minska i värde.', 'Valutan kan ___ ytterligare.'],
      en: ['Depreciate', 'To lose value.', 'The currency may ___ further.'],
    },
    {
      sv: ['Förtiga', 'Att medvetet låta bli att nämna.', 'De försökte ___ sanningen.'],
      en: ['Suppress', 'To deliberately keep information back.', 'They tried to ___ the truth.'],
    },
    {
      sv: ['Promulgera', 'Att officiellt kungöra en lag.', 'Presidenten ska ___ lagen.'],
      en: ['Promulgate', 'To announce a law officially.', 'The president will ___ the law.'],
    },
    {
      sv: ['Substituera', 'Att ersätta en sak med en annan.', 'Vi kan ___ smöret med olja.'],
      en: ['Substitute', 'To use one thing in place of another.', 'We can ___ oil for butter.'],
    },
    {
      sv: ['Acklamation', 'Bifall genom höga ja-rop.', 'Förslaget antogs med ___.'],
      en: ['Acclamation', 'Approval by a collective shout.', 'The motion passed by ___.'],
    },
    {
      sv: ['Fideikommiss', 'Egendom med särskild arvsordning.', 'Godset var ett ___.'],
      en: ['Entailed estate', 'Property subject to fixed inheritance rules.', 'The property was an ___.'],
    },
    {
      sv: ['Kontrahent', 'En part i ett avtal.', 'Varje ___ fick en kopia.'],
      en: ['Contracting party', 'A participant in a contract.', 'Each ___ received a copy.'],
    },
    {
      sv: ['Parafras', 'En omformulering med egna ord.', 'Hon skrev en ___ av dikten.'],
      en: ['Paraphrase', 'A restatement in different words.', 'She wrote a ___ of the poem.'],
    },
    {
      sv: ['Remiss', 'En begäran om specialistbedömning.', 'Läkaren skrev en ___.'],
      en: ['Referral', 'A request for specialist assessment.', 'The doctor wrote a ___.'],
    },
    {
      sv: ['Institutionell', 'Som hör till en institution.', 'Förändringen var ___.'],
      en: ['Institutional', 'Relating to an institution.', 'The change was ___.'],
    },
    {
      sv: ['Preklusiv', 'Som utesluter senare anspråk.', 'Fristen har ___ verkan.'],
      en: ['Preclusive', 'Barring subsequent claims.', 'The deadline has a ___ effect.'],
    },
    {
      sv: ['Sui generis', 'Av sitt eget slag.', 'Verket är ___.'],
      en: ['One of a kind', 'Unique in kind.', 'The work is ___.'],
    },
  ],
};
