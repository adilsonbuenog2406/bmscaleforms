CREATE TABLE IF NOT EXISTS public.lead_submissions (
  id BIGSERIAL PRIMARY KEY,
  full_name TEXT NOT NULL CHECK (char_length(btrim(full_name)) >= 2),
  phone TEXT NOT NULL CHECK (char_length(regexp_replace(phone, '\D', '', 'g')) >= 10),
  company_segment TEXT NOT NULL CHECK (char_length(btrim(company_segment)) >= 2),
  revenue_range TEXT NOT NULL CHECK (
    revenue_range IN (
      'Menos que 30 mil/mês',
      '30 mil a 50 mil/mês',
      '50 mil a 100 mil/mês',
      'Acima de 100 mil/mês'
    )
  ),
  whatsapp_redirect_url TEXT NOT NULL,
  specialist_url TEXT,
  source_page TEXT NOT NULL DEFAULT '/',
  user_agent TEXT,
  ip_address INET,
  raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS lead_submissions_created_at_idx
  ON public.lead_submissions (created_at DESC);

CREATE INDEX IF NOT EXISTS lead_submissions_phone_idx
  ON public.lead_submissions (phone);

CREATE INDEX IF NOT EXISTS lead_submissions_source_page_idx
  ON public.lead_submissions (source_page);

CREATE OR REPLACE FUNCTION public.set_row_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS lead_submissions_set_updated_at
  ON public.lead_submissions;

CREATE TRIGGER lead_submissions_set_updated_at
BEFORE UPDATE ON public.lead_submissions
FOR EACH ROW
EXECUTE FUNCTION public.set_row_updated_at();
