// Main Application Controller
let currentPage = 'dashboard';
let isLoading = false;

document.addEventListener('DOMContentLoaded', function() {
    // Navigation handling
    const navLinks = document.querySelectorAll('.sidebar-nav a[data-page]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.dataset.page;
            if (page && page !== currentPage && !isLoading) {
                navigateTo(page);
            }
        });
    });
    
    // Toggle sidebar for mobile
    const toggleBtn = document.getElementById('toggleSidebar');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
            document.getElementById('sidebar').classList.toggle('open');
        });
    }
    
    // Close sidebar on outside click (mobile)
    document.addEventListener('click', function(e) {
        const sidebar = document.getElementById('sidebar');
        const toggle = document.getElementById('toggleSidebar');
        if (window.innerWidth <= 768 && 
            sidebar && !sidebar.contains(e.target) && 
            toggle && !toggle.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    });

    // Handle initial page load
    const user = getUser();
    if (user) {
        // Update UI based on user role
        if (typeof updateUIForUser === 'function') {
            updateUIForUser(user);
        }
        // Load dashboard by default
        navigateTo('dashboard');
    }
});

/**
 * Navigate to a specific page
 * @param {string} page - The page identifier
 */
async function navigateTo(page) {
    if (isLoading) return;
    isLoading = true;
    
    try {
        // Get current user
        const user = getUser();
        
        // Check if page is accessible based on role
        if (!user) {
            showAccessDenied('Please login to access this page.');
            isLoading = false;
            return;
        }

        // Role-based access control
        if (page === 'report' && user.role !== 'Invigilator') {
            showAccessDenied('This feature is only available to Invigilators.');
            isLoading = false;
            return;
        }
        
        if ((page === 'students' || page === 'audit' || page === 'invigilators') && user.role !== 'Admin') {
            showAccessDenied('This feature is only available to Administrators.');
            isLoading = false;
            return;
        }
        
        // Update active nav link
        document.querySelectorAll('.sidebar-nav a').forEach(link => {
            link.classList.remove('active');
        });
        const activeLink = document.querySelector(`.sidebar-nav a[data-page="${page}"]`);
        if (activeLink) activeLink.classList.add('active');
        
        // Update page title
        const titles = {
            'dashboard': 'Dashboard',
            'students': 'Student Management',
            'examinations': 'Examination Management',
            'report': 'Report Malpractice',
            'cases': 'Suspected Cases',
            'audit': 'Audit Log',
            'invigilators': 'Invigilator Management'
        };
        const titleEl = document.getElementById('pageTitle');
        if (titleEl) {
            titleEl.textContent = titles[page] || 'Page';
        }
        
        // Close sidebar on mobile
        if (window.innerWidth <= 768) {
            const sidebar = document.getElementById('sidebar');
            if (sidebar) sidebar.classList.remove('open');
        }
        
        // Show loading
        showLoading();
        
        // Load page content
        switch(page) {
            case 'dashboard':
                await loadDashboard();
                break;
            case 'students':
                await loadStudents();
                break;
            case 'examinations':
                await loadExaminations();
                break;
            case 'report':
                await loadReportPage();
                break;
            case 'cases':
                await loadCases();
                break;
            case 'audit':
                await loadAuditLog();
                break;
            case 'invigilators':
                await loadInvigilators();
                break;
            default:
                await loadDashboard();
        }
        currentPage = page;
    } catch (error) {
        console.error('Navigation error:', error);
        const content = document.getElementById('content');
        if (content) {
            content.innerHTML = `
                <div style="text-align: center; padding: 40px 20px;">
                    <p class="error-message">Failed to load page: ${error.message}</p>
                    <button class="btn btn-primary" onclick="navigateTo('dashboard')" style="margin-top: 20px;">
                        Return to Dashboard
                    </button>
                </div>
            `;
        }
    } finally {
        isLoading = false;
    }
}

/**
 * Show access denied message
 * @param {string} message - The access denied message
 */
function showAccessDenied(message = 'You do not have permission to access this page.') {
    const content = document.getElementById('content');
    if (content) {
        content.innerHTML = `
            <div style="text-align: center; padding: 60px 20px;">
                <div style="font-size: 48px; margin-bottom: 20px;">🔒</div>
                <h2 style="color: var(--text-muted);">Access Denied</h2>
                <p style="color: var(--text-muted);">${message}</p>
                <button class="btn btn-primary" onclick="navigateTo('dashboard')" style="margin-top: 20px;">
                    Return to Dashboard
                </button>
            </div>
        `;
    }
}

/**
 * Show loading indicator in content area
 */
function showLoading() {
    const content = document.getElementById('content');
    if (content) {
        content.innerHTML = `
            <div style="display: flex; justify-content: center; align-items: center; min-height: 300px;">
                <div class="spinner"></div>
            </div>
        `;
    }
}

/**
 * Refresh the current page
 */
function refreshPage() {
    if (currentPage) {
        navigateTo(currentPage);
    }
}

/**
 * Handle global errors
 */
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    if (e.reason && e.reason.message) {
        showToast('Error: ' + e.reason.message, 'error');
    } else {
        showToast('An unexpected error occurred. Please try again.', 'error');
    }
});

/**
 * Handle online/offline status
 */
window.addEventListener('online', function() {
    showToast('Back online!', 'success');
    refreshPage();
});

window.addEventListener('offline', function() {
    showToast('You are offline. Please check your connection.', 'error');
});

/**
 * Keyboard shortcuts
 */
document.addEventListener('keydown', function(e) {
    // Ctrl+Shift+L - Logout
    if (e.ctrlKey && e.shiftKey && e.key === 'L') {
        e.preventDefault();
        if (confirm('Are you sure you want to logout?')) {
            logout();
        }
    }
    
    // Ctrl+Shift+R - Refresh page
    if (e.ctrlKey && e.shiftKey && e.key === 'R') {
        e.preventDefault();
        refreshPage();
    }
    
    // Escape - Close modals
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(modal => {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
});

/**
 * Prevent accidental page refresh on form submission
 */
document.addEventListener('submit', function(e) {
    // Allow forms with method="GET" or specific classes to submit normally
    if (!e.target.classList.contains('no-prevent')) {
        e.preventDefault();
    }
});

/**
 * Handle browser back/forward navigation
 */
window.addEventListener('popstate', function(e) {
    if (e.state && e.state.page) {
        navigateTo(e.state.page);
    }
});

// Export functions for use in other files
window.navigateTo = navigateTo;
window.refreshPage = refreshPage;
window.showAccessDenied = showAccessDenied;
window.showLoading = showLoading;