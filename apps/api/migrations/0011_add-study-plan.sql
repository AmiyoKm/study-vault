CREATE TABLE `study_blocks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`day` text NOT NULL,
	`title` text NOT NULL,
	`kind` text NOT NULL,
	`minutes` integer NOT NULL,
	`slug` text NOT NULL,
	`status` text DEFAULT 'planned' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `study_blocks_day_idx` ON `study_blocks` (`day`);--> statement-breakpoint
CREATE TABLE `evenings` (
	`day` text PRIMARY KEY NOT NULL,
	`send_at` integer NOT NULL,
	`claimed_at` integer,
	`sent_at` integer
);
--> statement-breakpoint
CREATE TABLE `jobs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`url` text NOT NULL,
	`company` text NOT NULL,
	`role` text NOT NULL,
	`place` text NOT NULL,
	`salary` text,
	`reason` text NOT NULL,
	`status` text DEFAULT 'found' NOT NULL,
	`applied_day` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `jobs_url_unique` ON `jobs` (`url`);--> statement-breakpoint
CREATE INDEX `jobs_status_idx` ON `jobs` (`status`);--> statement-breakpoint
CREATE TABLE `push_subscriptions` (
	`endpoint` text PRIMARY KEY NOT NULL,
	`p256dh` text NOT NULL,
	`auth` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kind` text NOT NULL,
	`status` text DEFAULT 'queued' NOT NULL,
	`step` integer DEFAULT 0 NOT NULL,
	`due_day` text NOT NULL,
	`job_id` integer,
	`person_name` text,
	`person_role` text,
	`person_url` text,
	`reason` text,
	`draft` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tasks_apply_idx` ON `tasks` (`job_id`) WHERE "tasks"."kind" = 'apply';--> statement-breakpoint
CREATE UNIQUE INDEX `tasks_message_idx` ON `tasks` (`person_url`) WHERE "tasks"."kind" = 'message';--> statement-breakpoint
CREATE INDEX `tasks_job_id_idx` ON `tasks` (`job_id`);--> statement-breakpoint
CREATE INDEX `tasks_status_due_day_idx` ON `tasks` (`status`,`due_day`);