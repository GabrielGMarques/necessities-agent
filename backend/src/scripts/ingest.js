/**
 * CLI script to ingest capability or client sources.
 *
 * Usage:
 *   npm run ingest -- --type capability --source ./docs/services.pdf --company "Acme IT"
 *   npm run ingest -- --type client --source https://example.com
 */
require('dotenv').config();
const mongoose = require('mongoose');
const config = require('../config');
const orchestrator = require('../services/orchestrator');

const args = process.argv.slice(2);

function getArg(name) {
  const idx = args.indexOf(`--${name}`);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
}

async function main() {
  const type = getArg('type');
  const source = getArg('source');
  const company = getArg('company') || '';

  if (!type || !source) {
    console.log('Usage: npm run ingest -- --type <capability|client> --source <file-or-url> [--company "name"]');
    process.exit(1);
  }

  await mongoose.connect(config.mongodb.uri);
  console.log('Connected to MongoDB');

  if (type === 'capability') {
    const result = await orchestrator.ingestCapabilitySource(source, company);
    console.log(`Ingested ${result.capabilitiesFound} capabilities from ${source}`);
    console.log(JSON.stringify(result, null, 2));
  } else if (type === 'client') {
    const result = await orchestrator.ingestClientSource(source);
    console.log(`Ingested ${result.clientsFound} clients from ${source}`);
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.error(`Unknown type: ${type}. Use "capability" or "client".`);
    process.exit(1);
  }

  await mongoose.disconnect();
}

main().catch(err => {
  console.error('Ingestion failed:', err);
  process.exit(1);
});
