// ============================================================
// 1. ADVANCED BACKGROUND
// ============================================================
function initBackground() {
    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas.getContext('2d');
    let w, h;
    const particles = [];
    const cols = 60;

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * w;
            this.y = -10;
            this.size = Math.random() * 2 + 1;
            this.speed = Math.random() * 1.5 + 0.5;
            this.opacity = Math.random() * 0.4 + 0.1;
            this.char = Math.random() > 0.5 ? '0' : '1';
        }
        update() {
            this.y += this.speed;
            if (this.y > h + 10) this.reset();
        }
        draw() {
            ctx.fillStyle = `rgba(0,255,65,${this.opacity})`;
            ctx.font = `${this.size + 10}px monospace`;
            ctx.fillText(this.char, this.x, this.y);
        }
    }

    for (let i = 0; i < cols; i++) {
        const p = new Particle();
        p.x = Math.random() * w;
        p.y = Math.random() * h;
        particles.push(p);
    }

    function animate() {
        ctx.clearRect(0, 0, w, h);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    resize();
    animate();
}

// ============================================================
// 2. 3D TILT EFFECT
// ============================================================
function initTilt() {
    const card = document.querySelector('.glass-card');
    if (!card) return;
    card.addEventListener('mousemove', function(e) {
        const rect = this.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        this.style.transform = `perspective(1200px) rotateY(${x*4}deg) rotateX(${-y*4}deg)`;
    });
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'perspective(1200px) rotateY(0deg) rotateX(0deg)';
        this.style.transition = 'transform 0.6s cubic-bezier(0.34,1.56,0.64,1)';
    });
    card.addEventListener('mouseenter', function() {
        this.style.transition = 'transform 0.1s ease';
    });
}

// ============================================================
// 3. BUTTON GLOW
// ============================================================
function initButtonGlow() {
    document.addEventListener('mousemove', function(e) {
        document.querySelectorAll('.tool-btn, .admin-add-btn').forEach(btn => {
            const rect = btn.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            btn.style.setProperty('--mouse-x', x + '%');
            btn.style.setProperty('--mouse-y', y + '%');
        });
    });
}

// ============================================================
// 4. HELPERS
// ============================================================
function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>]/g, m => {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('open');
}

function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('open');
}

// ============================================================
// 5. AUTH
// ============================================================
function isAdminLoggedIn() {
    return sessionStorage.getItem('frank_tools_logged_in') === 'true' &&
           sessionStorage.getItem('frank_tools_isAdmin') === 'true';
}

// ============================================================
// 6. BURGER MENU
// ============================================================
function renderBurgerMenu() {
    const dropdown = document.getElementById('burgerDropdown');
    const loggedIn = isAdminLoggedIn();
    let html = '';

    if (loggedIn) {
        html += `
            <button data-action="addTool">➕ Add Tool</button>
            <button data-action="manageLogins">🔐 Manage Logins</button>
            <button data-action="manageUsers">👤 Manage Users</button>
            <div class="menu-divider"></div>
            <button data-action="logout">🚪 Logout</button>
        `;
    } else {
        html += `<button data-action="login">🔑 Admin Login</button>`;
    }

    dropdown.innerHTML = html;

    dropdown.querySelectorAll('button[data-action]').forEach(btn => {
        btn.addEventListener('click', function() {
            const action = this.dataset.action;
            document.getElementById('burgerDropdown').classList.remove('open');
            document.getElementById('burgerIcon').classList.remove('active');

            if (action === 'login') {
                document.getElementById('loginUsername').value = '';
                document.getElementById('loginPassword').value = '';
                document.getElementById('loginError').textContent = '';
                openModal('loginModal');
            } else if (action === 'addTool') {
                if (!isAdminLoggedIn()) { alert('Please login first.'); return; }
                document.getElementById('toolTitle').value = '';
                document.getElementById('toolUrl').value = '';
                document.getElementById('toolRequiresLogin').checked = false;
                document.getElementById('toolEditId').value = '';
                openModal('addToolModal');
            } else if (action === 'manageLogins') {
                if (!isAdminLoggedIn()) { alert('Please login first.'); return; }
                openManageLogins();
            } else if (action === 'manageUsers') {
                if (!isAdminLoggedIn()) { alert('Please login first.'); return; }
                openManageUsers();
            } else if (action === 'logout') {
                sessionStorage.clear();
                location.reload();
            }
        });
    });
}

