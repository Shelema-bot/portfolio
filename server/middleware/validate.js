module.exports = function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues || result.error.errors || [];
      return res.status(400).json({ error: 'Validation failed', errors: issues });
    }
    req.body = result.data;
    next();
  };
};
