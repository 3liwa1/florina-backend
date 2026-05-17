const jwt = require('jsonwebtoken');
const supabase = require('../supabaseClient');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'غير مصرح - يرجى تسجيل الدخول' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { data: admin } = await supabase.from('admins').select('*').eq('id', decoded.id).single();
    if (!admin) {
      return res.status(401).json({ message: 'المستخدم غير موجود' });
    }

    req.admin = admin;
    next();
  } catch (error) {
    res.status(401).json({ message: 'جلسة غير صالحة' });
  }
};

module.exports = authMiddleware;
