-- Create settings table for storing configuration like GTM, GA4, Google Ads
CREATE TABLE cethosweb_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert tracking configuration
INSERT INTO cethosweb_settings (key, value) VALUES
('gtm', '{"containerId": "GTM-XXXXXXX", "enabled": true}'),
('ga4', '{"measurementId": "G-YP0W3ZQQVF", "enabled": true}'),
('google_ads', '{"conversionId": "AW-XXXXXXX", "conversionLabel": "XXXXXX", "enabled": true}');

-- Create index for faster lookups by key
CREATE INDEX idx_cethosweb_settings_key ON cethosweb_settings(key);

-- Create trigger to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_cethosweb_settings_updated_at
    BEFORE UPDATE ON cethosweb_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
