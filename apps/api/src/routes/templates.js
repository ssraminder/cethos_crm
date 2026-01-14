const { Hono } = require('hono');
const { prisma } = require('@cethos/database');
const { getPaginationMeta, extractTemplateVariables, renderTemplate } = require('@cethos/shared');

const app = new Hono();

// List all templates with pagination
app.get('/', async (c) => {
  try {
    const page = parseInt(c.req.query('page') || '1', 10);
    const limit = Math.min(parseInt(c.req.query('limit') || '50', 10), 100);
    const activeOnly = c.req.query('active') === 'true';

    const where = activeOnly ? { isActive: true } : {};

    const [templates, total] = await Promise.all([
      prisma.template.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.template.count({ where }),
    ]);

    return c.json({
      data: templates,
      pagination: getPaginationMeta(total, page, limit),
    });
  } catch (error) {
    console.error('Error listing templates:', error);
    return c.json({ error: 'Failed to list templates' }, 500);
  }
});

// Get single template
app.get('/:id', async (c) => {
  try {
    const { id } = c.req.param();

    const template = await prisma.template.findUnique({
      where: { id },
    });

    if (!template) {
      return c.json({ error: 'Template not found' }, 404);
    }

    return c.json({ data: template });
  } catch (error) {
    console.error('Error getting template:', error);
    return c.json({ error: 'Failed to get template' }, 500);
  }
});

// Create template
app.post('/', async (c) => {
  try {
    const body = await c.req.json();

    if (!body.name || body.name.trim() === '') {
      return c.json({ error: 'Template name is required' }, 400);
    }

    if (!body.subject || body.subject.trim() === '') {
      return c.json({ error: 'Template subject is required' }, 400);
    }

    if (!body.body || body.body.trim() === '') {
      return c.json({ error: 'Template body is required' }, 400);
    }

    // Extract variables from subject and body
    const subjectVars = extractTemplateVariables(body.subject);
    const bodyVars = extractTemplateVariables(body.body);
    const variables = [...new Set([...subjectVars, ...bodyVars])];

    const template = await prisma.template.create({
      data: {
        name: body.name.trim(),
        subject: body.subject.trim(),
        body: body.body.trim(),
        variables,
        isActive: body.isActive !== false,
      },
    });

    return c.json({ data: template }, 201);
  } catch (error) {
    console.error('Error creating template:', error);
    return c.json({ error: 'Failed to create template' }, 500);
  }
});

// Update template
app.put('/:id', async (c) => {
  try {
    const { id } = c.req.param();
    const body = await c.req.json();

    const existing = await prisma.template.findUnique({ where: { id } });
    if (!existing) {
      return c.json({ error: 'Template not found' }, 404);
    }

    // Recalculate variables if subject or body changed
    let variables = existing.variables;
    const newSubject = body.subject?.trim() || existing.subject;
    const newBody = body.body?.trim() || existing.body;

    if (body.subject !== undefined || body.body !== undefined) {
      const subjectVars = extractTemplateVariables(newSubject);
      const bodyVars = extractTemplateVariables(newBody);
      variables = [...new Set([...subjectVars, ...bodyVars])];
    }

    const template = await prisma.template.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name.trim() }),
        ...(body.subject !== undefined && { subject: body.subject.trim() }),
        ...(body.body !== undefined && { body: body.body.trim() }),
        ...(body.isActive !== undefined && { isActive: body.isActive }),
        variables,
      },
    });

    return c.json({ data: template });
  } catch (error) {
    console.error('Error updating template:', error);
    return c.json({ error: 'Failed to update template' }, 500);
  }
});

// Delete template
app.delete('/:id', async (c) => {
  try {
    const { id } = c.req.param();

    const existing = await prisma.template.findUnique({ where: { id } });
    if (!existing) {
      return c.json({ error: 'Template not found' }, 404);
    }

    await prisma.template.delete({ where: { id } });

    return c.json({ message: 'Template deleted successfully' });
  } catch (error) {
    console.error('Error deleting template:', error);
    return c.json({ error: 'Failed to delete template' }, 500);
  }
});

// Preview template with contact data
app.post('/:id/preview', async (c) => {
  try {
    const { id } = c.req.param();
    const body = await c.req.json();

    const template = await prisma.template.findUnique({ where: { id } });
    if (!template) {
      return c.json({ error: 'Template not found' }, 404);
    }

    // If contactId is provided, use contact data
    let values = body.values || {};
    if (body.contactId) {
      const contact = await prisma.contact.findUnique({
        where: { id: body.contactId },
      });

      if (contact) {
        values = {
          firstName: contact.firstName || '',
          lastName: contact.lastName || '',
          email: contact.email,
          company: contact.company || '',
          title: contact.title || '',
          ...values,
        };
      }
    }

    const renderedSubject = renderTemplate(template.subject, values);
    const renderedBody = renderTemplate(template.body, values);

    return c.json({
      data: {
        subject: renderedSubject,
        body: renderedBody,
        variables: template.variables,
        usedValues: values,
      },
    });
  } catch (error) {
    console.error('Error previewing template:', error);
    return c.json({ error: 'Failed to preview template' }, 500);
  }
});

// Duplicate template
app.post('/:id/duplicate', async (c) => {
  try {
    const { id } = c.req.param();
    const body = await c.req.json();

    const existing = await prisma.template.findUnique({ where: { id } });
    if (!existing) {
      return c.json({ error: 'Template not found' }, 404);
    }

    const template = await prisma.template.create({
      data: {
        name: body.name || `${existing.name} (Copy)`,
        subject: existing.subject,
        body: existing.body,
        variables: existing.variables,
        isActive: false,
      },
    });

    return c.json({ data: template }, 201);
  } catch (error) {
    console.error('Error duplicating template:', error);
    return c.json({ error: 'Failed to duplicate template' }, 500);
  }
});

module.exports = app;
