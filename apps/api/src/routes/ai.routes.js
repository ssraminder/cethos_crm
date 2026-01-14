const { Hono } = require('hono');
const { prisma } = require('@cethos/database');
const aiService = require('../services/ai.service');

const app = new Hono();

// Generate research brief for a contact
app.post('/research/:contactId', async (c) => {
  try {
    const { contactId } = c.req.param();
    const body = await c.req.json().catch(() => ({}));
    const senderConfig = body.senderConfig || {};

    const contact = await prisma.contact.findUnique({
      where: { id: contactId },
    });

    if (!contact) {
      return c.json({ error: 'Contact not found' }, 404);
    }

    const result = await aiService.generateResearchBrief(contact, senderConfig);

    // Save to database
    await prisma.aiOutput.upsert({
      where: { contactId },
      create: {
        contactId,
        researchBrief: result.researchBrief,
        qualification: result.qualification,
        inputTokens: result.usage.inputTokens,
        outputTokens: result.usage.outputTokens,
      },
      update: {
        researchBrief: result.researchBrief,
        qualification: result.qualification,
        inputTokens: result.usage.inputTokens,
        outputTokens: result.usage.outputTokens,
      },
    });

    return c.json({
      success: true,
      contactId,
      researchBrief: result.researchBrief,
      qualification: result.qualification,
      usage: result.usage,
    });
  } catch (error) {
    console.error('Error generating research brief:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Generate email draft for a contact
app.post('/email/:contactId', async (c) => {
  try {
    const { contactId } = c.req.param();
    const body = await c.req.json().catch(() => ({}));
    const senderConfig = body.senderConfig || {};

    const contact = await prisma.contact.findUnique({
      where: { id: contactId },
      include: { aiOutput: true },
    });

    if (!contact) {
      return c.json({ error: 'Contact not found' }, 404);
    }

    // Use provided research brief or existing one
    let researchBrief = body.researchBrief;
    if (!researchBrief && contact.aiOutput?.researchBrief) {
      researchBrief = contact.aiOutput.researchBrief;
    }

    if (!researchBrief) {
      return c.json({ error: 'Research brief required. Run /research first or provide researchBrief in body.' }, 400);
    }

    const result = await aiService.generateEmailDraft(contact, researchBrief, senderConfig);

    // Update database
    await prisma.aiOutput.update({
      where: { contactId },
      data: {
        draftEmail: result.emailDraft,
        isSkip: result.isSkip,
        inputTokens: { increment: result.usage.inputTokens },
        outputTokens: { increment: result.usage.outputTokens },
      },
    });

    return c.json({
      success: true,
      contactId,
      emailDraft: result.emailDraft,
      isSkip: result.isSkip,
      usage: result.usage,
    });
  } catch (error) {
    console.error('Error generating email draft:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Generate subject line for a contact
app.post('/subject/:contactId', async (c) => {
  try {
    const { contactId } = c.req.param();

    const contact = await prisma.contact.findUnique({
      where: { id: contactId },
      include: { aiOutput: true },
    });

    if (!contact) {
      return c.json({ error: 'Contact not found' }, 404);
    }

    if (!contact.aiOutput?.researchBrief || !contact.aiOutput?.draftEmail) {
      return c.json({ error: 'Research brief and email draft required. Run /complete first.' }, 400);
    }

    if (contact.aiOutput.isSkip) {
      return c.json({ error: 'Contact is marked as skip. No subject line needed.' }, 400);
    }

    const result = await aiService.generateSubjectLine(
      contact,
      contact.aiOutput.researchBrief,
      contact.aiOutput.draftEmail
    );

    // Update database
    await prisma.aiOutput.update({
      where: { contactId },
      data: {
        subjectLine: result.subjectLine,
        inputTokens: { increment: result.usage.inputTokens },
        outputTokens: { increment: result.usage.outputTokens },
      },
    });

    return c.json({
      success: true,
      contactId,
      subjectLine: result.subjectLine,
      usage: result.usage,
    });
  } catch (error) {
    console.error('Error generating subject line:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Generate complete output (research + email + subject)
app.post('/complete/:contactId', async (c) => {
  try {
    const { contactId } = c.req.param();
    const body = await c.req.json().catch(() => ({}));
    const senderConfig = body.senderConfig || {};

    const result = await aiService.generateCompleteOutput(contactId, senderConfig);

    return c.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('Error generating complete output:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Regenerate output (force new)
app.post('/regenerate/:contactId', async (c) => {
  try {
    const { contactId } = c.req.param();
    const body = await c.req.json().catch(() => ({}));
    const senderConfig = body.senderConfig || {};

    // Delete existing output first
    await prisma.aiOutput.deleteMany({
      where: { contactId },
    });

    const result = await aiService.generateCompleteOutput(contactId, senderConfig);

    return c.json({
      success: true,
      regenerated: true,
      ...result,
    });
  } catch (error) {
    console.error('Error regenerating output:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Process entire list
app.post('/bulk/list/:listId', async (c) => {
  try {
    const { listId } = c.req.param();
    const body = await c.req.json().catch(() => ({}));

    const result = await aiService.processListBulk(listId, {
      skipExisting: body.skipExisting !== false,
      limit: body.limit || 50,
      senderConfig: body.senderConfig || {},
    });

    return c.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('Error processing list:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Get AI output for a contact
app.get('/output/:contactId', async (c) => {
  try {
    const { contactId } = c.req.param();

    const output = await aiService.getAiOutput(contactId);

    if (!output) {
      return c.json({ error: 'No AI output found for this contact' }, 404);
    }

    return c.json({
      success: true,
      data: output,
    });
  } catch (error) {
    console.error('Error getting AI output:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete AI output for a contact
app.delete('/output/:contactId', async (c) => {
  try {
    const { contactId } = c.req.param();

    await aiService.deleteAiOutput(contactId);

    return c.json({
      success: true,
      message: 'AI output deleted',
    });
  } catch (error) {
    console.error('Error deleting AI output:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Get sender config
app.get('/config', async (c) => {
  try {
    const config = await aiService.getSenderConfig();

    return c.json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error('Error getting config:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Update sender config
app.put('/config', async (c) => {
  try {
    const body = await c.req.json();

    if (!body.firstName || !body.companyName) {
      return c.json({ error: 'firstName and companyName are required' }, 400);
    }

    // Upsert default config
    const config = await prisma.senderConfig.upsert({
      where: { id: 'default' },
      create: {
        id: 'default',
        firstName: body.firstName,
        lastName: body.lastName,
        companyName: body.companyName,
        valueProposition: body.valueProposition,
        painPoints: body.painPoints,
        isDefault: true,
      },
      update: {
        firstName: body.firstName,
        lastName: body.lastName,
        companyName: body.companyName,
        valueProposition: body.valueProposition,
        painPoints: body.painPoints,
      },
    });

    return c.json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error('Error updating config:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Get AI stats
app.get('/stats', async (c) => {
  try {
    const stats = await aiService.getAiStats();

    return c.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    return c.json({ error: error.message }, 500);
  }
});

module.exports = app;
