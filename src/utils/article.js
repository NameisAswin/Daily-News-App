/**
 * Returns the short excerpt to display on cards / sidebar.
 * Uses the stored description when present, otherwise first 160 chars of body.
 */
export function getExcerpt(description = '', content = '', maxChars = 160) {
  if (description) return description;
  return content.length > maxChars ? content.slice(0, maxChars) + '…' : content;
}

/**
 * Maps a backend category name to a display color.
 * Used by NewsCard and the featured article badge.
 */
const CATEGORY_COLORS = {
  Technology: '#3b82f6',
  Sports:     '#22c55e',
  Politics:   '#f59e0b',
  Health:     '#ec4899',
  Business:   '#8b5cf6',
  Science:    '#06b6d4',
  World:      '#f97316',
  General:    '#6b7280',
};

/**
 * Returns the color for a given category name.
 * Falls back to a neutral grey for unknown/missing categories.
 */
export function getCategoryColor(name) {
  return CATEGORY_COLORS[name] || '#6b7280';
}
