const { Hono } = require('hono');
const { prisma } = require('@cethos/database');

const app = new Hono();

// Basic health check
app.get('/', (c) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Database health check
app.get('/db', async (c) => {
  try {
    // Try a simple query to check database connectivity
    await prisma.$queryRaw`SELECT 1`;

    return c.json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Database health check failed:', error);
    return c.json({
      status: 'error',
      database: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString(),
    }, 503);
  }
});

// Detailed health check with stats
app.get('/stats', async (c) => {
  try {
    const [
      contactCount,
      listCount,
      templateCount,
      domainCount,
    ] = await Promise.all([
      prisma.contact.count(),
      prisma.list.count(),
      prisma.template.count(),
      prisma.domain.count(),
    ]);

    return c.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      stats: {
        contacts: contactCount,
        lists: listCount,
        templates: templateCount,
        domains: domainCount,
      },
    });
  } catch (error) {
    console.error('Stats health check failed:', error);
    return c.json({
      status: 'error',
      error: error.message,
      timestamp: new Date().toISOString(),
    }, 503);
  }
});

module.exports = app;
