// Inisialisasi Smooth Scroll dan UI
document.addEventListener('DOMContentLoaded', function() {
    // Inisialisasi ulang UI
    updateCartUI();
    
    // Smooth scroll untuk link navigasi
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
});

// Logika Keranjang
let cart = JSON.parse(localStorage.getItem('e-ipdn-cart')) || [];
let currentProductName = '';

function getUnitPrice(kelamin, lengan) {
    const isPanjang = (lengan || 'Lengan Pendek') === 'Lengan Panjang';
    return isPanjang ? 155000 : 145000;
}

function setModalPrice() {
    const priceDisplay = document.getElementById('modalDisplayPrice');
    const priceBadge = document.getElementById('modalPriceBadge');
    const priceInput = document.getElementById('modalProductPrice');

    const kelaminInput = document.querySelector('input[name="kelamin"]:checked');
    const lenganInput = document.querySelector('input[name="lengan"]:checked');
    const kelamin = kelaminInput ? kelaminInput.value : 'Pria';
    const lengan = lenganInput ? lenganInput.value : 'Lengan Pendek';

    const unitPrice = getUnitPrice(kelamin, lengan);
    const formatted = new Intl.NumberFormat('id-ID').format(unitPrice);

    if (priceDisplay) priceDisplay.value = formatted;
    if (priceInput) priceInput.value = String(unitPrice);

    if (priceBadge) {
        priceBadge.innerText = `Rp ${formatted}`;
        if (lengan === 'Lengan Panjang') {
            priceBadge.classList.replace('bg-success', 'bg-primary');
        } else {
            priceBadge.classList.replace('bg-primary', 'bg-success');
        }
    }
}

function updateCartUI() {
    const orderSummaryContainer = document.getElementById('order-summary-list');
    
    if (cart.length === 0) {
        if(orderSummaryContainer) orderSummaryContainer.innerHTML = '<p class="text-muted small mb-0">Belum ada produk yang dipilih.</p>';
        return;
    }
    
    // Bangun Ringkasan Pesanan (Daftar di formulir)
    if(orderSummaryContainer) {
        orderSummaryContainer.innerHTML = '';
        let subtotal = 0;

        cart.forEach((item, index) => {
            const itemPrice = getUnitPrice(item.kelamin, item.lengan);
            const itemSubtotal = itemPrice * item.quantity;
            subtotal += itemSubtotal;

            const formattedPrice = new Intl.NumberFormat('id-ID').format(itemPrice);
            const formattedSubtotal = new Intl.NumberFormat('id-ID').format(itemSubtotal);

            orderSummaryContainer.innerHTML += `
                <div class="d-flex justify-content-between align-items-center mb-2 border-bottom pb-2">
                    <div>
                        <div class="fw-bold small">${item.name}</div>
                        <div class="text-muted" style="font-size: 0.7rem;">${item.kelamin}, ${item.lengan}, Size ${item.size}</div>
                        <div class="fw-bold text-primary" style="font-size: 0.75rem;">Rp ${formattedPrice} x ${item.quantity} = Rp ${formattedSubtotal}</div>
                    </div>
                    <div class="d-flex align-items-center">
                        <button class="btn btn-sm text-danger p-0" onclick="removeItem(${index})"><i class="fas fa-trash-can" style="font-size: 0.8rem;"></i></button>
                    </div>
                </div>
            `;
        });
        
        // Tambah info Pengiriman jika dipilih
        const wilayahSelect = document.getElementById('wilayahSelect');
        const wilayah = wilayahSelect ? wilayahSelect.value : "";
        let ongkirVal = 0;

        if(wilayah) {
            ongkirVal = wilayah === "Dalam Pulau Jawa" ? 15000 : 25000;
            const formattedOngkir = new Intl.NumberFormat('id-ID').format(ongkirVal);
            orderSummaryContainer.innerHTML += `
                <div class="mt-2 p-2 bg-light border-start border-primary border-4 rounded small">
                    <strong>Wilayah:</strong> ${wilayah}<br>
                    <strong>Ongkir:</strong> Rp ${formattedOngkir}
                </div>
            `;
        }

        const grandTotal = subtotal + ongkirVal;
        const formattedTotal = new Intl.NumberFormat('id-ID').format(grandTotal);

        orderSummaryContainer.innerHTML += `
            <div class="mt-3 p-3 bg-dark text-white rounded d-flex justify-content-between align-items-center">
                <span class="fw-bold">TOTAL BAYAR:</span>
                <span class="fw-bold fs-5">Rp ${formattedTotal}</span>
            </div>
        `;
        
        // Tambah petunjuk "Tambah lagi"
        orderSummaryContainer.innerHTML += `
            <div class="text-center mt-3">
                <a href="#catalog" class="text-primary small text-decoration-none"><i class="fas fa-plus me-1"></i> Tambah Produk Lain</a>
            </div>
        `;
    }
    
    localStorage.setItem('e-ipdn-cart', JSON.stringify(cart));
}

