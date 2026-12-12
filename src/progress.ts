export type Review={due:string;interval:number};
export type Progress={completed:number;days:string[];saved:Record<string,Review>;byMode:Record<string,number>};
export const emptyProgress:Progress={completed:0,days:[],saved:{},byMode:{}};
export const dateKey=(date=new Date())=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export function addDays(days:number){const d=new Date();d.setDate(d.getDate()+days);return dateKey(d);}
export function loadProgress():Progress{try{const p=localStorage.getItem('lexify-progress-v1');if(!p)return emptyProgress;const parsed=JSON.parse(p);return {...emptyProgress,...parsed};}catch{return emptyProgress;}}
export function saveProgress(p:Progress){try{localStorage.setItem('lexify-progress-v1',JSON.stringify(p));}catch{/* Browser storage may be unavailable. */}}
export function streak(days:string[]){const d=new Date();if(!days.includes(dateKey(d)))d.setDate(d.getDate()-1);let n=0;while(days.includes(dateKey(d))){n++;d.setDate(d.getDate()-1);}return n;}
