const fs = require('fs');
const XLSX = require('xlsx');
const logger = require('../utils/logger');

async function parseExcel(filePath) {
  logger.info(`Parsing Excel file: ${filePath}`);

  const buffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(buffer, { type: 'buffer' });

  const sheets = {};
  let fullText = '';

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    sheets[sheetName] = jsonData;

    // Convert rows to readable text
    const headers = jsonData[0] || [];
    for (let i = 1; i < jsonData.length; i++) {
      const row = jsonData[i];
      const rowText = headers
        .map((h, idx) => (row[idx] != null ? `${h}: ${row[idx]}` : null))
        .filter(Boolean)
        .join(', ');
      if (rowText) {
        fullText += `${rowText}\n`;
      }
    }
    fullText += '\n';
  }

  return {
    text: fullText.trim(),
    sheets,
    metadata: {
      sheetNames: workbook.SheetNames,
      sourceType: 'excel',
      sourceFile: filePath,
    },
  };
}

module.exports = { parseExcel };
