CREATE SCHEMA `cmpt354`;

USE cmpt354;


-- tables
CREATE TABLE child
( child_id INT AUTO_INCREMENT,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  birthdate DATE NOT NULL,
  PRIMARY KEY(child_id)
);

CREATE TABLE parent
( parent_id INT AUTO_INCREMENT,
 first_name VARCHAR(255) NOT NULL,
 last_name VARCHAR(255) NOT NULL,
 email VARCHAR(255) NOT NULL,
 phone_number VARCHAR(255) NOT NULL,
 home_address VARCHAR(255) NOT NULL,
 PRIMARY KEY(parent_id)
);

CREATE TABLE emergency_contacts
( parent_id INT,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  contact_phone VARCHAR(255) NOT NULL,
  relationship VARCHAR(255),
  PRIMARY KEY (parent_id, first_name, last_name, contact_phone),
  FOREIGN KEY (parent_id) REFERENCES parent(parent_id) ON DELETE CASCADE
);

CREATE TABLE employee
( employee_id INT AUTO_INCREMENT,
 first_name VARCHAR(255) NOT NULL,
 last_name VARCHAR(255) NOT NULL,
 email VARCHAR(255) NOT NULL,
 phone_number VARCHAR(255) NOT NULL,
 PRIMARY KEY(employee_id)
);

CREATE TABLE manager
( employee_id INT,
 PRIMARY KEY (employee_id),
 FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE
);

CREATE TABLE vehicle
( license_plate VARCHAR(255),
 PRIMARY KEY (license_plate)
);

CREATE TABLE allergies
( child_id INT,
 allergy VARCHAR(255),
 PRIMARY KEY (child_id, allergy),
 FOREIGN KEY (child_id) references child(child_id) ON DELETE CASCADE
);

CREATE TABLE medical_notes
( child_id INT,
 medical_note VARCHAR(255),
 PRIMARY KEY (child_id, medical_note),
 FOREIGN KEY (child_id) REFERENCES child(child_id) ON DELETE CASCADE
);

CREATE TABLE attendance_record
( child_id INT,
 dates_absent DATE,
 reason VARCHAR(500),
 PRIMARY KEY (child_id, dates_absent),
 FOREIGN KEY (child_id) REFERENCES child(child_id) ON DELETE CASCADE
);

CREATE TABLE belongs_to
( child_id INT,
 dates_absent DATE,
 PRIMARY KEY (child_id, dates_absent),
 FOREIGN KEY (child_id, dates_absent) REFERENCES attendance_record(child_id, dates_absent)
    ON DELETE CASCADE
);

CREATE TABLE manages_info
( child_id INT,
 parent_id INT,
 edit_date DATE,
 edit_timestamp DATETIME,
 PRIMARY KEY (child_id, parent_id, edit_date, edit_timestamp),
 FOREIGN KEY (child_id) REFERENCES child(child_id) ON DELETE CASCADE,
 FOREIGN KEY (parent_id) REFERENCES parent(parent_id) ON DELETE CASCADE
);

CREATE TABLE notifies_attendance
( parent_id INT,
 employee_id INT,
 notify_date DATE,
 notify_time TIME,
 PRIMARY KEY (parent_id, employee_id, notify_date, notify_time),
 FOREIGN KEY (parent_id) REFERENCES parent(parent_id) ON DELETE CASCADE,
 FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE
);
  
CREATE TABLE takes_care_of
( child_id INT,
 employee_id INT,
 PRIMARY KEY (child_id, employee_id),
 FOREIGN KEY (child_id) REFERENCES child(child_id) ON DELETE CASCADE,
 FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE
);

CREATE TABLE picks_up
( child_id INT,
 license_plate VARCHAR(255),
 PRIMARY KEY (child_id, license_plate),
 FOREIGN KEY (child_id) REFERENCES child(child_id) ON DELETE CASCADE,
 FOREIGN KEY (license_plate) REFERENCES vehicle(license_plate) ON DELETE CASCADE
);

CREATE TABLE assigns_route
( license_plate VARCHAR(255),
 employee_id INT,
 PRIMARY KEY (license_plate, employee_id),
 FOREIGN KEY (license_plate) REFERENCES vehicle(license_plate) ON DELETE CASCADE,
 FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE
);

