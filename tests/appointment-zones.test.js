import test from 'node:test';
import assert from 'node:assert/strict';
import {
  convertVisit,
  supportedZones,
} from '../src/workspace-tools/time/zones.js';

test('identify a previous calendar day in the comparison zone', () => {
  const result = convertVisit(
    { when: '2030-01-01T01:00:00Z' },
    'Asia/Kolkata',
    'America/New_York',
  );
  assert.equal(result.dayDifference, -1);
  assert.equal(result.utc, '2030-01-01T01:00:00.000Z');
  assert.equal(result.local.zone, 'Asia/Kolkata');
  assert.equal(result.other.zone, 'America/New_York');
});

test('use the actual appointment date for daylight-saving transitions', () => {
  const result = convertVisit(
    { when: '2024-03-10T06:45:00Z' },
    'UTC',
    'America/New_York',
  );
  assert.match(result.other.start, /01:45/);
  assert.match(result.other.end, /03:15/);
  assert.equal(result.dayDifference, 0);
});

test('retain UTC, valid local aliases and unique choices', () => {
  const zones = supportedZones('Asia/Kolkata');
  assert.ok(zones.includes('UTC'));
  assert.ok(zones.includes('Asia/Kolkata'));
  assert.equal(zones.length, new Set(zones).size);
  assert.equal(convertVisit({ when: 'no date' }, 'UTC', 'UTC'), null);
});
