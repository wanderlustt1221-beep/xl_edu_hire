import type {Entry} from '../data'
export const stages=['New','Reviewing','Shortlisted','Selected','Not selected']
export type Application={id:string;created:string;details:Entry;stage:string;note:string;delivery:string}
