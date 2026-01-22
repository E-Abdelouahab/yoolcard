const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Workspace extends Model {
        static associate(models) {
            Workspace.hasMany(models.Station, { foreignKey: 'workspace_id', as: 'stations' });
        }
    }

    Workspace.init({
        owner_id: DataTypes.INTEGER,
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        address: DataTypes.TEXT,
        city: DataTypes.STRING,
        country: DataTypes.STRING,
        latitude: DataTypes.DECIMAL(10, 8),
        longitude: DataTypes.DECIMAL(11, 8),
        default_rate_per_hour_centimes: DataTypes.INTEGER,
        currency: {
            type: DataTypes.STRING,
            defaultValue: 'MAD'
        },
        status: {
            type: DataTypes.ENUM('active', 'inactive'),
            defaultValue: 'active'
        }
    }, {
        sequelize,
        modelName: 'Workspace',
        tableName: 'workspaces',
        underscored: true
    });

    return Workspace;
};
