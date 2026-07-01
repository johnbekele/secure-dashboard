const { body } = require('express-validator');

const appointmentValidator = [
  body('doctor')
    .notEmpty()
    .withMessage('Doctor is required')
    .isMongoId()
    .withMessage('Invalid doctor ID'),
  body('date')
    .notEmpty()
    .withMessage('Date is required')
    .isISO8601()
    .withMessage('Please enter a valid date'),
  body('timeSlot.start')
    .notEmpty()
    .withMessage('Start time is required'),
  body('timeSlot.end')
    .notEmpty()
    .withMessage('End time is required'),
  body('type')
    .optional()
    .isIn(['consultation', 'follow-up', 'emergency'])
    .withMessage('Type must be consultation, follow-up, or emergency'),
];

module.exports = { appointmentValidator };
