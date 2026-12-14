const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadFeatures } = require('./index.cjs');
const { createSlackEventHandler } = require('./slack-events.cjs');

test('standalone gesture nudge survives Slack retries and resolves on edit', () => {
  const { language } = loadFeatures({
    language: { enabled: true, rules: [{ id: 'gesture-example', pattern: '^👌$' }] },
  });
  const handle = createSlackEventHandler({ language, allowedChannels: [{ team: 'T1', channel: 'C1' }] });
  const message = { type: 'message', channel: 'C1', ts: '1797270000.000100', user: 'U1', text: '👌' };
  const envelope = { type: 'event_callback', team_id: 'T1', event: message };

  assert.equal(handle({ ...envelope, team_id: 'T2' }), undefined);
  assert.equal(handle({ ...envelope, event: { ...message, bot_id: 'B1' } }), undefined);
  assert.equal(handle(envelope).action, 'private-nudge');
  assert.equal(handle(envelope), undefined);

  const edit = {
    ...envelope,
    event: {
      type: 'message', subtype: 'message_changed', channel: 'C1',
      message: { ...message, text: 'Looks good 👌', edited: { user: 'U1', ts: '1797270001.000100' } },
    },
  };
  assert.equal(handle(edit).action, 'resolved');
  assert.equal(handle(edit), undefined);
  assert.equal(handle(envelope), undefined);
});
