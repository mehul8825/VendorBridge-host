const { User, Vendor } = require('./src/models');
const bcrypt = require('bcrypt');
const { sequelize } = require('./src/models');

async function seed() {
  await sequelize.sync({ alter: true });
  
  const usersToSeed = [
    { name: 'Admin Demo', email: 'admin@vendorbridge.com', password: 'admin123', role: 'Admin' },
    { name: 'Procurement Officer Demo', email: 'officer@vendorbridge.com', password: 'officer123', role: 'Procurement Officer' },
    { name: 'Manager Demo', email: 'manager@vendorbridge.com', password: 'manager123', role: 'Manager' },
    { name: 'Vendor Demo', email: 'vendor@techcorp.com', password: 'vendor123', role: 'Vendor' }
  ];

  for (const user of usersToSeed) {
    const existing = await User.findOne({ where: { email: user.email } });
    if (!existing) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      const created = await User.create({
        name: user.name,
        email: user.email,
        password: hashedPassword,
        role: user.role
      });
      console.log(`Created user: ${user.email}`);

      // Auto-create vendor profile for Vendor users
      if (user.role === 'Vendor') {
        await Vendor.create({
          userId: created.id,
          companyName: 'TechCorp Solutions',
          category: 'IT Hardware',
          contactPerson: user.name,
          contactEmail: user.email,
          status: 'Approved',
          rating: 4.5
        });
        console.log(`  → Created vendor profile for ${user.email}`);
      }
    } else {
      console.log(`User already exists: ${user.email}`);
      // Ensure vendor profile exists for existing vendor users
      if (user.role === 'Vendor') {
        const vendorProfile = await Vendor.findOne({ where: { userId: existing.id } });
        if (!vendorProfile) {
          await Vendor.create({
            userId: existing.id,
            companyName: 'TechCorp Solutions',
            category: 'IT Hardware',
            contactPerson: user.name,
            contactEmail: user.email,
            status: 'Approved',
            rating: 4.5
          });
          console.log(`  → Created missing vendor profile for ${user.email}`);
        }
      }
    }
  }

  // Seed additional vendors (without user accounts, admin-managed)
  const vendorsToSeed = [
    { companyName: 'OfficeSupplies Inc.', category: 'Office Supplies', contactPerson: 'Sarah Johnson', contactEmail: 'sarah@officesupplies.com', status: 'Approved', rating: 4.2 },
    { companyName: 'Global IT Logistics', category: 'IT Services', contactPerson: 'Mike Chen', contactEmail: 'mike@globalit.com', status: 'Approved', rating: 4.0 },
  ];

  for (const v of vendorsToSeed) {
    const existing = await Vendor.findOne({ where: { companyName: v.companyName } });
    if (!existing) {
      await Vendor.create(v);
      console.log(`Created vendor: ${v.companyName}`);
    }
  }
}

seed().then(() => console.log('Seeding complete.')).catch(console.error);
