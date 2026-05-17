const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');
const authMiddleware = require('../middleware/auth');

const mapProduct = (p) => ({ ...p, _id: p.id });

// GET all products (public)
router.get('/', async (req, res) => {
  try {
    const { category, gender, search, sort, minPrice, maxPrice, page = 1, limit = 12, featured, bestSeller, newArrival } = req.query;
    
    let query = supabase.from('products').select('*', { count: 'exact' });
    
    if (category) query = query.eq('category', category);
    if (gender) query = query.eq('gender', gender);
    if (featured === 'true') query = query.eq('isFeatured', true);
    if (bestSeller === 'true') query = query.eq('isBestSeller', true);
    if (newArrival === 'true') query = query.eq('isNewArrival', true);
    if (minPrice) query = query.gte('price', Number(minPrice));
    if (maxPrice) query = query.lte('price', Number(maxPrice));
    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%,brand.ilike.%${search}%`);
    }

    if (sort === 'price-asc') query = query.order('price', { ascending: true });
    else if (sort === 'price-desc') query = query.order('price', { ascending: false });
    else if (sort === 'rating') query = query.order('rating', { ascending: false });
    else if (sort === 'name') query = query.order('name', { ascending: true });
    else query = query.order('created_at', { ascending: false });

    const from = (page - 1) * limit;
    const to = from + Number(limit) - 1;
    query = query.range(from, to);

    const { data: products, count, error } = await query;
    if (error) throw error;

    res.json({
      products: products.map(mapProduct),
      total: count,
      page: Number(page),
      pages: Math.ceil((count || 0) / limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const { data: product, error } = await supabase.from('products').select('*').eq('id', req.params.id).single();
    if (error || !product) return res.status(404).json({ message: 'المنتج غير موجود' });
    res.json(mapProduct(product));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET recommendations based on category
router.get('/:id/recommendations', async (req, res) => {
  try {
    const { data: product } = await supabase.from('products').select('*').eq('id', req.params.id).single();
    if (!product) return res.status(404).json({ message: 'المنتج غير موجود' });
    
    let orQuery = `category.eq.${product.category}`;
    if (product.gender) orQuery += `,gender.eq.${product.gender}`;

    const { data: recommendations, error } = await supabase
      .from('products')
      .select('*')
      .neq('id', product.id)
      .or(orQuery)
      .order('rating', { ascending: false })
      .limit(8);

    if (error) throw error;
    res.json(recommendations.map(mapProduct));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST create product (admin)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { data: product, error } = await supabase.from('products').insert([req.body]).select().single();
    if (error) throw error;
    res.status(201).json(mapProduct(product));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT update product (admin)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { data: product, error } = await supabase.from('products').update(req.body).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json(mapProduct(product));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE product (admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { error } = await supabase.from('products').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ message: 'تم حذف المنتج بنجاح' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
