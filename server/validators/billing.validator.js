const { body } = require('express-validator');

const billingValidator = [
  body('patient')
    .notEmpty()
    .withMessage('Patient is required')
    .isMongoId()
    .withMessage('Invalid patient ID'),
  body('items')
    .isArray({ min: 1 })
    .withMessage('At least one billing item is required'),
  body('items.*.description')
    .trim()
    .notEmpty()
    .withMessage('Item description is required'),
  body('items.*.amount')
    .isNumeric()
    .withMessage('Item amount must be a number'),
  body('totalAmount')
    .notEmpty()
    .withMessage('Total amount is required')
    .isNumeric()
    .withMessage('Total amount must be a number'),
];

module.exports = { billingValidator };
