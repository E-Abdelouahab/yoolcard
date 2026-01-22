const request = require('supertest');
const app = require('../../src/app');
const jwt = require('jsonwebtoken');
const { Card, User, CardEvent, ActivityLog } = require('../../src/models');

// Mock Models
jest.mock('../../src/models', () => ({
    Card: {
        findOne: jest.fn(),
        create: jest.fn(),
        findAndCountAll: jest.fn(),
        findByPk: jest.fn(),
        destroy: jest.fn(),
    },
    User: {
        findByPk: jest.fn(),
    },
    UserRole: {},
    CardEvent: {
        create: jest.fn()
    },
    ActivityLog: {
        create: jest.fn()
    },
    Sequelize: { Op: { like: 'like' } },
    sequelize: {
        authenticate: jest.fn(),
        sync: jest.fn()
    }
}));

// Mock JWT
jest.mock('jsonwebtoken', () => ({
    verify: jest.fn()
}));

describe('Card API Integration', () => {
    let adminToken;

    beforeEach(() => {
        jest.clearAllMocks();

        // Setup default mock for Admin User Auth
        adminToken = 'valid_admin_token';
        jwt.verify.mockReturnValue({ id: 1, role: 'admin' });

        // Mock User.findByPk for Auth Middleware (Admin)
        User.findByPk.mockResolvedValue({
            id: 1,
            email: 'admin@yool.com',
            roles: [{ role: 'admin' }]
        });
    });

    describe('POST /api/cards', () => {
        test('should create a card successfully as admin', async () => {
            // Mock User check (user assigned to card)
            User.findByPk
                .mockResolvedValueOnce({ id: 1, roles: [{ role: 'admin' }] }) // Auth
                .mockResolvedValueOnce({ id: 2, full_name: 'Test User' }); // Target User

            // Mock Card unique check
            Card.findOne.mockResolvedValue(null);

            // Mock Card create
            const newCard = { id: 10, uid: 'YOOL-TEST-123', status: 'active' };
            Card.create.mockResolvedValue(newCard);

            const res = await request(app)
                .post('/api/cards')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    user_id: 2,
                    type: 'QR',
                    expires_at: '2030-01-01'
                });

            expect(res.statusCode).toBe(201);
            expect(res.body.uid).toBe('YOOL-TEST-123');
            expect(Card.create).toHaveBeenCalled();
            expect(ActivityLog.create).toHaveBeenCalled();
        });

        test('should return 403 if not admin', async () => {
            // Mock non-admin user
            User.findByPk.mockResolvedValue({
                id: 3,
                roles: [{ role: 'user' }]
            });

            const res = await request(app)
                .post('/api/cards')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ user_id: 2, type: 'QR' });

            expect(res.statusCode).toBe(403);
        });
    });

    describe('GET /api/cards', () => {
        test('should return list of cards', async () => {
            Card.findAndCountAll.mockResolvedValue({
                count: 1,
                rows: [{ id: 10, uid: 'YOOL-1' }]
            });

            const res = await request(app)
                .get('/api/cards')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.cards).toHaveLength(1);
        });
    });

    describe('GET /api/cards/:id', () => {
        test('should return card details', async () => {
            Card.findByPk.mockResolvedValue({ id: 10, uid: 'YOOL-1' });

            const res = await request(app)
                .get('/api/cards/10')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(res.statusCode).toBe(200);
            expect(res.body.id).toBe(10);
        });

        test('should return 404 if not found', async () => {
            Card.findByPk.mockResolvedValue(null);

            const res = await request(app)
                .get('/api/cards/999')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(res.statusCode).toBe(404);
        });
    });
});
