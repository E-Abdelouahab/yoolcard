const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class ActivityLog extends Model {
        static associate(models) {
            ActivityLog.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
        }
    }

    ActivityLog.init({
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        workspace_id: DataTypes.INTEGER,
        station_id: DataTypes.INTEGER,
        action: {
            type: DataTypes.STRING,
            allowNull: false,
            comment: 'login_saml|agent_lock|card_assign|card_verify|...'
        },
        actor_type: {
            type: DataTypes.ENUM('system', 'agent', 'admin', 'user'),
            allowNull: false
        },
        ip_address: DataTypes.STRING,
        user_agent: DataTypes.TEXT,
        details: DataTypes.JSON
    }, {
        sequelize,
        modelName: 'ActivityLog',
        tableName: 'activity_logs',
        underscored: true,
        updatedAt: false
    });

    return ActivityLog;
};
