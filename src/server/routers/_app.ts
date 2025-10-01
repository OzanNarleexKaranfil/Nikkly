import { router } from '../trpc';
import { authRouter } from './auth';
import { profileRouter } from './profile';
import { swipeRouter } from './swipe';
import { matchRouter } from './match';
import { messageRouter } from './message';
import { unmatchRouter } from './unmatch';
import { reportRouter } from './report';

export const appRouter = router({
  auth: authRouter,
  profile: profileRouter,
  swipe: swipeRouter,
  match: matchRouter,
  message: messageRouter,
  unmatch: unmatchRouter,
  report: reportRouter,
});

export type AppRouter = typeof appRouter;

