/**
 * MongoDB Seed Script
 * 
 * Run this once to populate the smartcanteen database with initial data.
 * Usage: node scripts/seed.js
 * 
 * Prerequisites: MongoDB must be running on localhost:27017
 * (or set MONGODB_URI environment variable)
 */

const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = 'smartcanteen';

const users = [
  {
    id: 'student1',
    name: 'Aarav Sharma',
    email: 'aarav@college.edu',
    password: 'password123',
    role: 'student',
    phone: '9876543210',
  },
  {
    id: 'student2',
    name: 'Priya Patel',
    email: 'priya@college.edu',
    password: 'password123',
    role: 'student',
    phone: '9876543211',
  },
  {
    id: 'student3',
    name: 'Rohit Kumar',
    email: 'rohit@college.edu',
    password: 'password123',
    role: 'student',
    phone: '9876543212',
  },
  {
    id: 'staff1',
    name: 'Chef Rajesh',
    email: 'rajesh@canteen.edu',
    password: 'admin123',
    role: 'staff',
    phone: '9876543200',
  },
];

const menuItems = [
  { id: 'm1', name: 'Paneer Butter Masala Thali', description: 'Creamy paneer curry with dal, rice, roti, salad and raita', price: 120, category: 'Main Course', emoji: '🍛', isVeg: true, isAvailable: true, prepTime: 15, rating: 4.5, totalOrders: 342 },
  { id: 'm3', name: 'Chole Bhature', description: 'Spicy chickpea curry served with fluffy fried bread', price: 80, category: 'Main Course', emoji: '🫓', isVeg: true, isAvailable: true, prepTime: 12, rating: 4.3, totalOrders: 289 },
  { id: 'm4', name: 'Rajma Chawal', description: 'North Indian kidney bean curry served with steamed rice', price: 90, category: 'Main Course', emoji: '🍚', isVeg: true, isAvailable: true, prepTime: 10, rating: 4.2, totalOrders: 198 },
  { id: 's1', name: 'Samosa', description: 'Crispy pastry filled with spiced potatoes and peas', price: 20, category: 'Snacks', emoji: '🥟', isVeg: true, isAvailable: true, prepTime: 5, rating: 4.4, totalOrders: 890 },
  { id: 's2', name: 'Vada Pav', description: 'Mumbai-style spiced potato fritter in a soft bun', price: 25, category: 'Snacks', emoji: '🍔', isVeg: true, isAvailable: true, prepTime: 5, rating: 4.6, totalOrders: 723 },
  { id: 's3', name: 'Pav Bhaji', description: 'Mixed vegetable mash served with buttered pav', price: 60, category: 'Snacks', emoji: '🫕', isVeg: true, isAvailable: true, prepTime: 10, rating: 4.5, totalOrders: 456 },
  { id: 's4', name: 'Aloo Tikki', description: 'Crispy potato patties with chutneys and toppings', price: 30, category: 'Snacks', emoji: '🥔', isVeg: true, isAvailable: true, prepTime: 8, rating: 4.2, totalOrders: 334 },
  { id: 's6', name: 'Paneer Tikka', description: 'Grilled cottage cheese marinated in yogurt and spices', price: 80, category: 'Snacks', emoji: '🧀', isVeg: true, isAvailable: true, prepTime: 12, rating: 4.6, totalOrders: 278 },
  { id: 's7', name: 'Spring Roll', description: 'Crispy rolls filled with stir-fried vegetables', price: 40, category: 'Snacks', emoji: '🥢', isVeg: true, isAvailable: false, prepTime: 8, rating: 4.0, totalOrders: 167 },
  { id: 'b1', name: 'Masala Chai', description: 'Traditional Indian spiced tea with ginger and cardamom', price: 15, category: 'Beverages', emoji: '☕', isVeg: true, isAvailable: true, prepTime: 3, rating: 4.8, totalOrders: 1234 },
  { id: 'b2', name: 'Filter Coffee', description: 'Strong South Indian filter coffee with frothy milk', price: 20, category: 'Beverages', emoji: '☕', isVeg: true, isAvailable: true, prepTime: 3, rating: 4.6, totalOrders: 876 },
  { id: 'b3', name: 'Mango Lassi', description: 'Thick and creamy yogurt drink blended with fresh mango', price: 40, category: 'Beverages', emoji: '🥭', isVeg: true, isAvailable: true, prepTime: 4, rating: 4.5, totalOrders: 543 },
  { id: 'b4', name: 'Fresh Lime Soda', description: 'Refreshing lime juice with soda, sweet or salty', price: 25, category: 'Beverages', emoji: '🍋', isVeg: true, isAvailable: true, prepTime: 3, rating: 4.3, totalOrders: 678 },
  { id: 'b5', name: 'Cold Coffee', description: 'Chilled coffee blended with ice cream and milk', price: 50, category: 'Beverages', emoji: '🧋', isVeg: true, isAvailable: true, prepTime: 5, rating: 4.7, totalOrders: 445 },
  { id: 'b6', name: 'Buttermilk', description: 'Cool spiced buttermilk with cumin and herbs', price: 15, category: 'Beverages', emoji: '🥛', isVeg: true, isAvailable: true, prepTime: 2, rating: 4.1, totalOrders: 234 },
  { id: 'd1', name: 'Gulab Jamun', description: 'Soft milk dumplings soaked in rose-flavored sugar syrup', price: 30, category: 'Desserts', emoji: '🍩', isVeg: true, isAvailable: true, prepTime: 5, rating: 4.6, totalOrders: 567 },
  { id: 'd2', name: 'Kheer', description: 'Creamy rice pudding with cardamom, nuts and saffron', price: 35, category: 'Desserts', emoji: '🍮', isVeg: true, isAvailable: true, prepTime: 3, rating: 4.4, totalOrders: 345 },
  { id: 'd3', name: 'Jalebi', description: 'Crispy spiral-shaped sweets soaked in saffron syrup', price: 25, category: 'Desserts', emoji: '🥨', isVeg: true, isAvailable: true, prepTime: 5, rating: 4.3, totalOrders: 289 },
  { id: 'd4', name: 'Ice Cream Sundae', description: 'Vanilla ice cream with chocolate sauce and sprinkles', price: 60, category: 'Desserts', emoji: '🍨', isVeg: true, isAvailable: true, prepTime: 3, rating: 4.5, totalOrders: 412 },
];

