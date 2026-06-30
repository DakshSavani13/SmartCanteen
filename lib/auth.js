import { cookies } from 'next/headers';
import { getUsers } from './db';
import bcrypt from 'bcryptjs';

const SESSION_COOKIE = 'canteen_session';

export async function setSession(user) {
  const cookieStore = await cookies();
  const sessionData = JSON.stringify({
    id: user.id,
    name: user.name,
    role: user.role,
    email: user.email,
  });
  cookieStore.set(SESSION_COOKIE, Buffer.from(sessionData).toString('base64'), {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });
}

export async function getSession() {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(SESSION_COOKIE);
  if (!cookie) return null;
  try {
    return JSON.parse(Buffer.from(cookie.value, 'base64').toString('utf-8'));
  } catch {
    return null;
  }
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function authenticateUser(email, password) {
  const users = await getUsers();
  const user = users.find(u => u.email === email);
  if (!user) return null;

  // Support both hashed and plain-text passwords (for migration)
  const isMatch = user.password.startsWith('$2')
    ? await bcrypt.compare(password, user.password)
    : password === user.password;

  return isMatch ? user : null;
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}
