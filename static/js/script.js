document.addEventListener('DOMContentLoaded', () => {
    const textarea = document.getElementById('user_pasted_data');
    const statusMsg = document.getElementById('statusMessage');

    let debounceTimer;
    let isTyping = false;
    let pollInterval = 2000; // 2 Seconds Real-Time Polling

    // --- 1. Auto-Save on Type (Debounced 2s) ---
    textarea.addEventListener('input', () => {
        isTyping = true;
        statusMsg.textContent = 'Typing...';
        statusMsg.classList.add('show');
        statusMsg.style.color = '#00ff00';

        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            saveData(textarea.value);
        }, 500); // Fast Auto-Save (500ms)
    });

    async function saveData(text) {
        try {
            statusMsg.textContent = 'Saving...';

            const formData = new FormData();
            formData.append('user_pasted_data', text);

            const response = await fetch('/', {
                method: 'POST',
                body: formData,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            if (response.ok) {
                const result = await response.json();
                showStatus('SAVED ✓');
                isTyping = false; // Resume polling allow

                // Handle extras
                if (result.command) handleAdminOverlay(result.command);
            } else {
                showStatus('ERROR!', true);
            }
        } catch (error) {
            console.error('Save error:', error);
            showStatus('OFFLINE', true);
        }
    }

    // --- 2. Auto-Refresh (Polling every 2s) ---
    setInterval(async () => {
        // ALWAYS poll to catch Admin Commands or Global Loading
        try {
            const response = await fetch('/api/data');
            if (response.ok) {
                const result = await response.json();
                const currentServerData = result.data;
                const adminCommand = result.command;
                const loadingActive = result.loading_active;

                // Handle Admin Command Overlay (Priority)
                handleAdminOverlay(adminCommand);

                // Handle Global Loading Screen
                if (window.handleGlobalLoading) {
                    window.handleGlobalLoading(loadingActive);
                }

                // Only update Text Content if different and we are NOT typing
                if (!isTyping && textarea.value !== currentServerData) {
                    textarea.value = currentServerData;
                }
            }
        } catch (error) {
            console.log('Polling error:', error);
        }
    }, pollInterval);

    // --- Button Handlers ---
    document.getElementById('saveBtn').addEventListener('click', (e) => {
        e.preventDefault();
        saveData(textarea.value);
    });

    document.getElementById('copyBtn').addEventListener('click', () => {
        textarea.select();
        document.execCommand('copy');
        showStatus('COPIED TO CLIPBOARD');
    });

    document.getElementById('clearBtn').addEventListener('click', () => {
        if (confirm('Clear all text?')) {
            textarea.value = '';
            saveData('');
        }
    });

    function showStatus(msg, isError = false) {
        statusMsg.textContent = msg;
        statusMsg.style.color = isError ? '#ff0000' : '#00ff00';
        statusMsg.classList.add('show');
        setTimeout(() => {
            statusMsg.classList.remove('show');
        }, 3000);
    }

    // --- Admin Command Helper ---
    function handleAdminOverlay(command) {
        let overlay = document.getElementById('admin-command-overlay');

        // Create if doesn't exist (Backup, usually in loading.js/css via HTML)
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
});
