module.exports = function createLanguageMonitor({ rules }) {
  const compiled = rules.map(rule => ({
    ...rule,
    expression: new RegExp(rule.pattern, 'iu'),
  }));
  const nudged = new Set();

  return function review({ id, text }) {
    const match = compiled.find(rule => rule.action === 'review' && rule.expression.test(text))
      ?? compiled.find(rule => rule.expression.test(text));

    if (!match) {
      return { action: nudged.delete(id) ? 'resolved' : 'pass' };
    }
    if (match.action === 'review') {
      nudged.delete(id);
      return { action: 'review', rule: match.id };
    }
    if (nudged.has(id)) return { action: 'pass' };
    nudged.add(id);
    return {
      action: 'private-nudge',
      rule: match.id,
      explanation: match.explanation,
      reading: match.reading,
      invitation: 'You can edit your message. I’ll check it again.',
    };
  };
};
