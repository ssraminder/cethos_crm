const { Hono } = require('hono');
const { prisma } = require('@cethos/database');
const { parseCSV, toCSV, isValidEmail, sanitizeString, getPaginationMeta } = require('@cethos/shared');

const app = new Hono();

// List all contacts with pagination and filtering
app.get('/', async (c) => {
  try {
    const page = parseInt(c.req.query('page') || '1', 10);
    const limit = Math.min(parseInt(c.req.query('limit') || '50', 10), 100);
    const search = c.req.query('search');
    const status = c.req.query('status');
    const tag = c.req.query('tag');

    const where = {};

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { company: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status;
    }

    if (tag) {
      where.tags = { has: tag };
    }

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.contact.count({ where }),
    ]);

    return c.json({
      data: contacts,
      pagination: getPaginationMeta(total, page, limit),
    });
  } catch (error) {
    console.error('Error listing contacts:', error);
    return c.json({ error: 'Failed to list contacts' }, 500);
  }
});

// Get single contact
app.get('/:id', async (c) => {
  try {
    const { id } = c.req.param();

    const contact = await prisma.contact.findUnique({
      where: { id },
      include: {
        lists: {
          include: {
            list: true,
          },
        },
      },
    });

    if (!contact) {
      return c.json({ error: 'Contact not found' }, 404);
    }

    return c.json({ data: contact });
  } catch (error) {
    console.error('Error getting contact:', error);
    return c.json({ error: 'Failed to get contact' }, 500);
  }
});

// Create contact
app.post('/', async (c) => {
  try {
    const body = await c.req.json();

    if (!body.email || !isValidEmail(body.email)) {
      return c.json({ error: 'Valid email is required' }, 400);
    }

    // Check for duplicate
    const existing = await prisma.contact.findUnique({
      where: { email: body.email.toLowerCase() },
    });

    if (existing) {
      return c.json({ error: 'Contact with this email already exists' }, 409);
    }

    const contact = await prisma.contact.create({
      data: {
        email: body.email.toLowerCase(),
        firstName: sanitizeString(body.firstName),
        lastName: sanitizeString(body.lastName),
        company: sanitizeString(body.company),
        title: sanitizeString(body.title),
        phone: sanitizeString(body.phone),
        linkedinUrl: sanitizeString(body.linkedinUrl),
        website: sanitizeString(body.website),
        notes: sanitizeString(body.notes),
        tags: body.tags || [],
        customFields: body.customFields || {},
      },
    });

    return c.json({ data: contact }, 201);
  } catch (error) {
    console.error('Error creating contact:', error);
    return c.json({ error: 'Failed to create contact' }, 500);
  }
});

// Update contact
app.put('/:id', async (c) => {
  try {
    const { id } = c.req.param();
    const body = await c.req.json();

    const existing = await prisma.contact.findUnique({ where: { id } });
    if (!existing) {
      return c.json({ error: 'Contact not found' }, 404);
    }

    // If email is being changed, check for duplicates
    if (body.email && body.email.toLowerCase() !== existing.email) {
      if (!isValidEmail(body.email)) {
        return c.json({ error: 'Invalid email format' }, 400);
      }

      const duplicate = await prisma.contact.findUnique({
        where: { email: body.email.toLowerCase() },
      });

      if (duplicate) {
        return c.json({ error: 'Contact with this email already exists' }, 409);
      }
    }

    const contact = await prisma.contact.update({
      where: { id },
      data: {
        ...(body.email && { email: body.email.toLowerCase() }),
        ...(body.firstName !== undefined && { firstName: sanitizeString(body.firstName) }),
        ...(body.lastName !== undefined && { lastName: sanitizeString(body.lastName) }),
        ...(body.company !== undefined && { company: sanitizeString(body.company) }),
        ...(body.title !== undefined && { title: sanitizeString(body.title) }),
        ...(body.phone !== undefined && { phone: sanitizeString(body.phone) }),
        ...(body.linkedinUrl !== undefined && { linkedinUrl: sanitizeString(body.linkedinUrl) }),
        ...(body.website !== undefined && { website: sanitizeString(body.website) }),
        ...(body.notes !== undefined && { notes: sanitizeString(body.notes) }),
        ...(body.tags !== undefined && { tags: body.tags }),
        ...(body.customFields !== undefined && { customFields: body.customFields }),
        ...(body.status !== undefined && { status: body.status }),
      },
    });

    return c.json({ data: contact });
  } catch (error) {
    console.error('Error updating contact:', error);
    return c.json({ error: 'Failed to update contact' }, 500);
  }
});

// Delete contact
app.delete('/:id', async (c) => {
  try {
    const { id } = c.req.param();

    const existing = await prisma.contact.findUnique({ where: { id } });
    if (!existing) {
      return c.json({ error: 'Contact not found' }, 404);
    }

    await prisma.contact.delete({ where: { id } });

    return c.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Error deleting contact:', error);
    return c.json({ error: 'Failed to delete contact' }, 500);
  }
});

