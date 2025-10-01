import { router, protectedProcedure } from '../trpc';
import { z } from 'zod';
import { db } from '../../db';
import { matches } from '../../db/schema';
import { eq, and, or } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';

export const unmatchRouter = router({
  unmatch: protectedProcedure
    .input(z.object({ matchId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const currentUserId = ctx.session.user.id;

      // Verify the match exists and user is part of it
      const match = await db.query.matches.findFirst({
        where: and(
          eq(matches.id, input.matchId),
          or(
            eq(matches.user1Id, currentUserId),
            eq(matches.user2Id, currentUserId)
          )
        ),
      });

      if (!match) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Match not found',
        });
      }

      // Delete the match
      await db.delete(matches).where(eq(matches.id, input.matchId));

      return { success: true };
    }),
});

