CREATE TYPE "public"."english_content_type" AS ENUM('expression', 'place_description');--> statement-breakpoint
CREATE TABLE "english_contents" (
	"id" text PRIMARY KEY NOT NULL,
	"type" "english_content_type" NOT NULL,
	"topic" text NOT NULL,
	"english" text NOT NULL,
	"slovenian" text,
	"question_id" integer
);
--> statement-breakpoint
ALTER TABLE "english_contents" ADD CONSTRAINT "english_contents_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;