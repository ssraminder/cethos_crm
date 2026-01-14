const Anthropic = require('@anthropic-ai/sdk');
const { prisma } = require('@cethos/database');

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

// Default sender configuration
const DEFAULT_SENDER_CONFIG = {
  firstName: process.env.DEFAULT_SENDER_NAME?.split(' ')[0] || 'Raminder',
  lastName: process.env.DEFAULT_SENDER_NAME?.split(' ').slice(1).join(' ') || 'Shah',
  companyName: 'Cethos Translation Services',
  valueProposition: 'Regulatory-grade translation and localization for life sciences, ensuring compliance with FDA, EMA, and global health authorities.',
  painPoints: 'Translation backlogs delaying submissions, quality issues with general translation vendors, compliance risks with regulatory documents.',
};

/**
 * Get sender configuration (from DB or defaults)
 */
async function getSenderConfig(overrides = {}) {
  // Try to get from database
  const dbConfig = await prisma.senderConfig.findFirst({
    where: { isDefault: true },
  });

  return {
    ...DEFAULT_SENDER_CONFIG,
    ...(dbConfig || {}),
    ...overrides,
  };
}

/**
 * Generate research brief for a contact
 */
async function generateResearchBrief(contact, senderConfig = {}) {
  const config = await getSenderConfig(senderConfig);

  const prompt = `You are a B2B sales research analyst for ${config.companyName}. Analyze this contact and provide a research brief.

CONTACT INFORMATION:
- Name: ${contact.firstName || ''} ${contact.lastName || ''}
- Email: ${contact.email}
- Title: ${contact.title || 'Unknown'}
- Company: ${contact.company || 'Unknown'}
- LinkedIn: ${contact.linkedinUrl || 'Not provided'}
- Website: ${contact.website || 'Not provided'}
- Notes: ${contact.notes || 'None'}

OUR COMPANY:
- Company: ${config.companyName}
- Value Proposition: ${config.valueProposition}
- Pain Points We Solve: ${config.painPoints}

TASK:
1. Research and analyze this contact based on available information
2. Determine if they are a decision-maker, gatekeeper, or unlikely target for our services
3. Identify potential talking points and connection angles

OUTPUT FORMAT:
## Research Brief

### Contact Analysis
[Brief analysis of the contact's role, seniority, and relevance]

### Company Context
[What we know or can infer about their company and potential needs]

### Qualification
[DECISION_MAKER / GATEKEEPER / UNLIKELY_TARGET]

### Reasoning
[Why this qualification was assigned]

### Recommended Approach
[How to approach this contact, or who to target instead if unlikely]

### Talking Points
- [Point 1]
- [Point 2]
- [Point 3]`;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1500,
    messages: [{ role: 'user', content: prompt }],
  });

  const researchBrief = response.content[0].text;

  // Extract qualification from response
  let qualification = 'UNQUALIFIED';
  if (researchBrief.includes('DECISION_MAKER')) {
    qualification = 'DECISION_MAKER';
  } else if (researchBrief.includes('GATEKEEPER')) {
    qualification = 'GATEKEEPER';
  } else if (researchBrief.includes('UNLIKELY_TARGET')) {
    qualification = 'UNLIKELY_TARGET';
  }

  return {
    researchBrief,
    qualification,
    usage: {
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
    },
  };
}

/**
 * Generate email draft for a contact
 */
