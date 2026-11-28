
let lastShakeTime = 0;

const SHAKE_THRESHOLD = 18;
const SHAKE_COOLDOWN = 5000;

function enableShakeDetection() {

    if (!window.DeviceMotionEvent) {
        alert("Shake detection is not supported on this device.");
        return;
    }

    window.addEventListener("devicemotion", function (event) {

        const acceleration = event.accelerationIncludingGravity;

        if (!acceleration) return;

        const x = acceleration.x || 0;
        const y = acceleration.y || 0;
        const z = acceleration.z || 0;

        const magnitude = Math.sqrt(x * x + y * y + z * z);

        if (magnitude > SHAKE_THRESHOLD) {

            const currentTime = Date.now();

            if (currentTime - lastShakeTime > SHAKE_COOLDOWN) {

                lastShakeTime = currentTime;

                const confirmed = confirm(
                    "Shake detected!\n\n" +
                    "Do you want to activate SafeHer SOS?"
                );

                if (confirmed) {
                    if (typeof startSOS === "function") {
                        startSOS();
                    } else {
                        alert("SOS function is not available.");
                    }
                }
            }
        }

    });

    alert("Shake-to-SOS detection is enabled.");
}

// Enable detection when user presses the button
const shakeButton = document.getElementById("shakeButton");

if (shakeButton) {
    shakeButton.addEventListener("click", enableShakeDetection);
}