function openOptionsModal(name, price, image) {
    currentProductName = name;
    document.getElementById('modalProductName').innerText = name;
    document.getElementById('modalProductImage').value = image;
    
    // Atur opsi jenis kelamin khusus untuk produk tertentu
    const priaInput = document.getElementById('pria');
    const wanitaInput = document.getElementById('wanita');
    const priaLabel = document.querySelector('label[for="pria"]');
    const wanitaLabel = document.querySelector('label[for="wanita"]');

    const isSoftPinkies = currentProductName.includes('Soft Pinkies');
    const isSinglet = currentProductName.includes('Singlet');
    const isTactical = currentProductName.includes('Tactical');
    const isCloud = currentProductName.includes('Cloud');
    const isNavy = currentProductName.includes('Navy');

    if (isSoftPinkies) {
        // Produk 3: hanya wanita yang boleh dipilih
        if (priaInput) {
            priaInput.checked = false;
            priaInput.disabled = true;
        }
        if (wanitaInput) {
            wanitaInput.checked = true;
            wanitaInput.disabled = false;
        }
        if (priaLabel) priaLabel.classList.add('d-none');
        if (wanitaLabel) wanitaLabel.classList.remove('d-none');
    } else if (isSinglet || isTactical || isCloud || isNavy) {
        // Produk 6, 9, 10 & 11: hanya pria yang boleh dipilih
        if (priaInput) {
            priaInput.checked = true;
            priaInput.disabled = false;
        }
        if (wanitaInput) {
            wanitaInput.checked = false;
            wanitaInput.disabled = true;
        }
        if (priaLabel) priaLabel.classList.remove('d-none');
        if (wanitaLabel) wanitaLabel.classList.add('d-none');
    } else {
        // Produk lain: kedua opsi aktif
        if (priaInput) {
            priaInput.disabled = false;
            priaInput.checked = true;
        }
        if (wanitaInput) {
            wanitaInput.disabled = false;
            wanitaInput.checked = false;
        }
        if (priaLabel) priaLabel.classList.remove('d-none');
        if (wanitaLabel) wanitaLabel.classList.remove('d-none');
    }

    // Set size chart awal berdasarkan produk & gender default
    updateSizeChartImage();
    setModalPrice();
    
    const modal = new bootstrap.Modal(document.getElementById('optionsModal'));
    modal.show();
}

// Update harga real-time untuk modal
document.addEventListener('change', function(e) {
    if (e.target.name === 'lengan' || e.target.name === 'kelamin') {
        setModalPrice();
    }

    if (e.target.name === 'kelamin') {
        updateSizeChartImage();
    }
});

