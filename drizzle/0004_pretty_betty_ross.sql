CREATE TABLE `emailLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`recipientEmail` varchar(320) NOT NULL,
	`recipientName` varchar(255),
	`subject` varchar(500) NOT NULL,
	`templateType` varchar(100),
	`status` enum('pending','sent','failed','bounced') NOT NULL DEFAULT 'pending',
	`errorMessage` text,
	`sentAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `emailLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `emailPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`attendeeId` int NOT NULL,
	`registrationEmails` boolean NOT NULL DEFAULT true,
	`sessionReminders` boolean NOT NULL DEFAULT true,
	`scheduleChanges` boolean NOT NULL DEFAULT true,
	`announcements` boolean NOT NULL DEFAULT true,
	`marketingEmails` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emailPreferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `emailPreferences_attendeeId_unique` UNIQUE(`attendeeId`)
);
--> statement-breakpoint
CREATE TABLE `emailTemplates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`subject` varchar(500) NOT NULL,
	`htmlContent` text NOT NULL,
	`textContent` text,
	`templateType` enum('registration-confirmation','session-reminder','schedule-change','announcement','welcome','post-event','certificate') NOT NULL,
	`active` boolean NOT NULL DEFAULT true,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emailTemplates_id` PRIMARY KEY(`id`),
	CONSTRAINT `emailTemplates_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `photoGalleries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`imageUrl` varchar(500) NOT NULL,
	`thumbnailUrl` varchar(500),
	`category` enum('keynote','workshop','networking','exhibition','general') NOT NULL,
	`photographer` varchar(255),
	`uploadedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `photoGalleries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `sessions` ADD `recordingUrl` varchar(500);--> statement-breakpoint
ALTER TABLE `sessions` ADD `slidesUrl` varchar(500);--> statement-breakpoint
ALTER TABLE `sessions` ADD `recordingDuration` int;--> statement-breakpoint
ALTER TABLE `sessions` ADD `viewCount` int DEFAULT 0 NOT NULL;