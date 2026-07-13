// ==============================
// TextVoice Reader
// script.js
// Part 1
// ==============================

const synth = window.speechSynthesis;

const voiceSelect = document.getElementById("voiceSelect");

const engineSelect =
document.getElementById("engineSelect");

let currentEngine =
localStorage.getItem("voiceEngine")
|| "device";

// ==============================
// Voice Engine Selection
// ==============================

engineSelect.value = currentEngine;

updateVoiceEngine();

engineSelect.addEventListener(
"change",
()=>{

currentEngine =
engineSelect.value;

localStorage.setItem(
"voiceEngine",
currentEngine
);

updateVoiceEngine();

});

const refreshBtn = document.getElementById("refreshVoices");

const playBtn = document.getElementById("playBtn");

const pauseBtn = document.getElementById("pauseBtn");

const stopBtn = document.getElementById("stopBtn");

const importBtn = document.getElementById("importBtn");

const fileInput = document.getElementById("fileInput");

const textBox = document.getElementById("text");

const speedSlider = document.getElementById("speed");

const pitchSlider = document.getElementById("pitch");

const speedValue = document.getElementById("speedValue");

const pitchValue = document.getElementById("pitchValue");

const timer = document.getElementById("timer");

let utterance = null;

let timerInterval = null;

let startTime = 0;

let elapsedSeconds = 0;

let paused = false;

let voicesLoaded = false;

// ==============================
// Restore saved settings
// ==============================

textBox.value = localStorage.getItem("readerText") || "";

speedSlider.value = localStorage.getItem("readerSpeed") || "1";

pitchSlider.value = localStorage.getItem("readerPitch") || "1";

speedValue.textContent =
parseFloat(speedSlider.value).toFixed(1) + "x";

pitchValue.textContent =
parseFloat(pitchSlider.value).toFixed(1);

// ==============================
// Save text automatically
// ==============================

textBox.addEventListener("input", () => {

localStorage.setItem(
"readerText",
textBox.value
);

});

// ==============================
// Slider updates
// ==============================

speedSlider.addEventListener("input", () => {

speedValue.textContent =
parseFloat(speedSlider.value).toFixed(1) + "x";

localStorage.setItem(
"readerSpeed",
speedSlider.value
);

});

pitchSlider.addEventListener("input", () => {

pitchValue.textContent =
parseFloat(pitchSlider.value).toFixed(1);

localStorage.setItem(
"readerPitch",
pitchSlider.value
);

});

// ==============================
// Voice Engine Selection
// ==============================

function updateVoiceEngine(){

    switch(currentEngine){

        case "device":

            loadDeviceVoices();

            break;


        case "local":

            loadLocalVoices();

            break;


        case "cloud":

            loadCloudVoices();

            break;

    }

}


// ==============================
// Local AI Voices
// ==============================

function loadLocalVoices(){

    voiceSelect.innerHTML = "";


    const localVoices = [
        {
            name: "Northern English Male",
            model:
            "voices/models/en_GB-northern_english_male-medium.onnx"
        }
    ];


    localVoices.forEach(voice => {

        const option =
        document.createElement("option");


        option.value =
        voice.model;


        option.textContent =
        "🤖 " + voice.name;


        voiceSelect.appendChild(option);

    });

}


// ==============================
// Cloud Voices
// ==============================

function loadCloudVoices(){

    voiceSelect.innerHTML="";

    let option =
    document.createElement("option");

    option.textContent =
    "Cloud voices not configured";

    voiceSelect.appendChild(option);

}


// ==============================
// Device Voices
// ==============================

function loadDeviceVoices() {

    let voices = synth.getVoices();

    voiceSelect.innerHTML = "";


    if (voices.length === 0) {

        const option =
        document.createElement("option");

        option.textContent =
        "Loading device voices...";

        voiceSelect.appendChild(option);


        setTimeout(() => {

            voices = synth.getVoices();

            if (voices.length > 0) {

                populateDeviceVoices(voices);

            } else {

                voiceSelect.innerHTML = "";

                const retry =
                document.createElement("option");

                retry.textContent =
                "No voices available - refresh";

                voiceSelect.appendChild(retry);

            }

        }, 1500);


        return;

    }


    populateDeviceVoices(voices);

}