async function generateEmailDraft(contact, researchBrief, senderConfig = {}) {
  const config = await getSenderConfig(senderConfig);

  // Check if contact is unlikely target
  if (researchBrief.includes('UNLIKELY_TARGET')) {
    const skipPrompt = `Based on this research brief, this contact appears to be an unlikely target for our services.

RESEARCH BRIEF:
${researchBrief}

Provide a brief explanation of why to skip this contact and suggest 2-3 alternative job titles to target at this company instead.

Format: SKIP: [reason]. Target instead: [title 1], [title 2], [title 3].`;

    const skipResponse = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [{ role: 'user', content: skipPrompt }],
    });

    return {
      emailDraft: skipResponse.content[0].text,
      isSkip: true,
      usage: {
        inputTokens: skipResponse.usage.input_tokens,
        outputTokens: skipResponse.usage.output_tokens,
      },
    };
  }

  const prompt = `You are writing a cold outreach email for ${config.companyName}. Write a personalized, conversational email based on this research.

CONTACT:
- Name: ${contact.firstName || ''} ${contact.lastName || ''}
- Title: ${contact.title || 'Unknown'}
- Company: ${contact.company || 'Unknown'}

RESEARCH BRIEF:
${researchBrief}

SENDER:
- Name: ${config.firstName} ${config.lastName || ''}
- Company: ${config.companyName}
- Value Proposition: ${config.valueProposition}

GUIDELINES:
1. Start with "Hi ${contact.firstName || 'there'}," (no subject line)
2. Keep it under 150 words
3. Be conversational, not salesy
4. Reference something specific about them or their company
5. End with a soft call-to-action (question, not demand)
6. Sign off with just "${config.firstName}"
7. No emojis, no excessive punctuation
8. If they're a gatekeeper, ask for an introduction to the right person

Write ONLY the email body, nothing else.`;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 500,
    messages: [{ role: 'user', content: prompt }],
  });

  return {
    emailDraft: response.content[0].text,
    isSkip: false,
    usage: {
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
    },
  };
}

/**
 * Generate subject line for an email
 */
async function generateSubjectLine(contact, researchBrief, emailDraft) {
  const prompt = `Generate a short, compelling email subject line for this cold outreach email.

RECIPIENT:
- Name: ${contact.firstName || ''} ${contact.lastName || ''}
- Company: ${contact.company || 'Unknown'}

RESEARCH CONTEXT:
${researchBrief.substring(0, 500)}...

EMAIL BODY:
${emailDraft}

GUIDELINES:
1. Maximum 6 words
2. No spam trigger words (free, urgent, act now, etc.)
3. Personalize if possible (their name or company)
4. Create curiosity without being clickbait
5. Lowercase is fine, be natural

Output ONLY the subject line, nothing else.`;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 50,
    messages: [{ role: 'user', content: prompt }],
  });

  return {
    subjectLine: response.content[0].text.trim(),
    usage: {
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
    },
  };
}

/**
 * Generate complete AI output for a contact
 */
async function generateCompleteOutput(contactId, senderConfig = {}) {
  const contact = await prisma.contact.findUnique({
    where: { id: contactId },
  });

  if (!contact) {
    throw new Error('Contact not found');
  }

  let totalInputTokens = 0;
  let totalOutputTokens = 0;

  // Step 1: Generate research brief
  const researchResult = await generateResearchBrief(contact, senderConfig);
  totalInputTokens += researchResult.usage.inputTokens;
  totalOutputTokens += researchResult.usage.outputTokens;

  // Step 2: Generate email draft
  const emailResult = await generateEmailDraft(contact, researchResult.researchBrief, senderConfig);
  totalInputTokens += emailResult.usage.inputTokens;
  totalOutputTokens += emailResult.usage.outputTokens;

  // Step 3: Generate subject line (only if not a skip)
  let subjectLine = null;
  if (!emailResult.isSkip) {
    const subjectResult = await generateSubjectLine(contact, researchResult.researchBrief, emailResult.emailDraft);
    subjectLine = subjectResult.subjectLine;
    totalInputTokens += subjectResult.usage.inputTokens;
    totalOutputTokens += subjectResult.usage.outputTokens;
  }

  // Save to database
  const aiOutput = await prisma.aiOutput.upsert({
    where: { contactId },
    create: {
      contactId,
      researchBrief: researchResult.researchBrief,
      qualification: researchResult.qualification,
      draftEmail: emailResult.emailDraft,
      subjectLine,
      isSkip: emailResult.isSkip,
      inputTokens: totalInputTokens,
      outputTokens: totalOutputTokens,
    },
    update: {
      researchBrief: researchResult.researchBrief,
      qualification: researchResult.qualification,
      draftEmail: emailResult.emailDraft,
      subjectLine,
      isSkip: emailResult.isSkip,
      inputTokens: totalInputTokens,
      outputTokens: totalOutputTokens,
    },
  });

  return {
    contactId,
    researchBrief: researchResult.researchBrief,
    qualification: researchResult.qualification,
    emailDraft: emailResult.emailDraft,
    subjectLine,
    isSkip: emailResult.isSkip,
    usage: {
      inputTokens: totalInputTokens,
      outputTokens: totalOutputTokens,
    },
  };
}

