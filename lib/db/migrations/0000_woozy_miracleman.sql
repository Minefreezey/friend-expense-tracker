CREATE TABLE "expenses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"event_date" timestamp with time zone DEFAULT now() NOT NULL,
	"service_charge_enabled" boolean DEFAULT false NOT NULL,
	"service_charge_rate" numeric(5, 2) DEFAULT '10.00' NOT NULL,
	"vat_enabled" boolean DEFAULT false NOT NULL,
	"vat_rate" numeric(5, 2) DEFAULT '7.00' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "friends" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
