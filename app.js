// Import database service
// Note: Make sure to load database.js before app.js in HTML

// Notification System - Reusable styled popups
window.showNotification = function(message, type = 'success', duration = 3000) {
    // Remove any existing notifications first
    const existing = document.querySelector('.custom-notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `custom-notification notification-${type}`;
    
    const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : type === 'warning' ? '⚠' : 'ℹ';
    const typeText = type === 'success' ? 'Success' : type === 'error' ? 'Error' : type === 'warning' ? 'Warning' : 'Info';
    
    notification.innerHTML = `
        <div class="notification-content">
            <div class="notification-icon">${icon}</div>
            <div class="notification-text">
                <div class="notification-title">${typeText}</div>
                <div class="notification-message">${message}</div>
            </div>
            <button class="notification-close">×</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', function() {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    });
    
    // Trigger animation
    setTimeout(() => notification.classList.add('show'), 10);
    
    // Auto remove
    if (duration > 0) {
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, duration);
    }
    
    return notification;
};

// Enhanced Confirm Dialog
window.showConfirmDialog = function(message, title = 'Confirm', onConfirm, onCancel) {
    // Remove any existing dialogs
    const existing = document.querySelector('.custom-confirm-dialog-overlay');
    if (existing) existing.remove();
    
    const dialog = document.createElement('div');
    dialog.className = 'custom-confirm-dialog-overlay';
    
    // Store callbacks
    const confirmCallback = onConfirm || (() => {});
    const cancelCallback = onCancel || (() => {});
    
    dialog.innerHTML = `
        <div class="custom-confirm-dialog">
            <div class="confirm-header">
                <h3>${title}</h3>
                <button class="confirm-close">×</button>
            </div>
            <div class="confirm-body">
                <p>${message}</p>
            </div>
            <div class="confirm-footer">
                <button class="confirm-btn confirm-yes">Yes</button>
                <button class="confirm-btn confirm-no">No</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(dialog);
    setTimeout(() => dialog.classList.add('show'), 10);
    
    const dialogBox = dialog.querySelector('.custom-confirm-dialog');
    const closeBtn = dialog.querySelector('.confirm-close');
    const yesBtn = dialog.querySelector('.confirm-yes');
    const noBtn = dialog.querySelector('.confirm-no');
    
    const closeDialog = function(callback) {
        dialog.classList.remove('show');
        setTimeout(() => {
            dialog.remove();
            if (callback) callback();
        }, 300);
    };
    
    // Close button
    closeBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        closeDialog(cancelCallback);
    });
    
    // Yes button
    yesBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        closeDialog(confirmCallback);
    });
    
    // No button
    noBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        closeDialog(cancelCallback);
    });
    
    // Close on overlay click
    dialog.addEventListener('click', function(e) {
        if (e.target === dialog) {
            closeDialog(cancelCallback);
        }
    });
    
    return dialog;
};

// Fixed Logout function - MUST be defined early so it's available when pages load
window.logout = function(type) {
    showConfirmDialog(
        'Are you sure you want to logout?',
        'Confirm Logout',
        function() {
            db.removeCurrentUser();
            showNotification('Logout successful!', 'success', 2000);
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 500);
        }
    );
};

// Wait for DOM to be ready before attaching event listeners
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

function initializeApp() {
    attachEventListeners();
}

function attachEventListeners() {
    // Only attach listeners if elements exist on current page
    const citizenRegisterForm = document.getElementById('citizenRegisterForm');
    const citizenLoginForm = document.getElementById('citizenLoginForm');
    const ngoRegisterForm = document.getElementById('ngoRegisterForm');
    const ngoLoginForm = document.getElementById('ngoLoginForm');
    const adminLoginForm = document.getElementById('adminLoginForm');
    const problemForm = document.getElementById('problemForm');

    if (citizenRegisterForm) {
        citizenRegisterForm.addEventListener('submit', handleCitizenRegister);
    }
    if (citizenLoginForm) {
        citizenLoginForm.addEventListener('submit', handleCitizenLogin);
    }
    if (ngoRegisterForm) {
        ngoRegisterForm.addEventListener('submit', handleNgoRegister);
    }
    if (ngoLoginForm) {
        ngoLoginForm.addEventListener('submit', handleNgoLogin);
    }
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', handleAdminLogin);
    }
    if (problemForm) {
        problemForm.addEventListener('submit', handleProblemSubmit);
    }

    // Initialize dashboards
    initDashboards();
}

