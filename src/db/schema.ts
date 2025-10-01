import { relations } from 'drizzle-orm';
import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  pgEnum,
  uuid,
  varchar,
  json,
} from 'drizzle-orm/pg-core';

// Enums
export const genderEnum = pgEnum('gender', ['male', 'female']);
export const religiosityLevelEnum = pgEnum('religiosity_level', [
  'practicing',
  'moderate',
  'learning',
]);
export const prayerFrequencyEnum = pgEnum('prayer_frequency', [
  'five_times',
  'sometimes',
  'learning',
]);
export const hijabStatusEnum = pgEnum('hijab_status', [
  'yes',
  'no',
  'sometimes',
  'not_applicable',
]);
export const maritalStatusEnum = pgEnum('marital_status', [
  'never_married',
  'divorced',
  'widowed',
]);
export const educationLevelEnum = pgEnum('education_level', [
  'high_school',
  'bachelors',
  'masters',
  'phd',
  'other',
]);
export const swipeActionEnum = pgEnum('swipe_action', ['like', 'pass', 'super_like']);
export const reportReasonEnum = pgEnum('report_reason', [
  'inappropriate_content',
  'fake_profile',
  'harassment',
  'scam',
  'other',
]);

// Users table (for authentication)
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: text('password').notNull(),
  emailVerified: boolean('email_verified').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// User profiles
export const profiles = pgTable('profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  
  // Basic info
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  dateOfBirth: timestamp('date_of_birth').notNull(),
  gender: genderEnum('gender').notNull(),
  bio: text('bio'),
  
  // Location
  city: varchar('city', { length: 100 }).notNull(),
  country: varchar('country', { length: 100 }).notNull(),
  latitude: varchar('latitude', { length: 50 }),
  longitude: varchar('longitude', { length: 50 }),
  
  // Religious information
  religiosityLevel: religiosityLevelEnum('religiosity_level').notNull(),
  prayerFrequency: prayerFrequencyEnum('prayer_frequency').notNull(),
  hijabStatus: hijabStatusEnum('hijab_status').notNull(),
  quranReading: boolean('quran_reading').default(false),
  islamicEducation: boolean('islamic_education').default(false),
  
  // Personal details
  maritalStatus: maritalStatusEnum('marital_status').notNull(),
  hasChildren: boolean('has_children').default(false),
  wantsChildren: boolean('wants_children').default(true),
  
  // Education & Career
  educationLevel: educationLevelEnum('education_level'),
  occupation: varchar('occupation', { length: 150 }),
  
  // Preferences
  minAge: integer('min_age').default(18),
  maxAge: integer('max_age').default(99),
  maxDistance: integer('max_distance').default(50), // in km
  
  // Photos (URLs stored as JSON array)
  photos: json('photos').$type<string[]>().default([]),
  
  // Profile completion
  isComplete: boolean('is_complete').default(false),
  isActive: boolean('is_active').default(true),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Swipes/Actions
export const swipes = pgTable('swipes', {
  id: uuid('id').primaryKey().defaultRandom(),
  fromUserId: uuid('from_user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  toUserId: uuid('to_user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  action: swipeActionEnum('action').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Matches
export const matches = pgTable('matches', {
  id: uuid('id').primaryKey().defaultRandom(),
  user1Id: uuid('user1_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  user2Id: uuid('user2_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  lastMessageAt: timestamp('last_message_at'),
});

// Messages
export const messages = pgTable('messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  matchId: uuid('match_id')
    .references(() => matches.id, { onDelete: 'cascade' })
    .notNull(),
  senderId: uuid('sender_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  content: text('content').notNull(),
  isRead: boolean('is_read').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Reports
export const reports = pgTable('reports', {
  id: uuid('id').primaryKey().defaultRandom(),
  reporterId: uuid('reporter_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  reportedUserId: uuid('reported_user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  reason: reportReasonEnum('reason').notNull(),
  details: text('details'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [users.id],
    references: [profiles.userId],
  }),
  swipesGiven: many(swipes, { relationName: 'swipesGiven' }),
  swipesReceived: many(swipes, { relationName: 'swipesReceived' }),
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const swipesRelations = relations(swipes, ({ one }) => ({
  fromUser: one(users, {
    fields: [swipes.fromUserId],
    references: [users.id],
    relationName: 'swipesGiven',
  }),
  toUser: one(users, {
    fields: [swipes.toUserId],
    references: [users.id],
    relationName: 'swipesReceived',
  }),
}));

export const matchesRelations = relations(matches, ({ one, many }) => ({
  user1: one(users, {
    fields: [matches.user1Id],
    references: [users.id],
  }),
  user2: one(users, {
    fields: [matches.user2Id],
    references: [users.id],
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  match: one(matches, {
    fields: [messages.matchId],
    references: [matches.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  reporter: one(users, {
    fields: [reports.reporterId],
    references: [users.id],
  }),
  reportedUser: one(users, {
    fields: [reports.reportedUserId],
    references: [users.id],
  }),
}));