function populateDeviceVoices(voices) {

    voiceSelect.innerHTML = "";


    let englishVoices =
    voices.filter(voice => {

        return voice.lang.startsWith("en");

    });


    englishVoices.sort((a,b)=>{

        return a.name.localeCompare(
            b.name
        );

    });


    englishVoices.forEach(voice => {


        const option =
        document.createElement("option");


        option.value =
        voice.name;


        option.textContent =
        voice.name +
        " (" +
        voice.lang +
        ")";


        voiceSelect.appendChild(option);


    });


    const saved =
    localStorage.getItem(
        "readerVoice"
    );


    if(saved){

        voiceSelect.value =
        saved;

    }

}



// ==============================
// Timer helpers
// ==============================

function formatTime(seconds) {

const mins =
Math.floor(seconds / 60);

const secs =
seconds % 60;

return (
String(mins).padStart(2, "0") +
":" +
String(secs).padStart(2, "0")
);

}

function estimateLength() {

const words =
textBox.value
.trim()
.split(/\s+/)
.length;

const speed =
parseFloat(speedSlider.value);

const total =
Math.ceil(
(words / 180 / speed) * 60
);

return total;

}

function startTimer() {

clearInterval(timerInterval);

startTime =
Date.now() -
elapsedSeconds * 1000;

timerInterval =
setInterval(() => {

elapsedSeconds =
Math.floor(
(Date.now() - startTime) /
1000
);

timer.textContent =
formatTime(elapsedSeconds) +
" / " +
formatTime(
estimateLength()
);

},1000);

}

function stopTimer() {

clearInterval(timerInterval);

elapsedSeconds = 0;

timer.textContent =
"00:00 / " +
formatTime(
estimateLength()
);

}

// ==============================
// Speech Functions
// Part 2
// ==============================

function createUtterance() {

    const text = textBox.value.trim();

    if (text.length === 0) {
        alert("Please enter or import some text first.");
        return null;
    }

    const u = new SpeechSynthesisUtterance(text);

    const voices = synth.getVoices();

    const selected = voices.find(v => v.name === voiceSelect.value);

    if (selected) {
        u.voice = selected;
    }

    u.rate = parseFloat(speedSlider.value);
    u.pitch = parseFloat(pitchSlider.value);

    u.onstart = function () {

        paused = false;

        playBtn.disabled = true;
        pauseBtn.disabled = false;
        stopBtn.disabled = false;

        startTimer();

    };

    u.onpause = function () {

        paused = true;

        clearInterval(timerInterval);

        playBtn.disabled = false;

    };

    u.onresume = function () {

        paused = false;

        startTimer();

        playBtn.disabled = true;

    };

    u.onend = function () {

        clearInterval(timerInterval);

        elapsedSeconds = 0;

        playBtn.disabled = false;
        pauseBtn.disabled = true;
        stopBtn.disabled = true;

        timer.textContent =
            "00:00 / " + formatTime(estimateLength());

        utterance = null;

    };

    u.onerror = function (e) {

        console.log("Speech Error:", e);

        clearInterval(timerInterval);

        playBtn.disabled = false;
        pauseBtn.disabled = true;
        stopBtn.disabled = true;

    };

    return u;

}

// ==============================
// Play
// ==============================

function playSpeech() {

    if (!voicesLoaded) {
        loadVoices();
    }

    if (synth.paused) {

        synth.resume();

        return;

    }

    if (synth.speaking) {

        return;

    }

    utterance = createUtterance();

    if (!utterance)
        return;

    synth.cancel();

    synth.speak(utterance);

}

// ==============================
// Pause
// ==============================

function pauseSpeech() {

    if (!synth.speaking)
        return;

    synth.pause();

}

// ==============================
// Stop
// ==============================

function stopSpeech() {

    synth.cancel();

    clearInterval(timerInterval);

    elapsedSeconds = 0;

    timer.textContent =
        "00:00 / " + formatTime(estimateLength());

    playBtn.disabled = false;
    pauseBtn.disabled = true;
    stopBtn.disabled = true;

}

// ==============================
// Button Events
// ==============================