// Import contacts from CSV
app.post('/import', async (c) => {
  try {
    const body = await c.req.json();

    if (!body.csv) {
      return c.json({ error: 'CSV content is required' }, 400);
    }

    const duplicateAction = body.duplicateAction || 'skip'; // skip, update, error
    const contacts = parseCSV(body.csv);

    if (contacts.length === 0) {
      return c.json({ error: 'No valid contacts found in CSV' }, 400);
    }

    const results = {
      imported: 0,
      updated: 0,
      skipped: 0,
      errors: [],
    };

    for (const contact of contacts) {
      if (!contact.email || !isValidEmail(contact.email)) {
        results.errors.push({ email: contact.email || 'unknown', error: 'Invalid email' });
        continue;
      }

      const email = contact.email.toLowerCase();
      const existing = await prisma.contact.findUnique({ where: { email } });

      if (existing) {
        if (duplicateAction === 'skip') {
          results.skipped++;
          continue;
        } else if (duplicateAction === 'update') {
          await prisma.contact.update({
            where: { email },
            data: {
              firstName: sanitizeString(contact.firstName) || existing.firstName,
              lastName: sanitizeString(contact.lastName) || existing.lastName,
              company: sanitizeString(contact.company) || existing.company,
              title: sanitizeString(contact.title) || existing.title,
              phone: sanitizeString(contact.phone) || existing.phone,
              linkedinUrl: sanitizeString(contact.linkedinUrl) || existing.linkedinUrl,
              website: sanitizeString(contact.website) || existing.website,
              notes: sanitizeString(contact.notes) || existing.notes,
            },
          });
          results.updated++;
          continue;
        } else {
          results.errors.push({ email, error: 'Duplicate email' });
          continue;
        }
      }

      await prisma.contact.create({
        data: {
          email,
          firstName: sanitizeString(contact.firstName),
          lastName: sanitizeString(contact.lastName),
          company: sanitizeString(contact.company),
          title: sanitizeString(contact.title),
          phone: sanitizeString(contact.phone),
          linkedinUrl: sanitizeString(contact.linkedinUrl),
          website: sanitizeString(contact.website),
          notes: sanitizeString(contact.notes),
          tags: contact.tags ? contact.tags.split(',').map(t => t.trim()) : [],
        },
      });
      results.imported++;
    }

    return c.json({
      message: 'Import completed',
      results,
    });
  } catch (error) {
    console.error('Error importing contacts:', error);
    return c.json({ error: 'Failed to import contacts' }, 500);
  }
});

// Export contacts to CSV
app.get('/export/csv', async (c) => {
  try {
    const status = c.req.query('status');
    const listId = c.req.query('listId');

    const where = {};

    if (status) {
      where.status = status;
    }

    if (listId) {
      where.lists = {
        some: { listId },
      };
    }

    const contacts = await prisma.contact.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const fields = ['email', 'firstName', 'lastName', 'company', 'title', 'phone', 'linkedinUrl', 'website', 'notes', 'status'];
    const csv = toCSV(contacts, fields);

    c.header('Content-Type', 'text/csv');
    c.header('Content-Disposition', 'attachment; filename="contacts.csv"');

    return c.body(csv);
  } catch (error) {
    console.error('Error exporting contacts:', error);
    return c.json({ error: 'Failed to export contacts' }, 500);
  }
});

// Bulk delete contacts
app.post('/bulk-delete', async (c) => {
  try {
    const body = await c.req.json();

    if (!body.ids || !Array.isArray(body.ids) || body.ids.length === 0) {
      return c.json({ error: 'Array of contact IDs is required' }, 400);
    }

    const result = await prisma.contact.deleteMany({
      where: { id: { in: body.ids } },
    });

    return c.json({
      message: 'Contacts deleted successfully',
      count: result.count,
    });
  } catch (error) {
    console.error('Error bulk deleting contacts:', error);
    return c.json({ error: 'Failed to delete contacts' }, 500);
  }
});

// Add tags to contacts
app.post('/bulk-tag', async (c) => {
  try {
    const body = await c.req.json();

    if (!body.ids || !Array.isArray(body.ids) || body.ids.length === 0) {
      return c.json({ error: 'Array of contact IDs is required' }, 400);
    }

    if (!body.tags || !Array.isArray(body.tags) || body.tags.length === 0) {
      return c.json({ error: 'Array of tags is required' }, 400);
    }

    // Get current contacts
    const contacts = await prisma.contact.findMany({
      where: { id: { in: body.ids } },
    });

    // Update each contact with new tags
    let updated = 0;
    for (const contact of contacts) {
      const newTags = [...new Set([...contact.tags, ...body.tags])];
      await prisma.contact.update({
        where: { id: contact.id },
        data: { tags: newTags },
      });
      updated++;
    }

    return c.json({
      message: 'Tags added successfully',
      updated,
    });
  } catch (error) {
    console.error('Error adding tags:', error);
    return c.json({ error: 'Failed to add tags' }, 500);
  }
});

module.exports = app;
