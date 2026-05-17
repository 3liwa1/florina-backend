require('dotenv').config();
const supabase = require('./supabaseClient');
const bcrypt = require('bcryptjs');

async function seedAdmin() {
  const hash = await bcrypt.hash('admin123456', 12);
  const { data, error } = await supabase.from('admins').insert([{
    email: 'aliwa172003@gmail.com',
    password: hash,
    name: 'Admin',
    role: 'admin'
  }]).select();
  
  if (error) {
    console.error('Error seeding admin:', error);
  } else {
    console.log('✅ Admin seeded successfully:', data);
  }
}

seedAdmin();
