const { User, Card, UserRole, ActivityLog, Sequelize } = require('../models');
const bcrypt = require('bcryptjs');
const { Op } = Sequelize;

// @desc    Get all users with filters
// @route   GET /api/users
// @access  Admin
const getUsers = async (req, res) => {
    const { page = 1, limit = 10, search, status } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status) whereClause.status = status;

    if (search) {
        whereClause[Op.or] = [
            { full_name: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } }
        ];
    }

    try {
        const { count, rows } = await User.findAndCountAll({
            where: whereClause,
            include: [{ model: UserRole, as: 'roles', attributes: ['role'] }],
            distinct: true,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['created_at', 'DESC']]
        });

        res.json({
            users: rows,
            total: count,
            pages: Math.ceil(count / limit),
            currentPage: parseInt(page)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single user by ID
// @route   GET /api/users/:id
// @access  Admin
const getUserById = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id, {
            include: [
                { model: UserRole, as: 'roles', attributes: ['role'] },
                { model: Card, as: 'card' }
            ]
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a new user
// @route   POST /api/users
// @access  Admin
const createUser = async (req, res) => {
    const { full_name, email, password, phone, status, roles } = req.body;

    try {
        // Check if email exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            full_name,
            email,
            password: hashedPassword,
            phone,
            status: status || 'active'
        });

        // Add roles if provided
        if (roles && Array.isArray(roles)) {
            for (const roleName of roles) {
                await UserRole.create({
                    user_id: user.id,
                    role: roleName
                });
            }
        } else {
            // Default role
            await UserRole.create({
                user_id: user.id,
                role: 'student'
            });
        }

        const newUser = await User.findByPk(user.id, {
            include: [{ model: UserRole, as: 'roles', attributes: ['role'] }]
        });

        res.status(201).json(newUser);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update a user
// @route   PUT /api/users/:id
// @access  Admin
const updateUser = async (req, res) => {
    const { full_name, email, phone, password, status, roles } = req.body;

    try {
        const user = await User.findByPk(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (full_name) user.full_name = full_name;
        if (email) user.email = email;
        if (phone !== undefined) user.phone = phone;
        if (password && password.trim() !== '') {
            // Hash password before updating
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
        }
        if (status) user.status = status;

        await user.save();

        // Update roles if provided
        if (roles && Array.isArray(roles)) {
            // Delete old roles and add new ones (simple approach)
            await UserRole.destroy({ where: { user_id: user.id } });
            for (const roleName of roles) {
                await UserRole.create({
                    user_id: user.id,
                    role: roleName
                });
            }
        }

        const updatedUser = await User.findByPk(user.id, {
            include: [{ model: UserRole, as: 'roles', attributes: ['role'] }]
        });

        res.json(updatedUser);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Admin
const deleteUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if user has active cards
        const card = await Card.findOne({ where: { user_id: user.id } });
        if (card) {
            return res.status(400).json({ message: 'Cannot delete user with associated card. Please revoke card first.' });
        }

        await user.destroy();
        res.json({ message: 'User removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};
