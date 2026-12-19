// Entrance: tap anywhere -> door video -> invitation

const entryScreen = document.getElementById("entryScreen");
const entryVideo = document.getElementById("entryVideo");
const invitationScreen = document.getElementById("invitationScreen");
const heroVideo = document.getElementById("heroVideo");
const scrollDown = document.getElementById("scrollDown");

let entryStarted = false;
let invitationRevealed = false;

function beginEntrance() {

    if (entryStarted) return;
    entryStarted = true;

    entryScreen.classList.add("started");

    // The wedding music starts with the very first tap
    startWeddingMusic();

    // Show the video only once its first frame is on screen (no black flash)
    entryVideo.addEventListener("playing", function () {
        entryScreen.classList.add("video-on");
    }, { once: true });

    const playAttempt = entryVideo.play();

    if (playAttempt !== undefined) {
        playAttempt.catch(function (error) {
            console.log("Entrance video could not play:", error);
            revealInvitation();
        });
    }
}

function revealInvitation() {

    if (invitationRevealed) return;
    invitationRevealed = true;

    invitationScreen.style.display = "flex";
    document.body.classList.remove("entry-active");
    window.scrollTo(0, 0);

    // Cross-fade: invitation fades in while the entrance fades out
    requestAnimationFrame(function () {
        invitationScreen.classList.add("show");
        entryScreen.classList.add("leaving");

        // Background video of the first part
        const heroPlay = heroVideo.play();
        if (heroPlay !== undefined) {
            heroPlay.catch(function () {});
        }

        updateMusicButton();
    });

    setTimeout(function () {
        entryScreen.style.display = "none";
    }, 1000);
}

entryScreen.addEventListener("click", beginEntrance);

entryScreen.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        beginEntrance();
    }
});

// "Scroll Down" cue -> Quran verse section
scrollDown.addEventListener("click", function (event) {
    event.preventDefault();
    document.getElementById("verse").scrollIntoView({ behavior: "smooth" });
});

// Video finished (or the file is missing / broken): open the invitation
entryVideo.addEventListener("ended", revealInvitation);

entryVideo.addEventListener("error", function () {
    console.log("Entrance video failed to load (check assets/entervideo.mp4)");
    if (entryStarted) revealInvitation();
});



// Countdown: 2 January 2027, 3:00 PM Cairo time (UTC+2), the same for every visitor

const WEDDING_TIME = new Date("2027-01-02T15:00:00+02:00").getTime();

const cdDays = document.getElementById("cdDays");
const cdHours = document.getElementById("cdHours");
const cdMinutes = document.getElementById("cdMinutes");
const cdSeconds = document.getElementById("cdSeconds");

function twoDigits(value) {
    return String(value).padStart(2, "0");
}

function updateCountdown() {

    const remaining = Math.max(0, WEDDING_TIME - Date.now());

    const totalSeconds = Math.floor(remaining / 1000);

    cdDays.textContent = twoDigits(Math.floor(totalSeconds / 86400));
    cdHours.textContent = twoDigits(Math.floor((totalSeconds % 86400) / 3600));
    cdMinutes.textContent = twoDigits(Math.floor((totalSeconds % 3600) / 60));
    cdSeconds.textContent = twoDigits(totalSeconds % 60);

    if (remaining === 0) {
        clearInterval(countdownTimer);
    }
}

const countdownTimer = setInterval(updateCountdown, 1000);
updateCountdown();



// Guest book: send the guest's message to the couple's Google Sheet

const gbForm = document.getElementById("gbForm");
const gbSend = document.getElementById("gbSend");
const gbStatus = document.getElementById("gbStatus");

function showGbStatus(english, arabic, isError) {

    const en = document.createElement("div");
    en.textContent = english;

    const ar = document.createElement("div");
    ar.textContent = arabic;
    ar.lang = "ar";
    ar.dir = "rtl";

    gbStatus.replaceChildren(en, ar);
    gbStatus.classList.toggle("error", isError);
}

function guestbookIsConnected() {
    return typeof GUESTBOOK_URL === "string" &&
        GUESTBOOK_URL.indexOf("https://") === 0;
}

gbForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (!guestbookIsConnected()) {
        console.log("Guest book is not connected yet: set GUESTBOOK_URL in config.js");
        showGbStatus(
            "The guest book is not connected yet.",
            "دفتر الزوار غير متصل بعد.",
            true
        );
        return;
    }

    const payload = {
        action: "add",
        name: gbForm.elements["name"].value,
        message: gbForm.elements["message"].value,
        website: gbForm.elements["website"].value
    };

    gbSend.disabled = true;
    gbSend.textContent = "SENDING...";
    gbStatus.textContent = "";

    const controller = new AbortController();
    const timeout = setTimeout(function () { controller.abort(); }, 25000);

    try {

        // Plain-text body keeps this a "simple" request (no CORS preflight)
        const response = await fetch(GUESTBOOK_URL, {
            method: "POST",
            body: JSON.stringify(payload),
            signal: controller.signal
        });

        const result = await response.json();

        if (!result.ok) {
            throw new Error(result.error || "not_saved");
        }

        gbForm.reset();
        showGbStatus(
            "Thank you! Your message has been sent with love.",
            "شكرًا لك! وصلت رسالتك بكل حب.",
            false
        );

    } catch (error) {

        // The text stays in the form so the guest can simply try again
        console.log("Guest book message failed:", error);
        showGbStatus(
            "Sorry, your message could not be sent. Please try again.",
            "عذرًا، لم يتم إرسال رسالتك. حاول مرة أخرى.",
            true
        );

    } finally {

        clearTimeout(timeout);
        gbSend.disabled = false;
        gbSend.textContent = "SEND WITH LOVE";
    }
});



// Calm reveal: each detail fades in and rises slightly as it scrolls into view

const revealTargets = [
    ".hero-label", ".hero .rule", ".couple", ".hero-invite", ".hero-forever",
    ".hero-day", ".hero-date", ".hero-venue", ".hero-chapter", ".scroll-down",
    ".verse-note", ".verse-bismillah", ".verse-text", ".verse-ref",
    ".cd-label", ".cd-title", ".cd-item", ".cd-date",
    ".venue-label", ".venue-name", ".venue-city", ".venue-photo", ".venue-button",
    ".gb-label", ".gb-title", ".gb-line", ".gb-card",
    ".ft-names", ".ft-line", ".ft-created", ".ft-brand", ".ft-social li", ".ft-phone"
];

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !prefersReducedMotion) {

    const revealObserver = new IntersectionObserver(function (entries) {

        let order = 0;

        entries.forEach(function (entry) {

            if (!entry.isIntersecting) return;

            const item = entry.target;
            revealObserver.unobserve(item);

            // Items that appear together arrive one after another
            const delay = Math.min(order, 8) * 110;
            order++;

            item.style.transitionDelay = delay + "ms";
            item.classList.add("in-view");

            // Once shown, hand the element back to its normal styles
            setTimeout(function () {
                item.classList.remove("reveal", "in-view");
                item.style.transitionDelay = "";
            }, delay + 1400);
        });

    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    document.querySelectorAll(revealTargets.join(",")).forEach(function (item) {
        item.classList.add("reveal");
        revealObserver.observe(item);
    });
}



// Wedding Music Controls

const weddingMusic = document.getElementById("weddingMusic");
const musicButton = document.getElementById("musicButton");
const musicIcon = document.getElementById("musicIcon");
const musicText = document.getElementById("musicText");

let musicIsPlaying = false;


// Start the wedding music (called by the first tap on the entrance screen)
function startWeddingMusic() {

    weddingMusic.volume = 0.35;

    weddingMusic.play()
        .then(() => {
            musicIsPlaying = true;
            updateMusicButton();
        })
        .catch((error) => {
            console.log("Automatic playback blocked:", error);
            musicIsPlaying = false;
            updateMusicButton();
        });
}

// Update button
function updateMusicButton() {

    if (musicIsPlaying) {
        musicButton.classList.add("playing");
        musicText.textContent = "PLAYING";
    } else {
        musicButton.classList.remove("playing");
        musicText.textContent = "PLAY MUSIC";
    }
}

// Play / Pause button
musicButton.addEventListener("click", async function () {

    if (musicIsPlaying) {

        weddingMusic.pause();
        musicIsPlaying = false;

    } else {

        try {
            await weddingMusic.play();
            musicIsPlaying = true;
        } catch (error) {
            console.log("Music playback failed:", error);
        }

    }

    updateMusicButton();
});

