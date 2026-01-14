require('dotenv').config();

const { serve } = require('@hono/node-server');
const { Hono } = require('hono');
const { cors } = require('hono/cors');
const { logger } = require('hono/logger');

const healthRoutes = require('./routes/health');
const contactsRoutes = require('./routes/contacts');
const listsRoutes = require('./routes/lists');
const templatesRoutes = require('./routes/templates');
const domainsRoutes = require('./routes/domains');
const aiRoutes = require('./routes/ai.routes');

const app = new Hono();

// Middleware
app.use('*', logger());
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

// Routes
app.route('/api/health', healthRoutes);
app.route('/api/contacts', contactsRoutes);
app.route('/api/lists', listsRoutes);
app.route('/api/templates', templatesRoutes);
app.route('/api/domains', domainsRoutes);
app.route('/api/ai', aiRoutes);

// Root route
app.get('/', (c) => {
  return c.json({
    name: 'Cethos Outreach API',
    version: '2.0.0',
    endpoints: {
      health: '/api/health',
      contacts: '/api/contacts',
      lists: '/api/lists',
      templates: '/api/templates',
      domains: '/api/domains',
      ai: '/api/ai',
    },
  });
});

// 404 handler
app.notFound((c) => {
  return c.json({ error: 'Not Found', path: c.req.path }, 404);
});

// Error handler
app.onError((err, c) => {
  console.error('Server error:', err);
  return c.json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  }, 500);
});

const port = parseInt(process.env.PORT || '3000', 10);

console.log(`Starting Cethos Outreach API on port ${port}...`);

serve({
  fetch: app.fetch,
  port,
}, (info) => {
  console.log(`Server running at http://localhost:${info.port}`);
});
