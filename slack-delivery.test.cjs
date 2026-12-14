const { test } = require('node:test');
const assert = require('node:assert/strict');
const { registerSlackDelivery } = require('./slack-delivery.cjs');

test('delivers private nudges, retries failures, and routes review separately', async () => {
  let listener;
  let failOnce = true;
  const sent = [];
  const app = { event: (name, handler) => { assert.equal(name, 'message'); listener = handler; } };
  const client = { chat: { postMessage: async payload => {
    if (failOnce) {
      failOnce = false;
      throw new Error('temporary failure');
    }
    sent.push(payload);
  } } };
  registerSlackDelivery(app, {
    language: ({ text }) => text === 'review'
      ? { action: 'review', rule: 'serious-example' }
      : { action: 'private-nudge', explanation: 'Some context', reading: 'https://example.org/guide' },
    allowedChannels: [{ team: 'T1', channel: 'C1' }],
    reviewChannels: new Map([['T1', 'CREVIEW']]),
  });

  const body = {
    type: 'event_callback', event_id: 'E1', team_id: 'T1',
    event: { type: 'message', user: 'U1', channel: 'C1', ts: '1797270000.000100', text: '👌' },
  };
  await assert.rejects(listener({ body, client }), /temporary failure/);
  await Promise.all([listener({ body, client }), listener({ body, client })]);
  await listener({ body, client });
  await listener({ body: {
    ...body, event_id: 'E2', event: { ...body.event, ts: '1797270000.000200', text: 'review' },
  }, client });

  assert.deepEqual(sent.map(message => message.channel), ['U1', 'CREVIEW']);
  assert.match(sent[0].text, /Some context/);
  assert.match(sent[1].text, /serious-example/);
});

test('disabled language guidance registers no Slack listener', () => {
  registerSlackDelivery({ event: () => assert.fail('unexpected listener') }, {});
});
