const fs = require('fs');
const pdfParse = require('pdf-parse');
const logger = require('../utils/logger');

async function parsePdf(filePath) {
  logger.info(`Parsing PDF: ${filePath}`);

  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);

  return {
    text: data.text,
    metadata: {
      pages: data.numpages,
      info: data.info,
      sourceType: 'pdf',
      sourceFile: filePath,
    },
  };
}

module.exports = { parsePdf };
