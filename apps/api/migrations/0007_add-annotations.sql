CREATE TABLE `annotations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`item_id` integer NOT NULL,
	`video_id` integer,
	`kind` text NOT NULL,
	`anchor` text DEFAULT '' NOT NULL,
	`timestamp_seconds` integer,
	`quote` text DEFAULT '' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`item_id`) REFERENCES `items`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`video_id`) REFERENCES `videos`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `annotations_item_id_created_at_idx` ON `annotations` (`item_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `annotations_video_id_idx` ON `annotations` (`video_id`);
--> statement-breakpoint
CREATE VIRTUAL TABLE `annotations_search` USING fts5(
	annotation_id UNINDEXED,
	item_id UNINDEXED,
	quote,
	note,
	tokenize = 'porter unicode61'
);
--> statement-breakpoint
INSERT INTO `annotations_search` (`annotations_search`, `rank`) VALUES ('rank', 'bm25(0.0, 0.0, 1.0, 2.0)');