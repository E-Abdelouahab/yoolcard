const bcrypt = require('bcryptjs');
const { User, UserRole, sequelize } = require('./src/models');

async function createAdminUser() {
    try {
        await sequelize.authenticate();
        console.log('Database connected...');

        // Check if admin already exists
        const existingAdmin = await User.findOne({ where: { email: 'admin@yool.education' } });

        if (existingAdmin) {
            console.log('Admin user already exists. Updating password...');

            // Hash the password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            // Update the user
            existingAdmin.password = hashedPassword;
            existingAdmin.full_name = 'Admin User';
            existingAdmin.status = 'active';
            await existingAdmin.save();

            // Ensure admin role exists
            const adminRole = await UserRole.findOne({
                where: { user_id: existingAdmin.id, role: 'admin' }
            });

            if (!adminRole) {
                await UserRole.create({
                    user_id: existingAdmin.id,
                    role: 'admin'
                });
                console.log('Admin role added');
            }

            console.log('✅ Admin user updated successfully!');
        } else {
            console.log('Creating new admin user...');

            // Hash the password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            // Create the admin user
            const admin = await User.create({
                full_name: 'Admin User',
                email: 'admin@yool.education',
                password: hashedPassword,
                phone: '+212 600000000',
                status: 'active'
            });

            // Create admin role
            await UserRole.create({
                user_id: admin.id,
                role: 'admin'
            });

            console.log('✅ Admin user created successfully!');
        }

        console.log('\n📧 Email: admin@yool.education');
        console.log('🔑 Password: admin123');
        console.log('\nYou can now login with these credentials!');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

createAdminUser();
