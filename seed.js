require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const Category = require('./models/Category');
const Admin = require('./models/Admin');

const categories = [
  { name: 'Men Watches', nameAr: 'ساعات رجالية', slug: 'men-watches', description: 'مجموعة فاخرة من الساعات الرجالية', icon: '⌚', order: 1 },
  { name: 'Women Watches', nameAr: 'ساعات نسائية', slug: 'women-watches', description: 'تشكيلة أنيقة من الساعات النسائية', icon: '⌚', order: 2 },
  { name: 'Accessories', nameAr: 'إكسسوارات', slug: 'accessories', description: 'إكسسوارات فاخرة ومتنوعة', icon: '💍', order: 3 },
  { name: 'Silver', nameAr: 'فضة', slug: 'silver', description: 'مجوهرات فضية عالية الجودة', icon: '✨', order: 4 },
];

const products = [
  // Men Watches
  {
    name: 'Royal Chronograph Elite',
    nameAr: 'رويال كرونوغراف إيليت',
    description: 'Luxury chronograph watch with sapphire crystal, Swiss movement, and 18K gold accents. Water resistant to 100m.',
    descriptionAr: 'ساعة كرونوغراف فاخرة مع كريستال ياقوتي وحركة سويسرية ولمسات ذهب عيار 18. مقاومة للماء حتى 100 متر.',
    price: 2500,
    oldPrice: 3200,
    category: 'men-watches',
    images: [
      'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800',
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800',
    ],
    colors: [{ name: 'Gold', hex: '#D4AF37' }, { name: 'Silver', hex: '#C0C0C0' }, { name: 'Black', hex: '#1a1a1a' }],
    rating: 4.9,
    reviewCount: 156,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    tags: ['luxury', 'chronograph', 'swiss', 'gold'],
    brand: 'Royal Collection',
    material: 'Stainless Steel & Gold',
    gender: 'men',
  },
  {
    name: 'Midnight Automatic Pro',
    nameAr: 'ميدنايت أوتوماتيك برو',
    description: 'Premium automatic mechanical watch with skeleton dial, genuine leather strap, and luminous hands.',
    descriptionAr: 'ساعة أوتوماتيكية فاخرة مع واجهة شفافة وحزام جلد أصلي وعقارب مضيئة.',
    price: 1800,
    oldPrice: 2400,
    category: 'men-watches',
    images: [
      'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800',
      'https://images.unsplash.com/photo-1509941943102-10c232535736?w=800',
    ],
    colors: [{ name: 'Black', hex: '#0a0a0a' }, { name: 'Brown', hex: '#8B4513' }],
    rating: 4.7,
    reviewCount: 89,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    tags: ['automatic', 'skeleton', 'leather', 'mechanical'],
    brand: 'Midnight Series',
    material: 'Titanium',
    gender: 'men',
  },
  {
    name: 'Titan Sport Chronograph',
    nameAr: 'تيتان سبورت كرونوغراف',
    description: 'Sporty chronograph watch with carbon fiber dial, rubber strap, and tachymeter bezel. Perfect for active lifestyle.',
    descriptionAr: 'ساعة كرونوغراف رياضية مع واجهة كربون فايبر وحزام مطاطي وإطار تاكيميتر.',
    price: 1200,
    oldPrice: 1600,
    category: 'men-watches',
    images: [
      'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800',
      'https://images.unsplash.com/photo-1587925358603-c2eea5305bbc?w=800',
    ],
    colors: [{ name: 'Black', hex: '#0a0a0a' }, { name: 'Blue', hex: '#1a3a5c' }],
    rating: 4.5,
    reviewCount: 67,
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    tags: ['sport', 'chronograph', 'carbon', 'rubber'],
    brand: 'Titan',
    material: 'Carbon Fiber & Steel',
    gender: 'men',
  },
  {
    name: 'Classic Heritage Gold',
    nameAr: 'كلاسيك هيريتاج ذهبي',
    description: 'Timeless classic dress watch with gold-plated case, Roman numeral dial, and alligator leather strap.',
    descriptionAr: 'ساعة كلاسيكية خالدة مع علبة مطلية بالذهب وأرقام رومانية وحزام جلد التمساح.',
    price: 3200,
    oldPrice: 4000,
    category: 'men-watches',
    images: [
      'https://images.unsplash.com/photo-1548169874-53e85f753f1e?w=800',
      'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800',
    ],
    colors: [{ name: 'Gold', hex: '#D4AF37' }, { name: 'Rose Gold', hex: '#B76E79' }],
    rating: 4.8,
    reviewCount: 42,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    tags: ['classic', 'gold', 'dress', 'roman'],
    brand: 'Heritage',
    material: '18K Gold Plated',
    gender: 'men',
  },

  // Women Watches
  {
    name: 'Crystal Rose Diamond',
    nameAr: 'كريستال روز دايموند',
    description: 'Elegant women\'s watch adorned with real diamonds, rose gold case, and mother of pearl dial.',
    descriptionAr: 'ساعة نسائية أنيقة مرصعة بالألماس الحقيقي مع علبة ذهب وردي وواجهة لؤلؤية.',
    price: 2800,
    oldPrice: 3500,
    category: 'women-watches',
    images: [
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800',
      'https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800',
    ],
    colors: [{ name: 'Rose Gold', hex: '#B76E79' }, { name: 'Silver', hex: '#C0C0C0' }],
    rating: 4.9,
    reviewCount: 201,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    tags: ['diamond', 'rose gold', 'pearl', 'elegant'],
    brand: 'Crystal Rose',
    material: 'Rose Gold & Diamonds',
    gender: 'women',
  },
  {
    name: 'Luna Pearl Bracelet Watch',
    nameAr: 'لونا بيرل سوار',
    description: 'Stunning bracelet-style watch with pearl accents, ceramic bezel, and sapphire crystal glass.',
    descriptionAr: 'ساعة سوار مذهلة مع لمسات لؤلؤية وإطار سيراميك وزجاج كريستال ياقوتي.',
    price: 1950,
    oldPrice: 2600,
    category: 'women-watches',
    images: [
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800',
      'https://images.unsplash.com/photo-1518131672697-613becd4fab5?w=800',
    ],
    colors: [{ name: 'White', hex: '#FFFFFF' }, { name: 'Gold', hex: '#D4AF37' }],
    rating: 4.8,
    reviewCount: 134,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    tags: ['bracelet', 'pearl', 'ceramic', 'elegant'],
    brand: 'Luna',
    material: 'Ceramic & Pearl',
    gender: 'women',
  },
  {
    name: 'Stella Minimalist Chic',
    nameAr: 'ستيلا مينيماليست شيك',
    description: 'Ultra-thin minimalist watch with mesh strap, clean dial design, and Swiss quartz movement.',
    descriptionAr: 'ساعة رفيعة جداً بتصميم بسيط مع حزام شبكي وواجهة نظيفة وحركة كوارتز سويسرية.',
    price: 950,
    oldPrice: 1300,
    category: 'women-watches',
    images: [
      'https://images.unsplash.com/photo-1549972574-8e3e1e6e6592?w=800',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800',
    ],
    colors: [{ name: 'Rose Gold', hex: '#B76E79' }, { name: 'Silver', hex: '#C0C0C0' }, { name: 'Black', hex: '#0a0a0a' }],
    rating: 4.6,
    reviewCount: 78,
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    tags: ['minimalist', 'mesh', 'thin', 'modern'],
    brand: 'Stella',
    material: 'Stainless Steel',
    gender: 'women',
  },

  // Accessories
  {
    name: 'Obsidian Leather Bracelet',
    nameAr: 'سوار أوبسيديان جلد',
    description: 'Handcrafted multi-layer leather bracelet with obsidian stone clasp and stainless steel accents.',
    descriptionAr: 'سوار جلد يدوي الصنع متعدد الطبقات مع مشبك حجر الأوبسيديان ولمسات ستانلس ستيل.',
    price: 350,
    oldPrice: 480,
    category: 'accessories',
    images: [
      'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800',
      'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800',
    ],
    colors: [{ name: 'Black', hex: '#0a0a0a' }, { name: 'Brown', hex: '#8B4513' }],
    sizes: ['S', 'M', 'L'],
    rating: 4.7,
    reviewCount: 93,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    tags: ['leather', 'bracelet', 'handcrafted', 'stone'],
    brand: 'Obsidian',
    material: 'Genuine Leather & Stone',
    gender: 'unisex',
  },
  {
    name: 'Luxury Cufflinks Set',
    nameAr: 'طقم أزرار أكمام فاخر',
    description: 'Premium cufflinks with black onyx stones set in rhodium-plated sterling silver.',
    descriptionAr: 'أزرار أكمام فاخرة مع أحجار أونيكس أسود مرصعة في فضة إسترلينية مطلية بالروديوم.',
    price: 520,
    oldPrice: 700,
    category: 'accessories',
    images: [
      'https://images.unsplash.com/photo-1590548784585-643d2b9f2925?w=800',
    ],
    colors: [{ name: 'Silver', hex: '#C0C0C0' }, { name: 'Gold', hex: '#D4AF37' }],
    rating: 4.8,
    reviewCount: 45,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: ['cufflinks', 'formal', 'silver', 'onyx'],
    brand: 'Prestige',
    material: 'Sterling Silver & Onyx',
    gender: 'men',
  },
  {
    name: 'Titanium Chain Necklace',
    nameAr: 'سلسلة تيتانيوم',
    description: 'Modern titanium chain necklace with a sleek pendant, hypoallergenic and ultra-durable.',
    descriptionAr: 'سلسلة تيتانيوم عصرية مع قلادة أنيقة، مضادة للحساسية وفائقة المتانة.',
    price: 680,
    oldPrice: 850,
    category: 'accessories',
    images: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800',
    ],
    colors: [{ name: 'Silver', hex: '#C0C0C0' }, { name: 'Black', hex: '#0a0a0a' }],
    sizes: ['45cm', '50cm', '55cm'],
    rating: 4.6,
    reviewCount: 62,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    tags: ['chain', 'titanium', 'necklace', 'modern'],
    brand: 'Titan Luxe',
    material: 'Titanium',
    gender: 'unisex',
  },
  {
    name: 'Designer Sunglasses Noir',
    nameAr: 'نظارات مصمم نوار',
    description: 'Premium polarized sunglasses with titanium frame, UV400 protection, and Italian design.',
    descriptionAr: 'نظارات شمسية فاخرة مستقطبة مع إطار تيتانيوم وحماية UV400 وتصميم إيطالي.',
    price: 890,
    oldPrice: 1200,
    category: 'accessories',
    images: [
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800',
    ],
    colors: [{ name: 'Black', hex: '#0a0a0a' }, { name: 'Gold', hex: '#D4AF37' }],
    rating: 4.5,
    reviewCount: 88,
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    tags: ['sunglasses', 'polarized', 'italian', 'uv'],
    brand: 'Noir Vision',
    material: 'Titanium & Polarized Glass',
    gender: 'unisex',
  },

  // Silver
  {
    name: 'Sterling Silver Ring - Infinity',
    nameAr: 'خاتم فضة إنفينيتي',
    description: 'Elegant infinity symbol ring crafted from 925 sterling silver with a polished finish.',
    descriptionAr: 'خاتم رمز اللانهاية الأنيق مصنوع من فضة إسترلينية 925 بتشطيب مصقول.',
    price: 280,
    oldPrice: 380,
    category: 'silver',
    images: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800',
    ],
    colors: [{ name: 'Silver', hex: '#C0C0C0' }],
    sizes: ['6', '7', '8', '9', '10'],
    rating: 4.9,
    reviewCount: 167,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    tags: ['ring', 'infinity', '925', 'polished'],
    brand: 'Pure Silver',
    material: '925 Sterling Silver',
    gender: 'unisex',
  },
  {
    name: 'Silver Pendant - Moon & Star',
    nameAr: 'قلادة فضية - القمر والنجمة',
    description: 'Handcrafted moon and star pendant in 925 sterling silver with cubic zirconia stones.',
    descriptionAr: 'قلادة القمر والنجمة مصنوعة يدوياً من فضة إسترلينية 925 مع أحجار زركونيا مكعبة.',
    price: 420,
    oldPrice: 560,
    category: 'silver',
    images: [
      'https://images.unsplash.com/photo-1515562141589-67f0d999f6f6?w=800',
    ],
    colors: [{ name: 'Silver', hex: '#C0C0C0' }, { name: 'Rose Gold Plated', hex: '#B76E79' }],
    sizes: ['40cm', '45cm', '50cm'],
    rating: 4.8,
    reviewCount: 124,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    tags: ['pendant', 'moon', 'star', 'zirconia'],
    brand: 'Luna Silver',
    material: '925 Sterling Silver & CZ',
    gender: 'women',
  },
  {
    name: 'Silver Cuban Link Bracelet',
    nameAr: 'سوار فضة كوبان لينك',
    description: 'Bold Cuban link bracelet in heavy-weight 925 sterling silver with secure lobster clasp.',
    descriptionAr: 'سوار كوبان لينك جريء من الفضة الإسترلينية 925 الثقيلة مع مشبك كركند آمن.',
    price: 750,
    oldPrice: 950,
    category: 'silver',
    images: [
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800',
    ],
    colors: [{ name: 'Silver', hex: '#C0C0C0' }],
    sizes: ['18cm', '20cm', '22cm'],
    rating: 4.7,
    reviewCount: 86,
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    tags: ['cuban', 'link', 'heavy', 'bracelet'],
    brand: 'Cuban Collection',
    material: '925 Sterling Silver',
    gender: 'men',
  },
  {
    name: 'Silver Hoop Earrings - Luxe',
    nameAr: 'أقراط حلقية فضية - لوكس',
    description: 'Classic hoop earrings in polished 925 sterling silver, lightweight and hypoallergenic.',
    descriptionAr: 'أقراط حلقية كلاسيكية من الفضة الإسترلينية 925 المصقولة، خفيفة الوزن ومضادة للحساسية.',
    price: 190,
    oldPrice: 260,
    category: 'silver',
    images: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800',
    ],
    colors: [{ name: 'Silver', hex: '#C0C0C0' }, { name: 'Gold Plated', hex: '#D4AF37' }],
    sizes: ['Small', 'Medium', 'Large'],
    rating: 4.6,
    reviewCount: 145,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    tags: ['hoop', 'earrings', 'classic', 'lightweight'],
    brand: 'Luxe Silver',
    material: '925 Sterling Silver',
    gender: 'women',
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Product.deleteMany({});
    await Category.deleteMany({});
    await Admin.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Seed categories
    await Category.insertMany(categories);
    console.log(`📂 Seeded ${categories.length} categories`);

    // Seed products
    await Product.insertMany(products);
    console.log(`📦 Seeded ${products.length} products`);

    // Create admin user
    const admin = new Admin({
      email: process.env.ADMIN_EMAIL || 'aliwa172003@gmail.com',
      password: process.env.ADMIN_PASSWORD || 'admin123456',
      name: 'Florina Admin',
    });
    await admin.save();
    console.log('👤 Created admin user');

    console.log('\n✨ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
