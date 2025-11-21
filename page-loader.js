// page-loader.js
document.addEventListener('DOMContentLoaded', () => {
    // Fungsi untuk memuat komponen HTML
    async function loadComponent(selector, url) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Gagal memuat ${url}: ${response.statusText}`);
            }
            const html = await response.text();
            const placeholder = document.querySelector(selector);
            if (placeholder) {
                placeholder.innerHTML = html;
            }
        } catch (error) {
            console.error(error);
        }
    }

    // Muat Header dan Footer
    loadComponent('#header-placeholder', 'header.html');
    loadComponent('#footer-placeholder', 'footer.html');

    // Tunggu sebentar agar header termuat sebelum menambahkan event listener
    setTimeout(() => {
        const mobileMenuButton = document.getElementById('mobile-menu-button');
        const mobileMenu = document.getElementById('mobile-menu');

        if (mobileMenuButton && mobileMenu) {
            mobileMenuButton.addEventListener('click', () => {
                // Toggle class 'hidden' pada menu mobile
                mobileMenu.classList.toggle('hidden');
            });
        }
    }, 100); // 100ms delay seharusnya cukup
});