playBtn.addEventListener(
    "click",
    playSpeech
);

pauseBtn.addEventListener(
    "click",
    pauseSpeech
);

stopBtn.addEventListener(
    "click",
    stopSpeech
);

const testVoiceBtn =
document.getElementById("testVoice");


testVoiceBtn.addEventListener(
"click",
()=>{

    const test =
    new SpeechSynthesisUtterance(
        "Hello. This is a test of the selected reading voice."
    );


    const voice =
    synth.getVoices()
    .find(v =>
        v.name === voiceSelect.value
    );


    if(voice){

        test.voice = voice;

    }


    test.rate =
    parseFloat(
        speedSlider.value
    );


    test.pitch =
    parseFloat(
        pitchSlider.value
    );


    synth.cancel();

    synth.speak(test);

});

// ==============================
// File Import
// ==============================

importBtn.addEventListener("click", () => {

    fileInput.click();

});

fileInput.addEventListener("change", function () {

    const file = this.files[0];

    if (!file)
        return;

    const reader = new FileReader();

    reader.onload = function (e) {

        textBox.value = e.target.result;

        localStorage.setItem(
            "readerText",
            textBox.value
        );

        timer.textContent =
            "00:00 / " + formatTime(estimateLength());

    };

    reader.readAsText(file);

});

// ==============================
// Initial UI State
// ==============================

playBtn.disabled = false;
pauseBtn.disabled = true;
stopBtn.disabled = true;

timer.textContent =
    "00:00 / " + formatTime(estimateLength());

// ==============================
// TextVoice Reader
// script.js
// Part 3
// ==============================

// ---------- Wake Lock ----------

let wakeLock = null;

async function requestWakeLock() {

    if (!("wakeLock" in navigator))
        return;

    try {

        wakeLock =
            await navigator.wakeLock.request("screen");

    } catch (err) {

        console.log(err);

    }

}

async function releaseWakeLock() {

    if (!wakeLock)
        return;

    try {

        await wakeLock.release();

    } catch (err) {}

    wakeLock = null;

}

// ---------- Better Play Button ----------

playBtn.addEventListener("click", async () => {

    await requestWakeLock();

});

// ---------- Better Stop ----------

stopBtn.addEventListener("click", async () => {

    await releaseWakeLock();

});

// ---------- Restore Wake Lock ----------

document.addEventListener("visibilitychange", async () => {

    if (
        wakeLock &&
        document.visibilityState === "visible"
    ) {

        await requestWakeLock();

    }

});

// ---------- Keep Voices Loaded ----------

function waitForVoices() {

    const voices = synth.getVoices();

    if (voices.length > 0) {

        loadVoices();

        return;

    }

    setTimeout(waitForVoices, 250);

}

waitForVoices();

// ---------- iPhone Safari ----------

document.addEventListener(
    "touchstart",
    () => {

        synth.getVoices();

    },
    {
        once: true
    }
);

// ---------- Before Leaving Page ----------

window.addEventListener("beforeunload", () => {

    synth.cancel();

});

// ---------- Restore Timer ----------

timer.textContent =
    "00:00 / " +
    formatTime(
        estimateLength()
    );

// ---------- Register Service Worker ----------

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker
            .register("./service-worker.js")
            .then(() => {

                console.log(
                    "Service Worker Registered"
                );

            })
            .catch(console.error);

    });

}

// ---------- Keyboard Shortcuts ----------

document.addEventListener("keydown", e => {

    if (
        e.target.tagName === "TEXTAREA"
    )
        return;

    if (e.code === "Space") {

        e.preventDefault();

        if (synth.speaking) {

            pauseSpeech();

        } else {

            playSpeech();

        }

    }

    if (e.code === "Escape") {

        stopSpeech();

    }

});

// ---------- Auto Focus ----------

window.addEventListener("load", () => {

    textBox.focus();

});

// ---------- Initial Voice Load ----------

setTimeout(loadDeviceVoices, 500);

setTimeout(loadDeviceVoices, 1500);

setTimeout(loadDeviceVoices, 3000);

console.log("TextVoice Reader Ready");

synth.onvoiceschanged = function(){

    if(currentEngine === "device"){

        loadDeviceVoices();

    }

};