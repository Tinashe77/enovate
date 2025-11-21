CREATE TABLE `landingPages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(255) NOT NULL,
	`title` varchar(255) NOT NULL,
	`template` enum('sponsor-showcase','event-highlights','speaker-spotlight','product-demo','networking-lounge','faq-help') NOT NULL,
	`content` text NOT NULL,
	`published` boolean NOT NULL DEFAULT false,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `landingPages_id` PRIMARY KEY(`id`),
	CONSTRAINT `landingPages_slug_unique` UNIQUE(`slug`)
);
