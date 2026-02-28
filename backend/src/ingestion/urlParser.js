const axios = require('axios');
const cheerio = require('cheerio');
const logger = require('../utils/logger');

async function parseUrl(url) {
  logger.info(`Fetching and parsing URL: ${url}`);

  const response = await axios.get(url, {
    timeout: 30000,
    headers: {
      'User-Agent': 'RAG-Client-Matching-Agent/1.0',
    },
  });

  const $ = cheerio.load(response.data);

  // Remove scripts, styles, nav, footer
  $('script, style, nav, footer, header, aside').remove();

  // Extract meaningful content
  const title = $('title').text().trim();
  const metaDescription = $('meta[name="description"]').attr('content') || '';

  // Get main content areas
  const contentSelectors = ['main', 'article', '.content', '#content', '.main', '#main', 'body'];
  let bodyText = '';

  for (const selector of contentSelectors) {
    const el = $(selector);
    if (el.length > 0) {
      bodyText = el.text().replace(/\s+/g, ' ').trim();
      if (bodyText.length > 100) break;
    }
  }

  // Extract links for potential follow-up
  const links = [];
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    const text = $(el).text().trim();
    if (href && text && !href.startsWith('#') && !href.startsWith('javascript:')) {
      links.push({ href, text });
    }
  });

  return {
    text: `${title}\n${metaDescription}\n\n${bodyText}`,
    metadata: {
      title,
      metaDescription,
      linksCount: links.length,
      links: links.slice(0, 50),
      sourceType: 'url',
      sourceFile: url,
    },
  };
}

module.exports = { parseUrl };
