import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://gtuaamosgkbtcnwesfop.supabase.co';
const SUPABASE_PUBLIC_KEY = 'sb_publishable_P1AFt2NcrqnGx_Kd1cEu1A_ZdQ6-OOv';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY);
