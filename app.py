from flask import Flask, render_template, request, jsonify, session, redirect, url_for, abort
import datetime

app = Flask(__name__)
app.secret_key = 'super_secret_key_change_this_in_prod'

# Global variable to store clipboard data
SHAR_data = "Welcome to Global Clipboard!"

# --- Admin & Security ---
ADMIN_PASSWORD = "1122"
BLOCKED_IPS = set()
CONNECTED_IPS = {}  # {ip: last_seen_timestamp}
ACTIVE_COMMANDS = {} # {ip: "message"}
LOADING_ACTIVE = False # Global Loading Screen State
SYSTEM_CONFIG = {
    'loading_interval': 5000, # ms
    'loading_duration': 1500  # ms
}

@app.before_request
def security_check():
    client_ip = request.remote_addr
    
    # Track IP
    CONNECTED_IPS[client_ip] = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    # Check if blocked
    if client_ip in BLOCKED_IPS:
        return "<h1>🚫 Access Denied: Your Device is Blocked by Admin</h1>", 403

@app.context_processor
def inject_client_ip():
    return dict(client_ip=request.remote_addr, loading_active=LOADING_ACTIVE)

@app.route('/', methods=['GET', 'POST'])
def home():
    global SHAR_data
    if request.method == 'POST':
        # Update global data from the form or fetch request
        new_data = request.form.get('user_pasted_data')
        if new_data is not None:
             SHAR_data = new_data
        
        # If the request is AJAX (from our script.js), return JSON
        if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
            # Check for command & config
            client_ip = request.remote_addr
            command = ACTIVE_COMMANDS.get(client_ip)
            return jsonify({
                'status': 'success', 
                'data': SHAR_data, 
                'command': command,
                'config': SYSTEM_CONFIG,
                'loading_active': LOADING_ACTIVE
            })
            
        # Otherwise render the template with the new data
        return render_template('index.html', text_inside=SHAR_data)
    
    else:
        # GET request
        return render_template('index.html', text_inside=SHAR_data)

@app.route('/api/data', methods=['GET'])
def get_data():
    """API endpoint for clients to poll for the latest data."""
    global SHAR_data
    client_ip = request.remote_addr
    command = ACTIVE_COMMANDS.get(client_ip)
    return jsonify({
        'data': SHAR_data, 
        'command': command,
        'config': SYSTEM_CONFIG,
        'loading_active': LOADING_ACTIVE
    })

# --- Admin Routes ---
@app.route('/admin', methods=['GET', 'POST'])
def admin_login():
    if request.method == 'POST':
        password = request.form.get('password')
        if password == ADMIN_PASSWORD:
            session['admin_logged_in'] = True
            return redirect(url_for('admin_dashboard'))
        else:
            return render_template('admin_login.html', error="Invalid Password")
    return render_template('admin_login.html')

@app.route('/admin/dashboard')
def admin_dashboard():
    if not session.get('admin_logged_in'):
        return redirect(url_for('admin_login'))
    
    return render_template('admin_dashboard.html', 
                           connected_ips=CONNECTED_IPS, 
                           blocked_ips=BLOCKED_IPS,
                           active_commands=ACTIVE_COMMANDS,
                           config=SYSTEM_CONFIG,
                           loading_active=LOADING_ACTIVE)

@app.route('/api/block_ip', methods=['POST'])
def block_ip():
    if not session.get('admin_logged_in'):
        return jsonify({'status': 'error', 'message': 'Unauthorized'}), 401
    
    ip_to_block = request.json.get('ip')
    if ip_to_block:
        BLOCKED_IPS.add(ip_to_block)
    return jsonify({'status': 'success'})

@app.route('/api/unblock_ip', methods=['POST'])
def unblock_ip():
    if not session.get('admin_logged_in'):
        return jsonify({'status': 'error', 'message': 'Unauthorized'}), 401
    
    ip_to_unblock = request.json.get('ip')
    if ip_to_unblock in BLOCKED_IPS:
        BLOCKED_IPS.remove(ip_to_unblock)
    return jsonify({'status': 'success'})

@app.route('/api/admin/command', methods=['POST'])
def send_command():
    if not session.get('admin_logged_in'):
        return jsonify({'status': 'error', 'message': 'Unauthorized'}), 401
    
    ips = request.json.get('ips', [])
    message = request.json.get('message', 'LOCKED BY ADMIN')
    
    for ip in ips:
        ACTIVE_COMMANDS[ip] = message
        
    return jsonify({'status': 'success'})

@app.route('/api/admin/release', methods=['POST'])
def release_command():
    if not session.get('admin_logged_in'):
        return jsonify({'status': 'error', 'message': 'Unauthorized'}), 401
    
    ips = request.json.get('ips', [])
    for ip in ips:
        if ip in ACTIVE_COMMANDS:
            del ACTIVE_COMMANDS[ip]
            
    return jsonify({'status': 'success'})

@app.route('/api/admin/config', methods=['POST'])
def update_config():
    if not session.get('admin_logged_in'):
        return jsonify({'status': 'error', 'message': 'Unauthorized'}), 401
    
    interval = request.json.get('interval')
    duration = request.json.get('duration')
    
    if interval: SYSTEM_CONFIG['loading_interval'] = int(interval)
    if duration: SYSTEM_CONFIG['loading_duration'] = int(duration)
    
    return jsonify({'status': 'success'})

@app.route('/api/admin/loading', methods=['POST'])
def toggle_loading():
    if not session.get('admin_logged_in'):
        return jsonify({'status': 'error', 'message': 'Unauthorized'}), 401
    
    global LOADING_ACTIVE
    state = request.json.get('active', False)
    LOADING_ACTIVE = state
    return jsonify({'status': 'success', 'active': LOADING_ACTIVE})

@app.route('/admin/logout')
def admin_logout():
    session.pop('admin_logged_in', None)
    return redirect(url_for('home'))

# --- Chat Feature ---
MESSAGES = []

@app.route('/message')
def message_page():
    return render_template('message.html')

@app.route('/api/message', methods=['GET', 'POST'])
def handle_messages():
    global MESSAGES
    client_ip = request.remote_addr
    command = ACTIVE_COMMANDS.get(client_ip)
    
    if request.method == 'POST':
        content = request.json.get('text')
        sender = request.json.get('sender', 'Anonymous')
        if content:
            msg = {
                'text': content,
                'sender': sender,
                # Simple timestamp for now
                'timestamp': 'Just now' 
            }
            MESSAGES.append(msg)
            # Keep only last 50 messages
            if len(MESSAGES) > 50:
                MESSAGES.pop(0)
            return jsonify({
                'status': 'success', 
                'command': command,
                'config': SYSTEM_CONFIG,
                'loading_active': LOADING_ACTIVE
            })
    
    return jsonify({
        'messages': MESSAGES, 
        'command': command,
        'config': SYSTEM_CONFIG,
        'loading_active': LOADING_ACTIVE
    })

if __name__ == '__main__':
    # Run the app on all interfaces so other devices can connect
    app.run(host='0.0.0.0', port=5000, debug=True)
