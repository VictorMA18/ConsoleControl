CREATE TABLE `game_consoles` (
	`id` text PRIMARY KEY NOT NULL,
	`game_id` text NOT NULL,
	`console_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`sync_status` text DEFAULT 'pendiente' NOT NULL,
	FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`console_id`) REFERENCES `consoles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `game_consoles_game_id_console_id_idx` ON `game_consoles` (`game_id`,`console_id`);--> statement-breakpoint
CREATE INDEX `game_consoles_sync_status_idx` ON `game_consoles` (`sync_status`);--> statement-breakpoint
CREATE TABLE `games` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`search_name` text NOT NULL,
	`removed_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`sync_status` text DEFAULT 'pendiente' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `games_search_name_idx` ON `games` (`search_name`) WHERE removed_at is null;--> statement-breakpoint
CREATE INDEX `games_sync_status_idx` ON `games` (`sync_status`);