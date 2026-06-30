import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = 'smartcanteen';

let cachedClient = null;
let cachedDb = null;

async function connectToDatabase() {
  if (cachedDb) return cachedDb;

  if (!cachedClient) {
    cachedClient = new MongoClient(MONGODB_URI);
    await cachedClient.connect();
  }

  cachedDb = cachedClient.db(DB_NAME);
  return cachedDb;
}

// ========== HELPER ==========
function serializeDoc(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return { id: rest.id || _id.toString(), ...rest };
}

function serializeDocs(docs) {
  return docs.map(serializeDoc);
}

// ========== MENU ==========
export async function getMenu() {
  const db = await connectToDatabase();
  const items = await db.collection('menu').find().toArray();
  return serializeDocs(items);
}

export async function addMenuItem(item) {
  const db = await connectToDatabase();
  const newItem = {
    ...item,
    id: `m-${Date.now()}`,
    rating: item.rating || 0,
    totalOrders: item.totalOrders || 0,
  };
  await db.collection('menu').insertOne(newItem);
  return serializeDoc(newItem);
}

export async function updateMenuItem(id, updates) {
  const db = await connectToDatabase();
  const result = await db.collection('menu').findOneAndUpdate(
    { id },
    { $set: updates },
    { returnDocument: 'after' }
  );
  return result ? serializeDoc(result) : null;
}

export async function deleteMenuItem(id) {
  const db = await connectToDatabase();
  await db.collection('menu').deleteOne({ id });
  return true;
}

// ========== ORDERS ==========
export async function getOrders() {
  const db = await connectToDatabase();
  const orders = await db.collection('orders').find().toArray();

  // Get the current nextToken from a counters collection
  let counterDoc = await db.collection('counters').findOne({ name: 'orderToken' });
  const nextToken = counterDoc?.value || 100;

  return { orders: serializeDocs(orders), nextToken };
}

export async function addOrder(order) {
  const db = await connectToDatabase();

  // Atomically increment the token counter
  const counterResult = await db.collection('counters').findOneAndUpdate(
    { name: 'orderToken' },
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  const tokenNumber = counterResult?.value || 100;

  const newOrder = {
    ...order,
    id: `ord-${Date.now()}`,
    tokenNumber,
    status: 'placed',
    paymentStatus: 'paid',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await db.collection('orders').insertOne(newOrder);
  return serializeDoc(newOrder);
}

export async function updateOrderStatus(orderId, status) {
  const db = await connectToDatabase();
  const result = await db.collection('orders').findOneAndUpdate(
    { id: orderId },
    { $set: { status, updatedAt: new Date().toISOString() } },
    { returnDocument: 'after' }
  );
  return result ? serializeDoc(result) : null;
}

export async function getOrderById(orderId) {
  const db = await connectToDatabase();
  const order = await db.collection('orders').findOne({ id: orderId });
  return order ? serializeDoc(order) : null;
}

export async function updateMultipleOrderStatuses(orderIds, status) {
  const db = await connectToDatabase();
  await db.collection('orders').updateMany(
    { id: { $in: orderIds } },
    { $set: { status, updatedAt: new Date().toISOString() } }
  );
  return true;
}

// ========== USERS ==========
export async function getUsers() {
  const db = await connectToDatabase();
  const users = await db.collection('users').find().toArray();
  return serializeDocs(users);
}

// ========== FEEDBACK ==========
export async function getFeedback() {
  const db = await connectToDatabase();
  const feedback = await db.collection('feedback').find().toArray();
  return serializeDocs(feedback);
}

export async function addFeedback(feedback) {
  const db = await connectToDatabase();
  const newFeedback = {
    ...feedback,
    id: `fb-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  await db.collection('feedback').insertOne(newFeedback);
  return serializeDoc(newFeedback);
}
