CREATE TABLE "screens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"code" text NOT NULL,
	"city" text DEFAULT '' NOT NULL,
	"address" text DEFAULT '' NOT NULL,
	"lat" double precision,
	"lng" double precision,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"firmware" text DEFAULT '' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "screens_code_unique" UNIQUE("code"),
	CONSTRAINT "screens_size_check" CHECK ("screens"."width" > 0 and "screens"."height" > 0),
	CONSTRAINT "screens_location_check" CHECK (("screens"."lat" is null) = ("screens"."lng" is null)),
	CONSTRAINT "screens_coordinates_check" CHECK ("screens"."lat" between -90 and 90 and "screens"."lng" between -180 and 180)
);
--> statement-breakpoint
CREATE TABLE "video_screens" (
	"video_id" uuid NOT NULL,
	"screen_id" uuid NOT NULL,
	CONSTRAINT "video_screens_video_id_screen_id_pk" PRIMARY KEY("video_id","screen_id")
);
--> statement-breakpoint
CREATE TABLE "videos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"advertiser_id" uuid NOT NULL,
	"category" text NOT NULL,
	"placement_date" date NOT NULL,
	"duration" integer NOT NULL,
	"width" integer,
	"height" integer,
	"file" jsonb NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "videos_duration_check" CHECK ("videos"."duration" > 0)
);
--> statement-breakpoint
ALTER TABLE "video_screens" ADD CONSTRAINT "video_screens_video_id_videos_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."videos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "video_screens" ADD CONSTRAINT "video_screens_screen_id_screens_id_fk" FOREIGN KEY ("screen_id") REFERENCES "public"."screens"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "videos" ADD CONSTRAINT "videos_advertiser_id_advertisers_id_fk" FOREIGN KEY ("advertiser_id") REFERENCES "public"."advertisers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "video_screens_screen_idx" ON "video_screens" USING btree ("screen_id");--> statement-breakpoint
CREATE INDEX "videos_advertiser_idx" ON "videos" USING btree ("advertiser_id");--> statement-breakpoint
CREATE INDEX "videos_placement_idx" ON "videos" USING btree ("placement_date");