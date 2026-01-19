USE booking_project;

-- 1. Czyścimy stare dane (opcjonalnie, żeby nie dublować)
-- Wyłączamy sprawdzanie kluczy obcych na chwilę, żeby użyć TRUNCATE
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE reservations;
TRUNCATE TABLE accommodations;
TRUNCATE TABLE locations;
SET FOREIGN_KEY_CHECKS = 1;

-- 2. Wstawiamy Miejscowości
INSERT INTO locations (name) VALUES 
('Gdańsk'), 
('Sopot'), 
('Gdynia');

-- 3. Wstawiamy Oferty Noclegowe
-- Uwaga: Używam linków do Unsplash, żebyś od razu miał ładne zdjęcia w aplikacji.
INSERT INTO accommodations (location_id, name, description, price_per_night, image_url, lat, lon, max_guests) VALUES 

-- GDAŃSK (ID: 1)
(1, 
'Apartament Neptun', 
'Ekskluzywny apartament z widokiem na Motławę, tuż obok słynnego Żurawia. Idealny na romantyczny weekend.', 
350.00, 
'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 
54.34960000, 18.65590000, 
2),

(1, 
'Hostel Starówka', 
'Ekonomiczny wybór w samym sercu Gdańska. 5 minut spacerem od dworca PKP.', 
120.00, 
'https://images.unsplash.com/photo-1555854743-e3cf843cc2bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 
54.35530000, 18.64620000, 
4),

-- SOPOT (ID: 2)
(2, 
'Grand Hotel Sopot', 
'Luksusowy wypoczynek bezpośrednio przy plaży i najdłuższym drewnianym molo w Europie.', 
850.00, 
'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 
54.44680000, 18.56880000, 
3),

(2, 
'Willa Leśna', 
'Spokojna okolica blisko Opery Leśnej. Duży ogród, idealne miejsce dla rodzin z dziećmi.', 
280.00, 
'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 
54.44100000, 18.55100000, 
6),

-- GDYNIA (ID: 3)
(3, 
'Sea Towers Sky View', 
'Nowoczesny apartament na 15. piętrze z panoramicznym widokiem na Zatokę Gdańską.', 
450.00, 
'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 
54.51910000, 18.54690000, 
4),

(3, 
'Kwatera Orłowo', 
'Przytulny pokój blisko klifu i molo w Orłowie. Cisza, spokój i bliskość natury.', 
180.00, 
'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', 
54.47950000, 18.55800000, 
2);

-- Sprawdzenie czy dane weszły
SELECT id, name, price_per_night, lat, lon FROM accommodations;
