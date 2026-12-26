ALTER TABLE "screens" ADD COLUMN "power_on" boolean;--> statement-breakpoint
ALTER TABLE "screens" ADD COLUMN "power_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "screens" ADD CONSTRAINT "screens_power_check" CHECK (("screens"."power_on" is null) = ("screens"."power_at" is null));