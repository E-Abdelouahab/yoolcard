const { ActivityLog } = require('../models');

/**
 * Log system or user activity
 * @param {Object} data
 * @param {number} data.user_id - Optional user ID
 * @param {string} data.action - Action name
 * @param {string} data.actor_type - 'system', 'agent', 'admin', 'user'
 * @param {Object} data.details - JSON details
 * @param {Object} req - Express request object (optional, to capture IP/Agent)
 */
const logActivity = async (data, req = null) => {
    try {
        const logData = {
            user_id: data.user_id || null,
            workspace_id: data.workspace_id || null,
            station_id: data.station_id || null,
            action: data.action,
            actor_type: data.actor_type,
            details: data.details || {},
            ip_address: null,
            user_agent: null
        };

        if (req) {
            logData.ip_address = req.ip || req.connection.remoteAddress;
            logData.user_agent = req.get('User-Agent');
        }

        await ActivityLog.create(logData);
    } catch (error) {
        console.error('Logging failed:', error);
        // Don't crash the app if logging fails
    }
};

module.exports = {
    logActivity
};
