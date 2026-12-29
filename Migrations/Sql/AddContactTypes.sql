-- Adds contact types for podcast platforms, Bluesky and Threads. Existing rows are not changed.
-- Deploy the new frontend first: the previous one shows no icon for these types.
-- Can be run repeatedly, a type that already exists is skipped.
-- The names must match the keys in frontend/src/components/ContactIcon.tsx.
INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'Bluesky', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'Bluesky');

INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'Threads', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'Threads');

INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'Spotify', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'Spotify');

INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'Apple Podcasts', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'Apple Podcasts');

INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'YouTube Music', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'YouTube Music');

INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'Pocket Casts', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'Pocket Casts');

INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'Castbox', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'Castbox');

INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'Podcast Addict', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'Podcast Addict');

INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'Overcast', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'Overcast');

INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'SoundCloud', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'SoundCloud');

INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'Deezer', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'Deezer');

INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'mujRozhlas', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'mujRozhlas');

INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'Podcasty Seznam', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'Podcasty Seznam');

INSERT INTO `ContactTypes` (`Name`, `IconPath`)
SELECT 'RSS', 'default.png' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `ContactTypes` WHERE `Name` = 'RSS');

SELECT `Id`, `Name` FROM `ContactTypes` ORDER BY `Id`;
