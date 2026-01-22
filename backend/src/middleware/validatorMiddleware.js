const { check, validationResult } = require('express-validator');

// Validation wrapper
const validate = (validations) => {
    return async (req, res, next) => {
        await Promise.all(validations.map(validation => validation.run(req)));

        const errors = validationResult(req);
        if (errors.isEmpty()) {
            return next();
        }

        res.status(400).json({
            message: 'Validation failed',
            errors: errors.array()
        });
    };
};

const cardValidationRules = {
    create: [
        check('user_id').isInt().withMessage('User ID must be an integer'),
        check('type').isIn(['QR', 'RFID']).withMessage('Type must be QR or RFID'),
        check('uid').optional().trim().escape().isString().withMessage('UID must be a string'),
        check('expires_at').optional().isISO8601().custom((value) => {
            if (new Date(value) <= new Date()) {
                throw new Error('Expiration date must be in the future');
            }
            return true;
        }).withMessage('expires_at must be a valid future date')
    ],
    update: [
        check('status').optional().isIn(['active', 'suspended', 'expired']).withMessage('Invalid status value'),
        check('expires_at').optional().isISO8601().custom((value) => {
            if (new Date(value) <= new Date()) {
                throw new Error('Expiration date must be in the future');
            }
            return true;
        }).withMessage('expires_at must be a valid future date')
    ]
};

const authValidationRules = {
    login: [
        check('email').isEmail().normalizeEmail().withMessage('Please include a valid email'),
        check('password').exists().withMessage('Password is required')
    ],
    registerAdmin: [
        check('email').isEmail().normalizeEmail().withMessage('Please include a valid email'),
        check('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
        check('full_name').not().isEmpty().trim().escape().withMessage('Full name is required')
    ]
};

module.exports = {
    validate,
    cardValidationRules,
    authValidationRules
};
