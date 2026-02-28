const BaseAgent = require('./baseAgent');
const { v4: uuidv4 } = require('uuid');
const { chunkText } = require('../utils/chunker');
const { COLLECTIONS, addDocuments } = require('../vectorstore/chromaService');
const { Client } = require('../models');
const logger = require('../utils/logger');

const SYSTEM_PROMPT = `You are an expert at analyzing potential client information and identifying their IT needs.

Given text from various sources (company websites, RFPs, industry reports, business documents), identify potential clients and their technology/service needs.

For each potential client found, provide:
- name: Company or organization name
- industry: Their industry sector
- description: Brief description of the organization
- website: Their website URL if mentioned
- needs: Array of objects with:
  - need: Description of the IT need or pain point
  - priority: "high", "medium", or "low" based on urgency/importance signals
  - context: Why this need exists (business driver)
- contactInfo: Any contact information found (email, phone, address)

Return a JSON array. Example:
\`\`\`json
[
  {
    "name": "Acme Healthcare",
    "industry": "Healthcare",
    "description": "Regional hospital network with 12 facilities",
    "website": "https://acmehealthcare.example.com",
    "needs": [
      {
        "need": "Electronic Health Records system modernization",
        "priority": "high",
        "context": "Current system is legacy and causing compliance issues"
      },
      {
        "need": "Cloud infrastructure migration",
        "priority": "medium",
        "context": "Looking to reduce on-premise infrastructure costs"
      }
    ],
    "contactInfo": {
      "email": "it@acmehealthcare.example.com"
    }
  }
]
\`\`\`

If no potential clients are found, return an empty array: []
Look for signals of IT needs: digital transformation mentions, technology challenges, growth plans, compliance requirements, RFP language.`;

class ClientExtractorAgent extends BaseAgent {
  constructor() {
    super('ClientExtractor', SYSTEM_PROMPT);
  }

  async extract(text, sourceMetadata = {}) {
    const chunks = chunkText(text, 3000, 200);
    const allClients = [];

    for (const chunk of chunks) {
      const prompt = `Analyze the following text and identify potential clients and their IT/technology needs:\n\n---\n${chunk}\n---`;

      try {
        const clients = await this.invokeWithJson(prompt);
        if (Array.isArray(clients)) {
          allClients.push(
            ...clients.map(c => ({ ...c, ...sourceMetadata }))
          );
        }
      } catch (err) {
        logger.warn(`Failed to extract clients from chunk: ${err.message}`);
      }
    }

    // Deduplicate by name
    const seen = new Map();
    for (const client of allClients) {
      const key = client.name.toLowerCase();
      if (seen.has(key)) {
        // Merge needs
        const existing = seen.get(key);
        existing.needs = [...(existing.needs || []), ...(client.needs || [])];
      } else {
        seen.set(key, client);
      }
    }

    const unique = Array.from(seen.values());
    logger.info(`Extracted ${unique.length} unique clients from source`);
    return unique;
  }

  async extractAndStore(text, sourceMetadata = {}) {
    const clients = await this.extract(text, sourceMetadata);
    const stored = [];

    for (const cl of clients) {
      const docId = uuidv4();

      const doc = await Client.create({
        name: cl.name,
        industry: cl.industry,
        website: cl.website,
        description: cl.description,
        needs: cl.needs || [],
        sourceFile: cl.sourceFile || sourceMetadata.sourceFile,
        sourceType: cl.sourceType || sourceMetadata.sourceType,
        contactInfo: cl.contactInfo || {},
        embedding: docId,
      });

      const needsText = (cl.needs || []).map(n => n.need).join('. ');
      await addDocuments(COLLECTIONS.CLIENTS, [
        {
          id: docId,
          text: `${cl.name} (${cl.industry || 'Unknown'}): ${cl.description || ''}. Needs: ${needsText}`,
          metadata: {
            mongoId: doc._id.toString(),
            industry: cl.industry || '',
            name: cl.name,
          },
        },
      ]);

      stored.push(doc);
    }

    logger.info(`Stored ${stored.length} clients in DB and vector store`);
    return stored;
  }
}

module.exports = new ClientExtractorAgent();
