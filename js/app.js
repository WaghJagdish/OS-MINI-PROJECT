// app.js - Global App Logic

document.addEventListener('DOMContentLoaded', () => {
    // Tab Navigation Logic
    const navItems = document.querySelectorAll('.nav-item');
    const modules = document.querySelectorAll('.module');
    const sidebarNav = document.getElementById('sidebar-nav');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');

    if(mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            sidebarNav.classList.toggle('menu-open');
        });
    }

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active from all nav items
            navItems.forEach(nav => nav.classList.remove('active'));
            // Add active to clicked nav
            item.classList.add('active');

            // Hide all modules
            modules.forEach(mod => mod.classList.remove('active'));
            // Show target module
            const targetId = item.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
            
            // Close mobile menu on select
            if(sidebarNav) sidebarNav.classList.remove('menu-open');
            
            // Minor animation reset
            const targetModule = document.getElementById(targetId);
            targetModule.style.animation = 'none';
            targetModule.offsetHeight; /* trigger reflow */
            targetModule.style.animation = null; 
        });
    });

    // Theme Toggle Logic
    const themeToggleBtns = [document.getElementById('theme-toggle'), document.getElementById('theme-toggle-mobile')];
    const body = document.body;

    themeToggleBtns.forEach(btn => {
        if(!btn) return;
        btn.addEventListener('click', () => {
            if (body.classList.contains('dark-theme')) {
                body.classList.replace('dark-theme', 'light-theme');
                themeToggleBtns.forEach(b => { if(b) b.innerHTML = '<i class="ph ph-sun"></i>'; });
            } else {
                body.classList.replace('light-theme', 'dark-theme');
                themeToggleBtns.forEach(b => { if(b) b.innerHTML = '<i class="ph ph-moon"></i>'; });
            }
        });
    });
    
    // Global Utility Functions
    window.sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
});
