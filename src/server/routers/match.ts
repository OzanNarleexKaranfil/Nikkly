import { router, protectedProcedure } from '../trpc';
import { z } from 'zod';
import { db } from '../../db';
import { matches, profiles } from '../../db/schema';
import { eq, or, and, desc } from 'drizzle-orm';

export const matchRouter = router({
  getMatches: protectedProcedure.query(async ({ ctx }) => {
    const currentUserId = ctx.session.user.id;

    // Get all matches for the current user
    const userMatches = await db.query.matches.findMany({
      where: or(
        eq(matches.user1Id, currentUserId),
        eq(matches.user2Id, currentUserId)
      ),
      orderBy: [desc(matches.createdAt)],
    });

    // Get profiles for matched users
    const matchesWithProfiles = await Promise.all(
      userMatches.map(async (match: typeof matches.$inferSelect) => {
        const matchedUserId =
          match.user1Id === currentUserId ? match.user2Id : match.user1Id;

        const profile = await db.query.profiles.findFirst({
          where: eq(profiles.userId, matchedUserId),
        });

        return {
          matchId: match.id,
          createdAt: match.createdAt,
          lastMessageAt: match.lastMessageAt,
          profile,
        };
      })
    );

    return matchesWithProfiles;
  }),

  getMatchById: protectedProcedure
    .input(z.object({ matchId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const currentUserId = ctx.session.user.id;

      const match = await db.query.matches.findFirst({
        where: and(
          eq(matches.id, input.matchId),
          or(eq(matches.user1Id, currentUserId), eq(matches.user2Id, currentUserId))
        ),
      });

      if (!match) {
        return null;
      }

      const matchedUserId =
        match.user1Id === currentUserId ? match.user2Id : match.user1Id;

      const profile = await db.query.profiles.findFirst({
        where: eq(profiles.userId, matchedUserId),
      });

      return {
        matchId: match.id,
        createdAt: match.createdAt,
        lastMessageAt: match.lastMessageAt,
        profile,
      };
    }),
});