// Burger icon toggle
document.getElementById('burgerIcon').addEventListener('click', function(e) {
    e.stopPropagation();
    this.classList.toggle('active');
    document.getElementById('burgerDropdown').classList.toggle('open');
});

document.addEventListener('click', function(e) {
    const menu = document.getElementById('burgerMenu');
    if (!menu.contains(e.target)) {
        document.getElementById('burgerIcon').classList.remove('active');
        document.getElementById('burgerDropdown').classList.remove('open');
    }
});

// ============================================================
// 7. LOGIN
// ============================================================
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorMsg = document.getElementById('loginError');

    if (!username || !password) {
        errorMsg.textContent = 'Please fill all fields.';
        return;
    }

    try {
        const snapshot = await db.collection('admin_users')
            .where('username', '==', username)
            .get();

        if (snapshot.empty) {
            errorMsg.textContent = 'Invalid credentials.';
            return;
        }

        const userDoc = snapshot.docs[0];
        const userData = userDoc.data();
        const hashedInput = await window.hashPassword(password);

        if (hashedInput !== userData.password) {
            errorMsg.textContent = 'Invalid credentials.';
            return;
        }

        sessionStorage.setItem('frank_tools_logged_in', 'true');
        sessionStorage.setItem('frank_tools_username', username);
        sessionStorage.setItem('frank_tools_isAdmin', userData.isAdmin ? 'true' : 'false');

        closeModal('loginModal');
        renderBurgerMenu();
        renderTools();
    } catch (err) {
        console.error(err);
        errorMsg.textContent = 'Login error: ' + err.message;
    }
});

// ============================================================
// 8. RENDER TOOLS
// ============================================================
async function renderTools() {
    const container = document.getElementById('toolsContainer');
    const emptyState = document.getElementById('emptyState');
    if (!container) return;

    try {
        const snapshot = await db.collection('tools').orderBy('createdAt', 'desc').get();
        const tools = [];
        snapshot.forEach(doc => tools.push({ id: doc.id, ...doc.data() }));
        container.innerHTML = '';
        const loggedIn = isAdminLoggedIn();

        if (tools.length === 0) {
            emptyState.style.display = 'flex';
            if (loggedIn) {
                const addBtn = document.createElement('button');
                addBtn.className = 'admin-add-btn';
                addBtn.textContent = '➕ Add Tool';
                addBtn.style.animation = 'fadeInUp 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards';
                addBtn.onclick = () => {
                    document.getElementById('toolTitle').value = '';
                    document.getElementById('toolUrl').value = '';
                    document.getElementById('toolRequiresLogin').checked = false;
                    document.getElementById('toolEditId').value = '';
                    openModal('addToolModal');
                };
                container.appendChild(addBtn);
            }
            return;
        }

        emptyState.style.display = 'none';

        tools.forEach((tool, index) => {
            const btn = document.createElement('button');
            btn.className = 'tool-btn';
            btn.textContent = '🔧 ' + tool.title;
            btn.dataset.id = tool.id;
            btn.style.animationDelay = (index * 0.06) + 's';
            btn.style.animation = 'fadeInUp 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards';

            btn.addEventListener('click', function() {
                const toolData = tools.find(t => t.id === this.dataset.id);
                if (toolData.requiresLogin) {
                    document.getElementById('toolLoginToolId').value = toolData.id;
                    document.getElementById('toolLoginTitle').textContent = '🔐 Login for ' + escapeHtml(toolData.title);
                    document.getElementById('toolLoginUsername').value = '';
                    document.getElementById('toolLoginPassword').value = '';
                    document.getElementById('toolLoginError').textContent = '';
                    openModal('toolLoginModal');
                } else {
                    openToolViewer(toolData.id);
                }
            });
            container.appendChild(btn);
        });

        if (loggedIn) {
            const addBtn = document.createElement('button');
            addBtn.className = 'admin-add-btn';
            addBtn.textContent = '➕ Add Tool';
            addBtn.style.animationDelay = (tools.length * 0.06) + 's';
            addBtn.style.animation = 'fadeInUp 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards';
            addBtn.onclick = () => {
                document.getElementById('toolTitle').value = '';
                document.getElementById('toolUrl').value = '';
                document.getElementById('toolRequiresLogin').checked = false;
                document.getElementById('toolEditId').value = '';
                openModal('addToolModal');
            };
            container.appendChild(addBtn);
        }
    } catch (err) {
        console.error('Error loading tools:', err);
        container.innerHTML = '<p style="color:#f66;">Failed to load tools.</p>';
    }
}

