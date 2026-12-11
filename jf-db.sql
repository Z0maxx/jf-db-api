DROP DATABASE IF EXISTS jumpfortress;
CREATE DATABASE jumpfortress;
USE jumpfortress;

CREATE TABLE role (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  level INT UNSIGNED NOT NULL DEFAULT 9999,
  name VARCHAR(20) NOT NULL,
  CONSTRAINT chk_role_name
    CHECK (CHAR_LENGTH(name) > 0),
  CONSTRAINT unq_role
    UNIQUE (name)
);

CREATE TABLE claim (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(30) NOT NULL,
  CONSTRAINT chk_claim_name
    CHECK (CHAR_LENGTH(name) > 0),
  CONSTRAINT unq_claim
    UNIQUE (name)
);

CREATE TABLE role_claim (
  role_id INT UNSIGNED NOT NULL,
  claim_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (role_id, claim_id),
  CONSTRAINT fk_claim_role_role_id
    FOREIGN KEY (role_id)
    REFERENCES role(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_claim_role_claim_id
    FOREIGN KEY (claim_id)
    REFERENCES claim(id)
    ON DELETE CASCADE,
  CONSTRAINT unq_role_claim
    UNIQUE (role_id, claim_id)
);

ALTER TABLE role_claim ADD INDEX idx_role_claim (role_id);

CREATE TABLE division (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(30) NOT NULL,
  color VARCHAR(6) NOT NULL,
  type ENUM('soldier', 'demoman') NOT NULL,
  CONSTRAINT chk_division_name
    CHECK (CHAR_LENGTH(name) > 0),
  CONSTRAINT chk_division_color
    CHECK (CHAR_LENGTH(color) = 6),
  CONSTRAINT unq_division
    UNIQUE (name)
);

CREATE TABLE user (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  steam_64_id VARCHAR(17) NOT NULL,
  tempus_id INT UNSIGNED DEFAULT NULL,
  tempus_id_status ENUM('unset', 'verifying', 'verified', 'failed') NOT NULL,
  role_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_user_role_id
    FOREIGN KEY (role_id)
    REFERENCES role(id),
  CONSTRAINT chk_user_steam_64_id
    CHECK (CHAR_LENGTH(steam_64_id) = 17),
  CONSTRAINT unq_user_1
    UNIQUE (steam_64_id, tempus_id),
  CONSTRAINT unq_user_2
    UNIQUE (steam_64_id)
);

ALTER TABLE user ADD INDEX idx_user (steam_64_id);

CREATE TABLE user_division (
  user_id INT UNSIGNED NOT NULL,
  division_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (user_id, division_id),
  CONSTRAINT fk_user_division_user_id
    FOREIGN KEY (user_id)
    REFERENCES user(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_user_division_division_id
    FOREIGN KEY (division_id)
    REFERENCES division(id)
);

ALTER TABLE user_division ADD INDEX idx_user_division (user_id);

CREATE TABLE bounty_event (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  canceled BOOLEAN NOT NULL DEFAULT 0,
  description TEXT NOT NULL,
  start DATETIME NOT NULL,
  end DATETIME NOT NULL
);

CREATE TABLE bounty_prize (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  key_prize INT UNSIGNED NOT NULL,
  division_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_bounty_prize_division_id
    FOREIGN KEY (division_id)
    REFERENCES division(id),
  CONSTRAINT fk_bounty_prize_event_id
    FOREIGN KEY (event_id)
    REFERENCES bounty_event(id)
    ON DELETE CASCADE
);

ALTER TABLE bounty_prize ADD INDEX idx_bounty_prize (event_id);

CREATE TABLE bounty_map (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  prize_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_bounty_map_prize_id
    FOREIGN KEY (prize_id)
    REFERENCES bounty_prize(id)
    ON DELETE CASCADE,
  CONSTRAINT chk_bounty_map_name
    CHECK (CHAR_LENGTH(name) > 0),
  CONSTRAINT unq_bounty_map
    UNIQUE (prize_id, name)
);

ALTER TABLE bounty_map ADD INDEX idx_bounty_map (prize_id);

CREATE TABLE bounty_completion (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  map_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_bounty_completion_user_id
    FOREIGN KEY (user_id)
    REFERENCES user(id),
  CONSTRAINT fk_bounty_completion_map_id
    FOREIGN KEY (map_id)
    REFERENCES bounty_map(id)
    ON DELETE CASCADE
);

ALTER TABLE bounty_completion ADD INDEX idx_bounty_completion_1 (map_id);
ALTER TABLE bounty_completion ADD INDEX idx_bounty_completion_2 (user_id);
ALTER TABLE bounty_completion ADD INDEX idx_bounty_completion_3 (map_id, user_id);

CREATE TABLE all_out_event (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  canceled BOOLEAN NOT NULL DEFAULT 0,
  description TEXT NOT NULL,
  stage_1_start DATETIME NOT NULL,
  stage_2_start DATETIME NOT NULL,
  stage_3_start DATETIME NOT NULL,
  stage_1_end DATETIME NOT NULL,
  stage_2_end DATETIME NOT NULL,
  stage_3_end DATETIME NOT NULL,
  stage_1_description TEXT NOT NULL DEFAULT "",
  stage_2_description TEXT NOT NULL DEFAULT "",
  stage_3_description TEXT NOT NULL DEFAULT "",
  CONSTRAINT chk_all_out_event_description
    CHECK (CHAR_LENGTH(description) > 0)
);

CREATE TABLE all_out_participant (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  resigned BOOLEAN NOT NULL DEFAULT 0,
  user_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_all_out_participant_user_id
    FOREIGN KEY (user_id)
    REFERENCES user(id),
  CONSTRAINT fk_all_out_participant_event_id
    FOREIGN KEY (event_id)
    REFERENCES all_out_event(id)
    ON DELETE CASCADE,
  CONSTRAINT unq_all_out_participant
    UNIQUE (event_id, user_id)
);

ALTER TABLE all_out_participant ADD INDEX idx_all_out_participant_1 (event_id);
ALTER TABLE all_out_participant ADD INDEX idx_all_out_participant_2 (user_id);
ALTER TABLE all_out_participant ADD INDEX idx_all_out_participant_3 (event_id, user_id);

CREATE TABLE all_out_participant_division (
  participant_id INT UNSIGNED NOT NULL,
  division_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (participant_id, division_id),
  CONSTRAINT fk_all_out_participant_division_participant_id
    FOREIGN KEY (participant_id)
    REFERENCES all_out_participant(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_all_out_participant_division_division_id
    FOREIGN KEY (division_id)
    REFERENCES division(id)
);

ALTER TABLE all_out_participant_division ADD INDEX idx_all_out_participant_division (participant_id);

CREATE TABLE all_out_stage_1_map (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  time_limit INT UNSIGNED NOT NULL,
  division_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_all_out_stage_1_map_division_id
    FOREIGN KEY (division_id)
    REFERENCES division(id),
  CONSTRAINT fk_all_out_stage_1_map_event_id
    FOREIGN KEY (event_id)
    REFERENCES all_out_event(id)
    ON DELETE CASCADE,
  CONSTRAINT chk_all_out_stage_1_map_name
    CHECK (CHAR_LENGTH(name) > 0),
  CONSTRAINT unq_all_out_stage_1_map
    UNIQUE (event_id, division_id, name)
);

ALTER TABLE all_out_stage_1_map ADD INDEX idx_all_out_stage_1_map (event_id);

CREATE TABLE all_out_stage_2_map (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  division_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_all_out_stage_2_map_division_id
    FOREIGN KEY (division_id)
    REFERENCES division(id),
  CONSTRAINT fk_all_out_stage_2_map_event_id
    FOREIGN KEY (event_id)
    REFERENCES all_out_event(id)
    ON DELETE CASCADE,
  CONSTRAINT chk_all_out_stage_2_map_name
    CHECK (CHAR_LENGTH(name) > 0),
  CONSTRAINT unq_all_out_stage_2_map
    UNIQUE (event_id, division_id, name)
);

ALTER TABLE all_out_stage_2_map ADD INDEX idx_all_out_stage_2_map (event_id);

CREATE TABLE all_out_stage_3_map (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  division_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_all_out_stage_3_map_division_id
    FOREIGN KEY (division_id)
    REFERENCES division(id),
  CONSTRAINT fk_all_out_stage_3_map_event_id
    FOREIGN KEY (event_id)
    REFERENCES all_out_event(id)
    ON DELETE CASCADE,
  CONSTRAINT chk_all_out_stage_3_map_name
    CHECK (CHAR_LENGTH(name) > 0),
  CONSTRAINT unq_all_out_stage_3_map
    UNIQUE (event_id, division_id, name)
);

ALTER TABLE all_out_stage_3_map ADD INDEX idx_all_out_stage_3_map (event_id);

CREATE TABLE all_out_stage_1_leaderboard (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  pr_timestamp DATETIME NOT NULL,
  pr_seconds FLOAT(2) UNSIGNED NOT NULL,
  participant_id INT UNSIGNED NOT NULL,
  map_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_all_out_stage_1_leaderboard_participant_id
    FOREIGN KEY (participant_id)
    REFERENCES all_out_participant(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_all_out_stage_1_leaderboard_map_id
    FOREIGN KEY (map_id)
    REFERENCES all_out_stage_1_map(id)
    ON DELETE CASCADE,
  CONSTRAINT unq_all_out_stage_1_leaderboard
    UNIQUE (map_id, participant_id)
);

ALTER TABLE all_out_stage_1_leaderboard ADD INDEX idx_all_out_stage_1_leaderboard (map_id);

CREATE TABLE all_out_stage_2_leaderboard (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  pr_timestamp DATETIME NOT NULL,
  pr_seconds FLOAT(2) UNSIGNED NOT NULL,
  lap_count INT UNSIGNED NOT NULL,
  last_lap_timestamp DATETIME NOT NULL,
  participant_id INT UNSIGNED NOT NULL,
  map_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_all_out_stage_2_leaderboard_participant_id
    FOREIGN KEY (participant_id)
    REFERENCES all_out_participant(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_all_out_stage_2_leaderboard_map_id
    FOREIGN KEY (map_id)
    REFERENCES all_out_stage_2_map(id)
    ON DELETE CASCADE,
  CONSTRAINT unq_all_out_stage_2_leaderboard
    UNIQUE (map_id, participant_id)
);

ALTER TABLE all_out_stage_2_leaderboard ADD INDEX idx_all_out_stage_2_leaderboard (map_id);

CREATE TABLE all_out_stage_3_leaderboard (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  pr_timestamp DATETIME NOT NULL,
  pr_seconds FLOAT(2) UNSIGNED NOT NULL,
  participant_id INT UNSIGNED NOT NULL,
  map_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_all_out_stage_3_leaderboard_participant_id
    FOREIGN KEY (participant_id)
    REFERENCES all_out_participant(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_all_out_stage_3_leaderboard_map_id
    FOREIGN KEY (map_id)
    REFERENCES all_out_stage_3_map(id)
    ON DELETE CASCADE,
  CONSTRAINT unq_all_out_stage_3_leaderboard
    UNIQUE (map_id, participant_id)
);

ALTER TABLE all_out_stage_3_leaderboard ADD INDEX idx_all_out_stage_3_leaderboard (map_id);

CREATE TABLE monthly_event (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  type ENUM("soldier", "demoman") NOT NULL,
  canceled BOOLEAN NOT NULL DEFAULT 0,
  description TEXT NOT NULL,
  start DATETIME NOT NULL,
  end DATETIME NOT NULL
);

CREATE TABLE monthly_participant (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  division_id INT UNSIGNED NOT NULL,
  resigned BOOLEAN NOT NULL DEFAULT 0,
  CONSTRAINT fk_monthly_participant_user_id
    FOREIGN KEY (user_id)
    REFERENCES user(id),
  CONSTRAINT fk_monthly_participant_event_id
    FOREIGN KEY (event_id)
    REFERENCES monthly_event(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_monthly_participant_division_id
    FOREIGN key (division_id)
    REFERENCES division(id),
  CONSTRAINT unq_monthly_participant
    UNIQUE (event_id, user_id)
);

ALTER TABLE monthly_participant ADD INDEX idx_monthly_participant_1 (event_id);
ALTER TABLE monthly_participant ADD INDEX idx_monthly_participant_2 (user_id);
ALTER TABLE monthly_participant ADD INDEX idx_monthly_participant_3 (event_id, user_id);

CREATE TABLE monthly_map (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  division_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_monthly_map_divison_id
    FOREIGN KEY (division_id)
    REFERENCES division(id),
  CONSTRAINT fk_monthly_map_event_id
    FOREIGN KEY (event_id)
    REFERENCES monthly_event(id)
    ON DELETE CASCADE,
  CONSTRAINT chk_monthly_map_name
    CHECK (CHAR_LENGTH(name) > 0),
  CONSTRAINT unq_monthly_map
    UNIQUE (event_id, name)
);

ALTER TABLE monthly_map ADD INDEX idx_monthly_map (event_id);

CREATE TABLE monthly_leaderboard (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  pr_timestamp DATETIME NOT NULL,
  pr_seconds FLOAT(2) UNSIGNED NOT NULL,
  verified BOOLEAN NOT NULL,
  participant_id INT UNSIGNED NOT NULL,
  map_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_monthly_leaderboard_participant_id
    FOREIGN KEY (participant_id)
    REFERENCES monthly_participant(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_monthly_leaderboard_map_id
    FOREIGN KEY (map_id)
    REFERENCES monthly_map(id)
    ON DELETE CASCADE,
  CONSTRAINT unq_monthly_leaderboard
    UNIQUE (map_id, participant_id)
);

ALTER TABLE monthly_leaderboard ADD INDEX idx_monthly_leaderboard (map_id);

CREATE TABLE monthly_leaderboard_submission (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  submission_timestamp DATETIME NOT NULL,
  tempus_server_id INT UNSIGNED NOT NULL,
  leaderboard_item_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_monthly_leaderboard_submissions_leaderboard_item_id
    FOREIGN KEY (leaderboard_item_id)
    REFERENCES monthly_leaderboard(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_monthly_leaderboard_submissions_event_id
    FOREIGN KEY (event_id)
    REFERENCES monthly_event(id)
    ON DELETE CASCADE,
  CONSTRAINT unq_monthly_leaderboard_submissions
    UNIQUE (event_id, leaderboard_item_id)
);

CREATE TABLE monthly_prize (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  key_amount INT UNSIGNED NOT NULL,
  placement INT UNSIGNED NOT NULL,
  division_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_monthly_prize_divison_id
    FOREIGN KEY (division_id)
    REFERENCES division(id),
  CONSTRAINT fk_monthly_prize_event_id
    FOREIGN KEY (event_id)
    REFERENCES monthly_event(id)
    ON DELETE CASCADE,
  CONSTRAINT unq_monthly_prize
    UNIQUE (event_id, division_id, placement),
  CONSTRAINT chk_monthly_prize_keys
    CHECK (key_amount > 0),
  CONSTRAINT chk_monthly_prize_placement
    CHECK (placement > 0)
);

ALTER TABLE monthly_prize ADD INDEX idx_monthly_prize (event_id);

CREATE TABLE tournament_event (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  canceled BOOLEAN NOT NULL DEFAULT 0,
  type ENUM('soldier', 'demoman') NOT NULL,
  description TEXT NOT NULL,
  start DATETIME NOT NULL,
  end DATETIME DEFAULT NULL
);

CREATE TABLE tournament_participant (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  resigned BOOLEAN NOT NULL DEFAULT 0,
  disqualified BOOLEAN NOT NULL DEFAULT 0,
  alias VARCHAR(30) NOT NULL DEFAULT "",
  user_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_tournament_participant
    FOREIGN KEY (user_id)
    REFERENCES user(id),
  CONSTRAINT fk_tournament_participant_event_id
    FOREIGN KEY (event_id)
    REFERENCES tournament_event(id)
    ON DELETE CASCADE,
  CONSTRAINT unq_tournament_participant
    UNIQUE (event_id, user_id)
);

ALTER TABLE tournament_participant ADD INDEX idx_tournament_participant_1 (event_id);
ALTER TABLE tournament_participant ADD INDEX idx_tournament_participant_2 (user_id);
ALTER TABLE tournament_participant ADD INDEX idx_tournament_participant_3 (event_id, user_id);

CREATE TABLE tournament_map (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_tournament_map_event_id
    FOREIGN KEY (event_id)
    REFERENCES tournament_event(id)
    ON DELETE CASCADE,
  CONSTRAINT chk_tournament_map_name
    CHECK (CHAR_LENGTH(name) > 0),
  CONSTRAINT unq_tournament_map
    UNIQUE (event_id, name)
);

ALTER TABLE tournament_map ADD INDEX idx_tournament_map (event_id);

CREATE TABLE tournament_prize (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  amount INT UNSIGNED NOT NULL,
  unit ENUM('usd', 'key') NOT NULL,
  placement INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_tournament_prize_event_id
    FOREIGN KEY (event_id)
    REFERENCES tournament_event(id)
    ON DELETE CASCADE,
  CONSTRAINT unq_tournament_prize
    UNIQUE (event_id, placement),
  CONSTRAINT chk_tournament_prize_amount
    CHECK (amount > 0),
  CONSTRAINT chk_tournament_prize_placement
    CHECK (placement > 0)
);

ALTER TABLE tournament_prize ADD INDEX idx_tournament_prize (event_id);

CREATE TABLE tournament_matchup (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  type ENUM("winner", "loser") NOT NULL,
  bracket_index INT UNSIGNED NOT NULL,
  matchup_index INT UNSIGNED NOT NULL,
  order_index INT UNSIGNED NOT NULL,
  winner_index INT UNSIGNED DEFAULT NULL,
  winner_next_matchup_participant_index INT UNSIGNED DEFAULT NULL,
  loser_next_matchup_participant_index INT UNSIGNED DEFAULT NULL,
  participant_1_id INT UNSIGNED DEFAULT NULL,
  participant_2_id INT UNSIGNED DEFAULT NULL,
  winner_next_matchup_id INT UNSIGNED DEFAULT NULL,
  loser_next_matchup_id INT UNSIGNED DEFAULT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_tournament_matchup_participant_1_id
    FOREIGN KEY (participant_1_id)
    REFERENCES tournament_participant(id)
    ON DELETE CASCADE,
   CONSTRAINT fk_tournament_matchup_participant_2_id
    FOREIGN KEY (participant_2_id)
    REFERENCES tournament_participant(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_tournament_matchup_winner_next_matchup_id
    FOREIGN KEY (winner_next_matchup_id)
    REFERENCES tournament_matchup(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_tournament_matchup_loser_next_matchup_id
    FOREIGN KEY (loser_next_matchup_id)
    REFERENCES tournament_matchup(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_tournament_matchup_event_id
    FOREIGN KEY (event_id)
    REFERENCES tournament_event(id)
    ON DELETE CASCADE,
  CONSTRAINT chk_tournament_matchup_winner_next_matchup_participant_index
    CHECK (winner_next_matchup_participant_index <= 1),
   CONSTRAINT chk_tournament_matchup_loser_next_matchup_participant_index
    CHECK (loser_next_matchup_participant_index <= 1),
  CONSTRAINT unq_tournament_matchup_1
    UNIQUE (event_id, order_index),
  CONSTRAINT unq_tournament_matchup_2
    UNIQUE (event_id, type, bracket_index, matchup_index)
);

ALTER TABLE tournament_matchup ADD INDEX idx_tournament_matchup (event_id);

CREATE TRIGGER trg_tournament_matchup_end_event_after_insert
AFTER INSERT ON tournament_matchup
FOR EACH ROW
UPDATE tournament_event
SET `end` = CURRENT_TIMESTAMP
WHERE id = NEW.event_id
  AND NEW.winner_index IS NOT NULL
  AND NEW.bracket_index = 0
  AND NEW.type = 'winner';

CREATE TRIGGER trg_tournament_matchup_end_event_after_update
AFTER UPDATE ON tournament_matchup
FOR EACH ROW
UPDATE tournament_event
SET `end` = CURRENT_TIMESTAMP
WHERE id = NEW.event_id
  AND NEW.winner_index IS NOT NULL
  AND (OLD.winner_index IS NULL OR OLD.winner_index <> NEW.winner_index)
  AND NEW.bracket_index = 0
  AND NEW.type = 'winner';

CREATE TABLE lan_event (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  poster_url VARCHAR(200) NOT NULL,
  trailer_url VARCHAR(200) NOT NULL,
  name VARCHAR(100) NOT NULL,
  canceled BOOLEAN NOT NULL DEFAULT 0,
  description TEXT NOT NULL,
  start DATETIME NOT NULL,
  end DATETIME,
  CONSTRAINT chk_lan_event_name
    CHECK (CHAR_LENGTH(name) > 0),
  CONSTRAINT chk_lan_event_description
    CHECK (CHAR_LENGTH(description) > 0)
);

CREATE TABLE lan_map (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  type ENUM('soldier', 'demoman') NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_lan_map_event_id
    FOREIGN KEY (event_id)
    REFERENCES lan_event(id)
    ON DELETE CASCADE,
  CONSTRAINT chk_lan_map_name
    CHECK (CHAR_LENGTH(name) > 0),
  CONSTRAINT unq_lan_map
    UNIQUE (event_id, name)
);

ALTER TABLE lan_map ADD INDEX idx_lan_map (event_id);

CREATE TABLE lan_participant(
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  alias VARCHAR(30) NOT NULL,
  disqualified BOOLEAN NOT NULL DEFAULT 0,
  user_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  CONSTRAINT fk_lan_participant
    FOREIGN KEY (user_id)
    REFERENCES user(id),
  CONSTRAINT fk_lan_participant_event_id
    FOREIGN KEY (event_id)
    REFERENCES lan_event(id)
    ON DELETE CASCADE,
  CONSTRAINT unq_lan_participant
    UNIQUE (event_id, user_id)
);

ALTER TABLE lan_participant ADD INDEX idx_lan_participant (event_id);