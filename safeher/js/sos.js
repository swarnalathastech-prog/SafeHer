
function getEmergencyContacts() {
    return JSON.parse(
        localStorage.getItem("safeHerContacts")
    ) || [];
}

function startSOS() {
    const contacts = getEmergencyContacts();

    if (contacts.length === 0) {
        alert("Please add at least one emergency contact first.");
        return;
    }

    if (!navigator.geolocation) {
        alert("Location services are not supported by this browser.");
        return;
    }

    alert("SafeHer is requesting your current location.");

    navigator.geolocation.getCurrentPosition(
        function (position) {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            const mapLink =
                `https://www.google.com/maps?q=${latitude},${longitude}`;

            const message =
                `EMERGENCY ALERT! I need help. My current location is: ${mapLink}`;

            sendSOSMessage(message, contacts);
        },
        function (error) {
            alert(
                "Unable to get your location. Please allow location access and try again."
            );
            console.error(error.message);
        },
        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }
    );
}

function sendSOSMessage(message, contacts) {
    const phone = contacts[0].phone.replace(/\D/g, "");

    const smsLink =
        `sms:${phone}?body=${encodeURIComponent(message)}`;

    alert(
        "Your emergency message is ready.\n\n" +
        "Your messaging app will open. Please press SEND to deliver the alert."
    );

    window.location.href = smsLink;
}
