
const audioStart = document.getElementById("audioStart");
const audioStop = document.getElementById("audioStop");
const audioReset = document.getElementById("audioReset");

const audioStatus = document.getElementById("audioStatus");
const audioTimer = document.getElementById("audioTimer");

const audioResult = document.getElementById("audioResult");
const audioPlayback = document.getElementById("audioPlayback");
const audioDownload = document.getElementById("audioDownload");

let recorder = null;
let audioStream = null;
let audioChunks = [];
let audioSeconds = 0;
let audioInterval = null;
let recordingUrl = null;

function formatAudioTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return String(mins).padStart(2, "0") +
           ":" +
           String(secs).padStart(2, "0");
}

function stopAudioStream() {
    if (audioStream) {
        audioStream.getTracks().forEach(track => track.stop());
        audioStream = null;
    }
}

function clearAudioTimer() {
    clearInterval(audioInterval);
    audioInterval = null;
}

function releaseRecordingUrl() {
    if (recordingUrl) {
        URL.revokeObjectURL(recordingUrl);
        recordingUrl = null;
    }
}

audioStart.addEventListener("click", async () => {

    if (!navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia ||
        !window.MediaRecorder) {

        audioStatus.textContent =
            "Recording is not supported in this browser.";

        return;
    }

    audioStart.disabled = true;
    audioStatus.textContent = "Requesting microphone permission...";

    try {

        audioStream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        audioChunks = [];

        let mimeType = "";

        if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
            mimeType = "audio/webm;codecs=opus";
        } else if (MediaRecorder.isTypeSupported("audio/webm")) {
            mimeType = "audio/webm";
        }

        recorder = mimeType
            ? new MediaRecorder(audioStream, { mimeType })
            : new MediaRecorder(audioStream);

        recorder.ondataavailable = event => {
            if (event.data && event.data.size > 0) {
                audioChunks.push(event.data);
            }
        };

        recorder.onstop = () => {

            const blob = new Blob(audioChunks, {
                type: recorder.mimeType || "audio/webm"
            });

            releaseRecordingUrl();

            recordingUrl = URL.createObjectURL(blob);

            audioPlayback.src = recordingUrl;
            audioDownload.href = recordingUrl;

            const extension = blob.type.includes("ogg")
                ? "ogg"
                : blob.type.includes("mp4")
                ? "m4a"
                : "webm";

            audioDownload.download = "SafeHer-recording." + extension;

            audioResult.style.display = "block";

            audioStatus.textContent = "Recording completed!";
            audioStatus.classList.remove("active");

            stopAudioStream();
        };

        recorder.start();

        audioSeconds = 0;
        audioTimer.textContent = "00:00";

        audioInterval = setInterval(() => {
            audioSeconds++;
            audioTimer.textContent = formatAudioTime(audioSeconds);
        }, 1000);

        audioStatus.textContent = "● Recording in progress...";
        audioStatus.classList.add("active");

        audioStart.disabled = true;
        audioStop.disabled = false;

        audioResult.style.display = "none";

    } catch (error) {

        audioStart.disabled = false;
        audioStop.disabled = true;

        stopAudioStream();

        audioStatus.classList.remove("active");

        if (error.name === "NotAllowedError") {
            audioStatus.textContent =
                "Microphone permission denied.";
        } else if (error.name === "NotFoundError") {
            audioStatus.textContent =
                "No microphone was found.";
        } else {
            audioStatus.textContent =
                "Unable to start recording.";
        }

    }
});

audioStop.addEventListener("click", () => {

    if (recorder && recorder.state !== "inactive") {

        recorder.stop();

        clearAudioTimer();

        audioStop.disabled = true;
        audioStart.disabled = false;

        audioStatus.classList.remove("active");
    }

});

audioReset.addEventListener("click", () => {

    if (recorder && recorder.state !== "inactive") {
        recorder.stop();
    }

    clearAudioTimer();
    stopAudioStream();
    releaseRecordingUrl();

    recorder = null;
    audioChunks = [];

    audioSeconds = 0;
    audioTimer.textContent = "00:00";

    audioPlayback.removeAttribute("src");
    audioPlayback.load();

    audioResult.style.display = "none";

    audioStart.disabled = false;
    audioStop.disabled = true;

    audioStatus.textContent = "Recording inactive";
    audioStatus.classList.remove("active");

});

window.addEventListener("beforeunload", () => {
    clearAudioTimer();
    stopAudioStream();
    releaseRecordingUrl();
});
