ALTER TABLE `items` ADD `is_saved` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `items` ADD `last_opened_at` integer;--> statement-breakpoint
CREATE INDEX `items_last_opened_at_idx` ON `items` (`last_opened_at`);--> statement-breakpoint
ALTER TABLE `videos` ADD `title` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `videos` ADD `resume_seconds` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `videos` ADD `duration_seconds` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `videos` ADD `is_watched` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `videos` ADD `played_at` integer;--> statement-breakpoint
CREATE INDEX `videos_played_at_idx` ON `videos` (`played_at`);