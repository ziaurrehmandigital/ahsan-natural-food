// Shared Data Store for Ahsan Natural Foods (localStorage-backed)
const STORAGE_KEYS = {
  PRODUCTS: 'ahsan_products_v5',
  ORDERS: 'ahsan_orders_v1',
  MESSAGES: 'ahsan_messages_v1',
  ADMIN_AUTH: 'ahsan_admin_logged_in'
};

const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: 'دیسی گھی',
    description: 'روایتی طریقے سے تیار کردہ 100% خالص اور تازہ دیسی گھی، جو صحت، ذائقے اور توانائی سے بھرپور ہے۔',
    originalPrice: 3500,
    price: 3000,
    unit: '1 کلوگرام',
    image: 'images/desi-ghee.png'
  },
  {
    id: 2,
    name: 'چھوٹا شہد',
    description: 'خالص اور غیر ملاوٹ شدہ قدرتی شہد، مدافعتی نظام کو مضبوط بنانے اور روزمرہ استعمال کے لیے بہترین۔',
    originalPrice: 4500,
    price: 4000,
    unit: '1 کلوگرام',
    image: 'images/small-honey.jpg'
  },
  {
    id: 3,
    name: 'بڑا شہد',
    description: 'پہاڑی پھولوں اور جنگلات سے حاصل شدہ خالص قدرتی شہد، بڑے خاندانی پیک میں۔',
    originalPrice: 2500,
    price: 2250,
    unit: '1 کلوگرام',
    image: 'images/honey.png'
  },
  {
    id: 4,
    name: 'مکس ڈرائی فروٹ',
    description: 'بادام، اخروٹ، پستہ، کاجو اور کشمش کا خاص اور صحت بخش مکسچر، روزانہ کی توانائی کے لیے لاجواب۔',
    price: 5000,
    unit: '1 کلوگرام',
    image: 'images/dry-fruits.png'
  },
  {
    id: 5,
    name: 'سلاجیت',
    description: 'پہاڑی چٹانوں سے حاصل شدہ 100% خالص اور آزمودہ سلاجیت، جسمانی طاقت اور توانائی کے لیے بہترین۔',
    originalPrice: 1200,
    price: 1000,
    unit: '10 گرام',
    image: 'images/shilajit.jpg'
  }
];

const DEFAULT_ORDERS = [
  {
    id: 1001,
    customerName: 'محمد علی',
    phone: '0300-1234567',
    address: 'گلبرگ III، لاہور',
    productName: 'خالص دیسی گھی',
    quantity: 2,
    totalPrice: 6400,
    status: 'نیا آرڈر',
    date: '2026-12-05'
  },
  {
    id: 1002,
    customerName: 'فاطمہ خان',
    phone: '0321-7654321',
    address: 'ایف-10 مرکز، اسلام آباد',
    productName: 'قدرتی جنگلی شہد',
    quantity: 1,
    totalPrice: 2400,
    status: 'تصدیق شدہ',
    date: '2026-12-04'
  }
];

function getProducts() {
  const raw = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
    return [...DEFAULT_PRODUCTS];
  }
  return JSON.parse(raw);
}

function saveProducts(products) {
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

function getOrders() {
  const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(DEFAULT_ORDERS));
    return [...DEFAULT_ORDERS];
  }
  return JSON.parse(raw);
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}

function getMessages() {
  const raw = localStorage.getItem(STORAGE_KEYS.MESSAGES);
  return raw ? JSON.parse(raw) : [];
}

function saveMessages(messages) {
  localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
}

function formatPrice(amount) {
  return `${Number(amount).toLocaleString('en-PK')} روپے`;
}

// Gentle scroll reveal animation
document.addEventListener('DOMContentLoaded', () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
});

// ==========================================
// Supabase Configuration & Sync Helpers
// ==========================================
const SUPABASE_URL = 'https://bvlfjztdvgtnzmihzmjs.supabase.co';
const SUPABASE_KEY = 'sb_publishable_RDmyhNMphxRcA6LrcOWkFQ_Of82xtmX';

const supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

async function fetchProductsFromSupabase() {
  if (!supabaseClient) return getProducts();
  try {
    const { data, error } = await supabaseClient
      .from('products')
      .select('*')
      .order('id', { ascending: true });
    if (error || !data || data.length === 0) return getProducts();
    const mapped = data.map(item => ({
      id: item.id,
      name: item.name,
      description: item.description,
      originalPrice: item.original_price,
      price: item.price,
      unit: item.unit,
      image: item.image_url
    }));
    saveProducts(mapped);
    return mapped;
  } catch (e) {
    return getProducts();
  }
}

async function saveOrderToSupabase(order) {
  if (!supabaseClient) return;
  try {
    await supabaseClient.from('orders').insert([{
      customer_name: order.customerName,
      phone: order.phone,
      address: order.address,
      product_name: order.productName,
      quantity: order.quantity,
      total_price: order.totalPrice,
      status: order.status
    }]);
  } catch (e) {
    console.warn('Supabase order sync skipped:', e);
  }
}

async function saveMessageToSupabase(msg) {
  if (!supabaseClient) return;
  try {
    await supabaseClient.from('messages').insert([{
      name: msg.name,
      email: msg.email,
      phone: msg.phone,
      message: msg.message
    }]);
  } catch (e) {
    console.warn('Supabase message sync skipped:', e);
  }
}
