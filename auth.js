// Authentication Functions
async function login(username, password) {
    try {
        showLoading();
        
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Login failed');
        }

        const data = await response.json();
        
        // Clear any existing data first
        localStorage.clear();
        
        setToken(data.token);
        setUser(data.user);
        
        // Update UI immediately
        updateUIForUser(data.user);
        
        // FORCE SHOW REPORT MALPRACTICE - CRITICAL FIX
        setTimeout(function() {
            if (typeof forceShowReportMalpractice === 'function') {
                forceShowReportMalpractice();
            } else {
                console.log('⚠️ forceShowReportMalpractice not available, applying manual fix...');
                // Manual fix
                if (data.user.role === 'Invigilator') {
                    document.body.classList.add('role-invigilator');
                    document.querySelectorAll('.invigilator-only').forEach(el => {
                        el.style.display = 'list-item';
                        el.style.listStyle = 'none';
                        el.style.padding = '0 15px';
                        el.style.margin = '2px 0';
                    });
                    document.querySelectorAll('.admin-only').forEach(el => {
                        el.style.display = 'none';
                    });
                }
            }
        }, 200);
        
        // Show main app
        const loginPage = document.getElementById('loginPage');
        const mainApp = document.getElementById('mainApp');
        if (loginPage) loginPage.style.display = 'none';
        if (mainApp) mainApp.style.display = 'block';
        showPage('mainApp');
        
        // Navigate to dashboard
        await navigateTo('dashboard');
        
        showToast(`Welcome ${data.user.fullName}!`, 'success');
        
        return { success: true, user: data.user };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, error: error.message };
    }
}

function logout() {
    // Clear all localStorage
    localStorage.clear();
    
    // Remove role class from body
    document.body.classList.remove('role-admin', 'role-invigilator');
    
    // Reset UI
    const mainApp = document.getElementById('mainApp');
    const loginPage = document.getElementById('loginPage');
    
    if (mainApp) mainApp.style.display = 'none';
    if (loginPage) {
        loginPage.style.display = 'flex';
        showPage('loginPage');
    }
    
    // Reset form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.reset();
    
    const loginError = document.getElementById('loginError');
    if (loginError) loginError.style.display = 'none';
    
    // Clear any content
    const content = document.getElementById('content');
    if (content) content.innerHTML = '';
    
    // Remove any modals
    document.querySelectorAll('.modal-overlay').forEach(m => {
        m.classList.remove('active');
    });
    
    // Reset current page
    currentPage = 'dashboard';
    
    showToast('Logged out successfully');
}

function updateUIForUser(user) {
    if (!user) return;
    
    console.log('🔄 Updating UI for user:', user.username, 'Role:', user.role);
    
    // Update user badge
    const userBadge = document.getElementById('currentUser');
    if (userBadge) {
        userBadge.textContent = `${user.fullName} (${user.role})`;
    }
    
    const userInfo = document.getElementById('userInfo');
    if (userInfo) {
        const span = userInfo.querySelector('span');
        if (span) span.textContent = user.fullName;
    }
    
    // Remove all role classes first
    document.body.classList.remove('role-admin', 'role-invigilator');
    
    // Add the appropriate role class
    if (user.role === 'Admin') {
        document.body.classList.add('role-admin');
        console.log('✅ Admin role applied - showing admin menu items');
    } else if (user.role === 'Invigilator') {
        document.body.classList.add('role-invigilator');
        console.log('✅ Invigilator role applied - showing invigilator menu items');
    }
    
    // Log the current body classes for debugging
    console.log('📋 Body classes:', document.body.className);
    
    // Force visibility using direct style manipulation
    const adminItems = document.querySelectorAll('.admin-only');
    const invigilatorItems = document.querySelectorAll('.invigilator-only');
    
    console.log('📋 Admin items found:', adminItems.length);
    console.log('📋 Invigilator items found:', invigilatorItems.length);
    
    if (user.role === 'Admin') {
        adminItems.forEach(el => {
            el.style.display = 'list-item';
            el.style.listStyle = 'none';
        });
        invigilatorItems.forEach(el => {
            el.style.display = 'none';
        });
        console.log('✅ Admin items shown, invigilator items hidden');
    } else if (user.role === 'Invigilator') {
        adminItems.forEach(el => {
            el.style.display = 'none';
        });
        invigilatorItems.forEach(el => {
            el.style.display = 'list-item';
            el.style.listStyle = 'none';
            el.style.padding = '0 15px';
            el.style.margin = '2px 0';
        });
        console.log('✅ Invigilator items shown, admin items hidden');
    }
    
    // Check if Report Malpractice is visible
    const reportLink = document.querySelector('.invigilator-only a[data-page="report"]');
    if (reportLink) {
        console.log('🚨 Report Malpractice link found:', reportLink);
        console.log('   Display style:', window.getComputedStyle(reportLink.parentElement).display);
    } else {
        console.log('❌ Report Malpractice link NOT found in DOM');
    }
}

