const CRM_STAGES = Object.freeze(['NEW', 'CONTACTED', 'QUALIFIED', 'ACTIVE', 'ON_HOLD', 'CLOSED']);

function normalizeCrmRecord(input) {
  if (!input || typeof input !== 'object' || !CRM_STAGES.includes(input.stage)) return null;
  const fields = {
    company_name: 160,
    contact_name: 120,
    contact_email: 254,
    contact_phone: 80
  };
  const record = { stage: input.stage };
  for (const [field, maxLength] of Object.entries(fields)) {
    const value = input[field] == null ? '' : input[field];
    if (typeof value !== 'string' || value.trim().length > maxLength) return null;
    record[field] = value.trim();
  }
  if (record.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.contact_email)) return null;
  return record;
}

function normalizeCrmTask(input) {
  if (!input || typeof input !== 'object') return null;
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const description = typeof input.description === 'string' ? input.description.trim() : '';
  const dueDate = typeof input.due_date === 'string' ? input.due_date : '';
  const parsedDueDate = /^\d{4}-\d{2}-\d{2}$/.test(dueDate)
    ? new Date(`${dueDate}T00:00:00.000Z`)
    : null;
  if (!title || title.length > 160 || description.length > 1000 ||
      !parsedDueDate || Number.isNaN(parsedDueDate.getTime()) ||
      parsedDueDate.toISOString().slice(0, 10) !== dueDate) {
    return null;
  }
  return { title, description, due_date: dueDate };
}

function buildBusinessDevelopmentInviteUrl(origin, inviteCode) {
  if (typeof inviteCode !== 'string' || !/^BD-[A-F0-9]{16}$/.test(inviteCode)) return null;
  let url;
  try {
    url = new URL('/app.html', origin);
  } catch {
    return null;
  }
  if (!['http:', 'https:'].includes(url.protocol)) return null;
  url.searchParams.set('bd', inviteCode);
  url.searchParams.set('onboarding', 'creator');
  return url.toString();
}

module.exports = { CRM_STAGES, normalizeCrmRecord, normalizeCrmTask, buildBusinessDevelopmentInviteUrl };
