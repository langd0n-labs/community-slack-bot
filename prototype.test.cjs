const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadFeatures } = require('./index.cjs');

test('disabled language module is not loaded', () => {
  assert.deepEqual(loadFeatures({ language: { enabled: false } }), {});
  assert.equal(require.cache[require.resolve('./language.cjs')], undefined);
});

test('automatic nudge, edit recheck, and immediate review', () => {
  const { language } = loadFeatures({
    language: {
      enabled: true,
      rules: [
        {
          id: 'personal-insult-example',
          pattern: '^you are worthless$',
          explanation: 'That targets the person. You can describe the problem with the work.',
          reading: 'https://www.contributor-covenant.org/version/2/1/code_of_conduct/',
        },
        {
          id: 'standalone-ok-gesture-example',
          pattern: '^\\s*👌\\uFE0F?\\s*$',
          explanation: 'This usually means OK. In some settings it has also been used as a white supremacist signal. Adding a few words can make your meaning clear.',
          reading: 'https://education.adl.org/resources/hate-symbol/okay-hand-gesture',
        },
        { id: 'threat-example', pattern: '^i will hurt you$', action: 'review' },
      ],
    },
  });
  assert.equal(language({ id: '1', text: 'Looks good 👌' }).action, 'pass');
  const gesture = language({ id: '4', text: '👌' });
  assert.equal(gesture.action, 'private-nudge');
  assert.equal(gesture.rule, 'standalone-ok-gesture-example');
  assert.equal(language({ id: '4', text: 'Looks good 👌' }).action, 'resolved');
  assert.equal(language({ id: '2', text: 'You are worthless' }).action, 'private-nudge');
  assert.equal(language({ id: '2', text: 'You are worthless' }).action, 'pass');
  assert.equal(language({ id: '2', text: 'This change breaks the build' }).action, 'resolved');
  assert.equal(language({ id: '3', text: 'I will hurt you' }).action, 'review');
});
