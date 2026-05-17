const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');
const authMiddleware = require('../middleware/auth');

// GET all categories (public)
router.get('/', async (req, res) => {
  try {
    const { data: categories, error } = await supabase.from('categories').select('*').eq('isActive', true).order('order', { ascending: true });
    if (error) throw error;
    res.json(categories.map(c => ({ ...c, _id: c.id })));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST create category (admin)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { data: category, error } = await supabase.from('categories').insert([req.body]).select().single();
    if (error) throw error;
    res.status(201).json({ ...category, _id: category.id });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT update category (admin)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { data: category, error } = await supabase.from('categories').update(req.body).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ ...category, _id: category.id });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE category (admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { error } = await supabase.from('categories').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ message: 'تم حذف القسم بنجاح' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
