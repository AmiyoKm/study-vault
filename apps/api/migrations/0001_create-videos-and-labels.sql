CREATE TABLE `item_labels` (
	`item_id` integer NOT NULL,
	`label_id` integer NOT NULL,
	PRIMARY KEY(`item_id`, `label_id`),
	FOREIGN KEY (`item_id`) REFERENCES `items`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`label_id`) REFERENCES `labels`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `item_labels_label_id_idx` ON `item_labels` (`label_id`);--> statement-breakpoint
CREATE TABLE `labels` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `labels_name_unique` ON `labels` (`name`);--> statement-breakpoint
CREATE TABLE `videos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`item_id` integer NOT NULL,
	`file_name` text NOT NULL,
	`position` integer NOT NULL,
	FOREIGN KEY (`item_id`) REFERENCES `items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `videos_file_name_unique` ON `videos` (`file_name`);--> statement-breakpoint
CREATE INDEX `videos_item_id_position_idx` ON `videos` (`item_id`,`position`);--> statement-breakpoint
CREATE INDEX `items_topic_idx` ON `items` (`topic`);--> statement-breakpoint
CREATE INDEX `items_day_idx` ON `items` (`day`);--> statement-breakpoint
ALTER TABLE `items` DROP COLUMN `html_key`;