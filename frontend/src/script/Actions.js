import { useEffect } from 'react';

export function useHamburgerMenu() {
    useEffect(() => {
        const timer = setTimeout(() => {
            const menuHamburger = document.getElementById("burger");
            const navLinks = document.querySelector(".nav-likns");

            if (!menuHamburger || !navLinks) {
                console.warn("Hamburger menu elements not found in the DOM");
                return;
            }

            function toggleMobileMenu(e) {
                e.stopPropagation();
                navLinks.classList.toggle('mobile-menu');

                if (navLinks.classList.contains('mobile-menu')) {
                    document.addEventListener('click', closeMobileMenuOutsideClick);
                } else {
                    document.removeEventListener('click', closeMobileMenuOutsideClick);
                }
            }

            function closeMobileMenuOutsideClick(event) {
                if (!navLinks.contains(event.target) && !menuHamburger.contains(event.target)) {
                    navLinks.classList.remove('mobile-menu');
                    document.removeEventListener('click', closeMobileMenuOutsideClick);
                }
            }

            menuHamburger.addEventListener('click', toggleMobileMenu);

            return () => {
                menuHamburger.removeEventListener('click', toggleMobileMenu);
                document.removeEventListener('click', closeMobileMenuOutsideClick);
            };
        }, 100);

        return () => clearTimeout(timer);
    }, []);
}
