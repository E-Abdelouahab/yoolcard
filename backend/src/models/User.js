const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class User extends Model {
        static associate(models) {
            User.hasMany(models.UserRole, { foreignKey: 'user_id', as: 'roles' });
            User.hasOne(models.Card, { foreignKey: 'user_id', as: 'card' });
            User.hasMany(models.CardEvent, { foreignKey: 'actor_id', as: 'actions' });
            User.hasMany(models.ActivityLog, { foreignKey: 'user_id', as: 'activities' });
        }
    }

    User.init({
        external_yool_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'YOOL IdP user id (optionnel)'
        },
        full_name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },
        password: {
            type: DataTypes.STRING,
            allowNull: true,
            comment: 'Hashed password for local auth'
        },
        phone: DataTypes.STRING,
        status: {
            type: DataTypes.ENUM('active', 'inactive', 'banned'),
            defaultValue: 'active'
        }
    }, {
        sequelize,
        modelName: 'User',
        tableName: 'users',
        underscored: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    return User;
};
