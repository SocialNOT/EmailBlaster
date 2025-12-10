export interface Lead {
  id: string;
  email: string;
  firstName?: string;
  company?: string;
  linkedin_bio: string;
  ai_icebreaker?: string;
  status: 'new' | 'enriched' | 'queued' | 'sent' | 'bounced' | 'replied';
}

export interface Campaign {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'completed';
  sent: number;
  opens: number;
  openRate: number;
}

export interface EmailLog {
  id: string;
  lead_email: string;
  campaign_id: string;
  status: 'sent' | 'delivered' | 'opened' | 'clicked' | 'bounced';
  sent_at: string;
  smtp_provider?: string;
}

export interface SmtpAccount {
  id: string;
  provider: string; // 'gmail', 'outlook', 'sendgrid'
  email: string;
  hourly_limit: number;
  is_active: boolean;
}