CREATE TABLE route
( license_plate VARCHAR(255),
 employee_id INT,
 start_address VARCHAR(255) NOT NULL,
 end_address VARCHAR(255) NOT NULL,
 PRIMARY KEY (license_plate, employee_id),
 FOREIGN KEY (license_plate) REFERENCES vehicle(license_plate) ON DELETE CASCADE,
 FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE
);

CREATE TABLE events
(
  event_id INT AUTO_INCREMENT,
  manager_id INT,
  event_info VARCHAR(1000),
  event_date DATETIME NOT NULL, -- e.g. date + the time on the day of event
  PRIMARY KEY (event_id),
  FOREIGN KEY (manager_id) REFERENCES manager(employee_id) ON DELETE SET NULL
);

-- assertion/trigger
DELIMITER $$

CREATE TRIGGER prevent_multiple_pickup_vehicles_insert
BEFORE INSERT ON picks_up
FOR EACH ROW
BEGIN
  IF EXISTS (
    SELECT 1
    FROM picks_up
    WHERE child_id = NEW.child_id
      AND license_plate <> NEW.license_plate
  ) THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Child is already assigned to another pickup vehicle';
  END IF;
END$$

CREATE TRIGGER prevent_multiple_pickup_vehicles_update
BEFORE UPDATE ON picks_up
FOR EACH ROW
BEGIN
  IF EXISTS (
    SELECT 1
    FROM picks_up
    WHERE child_id = NEW.child_id
      AND license_plate <> NEW.license_plate
  ) THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Child is already assigned to another pickup vehicle';
  END IF;
END$$

DELIMITER ;

-- sample data
INSERT INTO child (child_id, first_name, last_name, birthdate) VALUES
(1, 'Liam', 'Smith', '2019-05-10'),
(2, 'Emma', 'Johnson', '2020-07-22'),
(3, 'Noah', 'Brown', '2018-11-03'),
(4, 'Olivia', 'Davis', '2019-01-14'),
(5, 'Lucas', 'Wilson', '2021-03-09'),
(6, 'James', 'Smith', '2020-05-01'),
(7, 'Sarah', 'Smith', '2022-03-01'),
(8, 'Janice', 'Smith', '2021-08-01');

INSERT INTO parent (parent_id, first_name, last_name, email, phone_number, home_address) VALUES
(1, 'Alice', 'Smith', 'alice@example.com', '6041111111', '123 Main St, Vancouver'),
(2, 'Brian', 'Johnson', 'brian@example.com', '6042222222', '456 Oak Ave, Burnaby'),
(3, 'Carla', 'Brown', 'carla@example.com', '6043333333', '789 Pine Rd, Richmond'),
(4, 'Daniel', 'Davis', 'daniel@example.com', '6044444444', '321 Maple St, Surrey'),
(5, 'Eva', 'Wilson', 'eva@example.com', '6045555555', '654 Cedar Ln, Coquitlam');

INSERT INTO `emergency_contacts` (parent_id, first_name, last_name, contact_phone, relationship) VALUES
(1, 'George', 'Smith', '604-999-0001', 'Grandfather'),
(1, 'Martha', 'Smith', '604-999-0002', 'Grandmother'),
(2, 'Robert', 'Johnson', '778-111-2222', 'Uncle'),
(3, 'Susan', 'Brown', '604-333-4444', 'Family Friend'),
(4, 'Kevin', 'Davis', '604-555-6666', 'Neighbor'),
(5, 'Linda', 'Wilson', '778-888-9999', 'Aunt');

INSERT INTO employee (employee_id, first_name, last_name, email, phone_number) VALUES
(1, 'Sarah', 'Taylor', 'sarah@daycare.com', '6046661111'),
(2, 'James', 'Anderson', 'james@daycare.com', '6046662222'),
(3, 'Maya', 'Thomas', 'maya@daycare.com', '6046663333'),
(4, 'Kevin', 'Moore', 'kevin@daycare.com', '6046664444'),
(5, 'Linda', 'Martin', 'linda@daycare.com', '6046665555');

INSERT INTO manager (employee_id) VALUES
(1),
(2),
(3),
(4),
(5);

INSERT INTO vehicle (license_plate) VALUES
('ABC123'),
('XYZ789'),
('JKL456'),
('MNO321'),
('QRS654');