// ============================================================
// 9. TOOL VIEWER
// ============================================================
async function openToolViewer(toolId) {
    try {
        const doc = await db.collection('tools').doc(toolId).get();
        if (!doc.exists) return;
        const data = doc.data();
        document.getElementById('toolViewerTitle').textContent = '🔧 ' + escapeHtml(data.title);
        document.getElementById('toolIframe').src = data.url;
        openModal('toolViewerModal');
    } catch (err) {
        alert('Error loading tool: ' + err.message);
    }
}

document.getElementById('toolLoginSubmit').addEventListener('click', async function() {
    const username = document.getElementById('toolLoginUsername').value.trim();
    const password = document.getElementById('toolLoginPassword').value.trim();
    const toolId = document.getElementById('toolLoginToolId').value;
    const errorEl = document.getElementById('toolLoginError');

    if (!username || !password) {
        errorEl.textContent = 'Please enter username and password.';
        return;
    }

    try {
        const snapshot = await db.collection('login_pages')
            .where('toolId', '==', toolId)
            .where('username', '==', username)
            .get();

        if (snapshot.empty) {
            errorEl.textContent = 'Invalid credentials.';
            return;
        }

        const loginDoc = snapshot.docs[0];
        const loginData = loginDoc.data();
        const hashedInput = await window.hashPassword(password);

        if (hashedInput !== loginData.password) {
            errorEl.textContent = 'Invalid credentials.';
            return;
        }

        closeModal('toolLoginModal');
        openToolViewer(toolId);
    } catch (err) {
        console.error(err);
        errorEl.textContent = 'Login error. Try again.';
    }
});

document.getElementById('toolLoginPassword').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        document.getElementById('toolLoginSubmit').click();
    }
});

// ============================================================
// 10. ADD TOOL
// ============================================================
document.getElementById('addToolForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    if (!isAdminLoggedIn()) { alert('Please login first.'); return; }

    const title = document.getElementById('toolTitle').value.trim();
    const url = document.getElementById('toolUrl').value.trim();
    const requiresLogin = document.getElementById('toolRequiresLogin').checked;
    const editId = document.getElementById('toolEditId').value;

    if (!title || !url) {
        alert('Please fill in all fields.');
        return;
    }

    try {
        const data = {
            title,
            url,
            requiresLogin,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        if (editId) {
            await db.collection('tools').doc(editId).update(data);
        } else {
            data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
            await db.collection('tools').add(data);
        }
        closeModal('addToolModal');
        renderTools();
    } catch (err) {
        alert('Error saving tool: ' + err.message);
    }
});

// ============================================================
// 11. MANAGE LOGINS
// ============================================================
async function openManageLogins() {
    openModal('manageLoginsModal');
    const select = document.getElementById('loginToolSelect');
    select.innerHTML = '<option value="">Select a tool...</option>';
    try {
        const snapshot = await db.collection('tools').orderBy('title').get();
        snapshot.forEach(doc => {
            const data = doc.data();
            select.innerHTML += `<option value="${doc.id}">${escapeHtml(data.title)}</option>`;
        });
    } catch (err) { console.error(err); }
    await renderLoginList();
}

async function renderLoginList() {
    const container = document.getElementById('loginListContainer');
    if (!container) return;
    try {
        const snapshot = await db.collection('login_pages').orderBy('createdAt', 'desc').get();
        const logins = [];
        snapshot.forEach(doc => logins.push({ id: doc.id, ...doc.data() }));
        if (!logins.length) {
            container.innerHTML = '<p style="color:#888; font-size:0.8rem;">No login pages created.</p>';
            return;
        }
        container.innerHTML = logins.map(login => `
            <div class="item-card">
                <div class="info">
                    <strong>${escapeHtml(login.username)}</strong>
                    <span>for tool: ${escapeHtml(login.toolId)}</span>
                </div>
                <div class="actions">
                    <button data-action="deleteLogin" data-id="${login.id}" class="danger">🗑️</button>
                </div>
            </div>
        `).join('');

        container.querySelectorAll('[data-action="deleteLogin"]').forEach(btn => {
            btn.addEventListener('click', async function() {
                const id = this.dataset.id;
                if (!confirm('Delete this login?')) return;
                try {
                    await db.collection('login_pages').doc(id).delete();
                    await renderLoginList();
                } catch (err) {
                    alert('Error deleting login: ' + err.message);
                }
            });
        });
    } catch (err) {
        console.error(err);
        container.innerHTML = '<p style="color:#f66;">Failed to load logins.</p>';
    }
}

