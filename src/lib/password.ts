import {randomBytes, scrypt, timingSafeEqual, createHash} from 'node:crypto';
import {promisify} from 'node:util';

const scryptAsync = promisify(scrypt) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;

/** "salt:hash" in hex, scrypt with a random 16-byte salt. Phase 3 hands this to Better Auth. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [saltHex, hashHex] = stored.split(':');
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scryptAsync(password, Buffer.from(saltHex, 'hex'), expected.length);
  return timingSafeEqual(actual, expected);
}

/** Random URL-safe token; store only its sha256 so a leaked store can't be replayed. */
export function newToken(): {token: string; digest: string} {
  const token = randomBytes(32).toString('base64url');
  return {token, digest: tokenDigest(token)};
}

export const tokenDigest = (token: string) => createHash('sha256').update(token).digest('hex');
