// Event listener ini memastikan kode JavaScript baru berjalan setelah seluruh elemen HTML dimuat.
document.addEventListener('DOMContentLoaded', () => {
    // --- Elemen DOM ---
    const productGrid = document.getElementById('product-grid');
    const loader = document.getElementById('loader');
    const errorMessage = document.getElementById('error-message');
    const cartCount = document.getElementById('cart-count');
    const cartIcon = document.getElementById('cart-icon');
    
    // Elemen Modal Produk
    const modal = document.getElementById('productModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalImage = document.getElementById('modal-image');
    const modalCategory = document.getElementById('modal-category');
    const modalProductName = document.getElementById('modal-product-name');
    const modalPrice = document.getElementById('modal-price');
    const modalDescription = document.getElementById('modal-description');
    const modalAddToCartBtn = document.getElementById('modal-add-to-cart');
    
    // Elemen Modal Keranjang
    const cartModal = document.getElementById('cartModal');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartItems = document.getElementById('cart-items');
    const emptyCart = document.getElementById('empty-cart');
    const cartSummary = document.getElementById('cart-summary');
    const cartTotal = document.getElementById('cart-total');
    const cartItemCount = document.getElementById('cart-item-count');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    // Elemen Modal Checkout
    const checkoutModal = document.getElementById('checkoutModal');
    const closeCheckoutBtn = document.getElementById('closeCheckoutBtn');
    const checkoutForm = document.getElementById('checkout-form');
    
    const toastContainer = document.getElementById('toast-container');
    
    // Elemen Navbar
    const navbar = document.querySelector('.navbar');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    // --- State ---
    let products = [];
    let cart = [];
    const API_URL = 'api/api.php?action=get_products';;
    const WHATSAPP_NUMBER = '6282131472205';

    // --- Functions ---

    /**
     * Mengambil produk dari Fake Store API
     */
    async function fetchProducts() {
        loader.style.display = 'block';
        productGrid.innerHTML = '';
        errorMessage.classList.add('hidden');
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            products = await response.json();
            displayProducts(products);
        } catch (error) {
            console.error("Gagal mengambil produk:", error);
            errorMessage.classList.remove('hidden');
        } finally {
            loader.style.display = 'none';
        }
    }

    /**
     * Menampilkan produk di dalam grid
     * @param {Array} productsToDisplay - Array objek produk
     */
    function displayProducts(productsToDisplay) {
        productGrid.innerHTML = ''; // Bersihkan produk sebelumnya
        productsToDisplay.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card bg-white rounded-lg shadow-sm overflow-hidden flex flex-col cursor-pointer';
            productCard.dataset.productId = product.id;

            productCard.innerHTML = `
                <div class="p-4 bg-white h-48 flex items-center justify-center">
                    <img src="${product.image}" alt="${product.title}" class="max-h-full max-w-full object-contain">
                </div>
                <div class="p-4 border-t border-gray-200 flex flex-col flex-grow">
                    <span class="text-xs text-gray-500 capitalize">${product.category}</span>
                    <h3 class="text-md font-semibold text-gray-800 mt-1 flex-grow">${product.title.substring(0, 40)}...</h3>
                    <div class="mt-4 flex justify-between items-center">
                        <p class="text-lg font-bold text-blue-600">Rp ${Math.round(product.price * 15000).toLocaleString('id-ID')}</p>
                        <button class="add-to-cart-btn bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-full w-9 h-9 flex items-center justify-center transition-colors" data-product-id="${product.id}">
                            <i class="fas fa-cart-plus"></i>
                        </button>
                    </div>
                </div>
            `;
            productGrid.appendChild(productCard);
        });
    }
   
    /**
     * Menampilkan modal detail produk
     * @param {number} productId - ID produk yang akan ditampilkan
     */
    function showProductDetail(productId) {
        const product = products.find(p => p.id == productId);
        if (!product) return;

        modalImage.src = product.image;
        modalCategory.textContent = product.category;
        modalProductName.textContent = product.title;
        modalPrice.textContent = `Rp ${Math.round(product.price * 15000).toLocaleString('id-ID')}`;
        modalDescription.textContent = product.description;
        modalAddToCartBtn.dataset.productId = product.id;
        
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    /**
     * Menyembunyikan modal detail produk
     */
    function hideModal() {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    /**
     * Menampilkan modal keranjang
     */
    function showCart() {
        renderCartItems();
        cartModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    /**
     * Menyembunyikan modal keranjang
     */
    function hideCart() {
        cartModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    /**
     * Menampilkan modal checkout
     */
    function showCheckout() {
        checkoutModal.classList.remove('hidden');
        cartModal.classList.add('hidden');
        document.body.style.overflow = 'hidden';
    }

    /**
     * Menyembunyikan modal checkout
     */
    function hideCheckout() {
        checkoutModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    /**
     * Menambahkan produk ke keranjang dan memperbarui UI
     * @param {number} productId - ID produk yang akan ditambahkan
     */
    function addToCart(productId) {
        const product = products.find(p => p.id == productId);
        if (product) {
            const existingItem = cart.find(item => item.id == productId);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    ...product,
                    quantity: 1,
                    priceIDR: Math.round(product.price * 15000)
                });
            }
            
            updateCartCounter();
            showToast(`${product.title.substring(0, 20)}... ditambahkan ke keranjang!`);
        }
    }

    /**
     * Menghapus produk dari keranjang
     * @param {number} productId - ID produk yang akan dihapus
     */
    function removeFromCart(productId) {
        cart = cart.filter(item => item.id != productId);
        updateCartCounter();
        renderCartItems();
        showToast('Produk dihapus dari keranjang');
    }

    /**
     * Memperbarui jumlah produk di keranjang
     * @param {number} productId - ID produk yang akan diubah
     * @param {number} quantity - Jumlah baru
     */
    function updateQuantity(productId, quantity) {
        const item = cart.find(item => item.id == productId);
        if (item) {
            item.quantity = parseInt(quantity);
            updateCartCounter();
            renderCartItems();
        }
    }

    /**
     * Memperbarui tampilan counter keranjang
     */
    function updateCartCounter() {
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
   
    /**
     * Menampilkan notifikasi toast
     * @param {string} message - Pesan yang akan ditampilkan
     */
    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    /**
     * Merender item-item di keranjang
     */
    function renderCartItems() {
        if (cart.length === 0) {
            cartItems.innerHTML = '';
            emptyCart.classList.remove('hidden');
            cartSummary.classList.add('hidden');
            return;
        }

        emptyCart.classList.add('hidden');
        cartSummary.classList.remove('hidden');

        cartItems.innerHTML = '';
        let total = 0;
        const totalItemsCount = cart.reduce((total, item) => total + item.quantity, 0);

        cart.forEach(item => {
            const itemTotal = item.priceIDR * item.quantity;
            total += itemTotal;

            const cartItem = document.createElement('div');
            cartItem.className = 'flex items-center space-x-4 p-4 bg-gray-50 rounded-lg';
            cartItem.innerHTML = `
                <img src="${item.image}" alt="${item.title}" class="w-16 h-16 object-contain">
                <div class="flex-grow">
                    <h4 class="font-medium text-gray-800">${item.title.substring(0, 30)}...</h4>
                    <p class="text-sm text-gray-600">Rp ${item.priceIDR.toLocaleString('id-ID')} x ${item.quantity}</p>
                </div>
                <div class="flex items-center space-x-2">
                    <button class="decrease-qty w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center" data-product-id="${item.id}">
                        <i class="fas fa-minus text-xs"></i>
                    </button>
                    <span class="w-8 text-center">${item.quantity}</span>
                    <button class="increase-qty w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center" data-product-id="${item.id}">
                        <i class="fas fa-plus text-xs"></i>
                    </button>
                </div>
                <div class="text-right">
                    <p class="font-semibold text-gray-800">Rp ${itemTotal.toLocaleString('id-ID')}</p>
                    <button class="remove-item text-red-500 hover:text-red-700 text-sm" data-product-id="${item.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            cartItems.appendChild(cartItem);
        });

        cartItemCount.textContent = `${totalItemsCount} Items`;
        cartTotal.textContent = `Rp ${total.toLocaleString('id-ID')}`;
    }

    /**
     * Mengirim pesanan ke WhatsApp
     * @param {Object} formData - Data formulir checkout
     */
    function sendToWhatsApp(formData) {
        let total = 0;
        let orderDetails = 'Halo, saya ingin memesan produk berikut:\n\n';
        
        cart.forEach(item => {
            const itemTotal = item.priceIDR * item.quantity;
            total += itemTotal;
            orderDetails += `*${item.title}*\n`;
            orderDetails += `Harga: Rp ${item.priceIDR.toLocaleString('id-ID')} x ${item.quantity} = Rp ${itemTotal.toLocaleString('id-ID')}\n\n`;
        });
        
        orderDetails += `*Total: Rp ${total.toLocaleString('id-ID')}*\n\n`;
        orderDetails += `*Data Pengiriman:*\n`;
        orderDetails += `Nama: ${formData.name}\n`;
        orderDetails += `Email: ${formData.email}\n`;
        orderDetails += `No. WhatsApp: ${formData.phone}\n`;
        orderDetails += `Alamat: ${formData.address}\n`;
        
        if (formData.notes) {
            orderDetails += `Catatan: ${formData.notes}\n`;
        }
        
        orderDetails += '\nTerima kasih!';
        
        const encodedMessage = encodeURIComponent(orderDetails);
        const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
        
        window.open(whatsappURL, '_blank');
        
        cart = [];
        updateCartCounter();
        hideCheckout();
        showToast('Pesanan Anda telah dikirim ke WhatsApp!');
    }

    /**
     * Mengubah tampilan navbar saat scroll
     */
    function handleNavbarScroll() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    // --- Event Listeners ---

    // Event untuk scroll navbar
    window.addEventListener('scroll', handleNavbarScroll);

    // Event untuk mobile menu
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    // Menangani klik pada grid produk (untuk melihat detail atau menambah ke keranjang)
    productGrid.addEventListener('click', (e) => {
        const addToCartBtn = e.target.closest('.add-to-cart-btn');
        if (addToCartBtn) {
            const productId = addToCartBtn.dataset.productId;
            addToCart(productId);
            return;
        }

        const card = e.target.closest('.product-card');
        if (card) {
            const productId = card.dataset.productId;
            showProductDetail(productId);
        }
    });
    
    modalAddToCartBtn.addEventListener('click', () => {
        const productId = modalAddToCartBtn.dataset.productId;
        addToCart(productId);
        hideModal();
    });

    closeModalBtn.addEventListener('click', hideModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            hideModal();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            hideModal();
        }
    });

    cartIcon.addEventListener('click', showCart);
    closeCartBtn.addEventListener('click', hideCart);
    cartModal.addEventListener('click', (e) => {
        if (e.target === cartModal) {
            hideCart();
        }
    });

    checkoutBtn.addEventListener('click', showCheckout);

    closeCheckoutBtn.addEventListener('click', hideCheckout);
    checkoutModal.addEventListener('click', (e) => {
        if (e.target === checkoutModal) {
            hideCheckout();
        }
    });

    cartItems.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.remove-item');
        if (removeBtn) {
            const productId = removeBtn.dataset.productId;
            removeFromCart(productId);
            return;
        }

        const decreaseBtn = e.target.closest('.decrease-qty');
        if (decreaseBtn) {
            const productId = decreaseBtn.dataset.productId;
            const item = cart.find(item => item.id == productId);
            if (item && item.quantity > 1) {
                updateQuantity(productId, item.quantity - 1);
            }
            return;
        }

        const increaseBtn = e.target.closest('.increase-qty');
        if (increaseBtn) {
            const productId = increaseBtn.dataset.productId;
            const item = cart.find(item => item.id == productId);
            if (item) {
                updateQuantity(productId, item.quantity + 1);
            }
            return;
        }
    });

    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            address: document.getElementById('address').value,
            notes: document.getElementById('notes').value
        };
        sendToWhatsApp(formData);
    });

    // --- Pemuatan Awal ---
    fetchProducts();
});