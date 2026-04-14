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
    .order('createdAt', { ascending: false });

  if (error) {
    console.error("RPC Error:", error);
    return;
  }
  
  if (!data) return;

  console.log("Raw fetched rows:", data.length);

  try {
    const mapOrderData = (data: any[]) => {
        return (data || []).map((row) => {
            const rawItems: any[] = Array.isArray(row.items) ? row.items : [];
            const items: any[] = rawItems.map((item: any) => {
                if (item.type === 'product') {
                    return item;
                } else {
                    return item;
                }
            });

            return {
                id: row.id,
                userId: row.userId || '',
                userEmail: row.user?.email || row.userEmail || '',
                userName: row.user?.name || row.userName || 'Unknown',
                type: 'mixed',
                totalAmount: row.totalAmount,
                orderToken: row.orderToken,
                status: (row.status || 'pending').toLowerCase(),
                paymentStatus: (row.paymentStatus || 'unpaid').toLowerCase(),
                createdAt: new Date(row.createdAt),
                updatedAt: new Date(row.updatedAt),
                items,
            };
        });
    };
    const mapped = mapOrderData(data);
    console.log("MAPPED successfully:", mapped.length);
  } catch (err) {
    console.error("MAP ERROR:", err);
  }
}
test();
