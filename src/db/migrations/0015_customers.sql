CREATE TABLE `customer_payments` (
	`id` text PRIMARY KEY NOT NULL,
	`customer_id` text NOT NULL,
	`method` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`shift_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`sync_status` text DEFAULT 'pendiente' NOT NULL,
	FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`shift_id`) REFERENCES `shifts`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "customer_payments_amount_cents_check" CHECK(amount_cents > 0)
);
--> statement-breakpoint
CREATE INDEX `customer_payments_customer_id_idx` ON `customer_payments` (`customer_id`);--> statement-breakpoint
CREATE INDEX `customer_payments_shift_id_idx` ON `customer_payments` (`shift_id`);--> statement-breakpoint
CREATE INDEX `customer_payments_sync_status_idx` ON `customer_payments` (`sync_status`);--> statement-breakpoint
CREATE TABLE `customers` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`search_name` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`sync_status` text DEFAULT 'pendiente' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `customers_search_name_idx` ON `customers` (`search_name`);--> statement-breakpoint
CREATE INDEX `customers_sync_status_idx` ON `customers` (`sync_status`);--> statement-breakpoint
ALTER TABLE `payments` ADD `customer_id` text REFERENCES customers(id);--> statement-breakpoint
CREATE INDEX `payments_customer_id_idx` ON `payments` (`customer_id`);