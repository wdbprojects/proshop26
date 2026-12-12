CREATE TABLE "bus_destinations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"carrier" text NOT NULL,
	"department" text NOT NULL,
	"city" text NOT NULL,
	"terminal" text NOT NULL,
	"notes" text,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "checkout_sessions" ALTER COLUMN "ship_latitude" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "checkout_sessions" ALTER COLUMN "ship_longitude" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "orders" ALTER COLUMN "ship_latitude" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "orders" ALTER COLUMN "ship_longitude" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "checkout_sessions" ADD COLUMN "ship_method" text DEFAULT 'local' NOT NULL;--> statement-breakpoint
ALTER TABLE "checkout_sessions" ADD COLUMN "ship_locality" text;--> statement-breakpoint
ALTER TABLE "checkout_sessions" ADD COLUMN "ship_distance_km" text;--> statement-breakpoint
ALTER TABLE "checkout_sessions" ADD COLUMN "ship_bus_carrier" text;--> statement-breakpoint
ALTER TABLE "checkout_sessions" ADD COLUMN "ship_bus_terminal" text;--> statement-breakpoint
ALTER TABLE "checkout_sessions" ADD COLUMN "ship_receiver_name" text;--> statement-breakpoint
ALTER TABLE "checkout_sessions" ADD COLUMN "ship_receiver_ci" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "ship_method" text DEFAULT 'local' NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "ship_locality" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "ship_distance_km" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "ship_bus_carrier" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "ship_bus_terminal" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "ship_receiver_name" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "ship_receiver_ci" text;--> statement-breakpoint
ALTER TABLE "addresses" ADD COLUMN "locality" text;--> statement-breakpoint
CREATE UNIQUE INDEX "bus_destinations_unique_idx" ON "bus_destinations" USING btree ("carrier","city","terminal");--> statement-breakpoint
ALTER TABLE "checkout_sessions" DROP COLUMN "ship_city";--> statement-breakpoint
ALTER TABLE "orders" DROP COLUMN "ship_city";