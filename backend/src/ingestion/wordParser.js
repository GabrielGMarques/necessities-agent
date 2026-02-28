const fs = require('fs');
const mammoth = require('mammoth');
const logger = require('../utils/logger');

async function parseWord(filePath) {
  logger.info(`Parsing Word document: ${filePath}`);

  const buffer = fs.readFileSync(filePath);
  const result = await mammoth.extractRawText({ buffer });

  return {
    text: result.value,
    metadata: {
      warnings: result.messages,
      sourceType: 'word',
      sourceFile: filePath,
    },
  };
}

module.exports = { parseWord };
