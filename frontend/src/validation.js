const ALIAS_PATTERN = /^[a-zA-Z0-9-]{2,64}$/;

/**
 * Validates the shorten form. Returns null when valid, otherwise
 * { field, message } describing the first problem found.
 */
function validateShortenForm(fullUrl, customAlias) {
  if (!fullUrl || !fullUrl.trim()) {
    return { field: 'fullUrl', message: 'URL is required.' };
  }
  try {
    new URL(fullUrl);
  } catch {
    return { field: 'fullUrl', message: 'Enter a valid URL (e.g. https://example.com).' };
  }
  if (customAlias && !ALIAS_PATTERN.test(customAlias)) {
    return {
      field: 'customAlias',
      message: 'Custom alias may only contain letters, numbers, and hyphens (2–64 characters).',
    };
  }
  return null;
}

module.exports = { validateShortenForm };
