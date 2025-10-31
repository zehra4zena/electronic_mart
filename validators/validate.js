const Joi = require('joi');

module.exports = function validate(schema) {
  return (req, res, next) => {
    const toValidate = {};
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) toValidate.body = req.body;
    toValidate.params = req.params;
    toValidate.query = req.query;

    const { error } = schema.validate(toValidate, { abortEarly: false });
    if (error) {
      const details = error.details.map(d => d.message);
      return res.status(400).json({ error: details.join(', ') });
    }
    next();
  };
};
