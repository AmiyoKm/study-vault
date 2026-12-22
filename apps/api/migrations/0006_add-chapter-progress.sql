ALTER TABLE `items` ADD `last_anchor` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `items` ADD `read_percent` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `items` ADD `is_completed` integer DEFAULT false NOT NULL;