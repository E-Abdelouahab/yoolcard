const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class UserRole extends Model {
        static associate(models) {
            UserRole.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
        }
    }

    UserRole.init({
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        role: {
            type: DataTypes.ENUM('admin', 'owner_manager', 'attendant', 'student'),
            allowNull: false
        },
        assigned_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    }, {
        sequelize,
        modelName: 'UserRole',
        tableName: 'user_roles',
        underscored: true,
        timestamps: false
    });

    return UserRole;
};
