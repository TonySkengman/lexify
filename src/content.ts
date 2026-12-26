export type Language = 'en' | 'sv';
export type Mode = 'quiz' | 'fill' | 'reverse';
export type Word = {id:string; term:string; kind:string; definition:string; example:string};
export type DifficultyLevel = {
  name: 'Intermediate' | 'Advanced' | 'Expert';
  scoreKey: 'Level 1' | 'Level 2' | 'Level 3';
  wordIds: string[];
};
export const roundSizes = [5, 10, 15, 20] as const;
export type RoundSize = typeof roundSizes[number];
export const defaultRoundSize = 10;

export function quizScoreKey(level: DifficultyLevel['scoreKey'], size: RoundSize) {
  // Keep the original key for records from 10-word rounds.
  return size === 10 ? level : `${level}:${size}`;
}

export const words: Word[] = [
 {id:'substantiate',term:'Substantiate',kind:'verb',definition:'To support a claim with evidence.',example:'Can you substantiate your allegations?'},
 {id:'exacerbate',term:'Exacerbate',kind:'verb',definition:'To make an existing problem worse.',example:'Delaying the decision may exacerbate the issue.'},
 {id:'unfounded',term:'Unfounded',kind:'adjective',definition:'Having no reliable basis or evidence.',example:'The accusation appears to be unfounded.'},
 {id:'predicament',term:'Predicament',kind:'noun',definition:'A difficult or unpleasant situation.',example:'We found ourselves in an unfortunate predicament.'},
 {id:'assertion',term:'Assertion',kind:'noun',definition:'A statement presented confidently as true.',example:'Her assertion was not supported by the evidence.'},
 {id:'commence',term:'Commence',kind:'verb',definition:'To begin an activity or process.',example:'The proceedings will commence shortly.'},
 {id:'attain',term:'Attain',kind:'verb',definition:'To achieve or reach something, often through effort.',example:'They worked diligently to attain their objectives.'},
 {id:'discretion',term:'Discretion',kind:'noun',definition:'The freedom to decide what should be done in a situation.',example:'The final decision is at your discretion.'},
 {id:'concede',term:'Concede',kind:'verb',definition:'To admit that something is true, often reluctantly.',example:'I concede that your argument has merit.'},
 {id:'ambiguous',term:'Ambiguous',kind:'adjective',definition:'Open to more than one interpretation.',example:'The instructions are somewhat ambiguous.'},
 {id:'facilitate',term:'Facilitate',kind:'verb',definition:'To make a process easier or more achievable.',example:'Clear documentation will facilitate collaboration.'},
 {id:'circumvent',term:'Circumvent',kind:'verb',definition:'To find a way around a rule or obstacle.',example:'The team found a way to circumvent the technical limitation.'},
 {id:'relinquish',term:'Relinquish',kind:'verb',definition:'To voluntarily give up possession, responsibility or control.',example:'He agreed to relinquish control of the project.'},
 {id:'superfluous',term:'Superfluous',kind:'adjective',definition:'More than is necessary or useful.',example:'The additional explanation is superfluous.'},
 {id:'inconsequential',term:'Inconsequential',kind:'adjective',definition:'Of little or no importance.',example:'The difference is largely inconsequential.'},
 {id:'nuance',term:'Nuance',kind:'noun',definition:'A subtle difference in meaning, tone, or expression.',example:'The translation missed an important nuance in her reply.'},
 {id:'discrepancy',term:'Discrepancy',kind:'noun',definition:'A difference between things that are expected to agree.',example:'We found a discrepancy between the two invoices.'},
 {id:'inadvertent',term:'Inadvertent',kind:'adjective',definition:'Happening without intent or by mistake.',example:'An inadvertent omission caused a delay.'},
 {id:'scrupulous',term:'Scrupulous',kind:'adjective',definition:'Very careful to do things correctly and honestly.',example:'The researchers were scrupulous about recording their results.'},
 {id:'reconcile',term:'Reconcile',kind:'verb',definition:'To make two apparently conflicting things agree or work together.',example:'She tried to reconcile the two versions of what happened.'},
];

export const quizLevels: DifficultyLevel[] = [
 {name:'Intermediate', scoreKey:'Level 1', wordIds:['unfounded','predicament','assertion','commence','attain','concede','ambiguous','facilitate','nuance','discrepancy']},
 {name:'Advanced', scoreKey:'Level 2', wordIds:['substantiate','exacerbate','discretion','circumvent','relinquish','superfluous','inconsequential','inadvertent','scrupulous','reconcile']},
];

export const modes: {id:Mode;icon:string}[] = [
 {id:'quiz',icon:'≡'},
 {id:'fill',icon:'…'},
 {id:'reverse',icon:'↶'},
];
