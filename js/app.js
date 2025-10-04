// DOM Elements
const domElements = {
    authButtons: document.getElementById('authButtons'),
    userDropdown: document.getElementById('userDropdown'),
    accountsLink: document.getElementById('accountsLink'),
    mobileMenu: document.getElementById('mobileMenu'),
    mobileMenuButton: document.getElementById('mobileMenuButton'),
    menuIcon: document.getElementById('menuIcon'),
    backdrop: document.getElementById('backdrop'),
    mobileSignOutButton: document.getElementById('mobileSignOutButton'),
    profileLink: document.getElementById('profileLink'),
    mobileUserInfo: document.getElementById('mobileUserInfo'),
    mobileSignInButtons: document.getElementById('mobileSignInButtons'),
    userMenuButton: document.getElementById('userMenuButton'),
    dropdownChevron: document.getElementById('dropdownChevron'),
    mobileUserAvatar: document.getElementById('mobileUserAvatar'),
    mobileUserName: document.getElementById('mobileUserName')
};

// Initialize the application
function initApp() {
    // Initialize mobile menu
    initMobileMenu();
    
    // Initialize event listeners
    initEventListeners();
    
    // Update UI based on auth state
    updateNavigationAvatar();
    
    // Initialize Lucide icons
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

// Initialize event listeners
function initEventListeners() {
    // Mobile menu button
    if (domElements.mobileMenuButton) {
        domElements.mobileMenuButton.addEventListener('click', toggleMobileMenu);
    }
    
    // Sign out buttons
    document.addEventListener('click', async (e) => {
        if (e.target.closest('#signOutButton') || e.target.closest('#mobileSignOutButton')) {
            e.preventDefault();
            await handleSignOut();
        }
    });
    
    // User dropdown
    document.addEventListener('click', handleUserDropdown);
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        const dropdowns = document.querySelectorAll('.dropdown-content');
        dropdowns.forEach(dropdown => {
            if (!dropdown.contains(e.target) && !e.target.matches('.dropbtn')) {
                dropdown.classList.add('hidden');
            }
        });
    });
    
    // Close dropdowns with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const dropdowns = document.querySelectorAll('.dropdown-content');
            dropdowns.forEach(dropdown => {
                dropdown.classList.add('hidden');
            });
            
            if (domElements.dropdownChevron) {
                domElements.dropdownChevron.classList.remove('rotate-180');
            }
            
            if (domElements.userMenuButton) {
                domElements.userMenuButton.setAttribute('aria-expanded', 'false');
            }
        }
    });
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            e.preventDefault();
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Function to update user info in the navigation
async function updateNavigationAvatar() {
    try {
        // First check for a valid session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        // If there's no session, show public UI and return early
        if (sessionError || !session) {
            console.log('No active session, showing public UI');
            showPublicUI();
            return;
        }
        
        // If we have a session, get the user
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
            const avatarUrl = user?.user_metadata?.avatar_url;
            const fullName = user?.user_metadata?.full_name || 'User';
            
            // Show authenticated UI
            showAuthenticatedUI();
            
            // Update mobile user info
            if (domElements.mobileUserAvatar) {
                domElements.mobileUserAvatar.innerHTML = avatarUrl ? 
                    `<img src="${avatarUrl}?t=${new Date().getTime()}" alt="${fullName}" class="w-8 h-8 rounded-full">` :
                    `<i data-lucide="user" class="w-5 h-5 text-primary"></i>`;
            }
            
            if (domElements.mobileUserName) {
                domElements.mobileUserName.textContent = fullName;
            }
            
            // Update avatar in dropdown
            const avatarContainers = document.querySelectorAll('.nav-avatar');
            avatarContainers.forEach(container => {
                if (avatarUrl) {
                    container.innerHTML = `
                        <img src="${avatarUrl}?t=${new Date().getTime()}" 
                             alt="Profile" 
                             class="w-full h-full object-cover rounded-full">
                    `;
                } else {
                    container.innerHTML = `
                        <i data-lucide="user" class="w-5 h-5"></i>
                    `;
                }
            });
            
            // Update user name in dropdown
            const userNameElements = document.querySelectorAll('.user-name');
            userNameElements.forEach(element => {
                element.textContent = fullName;
            });
        } else {
            showPublicUI();
        }
    } catch (error) {
        console.error('Error updating navigation avatar:', error);
        showPublicUI();
    } finally {
        // Refresh Lucide icons
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }
}

