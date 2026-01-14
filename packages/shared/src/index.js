/**
 * Parse CSV string to array of objects
 * @param {string} csvString - The CSV content
 * @returns {Array<Object>} Array of parsed objects
 */
function parseCSV(csvString) {
  const lines = csvString.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]).map(h => h.trim().toLowerCase());
  const results = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === 0) continue;

    const obj = {};
    headers.forEach((header, index) => {
      const value = values[index]?.trim() || '';
      // Map common header variations
      const mappedHeader = mapHeader(header);
      if (mappedHeader) {
        obj[mappedHeader] = value;
      }
    });

    if (obj.email) {
      results.push(obj);
    }
  }

  return results;
}

/**
 * Parse a single CSV line handling quoted values
 * @param {string} line - Single CSV line
 * @returns {Array<string>} Array of values
 */
function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

/**
 * Map common CSV header variations to standard field names
 * @param {string} header - Original header name
 * @returns {string|null} Mapped field name or null if not recognized
 */
function mapHeader(header) {
  const mappings = {
    'email': 'email',
    'email address': 'email',
    'e-mail': 'email',
    'firstname': 'firstName',
    'first name': 'firstName',
    'first_name': 'firstName',
    'lastname': 'lastName',
    'last name': 'lastName',
    'last_name': 'lastName',
    'company': 'company',
    'company name': 'company',
    'organization': 'company',
    'title': 'title',
    'job title': 'title',
    'position': 'title',
    'phone': 'phone',
    'phone number': 'phone',
    'telephone': 'phone',
    'linkedin': 'linkedinUrl',
    'linkedin url': 'linkedinUrl',
    'linkedinurl': 'linkedinUrl',
    'website': 'website',
    'url': 'website',
    'notes': 'notes',
    'tags': 'tags',
  };

  return mappings[header.toLowerCase()] || null;
}

/**
 * Convert array of objects to CSV string
 * @param {Array<Object>} data - Array of objects to convert
 * @param {Array<string>} fields - Fields to include in CSV
 * @returns {string} CSV string
 */
function toCSV(data, fields) {
  if (!data || data.length === 0) return '';

  const headers = fields.join(',');
  const rows = data.map(item => {
    return fields.map(field => {
      const value = item[field];
      if (value === null || value === undefined) return '';
      const stringValue = String(value);
      // Escape quotes and wrap in quotes if contains comma, quote, or newline
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    }).join(',');
  });

  return [headers, ...rows].join('\n');
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} Whether email is valid
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Sanitize string for safe storage
 * @param {string} str - String to sanitize
 * @returns {string} Sanitized string
 */
function sanitizeString(str) {
  if (!str) return str;
  return str.trim().slice(0, 1000);
}

/**
 * Generate pagination metadata
 * @param {number} total - Total items
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @returns {Object} Pagination metadata
 */
function getPaginationMeta(total, page, limit) {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}

/**
 * Parse template variables from a string
 * @param {string} template - Template string with {{variable}} placeholders
 * @returns {Array<string>} Array of variable names
 */
function extractTemplateVariables(template) {
  const regex = /\{\{(\w+)\}\}/g;
  const variables = new Set();
  let match;
  while ((match = regex.exec(template)) !== null) {
    variables.add(match[1]);
  }
  return Array.from(variables);
}

/**
 * Replace template variables with values
 * @param {string} template - Template string
 * @param {Object} values - Object with variable values
 * @returns {string} Rendered string
 */
function renderTemplate(template, values) {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    return values[key] !== undefined ? values[key] : match;
  });
}

module.exports = {
  parseCSV,
  parseCSVLine,
  toCSV,
  isValidEmail,
  sanitizeString,
  getPaginationMeta,
  extractTemplateVariables,
  renderTemplate,
};
