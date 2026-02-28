const express = require('express');
const multer = require('multer');
const path = require('path');
const { Capability } = require('../models');
const orchestrator = require('../services/orchestrator');

const router = express.Router();

const upload = multer({
  dest: path.join(__dirname, '../../uploads/capabilities'),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

// GET /api/capabilities — list all capabilities
router.get('/', async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (search) filter.$text = { $search: search };

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [capabilities, total] = await Promise.all([
      Capability.find(filter).skip(skip).limit(parseInt(limit, 10)).sort({ createdAt: -1 }),
      Capability.countDocuments(filter),
    ]);

    res.json({ data: capabilities, total, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  } catch (err) {
    next(err);
  }
});

// GET /api/capabilities/stats — capability statistics
router.get('/stats', async (req, res, next) => {
  try {
    const stats = await Capability.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const total = await Capability.countDocuments();
    res.json({ total, byCategory: stats });
  } catch (err) {
    next(err);
  }
});

// GET /api/capabilities/:id
router.get('/:id', async (req, res, next) => {
  try {
    const capability = await Capability.findById(req.params.id);
    if (!capability) return res.status(404).json({ error: 'Capability not found' });
    res.json(capability);
  } catch (err) {
    next(err);
  }
});

// POST /api/capabilities/ingest/file — ingest a file for capabilities
router.post('/ingest/file', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const companyName = req.body.companyName || '';
    const result = await orchestrator.ingestCapabilitySource(req.file.path, companyName);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/capabilities/ingest/url — ingest a URL for capabilities
router.post('/ingest/url', async (req, res, next) => {
  try {
    const { url, companyName } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    const result = await orchestrator.ingestCapabilitySource(url, companyName || '');
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/capabilities/:id
router.delete('/:id', async (req, res, next) => {
  try {
    await Capability.findByIdAndDelete(req.params.id);
    res.json({ message: 'Capability deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
