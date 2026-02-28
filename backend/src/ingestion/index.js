const path = require('path');
const logger = require('../utils/logger');
const { parsePdf } = require('./pdfParser');
const { parseWord } = require('./wordParser');
const { parseExcel } = require('./excelParser');
const { parseUrl } = require('./urlParser');
const { parseSharePoint } = require('./sharepointParser');

const PARSERS = {
  '.pdf': parsePdf,
  '.doc': parseWord,
  '.docx': parseWord,
  '.xlsx': parseExcel,
  '.xls': parseExcel,
};

async function ingestFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const parser = PARSERS[ext];

  if (!parser) {
    throw new Error(`Unsupported file type: ${ext}`);
  }

  logger.info(`Ingesting file: ${filePath} (type: ${ext})`);
  return parser(filePath);
}

async function ingestUrl(url) {
  // Detect if it's a SharePoint URL
  if (url.includes('.sharepoint.com')) {
    return parseSharePoint(url);
  }
  return parseUrl(url);
}

async function ingestSource(source) {
  if (source.startsWith('http://') || source.startsWith('https://')) {
    return ingestUrl(source);
  }
  return ingestFile(source);
}

module.exports = { ingestFile, ingestUrl, ingestSource };
