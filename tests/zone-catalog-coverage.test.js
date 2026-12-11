import test from 'node:test';
import assert from 'node:assert/strict';
import { supportedZones } from '../src/workspace-tools/time/zones.js';

test('Verify local time-zone choices and invalid zone handling', () => {
  const zones = supportedZones('Asia/Kolkata');
  assert.ok(zones.includes('Asia/Kolkata'));
  assert.equal(new Set(zones).size, zones.length);
  assert.ok(!supportedZones('Unknown/Clinic').includes('Unknown/Clinic'));
});
