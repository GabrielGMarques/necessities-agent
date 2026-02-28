const express = require('express');
const multer = require('multer');
const path = require('path');
const { Client } = require('../models');
const orchestrator = require('../services/orchestrator');

const router = express.Router();

const upload = multer({
  dest: path.join(__dirname, '../../uploads/clients'),
  limits: { fileSize: 50 * 1024 * 1024 },
});

// GET /api/clients
router.get('/', async (req, res, next) => {
  try {
    const { industry, search, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (industry) filter.industry = industry;
    if (search) filter.$text = { $search: search };

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [clients, total] = await Promise.all([
      Client.find(filter).skip(skip).limit(parseInt(limit, 10)).sort({ createdAt: -1 }),
      Client.countDocuments(filter),
    ]);

    res.json({ data: clients, total, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  } catch (err) {
    next(err);
  }
});

// GET /api/clients/stats
router.get('/stats', async (req, res, next) => {
  try {
    const stats = await Client.aggregate([
      { $group: { _id: '$industry', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const total = await Client.countDocuments();
    const totalNeeds = await Client.aggregate([
      { $unwind: '$needs' },
      { $count: 'total' },
    ]);

    res.json({
      total,
      totalNeeds: totalNeeds[0]?.total || 0,
      byIndustry: stats,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/clients/:id
router.get('/:id', async (req, res, next) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) return res.status(404).json({ error: 'Client not found' });
    res.json(client);
  } catch (err) {
    next(err);
  }
});

// POST /api/clients/ingest/file
router.post('/ingest/file', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const result = await orchestrator.ingestClientSource(req.file.path);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/clients/ingest/url
router.post('/ingest/url', async (req, res, next) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    const result = await orchestrator.ingestClientSource(url);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/clients/:id
router.delete('/:id', async (req, res, next) => {
  try {
    await Client.findByIdAndDelete(req.params.id);
    res.json({ message: 'Client deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