INSERT INTO allergies (child_id, allergy) VALUES
(1, 'Peanuts'),
(2, 'Milk'),
(3, 'Eggs'),
(4, 'Dust'),
(5, 'Shellfish');

INSERT INTO medical_notes (child_id, medical_note) VALUES
(1, 'Asthma'),
(2, 'EpiPen required'),
(3, 'Glasses'),
(4, 'Seasonal allergies'),
(5, 'No medical issues');

INSERT INTO attendance_record (child_id, dates_absent, reason) VALUES
(1, '2026-03-01', 'High fever started last night; pediatrician recommended staying home for 48 hours.'),
(2, '2026-03-02', 'Annual family trip to the island; will return next Monday.'),
(3, '2026-03-03', 'Routine dental check-up in the morning; might arrive late in the afternoon.'),
(4, '2026-03-04', 'Showing early signs of a cold; resting at home to prevent spreading it to others.'),
(5, '2026-03-05', 'Attending a family wedding out of town.'),
(6, '2026-03-06', 'Doctor appointment.');

INSERT INTO belongs_to (child_id, dates_absent) VALUES
(1, '2026-03-01'),
(2, '2026-03-02'),
(3, '2026-03-03'),
(4, '2026-03-04'),
(5, '2026-03-05'),
(6, '2026-03-06');

INSERT INTO manages_info (child_id, parent_id, edit_date, edit_timestamp) VALUES
(1, 1, '2026-03-01', '2026-03-01 09:00:00'),
(2, 2, '2026-03-02', '2026-03-02 10:00:00'),
(3, 3, '2026-03-03', '2026-03-03 11:00:00'),
(4, 4, '2026-03-04', '2026-03-04 12:00:00'),
(5, 5, '2026-03-05', '2026-03-05 13:00:00'),
(6, 1, '2026-04-10', '2026-04-10 13:00:00'),
(7, 1, '2026-04-10', '2026-04-10 13:00:00'),
(8, 1, '2026-04-10', '2026-04-10 13:00:00');

INSERT INTO notifies_attendance (parent_id, employee_id, notify_date, notify_time) VALUES
(1, 1, '2026-03-01', '08:30:00'),
(2, 2, '2026-03-02', '08:45:00'),
(3, 3, '2026-03-03', '09:00:00'),
(4, 4, '2026-03-04', '09:15:00'),
(5, 5, '2026-03-05', '09:30:00');

INSERT INTO takes_care_of (child_id, employee_id) VALUES
(1, 1),
(2, 2),
(3, 3),
(4, 4),
(5, 5);

INSERT INTO picks_up (child_id, license_plate) VALUES
(1, 'ABC123'),
(2, 'XYZ789'),
(3, 'JKL456'),
(4, 'MNO321'),
(5, 'QRS654');

INSERT INTO assigns_route (license_plate, employee_id) VALUES
('ABC123', 1),
('XYZ789', 2),
('JKL456', 3),
('MNO321', 4),
('QRS654', 5);

INSERT INTO route (license_plate, employee_id, start_address, end_address) VALUES
('ABC123', 1, '123 Main St', 'Daycare Center'),
('XYZ789', 2, '456 Oak St', 'Daycare Center'),
('JKL456', 3, '789 Pine St', 'Daycare Center'),
('MNO321', 4, '321 Maple Ave', 'Daycare Center'),
('QRS654', 5, '654 Cedar Rd', 'Daycare Center');

-- Updating the sample data with specific event times
INSERT INTO events (manager_id, event_info, event_date) VALUES
(1, 'Spring Carnival: Join us for face painting, a bouncy castle, and healthy snacks in the back playground. Parents are welcome!', '2026-04-15 10:00:00'),
(2, 'Professional Development Day: The center will be CLOSED for staff training. We apologize for the inconvenience.', '2026-05-01 08:00:00'),
(1, 'Picture Day: A professional photographer will be on-site. Please ensure children arrive in their preferred outfits by 9:00 AM.', '2026-05-12 09:00:00'),
(3, 'Community Garden Planting: Children will be learning about biology by planting sunflowers and tomatoes in our new raised beds.', '2026-05-20 11:00:00'),
(4, 'Summer Kick-off BBQ: We are hosting a small lunch party for all families. Please RSVP via email by June 1st.', '2026-06-05 12:30:00');


-- schema modifications