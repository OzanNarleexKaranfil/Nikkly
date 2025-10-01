import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { type NextRequest } from 'next/server';
import { appRouter } from '../../../../src/server/routers/_app';
import { createTRPCContext } from '../../../../src/server/trpc';
import { auth } from '../../../../src/lib/auth';

const handler = async (req: NextRequest) => {
  const session = await auth();

  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req,
    router: appRouter,
    createContext: () => createTRPCContext({ session }),
  });
};

export { handler as GET, handler as POST };

