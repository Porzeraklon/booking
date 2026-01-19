CREATE DATABASE IF NOT EXISTS booking_project;
USE booking_project;

DROP TABLE IF EXISTS reservations;
DROP TABLE IF EXISTS accommodations;
DROP TABLE IF EXISTS locations;

CREATE TABLE locations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE accommodations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    location_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price_per_night DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(255),
    
    lat DECIMAL(11, 8) NOT NULL,
    lon DECIMAL(11, 8) NOT NULL,
    
    max_guests INT DEFAULT 4,
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE CASCADE
);

CREATE TABLE reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    accommodation_id INT NOT NULL,
    
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    guests_adults INT NOT NULL,
    guests_children INT NOT NULL DEFAULT 0,
    
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    country VARCHAR(100) NOT NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (accommodation_id) REFERENCES accommodations(id)
);
