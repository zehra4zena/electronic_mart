const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const validate = require('../validators/validate');
const { productCreateSchema, productUpdateSchema } = require('../validators/productValidator');
const { authRequired, requireRole } = require('../middleware/auth');

// Only sellers or admins can create/update/delete products
router.post('/', authRequired, requireRole('seller','admin'), validate(productCreateSchema), productController.createProduct);
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProduct);
router.put('/:id', authRequired, requireRole('seller','admin'), validate(productUpdateSchema), productController.updateProduct);
router.delete('/:id', authRequired, requireRole('seller','admin'), productController.deleteProduct);

module.exports = router;