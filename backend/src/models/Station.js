const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Station extends Model {
        static associate(models) {
            Station.belongsTo(models.Workspace, { foreignKey: 'workspace_id', as: 'workspace' });
        }
    }

    Station.init({
        workspace_id: DataTypes.INTEGER,
        code: {
            type: DataTypes.STRING,
            allowNull: false,
            comment: 'unique per workspace'
        },
        name: DataTypes.STRING,
        os_info: DataTypes.STRING,
        status: {
            type: DataTypes.ENUM('active', 'inactive', 'maintenance'),
            defaultValue: 'active'
        },
        last_seen_at: DataTypes.DATE,
        agent_version: DataTypes.STRING,
        notes: DataTypes.TEXT
    }, {
        sequelize,
        modelName: 'Station',
        tableName: 'stations',
        underscored: true
    });

    return Station;
};
