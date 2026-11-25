import { vi } from 'vitest';

function matches(value, expected) {
  if (expected && typeof expected === 'object' && Array.isArray(expected.$in)) {
    const values = Array.isArray(value) ? value : [value == null ? null : value];
    return values.some((item) => expected.$in.includes(item));
  }
  return value === expected;
}

function sorted(records, sort = '-created_date', limit = records.length, skip = 0) {
  const desc = sort.startsWith('-');
  const field = desc ? sort.slice(1) : sort;
  return [...records].sort((a, b) => {
    const result = String(a[field] ?? '').localeCompare(String(b[field] ?? ''));
    return desc ? -result : result;
  }).slice(skip, skip + limit);
}

// Simula as consultas usadas nestes testes; não substitui validação no Base44.
export function mockEntity(records) {
  return {
    list: vi.fn(async (sort, limit, skip) => sorted(records, sort, limit, skip)),
    filter: vi.fn(async (filter, sort, limit, skip) => sorted(records.filter((record) =>
      Object.entries(filter).every(([key, expected]) => matches(record[key], expected))), sort, limit, skip)),
  };
}
