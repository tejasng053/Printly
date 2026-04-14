import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log("=== Fixing Storage Upload & Making User Admin ===");

  // 1. Storage RLS Policy Fix
  console.log("Creating permissive Storage policies for 'prints' bucket...");
  try {
    // Drop existing policy if it exists to avoid errors
    await prisma.$executeRawUnsafe(`DROP POLICY IF EXISTS "Public Access" ON storage.objects;`);
    
    // Create new policy granting INSERT/SELECT/UPDATE for the prints bucket
    await prisma.$executeRawUnsafe(`
      CREATE POLICY "Public Access"
      ON storage.objects FOR ALL
      TO public
      USING ( bucket_id = 'prints' )
      WITH CHECK ( bucket_id = 'prints' );
    `);
    console.log("Storage Policy created successfully! Uploads are now allowed.");
  } catch (error) {
    console.error("Failed to alter storage policy. Maybe you don't have permissions or it already exists.", error);
  }

  // 2. Make user an ADMIN
  console.log("\nSearching for your user account (cajed43504@kobace.com)...");
  try {
    const updatedUser = await prisma.user.update({
      where: { email: 'cajed43504@kobace.com' },
      data: { role: 'ADMIN' }
    });
    console.log("SUCCESS! User", updatedUser.email, "is now an", updatedUser.role);
  } catch (error) {
    console.error("Failed to update user role:", error);
  }

  console.log("\n=== DONE ===");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
