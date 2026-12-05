import {comparePostsOldestFirst,type ArchivePost} from './postSchema';
export {default as categories} from '../data/archive/categories.json';
export type Post=ArchivePost;
const files = require.context('../data/archive/posts',false,/^\.\/(?!preview\.json$).*\.json$/);
export const posts:Post[] = files.keys().flatMap(key=>files(key) as unknown as Post[]).sort(comparePostsOldestFirst);
export function safeHref(value:string='') {return /^(https?:\/\/|mailto:)/i.test(value)||(/^\/(?!\/)/.test(value)&&!value.includes('\\'))?value:undefined;}
