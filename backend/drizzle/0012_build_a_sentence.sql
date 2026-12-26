ALTER TYPE "public"."english_content_type" ADD VALUE 'sentence';--> statement-breakpoint
ALTER TYPE "public"."game_mode" ADD VALUE 'build_a_sentence';--> statement-breakpoint
ALTER TABLE "english_contents" ADD COLUMN "accepted_orders" text[] DEFAULT '{}'::text[] NOT NULL;