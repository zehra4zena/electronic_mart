const { Product } = require('../models');
const SAMPLE_PRODUCTS = require('../data/sample_products');

exports.seed = async (req, res) => {
  try {
    const created = [];
    for (const p of SAMPLE_PRODUCTS) {
      const [prod, createdFlag] = await Product.findOrCreate({ where: { name: p.name }, defaults: p });
      created.push({ name: prod.name, created: createdFlag });
    }
    return res.status(201).json({ seeded: created.length });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
