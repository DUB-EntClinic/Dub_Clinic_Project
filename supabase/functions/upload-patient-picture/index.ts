import { createClient } from 'npm:@supabase/supabase-js@2';
import { createHandler } from './handler.js';
import jpeg from 'npm:jpeg-js@0.4.4';
import { sanitizeJpeg } from './sanitize.js';
const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false, debug: false }
});
Deno.serve(createHandler(client, input => sanitizeJpeg(jpeg, input)));
