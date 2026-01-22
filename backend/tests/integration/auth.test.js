const request = require('supertest');
const app = require('../../src/app');

// Mock Models
jest.mock('../../src/models', () => ({
    User: {
        findOne: jest.fn(),
        create: jest.fn()
    },
    UserRole: {
        findOne: jest.fn()
    },
    ActivityLog: {
        create: jest.fn()
    },
    Card: {},
    CardEvent: {},
    Sequelize: { Op: {} },
    sequelize: {
        authenticate: jest.fn(),
        sync: jest.fn()
    }
}));

describe('Auth Integration', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /api/auth/login', () => {
        test('should return 400 if fields are missing', async () => {
            const res = await request(app).post('/api/auth/login').send({});
            expect(res.statusCode).toBe(400);
            expect(res.body.errors).toBeDefined();
        });
    });
});
