import { router, protectedProcedure } from '../trpc';
import { z } from 'zod';
import { db } from '../../db';
import { messages, matches } from '../../db/schema';
import { eq, and, or, desc } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';

export const messageRouter = router({
  send: protectedProcedure
    .input(
      z.object({
        matchId: z.string().uuid(),
        content: z.string().min(1).max(1000),
      })
    )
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

      // Create message
      const [message] = await db
        .insert(messages)
        .values({
          matchId: input.matchId,
          senderId: currentUserId,
          content: input.content,
        })
        .returning();

      // Update last message time
      await db
        .update(matches)
        .set({ lastMessageAt: new Date() })
        .where(eq(matches.id, input.matchId));

      return message;
    }),

  getMessages: protectedProcedure
    .input(
      z.object({
        matchId: z.string().uuid(),
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const currentUserId = ctx.session.user.id;

      // Verify user is part of the match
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

      // Get messages
      const matchMessages = await db.query.messages.findMany({
        where: eq(messages.matchId, input.matchId),
        orderBy: [desc(messages.createdAt)],
        limit: input.limit,
        offset: input.offset,
      });

      // Mark messages as read
      const unreadMessageIds = matchMessages
        .filter((msg) => msg.senderId !== currentUserId && !msg.isRead)
        .map((msg) => msg.id);

      if (unreadMessageIds.length > 0) {
        await db
          .update(messages)
          .set({ isRead: true })
          .where(eq(messages.senderId, currentUserId));
      }

      return matchMessages.reverse();
    }),

  getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
    const currentUserId = ctx.session.user.id;

    // Get all user's matches
    const userMatches = await db.query.matches.findMany({
      where: or(
        eq(matches.user1Id, currentUserId),
        eq(matches.user2Id, currentUserId)
      ),
    });

    const matchIds = userMatches.map((m) => m.id);

    if (matchIds.length === 0) {
      return { unreadCount: 0 };
    }

    // Count unread messages
    const unreadMessages = await db.query.messages.findMany({
      where: and(
        eq(messages.isRead, false),
        // Messages sent TO current user (not FROM)
        // We need to check if senderId is NOT currentUserId
      ),
    });

    const unreadCount = unreadMessages.filter(
      (msg) => msg.senderId !== currentUserId && matchIds.includes(msg.matchId)
    ).length;

    return { unreadCount };
  }),
});

