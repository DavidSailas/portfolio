// Usage:  node scripts/hash-password.mjs "your-long-password"
// Prints the two secret values to put in .env.local and in your hosting settings.
import { randomBytes, scryptSync } from 'node:crypto';

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error('Usage: node scripts/hash-password.mjs "a-password-of-at-least-10-characters"');
  process.exit(1);
}

const salt = randomBytes(16).toString('hex');
const hash = scryptSync(password, salt, 64).toString('hex');

console.log('\nAdd these two lines to .env.local (and to your hosting environment settings):\n');
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt}:${hash}`);
console.log(`SESSION_SECRET=${randomBytes(32).toString('hex')}\n`);
