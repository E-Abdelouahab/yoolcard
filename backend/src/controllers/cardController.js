const { Card, User, CardEvent, UserRole, ActivityLog, Sequelize } = require('../models');
const { generateCardUid } = require('../services/cardService');
const { logActivity } = require('../services/loggerService');
const { Op } = Sequelize;

// @desc    Create a new card and assign to user
// @route   POST /api/cards
// @access  Admin
const createCard = async (req, res) => {
    let { uid, user_id, type, expires_at } = req.body;

    try {
        // Check if user exists
        const user = await User.findByPk(user_id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Auto-generate UID if not provided
        if (!uid) {
            uid = await generateCardUid(type);
        } else {
            // Check if card with UID already exists
            const existingCard = await Card.findOne({ where: { uid } });
            if (existingCard) {
                return res.status(400).json({ message: 'Card with this UID already exists' });
            }
        }

        const card = await Card.create({
            uid,
            user_id,
            type,
            expires_at
        });

        // Log event
        await CardEvent.create({
            card_id: card.id,
            actor_id: req.user.id,
            event_type: 'assigned',
            message: 'Card created and assigned to user'
        });

        // System log
        await logActivity({
            user_id: req.user.id,
            action: 'card_create',
            actor_type: 'admin',
            details: { card_id: card.id, uid: card.uid, user_assigned: user_id }
        }, req);

        res.status(201).json(card);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get all cards with filters
// @route   GET /api/cards
// @access  Admin
const getCards = async (req, res) => {
    const { page = 1, limit = 10, search, status, type } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status) whereClause.status = status;
    if (type) whereClause.type = type;

    if (search) {
        whereClause[Op.or] = [
            { uid: { [Op.like]: `%${search}%` } },
            { '$user.full_name$': { [Op.like]: `%${search}%` } }
        ];
    }

    try {
        const { count, rows } = await Card.findAndCountAll({
            where: whereClause,
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'full_name', 'email']
                }
            ],
            distinct: true,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['created_at', 'DESC']]
        });

        res.json({
            cards: rows,
            total: count,
            pages: Math.ceil(count / limit),
            currentPage: parseInt(page)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single card by ID
// @route   GET /api/cards/:id
// @access  Admin
const getCardById = async (req, res) => {
    try {
        const card = await Card.findByPk(req.params.id, {
            include: [
                { model: User, as: 'user', attributes: ['id', 'full_name', 'email'] },
                { model: CardEvent, as: 'events', include: [{ model: User, as: 'actor', attributes: ['full_name'] }] }
            ]
        });

        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        res.json(card);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update card status
// @route   PUT /api/cards/:id
// @access  Admin
const updateCard = async (req, res) => {
    const { status, expires_at } = req.body;

    try {
        const card = await Card.findByPk(req.params.id);

        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        const previousStatus = card.status;

        if (status) card.status = status;
        if (expires_at !== undefined) card.expires_at = expires_at;

        await card.save();

        // Log status change if it changed
        if (status && status !== previousStatus) {
            let eventType = 'activated';
            if (status === 'suspended') eventType = 'suspended';
            else if (status === 'expired') eventType = 'expired';

            await CardEvent.create({
                card_id: card.id,
                actor_id: req.user.id,
                event_type: eventType,
                message: `Status changed from ${previousStatus} to ${status}`
            });

            await logActivity({
                user_id: req.user.id,
                action: 'card_status_update',
                actor_type: 'admin',
                details: { card_id: card.id, old_status: previousStatus, new_status: status }
            }, req);
        }

        res.json(card);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete/Revoke card
// @route   DELETE /api/cards/:id
// @access  Admin
const deleteCard = async (req, res) => {
    try {
        const card = await Card.findByPk(req.params.id);

        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        await card.destroy();

        await logActivity({
            user_id: req.user.id,
            action: 'card_delete',
            actor_type: 'admin',
            details: { card_id: req.params.id, uid: card.uid }
        }, req);

        res.json({ message: 'Card removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Verify card validity
// @route   POST /api/cards/verify
// @access  System/Agent (protected by API key or similar - here using standard auth for demo)
const verifyCard = async (req, res) => {
    const { uid } = req.body;

    try {
        const card = await Card.findOne({
            where: { uid },
            include: [
                {
                    model: User,
                    as: 'user',
                    include: [{ model: UserRole, as: 'roles' }]
                }
            ]
        });

        if (!card) {
            return res.status(404).json({
                isValid: false,
                message: 'Carte inconnue',
                code: 'CARD_NOT_FOUND'
            });
        }

        const validations = [];
        let isValid = true;
        let message = 'Accès autorisé';
        let code = 'ACCESS_GRANTED';

        // 1. Check card status
        const isCardActive = card.status === 'active';
        validations.push({ check: 'card_status', passed: isCardActive });
        if (!isCardActive) {
            isValid = false;
            message = `Carte ${card.status}`;
            code = 'CARD_INACTIVE';
        }

        // 2. Check card expiry
        if (card.expires_at) {
            const isExpired = new Date(card.expires_at) < new Date();
            validations.push({ check: 'card_expiry', passed: !isExpired, expiresAt: card.expires_at });
            if (isExpired) {
                isValid = false;
                message = 'Carte expirée';
                code = 'CARD_EXPIRED';
            }
        } else {
            validations.push({ check: 'card_expiry', passed: true, expiresAt: null });
        }

        // 3. Check user status
        const isUserActive = card.user.status === 'active';
        validations.push({ check: 'user_status', passed: isUserActive });
        if (!isUserActive) {
            isValid = false;
            message = `Compte utilisateur ${card.user.status}`;
            code = 'USER_INACTIVE';
        }

        // Log verification attempt to CardEvent
        await CardEvent.create({
            card_id: card.id,
            // actor_id: req.user ? req.user.id : null, 
            event_type: 'verified',
            message: isValid ? 'Verification successful' : `Verification failed: ${message}`,
            details: { code, isValid }
        });

        // Log to ActivityLog as well (System log)
        await logActivity({
            user_id: card.user.id,
            action: 'card_verify',
            actor_type: 'system',
            details: {
                card_uid: uid,
                is_valid: isValid,
                code: code
            }
        });

        res.json({
            isValid,
            message,
            code,
            card: {
                id: card.id,
                uid: card.uid,
                type: card.type,
                status: card.status
            },
            user: {
                id: card.user.id,
                fullName: card.user.full_name,
                email: card.user.email,
                roles: card.user.roles.map(r => r.role)
            },
            validations,
            timestamp: new Date()
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    createCard,
    getCards,
    getCardById,
    updateCard,
    deleteCard,
    verifyCard
};
