import test from 'node:test';
import assert from 'node:assert/strict';
import { composeMalagasyLoop, midiToFreq } from './music';

const G_MAJOR_PITCH_CLASSES = new Set([7, 9, 11, 0, 2, 4, 6]); // G, A, B, C, D, E, F#

test('composeMalagasyLoop builds a coherent 16-bar 12/8 G Major valiha + saxophone loop', () => {
  const loop = composeMalagasyLoop();
  assert.equal(loop.bars, 16);
  assert.equal(loop.stepsPerBar, 12);
  assert.ok(loop.stepDurationSec > 0.1 && loop.stepDurationSec < 0.3);

  const totalSec = loop.bars * loop.stepsPerBar * loop.stepDurationSec;
  assert.ok(totalSec >= 25 && totalSec <= 45, `Unexpected loop duration: ${totalSec}s`);

  assert.ok(loop.valiha.length >= 160, 'Valiha arpeggio should provide continuous interlocking plucks');
  assert.ok(loop.sax.length >= 30, 'Saxophone lead should span multiple expressive phrases');
  assert.ok(loop.bass.length >= 60, 'Bass pulse should anchor all 16 bars');

  for (const ev of [...loop.valiha, ...loop.sax, ...loop.bass]) {
    assert.ok(ev.bar >= 0 && ev.bar < loop.bars);
    assert.ok(ev.step >= 0 && ev.step < loop.stepsPerBar);
    assert.ok(G_MAJOR_PITCH_CLASSES.has(ev.midi % 12), `Note MIDI ${ev.midi} is outside G Major`);
    assert.ok(midiToFreq(ev.midi) > 60 && midiToFreq(ev.midi) < 2000);
  }
});

test('midiToFreq matches concert pitch A4=440Hz and G4', () => {
  assert.equal(midiToFreq(69), 440);
  assert.ok(Math.abs(midiToFreq(67) - 391.995) < 0.05);
});
