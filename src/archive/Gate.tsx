import React, {useEffect, useRef, useState} from 'react';
import Icon from '../ui/Icon';
import {useRoute} from '../ui/router';
import {archiveGuessLimit, exitArchiveRound, isArchiveRoundDenied, readArchiveProgress, scoreArchiveGuess, startArchiveRound, submitArchiveGuess} from '../ui/archiveAccess';
import './gate.scss';

const openingDuration = 1240;
const denialDuration = 3200;
const slots = [0,1,2,3];

function normalizeGuess(input:string) {
  return input.replace(/[٠-٩۰-۹]/g, digit => String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(digit) % 10))
    .replace(/\D/g,'').slice(0,slots.length);
}

function GuessHistory({code, guesses}:{code:string; guesses:string[]}) {
  return <div className="password-history" role="region" aria-label="Previous guesses" tabIndex={0}>
    <table aria-label="Guess history">
      <thead><tr>
        <th scope="col">Guess</th><th scope="col">Exact</th><th scope="col">Misplaced</th><th scope="col">Wrong</th>
      </tr></thead>
      <tbody>
        {guesses.slice().reverse().map((guess,index) => {
          const {exact,misplaced,absent} = scoreArchiveGuess(code,guess);
          return <tr key={guesses.length-index}>
            <th scope="row">{guess}</th><td>{exact}</td><td>{misplaced}</td><td>{absent}</td>
          </tr>;
        })}
      </tbody>
    </table>
  </div>;
}

export default function Gate() {
  const {navigate} = useRoute();
  const navigation = useRef(navigate);
  navigation.current = navigate;
  const field = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController>();
  const [round,setRound] = useState(() => {
    const progress = readArchiveProgress();
    return progress.code || progress.unlocked ? progress : startArchiveRound();
  });
  const [guess,setGuess] = useState('');
  const [checking,setChecking] = useState(false);
  const [showHint,setShowHint] = useState(false);
  const {code,guesses,unlocked} = round;
  const denied = isArchiveRoundDenied(round);
  const lastGuess = guesses[guesses.length-1];
  const result = lastGuess ? scoreArchiveGuess(code,lastGuess) : null;
  const slottedValue = guess || (unlocked ? code : '');

  useEffect(() => () => {
    request.current?.abort();
    request.current = undefined;
  },[]);

  useEffect(() => {
    if (!unlocked) return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => navigation.current('/unlisted',{replace:true}), reducedMotion ? 0 : openingDuration);
    return () => window.clearTimeout(timer);
  },[unlocked]);

  useEffect(() => {
    if (!denied) return;
    const timer = window.setTimeout(() => {
      exitArchiveRound();
      navigation.current('/',{replace:true});
    }, denialDuration);
    return () => window.clearTimeout(timer);
  },[denied]);

  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (guess.length !== slots.length || unlocked || denied || request.current) return;

    let friendPassVerified = false;
    if (guess !== code) {
      const pending = new AbortController();
      request.current = pending;
      setChecking(true);
      const timer = window.setTimeout(() => pending.abort(), 2500);
      try {
        const response = await fetch('/api/archive-pass', {
          method:'POST', headers:{Authorization:`Bearer ${guess}`}, signal:pending.signal,
        });
        friendPassVerified = response.status === 204;
      } catch { /* The regular puzzle still works if verification is unavailable. */ }
      finally { window.clearTimeout(timer); }

      if (request.current !== pending) return;
      request.current = undefined;
      setChecking(false);
    }

    const next = submitArchiveGuess(guess,friendPassVerified);
    setRound(next);
    if (next.unlocked || isArchiveRoundDenied(next)) field.current?.blur();
    else {
      setGuess('');
      field.current?.focus({preventScroll:true});
    }
  }

  if (denied) return <section className="password-denied" role="alert"
    style={{'--denial-duration':`${denialDuration}ms`} as React.CSSProperties}>
    <div className="password-denied-card">
      <h1>Access denied</h1>
      <p>Returning to the homepage…</p>
      <div className="password-denied-countdown" aria-hidden="true"><span/></div>
    </div>
  </section>;

  return <section className={`archive-password${unlocked?' password-opening':''}`}
    style={{'--opening-duration':`${openingDuration}ms`} as React.CSSProperties} aria-labelledby="gate-title">
    <div className="password-panel">
      <h1 id="gate-title">Find the password</h1>
      <form className="password-form" onSubmit={submit} aria-busy={checking}>
        <div className="password-field">
          <input ref={field} aria-label="Four-digit password" inputMode="numeric" type="text"
            autoComplete="off" spellCheck={false} dir="ltr" value={slottedValue}
            onChange={event => setGuess(normalizeGuess(event.target.value))} disabled={unlocked} readOnly={checking}/>
          <div className="password-slots" aria-hidden="true">
            {slots.map(index => <span key={index} className="password-slot" data-current={index === guess.length}
              style={{'--slot-index':index} as React.CSSProperties}>{slottedValue[index]}</span>)}
          </div>
        </div>
        <button className="password-submit" type="submit" disabled={guess.length !== slots.length || unlocked || checking}>
          {checking ? 'Checking…' : 'Check'}
        </button>
      </form>
    </div>
    <div className="password-feedback">
      {guesses.length > 0 && <>
        <p className="password-attempts">{guesses.length} / {archiveGuessLimit} guesses</p>
        <GuessHistory code={code} guesses={guesses}/>
      </>}
      {guesses.length >= 3 && !unlocked && <div className="password-hint">
        <button type="button" aria-label={showHint?'Hide hint':'Show hint'} aria-expanded={showHint}
          aria-controls="password-clue" onClick={() => setShowHint(value => !value)}>
          <Icon name="bulb"/>
        </button>
        <span id="password-clue" hidden={!showHint} className="password-clue">
          <span aria-hidden="true">{code[0]} · · ·</span>
          <span className="sr-only">The first digit is {code[0]}.</span>
        </span>
      </div>}
    </div>
    <p className="sr-only" role="status">
      {unlocked ? 'Archive unlocked.' : result && `${lastGuess}: ${result.exact} exact, ${result.misplaced} misplaced, ${result.absent} wrong.`}
    </p>
    {unlocked && <div className="password-doors" aria-hidden="true"><span/><span/></div>}
  </section>;
}
