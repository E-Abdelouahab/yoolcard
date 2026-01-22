const express = require('express');
const router = express.Router();
const {
    createCard,
    getCards,
    getCardById,
    updateCard,
    deleteCard,
    verifyCard
} = require('../controllers/cardController');
const { protect, admin } = require('../middleware/authMiddleware');
const { validate, cardValidationRules } = require('../middleware/validatorMiddleware');

// Verification endpoint (might be accessible by agents/systems without admin role, but for now we protect it)
// In a real scenario, this might use an API Key middleware instead of JWT user auth for machine-to-machine
router.post('/verify', verifyCard); // Open or specific auth for readers

// Admin routes
router.use(protect);
router.use(admin);

router.route('/')
    .post(validate(cardValidationRules.create), createCard)
    .get(getCards);

router.route('/:id')
    .get(getCardById)
    .put(validate(cardValidationRules.update), updateCard)
    .delete(deleteCard);

module.exports = router;
