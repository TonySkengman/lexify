export type Language = 'en' | 'sv';
export type WritingMode = 'elevate' | 'simplify' | 'articulate';
export type Mode = WritingMode | 'vocabulary' | 'recall' | 'quiz' | 'fill' | 'reverse';
export type Rewrite = { tone: string; text: string; use: string };
export type Word = {id:string; term:string; kind:string; definition:string; example:string; plain:string};
export type Exercise = {id:string; prompt:string; answer:string; note:string; word?:string; rewrites?: Rewrite[]};
export const words: Word[] = [
 {id:'substantiate',term:'Substantiate',kind:'verb',definition:'To support a claim with evidence.',example:'Can you substantiate your allegations?',plain:'Back up; provide evidence for'},
 {id:'exacerbate',term:'Exacerbate',kind:'verb',definition:'To make an existing problem worse.',example:'Delaying the decision may exacerbate the issue.',plain:'Make worse'},
 {id:'unfounded',term:'Unfounded',kind:'adjective',definition:'Having no reliable basis or evidence.',example:'The accusation appears to be unfounded.',plain:'Unsupported'},
 {id:'predicament',term:'Predicament',kind:'noun',definition:'A difficult or unpleasant situation.',example:'We found ourselves in an unfortunate predicament.',plain:'Difficult situation'},
 {id:'assertion',term:'Assertion',kind:'noun',definition:'A statement presented confidently as true.',example:'Her assertion was not supported by the evidence.',plain:'Claim'},
 {id:'commence',term:'Commence',kind:'verb',definition:'To begin an activity or process.',example:'The proceedings will commence shortly.',plain:'Begin'},
 {id:'attain',term:'Attain',kind:'verb',definition:'To achieve or reach something, often through effort.',example:'They worked diligently to attain their objectives.',plain:'Achieve'},
 {id:'discretion',term:'Discretion',kind:'noun',definition:'The freedom to decide what should be done in a situation.',example:'The final decision is at your discretion.',plain:'Personal judgment; choice'},
 {id:'concede',term:'Concede',kind:'verb',definition:'To admit that something is true, often reluctantly.',example:'I concede that your argument has merit.',plain:'Admit'},
 {id:'ambiguous',term:'Ambiguous',kind:'adjective',definition:'Open to more than one interpretation.',example:'The instructions are somewhat ambiguous.',plain:'Unclear; open to interpretation'},
 {id:'facilitate',term:'Facilitate',kind:'verb',definition:'To make a process easier or more achievable.',example:'Clear documentation will facilitate collaboration.',plain:'Make easier'},
 {id:'circumvent',term:'Circumvent',kind:'verb',definition:'To find a way around a rule or obstacle.',example:'The team found a way to circumvent the technical limitation.',plain:'Get around'},
 {id:'relinquish',term:'Relinquish',kind:'verb',definition:'To voluntarily give up possession, responsibility or control.',example:'He agreed to relinquish control of the project.',plain:'Give up'},
 {id:'superfluous',term:'Superfluous',kind:'adjective',definition:'More than is necessary or useful.',example:'The additional explanation is superfluous.',plain:'Unnecessary'},
 {id:'inconsequential',term:'Inconsequential',kind:'adjective',definition:'Of little or no importance.',example:'The difference is largely inconsequential.',plain:'Unimportant'},
 {id:'nuance',term:'Nuance',kind:'noun',definition:'A subtle difference in meaning, tone, or expression.',example:'The translation missed an important nuance in her reply.',plain:'Subtle difference'},
 {id:'discrepancy',term:'Discrepancy',kind:'noun',definition:'A difference between things that are expected to agree.',example:'We found a discrepancy between the two invoices.',plain:'Mismatch'},
 {id:'inadvertent',term:'Inadvertent',kind:'adjective',definition:'Happening without intent or by mistake.',example:'An inadvertent omission caused a delay.',plain:'Accidental'},
 {id:'scrupulous',term:'Scrupulous',kind:'adjective',definition:'Very careful to do things correctly and honestly.',example:'The researchers were scrupulous about recording their results.',plain:'Very careful and principled'},
 {id:'reconcile',term:'Reconcile',kind:'verb',definition:'To make two apparently conflicting things agree or work together.',example:'She tried to reconcile the two versions of what happened.',plain:'Bring into agreement'},
];

export const quizLevels = [
 {name:'Level 1', wordIds:['unfounded','predicament','assertion','commence','attain','concede','ambiguous','facilitate','nuance','discrepancy']},
 {name:'Level 2', wordIds:['substantiate','exacerbate','discretion','circumvent','relinquish','superfluous','inconsequential','inadvertent','scrupulous','reconcile']},
];

