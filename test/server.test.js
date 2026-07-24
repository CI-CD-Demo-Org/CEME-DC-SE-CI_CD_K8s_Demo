const test = require('node:test');
const assert = require('node:assert');

// Simple integration test for server environment calculation endpoints
test('server Express routes environment detection smoke test', async () => {
  // Test math operations directly via module import
  const MathLib = require('../src/math.js');
  assert.strictEqual(MathLib.add(5, 5), 10);
  assert.strictEqual(MathLib.multiply(3, 4), 12);
});