document.getElementById('addLoginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    if (!isAdminLoggedIn()) { alert('Please login first.'); return; }

    const toolId = document.getElementById('loginToolSelect').value;
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!toolId || !username || !password) {
        alert('Please fill in all fields.');
        return;
    }

    const hashed = await window.hashPassword(password);
    try {
        await db.collection('login_pages').add({
            toolId,
            username,
            password: hashed,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        closeModal('manageLoginsModal');
        openManageLogins();
    } catch (err) {
        alert('Error saving login: ' + err.message);
    }
});

// ============================================================
// 12. MANAGE USERS
// ============================================================
async function openManageUsers() {
    openModal('manageUsersModal');
    await renderUserList();
}

async function renderUserList() {
    const container = document.getElementById('userListContainer');
    if (!container) return;
    try {
        const snapshot = await db.collection('admin_users').orderBy('createdAt', 'desc').get();
        const users = [];
        snapshot.forEach(doc => users.push({ id: doc.id, ...doc.data() }));
        if (!users.length) {
            container.innerHTML = '<p style="color:#888; font-size:0.8rem;">No users yet.</p>';
            return;
        }
        container.innerHTML = users.map(u => `
            <div class="item-card">
                <div class="info">
                    <strong>${escapeHtml(u.username)}</strong>
                    ${u.isAdmin ? ' <span style="color:#ff0;">(Admin)</span>' : ''}
                </div>
                <div class="actions">
                    <button data-action="deleteUser" data-id="${u.id}" class="danger">🗑️</button>
                </div>
            </div>
        `).join('');

        container.querySelectorAll('[data-action="deleteUser"]').forEach(btn => {
            btn.addEventListener('click', async function() {
                const id = this.dataset.id;
                if (!confirm('Delete this user?')) return;
                try {
                    await db.collection('admin_users').doc(id).delete();
                    await renderUserList();
                } catch (err) {
                    alert('Error deleting user: ' + err.message);
                }
            });
        });
    } catch (err) {
        console.error(err);
        container.innerHTML = '<p style="color:#f66;">Failed to load users.</p>';
    }
}

document.getElementById('addUserForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    if (!isAdminLoggedIn()) { alert('Please login first.'); return; }

    const username = document.getElementById('userUsername').value.trim();
    const password = document.getElementById('userPassword').value.trim();
    const isAdmin = document.getElementById('userIsAdmin').checked;

    if (!username || !password) {
        alert('Please fill in all fields.');
        return;
    }

    try {
        const existing = await db.collection('admin_users').where('username', '==', username).get();
        if (!existing.empty) {
            alert('Username already exists.');
            return;
        }
        const hashed = await window.hashPassword(password);
        await db.collection('admin_users').add({
            username,
            password: hashed,
            isAdmin,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        closeModal('manageUsersModal');
        openManageUsers();
    } catch (err) {
        alert('Error saving user: ' + err.message);
    }
});

// ============================================================
// 13. MODAL CLOSE
// ============================================================
document.querySelectorAll('.modal-close[data-close]').forEach(el => {
    el.addEventListener('click', function() {
        closeModal(this.dataset.close);
    });
});

document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
        if (e.target === this) this.classList.remove('open');
    });
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.open').forEach(modal => {
            modal.classList.remove('open');
        });
        document.getElementById('burgerIcon').classList.remove('active');
        document.getElementById('burgerDropdown').classList.remove('open');
    }
});

// ============================================================
// 14. INITIALIZATION
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initializing FRANK TOOLS...');
    initBackground();
    initButtonGlow();
    renderBurgerMenu();
    renderTools();
    console.log('✅ Ready!');
});