CREATE TABLE "individual_amounts" (
	"expense_id" uuid NOT NULL,
	"friend_id" uuid NOT NULL,
	"amount" numeric(12, 2) NOT NULL,
	CONSTRAINT "individual_amounts_expense_id_friend_id_pk" PRIMARY KEY("expense_id","friend_id")
);
--> statement-breakpoint
CREATE TABLE "shared_group_members" (
	"shared_group_id" uuid NOT NULL,
	"friend_id" uuid NOT NULL,
	CONSTRAINT "shared_group_members_shared_group_id_friend_id_pk" PRIMARY KEY("shared_group_id","friend_id")
);
--> statement-breakpoint
CREATE TABLE "shared_groups" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"expense_id" uuid NOT NULL,
	"total_amount" numeric(12, 2) NOT NULL,
	"order_index" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "individual_amounts" ADD CONSTRAINT "individual_amounts_expense_id_expenses_id_fk" FOREIGN KEY ("expense_id") REFERENCES "public"."expenses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "individual_amounts" ADD CONSTRAINT "individual_amounts_friend_id_friends_id_fk" FOREIGN KEY ("friend_id") REFERENCES "public"."friends"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shared_group_members" ADD CONSTRAINT "shared_group_members_shared_group_id_shared_groups_id_fk" FOREIGN KEY ("shared_group_id") REFERENCES "public"."shared_groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shared_group_members" ADD CONSTRAINT "shared_group_members_friend_id_friends_id_fk" FOREIGN KEY ("friend_id") REFERENCES "public"."friends"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shared_groups" ADD CONSTRAINT "shared_groups_expense_id_expenses_id_fk" FOREIGN KEY ("expense_id") REFERENCES "public"."expenses"("id") ON DELETE cascade ON UPDATE no action;