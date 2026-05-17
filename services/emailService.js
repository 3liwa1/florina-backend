const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendOrderEmail = async (order) => {
  try {
    const transporter = createTransporter();
    
    const itemsHtml = order.items.map(item => `
      <tr>
        <td style="padding:12px;border-bottom:1px solid #2a2a2a;">
          <img src="${item.productImage}" width="60" height="60" style="border-radius:8px;object-fit:cover;" />
        </td>
        <td style="padding:12px;border-bottom:1px solid #2a2a2a;color:#fff;">${item.productName}</td>
        <td style="padding:12px;border-bottom:1px solid #2a2a2a;color:#8b5cf6;">${item.price} د.ل</td>
        <td style="padding:12px;border-bottom:1px solid #2a2a2a;color:#fff;">${item.quantity}</td>
      </tr>
    `).join('');

    const mailOptions = {
      from: `"Florina Store 💎" <${process.env.EMAIL_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject: `🛍️ طلب جديد #${order.orderNumber} - Florina Store`,
      html: `
        <div style="background:#0a0a0a;padding:40px;font-family:'Segoe UI',Arial,sans-serif;direction:rtl;">
          <div style="max-width:600px;margin:0 auto;background:linear-gradient(135deg,#1a1a2e,#16213e);border-radius:20px;overflow:hidden;border:1px solid #8b5cf630;">
            <div style="background:linear-gradient(135deg,#8b5cf6,#a855f7);padding:30px;text-align:center;">
              <h1 style="color:#fff;margin:0;font-size:28px;">✨ Florina Store</h1>
              <p style="color:#fff;opacity:0.9;margin:10px 0 0;">طلب جديد!</p>
            </div>
            <div style="padding:30px;">
              <div style="background:#ffffff10;border-radius:12px;padding:20px;margin-bottom:20px;">
                <h3 style="color:#8b5cf6;margin:0 0 15px;">📋 معلومات العميل</h3>
                <p style="color:#fff;margin:5px 0;">👤 الاسم: <strong>${order.customer.name}</strong></p>
                <p style="color:#fff;margin:5px 0;">📱 الهاتف: <strong>${order.customer.phone}</strong></p>
                <p style="color:#fff;margin:5px 0;">📍 العنوان: <strong>${order.customer.address}</strong></p>
                <p style="color:#fff;margin:5px 0;">🕐 الوقت: <strong>${new Date().toLocaleString('ar-LY')}</strong></p>
              </div>
              <div style="background:#ffffff10;border-radius:12px;padding:20px;margin-bottom:20px;">
                <h3 style="color:#8b5cf6;margin:0 0 15px;">🛒 تفاصيل الطلب</h3>
                <table style="width:100%;border-collapse:collapse;">
                  <thead>
                    <tr>
                      <th style="padding:12px;text-align:right;color:#8b5cf6;border-bottom:2px solid #8b5cf6;">الصورة</th>
                      <th style="padding:12px;text-align:right;color:#8b5cf6;border-bottom:2px solid #8b5cf6;">المنتج</th>
                      <th style="padding:12px;text-align:right;color:#8b5cf6;border-bottom:2px solid #8b5cf6;">السعر</th>
                      <th style="padding:12px;text-align:right;color:#8b5cf6;border-bottom:2px solid #8b5cf6;">الكمية</th>
                    </tr>
                  </thead>
                  <tbody>${itemsHtml}</tbody>
                </table>
              </div>
              <div style="background:linear-gradient(135deg,#8b5cf620,#a855f720);border-radius:12px;padding:20px;text-align:center;">
                <h2 style="color:#8b5cf6;margin:0;">💰 الإجمالي: ${order.totalPrice} د.ل</h2>
              </div>
              <p style="color:#888;text-align:center;margin-top:20px;font-size:12px;">رقم الطلب: ${order.orderNumber}</p>
            </div>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`📧 Order email sent for order ${order.orderNumber}`);
    return true;
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    return false;
  }
};

module.exports = { sendOrderEmail };
