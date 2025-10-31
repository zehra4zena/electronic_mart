const express = require('express');
const router = express.Router();
const checkoutController = require('../controllers/checkoutController');
const validate = require('../validators/validate');
const { checkoutSchema } = require('../validators/checkoutValidator');

router.post('/checkout', validate(checkoutSchema), checkoutController.checkout);

module.exports = router;
