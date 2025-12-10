// This file is intended for Server-Side usage (Node.js/Edge Runtime)
import { createClient } from '@supabase/supabase-js';
import { Redis } from '@upstash/redis';

// Types for this specific module
interface SmtpAccount {
  id: string;
  user_id: string;
  provider: string;
  email: string;
  encrypted_password: string;
  hourly_limit: number;
  is_active: boolean;
}

// Initialize Clients (Environment variables required)
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export class SmtpManager {
  /**
   * Selects the best available SMTP account based on hourly limits.
   * Uses Round-Robin-like selection among available accounts.
   */
  static async getRotatedAccount(userId: string): Promise<SmtpAccount> {
    // 1. Fetch all active SMTP accounts for the user
    const { data: accounts, error } = await supabase
      .from('smtp_accounts')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true);

    if (error || !accounts || accounts.length === 0) {
      throw new Error('No active SMTP accounts found.');
    }

    // 2. Check usage against Redis for each account
    // We scan sequentially for simplicity, but Promise.all could be faster for many accounts.
    for (const account of accounts) {
      const usageKey = `smtp_usage:${account.id}`;
      
      // Get current usage count for this hour
      // Redis keys should be set to expire every hour (3600s)
      const currentUsage = await redis.get<number>(usageKey) || 0;

      if (currentUsage < account.hourly_limit) {
        return account; // Found a valid account
      }
    }

    throw new Error('All SMTP accounts have reached their hourly limits.');
  }

  /**
   * Increments the usage counter for a specific account.
   * Call this AFTER a successful email send.
   */
  static async incrementUsage(accountId: string): Promise<void> {
    const usageKey = `smtp_usage:${accountId}`;
    
    // Increment. If key doesn't exist, it creates it with value 1.
    await redis.incr(usageKey);
    
    // Ensure it expires in 1 hour (3600 seconds) if it was just created
    // A more robust way is to check TTL, but expire won't hurt if already set.
    await redis.expire(usageKey, 3600);
  }
}