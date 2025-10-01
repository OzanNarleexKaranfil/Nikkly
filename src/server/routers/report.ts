import { router, protectedProcedure } from '../trpc';
import { z } from 'zod';
import { db } from '../../db';
import { reports } from '../../db/schema';

export const reportRouter = router({
  reportUser: protectedProcedure
    .input(
      z.object({
        reportedUserId: z.string().uuid(),
        reason: z.enum([
          'inappropriate_content',
          'fake_profile',
          'harassment',
          'scam',
          'other',
        ]),
        details: z.string().max(500).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await db.insert(reports).values({
        reporterId: ctx.session.user.id,
        reportedUserId: input.reportedUserId,
        reason: input.reason,
        details: input.details,
      });

      return { success: true };
    }),
});

