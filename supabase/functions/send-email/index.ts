// Follows Deno/Edge Runtime conventions
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Redis } from "https://esm.sh/@upstash/redis";
import nodemailer from "https://esm.sh/nodemailer@6.9.1";

// Fix: Declare Deno variable to resolve "Cannot find name 'Deno'" TypeScript errors
declare const Deno: any;

// Helper to decrypt password (placeholder implementation)
const decrypt = (encryptedText: string) => {
  // In production, use crypto libraries (e.g. crypto-js or Web Crypto API)
  // This is a stub.
  return encryptedText; 
};

serve(async (req) => {
  try {
    const { lead_id, campaign_id } = await req.json();

    // 1. Init Supabase & Redis
    const supabase = createClient(
      // Fix: Access Deno environment variables
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
    const redis = new Redis({
      // Fix: Access Deno environment variables
      url: Deno.env.get('UPSTASH_REDIS_REST_URL') ?? '',
      token: Deno.env.get('UPSTASH_REDIS_REST_TOKEN') ?? '',
    });

    // 2. Fetch Lead & Campaign Data
    const { data: lead } = await supabase.from('leads').select('*').eq('id', lead_id).single();
    const { data: campaign } = await supabase.from('campaigns').select('*').eq('id', campaign_id).single();

    if (!lead || !campaign) throw new Error("Invalid Lead or Campaign ID");

    // 3. Smart Rotation Logic (Inline version of SmtpManager for Deno)
    // Fetch accounts
    const { data: accounts } = await supabase.from('smtp_accounts').select('*').eq('is_active', true);
    let selectedAccount = null;

    if (!accounts) throw new Error("No SMTP accounts");

    for (const acc of accounts) {
      const usage = await redis.get<number>(`smtp_usage:${acc.id}`) || 0;
      if (usage < acc.hourly_limit) {
        selectedAccount = acc;
        break;
      }
    }

    if (!selectedAccount) throw new Error("Rate limit exceeded on all accounts");

    // 4. Prepare Email
    const decryptedPassword = decrypt(selectedAccount.encrypted_password);
    
    const transporter = nodemailer.createTransport({
      host: selectedAccount.provider === 'gmail' ? 'smtp.gmail.com' : 'smtp.office365.com',
      port: 587,
      secure: false,
      auth: {
        user: selectedAccount.email,
        pass: decryptedPassword,
      },
    });

    const personalizedBody = campaign.body_template
      .replace('{{firstName}}', lead.firstName || '')
      .replace('{{icebreaker}}', lead.ai_icebreaker || '');

    // 5. Send Email
    await transporter.sendMail({
      from: selectedAccount.email,
      to: lead.email,
      subject: campaign.subject_template.replace('{{firstName}}', lead.firstName || ''),
      text: personalizedBody, // Simplified text version
      // html: ... render HTML here
    });

    // 6. Increment Usage
    await redis.incr(`smtp_usage:${selectedAccount.id}`);
    await redis.expire(`smtp_usage:${selectedAccount.id}`, 3600);

    // 7. Log Success
    await supabase.from('email_logs').insert({
      lead_id: lead.id,
      campaign_id: campaign.id,
      status: 'sent',
      sent_at: new Date().toISOString()
    });

    return new Response(JSON.stringify({ success: true, provider: selectedAccount.email }), {
      headers: { "Content-Type": "application/json" },
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});