/**
 * Process a list of contacts in bulk
 */
async function processListBulk(listId, options = {}) {
  const { skipExisting = true, limit = 50, senderConfig = {} } = options;

  const list = await prisma.list.findUnique({
    where: { id: listId },
    include: {
      contacts: {
        include: {
          contact: {
            include: {
              aiOutput: true,
            },
          },
        },
        take: limit,
      },
    },
  });

  if (!list) {
    throw new Error('List not found');
  }

  const results = {
    total: list.contacts.length,
    processed: 0,
    succeeded: 0,
    skipped: 0,
    failed: 0,
    contacts: [],
  };

  for (const contactList of list.contacts) {
    const contact = contactList.contact;

    // Check if we should skip existing
    if (skipExisting && contact.aiOutput) {
      results.skipped++;
      results.contacts.push({
        contactId: contact.id,
        email: contact.email,
        status: 'skipped',
        reason: 'Existing output found',
      });
      continue;
    }

    try {
      const output = await generateCompleteOutput(contact.id, senderConfig);
      results.processed++;
      results.succeeded++;
      results.contacts.push({
        contactId: contact.id,
        email: contact.email,
        status: 'success',
        qualification: output.qualification,
        isSkip: output.isSkip,
      });

      // Add delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      results.processed++;
      results.failed++;
      results.contacts.push({
        contactId: contact.id,
        email: contact.email,
        status: 'failed',
        error: error.message,
      });
    }
  }

  return {
    listId,
    listName: list.name,
    results,
  };
}

/**
 * Get AI output for a contact
 */
async function getAiOutput(contactId) {
  return prisma.aiOutput.findUnique({
    where: { contactId },
    include: {
      contact: true,
    },
  });
}

/**
 * Delete AI output for a contact
 */
async function deleteAiOutput(contactId) {
  return prisma.aiOutput.delete({
    where: { contactId },
  });
}

/**
 * Get AI stats
 */
async function getAiStats() {
  const [
    totalOutputs,
    decisionMakers,
    gatekeepers,
    unlikelyTargets,
    unqualified,
    recentOutputs,
  ] = await Promise.all([
    prisma.aiOutput.count(),
    prisma.aiOutput.count({ where: { qualification: 'DECISION_MAKER' } }),
    prisma.aiOutput.count({ where: { qualification: 'GATEKEEPER' } }),
    prisma.aiOutput.count({ where: { qualification: 'UNLIKELY_TARGET' } }),
    prisma.aiOutput.count({ where: { qualification: 'UNQUALIFIED' } }),
    prisma.aiOutput.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { contact: true },
    }),
  ]);

  return {
    totalOutputs,
    byQualification: {
      decision_maker: decisionMakers,
      gatekeeper: gatekeepers,
      unlikely_target: unlikelyTargets,
      unqualified,
    },
    recentOutputs,
  };
}

module.exports = {
  generateResearchBrief,
  generateEmailDraft,
  generateSubjectLine,
  generateCompleteOutput,
  processListBulk,
  getAiOutput,
  deleteAiOutput,
  getAiStats,
  getSenderConfig,
  DEFAULT_SENDER_CONFIG,
};
