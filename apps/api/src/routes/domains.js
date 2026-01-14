const { Hono } = require('hono');
const { prisma } = require('@cethos/database');
const { getPaginationMeta } = require('@cethos/shared');

const app = new Hono();

// List all domains
app.get('/', async (c) => {
  try {
    const page = parseInt(c.req.query('page') || '1', 10);
    const limit = Math.min(parseInt(c.req.query('limit') || '50', 10), 100);
    const activeOnly = c.req.query('active') === 'true';

    const where = activeOnly ? { isActive: true } : {};

    const [domains, total] = await Promise.all([
      prisma.domain.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.domain.count({ where }),
    ]);

    return c.json({
      data: domains,
      pagination: getPaginationMeta(total, page, limit),
    });
  } catch (error) {
    console.error('Error listing domains:', error);
    return c.json({ error: 'Failed to list domains' }, 500);
  }
});

// Get single domain
app.get('/:id', async (c) => {
  try {
    const { id } = c.req.param();

    const domain = await prisma.domain.findUnique({
      where: { id },
    });

    if (!domain) {
      return c.json({ error: 'Domain not found' }, 404);
    }

    return c.json({ data: domain });
  } catch (error) {
    console.error('Error getting domain:', error);
    return c.json({ error: 'Failed to get domain' }, 500);
  }
});

// Create domain
app.post('/', async (c) => {
  try {
    const body = await c.req.json();

    if (!body.domain || body.domain.trim() === '') {
      return c.json({ error: 'Domain name is required' }, 400);
    }

    if (!body.senderEmail || body.senderEmail.trim() === '') {
      return c.json({ error: 'Sender email is required' }, 400);
    }

    if (!body.senderName || body.senderName.trim() === '') {
      return c.json({ error: 'Sender name is required' }, 400);
    }

    // Check for duplicate domain
    const existing = await prisma.domain.findUnique({
      where: { domain: body.domain.toLowerCase() },
    });

    if (existing) {
      return c.json({ error: 'Domain already exists' }, 409);
    }

    const domain = await prisma.domain.create({
      data: {
        domain: body.domain.toLowerCase().trim(),
        senderEmail: body.senderEmail.toLowerCase().trim(),
        senderName: body.senderName.trim(),
        dailyLimit: body.dailyLimit || 50,
        isActive: body.isActive !== false,
        isWarmed: body.isWarmed === true,
      },
    });

    return c.json({ data: domain }, 201);
  } catch (error) {
    console.error('Error creating domain:', error);
    return c.json({ error: 'Failed to create domain' }, 500);
  }
});

// Update domain
app.put('/:id', async (c) => {
  try {
    const { id } = c.req.param();
    const body = await c.req.json();

    const existing = await prisma.domain.findUnique({ where: { id } });
    if (!existing) {
      return c.json({ error: 'Domain not found' }, 404);
    }

    // If domain is being changed, check for duplicates
    if (body.domain && body.domain.toLowerCase() !== existing.domain) {
      const duplicate = await prisma.domain.findUnique({
        where: { domain: body.domain.toLowerCase() },
      });

      if (duplicate) {
        return c.json({ error: 'Domain already exists' }, 409);
      }
    }

    const domain = await prisma.domain.update({
      where: { id },
      data: {
        ...(body.domain !== undefined && { domain: body.domain.toLowerCase().trim() }),
        ...(body.senderEmail !== undefined && { senderEmail: body.senderEmail.toLowerCase().trim() }),
        ...(body.senderName !== undefined && { senderName: body.senderName.trim() }),
        ...(body.dailyLimit !== undefined && { dailyLimit: body.dailyLimit }),
        ...(body.isActive !== undefined && { isActive: body.isActive }),
        ...(body.isWarmed !== undefined && { isWarmed: body.isWarmed }),
        ...(body.isVerified !== undefined && { isVerified: body.isVerified }),
      },
    });

    return c.json({ data: domain });
  } catch (error) {
    console.error('Error updating domain:', error);
    return c.json({ error: 'Failed to update domain' }, 500);
  }
});

// Delete domain
app.delete('/:id', async (c) => {
  try {
    const { id } = c.req.param();

    const existing = await prisma.domain.findUnique({ where: { id } });
    if (!existing) {
      return c.json({ error: 'Domain not found' }, 404);
    }

    await prisma.domain.delete({ where: { id } });

    return c.json({ message: 'Domain deleted successfully' });
  } catch (error) {
    console.error('Error deleting domain:', error);
    return c.json({ error: 'Failed to delete domain' }, 500);
  }
});

// Reset daily send count for a domain
app.post('/:id/reset-count', async (c) => {
  try {
    const { id } = c.req.param();

    const existing = await prisma.domain.findUnique({ where: { id } });
    if (!existing) {
      return c.json({ error: 'Domain not found' }, 404);
    }

    const domain = await prisma.domain.update({
      where: { id },
      data: {
        sentToday: 0,
        lastResetAt: new Date(),
      },
    });

    return c.json({ data: domain });
  } catch (error) {
    console.error('Error resetting domain count:', error);
    return c.json({ error: 'Failed to reset domain count' }, 500);
  }
});

// Get domain stats
app.get('/:id/stats', async (c) => {
  try {
    const { id } = c.req.param();

    const domain = await prisma.domain.findUnique({ where: { id } });
    if (!domain) {
      return c.json({ error: 'Domain not found' }, 404);
    }

    // Get email stats for this domain
    const [totalSent, delivered, opened, clicked, bounced] = await Promise.all([
      prisma.email.count({ where: { domainId: id } }),
      prisma.email.count({ where: { domainId: id, status: 'DELIVERED' } }),
      prisma.email.count({ where: { domainId: id, status: 'OPENED' } }),
      prisma.email.count({ where: { domainId: id, status: 'CLICKED' } }),
      prisma.email.count({ where: { domainId: id, status: 'BOUNCED' } }),
    ]);

    return c.json({
      data: {
        domain: domain.domain,
        sentToday: domain.sentToday,
        dailyLimit: domain.dailyLimit,
        remainingToday: Math.max(0, domain.dailyLimit - domain.sentToday),
        stats: {
          totalSent,
          delivered,
          opened,
          clicked,
          bounced,
          openRate: totalSent > 0 ? ((opened / totalSent) * 100).toFixed(2) : 0,
          clickRate: totalSent > 0 ? ((clicked / totalSent) * 100).toFixed(2) : 0,
          bounceRate: totalSent > 0 ? ((bounced / totalSent) * 100).toFixed(2) : 0,
        },
      },
    });
  } catch (error) {
    console.error('Error getting domain stats:', error);
    return c.json({ error: 'Failed to get domain stats' }, 500);
  }
});

module.exports = app;
