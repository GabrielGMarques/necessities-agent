const axios = require('axios');
const config = require('../config');
const logger = require('../utils/logger');

class SharePointClient {
  constructor() {
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  async getAccessToken() {
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    const { tenantId, clientId, clientSecret } = config.sharepoint;

    if (!tenantId || !clientId || !clientSecret) {
      throw new Error('SharePoint credentials not configured. Set SHAREPOINT_TENANT_ID, SHAREPOINT_CLIENT_ID, SHAREPOINT_CLIENT_SECRET.');
    }

    const tokenUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`;

    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', clientId);
    params.append('client_secret', clientSecret);
    params.append('scope', 'https://graph.microsoft.com/.default');

    const response = await axios.post(tokenUrl, params);
    this.accessToken = response.data.access_token;
    this.tokenExpiry = Date.now() + (response.data.expires_in - 60) * 1000;

    return this.accessToken;
  }

  async graphRequest(endpoint) {
    const token = await this.getAccessToken();
    const response = await axios.get(`https://graph.microsoft.com/v1.0${endpoint}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  }

  async listSiteFiles(siteId, driveId) {
    logger.info(`Listing files from SharePoint site: ${siteId}`);
    const data = await this.graphRequest(`/sites/${siteId}/drives/${driveId}/root/children`);
    return data.value;
  }

  async downloadFile(siteId, driveId, itemId) {
    const token = await this.getAccessToken();
    const response = await axios.get(
      `https://graph.microsoft.com/v1.0/sites/${siteId}/drives/${driveId}/items/${itemId}/content`,
      {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'arraybuffer',
      }
    );
    return response.data;
  }

  async getSitePages(siteId) {
    logger.info(`Fetching pages from SharePoint site: ${siteId}`);
    const data = await this.graphRequest(`/sites/${siteId}/pages`);
    return data.value;
  }

  async getPageContent(siteId, pageId) {
    const data = await this.graphRequest(`/sites/${siteId}/pages/${pageId}`);
    return {
      text: data.description || '',
      title: data.title || '',
      metadata: {
        webUrl: data.webUrl,
        createdDateTime: data.createdDateTime,
        lastModifiedDateTime: data.lastModifiedDateTime,
        sourceType: 'sharepoint',
        sourceFile: data.webUrl,
      },
    };
  }
}

const sharepointClient = new SharePointClient();

async function parseSharePoint(siteUrl) {
  logger.info(`Parsing SharePoint site: ${siteUrl}`);

  // Extract site ID from URL (simplified — in production, resolve via Graph API)
  const siteData = await sharepointClient.graphRequest(
    `/sites/${new URL(siteUrl).hostname}:${new URL(siteUrl).pathname}`
  );

  const pages = await sharepointClient.getSitePages(siteData.id);
  const results = [];

  for (const page of pages) {
    const content = await sharepointClient.getPageContent(siteData.id, page.id);
    results.push(content);
  }

  return {
    text: results.map(r => `${r.title}\n${r.text}`).join('\n\n'),
    pages: results,
    metadata: {
      siteId: siteData.id,
      siteName: siteData.displayName,
      pageCount: results.length,
      sourceType: 'sharepoint',
      sourceFile: siteUrl,
    },
  };
}

module.exports = { parseSharePoint, sharepointClient };
