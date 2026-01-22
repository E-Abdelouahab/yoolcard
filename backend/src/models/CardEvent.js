const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class CardEvent extends Model {
        static associate(models) {
            CardEvent.belongsTo(models.Card, { foreignKey: 'card_id', as: 'card' });
            CardEvent.belongsTo(models.User, { foreignKey: 'actor_id', as: 'actor' });
        }
    }

    CardEvent.init({
        card_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        actor_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'admin/user qui a changé l état'
        },
        event_type: {
            type: DataTypes.ENUM('assigned', 'unassigned', 'activated', 'suspended', 'expired', 'verified'),
            allowNull: false
        },
        message: DataTypes.TEXT,
        details: DataTypes.JSON
    }, {
        sequelize,
        modelName: 'CardEvent',
        tableName: 'card_events',
        underscored: true,
        createdAt: 'created_at',
        updatedAt: false
    });

    return CardEvent;
};
