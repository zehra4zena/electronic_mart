const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const validate = require('../validators/validate');
const { addToCartSchema, updateCartItemSchema } = require('../validators/cartValidator');

router.post('/', validate(addToCartSchema), cartController.addToCart);
router.get('/:userId', cartController.getCart);
router.put('/:id', validate(updateCartItemSchema), cartController.updateCartItem);
router.delete('/:id', cartController.removeFromCart);

module.exports = router;