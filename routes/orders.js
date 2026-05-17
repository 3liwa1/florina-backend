const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');
const authMiddleware = require('../middleware/auth');
const { sendOrderEmail } = require('../services/emailService');

const mapOrder = (o) => ({
  ...o,
  _id: o.id,
  customer: {
    name: o.customerName,
    phone: o.customerPhone,
    email: o.customerEmail,
    address: o.customerAddress,
    city: o.customerCity,
    notes: o.customerNotes
  }
});

// POST create order (public - customer)
router.post('/', async (req, res) => {
  try {
    const { customer, items } = req.body;
    
    let totalPrice = 0;
    const processedItems = [];
    
    for (const item of items) {
      const { data: product } = await supabase.from('products').select('*').eq('id', item.productId).single();
      if (!product) {
        return res.status(404).json({ message: `المنتج غير موجود: ${item.productId}` });
      }
      processedItems.push({
        productId: product.id,
        productName: product.name,
        productImage: product.images?.[0] || '',
        price: product.price,
        quantity: item.quantity || 1,
        color: item.color || '',
        size: item.size || '',
      });
      totalPrice += product.price * (item.quantity || 1);
    }

    const { count } = await supabase.from('orders').select('*', { count: 'exact', head: true });
    const orderNumber = `FL-${String((count || 0) + 1001).padStart(6, '0')}`;

    const { data: order, error: orderError } = await supabase.from('orders').insert([{
      orderNumber,
      customerName: customer.name,
      customerPhone: customer.phone,
      customerEmail: customer.email,
      customerAddress: customer.address,
      customerCity: customer.city,
      customerNotes: customer.notes,
      totalPrice
    }]).select().single();

    if (orderError) throw orderError;

    const orderItemsToInsert = processedItems.map(item => ({
      orderId: order.id,
      ...item
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(orderItemsToInsert);
    if (itemsError) throw itemsError;

    const fullOrder = { ...mapOrder(order), items: processedItems };

    try {
      await sendOrderEmail(fullOrder);
    } catch (emailError) {
      console.error('Email notification failed:', emailError);
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('newOrder', {
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        totalPrice: order.totalPrice,
        itemCount: processedItems.length,
        createdAt: order.created_at,
      });
    }

    const whatsappMessage = encodeURIComponent(
      `✨ *Florina Store* ✨\n\n` +
      `مرحباً ${customer.name}!\n` +
      `شكراً لطلبك من متجر فلورينا 💎\n\n` +
      `📋 *تفاصيل الطلب:*\n` +
      `رقم الطلب: ${order.orderNumber}\n` +
      processedItems.map(item => `• ${item.productName} - ${item.price} د.ل x${item.quantity}`).join('\n') +
      `\n\n💰 *الإجمالي: ${totalPrice} د.ل*\n\n` +
      `هل أنت متأكد من الشراء؟\n` +
      `✅ أرسل "نعم" للتأكيد\n` +
      `❌ أرسل "لا" للإلغاء`
    );

    const whatsappLink = `https://wa.me/${customer.phone.replace(/^0/, '218')}?text=${whatsappMessage}`;

    res.status(201).json({
      order: fullOrder,
      whatsappLink,
      message: 'تم إنشاء الطلب بنجاح',
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET all orders (admin)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    let query = supabase.from('orders').select('*, items:order_items(*)', { count: 'exact' });
    if (status) query = query.eq('status', status);

    const from = (page - 1) * limit;
    const to = from + Number(limit) - 1;
    query = query.order('created_at', { ascending: false }).range(from, to);

    const { data: orders, count, error } = await query;
    if (error) throw error;

    res.json({ 
      orders: orders.map(mapOrder), 
      total: count, 
      page: Number(page), 
      pages: Math.ceil((count || 0) / limit) 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET single order
router.get('/:id', async (req, res) => {
  try {
    const { data: order, error } = await supabase.from('orders').select('*, items:order_items(*)').eq('id', req.params.id).single();
    if (error || !order) return res.status(404).json({ message: 'الطلب غير موجود' });
    res.json(mapOrder(order));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET order by order number (public - for tracking)
router.get('/track/:orderNumber', async (req, res) => {
  try {
    const { data: order, error } = await supabase.from('orders').select('*, items:order_items(*)').eq('orderNumber', req.params.orderNumber).single();
    if (error || !order) return res.status(404).json({ message: 'الطلب غير موجود' });
    res.json({
      orderNumber: order.orderNumber,
      status: order.status,
      items: order.items,
      totalPrice: order.totalPrice,
      createdAt: order.created_at,
      confirmedAt: order.confirmedAt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT update order status (admin)
router.put('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status, reason } = req.body;
    const updates = { status };
    if (status === 'confirmed') updates.confirmedAt = new Date().toISOString();
    if (status === 'cancelled') {
      updates.cancelledAt = new Date().toISOString();
      updates.cancelReason = reason || '';
    }

    const { data: order, error } = await supabase.from('orders').update(updates).eq('id', req.params.id).select('*, items:order_items(*)').single();
    if (error) throw error;

    res.json(mapOrder(order));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET order statistics (admin)
router.get('/stats/overview', authMiddleware, async (req, res) => {
  try {
    const { count: totalOrders } = await supabase.from('orders').select('*', { count: 'exact', head: true });
    const { count: confirmedOrders } = await supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'confirmed');
    const { count: pendingOrders } = await supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending');
    const { count: cancelledOrders } = await supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'cancelled');
    const { count: deliveredOrders } = await supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'delivered');

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { count: todayOrders } = await supabase.from('orders').select('*', { count: 'exact', head: true }).gte('created_at', today.toISOString());

    const { data: allOrders } = await supabase.from('orders').select('totalPrice, status, created_at');
    
    let totalRevenue = 0;
    let monthlyRevenue = 0;
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    allOrders.forEach(o => {
      if (o.status === 'confirmed' || o.status === 'delivered') {
        totalRevenue += Number(o.totalPrice);
        if (new Date(o.created_at) >= firstDayOfMonth) {
          monthlyRevenue += Number(o.totalPrice);
        }
      }
    });

    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const count = allOrders.filter(o => {
        const d = new Date(o.created_at);
        return d >= date && d < nextDate;
      }).length;
      
      last7Days.push({
        date: date.toISOString().split('T')[0],
        orders: count,
      });
    }

    res.json({
      totalOrders: totalOrders || 0,
      confirmedOrders: confirmedOrders || 0,
      pendingOrders: pendingOrders || 0,
      cancelledOrders: cancelledOrders || 0,
      deliveredOrders: deliveredOrders || 0,
      todayOrders: todayOrders || 0,
      totalRevenue,
      monthlyRevenue,
      last7Days,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
