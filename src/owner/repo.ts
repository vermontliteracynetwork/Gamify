// GitHub links for files named on the owner's lists, at the commit this
// build came from (vite.config.ts __GIT_REF__), so they never point at a
// branch the file is not on.
declare const __GIT_REF__: string;
export const GIT_REF = typeof __GIT_REF__ === 'string' ? __GIT_REF__ : 'main';
const BASE = 'https://github.com/vermontliteracynetwork/Gamify';
export const repoFile = (path: string) => `${BASE}/blob/${GIT_REF}/${path}`;
export const repoFolder = (path: string) => `${BASE}/tree/${GIT_REF}/${path}`;
