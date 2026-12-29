import test from 'node:test';
import assert from 'node:assert/strict';
import {
  allocatePlayerSlot,
  clampAxis,
  formatPlayerLabel,
  isValidCases,
  isValidDifficulty,
  isValidRole,
  isValidRoomCode,
  isValidTerrain,
  MAX_ONLINE_PLAYERS,
  normalizeRoomCode,
  sanitizePlayerName,
} from './multiplayer';

test('online multiplayer enforces 6-player room cap and unambiguous room codes', () => {
  assert.equal(MAX_ONLINE_PLAYERS, 6);
  assert.equal(normalizeRoomCode(' ab-3d!9x '), 'AB3D9');
  assert.equal(isValidRoomCode('AB3D9'), true);
  assert.equal(isValidRoomCode('0O1IL'), false, 'Ambiguous characters 0/O/1/I must be rejected');
  assert.equal(isValidRoomCode('ABCD'), false, 'Short room code must be rejected');
});

test('multiplayer input sanitizers strip control chars, tags, and invalid axes', () => {
  assert.equal(sanitizePlayerName('  <Lova>\n  Gasy  '), 'Lova Gasy');
  assert.equal(sanitizePlayerName('   ', 'Mpilalao'), 'Mpilalao');
  assert.equal(sanitizePlayerName('ABCDEFGHIJKLMNOPQRST').length, 14);
  assert.equal(clampAxis(5), 1);
  assert.equal(clampAxis(-3.5), -1);
  assert.equal(clampAxis(NaN), 0);
  assert.equal(clampAxis(Infinity), 0);
  assert.equal(isValidTerrain('antsaha'), true);
  assert.equal(isValidTerrain('mars'), false);
  assert.equal(isValidRole('boka'), true);
  assert.equal(isValidRole('admin'), false);
  assert.equal(isValidDifficulty('sarotra'), true);
  assert.equal(isValidDifficulty('impossible'), false);
  assert.equal(isValidCases(4), true);
  assert.equal(isValidCases(6), true);
  assert.equal(isValidCases(5), false);
});

test('multiplayer slots assign P1..P6 using lowest free slot', () => {
  assert.equal(formatPlayerLabel(1), 'P1');
  assert.equal(formatPlayerLabel(6), 'P6');
  assert.equal(formatPlayerLabel(9), 'P6');
  assert.equal(formatPlayerLabel(0), 'P1');
  assert.equal(allocatePlayerSlot([]), 1);
  assert.equal(allocatePlayerSlot([1, 2]), 3);
  assert.equal(allocatePlayerSlot([1, 3, 4]), 2);
  assert.equal(allocatePlayerSlot([1, 2, 3, 4, 5]), 6);
});
