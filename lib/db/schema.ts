// Database schema.
// Tables (friends, expenses, shared_groups, splits, payments) will be
// defined here in Lesson 16, translated from Section 4 of SPEC-v1.0.md.

import { timeStamp } from "console";
import {
  pgTable,
  pgSchema,
  uuid,
  text,
  timestamp,
  boolean,
  numeric,
  integer,
  primaryKey,
  pgEnum,
  unique,
} from "drizzle-orm/pg-core";

const authSchema = pgSchema("auth");
const authUsers = pgTable("users", {
  id: uuid("id").primaryKey(),
});

export const splitState = pgEnum("split_state", [
  "unpaid",
  "paid",
  "written_off",
]);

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

export const sharedGroups = pgTable("shared_groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  expenseId: uuid("expense_id")
    .notNull()
    .references(() => expenses.id, { onDelete: "cascade" }),
  totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull(),
  orderIndex: integer("order_index").notNull(),
});

export const sharedGroupMembers = pgTable(
  "shared_group_members",
  {
    sharedGroupId: uuid("shared_group_id")
      .notNull()
      .references(() => sharedGroups.id, { onDelete: "cascade" }),
    friendId: uuid("friend_id")
      .notNull()
      .references(() => friends.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.sharedGroupId, table.friendId] })],
);

export const individualAmounts = pgTable(
  "individual_amounts",
  {
    expenseId: uuid("expense_id")
      .notNull()
      .references(() => expenses.id, { onDelete: "cascade" }),
    friendId: uuid("friend_id")
      .notNull()
      .references(() => friends.id, { onDelete: "cascade" }),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.expenseId, table.friendId] })],
);

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull(),
  friendId: uuid("friend_id")
    .notNull()
    .references(() => friends.id, { onDelete: "cascade" }),
  totalAmount: integer("total_amount").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const splits = pgTable(
  "splits",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    expenseId: uuid("expense_id")
      .notNull()
      .references(() => expenses.id, { onDelete: "cascade" }),
    friendId: uuid("friend_id")
      .notNull()
      .references(() => friends.id, { onDelete: "cascade" }),
    finalAmount: integer("final_amount").notNull(),
    state: splitState("state").notNull().default("unpaid"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    paymentId: uuid("payment_id").references(() => payments.id, {
      onDelete: "set null",
    }),
  },
  (table) => [
    unique("splits_expense_friend_unique").on(table.expenseId, table.friendId),
  ],
);
