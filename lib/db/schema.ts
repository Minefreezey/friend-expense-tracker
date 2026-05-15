// Database schema.
// Tables (friends, expenses, shared_groups, splits, payments) will be
// defined here in Lesson 16, translated from Section 4 of SPEC-v1.0.md.

import {
  pgTable,
  pgSchema,
  uuid,
  text,
  timestamp,
  boolean,
  numeric,
} from "drizzle-orm/pg-core";

const authSchema = pgSchema("auth");
const authUsers = pgTable("users", {
  id: uuid("id").primaryKey(),
});

export const friends = pgTable("friends", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const expenses = pgTable("expenses", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull(),
  name: text("name").notNull(),
  eventDate: timestamp("event_date", { withTimezone: true })
    .notNull()
    .defaultNow(),
  serviceChargeEnabled: boolean("service_charge_enabled")
    .notNull()
    .default(false),
  serviceChargeRate: numeric("service_charge_rate", { precision: 5, scale: 2 })
    .notNull()
    .default("10.00"),
  vatEnabled: boolean("vat_enabled").notNull().default(false),
  vatRate: numeric("vat_rate", { precision: 5, scale: 2 })
    .notNull()
    .default("7.00"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});
