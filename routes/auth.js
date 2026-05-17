const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const supabase = require('../supabaseClient');
const authMiddleware = require('../middleware/auth');

// POST login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { data: admin, error } = await supabase.from('admins').select('*').eq('email', email).single();
    
    if (error || !admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(401).json({ message: 'بيانات تسجيل الدخول غير صحيحة' });
    }

    const token = jwt.sign({ id: admin.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET current admin
router.get('/me', authMiddleware, async (req, res) => {
  res.json({
    id: req.admin.id,
    email: req.admin.email,
    name: req.admin.name,
    role: req.admin.role,
  });
});

// PUT update admin profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (email) updates.email = email;
    if (password) updates.password = await bcrypt.hash(password, 12);
    
    const { error } = await supabase.from('admins').update(updates).eq('id', req.admin.id);
    if (error) throw error;

    res.json({ message: 'تم تحديث الملف الشخصي بنجاح' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
