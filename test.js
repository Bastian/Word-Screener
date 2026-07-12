// Usage: node test.js
const assert = require('node:assert');
const { weight, parseData, pickNext } = require('./src/logic.js');

const words = parseData('alpha 7.0\nbeta 4.0\nitty-bitty 1.3');
assert.equal(words.length, 3);
assert.equal(words[0].word, 'alpha');
assert.equal(words[2].word, 'itty-bitty'); // words may contain spaces never, hyphens yes
assert.ok(Math.abs(words[1].zipf - 4.0) < 1e-9);

assert.ok(Math.abs(weight(4) - 100) < 1e-9); // 10^(4*0.5)

// rand → 0 lands on the heaviest (first) word; rand → 1 on the lightest
assert.equal(pickNext(words, {}, () => 0).word, 'alpha');
assert.equal(pickNext(words, {}, () => 0.9999999).word, 'itty-bitty');

// decided words are skipped
assert.equal(pickNext(words, { alpha: { s: 'known' } }, () => 0).word, 'beta');

// exhausted pool
const all = { alpha: 1, beta: 1, 'itty-bitty': 1 };
assert.equal(pickNext(words, all, () => 0), null);

// distribution sanity: alpha (zipf 7) must be drawn far more often than beta (zipf 4)
let alphaCount = 0;
let x = 0.5;
const lcg = () => (x = (1103515245 * x + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 1000; i++) if (pickNext(words, {}, lcg).word === 'alpha') alphaCount++;
assert.ok(alphaCount > 900, `alpha drawn ${alphaCount}/1000, expected > 900`);

console.log('all tests passed');
