import { cache } from 'react';
import { createCallerFactory } from '../../server/trpc';
import { appRouter } from '../../server/routers/_app';
import { createTRPCContext } from '../../server/trpc';
import { auth } from '../auth';

const createContext = cache(async () => {
  const session = await auth();
  return createTRPCContext({ session });
});

const createCaller = createCallerFactory(appRouter);

export const serverTrpc = async () => {
  const context = await createContext();
  return createCaller(context);
};

