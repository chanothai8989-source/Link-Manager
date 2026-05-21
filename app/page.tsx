import { prisma } from '@/lib/prisma';
import LinkClient from './LinkClient';

export default async function Home() {
  // Create a test user if none exists
  let user = await prisma.user.findFirst();
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        name: 'Test User',
      }
    });
  }

  return (
    <LinkClient userId={user.id} />
  );
}