// Force show Report Malpractice for Invigilators
function forceShowReportMalpractice() {
    console.log('🔧 Force showing Report Malpractice...');
    
    const user = getUser();
    if (!user) {
        console.log('❌ No user found');
        return;
    }
    
    console.log('👤 Current user role:', user.role);
    
    // Find all invigilator-only items
    const invigilatorItems = document.querySelectorAll('.invigilator-only');
    console.log('📋 Found', invigilatorItems.length, 'invigilator-only items');
    
    // Find all admin-only items
    const adminItems = document.querySelectorAll('.admin-only');
    console.log('📋 Found', adminItems.length, 'admin-only items');
    
    if (user.role === 'Invigilator') {
        // Show invigilator items
        invigilatorItems.forEach(el => {
            el.style.display = 'list-item';
            el.style.listStyle = 'none';
            el.style.padding = '0 15px';
            el.style.margin = '2px 0';
            console.log('✅ Showing invigilator item:', el);
        });
        
        // Hide admin items
        adminItems.forEach(el => {
            el.style.display = 'none';
            console.log('✅ Hiding admin item:', el);
        });
        
        // Add role class to body
        document.body.classList.add('role-invigilator');
        document.body.classList.remove('role-admin');
        
        console.log('✅ Invigilator mode activated');
    } else if (user.role === 'Admin') {
        // Show admin items
        adminItems.forEach(el => {
            el.style.display = 'list-item';
            el.style.listStyle = 'none';
            el.style.padding = '0 15px';
            el.style.margin = '2px 0';
        });
        
        // Hide invigilator items
        invigilatorItems.forEach(el => {
            el.style.display = 'none';
        });
        
        document.body.classList.add('role-admin');
        document.body.classList.remove('role-invigilator');
        
        console.log('✅ Admin mode activated');
    }
    
    // Check if Report Malpractice is now visible
    const reportLink = document.querySelector('.invigilator-only a[data-page="report"]');
    if (reportLink) {
        const parent = reportLink.parentElement;
        console.log('🚨 Report Malpractice visibility:', window.getComputedStyle(parent).display);
        if (window.getComputedStyle(parent).display !== 'none') {
            console.log('✅ Report Malpractice is VISIBLE!');
        } else {
            console.log('❌ Report Malpractice is still HIDDEN');
            // Force it to show
            parent.style.display = 'list-item';
            parent.style.listStyle = 'none';
            parent.style.padding = '0 15px';
            parent.style.margin = '2px 0';
            console.log('✅ Force showed Report Malpractice');
        }
    } else {
        console.log('❌ Report Malpractice link not found in DOM');
    }
}

// Make it globally available
window.forceShowReportMalpractice = forceShowReportMalpractice;

// Login Form Handler
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value.trim();
            const errorEl = document.getElementById('loginError');
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Logging in...';
            }
            
            if (errorEl) errorEl.style.display = 'none';
            
            if (!username || !password) {
                if (errorEl) {
                    errorEl.textContent = 'Please enter both username and password';
                    errorEl.style.display = 'block';
                }
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Login';
                }
                return;
            }
            
            const result = await login(username, password);
            
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Login';
            }
            
            if (!result.success && errorEl) {
                errorEl.textContent = result.error || 'Login failed. Please try again.';
                errorEl.style.display = 'block';
            }
        });
    }

    // Logout Handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                logout();
            }
        });
    }

    // Check if already logged in
    if (isAuthenticated()) {
        const user = getUser();
        if (user) {
            updateUIForUser(user);
            setTimeout(forceShowReportMalpractice, 100);
            const loginPage = document.getElementById('loginPage');
            const mainApp = document.getElementById('mainApp');
            if (loginPage) loginPage.style.display = 'none';
            if (mainApp) mainApp.style.display = 'block';
            showPage('mainApp');
            navigateTo('dashboard');
        } else {
            localStorage.clear();
            showPage('loginPage');
        }
    } else {
        const loginPage = document.getElementById('loginPage');
        const mainApp = document.getElementById('mainApp');
        if (loginPage) loginPage.style.display = 'flex';
        if (mainApp) mainApp.style.display = 'none';
        showPage('loginPage');
    }
    
    // Demo credentials hint
    const footer = document.querySelector('.login-footer small');
    if (footer) {
        footer.textContent = 'Demo: admin/admin123 | invigilator/invig123 | invigilator2/invig123';
    }
});