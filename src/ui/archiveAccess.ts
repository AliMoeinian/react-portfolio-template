// This is an Easter egg, not authentication. Never store private data here.
const key = 'ali-unlisted-session-v1';
const codeLength = 4;
export const archiveGuessLimit = 10;
const digits = '0123456789';
const isGuess = (value:unknown): value is string => typeof value === 'string' && /^\d{4}$/.test(value);

type Progress = {discovered:boolean; unlocked:boolean; code:string; guesses:string[]};
const emptyProgress:Progress = {discovered:false, unlocked:false, code:'', guesses:[]};
let memory = emptyProgress;
let storageBlocked = false;

export function readArchiveProgress(): Progress {
  if (storageBlocked) return memory;
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) || 'null');
    memory = stored ? {
      discovered:stored.discovered === true,
      unlocked:stored.unlocked === true,
      code:isGuess(stored.code) && new Set(stored.code).size === codeLength ? stored.code : '',
      guesses:Array.isArray(stored.guesses) ? stored.guesses.filter(isGuess) : [],
    } : emptyProgress;
  } catch { /* Session storage can be unavailable. */ }
  return memory;
}

function writeProgress(progress:Progress) {
  memory = progress;
  if (!storageBlocked) {
    try { sessionStorage.setItem(key,JSON.stringify(progress)); }
    catch { storageBlocked = true; }
  }
  return progress;
}

export function startArchiveRound() {
  const previousCode = readArchiveProgress().code;
  const available = Array.from(digits);
  let code = Array.from({length:codeLength}, () =>
    available.splice(Math.floor(Math.random() * available.length),1)[0]).join('');
  if (code === previousCode) code = available[Math.floor(Math.random() * available.length)] + code.slice(1);
  return writeProgress({discovered:true, unlocked:false, code, guesses:[]});
}

export function exitArchiveRound() {
  return writeProgress({...emptyProgress, code:readArchiveProgress().code});
}

export function isArchiveRoundDenied({unlocked,guesses}:Progress) {
  return !unlocked && guesses.length >= archiveGuessLimit;
}

export function submitArchiveGuess(guess:string, friendPassVerified = false) {
  const progress = readArchiveProgress();
  if (!progress.discovered || !progress.code || progress.unlocked || !isGuess(guess)) return progress;
  if (isArchiveRoundDenied(progress)) return progress;

  return writeProgress({
    ...progress,
    unlocked:friendPassVerified || guess === progress.code,
    guesses:friendPassVerified ? progress.guesses : [...progress.guesses,guess],
  });
}

export function scoreArchiveGuess(code:string, guess:string) {
  const exact = Array.from(guess).filter((digit,index) => digit === code[index]).length;
  const present = Array.from(new Set(guess)).filter(digit => code.includes(digit)).length;
  return {exact, misplaced:present - exact, absent:codeLength - present};
}
