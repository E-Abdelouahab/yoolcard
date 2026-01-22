const bcrypt = require('bcryptjs');
const { User, UserRole, sequelize } = require('./src/models');

async function verifyAndFixAdmin() {
    try {
        await sequelize.authenticate();
        console.log('✅ Database connected...\n');

        // Find all users with admin role
        const admins = await User.findAll({
            include: [{
                model: UserRole,
                as: 'roles',
                where: { role: 'admin' }
            }]
        });

        console.log(`Found ${admins.length} admin user(s):\n`);

        for (const admin of admins) {
            console.log(`📧 Email: ${admin.email}`);
            console.log(`👤 Name: ${admin.full_name}`);
            console.log(`📱 Phone: ${admin.phone || 'N/A'}`);
            console.log(`📊 Status: ${admin.status}`);
            console.log('---');
        }

        // Update or create the specific admin
        const targetEmail = 'admin@yool.education';
        let admin = await User.findOne({ where: { email: targetEmail } });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        if (admin) {
            console.log(`\n🔄 Updating existing admin: ${targetEmail}`);
            admin.password = hashedPassword;
            admin.full_name = 'Admin User';
            admin.status = 'active';
            await admin.save();

            // Ensure admin role
            const hasAdminRole = await UserRole.findOne({
                where: { user_id: admin.id, role: 'admin' }
            });

            if (!hasAdminRole) {
                await UserRole.create({
                    user_id: admin.id,
                    role: 'admin'
                });
                console.log('✅ Admin role added');
            }
        } else {
            console.log(`\n➕ Creating new admin: ${targetEmail}`);
            admin = await User.create({
                full_name: 'Admin User',
                email: targetEmail,
                password: hashedPassword,
                phone: '+212 600000000',
                status: 'active'
            });

            await UserRole.create({
                user_id: admin.id,
                role: 'admin'
            });
        }

        console.log('\n✅ Admin user ready!');
        console.log('\n📋 LOGIN CREDENTIALS:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📧 Email:    admin@yool.education');
        console.log('🔑 Password: admin123');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        // Test the password
        console.log('\n🧪 Testing password...');
        const isMatch = await bcrypt.compare('admin123', admin.password);
        console.log(`Password test: ${isMatch ? '✅ PASS' : '❌ FAIL'}`);

        if (!isMatch) {
            console.log('⚠️  WARNING: Password hash verification failed!');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

verifyAndFixAdmin();