function updateSizeChartImage() {
    const imgEl = document.getElementById('sizeChartImage');
    if (!imgEl) return;

    const kelaminInput = document.querySelector('input[name="kelamin"]:checked');
    const kelamin = kelaminInput ? kelaminInput.value : 'Pria';

    let src = 'cowobiru.jpeg'; // default pria biru

    const isObsidian = currentProductName.includes('Obsidian');
    const isOceanBlue = currentProductName.includes('Ocean Blue');
    const isSoftPinkies = currentProductName.includes('Soft Pinkies');
    const isMerah = currentProductName.includes('Merah');
    const isPutih = currentProductName.includes('Putih');
    const isSinglet = currentProductName.includes('Singlet');
    const isSteelGrey = currentProductName.includes('Steel Grey');
    const isPace = currentProductName.includes('Pace');
    const isTactical = currentProductName.includes('Tactical');
    const isCloud = currentProductName.includes('Cloud');
    const isNavy = currentProductName.includes('Navy');

    // Produk 3 (Soft Pinkies): pakai chart wanita pink, gender di-lock wanita
    if (isSoftPinkies) {
        src = 'cewepink.jpeg';
        imgEl.src = src;
        return;
    }

    // Produk 6 (Singlet Edition): chart pria singlet
    if (isSinglet) {
        src = 'cowosinglet.jpeg';
        imgEl.src = src;
        return;
    }

    // Produk 9 (Tactical Edition): chart pria tactical
    if (isTactical) {
        src = 'tacticalpria.jpeg';
        imgEl.src = src;
        return;
    }

    // Produk 10 (Cloud Edition): chart pria cloud
    if (isCloud) {
        src = 'cloudpria.jpeg';
        imgEl.src = src;
        return;
    }

    // Produk 11 (Navy Edition): chart pria navy
    if (isNavy) {
        src = 'navypria.jpeg';
        imgEl.src = src;
        return;
    }

    if (kelamin === 'Pria') {
        if (isObsidian) {
            src = 'cowoitam.jpeg';
        } else if (isMerah) {
            src = 'cowomerah.jpeg';
        } else if (isPutih) {
            src = 'cowoputih.jpeg';
        } else if (isSteelGrey) {
            src = 'greypria.jpeg';
        } else if (isPace) {
            src = 'pacepria.jpeg';
        } else {
            // Ocean Blue & lainnya pakai chart pria biru
            src = 'cowobiru.jpeg';
        }
    } else {
        // Wanita
        if (isObsidian) {
            src = 'ceweitam.jpeg';
        } else if (isMerah) {
            src = 'cewemerah.jpeg';
        } else if (isPutih) {
            src = 'ceweputih.jpeg';
        } else if (isSteelGrey) {
            src = 'greywanita.jpeg';
        } else if (isPace) {
            src = 'pacewanita.jpeg';
        } else {
            // Ocean Blue & lainnya pakai chart wanita biru
            src = 'cewebiru.jpeg';
        }
    }

    imgEl.src = src;
}

function confirmAddToCart() {
    const name = document.getElementById('modalProductName').innerText;
    const price = parseInt(document.getElementById('modalProductPrice').value) || 0;
    const image = document.getElementById('modalProductImage').value;
    const kelaminInput = document.querySelector('input[name="kelamin"]:checked');
    const lenganInput = document.querySelector('input[name="lengan"]:checked');
    
    const kelamin = kelaminInput ? kelaminInput.value : 'Pria';
    const lengan = lenganInput ? lenganInput.value : 'Lengan Pendek';
    const size = document.getElementById('sizeSelect').value;
    const qty = parseInt(document.getElementById('modalQty').value) || 1;
    
    addToCart(name, price, image, kelamin, lengan, size, qty);
    
    // Reset Jumlah untuk sesi berikutnya
    document.getElementById('modalQty').value = 1;
    
    // Sembunyikan modal
    const modalEl = document.getElementById('optionsModal');
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal.hide();
}

