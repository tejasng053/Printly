import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

function getEnv(key: string): string {
    for (const file of ['.env', '.env.local']) {
        const p = path.resolve(process.cwd(), file);
        if (fs.existsSync(p)) {
            const content = fs.readFileSync(p, 'utf8');
            const match = content.match(new RegExp(`^${key}=(.*)$`, 'm'));
            if (match && match[1]) {
                const val = match[1].trim();
                // strip quotes if present
                if (val.startsWith('"') && val.endsWith('"')) return val.slice(1, -1);
                if (val.startsWith("'") && val.endsWith("'")) return val.slice(1, -1);
                return val;
            }
        }
    }
    return '';
}

const supabaseUrl = getEnv('VITE_SUPABASE_URL') || getEnv('NEXT_PUBLIC_SUPABASE_URL');
const supabaseServiceKey = getEnv('SUPABASE_SERVICE_ROLE_KEY') || getEnv('VITE_SUPABASE_SERVICE_ROLE_KEY');

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

async function test() {
  const { data, error } = await supabaseAdmin
    .from('Order')
    .select('*, user:User(name, email, avatar)')
    .eq('isDeleted', false)
    .order('createdAt', { ascending: false });

  if (error) {
    console.error("RPC Error:", error);
  } else {
    console.log("Returned Orders:", data?.length);
    data?.forEach(o => {
        console.log(`- ID: ${o.id} | Email: ${o.userEmail} | Date: ${o.createdAt}`);
    });
  }
}
test();
