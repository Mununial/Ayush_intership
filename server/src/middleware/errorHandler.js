export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues.map((i) => ({
        field: i.path.join('.') || 'body',
        message: i.message,
      }));
      return res.status(400).json({
        error: issues[0]?.message || 'Please check the submitted fields.',
        details: issues,
      });
    }
    req.validated = result.data;
    return next();
  };
}

export function errorHandler(err, _req, res, _next) {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Uploaded file exceeds the maximum allowed size.' });
  }
  if (err?.message && (err.message.includes('Only PDF') || err.message.includes('Unsupported resource'))) {
    return res.status(400).json({ error: err.message });
  }
  if (err?.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'A record with this unique value already exists.' });
  }
  console.error('[api error]', err);
  const status = err?.status || 500;
  return res.status(status).json({
    error: status >= 500 ? 'Something went wrong on the server. Please try again.' : err.message,
  });
}
