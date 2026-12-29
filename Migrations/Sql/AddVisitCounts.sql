-- Adds the table for counting views. Existing tables and data are not changed.
-- Run it before deploying the new version. Can be run repeatedly.
-- InnoDB is set explicitly: the default engine on Forpsi is MyISAM.
CREATE TABLE IF NOT EXISTS `VisitCounts` (
    `Date` date NOT NULL,
    `Type` varchar(20) CHARACTER SET utf8mb4 NOT NULL,
    `ItemId` bigint NOT NULL,
    `Views` int NOT NULL,
    CONSTRAINT `PK_VisitCounts` PRIMARY KEY (`Date`, `Type`, `ItemId`)
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC CHARACTER SET=utf8mb4;

INSERT IGNORE INTO `__EFMigrationsHistory` (`MigrationId`, `ProductVersion`)
VALUES ('20261229191413_AddVisitCounts', '9.0.23');
