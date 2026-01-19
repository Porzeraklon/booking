document.addEventListener('DOMContentLoaded', () => {
    // Inicjalizacja listy miast
    loadLocations();

    // Obsługa formularza wyszukiwania
    document.getElementById('search-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const locationId = document.getElementById('destination').value;
        const adults = parseInt(document.getElementById('guests-adults').value) || 1;
        const children = parseInt(document.getElementById('guests-children').value) || 0;
        const totalGuests = adults + children;

        const checkIn = document.getElementById('check-in').value;
        const checkOut = document.getElementById('check-out').value;

        if (!checkIn || !checkOut) {
            alert("Proszę wybrać daty pobytu.");
            return;
        }

        // Zapisz dane do późniejszej rezerwacji
        window.bookingData = { checkIn, checkOut, adults, children };

        await loadOffers(locationId, totalGuests);
    });

    // Obsługa zamykania modala
    const closeBtn = document.querySelector('.close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            document.getElementById('reservation-modal').classList.add('hidden');
        });
    }
    
    // Kliknięcie w tło zamyka modal
    window.onclick = function(event) {
        const modal = document.getElementById('reservation-modal');
        if (event.target == modal) {
            modal.classList.add('hidden');
        }
    }
});

// --- FUNKCJE ---

async function loadLocations() {
    try {
        const res = await fetch('/api/locations');
        const locations = await res.json();
        
        const select = document.getElementById('destination');
        select.innerHTML = '<option value="" disabled selected>Wybierz miasto...</option>';
        
        locations.forEach(loc => {
            const option = document.createElement('option');
            option.value = loc.id;
            option.textContent = loc.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error("Błąd pobierania lokalizacji:", error);
    }
}

async function loadOffers(locationId, totalGuests) {
    const container = document.getElementById('offers-container');
    container.innerHTML = '<p style="padding:20px; text-align:center;">Ładowanie ofert...</p>';

    try {
        const res = await fetch(`/api/offers?location_id=${locationId}&guests=${totalGuests}`);
        const offers = await res.json();
        
        container.innerHTML = '';

        if (offers.length === 0) {
            container.innerHTML = '<p style="padding:20px; text-align:center;">Brak ofert spełniających kryteria.</p>';
            return;
        }

        // Generowanie HTML
        offers.forEach(offer => {
            const mapId = `map-${offer.id}`;
            const imgSrc = offer.image_url ? offer.image_url : 'https://via.placeholder.com/300x200?text=Brak+Zdjecia';

            const html = `
                <div class="offer-card">
                    <img src="${imgSrc}" alt="${offer.name}" class="offer-img" onerror="this.src='https://via.placeholder.com/300x200?text=Błąd+Zdjecia'">
                    <div class="offer-details">
                        <div>
                            <h2>${offer.name}</h2>
                            <p>${offer.description}</p>
                            <small>Maks. gości: ${offer.max_guests}</small>
                        </div>
                        <div class="price-section">
                            <div class="price-value">${offer.price_per_night} PLN</div>
                            <small>cena za noc</small> <br><br>
                            <button class="btn-primary" onclick="openReservation(${offer.id}, '${offer.name}', ${offer.price_per_night})">Wybierz ofertę</button>
                        </div>
                    </div>
                    <div id="${mapId}" class="offer-map"></div>
                </div>
            `;
            container.innerHTML += html;
        });

        // Inicjalizacja map Leaflet
        offers.forEach(offer => {
            const mapId = `map-${offer.id}`;
            const mapElement = document.getElementById(mapId);
            
            if (mapElement) {
                const map = L.map(mapId, { zoomControl: false }).setView([offer.lat, offer.lon], 13);
                
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '&copy; OpenStreetMap'
                }).addTo(map);

                L.marker([offer.lat, offer.lon]).addTo(map).bindPopup(offer.name);
            }
        });

    } catch (error) {
        console.error("Błąd ofert:", error);
        container.innerHTML = '<p style="color:red; text-align:center;">Błąd połączenia z serwerem.</p>';
    }
}

// Otwieranie modala rezerwacji
window.openReservation = function(id, name, price) {
    if (!window.bookingData) {
        alert("Najpierw wyszukaj termin!");
        return;
    }

    const modal = document.getElementById('reservation-modal');
    modal.classList.remove('hidden');

    document.getElementById('res-hotel-name').textContent = name;
    document.getElementById('res-accommodation-id').value = id;
    document.getElementById('res-price').textContent = price;
};

// Wysyłanie rezerwacji
document.getElementById('reservation-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        accommodation_id: document.getElementById('res-accommodation-id').value,
        // Dane z wyszukiwania (globalne)
        check_in: window.bookingData.checkIn,
        check_out: window.bookingData.checkOut,
        guests_adults: window.bookingData.adults,
        guests_children: window.bookingData.children,
        // Dane z formularza
        first_name: document.getElementById('res-name').value,
        last_name: document.getElementById('res-lastname').value,
        email: document.getElementById('res-email').value,
        phone: document.getElementById('res-phone').value,
        country: document.getElementById('res-country').value
    };

    try {
        const res = await fetch('/api/reservation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await res.json();
        
        if (res.ok) {
            alert(`Sukces! Numer rezerwacji: ${result.reservationId}`);
            document.getElementById('reservation-modal').classList.add('hidden');
            document.getElementById('reservation-form').reset();
        } else {
            alert(`Błąd: ${result.error || 'Nie udało się zarezerwować'}`);
        }
    } catch (error) {
        console.error("Błąd rezerwacji:", error);
        alert("Błąd połączenia z serwerem.");
    }
});
