import React from 'react';
import {render,screen,fireEvent,act} from '@testing-library/react';
import {Router} from '../ui/router';
import Gate from './Gate';
import {exitArchiveRound, readArchiveProgress, startArchiveRound, submitArchiveGuess} from '../ui/archiveAccess';

const originalFetch = global.fetch;
const verify = jest.fn();

beforeEach(() => {
  jest.useFakeTimers();
  verify.mockReset().mockResolvedValue({status:403});
  global.fetch = verify;
  jest.spyOn(Math,'random').mockReturnValue(0);
  sessionStorage.clear();
  startArchiveRound();
  window.history.replaceState({},'', '/unlisted/gate');
});
afterEach(() => {
  global.fetch = originalFetch;
  jest.restoreAllMocks();
  jest.useRealTimers();
});

async function tryGuess(value:string) {
  fireEvent.change(screen.getByRole('textbox',{name:'Four-digit password'}),{target:{value}});
  await act(async () => { fireEvent.click(screen.getByRole('button',{name:'Check',exact:true})); });
}

test('reports counts for a wrong guess and counts repeated digits only once',async () => {
  render(<Router><Gate/></Router>);
  expect(screen.getByRole('heading')).toHaveTextContent('Find the password');
  expect(screen.queryByRole('table')).not.toBeInTheDocument();

  await tryGuess('0349');
  expect(screen.getByRole('status')).toHaveTextContent('0349: 1 exact, 1 misplaced, 2 wrong.');
  await tryGuess('۰۱۱۹');
  expect(screen.getByRole('status')).toHaveTextContent('0119: 2 exact, 0 misplaced, 2 wrong.');
  expect(readArchiveProgress().unlocked).toBe(false);
});

test('keeps the code and guesses through a remount and opens the archive on success',async () => {
  const first = render(<Router><Gate/></Router>);
  await tryGuess('0349');
  await tryGuess('0135');
  await tryGuess('1024');
  first.unmount();
  render(<Router><Gate/></Router>);

  expect(screen.getByRole('table')).toHaveTextContent('0349');
  fireEvent.click(screen.getByRole('button',{name:'Show hint'}));
  expect(screen.getByText('The first digit is 0.')).toBeVisible();
  await tryGuess('0123');
  expect(screen.getByRole('status')).toHaveTextContent('Archive unlocked.');
  expect(readArchiveProgress().unlocked).toBe(true);
  act(() => jest.advanceTimersByTime(1250));
  expect(window.location.pathname).toBe('/unlisted');
});

test('starts a fresh round after leaving even if the random draw repeats',async () => {
  const firstCode = readArchiveProgress().code;
  const first = render(<Router><Gate/></Router>);
  await tryGuess('0349');
  first.unmount();

  exitArchiveRound();
  expect(readArchiveProgress().discovered).toBe(false);
  const nextRound = startArchiveRound();
  expect(nextRound.code).not.toEqual(firstCode);
  expect(new Set(nextRound.code).size).toBe(4);
  expect(nextRound.guesses).toEqual([]);
});

test('accepts the shared code on the tenth try without saving the code in history',async () => {
  for (let attempt = 0; attempt < 9; attempt++) submitArchiveGuess('0000');
  verify.mockResolvedValueOnce({status:204});
  render(<Router><Gate/></Router>);

  await tryGuess('7631');
  expect(verify).toHaveBeenCalledWith('/api/archive-pass',expect.objectContaining({method:'POST'}));
  expect(readArchiveProgress()).toMatchObject({unlocked:true, guesses:Array(9).fill('0000')});
  expect(screen.getByRole('status')).toHaveTextContent('Archive unlocked.');
});

test('denies entry after ten misses and returns to the homepage',async () => {
  for (let attempt = 0; attempt < 9; attempt++) submitArchiveGuess('0000');
  const current = render(<Router><Gate/></Router>);

  expect(screen.getByText('9 / 10 guesses')).toBeVisible();
  await tryGuess('0000');
  expect(screen.getByRole('alert')).toHaveTextContent('Access denied');
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  expect(submitArchiveGuess('0123').unlocked).toBe(false);
  expect(readArchiveProgress().guesses).toHaveLength(10);

  current.unmount();
  render(<Router><Gate/></Router>);
  expect(screen.getByRole('alert')).toBeVisible();
  act(() => jest.advanceTimersByTime(3200));
  expect(window.location.pathname).toBe('/');
  expect(readArchiveProgress()).toMatchObject({discovered:false,unlocked:false,guesses:[]});
});
