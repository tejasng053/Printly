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
                if (val.startsWith('"') && val.endsWith('"')) return val.slice(1, -1);
                if (val.startsWith("'") && val.endsWith("'")) return val.slice(1, -1);
                return val;
            }
        }
    }
    return '';
}

const supabaseUrl = getEnv('VITE_SUPABASE_URL') || getEnv('NEXT_PUBLIC_SUPABASE_URL');
const supabaseKey = getEnv('VITE_SUPABASE_ANON_KEY') || getEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY');

const supabase = createClient(supabaseUrl, supabaseKey);

async function testCreateOrder() {
  const newOrder = {
    id: "pay_test_" + Date.now(),
    orderToken: "1234",
    userId: null,
    userEmail: "testnewuser@example.com",
    userName: "Test User",
    items: [
        { type: "print", name: "test.pdf", fileUrl: "http", price: 10, quantity: 1 }
    ],
    type: "mixed",
    totalAmount: 10,
    status: "pending",
    paymentStatus: "paid",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // simulate what createOrder does exactly:
  let finalUserId = newOrder.userId;
  const resolvedEmail = newOrder.userEmail;
  const resolvedName = newOrder.userName;

  if (!finalUserId) {
    const { data: emailUser } = await supabase
        .from('User')
        .select('id')
        .eq('email', resolvedEmail.trim().toLowerCase())
        .maybeSingle();

    if (emailUser?.id) {
        finalUserId = emailUser.id;
    } else {
        const newUserId = "uuid-test-" + Date.now();
        const now = new Date().toISOString();
        const { data: created, error: createErr } = await supabase
            .from('User')
            .insert({
                id: newUserId,
                email: resolvedEmail.trim().toLowerCase(),
                name: resolvedName,
                role: 'USER',
                createdAt: now,
                updatedAt: now,
            })
            .select('id')
            .maybeSingle();
            
        if (createErr) console.error("USER INSERT ERR:", createErr);

        if (created?.id) {
            finalUserId = created.id;
        }
    }
  }

  const { error: orderError } = await supabase
      .from('Order')
      .insert({
          id: newOrder.id,
          orderToken: newOrder.orderToken,
          userId: finalUserId || null,
          userEmail: resolvedEmail,
          userName: resolvedName,
          totalAmount: newOrder.totalAmount,
          status: newOrder.status.toUpperCase(),
          paymentStatus: newOrder.paymentStatus.toUpperCase(),
          items: newOrder.items,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
      });

  if (orderError) {
      console.error('Error creating order:', orderError);
  } else {
      console.log('Order created successfully!');
  }
}

testCreateOrder();
