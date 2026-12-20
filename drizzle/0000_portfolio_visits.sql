CREATE TABLE `daily_page_views` (
  `day_utc` text NOT NULL,
  `country` text NOT NULL,
  `views` integer NOT NULL,
  PRIMARY KEY (`day_utc`, `country`)
);
--> statement-breakpoint
CREATE TABLE `visitor_hellos` (
  `id` integer PRIMARY KEY,
  `day_utc` text NOT NULL,
  `country` text NOT NULL,
  `name` text NOT NULL,
  UNIQUE (`day_utc`, `country`, `name`)
);
