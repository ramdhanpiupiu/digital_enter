/* =========================================================
 * DAPURIN - Detail Produk
 * Membaca ?id=... dari URL, menampilkan data produk,
 * dan mengelola jumlah serta tombol tambah keranjang.
 * ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const detailContainer = document.getElementById("product-detail");
  const notFound = document.getElementById("detail-not-found");
  if (!detailContainer) return;

  const productId = getQueryParam("id");
  const product = getProductById(productId);

  if (!product) {
    detailContainer.hidden = true;
    notFound.hidden = false;
    return;
  }

  document.title = `${product.name} — DAPURIN`;
  document.getElementById("detail-breadcrumb-name").textContent = product.name;

  // Tampilkan wadah detail setelah data produk ditemukan.
  detailContainer.hidden = false;

  detailContainer.innerHTML = `
    <div class="detail-grid">
      <div class="detail-media">
        <img src="${product.image}" alt="${product.name}" width="720" height="640" />
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
      </div>
      <div class="detail-info">
        <span class="eyebrow">${product.category}</span>
        <h1>${product.name}</h1>
        <p class="detail-price">${formatRupiah(product.price)} <span>/ porsi</span></p>
        <p class="detail-desc">${product.description}</p>
        <ul class="detail-points">
          <li>Dimasak segar setelah pesanan diterima.</li>
          <li>Bahan pilihan dan bumbu diracik setiap hari.</li>
          <li>Siap diambil atau dikirim di area layanan DAPURIN.</li>
        </ul>

        <div class="buy-box">
          <div class="qty-row">
            <span class="qty-label">Jumlah pesanan</span>
            <div class="qty" aria-label="Pilih jumlah produk">
              <button type="button" class="js-qty-minus" aria-label="Kurangi jumlah">−</button>
              <input type="number" id="detail-qty" min="1" max="99" value="1" inputmode="numeric" aria-label="Jumlah" />
              <button type="button" class="js-qty-plus" aria-label="Tambah jumlah">+</button>
            </div>
          </div>
          <div class="buy-actions">
            <button type="button" class="btn btn-primary js-detail-add">${iconForDetail("bag")} Tambah ke Keranjang</button>
            <a href="cart.html" class="btn btn-ghost">Lihat Keranjang</a>
          </div>
          <p class="detail-note">Harga yang tertera adalah harga menu; biaya pengantaran, jika ada, dikonfirmasi langsung oleh admin.</p>
        </div>

        <div class="detail-meta">
          <div><strong>Kategori</strong>${product.category}</div>
          <div><strong>Waktu persiapan</strong>± 20–30 menit</div>
          <div><strong>Pemesanan</strong>Melalui WhatsApp</div>
        </div>
      </div>
    </div>`;

  const quantityInput = document.getElementById("detail-qty");
  const normalizeQuantity = () => {
    const value = Math.min(99, Math.max(1, Number.parseInt(quantityInput.value, 10) || 1));
    quantityInput.value = value;
    return value;
  };

  detailContainer.addEventListener("click", (event) => {
    if (event.target.closest(".js-qty-minus")) {
      quantityInput.value = Math.max(1, normalizeQuantity() - 1);
    }
    if (event.target.closest(".js-qty-plus")) {
      quantityInput.value = Math.min(99, normalizeQuantity() + 1);
    }
    if (event.target.closest(".js-detail-add")) {
      addToCart(product.id, normalizeQuantity());
    }
  });

  quantityInput.addEventListener("change", normalizeQuantity);

  // Tampilkan rekomendasi lain dari kategori yang sama.
  const relatedGrid = document.getElementById("related-products");
  const related = PRODUCTS.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  if (relatedGrid && related.length) {
    relatedGrid.innerHTML = related.map(renderProductCard).join("");
    document.getElementById("related-section").hidden = false;
  }
});

function iconForDetail(name) {
  if (name === "bag") {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3 3 7v13h18V7l-3-4Z"/><path d="M3 7h18m-5 4a4 4 0 0 1-8 0"/></svg>';
  }
  return "";
}
