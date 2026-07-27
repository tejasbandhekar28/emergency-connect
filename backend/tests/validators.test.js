const { test } = require('node:test');
const assert = require('node:assert');
const {
  isEmail, isPhone, isNonEmpty, isLat, isLng, sanitize,
} = require('../src/utils/validators');

test('isEmail accepts valid and rejects invalid emails', () => {
  assert.ok(isEmail('user@example.com'));
  assert.ok(isEmail('a.b+c@sub.domain.in'));
  assert.ok(!isEmail('no-at-sign'));
  assert.ok(!isEmail('two@@ats.com'));
  assert.ok(!isEmail(''));
  assert.ok(!isEmail(null));
});

test('isPhone accepts international formats', () => {
  assert.ok(isPhone('+919876543210'));
  assert.ok(isPhone('+91 98765 43210'));
  assert.ok(isPhone('9876543210'));
  assert.ok(!isPhone('12345'));          // too short
  assert.ok(!isPhone('abcdefghij'));
});

test('isNonEmpty trims whitespace', () => {
  assert.ok(isNonEmpty('hello'));
  assert.ok(!isNonEmpty('   '));
  assert.ok(!isNonEmpty(undefined));
});

test('lat/lng bounds', () => {
  assert.ok(isLat(19.076) && isLng(72.8777));
  assert.ok(isLat(-90) && isLat(90));
  assert.ok(!isLat(90.1) && !isLng(-180.5));
  assert.ok(!isLat('19'));               // must be a number
});

test('sanitize escapes angle brackets (XSS)', () => {
  assert.equal(sanitize('<script>x</script>'), '&lt;script&gt;x&lt;/script&gt;');
  assert.equal(sanitize('  plain  '), 'plain');
  assert.equal(sanitize(42), 42);        // non-strings pass through
});
