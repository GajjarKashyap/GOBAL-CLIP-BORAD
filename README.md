```text
                                
 ▄████  ▄████▄ █████▄ ▄████▄ ██   
██  ▄▄▄ ██  ██ ██▄▄██ ██▄▄██ ██   
 ▀███▀  ▀████▀ ██▄▄█▀ ██  ██ ██████   
                                                                                                     
▄█████ ██     ██ █████▄   █████▄ ▄████▄ █████▄  ▄████▄ ████▄  
██     ██     ██ ██▄▄█▀   ██▄▄██ ██  ██ ██▄▄██▄ ██▄▄██ ██  ██ 
▀█████ ██████ ██ ██       ██▄▄█▀ ▀████▀ ██   ██ ██  ██ ████▀  
                                
```

#### 🖥️ TERMINAL_BOOT_SEQUENCE

Initial server initialization and network socket binding.
![Terminal View](image/terminal_view.png)

#### 📋 THE_NEXUS (CLIPBOARD)

The main data-sharing uplink interface.
![Clipboard Interface](image/clipbored_page.png)

#### 💬 ENCRYPTED_COMM_LINK (CHAT)

Real-time messaging nodes across the local grid.
![Chat Terminal](image/chate_page.png)

#### 🛡️ ADMIN_COMMAND_CENTER

Centralized oversight and device interception dashboard.
![Admin Dashboard](image/admin_dashbord.png)

#### 🔑 ACCESS_GATEWAY

The secure PIN entry portal for administrative privileges.
![Admin Login](image/admin_login_screen.png)

#### 🚫 PROTOCOL: SYSTEM_LOCK

Active visual of a remote lockdown execution.
![Lock Protocol](image/alter_screen.png)

#### ⚡ LOADING_SEQUENCE

The "Developed by Kashyap" synchronized animation loop.
![Loading Screen](image/Loading_screen.png)

#### 🏗️ FILE_ARCHITECTURE

Binary structure and directory mapping of the deployment.
![File Tree](image/file.png)

---

### 🚀 Overview

This project runs a Flask development server accessible across the local network and provides:

    Real-time shared clipboard (THE_NEXUS)

    Encrypted local chat system

    Admin dashboard with IP monitoring and lockdown controls

    Visual system-wide overlays and loading sequences

    Cyberpunk / CRT-style terminal UI

### 🛠️ Installation & Setup

1. **Install Dependencies**

   ```bash
   pip install flask
   ```

   > [!IMPORTANT]
   > Do NOT install `eventlet` as it may cause compatibility issues.
   >
2. **Run the Application**

   ```bash
   python app.py
   ```
3. **Access the Interface**

   - Local: `http://localhost:5000`
   - Network: `http://<YOUR_IP>:5000`

### 🖥️ Terminal Boot Sequence

Initial server startup and network socket binding.

| Parameter | Configuration    | Purpose                                            |
| --------- | ---------------- | -------------------------------------------------- |
| Host IP   | `0.0.0.0`      | Allows access from any device on the local network |
| Port      | `5000`         | Primary HTTP communication port                    |
| Mode      | `Debug = True` | Live reload and real-time error monitoring         |

### 📋 THE_NEXUS (Shared Clipboard)

A synchronized data uplink for sharing text across all connected devices.

**🔁 Logic Flow**

* Debounced polling prevents network overload
* Auto-save triggers after typing stops
* Global refresh keeps all nodes in sync

### ⚙️ Sync Mechanics

| Feature        | Execution Logic        | Technical Trigger        |
| -------------- | ---------------------- | ------------------------ |
| Real-Time Sync | Async `GET` requests | `setInterval (2000ms)` |
| Data Capture   | `POST` via AJAX      | Textarea input event     |
| Optimization   | Debounce timer         | `setTimeout (500ms)`   |

---

### 💬 ENCRYPTED_COMM_LINK (Chat System)

Anonymous, terminal-style chat for all local network nodes.

**Key Features**

* Stores last 50 messages (memory-safe)
* Username stored in localStorage (default: Anonymous)
* Polls server every 1 second for near real-time updates

### 🛡️ ADMIN_COMMAND_CENTER

Restricted administrative control panel for monitoring and enforcement.

| Authority Tool | Backend Logic                                      |
| -------------- | -------------------------------------------------- |
| Monitoring     | Logs every `remote_addr`                         |
| Interdiction   | IP blocking with `403 Access Denied`             |
| Overwatch      | Pushes commands via `ACTIVE_COMMANDS` dictionary |


# ⚡ LOADING_SEQUENCE (Global Signal)

A synchronized animation loop acting as a system heartbeat.

* **Typewriter Engine** : Custom JS text animation
* **Global Toggle** : Controlled by `LOADING_ACTIVE` flag
* Can indicate:
  * Maintenance mode
  * Network status
  * Brand presence

# 🔑 ACCESS_GATEWAY (Admin Login)

* Secure entry system for admin privileges.
* Authentication: PIN-based FIND PIN IS TASK FOR INSTALLER
* Session Control:
  * Sets session['admin_logged_in'] = True
  * Required for all admin operations

# 🏗️ Directory Structure

| Directory       | Type        | Description                    |
| --------------- | ----------- | ------------------------------ |
| `root/`       | System Core | `app.py`– Main server logic |
| `templates/`  | Skeletons   | HTML layouts                   |
| `static/css/` | Visuals     | CRT effects, neon grid styling |
| `static/js/`  | Neural Link | Polling, sync, UI logic        |
| `image/`      | Database    | Visual assets and screenshots  |

---

> [!WARNING]
> Urgent info that needs immediate user attention to avoid problems: Do not use `eventlet` with this Flask setup as it can cause file corruption and freezing issues. Ensure you are using the standard Flask development server or a compatible WSGI server.

---

# 📦 Version

**v1.1 BEAT**

---

# 👨‍💻 Developer

**KASHAYAP GAJJAR**