// Function to show public UI (not logged in)
function showPublicUI() {
    console.log('Showing public UI');
    if (domElements.authButtons) {
        domElements.authButtons.classList.remove('hidden', 'opacity-50', 'pointer-events-none');
    }
    if (domElements.userDropdown) domElements.userDropdown.classList.add('hidden');
    if (domElements.mobileUserInfo) domElements.mobileUserInfo.classList.add('hidden');
    if (domElements.mobileSignInButtons) domElements.mobileSignInButtons.classList.remove('hidden');
    if (domElements.accountsLink) domElements.accountsLink.classList.add('hidden');
    if (domElements.profileLink) domElements.profileLink.classList.add('hidden');
}

// Function to show authenticated UI (logged in)
function showAuthenticatedUI() {
    console.log('Showing authenticated UI');
    if (domElements.authButtons) domElements.authButtons.classList.add('hidden');
    if (domElements.userDropdown) domElements.userDropdown.classList.remove('hidden');
    if (domElements.mobileUserInfo) domElements.mobileUserInfo.classList.remove('hidden');
    if (domElements.mobileSignInButtons) domElements.mobileSignInButtons.classList.add('hidden');
    if (domElements.accountsLink) domElements.accountsLink.classList.remove('hidden');
    if (domElements.profileLink) domElements.profileLink.classList.remove('hidden');
}

// Function to handle user sign out
async function handleSignOut() {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        
        // Redirect to login page
        window.location.href = 'login.html';
    } catch (error) {
        console.error('Error signing out:', error);
    }
}

// Handle user dropdown menu
function handleUserDropdown(event) {
    if (!domElements.userMenuButton || !domElements.userDropdown || !domElements.dropdownChevron) return;
    
    // Toggle dropdown when clicking the user menu button
    if (domElements.userMenuButton.contains(event.target)) {
        event.preventDefault();
        const isExpanded = domElements.userMenuButton.getAttribute('aria-expanded') === 'true';
        domElements.userMenuButton.setAttribute('aria-expanded', !isExpanded);
        domElements.userDropdown.classList.toggle('hidden');
        if (domElements.dropdownChevron) {
            domElements.dropdownChevron.classList.toggle('rotate-180');
        }
    } 
    // Close dropdown when clicking outside
    else if (!domElements.userDropdown.contains(event.target)) {
        domElements.userDropdown.classList.add('hidden');
        if (domElements.dropdownChevron) {
            domElements.dropdownChevron.classList.remove('rotate-180');
        }
        domElements.userMenuButton.setAttribute('aria-expanded', 'false');
    }
}

// Toggle mobile menu
function toggleMobileMenu() {
    if (!domElements.mobileMenu || !domElements.mobileMenuButton || !domElements.menuIcon) return;
    
    const isOpen = domElements.mobileMenu.classList.toggle('translate-x-full');
    
    if (isOpen) {
        domElements.menuIcon.setAttribute('data-lucide', 'menu');
        if (domElements.backdrop) {
            domElements.backdrop.classList.add('hidden');
        }
        document.body.style.overflow = '';
        domElements.mobileMenuButton.setAttribute('aria-expanded', 'false');
    } else {
        domElements.menuIcon.setAttribute('data-lucide', 'x');
        if (domElements.backdrop) {
            domElements.backdrop.classList.remove('hidden');
            domElements.backdrop.classList.add('fixed', 'inset-0', 'z-40');
        }
        document.body.style.overflow = 'hidden';
        domElements.mobileMenuButton.setAttribute('aria-expanded', 'true');
    }
    
    // Refresh Lucide icons after changing the icon
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

// Initialize mobile menu
function initMobileMenu() {
    if (!domElements.mobileMenu || !domElements.mobileMenuButton || !domElements.menuIcon) {
        console.error('Mobile menu elements not found');
        return;
    }
    
    // Initialize mobile menu state
    domElements.mobileMenu.classList.add('translate-x-full');
    domElements.mobileMenu.classList.remove('hidden');
    
    // Make sure mobile menu button is visible
    if (domElements.mobileMenuButton) {
        domElements.mobileMenuButton.style.display = 'flex';
        domElements.mobileMenuButton.style.visibility = 'visible';
    }
    
    // Close mobile menu when clicking on a link
    const menuLinks = domElements.mobileMenu.querySelectorAll('a');
    menuLinks.forEach(link => {
        link.addEventListener('click', () => {
            toggleMobileMenu();
        });
    });
    
    // Close mobile menu when clicking outside
    if (domElements.backdrop) {
        domElements.backdrop.addEventListener('click', toggleMobileMenu);
    }
    
    // Close mobile menu with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !domElements.mobileMenu.classList.contains('translate-x-full')) {
            toggleMobileMenu();
        }
    });
}

// Initialize the application when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initApp,
        updateNavigationAvatar,
        handleSignOut,
        toggleMobileMenu,
        showPublicUI,
        showAuthenticatedUI
    };
}
