const express = require('express');
const orchestrator = require('../services/orchestrator');

const router = express.Router();

// POST /api/pipeline — run full ingestion + matching pipeline
router.post('/', async (req, res, next) => {
  try {
    const { capabilitySources, clientSources, companyName } = req.body;

    if (!capabilitySources?.length && !clientSources?.length) {
      return res.status(400).json({ error: 'At least one source is required' });
    }

    const result = await orchestrator.fullPipeline(
      capabilitySources || [],
      clientSources || [],
      companyName || ''
    );

    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
