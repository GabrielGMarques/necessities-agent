const BaseAgent = require('./baseAgent');
const { COLLECTIONS, queryDocuments } = require('../vectorstore/chromaService');
const { Capability, Client, Match } = require('../models');
const logger = require('../utils/logger');

const SYSTEM_PROMPT = `You are an expert sales analyst at an IT services company. Your job is to match your company's capabilities with potential client needs to generate actionable sales opportunities.

Given a client's needs and a list of your company's capabilities, analyze the match quality and provide:

1. For each client need, identify the most relevant capabilities
2. Score each match from 0.0 to 1.0 based on relevance
3. Provide reasoning for each match
4. Generate an overall opportunity score
5. Write a summary suitable for a sales team
6. Suggest a recommended next action

Return JSON in this format:
\`\`\`json
{
  "matches": [
    {
      "clientNeed": "The specific client need",
      "matchedCapabilities": [
        {
          "capabilityId": "the-mongo-id",
          "capabilityName": "Name of capability",
          "relevanceScore": 0.85,
          "reasoning": "Why this capability matches the need"
        }
      ],
      "overallScore": 0.85
    }
  ],
  "summary": "Executive summary of the opportunity",
  "recommendedAction": "Suggested next step for sales team"
}
\`\`\`

Be realistic with scores. A score of 0.8+ means strong match, 0.5-0.8 is moderate, below 0.5 is weak.
Focus on actionable insights that help the sales team prioritize outreach.`;

class MatchingAgent extends BaseAgent {
  constructor() {
    super('MatchingAgent', SYSTEM_PROMPT);
  }

  async matchClientNeeds(clientId) {
    const client = await Client.findById(clientId);
    if (!client) {
      throw new Error(`Client not found: ${clientId}`);
    }

    if (!client.needs || client.needs.length === 0) {
      logger.warn(`Client ${client.name} has no identified needs`);
      return [];
    }

    logger.info(`Matching capabilities for client: ${client.name} (${client.needs.length} needs)`);

    // For each need, find relevant capabilities via vector search
    const needsWithCapabilities = [];

    for (const need of client.needs) {
      const searchResults = await queryDocuments(
        COLLECTIONS.CAPABILITIES,
        need.need,
        10
      );

      const capabilityIds = searchResults.metadatas
        .map(m => m.mongoId)
        .filter(Boolean);

      const capabilities = await Capability.find({
        _id: { $in: capabilityIds },
      });

      needsWithCapabilities.push({
        need: need.need,
        priority: need.priority,
        context: need.context,
        relevantCapabilities: capabilities.map(c => ({
          id: c._id.toString(),
          name: c.name,
          category: c.category,
          description: c.description,
          keywords: c.keywords,
        })),
      });
    }

    // Ask the LLM to analyze matches
    const prompt = `
Client: ${client.name}
Industry: ${client.industry || 'Unknown'}
Description: ${client.description || 'N/A'}

Client Needs and Potentially Relevant Capabilities:
${JSON.stringify(needsWithCapabilities, null, 2)}

Analyze the matches between this client's needs and our capabilities. Score each match and provide actionable insights for the sales team.`;

    const analysis = await this.invokeWithJson(prompt);

    // Store matches in DB
    const storedMatches = [];

    for (const match of analysis.matches || []) {
      const matchedCaps = (match.matchedCapabilities || []).map(mc => ({
        capability: mc.capabilityId,
        relevanceScore: mc.relevanceScore,
        reasoning: mc.reasoning,
      }));

      const stored = await Match.create({
        client: client._id,
        clientNeed: match.clientNeed,
        matchedCapabilities: matchedCaps,
        overallScore: match.overallScore,
        summary: analysis.summary,
        recommendedAction: analysis.recommendedAction,
      });

      storedMatches.push(stored);
    }

    logger.info(`Created ${storedMatches.length} matches for client ${client.name}`);
    return {
      client: client.name,
      matches: storedMatches,
      summary: analysis.summary,
      recommendedAction: analysis.recommendedAction,
    };
  }

  async matchAllClients() {
    const clients = await Client.find({});
    const results = [];

    for (const client of clients) {
      try {
        const result = await this.matchClientNeeds(client._id);
        results.push(result);
      } catch (err) {
        logger.error(`Failed to match client ${client.name}: ${err.message}`);
      }
    }

    logger.info(`Completed matching for ${results.length} clients`);
    return results;
  }
}

module.exports = new MatchingAgent();
