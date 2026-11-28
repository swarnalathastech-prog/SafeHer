
const statusText = document.getElementById("status");

// Initialize map
const map = L.map("map").setView([20.5937, 78.9629], 5);

// OpenStreetMap tiles
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Marker storage
let userMarker = null;
let placeMarkers = [];
let userLocation = null;

// Get user's current location
function getUserLocation() {
    statusText.textContent = "Getting your location...";

    if (!navigator.geolocation) {
        statusText.textContent = "Geolocation is not supported by your browser.";
        return;
    }

    navigator.geolocation.getCurrentPosition(
        function (position) {
            userLocation = [
                position.coords.latitude,
                position.coords.longitude
            ];

            map.setView(userLocation, 15);

            if (userMarker) {
                map.removeLayer(userMarker);
            }

            userMarker = L.marker(userLocation)
                .addTo(map)
                .bindPopup("You are here")
                .openPopup();

            statusText.textContent = "Your location has been detected.";
        },
        function () {
            statusText.textContent =
                "Location access denied or unavailable. Please enable location permission.";
        },
        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }
    );
}

// Clear old place markers
function clearMarkers() {
    placeMarkers.forEach(marker => map.removeLayer(marker));
    placeMarkers = [];
}

// Find nearby places using Overpass API
async function findNearbyPlaces(category) {
    if (!userLocation) {
        alert("Please click My Location first.");
        return;
    }

    clearMarkers();
    statusText.textContent = "Searching for nearby " + category + "...";

    const radius = 5000;
    const lat = userLocation[0];
    const lon = userLocation[1];

    let query = "";

    if (category === "police") {
        query = `
            [out:json];
            (
                node["amenity"="police"](around:${radius},${lat},${lon});
                way["amenity"="police"](around:${radius},${lat},${lon});
                relation["amenity"="police"](around:${radius},${lat},${lon});
            );
            out center;
        `;
    }

    else if (category === "hospital") {
        query = `
            [out:json];
            (
                node["amenity"="hospital"](around:${radius},${lat},${lon});
                way["amenity"="hospital"](around:${radius},${lat},${lon});
                relation["amenity"="hospital"](around:${radius},${lat},${lon});
                node["amenity"="clinic"](around:${radius},${lat},${lon});
            );
            out center;
        `;
    }

    else if (category === "safe") {
        query = `
            [out:json];
            (
                node["amenity"="pharmacy"](around:${radius},${lat},${lon});
                node["shop"="convenience"](around:${radius},${lat},${lon});
                node["amenity"="cafe"](around:${radius},${lat},${lon});
                node["shop"="supermarket"](around:${radius},${lat},${lon});
            );
            out center;
        `;
    }

    try {
        const response = await fetch(
            "https://overpass-api.de/api/interpreter",
            {
                method: "POST",
                body: query
            }
        );

        if (!response.ok) {
            throw new Error("Server response error");
        }

        const data = await response.json();

        if (!data.elements || data.elements.length === 0) {
            statusText.textContent = "No nearby places found.";
            return;
        }

        data.elements.forEach(place => {
            const placeLat = place.lat ?? place.center?.lat;
            const placeLon = place.lon ?? place.center?.lon;

            if (placeLat === undefined || placeLon === undefined) {
                return;
            }

            const name = place.tags?.name || "Unnamed " + category;

            const marker = L.marker([placeLat, placeLon])
                .addTo(map)
                .bindPopup(`<strong>${name}</strong><br>${category}`);

            placeMarkers.push(marker);
        });

        statusText.textContent =
            data.elements.length + " nearby places found.";

    } catch (error) {
        console.error(error);

        statusText.textContent =
            "Unable to load places. Please try again later.";
    }
}

// Button connections
document.getElementById("locateBtn").addEventListener("click", getUserLocation);

document.getElementById("policeBtn").addEventListener("click", function () {
    findNearbyPlaces("police");
});

document.getElementById("hospitalBtn").addEventListener("click", function () {
    findNearbyPlaces("hospital");
});

document.getElementById("safePlaceBtn").addEventListener("click", function () {
    findNearbyPlaces("safe");
});
