document.addEventListener('DOMContentLoaded', () => {
    const chatArea = document.getElementById('chatArea');
    const messageInput = document.getElementById('messageInput');
    const usernameInput = document.getElementById('usernameInput');
    const sendBtn = document.getElementById('sendBtn');

    // Restore username if previously set
    if (localStorage.getItem('chatUsername')) {
        usernameInput.value = localStorage.getItem('chatUsername');
    }

    // Save username on change
    usernameInput.addEventListener('change', () => {
        localStorage.setItem('chatUsername', usernameInput.value);
    });

    let lastMessageCount = 0;

    // Send Message
    async function sendMessage() {
        const text = messageInput.value.trim();
        const sender = usernameInput.value.trim() || 'Anonymous';

        if (!text) return;

        try {
            await fetch('/api/message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, sender })
            });
            messageInput.value = ''; // Clear input
            fetchMessages(); // Update immediately
        } catch (err) {
            console.error(err);
        }
    }

    sendBtn.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    // Poll Messages
    async function fetchMessages() {
        try {
            const res = await fetch('/api/message');
            const data = await res.json();
            const messages = data.messages;

            // Handle Admin Command
            handleAdminOverlay(data.command);

            // Handle Global Loading
            if (data.loading_active !== undefined && window.handleGlobalLoading) {
                window.handleGlobalLoading(data.loading_active);
            }

            // Handle Config
            if (data.config && window.updateLoaderConfig) {
                window.updateLoaderConfig(data.config.loading_interval, data.config.loading_duration);
            }

            // Only update DOM if new messages
            if (messages.length > lastMessageCount) {
                renderMessages(messages);
                lastMessageCount = messages.length;
                scrollToBottom();
            }
        } catch (err) {
            console.error(err);
        }
    }

    function renderMessages(messages) {
        // Simple re-render for now (efficiency could be improved for huge lists)
        // Keep the welcome message but clear others? Or just append?
        // Let's clear and rebuild to keep sync simple
        chatArea.innerHTML = '<div class="welcome-msg">Start chatting with the network!</div>';

        const myName = localStorage.getItem('chatUsername') || 'Anonymous';

        messages.forEach(msg => {
            const div = document.createElement('div');
            const isMe = msg.sender === myName;

            div.className = `message ${isMe ? 'outgoing' : 'incoming'}`;

            div.innerHTML = `
                ${!isMe ? `<span class="sender-name">${msg.sender}</span>` : ''}
                ${msg.text}
                <span class="msg-time">${msg.timestamp || ''}</span>
            `;
            chatArea.appendChild(div);
        });
    }

    function scrollToBottom() {
        chatArea.scrollTop = chatArea.scrollHeight;
    }

    // --- Admin Command Helper ---
    function handleAdminOverlay(command) {
        let overlay = document.getElementById('admin-command-overlay');

        // Create if doesn't exist
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'admin-command-overlay';
            overlay.innerHTML = `
                <div class="admin-msg-box">
                    <div class="admin-msg-title">⚠️ SYSTEM LOCKED ⚠️</div>
                    <div class="admin-msg-text" id="admin-msg-text"></div>
                </div>
            `;
            document.body.appendChild(overlay);
        }

        const msgText = document.getElementById('admin-msg-text');

        if (command) {
            // Activating lock
            msgText.textContent = command;
            overlay.classList.add('active');
        } else {
            // Release lock
            overlay.classList.remove('active');
        }
    }

    // Poll every 1 second
    setInterval(fetchMessages, 1000);
    fetchMessages(); // Initial load
});
