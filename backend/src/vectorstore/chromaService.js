const { ChromaClient } = require('chromadb');
const config = require('../config');
const logger = require('../utils/logger');

const COLLECTIONS = {
  CAPABILITIES: 'capabilities',
  CLIENTS: 'clients',
};

let client = null;

function getClient() {
  if (!client) {
    client = new ChromaClient({ path: config.chroma.url });
  }
  return client;
}

async function getOrCreateCollection(name) {
  const chroma = getClient();
  return chroma.getOrCreateCollection({
    name,
    metadata: { 'hnsw:space': 'cosine' },
  });
}

async function addDocuments(collectionName, documents) {
  const collection = await getOrCreateCollection(collectionName);

  const ids = documents.map(d => d.id);
  const texts = documents.map(d => d.text);
  const metadatas = documents.map(d => d.metadata || {});

  await collection.add({
    ids,
    documents: texts,
    metadatas,
  });

  logger.info(`Added ${documents.length} documents to collection "${collectionName}"`);
  return ids;
}

async function queryDocuments(collectionName, queryText, nResults = 10) {
  const collection = await getOrCreateCollection(collectionName);

  const results = await collection.query({
    queryTexts: [queryText],
    nResults,
  });

  return {
    ids: results.ids[0] || [],
    documents: results.documents[0] || [],
    metadatas: results.metadatas[0] || [],
    distances: results.distances[0] || [],
  };
}

async function deleteCollection(name) {
  const chroma = getClient();
  await chroma.deleteCollection({ name });
  logger.info(`Deleted collection "${name}"`);
}

module.exports = {
  COLLECTIONS,
  getOrCreateCollection,
  addDocuments,
  queryDocuments,
  deleteCollection,
};
