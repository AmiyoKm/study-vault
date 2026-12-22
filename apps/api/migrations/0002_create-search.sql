CREATE VIRTUAL TABLE `search` USING fts5(
	item_id UNINDEXED,
	video_id UNINDEXED,
	anchor UNINDEXED,
	start_seconds UNINDEXED,
	heading,
	body,
	tokenize = 'porter unicode61'
);
--> statement-breakpoint
INSERT INTO `search` (`search`, `rank`) VALUES ('rank', 'bm25(0.0, 0.0, 0.0, 0.0, 5.0, 1.0)');