export const modes: {id:Mode;name:string;description:string;instruction:string;icon:string;tag:string}[] = [
 {id:'elevate',name:'Elevate',description:'Turn everyday English into sophisticated expressions.',instruction:'Rewrite the sentence in more sophisticated English while preserving its meaning.',icon:'↗',tag:'Expression'},
 {id:'simplify',name:'Simplify',description:'Decode formal language into natural, everyday English.',instruction:'Express the same idea in ordinary, everyday English.',icon:'↘',tag:'Comprehension'},
 {id:'vocabulary',name:'Vocabulary',description:'Discover precise words and learn to use them in context.',instruction:'Explain the word in your own words, or use it in a sentence.',icon:'Aa',tag:'Word knowledge'},
 {id:'articulate',name:'Articulate',description:'Sound clear, confident and precise without overcomplicating things.',instruction:'Rewrite the sentence to make it clearer, more precise or more diplomatic.',icon:'✎',tag:'Communication'},
 {id:'recall',name:'Recall',description:'Revisit saved words and turn passive knowledge into active vocabulary.',instruction:'Recall the meaning of this saved word before revealing the answer.',icon:'⟳',tag:'Memory'},
 {id:'quiz',name:'Word Quiz',description:'Choose the correct meaning of an advanced word.',instruction:'What does this word mean?',icon:'≡',tag:'Word knowledge'},
 {id:'fill',name:'Fill in the Blank',description:'Choose the word that best fits the sentence.',instruction:'Which word belongs in the blank?',icon:'…',tag:'Context'},
 {id:'reverse',name:'Reverse Quiz',description:'Recall the word from its definition.',instruction:'Which word matches this definition?',icon:'↶',tag:'Active recall'},
];
export const exercises: Record<WritingMode, Exercise[]> = {
 elevate:[
 {id:'e1',prompt:'You have no proof.',answer:'You have failed to substantiate your claims.',note:'Substantiate is a precise alternative to backing up a claim with evidence.',word:'substantiate'},
 {id:'e2',prompt:"You're making things worse.",answer:'Your actions are merely exacerbating the situation.',note:'Exacerbate refers to worsening a problem that already exists.',word:'exacerbate'},
 {id:'e3',prompt:"That's not my problem.",answer:'Your predicament falls outside the scope of my responsibilities.',note:'Predicament conveys a difficult situation; scope identifies the limits of responsibility.',word:'predicament'},
 {id:'e4',prompt:'You can decide for yourself.',answer:'The decision is entirely at your discretion.',note:'At your discretion is a natural formal expression for freedom to choose.',word:'discretion'},
 {id:'e5',prompt:'I admit that you have a point.',answer:'I concede that your argument has merit.',note:'Concede often indicates reluctant acceptance of a point.',word:'concede'},
 {id:'e6',prompt:'That extra explanation is unnecessary.',answer:'The additional explanation is superfluous.',note:'Superfluous means more than is needed.',word:'superfluous'},
 ],simplify:[
 {id:'s1',prompt:'Your predicament falls outside the scope of our agreement, and I wish you all the best in resolving it independently.',answer:"That's not my problem.",note:'The speaker declines responsibility; the original also includes a polite wish for success.',word:'predicament'},
 {id:'s2',prompt:'Your assertions are wholly unsupported by any reasonable interpretation of reality.',answer:"You're straight trippin'.",note:'This playful slang version captures the dismissive attitude, not every literal detail.',word:'assertion'},
 {id:'s3',prompt:'Having commenced from a position of limited resources, we have since attained an elevated level of success.',answer:"We started with very little, and now we've made it.",note:'Commenced means began; attained means achieved.',word:'attain'},
 {id:'s4',prompt:'No further statements will be necessary at this time.',answer:'Shut up.',note:'A deliberately blunt interpretation; in a professional setting, “That will be all for now” is closer in tone.'},
 {id:'s5',prompt:'The matter is entirely at your discretion.',answer:"It's up to you.",note:'At your discretion means the decision is yours.',word:'discretion'},
 {id:'s6',prompt:'Your proposed amendments are unlikely to facilitate the desired outcome.',answer:"Your changes probably won't help.",note:'Facilitate means make a process easier.',word:'facilitate'},
 ],articulate:[
 {id:'a1',prompt:"I don't like this idea because it's confusing.",answer:'I have reservations about this proposal because some of its details are ambiguous.',note:'Give a specific reason rather than relying on a vague negative judgment.',word:'ambiguous'},
 {id:'a2',prompt:"You didn't explain why you think that.",answer:'Could you clarify the reasoning behind your conclusion?',note:'A direct question can challenge an argument without sounding accusatory.'},
 {id:'a3',prompt:'This is just making everything harder.',answer:'This approach introduces unnecessary complexity and may exacerbate the existing issues.',note:'Explain the specific effect of the approach.',word:'exacerbate'},
 {id:'a4',prompt:"I don't agree, but you're kind of right.",answer:'While I disagree with your conclusion, I concede that some of your points have merit.',note:'Separate agreement with individual points from agreement with the conclusion.',word:'concede'},
 {id:'a5',prompt:"That little detail doesn't really matter.",answer:'That detail is largely inconsequential to the overall outcome.',note:'Qualify the claim to avoid dismissing something without context.',word:'inconsequential'},
 {id:'a6',prompt:'We need to make it easier for everyone to work together.',answer:'We need to facilitate more effective collaboration across the team.',note:'Facilitate is concise when referring to enabling a process.',word:'facilitate'},
 ]
};
