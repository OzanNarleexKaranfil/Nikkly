import { router, protectedProcedure } from '../trpc';
import { z } from 'zod';
import { db } from '../../db';
import { profiles } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';

const profileSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  dateOfBirth: z.date(),
  gender: z.enum(['male', 'female']),
  bio: z.string().max(500).optional(),
  city: z.string().min(1).max(100),
  country: z.string().min(1).max(100),
  latitude: z.string().optional().nullable(),
  longitude: z.string().optional().nullable(),
  religiosityLevel: z.enum(['practicing', 'moderate', 'learning']),
  prayerFrequency: z.enum(['five_times', 'sometimes', 'learning']),
  hijabStatus: z.enum(['yes', 'no', 'sometimes', 'not_applicable']),
  quranReading: z.boolean(),
  islamicEducation: z.boolean(),
  maritalStatus: z.enum(['never_married', 'divorced', 'widowed']),
  hasChildren: z.boolean(),
  wantsChildren: z.boolean(),
  educationLevel: z.enum(['high_school', 'bachelors', 'masters', 'phd', 'other']).optional().nullable(),
  occupation: z.string().max(150).optional().nullable(),
  minAge: z.number().min(18).max(99),
  maxAge: z.number().min(18).max(99),
  maxDistance: z.number().min(1).max(500),
  photos: z.array(z.string().url()).max(6),
});

export const profileRouter = router({
  get: protectedProcedure.query(async ({ ctx }) => {
    const profile = await db.query.profiles.findFirst({
      where: eq(profiles.userId, ctx.session.user.id),
    });
    return profile;
  }),

  create: protectedProcedure
    .input(profileSchema)
    .mutation(async ({ ctx, input }) => {
      const existingProfile = await db.query.profiles.findFirst({
        where: eq(profiles.userId, ctx.session.user.id),
      });

      if (existingProfile) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Profile already exists',
        });
      }

      const [profile] = await db
        .insert(profiles)
        .values({
          ...input,
          userId: ctx.session.user.id,
          isComplete: true,
        })
        .returning();

      return profile;
    }),

  update: protectedProcedure
    .input(profileSchema.partial())
    .mutation(async ({ ctx, input }) => {
      const [updated] = await db
        .update(profiles)
        .set({
          ...input,
          updatedAt: new Date(),
        })
        .where(eq(profiles.userId, ctx.session.user.id))
        .returning();

      if (!updated) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Profile not found',
        });
      }

      return updated;
    }),

  getById: protectedProcedure
    .input(z.object({ userId: z.string().uuid() }))
    .query(async ({ input }) => {
      const profile = await db.query.profiles.findFirst({
        where: eq(profiles.userId, input.userId),
      });

      if (!profile) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Profile not found',
        });
      }

      return profile;
    }),
});

