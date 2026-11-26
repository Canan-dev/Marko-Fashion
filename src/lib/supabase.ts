import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://ktrsithdqyscrgrgnjxm.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY =
  'sb_publishable_dOGZ5i0PoUft0TBABQKc4A_LUf3YZDI';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
export const PRODUCT_IMAGES_BUCKET = 'product-images';
