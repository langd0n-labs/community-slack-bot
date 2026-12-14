const loaders = {
  language: () => require('./language.cjs'),
};

function loadFeatures(config) {
  const features = {};
  for (const [name, settings] of Object.entries(config)) {
    if (!settings.enabled) continue;
    if (!Object.hasOwn(loaders, name)) throw new Error(`Unknown feature: ${name}`);
    features[name] = loaders[name]()(settings);
  }
  return features;
}

module.exports = { loadFeatures };
