const crypto = require('crypto');
const { Card } = require('../models');

/**
 * Generate a unique identifier for a card
 * @param {string} type - 'QR' or 'RFID'
 * @returns {Promise<string>} - Unique UID
 */
const generateCardUid = async (type) => {
    let uid;
    let exists = true;

    while (exists) {
        if (type === 'QR') {
            // Format: YOOL-QR-XXXXXXXX (8 random hex chars)
            const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
            uid = `YOOL-QR-${randomPart}`;
        } else {
            // Format: RFID hex string (e.g. 10 chars)
            uid = crypto.randomBytes(5).toString('hex').toUpperCase();
        }

        // Check uniqueness
        const check = await Card.findOne({ where: { uid } });
        if (!check) {
            exists = false;
        }
    }

    return uid;
};

module.exports = {
    generateCardUid
};
