CREATE TYPE "public"."inquiry_status" AS ENUM('new', 'read', 'archived');--> statement-breakpoint
CREATE TYPE "public"."publish_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TABLE "inquiries" (
	"id" serial PRIMARY KEY NOT NULL,
	"status" "inquiry_status" DEFAULT 'new' NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"service" text NOT NULL,
	"message" text NOT NULL,
	"locale" text NOT NULL,
	"consent_at" timestamp with time zone,
	"email_sent" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "posts" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"status" "publish_status" DEFAULT 'draft' NOT NULL,
	"title" jsonb DEFAULT '{"it":"","en":""}'::jsonb NOT NULL,
	"excerpt" jsonb DEFAULT '{"it":"","en":""}'::jsonb NOT NULL,
	"body" jsonb DEFAULT '{"it":"","en":""}'::jsonb NOT NULL,
	"cover_image" jsonb,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "posts_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"status" "publish_status" DEFAULT 'draft' NOT NULL,
	"title" jsonb DEFAULT '{"it":"","en":""}'::jsonb NOT NULL,
	"summary" jsonb DEFAULT '{"it":"","en":""}'::jsonb NOT NULL,
	"sector" jsonb DEFAULT '{"it":"","en":""}'::jsonb NOT NULL,
	"client_name" text,
	"city" text,
	"year" integer,
	"services" text[] DEFAULT '{}'::text[] NOT NULL,
	"problem" jsonb DEFAULT '{"it":"","en":""}'::jsonb NOT NULL,
	"solution" jsonb DEFAULT '{"it":"","en":""}'::jsonb NOT NULL,
	"result" jsonb DEFAULT '{"it":"","en":""}'::jsonb NOT NULL,
	"features" jsonb DEFAULT '{"it":[],"en":[]}'::jsonb NOT NULL,
	"live_url" text,
	"cover_image" jsonb,
	"gallery" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"testimonial" jsonb,
	"featured" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "projects_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"whatsapp" text,
	"vat_number" text,
	"address" text,
	"city" text,
	"socials" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"starting_prices" jsonb DEFAULT '{"website":null,"mobileApp":null,"ecommerce":null,"maintenanceMonthly":null}'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "settings_single_row" CHECK ("settings"."id" = 1)
);
--> statement-breakpoint
CREATE INDEX "inquiries_status_created_idx" ON "inquiries" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "posts_status_published_idx" ON "posts" USING btree ("status","published_at");--> statement-breakpoint
CREATE INDEX "projects_status_order_idx" ON "projects" USING btree ("status","sort_order");