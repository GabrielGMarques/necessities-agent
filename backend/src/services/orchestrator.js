const { ingestSource } = require('../ingestion');
const capabilityExtractor = require('../agents/capabilityExtractor');
const clientExtractor = require('../agents/clientExtractor');
const matchingAgent = require('../agents/matchingAgent');
const logger = require('../utils/logger');

class Orchestrator {
  async ingestCapabilitySource(source, companyName) {
    logger.info(`Orchestrator: Ingesting capability source — ${source}`);

    const { text, metadata } = await ingestSource(source);

    const capabilities = await capabilityExtractor.extractAndStore(text, {
      ...metadata,
      companyName,
    });

    return {
      source,
      capabilitiesFound: capabilities.length,
      capabilities: capabilities.map(c => ({
        id: c._id,
        name: c.name,
        category: c.category,
      })),
    };
  }

  async ingestClientSource(source) {
    logger.info(`Orchestrator: Ingesting client source — ${source}`);

    const { text, metadata } = await ingestSource(source);

    const clients = await clientExtractor.extractAndStore(text, metadata);

    return {
      source,
      clientsFound: clients.length,
      clients: clients.map(c => ({
        id: c._id,
        name: c.name,
        industry: c.industry,
        needsCount: c.needs.length,
      })),
    };
  }

  async runMatching(clientId) {
    if (clientId) {
      return matchingAgent.matchClientNeeds(clientId);
    }
    return matchingAgent.matchAllClients();
  }

  async fullPipeline(capabilitySources, clientSources, companyName) {
    logger.info('Orchestrator: Starting full pipeline');

    // 1. Ingest capability sources
    const capResults = [];
    for (const source of capabilitySources) {
      try {
        const result = await this.ingestCapabilitySource(source, companyName);
        capResults.push(result);
      } catch (err) {
        logger.error(`Failed to ingest capability source ${source}: ${err.message}`);
        capResults.push({ source, error: err.message });
      }
    }

    // 2. Ingest client sources
    const clientResults = [];
    for (const source of clientSources) {
      try {
        const result = await this.ingestClientSource(source);
        clientResults.push(result);
      } catch (err) {
        logger.error(`Failed to ingest client source ${source}: ${err.message}`);
        clientResults.push({ source, error: err.message });
      }
    }

    // 3. Run matching
    const matchResults = await this.runMatching();

    return {
      capabilities: capResults,
      clients: clientResults,
      matches: matchResults,
    };
  }
}

module.exports = new Orchestrator();
