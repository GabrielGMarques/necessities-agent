const BaseAgent = require('./baseAgent');
const { v4: uuidv4 } = require('uuid');
const { chunkText } = require('../utils/chunker');
const { COLLECTIONS, addDocuments } = require('../vectorstore/chromaService');
const { Capability } = require('../models');
const logger = require('../utils/logger');

const SYSTEM_PROMPT = `You are an expert at analyzing IT service company documentation and extracting their capabilities.

Given text from company documents (proposals, brochures, websites, presentations), extract all services, products, technologies, and solutions the company offers.

For each capability found, provide:
- name: A clear, concise name
- category: One of "service", "product", "technology", or "solution"
- description: A 2-3 sentence description of what it entails
- keywords: Relevant search keywords (5-10)

Return a JSON array of capabilities. Example:
\`\`\`json
[
  {
    "name": "Cloud Migration Services",
    "category": "service",
    "description": "End-to-end cloud migration including assessment, planning, execution, and optimization. Supports AWS, Azure, and GCP migrations.",
    "keywords": ["cloud", "migration", "AWS", "Azure", "GCP", "infrastructure", "modernization"]
  }
]
\`\`\`

If the text does not contain any IT capabilities, return an empty array: []
Be thorough — capture every service, product, and technology mentioned.`;

class CapabilityExtractorAgent extends BaseAgent {
  constructor() {
    super('CapabilityExtractor', SYSTEM_PROMPT);
  }

  async extract(text, sourceMetadata = {}) {
    const chunks = chunkText(text, 3000, 200);
    const allCapabilities = [];

    for (const chunk of chunks) {
      const prompt = `Analyze the following document text and extract all IT service capabilities:\n\n---\n${chunk}\n---`;

      try {
        const capabilities = await this.invokeWithJson(prompt);
        if (Array.isArray(capabilities)) {
          allCapabilities.push(
            ...capabilities.map(c => ({ ...c, ...sourceMetadata }))
          );
        }
      } catch (err) {
        logger.warn(`Failed to extract capabilities from chunk: ${err.message}`);
      }
    }

    // Deduplicate by name
    const seen = new Set();
    const unique = allCapabilities.filter(c => {
      const key = c.name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    logger.info(`Extracted ${unique.length} unique capabilities from source`);
    return unique;
  }

  async extractAndStore(text, sourceMetadata = {}) {
    const capabilities = await this.extract(text, sourceMetadata);
    const stored = [];

    for (const cap of capabilities) {
      const docId = uuidv4();

      // Store in MongoDB
      const doc = await Capability.create({
        name: cap.name,
        category: cap.category,
        description: cap.description,
        keywords: cap.keywords || [],
        sourceFile: cap.sourceFile || sourceMetadata.sourceFile,
        sourceType: cap.sourceType || sourceMetadata.sourceType,
        companyName: cap.companyName || sourceMetadata.companyName,
        embedding: docId,
      });

      // Store in vector DB
      await addDocuments(COLLECTIONS.CAPABILITIES, [
        {
          id: docId,
          text: `${cap.name}: ${cap.description}. Keywords: ${(cap.keywords || []).join(', ')}`,
          metadata: {
            mongoId: doc._id.toString(),
            category: cap.category,
            name: cap.name,
          },
        },
      ]);

      stored.push(doc);
    }

    logger.info(`Stored ${stored.length} capabilities in DB and vector store`);
    return stored;
  }
}

module.exports = new CapabilityExtractorAgent();