// Show/Hide Modals
function showCitizenLogin() {
    closeAllModals();
    document.getElementById('citizenLoginModal').style.display = 'block';
}

function showCitizenRegister() {
    closeAllModals();
    document.getElementById('citizenRegisterModal').style.display = 'block';
}

function showNgoLogin() {
    closeAllModals();
    document.getElementById('ngoLoginModal').style.display = 'block';
}

function showNgoRegister() {
    closeAllModals();
    document.getElementById('ngoRegisterModal').style.display = 'block';
}

function showAdminLogin() {
    closeAllModals();
    document.getElementById('adminLoginModal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
}

// Citizen Registration
function handleCitizenRegister(e) {
    e.preventDefault();
    const users = db.getUsers();
    const username = document.getElementById('citizenRegUsername').value;
    
    if (users.citizens.find(c => c.username === username)) {
        showNotification('Username already exists! Please choose a different username.', 'error');
        return;
    }
    
    const email = document.getElementById('citizenRegEmail').value;
    const password = document.getElementById('citizenRegPassword').value;
    const phone = document.getElementById('citizenRegPhone').value;
    
    // Validation
    if (!username || !email || !password || !phone) {
        showNotification('Please fill in all fields!', 'error');
        return;
    }
    
    const newCitizen = {
        username: username,
        email: email,
        password: password,
        phone: phone
    };
    
    users.citizens.push(newCitizen);
    db.saveUsers(users);
    
    showNotification('Registration successful! Redirecting to login...', 'success');
    closeModal('citizenRegisterModal');
    setTimeout(() => {
        showCitizenLogin();
    }, 500);
}

// Citizen Login
function handleCitizenLogin(e) {
    e.preventDefault();
    const users = db.getUsers();
    const username = document.getElementById('citizenUsername').value;
    const password = document.getElementById('citizenPassword').value;
    
    if (!username || !password) {
        showNotification('Please enter both username and password!', 'error');
        return;
    }
    
    const citizen = users.citizens.find(c => c.username === username && c.password === password);
    
    if (citizen) {
        db.setCurrentUser({ ...citizen, type: 'citizen' });
        showNotification('Login successful! Welcome back!', 'success', 2000);
        setTimeout(() => {
            window.location.href = 'citizen-dashboard.html';
        }, 500);
    } else {
        showNotification('Invalid username or password! Please try again.', 'error');
    }
}

// NGO Registration
function handleNgoRegister(e) {
    e.preventDefault();
    const users = db.getUsers();
    const username = document.getElementById('ngoRegUsername').value;
    
    if (users.ngos.find(n => n.username === username)) {
        showNotification('Username already exists! Please choose a different username.', 'error');
        return;
    }
    
    const name = document.getElementById('ngoRegName').value;
    const email = document.getElementById('ngoRegEmail').value;
    const password = document.getElementById('ngoRegPassword').value;
    const phone = document.getElementById('ngoRegPhone').value;
    const address = document.getElementById('ngoRegAddress').value;
    const description = document.getElementById('ngoRegDescription').value;
    
    // Validation
    if (!name || !username || !email || !password || !phone || !address || !description) {
        showNotification('Please fill in all fields!', 'error');
        return;
    }
    
    const newNGO = {
        name: name,
        username: username,
        email: email,
        password: password,
        phone: phone,
        address: address,
        description: description,
        approved: false
    };
    
    users.ngos.push(newNGO);
    db.saveUsers(users);
    
    showNotification('Registration submitted successfully! Waiting for admin approval.', 'success');
    closeModal('ngoRegisterModal');
    setTimeout(() => {
        showNgoLogin();
    }, 500);
}

// NGO Login
function handleNgoLogin(e) {
    e.preventDefault();
    const users = db.getUsers();
    const username = document.getElementById('ngoUsername').value;
    const password = document.getElementById('ngoPassword').value;
    
    if (!username || !password) {
        showNotification('Please enter both username and password!', 'error');
        return;
    }
    
    const ngo = users.ngos.find(n => n.username === username && n.password === password);
    
    if (ngo) {
        if (!ngo.approved) {
            showNotification('Your registration is pending admin approval! Please wait for approval.', 'warning');
            return;
        }
        db.setCurrentUser({ ...ngo, type: 'ngo' });
        showNotification('Login successful! Welcome back, ' + ngo.name + '!', 'success', 2000);
        setTimeout(() => {
            window.location.href = 'ngo-dashboard.html';
        }, 500);
    } else {
        showNotification('Invalid username or password! Please try again.', 'error');
    }
}

// Admin Login
function handleAdminLogin(e) {
    e.preventDefault();
    const users = db.getUsers();
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    
    if (!username || !password) {
        showNotification('Please enter both username and password!', 'error');
        return;
    }
    
    const admin = users.admin.find(a => a.username === username && a.password === password);
    
    if (admin) {
        db.setCurrentUser({ ...admin, type: 'admin' });
        showNotification('Login successful! Welcome, Admin!', 'success', 2000);
        setTimeout(() => {
            window.location.href = 'admin-dashboard.html';
        }, 500);
    } else {
        showNotification('Invalid username or password! Please try again.', 'error');
    }
}

// Problem form handler
function handleProblemSubmit(e) {
    e.preventDefault();
    const currentUser = db.getCurrentUser();
    
    const title = document.getElementById('problemTitle').value;
    const description = document.getElementById('problemDescription').value;
    const category = document.getElementById('problemCategory').value;
    const priority = document.getElementById('problemPriority').value;
    const location = document.getElementById('problemLocation').value;
    const date = document.getElementById('problemDate').value;
    
    // Validation
    if (!title || !description || !category || !location || !date) {
        showNotification('Please fill in all required fields!', 'error');
        return;
    }
    
    const newProblem = {
        id: Date.now(),
        title: title,
        description: description,
        category: category,
        priority: priority,
        location: location,
        date: date,
        reportedBy: currentUser.username,
        status: 'pending',
        timestamp: new Date().toISOString()
    };
    
    db.addProblem(newProblem);
    
    showNotification('Problem reported successfully! Your issue has been submitted.', 'success');
    document.getElementById('problemForm').reset();
    if (typeof displayMyProblems === 'function') {
        displayMyProblems();
    }
}

// Initialize dashboards
function initDashboards() {
    // Citizen Dashboard
    if (window.location.pathname.includes('citizen-dashboard.html')) {
        const currentUser = db.getCurrentUser();
        
        if (!currentUser || currentUser.type !== 'citizen') {
            window.location.href = 'index.html';
            return;
        }
        
        function displayMyProblems() {
            const problems = db.getProblems();
            const myProblems = problems.filter(p => p.reportedBy === currentUser.username);
            const container = document.getElementById('myProblemsList');
            
            if (!container) return;
            
            if (myProblems.length === 0) {
                container.innerHTML = '<div class="empty-state"><p>No problems reported yet</p></div>';
                return;
            }
            
            container.innerHTML = myProblems.reverse().map(problem => {
                const progress = db.getProblemProgress(problem.id);
                const workDone = progress?.workDone || 0;
                const isCompleted = progress?.isCompleted || false;
                const ngoUsername = progress?.ngoUsername || problem.assignedTo;
                
                return `
                <div class="problem-card ${isCompleted ? 'completed' : ''}">
                    <div class="problem-header">
                        <span class="problem-title">${problem.title}</span>
                        <span class="problem-category">${problem.category}</span>
                        ${problem.priority ? `<span class="priority-badge priority-${problem.priority}">${problem.priority.toUpperCase()}</span>` : ''}
                        ${isCompleted ? '<span class="selection-badge completed-badge">✓ Completed</span>' : ''}
                    </div>
                    <p class="problem-description">${problem.description}</p>
                    <div class="problem-meta">
                        <span>📍 ${problem.location}</span>
                        <span>📅 ${new Date(problem.date).toLocaleDateString()}</span>
                        <span class="status-badge status-${problem.status}">${problem.status}</span>
                        ${ngoUsername ? '<span>🤝 Assigned to: ' + ngoUsername + '</span>' : '<span>⏳ Not yet assigned</span>'}
                    </div>
                    ${ngoUsername && progress ? `
                        <div class="progress-section">
                            <label class="progress-label">Work Progress: ${workDone}%</label>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${workDone}%"></div>
                            </div>
                            ${isCompleted && progress.completionDate ? `
                                <div class="completion-info">
                                    <span>✓ Completed on ${new Date(progress.completionDate).toLocaleDateString()}</span>
                                </div>
                            ` : ''}
                        </div>
                    ` : ''}
                </div>
            `;
            }).join('');
        }
        
        window.displayMyProblems = displayMyProblems;
        displayMyProblems();
    }
    
    // NGO Dashboard
    if (window.location.pathname.includes('ngo-dashboard.html')) {
        const currentUser = db.getCurrentUser();
        
        if (!currentUser || currentUser.type !== 'ngo') {
            window.location.href = 'index.html';
            return;
        }
        
        const ngoNameEl = document.getElementById('ngoName');
        const approvalStatusEl = document.getElementById('approvalStatus');
        const ngoInfoEl = document.getElementById('ngoInfo');
        
        if (ngoNameEl) ngoNameEl.textContent = currentUser.name;
        
        if (approvalStatusEl && currentUser.approved) {
            approvalStatusEl.className = 'status-badge status-approved';
            approvalStatusEl.textContent = '✓ Approved';
        }
        
        if (ngoInfoEl) ngoInfoEl.textContent = currentUser.description;
        
        // NGO dashboard now uses inline scripts for problem display and selection
        // The display functionality is handled in ngo-dashboard.html
    }
    
    // Admin Dashboard
    if (window.location.pathname.includes('admin-dashboard.html')) {
        const currentUser = db.getCurrentUser();
        
        if (!currentUser || currentUser.type !== 'admin') {
            window.location.href = 'index.html';
            return;
        }
        
        function switchTab(tab) {
            document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            
            event.target.classList.add('active');
            document.getElementById(tab + 'Tab').classList.add('active');
            
            if (tab === 'problems') {
                displayProblems();
            } else if (tab === 'statistics') {
                displayStatistics();
            } else if (tab === 'ngos') {
                // Reset to pending tab when switching to NGO tab
                const pendingTab = document.querySelector('.ngo-tab-btn');
                if (pendingTab) {
                    pendingTab.classList.add('active');
                    document.querySelectorAll('.ngo-tab-btn').forEach(btn => {
                        if (btn !== pendingTab) btn.classList.remove('active');
                    });
                    document.querySelectorAll('.ngo-tab-content').forEach(content => content.classList.remove('active'));
                    document.getElementById('pendingNGOSection').classList.add('active');
                }
                displayNGORequests();
                displayApprovedNGOs();
            }
        }
        
        window.switchTab = switchTab;
        
        function displayProblems() {
            const problems = db.getProblems();
            const container = document.getElementById('problemsList');
            
            if (problems.length === 0) {
                container.innerHTML = '<div class="empty-state"><p>No problems reported yet</p></div>';
                return;
            }
            
            container.innerHTML = problems.reverse().map(problem => `
                <div class="problem-card">
                    <div class="problem-header">
                        <span class="problem-title">${problem.title}</span>
                        <span class="problem-category">${problem.category}</span>
                        ${problem.priority ? `<span class="priority-badge priority-${problem.priority}">${problem.priority.toUpperCase()}</span>` : ''}
                    </div>
                    <p class="problem-description">${problem.description}</p>
                    <div class="problem-meta">
                        <span>📍 ${problem.location}</span>
                        <span>📅 ${new Date(problem.date).toLocaleDateString()}</span>
                        <span>👤 ${problem.reportedBy}</span>
                        <span class="status-badge status-${problem.status}">${problem.status}</span>
                    </div>
                    <div class="problem-actions">
                        <select class="status-select" onchange="updateProblemStatus(${problem.id}, this.value)">
                            <option value="pending" ${problem.status === 'pending' ? 'selected' : ''}>Pending</option>
                            <option value="in_progress" ${problem.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
                            <option value="solved" ${problem.status === 'solved' ? 'selected' : ''}>Solved</option>
                        </select>
                        <select class="assign-select" onchange="assignProblem(${problem.id}, this.value)" ${problem.assignedTo ? 'disabled' : ''}>
                            <option value="">Assign to NGO</option>
                            ${db.getUsers().ngos.filter(n => n.approved).map(ngo => `
                                <option value="${ngo.username}" ${problem.assignedTo === ngo.username ? 'selected' : ''}>${ngo.name}</option>
                            `).join('')}
                        </select>
                        <button class="delete-btn" onclick="deleteProblem(${problem.id})">Delete</button>
                    </div>
                </div>
            `).join('');
        }
        
        function displayStatistics() {
            const stats = db.getStatistics();
            const container = document.getElementById('statisticsList');
            
            container.innerHTML = `
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">📊</div>
                        <div class="stat-number">${stats.totalProblems}</div>
                        <div class="stat-label">Total Problems</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">✅</div>
                        <div class="stat-number">${stats.solvedProblems}</div>
                        <div class="stat-label">Solved</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">⏳</div>
                        <div class="stat-number">${stats.pendingProblems}</div>
                        <div class="stat-label">Pending</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🔧</div>
                        <div class="stat-number">${stats.inProgressProblems}</div>
                        <div class="stat-label">In Progress</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🤝</div>
                        <div class="stat-number">${stats.totalNGOs}</div>
                        <div class="stat-label">Active NGOs</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">📋</div>
                        <div class="stat-number">${stats.activeAssignments}</div>
                        <div class="stat-label">Active Assignments</div>
                    </div>
                </div>
            `;
        }
        
        window.switchNGOTab = function(tab) {
            document.querySelectorAll('.ngo-tab-btn').forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');
            
            document.querySelectorAll('.ngo-tab-content').forEach(content => content.classList.remove('active'));
            
            if (tab === 'pending') {
                document.getElementById('pendingNGOSection').classList.add('active');
                displayNGORequests();
            } else {
                document.getElementById('approvedNGOSection').classList.add('active');
                displayApprovedNGOs();
            }
        };

        function displayNGORequests() {
            const users = db.getUsers();
            const pendingNGOs = users.ngos.filter(ngo => !ngo.approved);
            const container = document.getElementById('ngosList');
            
            if (pendingNGOs.length === 0) {
                container.innerHTML = '<div class="empty-state"><p>No pending NGO registrations</p></div>';
                return;
            }
            
            container.innerHTML = pendingNGOs.map(ngo => `
                <div class="problem-card">
                    <div class="problem-header">
                        <span class="problem-title">${ngo.name}</span>
                        <span class="problem-category">NGO Registration</span>
                        <span class="status-badge status-pending">Pending</span>
                    </div>
                    <p class="problem-description"><strong>Description:</strong> ${ngo.description}</p>
                    <div class="problem-meta">
                        <span>📧 ${ngo.email}</span>
                        <span>📞 ${ngo.phone}</span>
                        <span>👤 ${ngo.username}</span>
                    </div>
                    <div style="margin-top: 12px; color: #666;">
                        <strong>Address:</strong> ${ngo.address}
                    </div>
                    <div class="problem-actions">
                        <button class="approve-btn" onclick="approveNGO('${ngo.username}')">Approve</button>
                        <button class="reject-btn" onclick="rejectNGO('${ngo.username}')">Reject</button>
                    </div>
                </div>
            `).join('');
        }

        function displayApprovedNGOs() {
            const users = db.getUsers();
            const approvedNGOs = users.ngos.filter(ngo => ngo.approved);
            const container = document.getElementById('approvedNGOsList');
            
            if (approvedNGOs.length === 0) {
                container.innerHTML = '<div class="empty-state"><p>No approved NGOs yet</p></div>';
                return;
            }
            
            container.innerHTML = approvedNGOs.map(ngo => `
                <div class="problem-card">
                    <div class="problem-header">
                        <span class="problem-title">${ngo.name}</span>
                        <span class="problem-category">NGO</span>
                        <span class="status-badge status-approved">✓ Approved</span>
                    </div>
                    <p class="problem-description"><strong>Description:</strong> ${ngo.description}</p>
                    <div class="problem-meta">
                        <span>📧 ${ngo.email}</span>
                        <span>📞 ${ngo.phone}</span>
                        <span>👤 ${ngo.username}</span>
                    </div>
                    <div style="margin-top: 12px; color: #666;">
                        <strong>Address:</strong> ${ngo.address}
                    </div>
                </div>
            `).join('');
        }
        
        window.approveNGO = function(username) {
            showConfirmDialog(
                'Approve this NGO registration?',
                'Approve NGO',
                function() {
                    const users = db.getUsers();
                    const ngo = users.ngos.find(n => n.username === username);
                    if (ngo) {
                        ngo.approved = true;
                        db.saveUsers(users);
                        showNotification('NGO approved successfully!', 'success');
                        displayNGORequests();
                        displayApprovedNGOs();
                    }
                }
            );
        };
        
        window.rejectNGO = function(username) {
            showConfirmDialog(
                'Reject this NGO registration? This action cannot be undone.',
                'Reject NGO',
                function() {
                    const users = db.getUsers();
                    users.ngos = users.ngos.filter(n => n.username !== username);
                    db.saveUsers(users);
                    showNotification('NGO registration rejected.', 'warning');
                    displayNGORequests();
                }
            );
        };
        
        window.updateProblemStatus = function(problemId, status) {
            showConfirmDialog(
                `Update problem status to "${status.replace('_', ' ')}"?`,
                'Update Status',
                function() {
                    db.updateProblemStatus(problemId, status);
                    showNotification('Problem status updated to ' + status.replace('_', ' ') + '!', 'success');
                    displayProblems();
                }
            );
        };
        
        window.assignProblem = function(problemId, ngoUsername) {
            if (ngoUsername) {
                showConfirmDialog(
                    `Assign this problem to ${ngoUsername}?`,
                    'Assign Problem',
                    function() {
                        db.assignProblemToNGO(problemId, ngoUsername);
                        const problems = db.getProblems();
                        const problem = problems.find(p => p.id === problemId);
                        if (problem) {
                            problem.assignedTo = ngoUsername;
                            problem.status = 'in_progress';
                            db.saveProblems(problems);
                            showNotification('Problem assigned to ' + ngoUsername + '!', 'success');
                        }
                        displayProblems();
                    }
                );
            }
        };
        
        window.deleteProblem = function(problemId) {
            showConfirmDialog(
                'Delete this problem report? This action cannot be undone.',
                'Delete Problem',
                function() {
                    db.deleteProblem(problemId);
                    showNotification('Problem deleted successfully!', 'success');
                    displayProblems();
                }
            );
        };
    
        // Display default tab
        displayProblems();
        
        // Initialize NGO tabs display
        window.displayApprovedNGOs = displayApprovedNGOs;
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
};
