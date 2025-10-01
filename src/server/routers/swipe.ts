import { router, protectedProcedure } from '../trpc';
import { z } from 'zod';
import { db } from '../../db';
import { profiles, swipes, matches } from '../../db/schema';
import { eq, and, or, not, inArray, sql } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';

// Calculate distance between two coordinates using Haversine formula
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance);
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export const swipeRouter = router({
  getDiscoverProfiles: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(10),
        expandDistance: z.boolean().optional().default(false),
      })
    )
    .query(async ({ ctx, input }) => {
      const currentUserId = ctx.session.user.id;

      // Get current user's profile
      const currentProfile = await db.query.profiles.findFirst({
        where: eq(profiles.userId, currentUserId),
      });

      if (!currentProfile) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Profile not found',
        });
      }

      // Get IDs of users already swiped on
      const swipedUserIds = await db
        .select({ toUserId: swipes.toUserId })
        .from(swipes)
        .where(eq(swipes.fromUserId, currentUserId));

      const swipedIds = swipedUserIds.map((s) => s.toUserId);

      // Build query to find compatible profiles
      const whereConditions = [
        eq(profiles.isActive, true),
        eq(profiles.isComplete, true),
        not(eq(profiles.userId, currentUserId)),
        // Opposite gender for heterosexual matching
        not(eq(profiles.gender, currentProfile.gender)),
      ];

      // Exclude already swiped users
      if (swipedIds.length > 0) {
        whereConditions.push(not(inArray(profiles.userId, swipedIds)));
      }

      // Get potential matches (larger initial pool for distance filtering)
      const potentialMatches = await db.query.profiles.findMany({
        where: and(...whereConditions),
        limit: input.limit * 5, // Get more to filter by distance
      });

      // Filter by distance if current user has coordinates
      let filteredByDistance = potentialMatches;
      
      if (currentProfile.latitude && currentProfile.longitude) {
        const userLat = parseFloat(currentProfile.latitude);
        const userLon = parseFloat(currentProfile.longitude);
        
        // Calculate distance and filter
        filteredByDistance = potentialMatches
          .map((profile) => {
            let distance = null;
            
            if (profile.latitude && profile.longitude) {
              const profileLat = parseFloat(profile.latitude);
              const profileLon = parseFloat(profile.longitude);
              distance = calculateDistance(userLat, userLon, profileLat, profileLon);
            }
            
            return { ...profile, distance };
          })
          .filter((profile) => {
            // If expand distance mode, use 2x the maxDistance
            const baseDistance = currentProfile.maxDistance || 50;
            const maxDist = input.expandDistance 
              ? baseDistance * 2 
              : baseDistance;
            
            // If no coordinates, include (can't filter by distance)
            if (profile.distance === null) return true;
            
            return profile.distance <= maxDist;
          })
          .sort((a, b) => {
            // Sort by distance (nulls last)
            if (a.distance === null && b.distance === null) return 0;
            if (a.distance === null) return 1;
            if (b.distance === null) return -1;
            return a.distance - b.distance;
          })
          .slice(0, input.limit);
      }

      return filteredByDistance.slice(0, input.limit);
    }),

  swipe: protectedProcedure
    .input(
      z.object({
        targetUserId: z.string().uuid(),
        action: z.enum(['like', 'pass', 'super_like']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const currentUserId = ctx.session.user.id;

      // Record the swipe
      await db.insert(swipes).values({
        fromUserId: currentUserId,
        toUserId: input.targetUserId,
        action: input.action,
      });

      // Check if it's a match (if target user also liked current user)
      if (input.action === 'like' || input.action === 'super_like') {
        const reciprocalSwipe = await db.query.swipes.findFirst({
          where: and(
            eq(swipes.fromUserId, input.targetUserId),
            eq(swipes.toUserId, currentUserId),
            or(eq(swipes.action, 'like'), eq(swipes.action, 'super_like'))
          ),
        });

        if (reciprocalSwipe) {
          // Create a match
          const [newMatch] = await db.insert(matches).values({
            user1Id: currentUserId,
            user2Id: input.targetUserId,
          }).returning();

          return { matched: true, matchId: newMatch.id };
        }
      }

      return { matched: false, matchId: null };
    }),
});

