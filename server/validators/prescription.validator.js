const { body } = require('express-validator');

const prescriptionValidator = [
  body('patient')
    .notEmpty()
    .withMessage('Patient is required')
    .isMongoId()
    .withMessage('Invalid patient ID'),
  body('diagnosis')
    .trim()
    .notEmpty()
    .withMessage('Diagnosis is required'),
  body('medications')
    .isArray({ min: 1 })
    .withMessage('At least one medication is required'),
  body('medications.*.name')
    .trim()
    .notEmpty()
    .withMessage('Medication name is required'),
];

module.exports = { prescriptionValidator };
