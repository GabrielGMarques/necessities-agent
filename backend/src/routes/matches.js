const express = require('express');
const { Match } = require('../models');
const orchestrator = require('../services/orchestrator');

const router = express.Router();

// GET /api/matches
router.get('/', async (req, res, next) => {
  try {
    const { status, minScore, page = 1, limit = 50, sort = '-overallScore' } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (minScore) filter.overallScore = { $gte: parseFloat(minScore) };

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [matches, total] = await Promise.all([
      Match.find(filter)
        .populate('client')
        .populate('matchedCapabilities.capability')
        .skip(skip)
        .limit(parseInt(limit, 10))
        .sort(sort),
      Match.countDocuments(filter),
    ]);

    res.json({ data: matches, total, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  } catch (err) {
    next(err);
  }
});

// GET /api/matches/stats
router.get('/stats', async (req, res, next) => {
  try {
    const total = await Match.countDocuments();
    const byStatus = await Match.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 }, avgScore: { $avg: '$overallScore' } } },
    ]);
    const avgScore = await Match.aggregate([
      { $group: { _id: null, avg: { $avg: '$overallScore' } } },
    ]);
    const topMatches = await Match.find()
      .populate('client')
      .sort('-overallScore')
      .limit(5);

    res.json({
      total,
      averageScore: avgScore[0]?.avg || 0,
      byStatus,
      topMatches,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/matches/:id
router.get('/:id', async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('client')
      .populate('matchedCapabilities.capability');
    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json(match);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/matches/:id — update status, assignedTo, notes
router.patch('/:id', async (req, res, next) => {
  try {
    const { status, assignedTo, notes } = req.body;
    const update = { updatedAt: new Date() };

    if (status) update.status = status;
    if (assignedTo !== undefined) update.assignedTo = assignedTo;
    if (notes !== undefined) update.notes = notes;

    const match = await Match.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('client')
      .populate('matchedCapabilities.capability');

    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json(match);
  } catch (err) {
    next(err);
  }
});

// POST /api/matches/run — trigger matching for a specific client or all
router.post('/run', async (req, res, next) => {
  try {
    const { clientId } = req.body;
    const result = await orchestrator.runMatching(clientId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/matches/run-all — trigger full pipeline
router.post('/run-all', async (req, res, next) => {
  try {
    const result = await orchestrator.runMatching();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
