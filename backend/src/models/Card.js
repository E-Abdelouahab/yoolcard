const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Card extends Model {
        static associate(models) {
            Card.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
            Card.hasMany(models.CardEvent, { foreignKey: 'card_id', as: 'events' });
        }
    }

    Card.init({
        uid: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            comment: 'RFID/QR unique id'
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        type: {
            type: DataTypes.ENUM('RFID', 'QR'),
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM('active', 'suspended', 'expired'),
            defaultValue: 'active'
        },
        issued_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        },
        expires_at: {
            type: DataTypes.DATE,
            allowNull: true
        }
    }, {
        sequelize,
        modelName: 'Card',
        tableName: 'cards',
        underscored: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return Card;
};
