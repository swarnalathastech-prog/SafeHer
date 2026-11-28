
/* ========================================
   SAFEHER - DASHBOARD AUDIO RECORDER
======================================== */

const startRecordingBtn = document.getElementById("startRecording");
const stopRecordingBtn = document.getElementById("stopRecording");
const resetRecordingBtn = document.getElementById("resetRecording");

const recordingStatus = document.getElementById("recordingStatus");
const recordingTimer = document.getElementById("recordingTimer");
const recordingDot = document.getElementById("recordingDot");

const audioPlayback = document.getElementById("audioPlayback");
const audioPlayer = document.getElementById("audioPlayer");
const downloadRecording = document.getElementById("downloadRecording");

let recorder = null;
let microphoneStream = null;
let recordedChunks = [];
let recordingBlob = null;
let recordingUrl = null;

let elapsedSeconds = 0;
let timerInterval = null;

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0");
}

function updateTimer() {
    recordingTimer.textContent = formatTime(elapsedSeconds);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function stopMicrophone() {
    if (microphoneStream) {
        microphoneStream.getTracks().forEach(track => track.stop());
        microphoneStream = null;
    }
}

function removeOldRecordingUrl() {
    if (recordingUrl) {
        URL.revokeObjectURL(recordingUrl);
        recordingUrl = null;
    }
}

function setRecordingState(isRecording) {
    recordingDot.classList.toggle("active", isRecording);

    startRecordingBtn.disabled = isRecording;
    stopRecordingBtn.disabled = !isRecording;

    if (isRecording) {
        recordingStatus.textContent = "Recording in progress...";
    } else {
        recordingStatus.textContent = "Recording inactive";
    }
}

/* START RECORDING */

startRecordingBtn.addEventListener("click", async function () {

    if (!navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia ||
        !window.MediaRecorder) {

        recordingStatus.textContent =
            "Your browser does not support audio recording.";

        return;
    }

    startRecordingBtn.disabled = true;

    recordingStatus.textContent =
        "Waiting for microphone permission...";

    try {

        microphoneStream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        recordedChunks = [];

        let mimeType = "";

        if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
            mimeType = "audio/webm;codecs=opus";
        } else if (MediaRecorder.isTypeSupported("audio/webm")) {
            mimeType = "audio/webm";
        }

        recorder = mimeType
            ? new MediaRecorder(microphoneStream, { mimeType })
            : new MediaRecorder(microphoneStream);

        recorder.ondataavailable = function (event) {
            if (event.data && event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };

        recorder.onstop = function () {

            recordingBlob = new Blob(recordedChunks, {
                type: recorder.mimeType || "audio/webm"
            });

            removeOldRecordingUrl();

            recordingUrl = URL.createObjectURL(recordingBlob);

            audioPlayer.src = recordingUrl;

            downloadRecording.href = recordingUrl;

            let extension = "webm";

            if (recordingBlob.type.includes("ogg")) {
                extension = "ogg";
            } else if (recordingBlob.type.includes("mp4")) {
                extension = "m4a";
            }

            downloadRecording.download =
                "SafeHer-recording." + extension;

            audioPlayback.style.display = "block";

            recordingStatus.textContent =
                "Recording complete. Play or download your audio.";

            recordingDot.classList.remove("active");

            stopMicrophone();
        };

        recorder.start();

        elapsedSeconds = 0;
        updateTimer();

        timerInterval = setInterval(function () {
            elapsedSeconds++;
            updateTimer();
        }, 1000);

        setRecordingState(true);

        audioPlayback.style.display = "none";

    } catch (error) {

        startRecordingBtn.disabled = false;
        stopRecordingBtn.disabled = true;

        stopMicrophone();

        recordingDot.classList.remove("active");

        if (error.name === "NotAllowedError") {
            recordingStatus.textContent =
                "Microphone access denied. Please allow microphone permission.";
        } else if (error.name === "NotFoundError") {
            recordingStatus.textContent =
                "No microphone was detected.";
        } else {
            recordingStatus.textContent =
                "Unable to start recording. Please try again.";
        }

    }
});

/* STOP RECORDING */

stopRecordingBtn.addEventListener("click", function () {

    if (recorder && recorder.state !== "inactive") {

        recorder.stop();

        stopTimer();

        stopRecordingBtn.disabled = true;
        startRecordingBtn.disabled = false;

        recordingStatus.textContent =
            "Processing your recording...";
    }

});

/* RESET RECORDER */

resetRecordingBtn.addEventListener("click", function () {

    if (recorder && recorder.state !== "inactive") {
        recorder.stop();
    }

    stopTimer();
    stopMicrophone();
    removeOldRecordingUrl();

    recordedChunks = [];
    recordingBlob = null;
    recorder = null;

    elapsedSeconds = 0;
    updateTimer();

    audioPlayer.pause();
    audioPlayer.removeAttribute("src");
    audioPlayer.load();

    audioPlayback.style.display = "none";

    startRecordingBtn.disabled = false;
    stopRecordingBtn.disabled = true;

    recordingDot.classList.remove("active");

    recordingStatus.textContent =
        "Recording inactive.";

});

/* CLEAN UP WHEN LEAVING PAGE */

window.addEventListener("beforeunload", function () {
    stopTimer();
    stopMicrophone();
    removeOldRecordingUrl();
});

