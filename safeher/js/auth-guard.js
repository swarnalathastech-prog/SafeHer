
import { auth } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// Check whether a user is logged in
onAuthStateChanged(auth, (user) => {

  if (!user) {
    // Not logged in: send to login page
    window.location.replace("pages/login.html");
    return;
  }

  // Logged in: show dashboard
  createLogoutButton();

});

// Create logout button
function createLogoutButton() {

  if (document.getElementById("safeherLogout")) return;

  const button = document.createElement("button");

  button.id = "safeherLogout";
  button.textContent = "↪ Logout";

  button.style.cssText = `
    position: fixed;
    top: 20px;
    right: 24px;
    z-index: 9999;
    padding: 11px 18px;
    border: none;
    border-radius: 12px;
    background: #8d315d;
    color: white;
    font-size: 14px;
    font-weight: bold;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(100,40,80,0.15);
  `;

  button.addEventListener("click", async () => {

    button.disabled = true;
    button.textContent = "Logging out...";

    try {
      await signOut(auth);
      window.location.replace("pages/login.html");

    } catch (error) {

      console.error(error);

      button.disabled = false;
      button.textContent = "↪ Logout";

      alert("Unable to logout. Please try again.");

    }

  });

  document.body.appendChild(button);

}
