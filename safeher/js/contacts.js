
const contactForm = document.getElementById("contactForm");
const contactsList = document.getElementById("contactsList");

let contacts = JSON.parse(
    localStorage.getItem("safeHerContacts")
) || [];

function displayContacts() {
    contactsList.innerHTML = "";

    if (contacts.length === 0) {
        contactsList.innerHTML =
            '<p class="empty-message">No emergency contacts added yet.</p>';
        return;
    }

    contacts.forEach((contact, index) => {
        const card = document.createElement("div");
        card.className = "contact-card";

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = contact.name;

        const phone = document.createElement("p");
        phone.textContent = contact.phone;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteContact(index);
        });

        details.appendChild(name);
        details.appendChild(phone);

        card.appendChild(details);
        card.appendChild(deleteButton);

        contactsList.appendChild(card);
    });
}

contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("contactName").value.trim();
    const phone = document.getElementById("contactPhone").value.trim();

    if (!name || !phone) {
        alert("Please enter both name and phone number.");
        return;
    }

    contacts.push({
        name: name,
        phone: phone
    });

    localStorage.setItem(
        "safeHerContacts",
        JSON.stringify(contacts)
    );

    contactForm.reset();
    displayContacts();

    alert("Emergency contact added successfully!");
});

function deleteContact(index) {
    if (confirm("Are you sure you want to delete this contact?")) {
        contacts.splice(index, 1);

        localStorage.setItem(
            "safeHerContacts",
            JSON.stringify(contacts)
        );

        displayContacts();
    }
}

displayContacts();
