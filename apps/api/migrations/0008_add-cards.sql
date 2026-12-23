CREATE TABLE `cards` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`item_id` integer,
	`topic` text,
	`prompt` text NOT NULL,
	`answer` text NOT NULL,
	`due_day` integer DEFAULT 0 NOT NULL,
	`reviewed_day` integer,
	`stability` real DEFAULT 0 NOT NULL,
	`difficulty` real DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`item_id`) REFERENCES `items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `cards_item_id_prompt_idx` ON `cards` (`item_id`,`prompt`);--> statement-breakpoint
CREATE UNIQUE INDEX `cards_prompt_idx` ON `cards` (`prompt`) WHERE "cards"."item_id" is null;--> statement-breakpoint
CREATE INDEX `cards_due_day_idx` ON `cards` (`due_day`);