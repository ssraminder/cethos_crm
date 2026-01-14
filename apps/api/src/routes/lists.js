const { Hono } = require('hono');
const { prisma } = require('@cethos/database');
const { getPaginationMeta } = require('@cethos/shared');

const app = new Hono();

// List all lists with pagination
app.get('/', async (c) => {
  try {
    const page = parseInt(c.req.query('page') || '1', 10);
    const limit = Math.min(parseInt(c.req.query('limit') || '50', 10), 100);

    const [lists, total] = await Promise.all([
      prisma.list.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { contacts: true },
          },
        },
      }),
      prisma.list.count(),
    ]);

    // Transform to include contact count
    const transformedLists = lists.map(list => ({
      ...list,
      contactCount: list._count.contacts,
      _count: undefined,
    }));

    return c.json({
      data: transformedLists,
      pagination: getPaginationMeta(total, page, limit),
    });
  } catch (error) {
    console.error('Error listing lists:', error);
    return c.json({ error: 'Failed to list lists' }, 500);
  }
});

// Get single list with contacts
app.get('/:id', async (c) => {
  try {
    const { id } = c.req.param();
    const includeContacts = c.req.query('includeContacts') === 'true';

    const list = await prisma.list.findUnique({
      where: { id },
      include: {
        _count: {
          select: { contacts: true },
        },
        ...(includeContacts && {
          contacts: {
            include: {
              contact: true,
            },
            orderBy: { addedAt: 'desc' },
          },
        }),
      },
    });

    if (!list) {
      return c.json({ error: 'List not found' }, 404);
    }

    const result = {
      ...list,
      contactCount: list._count.contacts,
      _count: undefined,
    };

    if (includeContacts) {
      result.contacts = list.contacts.map(cl => cl.contact);
    }

    return c.json({ data: result });
  } catch (error) {
    console.error('Error getting list:', error);
    return c.json({ error: 'Failed to get list' }, 500);
  }
});

// Create list
app.post('/', async (c) => {
  try {
    const body = await c.req.json();

    if (!body.name || body.name.trim() === '') {
      return c.json({ error: 'List name is required' }, 400);
    }

    const list = await prisma.list.create({
      data: {
        name: body.name.trim(),
        description: body.description?.trim() || null,
      },
    });

    return c.json({ data: list }, 201);
  } catch (error) {
    console.error('Error creating list:', error);
    return c.json({ error: 'Failed to create list' }, 500);
  }
});

// Update list
app.put('/:id', async (c) => {
  try {
    const { id } = c.req.param();
    const body = await c.req.json();

    const existing = await prisma.list.findUnique({ where: { id } });
    if (!existing) {
      return c.json({ error: 'List not found' }, 404);
    }

    const list = await prisma.list.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name.trim() }),
        ...(body.description !== undefined && { description: body.description?.trim() || null }),
      },
    });

    return c.json({ data: list });
  } catch (error) {
    console.error('Error updating list:', error);
    return c.json({ error: 'Failed to update list' }, 500);
  }
});

// Delete list
app.delete('/:id', async (c) => {
  try {
    const { id } = c.req.param();

    const existing = await prisma.list.findUnique({ where: { id } });
    if (!existing) {
      return c.json({ error: 'List not found' }, 404);
    }

    await prisma.list.delete({ where: { id } });

    return c.json({ message: 'List deleted successfully' });
  } catch (error) {
    console.error('Error deleting list:', error);
    return c.json({ error: 'Failed to delete list' }, 500);
  }
});

// Add contacts to list
app.post('/:id/contacts', async (c) => {
  try {
    const { id } = c.req.param();
    const body = await c.req.json();

    const list = await prisma.list.findUnique({ where: { id } });
    if (!list) {
      return c.json({ error: 'List not found' }, 404);
    }

    if (!body.contactIds || !Array.isArray(body.contactIds) || body.contactIds.length === 0) {
      return c.json({ error: 'Array of contact IDs is required' }, 400);
    }

    // Filter out contacts that are already in the list
    const existingRelations = await prisma.contactList.findMany({
      where: {
        listId: id,
        contactId: { in: body.contactIds },
      },
    });

    const existingContactIds = new Set(existingRelations.map(r => r.contactId));
    const newContactIds = body.contactIds.filter(cid => !existingContactIds.has(cid));

    if (newContactIds.length > 0) {
      await prisma.contactList.createMany({
        data: newContactIds.map(contactId => ({
          contactId,
          listId: id,
        })),
        skipDuplicates: true,
      });
    }

    return c.json({
      message: 'Contacts added to list',
      added: newContactIds.length,
      skipped: body.contactIds.length - newContactIds.length,
    });
  } catch (error) {
    console.error('Error adding contacts to list:', error);
    return c.json({ error: 'Failed to add contacts to list' }, 500);
  }
});

// Remove contacts from list
app.delete('/:id/contacts', async (c) => {
  try {
    const { id } = c.req.param();
    const body = await c.req.json();

    const list = await prisma.list.findUnique({ where: { id } });
    if (!list) {
      return c.json({ error: 'List not found' }, 404);
    }

    if (!body.contactIds || !Array.isArray(body.contactIds) || body.contactIds.length === 0) {
      return c.json({ error: 'Array of contact IDs is required' }, 400);
    }

    const result = await prisma.contactList.deleteMany({
      where: {
        listId: id,
        contactId: { in: body.contactIds },
      },
    });

    return c.json({
      message: 'Contacts removed from list',
      removed: result.count,
    });
  } catch (error) {
    console.error('Error removing contacts from list:', error);
    return c.json({ error: 'Failed to remove contacts from list' }, 500);
  }
});

// Get contacts in list with pagination
app.get('/:id/contacts', async (c) => {
  try {
    const { id } = c.req.param();
    const page = parseInt(c.req.query('page') || '1', 10);
    const limit = Math.min(parseInt(c.req.query('limit') || '50', 10), 100);

    const list = await prisma.list.findUnique({ where: { id } });
    if (!list) {
      return c.json({ error: 'List not found' }, 404);
    }

    const [contactLists, total] = await Promise.all([
      prisma.contactList.findMany({
        where: { listId: id },
        skip: (page - 1) * limit,
        take: limit,
        include: { contact: true },
        orderBy: { addedAt: 'desc' },
      }),
      prisma.contactList.count({ where: { listId: id } }),
    ]);

    const contacts = contactLists.map(cl => ({
      ...cl.contact,
      addedToListAt: cl.addedAt,
    }));

    return c.json({
      data: contacts,
      pagination: getPaginationMeta(total, page, limit),
    });
  } catch (error) {
    console.error('Error getting list contacts:', error);
    return c.json({ error: 'Failed to get list contacts' }, 500);
  }
});

module.exports = app;
