// Global Loading Screen Logic

let typingInterval = null;
let isTypingActive = false;
const TYPING_TEXT = "Kashayap";

document.addEventListener('DOMContentLoaded', () => {
    // Ensure global loader exists
    if (!document.getElementById('global-loader')) {
        const loader = document.createElement('div');
        loader.id = 'global-loader';
        loader.innerHTML = `
            <div class="scan-line"></div>
            <div class="loader-content">
                <span class="typing-text" id="typing-text"></span><span class="cursor">_</span>
            </div>
        `;
        document.body.appendChild(loader);
    }
});

// Exposed function to control loading screen
window.handleGlobalLoading = function (isActive) {
    const loader = document.getElementById('global-loader');
    if (!loader) return;

    if (isActive) {
        if (!isTypingActive) {
            loader.classList.add('active');
            isTypingActive = true; // Set TRUE before starting loop!
            startTypingLoop();
        }
    } else {
        if (isTypingActive) {
            loader.classList.remove('active');
            isTypingActive = false; // Set FALSE before stopping (or after, doesn't matter as much, but consistency)
            stopTypingLoop();
        }
    }
};

function startTypingLoop() {
    // Reset state
    stopTypingLoop();

    // Helper to get element fresh
    const textElement = document.getElementById('typing-text');
    if (!textElement) return;

    let index = 0;
    let isDeleting = false;

    function type() {
        if (!isTypingActive) return;

        const textElement = document.getElementById('typing-text');
        if (!textElement) return;

        // 1. Update the text
        textElement.textContent = TYPING_TEXT.substring(0, index);

        let typeSpeed = 100;

        // 2. Determine Speed and Direction
        if (isDeleting) {
            index--;
            typeSpeed = 50; // Deleting is usually faster
        } else {
            index++;
            typeSpeed = 150; // Typing speed
        }

        // 3. Logic to Switch Direction
        if (!isDeleting && index > TYPING_TEXT.length) {
            // We hit the end! Pause, then start deleting
            isDeleting = true;
            typeSpeed = 2000;
        } else if (isDeleting && index < 0) {
            // We are back to empty! Pause, then start typing again
            isDeleting = false;
            index = 0; // Reset index to zero
            typeSpeed = 500;
        }

        typingInterval = setTimeout(type, typeSpeed);
    }

    type();
}

function stopTypingLoop() {
    clearTimeout(typingInterval);
    const textElement = document.getElementById('typing-text');
    if (textElement) textElement.textContent = "";
}

// Reuse Admin Overlay Logic fallback
window.handleAdminOverlay = function (command) {
    let overlay = document.getElementById('admin-command-overlay');
    // Handled by script.js mostly
};
