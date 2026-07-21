import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

export async function checkAuth() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_token')?.value;

    if (!token) {
      return false;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'birthday_secret_key_123');
    return decoded && decoded.role === 'admin';
  } catch (error) {
    return false;
  }
}
