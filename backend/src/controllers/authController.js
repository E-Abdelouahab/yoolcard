const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User, UserRole, Sequelize } = require('../models');
const generateToken = require('../utils/generateToken');

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({
            where: { email },
            include: [{ model: UserRole, as: 'roles' }]
        });

        if (user && (await bcrypt.compare(password, user.password))) {
            const roles = user.roles.map(r => r.role);

            // Check if user has admin access
            if (!roles.includes('admin') && !roles.includes('owner_manager')) {
                // Optionally restrict login to admins only for this module dashboard
                // return res.status(403).json({ message: 'Access denied: insufficient privileges' });
            }

            res.json({
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                roles: roles,
                token: generateToken(user.id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Register a new admin (dev purpose)
// @route   POST /api/auth/register-admin
// @access  Public (should be protected in prod)
const registerAdmin = async (req, res) => {
    const { full_name, email, password, phone } = req.body;

    try {
        const userExists = await User.findOne({ where: { email } });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            full_name,
            email,
            password: hashedPassword,
            phone
        });

        await UserRole.create({
            user_id: user.id,
            role: 'admin'
        });

        res.status(201).json({
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            token: generateToken(user.id),
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { loginUser, registerAdmin };