const orders = [
  {
    id: 'ord-001',
    userId: 'student1',
    userName: 'Aarav Sharma',
    items: [
      { menuItemId: 'm3', name: 'Chole Bhature', emoji: '🫓', quantity: 1, price: 80 },
      { menuItemId: 'b1', name: 'Masala Chai', emoji: '☕', quantity: 2, price: 15 },
    ],
    subtotal: 110, tax: 5.5, total: 115.5,
    status: 'collected', tokenNumber: 101,
    paymentMethod: 'upi', paymentStatus: 'paid',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 2100000).toISOString(),
  },
  {
    id: 'ord-002',
    userId: 'student2',
    userName: 'Priya Patel',
    items: [
      { menuItemId: 'm1', name: 'Paneer Butter Masala Thali', emoji: '🍛', quantity: 1, price: 120 },
      { menuItemId: 'b3', name: 'Mango Lassi', emoji: '🥭', quantity: 1, price: 40 },
    ],
    subtotal: 160, tax: 8, total: 168,
    status: 'ready', tokenNumber: 102,
    paymentMethod: 'card', paymentStatus: 'paid',
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    updatedAt: new Date(Date.now() - 600000).toISOString(),
  },
  {
    id: 'ord-003',
    userId: 'student3',
    userName: 'Rohit Kumar',
    items: [
      { menuItemId: 's1', name: 'Samosa', emoji: '🥟', quantity: 4, price: 20 },
      { menuItemId: 'b1', name: 'Masala Chai', emoji: '☕', quantity: 3, price: 15 },
    ],
    subtotal: 125, tax: 6.25, total: 131.25,
    status: 'preparing', tokenNumber: 103,
    paymentMethod: 'cash', paymentStatus: 'paid',
    createdAt: new Date(Date.now() - 600000).toISOString(),
    updatedAt: new Date(Date.now() - 300000).toISOString(),
  },
];