function addToCart(name, price, image, kelamin, lengan, size, qty = 1) {
    const unitPrice = getUnitPrice(kelamin, lengan);
    const existing = cart.find(item => 
        item.name === name && 
        item.kelamin === kelamin && 
        item.lengan === lengan && 
        item.size === size
    );
    
    if (existing) {
        existing.quantity += qty;
    } else {
        cart.push({ name, price: unitPrice, image, kelamin, lengan, size, quantity: qty });
    }
    updateCartUI();
    
    // Scroll otomatis ke formulir Pesanan
    const orderSection = document.getElementById('order');
    if (orderSection) {
        orderSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function removeItem(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function clearCart() {
    if (confirm('Kosongkan pilihan Anda?')) {
        cart = [];
        updateCartUI();
    }
}

// Handler formulir global
document.addEventListener('submit', function(e) {
    const form = e.target;
    if (form.id === 'checkoutForm') {
        e.preventDefault();
        
        if (cart.length === 0) {
            alert('Silakan tambahkan produk terlebih dahulu.');
            return;
        }
        
        const nama = form.querySelector('[name="nama"]').value;
        const wa = form.querySelector('[name="whatsapp"]').value;
        const wilayah = form.querySelector('[name="wilayah"]').value;
        const alamat = form.querySelector('[name="alamat"]').value;
        const rt = form.querySelector('[name="rt"]').value;
        const rw = form.querySelector('[name="rw"]').value;
        const kodepos = form.querySelector('[name="kodepos"]').value;
        const catatan = form.querySelector('[name="catatan"]').value;
        
        if(!wilayah) {
            alert('Silakan pilih wilayah pengiriman.');
            return;
        }
        
        let message = `Halo Admin PRAJA PULSE!\n\n`;
        message += `*RINCIAN PESANAN:*\n`;
        let subtotal = 0;
        
        cart.forEach(item => {
            const itemPrice = getUnitPrice(item.kelamin, item.lengan);
            const itemSubtotal = itemPrice * item.quantity;
            subtotal += itemSubtotal;
            const formattedPrice = new Intl.NumberFormat('id-ID').format(itemPrice);
            
            message += `-------------------------\n`;
            message += `Produk: ${item.name}\n`;
            message += `Varian: ${item.kelamin || 'Pria'}, ${item.lengan || 'Pendek'}, Size ${item.size || 'M'}\n`;
            message += `Harga: Rp ${formattedPrice} x ${item.quantity}\n`;
        });
        
        const ongkirVal = wilayah === "Dalam Pulau Jawa" ? 15000 : 25000;
        const totalBayar = subtotal + ongkirVal;
        const formattedTotal = new Intl.NumberFormat('id-ID').format(totalBayar);
        
        message += `-------------------------\n`;
        message += `*PENGIRIMAN:*\n`;
        message += `Wilayah: ${wilayah}\n`;
        message += `Ongkir: Rp ${new Intl.NumberFormat('id-ID').format(ongkirVal)}\n\n`;
        
        message += `*TOTAL BAYAR: Rp ${formattedTotal}*\n\n`;
        
        message += `*DATA PEMESAN:*\n`;
        message += `Nama: ${nama}\n`;
        message += `WhatsApp: ${wa}\n`;
        message += `Alamat: ${alamat}\n`;
        message += `RT/RW: ${rt}/${rw}\n`;
        message += `Kode Pos: ${kodepos}\n`;
        if(catatan) message += `Catatan: ${catatan}\n\n`; else message += `\n`;
        message += `Mohon konfirmasi pesanan saya. Terima kasih!`;
        
        const wa_base_url = "https://wa.me/6289531159072";
        const wa_url = `${wa_base_url}?text=${encodeURIComponent(message)}`;
        window.location.href = wa_url;
    }
});

// Efek Navbar
window.addEventListener('scroll', function() {
    const nav = document.querySelector('.navbar');
    if (nav && window.scrollY > 50) {
        nav.classList.add('shadow-sm');
    } else if(nav) {
        nav.classList.remove('shadow-sm');
    }
});
