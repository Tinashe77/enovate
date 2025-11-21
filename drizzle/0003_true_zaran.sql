CREATE TABLE `attendeeProfiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`attendeeId` int NOT NULL,
	`bio` text,
	`interests` text,
	`linkedIn` varchar(500),
	`twitter` varchar(500),
	`profileVisible` boolean NOT NULL DEFAULT false,
	`openToNetworking` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `attendeeProfiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `attendeeProfiles_attendeeId_unique` UNIQUE(`attendeeId`)
);
--> statement-breakpoint
CREATE TABLE `meetings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requesterId` int NOT NULL,
	`recipientId` int NOT NULL,
	`status` enum('pending','accepted','declined','cancelled') NOT NULL DEFAULT 'pending',
	`meetingTime` timestamp,
	`location` varchar(255),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `meetings_id` PRIMARY KEY(`id`)
);
