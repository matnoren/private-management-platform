import type { User } from "./db/schema";

// Simple password verification (in production use bcrypt)
export async function verifyPassword(
  inputPassword: string,
  _storedHash: string
): Promise<boolean> {
  // For demo purposes, we accept specific passwords
  // In production, this would use bcrypt.compare()
  const validPasswords: Record<string, boolean> = {
    admin123: true,
    user123: true,
  };
  return validPasswords[inputPassword] || false;
}

// Hash password (in production use bcrypt)
export async function hashPassword(password: string): Promise<string> {
  // In production: return bcrypt.hash(password, 10);
  return `$2a$10$hashed_${password}`;
}

export type SafeUser = Omit<User, "password">;

export function sanitizeUser(user: User): SafeUser {
  const { password: _, ...safeUser } = user;
  return safeUser;
}
