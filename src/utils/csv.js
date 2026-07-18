// ============================================================================
// Minimal, dependency-free CSV import/export helpers.
// Used by the admin panel for Prize import/export and Coupon export.
// ============================================================================

/** Escapes a single CSV field. */
function escapeField(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Converts an array of flat objects into a CSV string.
 * @param {object[]} rows
 * @param {string[]} columns - explicit column order/selection
 */
export function toCSV(rows, columns) {
  const header = columns.join(',');
  const body = rows
    .map((row) => columns.map((col) => escapeField(row[col])).join(','))
    .join('\n');
  return `${header}\n${body}`;
}

/**
 * Parses a CSV string into an array of objects keyed by the header row.
 * Handles quoted fields, escaped quotes, and commas/newlines inside quotes.
 */
export function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && next === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const cleanRows = rows.filter((r) => r.some((f) => f.trim() !== ''));
  if (cleanRows.length === 0) return [];

  const header = cleanRows[0].map((h) => h.trim());
  return cleanRows.slice(1).map((r) => {
    const obj = {};
    header.forEach((key, idx) => {
      obj[key] = r[idx] !== undefined ? r[idx].trim() : '';
    });
    return obj;
  });
}

/** Triggers a browser download of a text string as a file. */
export function downloadTextFile(filename, content, mimeType = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
