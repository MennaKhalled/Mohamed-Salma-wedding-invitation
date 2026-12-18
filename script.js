
const openButton = document.getElementById("openButton");
const envelope = document.querySelector(".envelope");

const envelopeScreen = document.getElementById("envelopeScreen");
const invitationScreen = document.getElementById("invitationScreen");

openButton.addEventListener("click", function () {

    // Start envelope opening animation
    envelope.classList.add("open");

    openButton.disabled = true;

    // Hide envelope and reveal invitation
    setTimeout(function () {

        envelopeScreen.style.opacity = "0";

        setTimeout(function () {

            envelopeScreen.style.display = "none";
            invitationScreen.style.display = "flex";

            requestAnimationFrame(function () {
                invitationScreen.classList.add("show");

                // Start wedding music automatically
                startWeddingMusic();
            });

        }, 800);

    }, 1200);

});



// Wedding Music Controls

const weddingMusic = document.getElementById("weddingMusic");
const musicButton = document.getElementById("musicButton");
const musicIcon = document.getElementById("musicIcon");
const musicText = document.getElementById("musicText");

let musicIsPlaying = false;

// Start music automatically when invitation appears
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

