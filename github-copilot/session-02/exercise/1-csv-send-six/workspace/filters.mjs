const allowedValues = {
  status: ['open', 'in-progress', 'closed'],
  priority: ['low', 'medium', 'high'],
};

export function listRequests(requests, query) {
  let matches = requests;
  for (const [field, allowed] of Object.entries(allowedValues)) {
    if (!query.has(field)) continue;

    const values = query.getAll(field);
    if (values.length !== 1 || !allowed.includes(values[0])) {
      return { status: 400, body: { error: `Invalid ${field}`, allowed } };
    }
    matches = matches.filter(row => row[field] === values[0]);
  }
  return { status: 200, body: matches };
}