const feedback = [
  {
    id: 'fb-001',
    userId: 'student1',
    userName: 'Aarav Sharma',
    orderId: 'ord-001',
    rating: 5,
    comment: 'Chole Bhature was amazing! Perfect spice level.',
    tags: ['Tasty', 'Good Portions'],
    createdAt: new Date(Date.now() - 3000000).toISOString(),
  },
  {
    id: 'fb-002',
    userId: 'student2',
    userName: 'Priya Patel',
    orderId: 'ord-002',
    rating: 4,
    comment: 'Great thali, could use more roti though.',
    tags: ['Tasty', 'Fast Service'],
    createdAt: new Date(Date.now() - 1500000).toISOString(),
  },
];

async function seed() {
  console.log('🌱 Connecting to MongoDB...');
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(DB_NAME);
    console.log(`✅ Connected to database: ${DB_NAME}`);

    // Drop existing collections (fresh start)
    const collections = await db.listCollections().toArray();
    for (const col of collections) {
      await db.dropCollection(col.name);
      console.log(`   🗑️  Dropped collection: ${col.name}`);
    }

    // Seed users (hash passwords)
    const hashedUsers = await Promise.all(
      users.map(async (user) => ({
        ...user,
        password: await bcrypt.hash(user.password, 10),
      }))
    );
    await db.collection('users').insertMany(hashedUsers);
    console.log(`✅ Seeded ${users.length} users (passwords hashed)`);

    // Seed menu items
    await db.collection('menu').insertMany(menuItems);
    console.log(`✅ Seeded ${menuItems.length} menu items`);

    // Create indexes on menu
    await db.collection('menu').createIndex({ id: 1 }, { unique: true });
    await db.collection('menu').createIndex({ category: 1 });
    console.log('   📇 Created indexes on menu (id, category)');

    // Seed orders
    await db.collection('orders').insertMany(orders);
    console.log(`✅ Seeded ${orders.length} orders`);

    // Create indexes on orders
    await db.collection('orders').createIndex({ id: 1 }, { unique: true });
    await db.collection('orders').createIndex({ userId: 1 });
    await db.collection('orders').createIndex({ status: 1 });
    await db.collection('orders').createIndex({ createdAt: -1 });
    console.log('   📇 Created indexes on orders (id, userId, status, createdAt)');

    // Seed feedback
    await db.collection('feedback').insertMany(feedback);
    console.log(`✅ Seeded ${feedback.length} feedback entries`);

    // Create index on feedback
    await db.collection('feedback').createIndex({ id: 1 }, { unique: true });
    console.log('   📇 Created indexes on feedback (id)');

    // Set up the token counter
    await db.collection('counters').insertOne({ name: 'orderToken', value: 104 });
    console.log('✅ Initialized order token counter at 104');

    // Create index on users
    await db.collection('users').createIndex({ id: 1 }, { unique: true });
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    console.log('   📇 Created indexes on users (id, email)');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📊 Collections created:');
    console.log('   • users      — 4 documents');
    console.log('   • menu       — 19 documents');
    console.log('   • orders     — 3 documents');
    console.log('   • feedback   — 2 documents');
    console.log('   • counters   — 1 document');
    console.log('\n🔌 Connection string: mongodb://localhost:27017/smartcanteen');
    console.log('🧭 Open MongoDB Compass and connect to see your data!');

  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('\n🔒 Connection closed.');
  }
}

seed();
