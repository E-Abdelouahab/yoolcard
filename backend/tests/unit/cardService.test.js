const { generateCardUid } = require('../../src/services/cardService');
const { Card } = require('../../src/models');

// Mock Sequelize model
jest.mock('../../src/models', () => ({
    Card: {
        findOne: jest.fn()
    }
}));

describe('Card Service', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    test('should generate a UID with correct prefix for QR type', async () => {
        // Mock findOne to return null (no duplicate found)
        Card.findOne.mockResolvedValue(null);

        const uid = await generateCardUid('QR');

        expect(uid).toMatch(/^YOOL-QR-[A-Z0-9]{8}$/);
        expect(Card.findOne).toHaveBeenCalledTimes(1);
    });

    test('should generate a UID with correct prefix for RFID type', async () => {
        Card.findOne.mockResolvedValue(null);

        const uid = await generateCardUid('RFID');

        // Expect 10 hex characters (5 bytes)
        expect(uid).toMatch(/^[A-F0-9]{10}$/);
    });

    test('should retry if duplicate UID is generated (mocked collision)', async () => {
        // First call returns a "found" card (duplicate), second call returns null (unique)
        Card.findOne
            .mockResolvedValueOnce({ id: 1 }) // Duplicate
            .mockResolvedValueOnce(null);    // Unique

        const uid = await generateCardUid('QR');

        expect(uid).toMatch(/^YOOL-QR-[A-Z0-9]{8}$/);
        expect(Card.findOne).toHaveBeenCalledTimes(2);
    });
});
