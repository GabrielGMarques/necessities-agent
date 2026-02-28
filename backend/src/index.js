const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const config = require('./config');
const logger = require('./utils/logger');

const capabilitiesRouter = require('./routes/capabilities');
const clientsRouter = require('./routes/clients');
const matchesRouter = require('./routes/matches');
const pipelineRouter = require('./routes/pipeline');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/capabilities', capabilitiesRouter);
app.use('/api/clients', clientsRouter);
app.use('/api/matches', matchesRouter);
app.use('/api/pipeline', pipelineRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// Error handler
app.use((err, req, res, _next) => {
  logger.error(err.stack || err.message);
  res.status(err.status || 500).json({
    error: config.server.env === 'production' ? 'Internal server error' : err.message,
  });
});

// Start server
async function start() {
  try {
    await mongoose.connect(config.mongodb.uri);
    logger.info('Connected to MongoDB');

    app.listen(config.server.port, () => {
      logger.info(`Server running on port ${config.server.port}`);
    });
  } catch (err) {
    logger.error(`Failed to start: ${err.message}`);
    process.exit(1);
  }
}

start();

module.exports = app;
