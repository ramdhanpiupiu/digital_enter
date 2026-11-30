/* =========================================================
 * DAPURIN - Checkout & Pemesanan WhatsApp
 * ---------------------------------------------------------
 * Memvalidasi data pelanggan, membuat ringkasan pesanan, dan
 * membuka draf pesan WhatsApp yang siap ditinjau pelanggan.
 * Website ini tidak memproses pembayaran dan tidak mengonfirmasi
 * pesanan secara otomatis.
 * ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("checkout-form");
  const emptyState = document.getElementById("checkout-empty");
  const formLayout = document.getElementById("checkout-layout");
  const itemsContainer = document.getElementById("checkout-items");
  const totalElement = document.getElementById("checkout-total");
  const subtotalElement = document.getElementById("checkout-subtotal");
  const addressField = document.getElementById("address-field");
  const addressInput = document.getElementById("customer-address");
  const deliveryRadios = document.querySelectorAll('input[name="deliveryType"]');
  const confirmation = document.getElementById("checkout-confirmation");

  if (!form || !formLayout) return;

  const details = getCartDetails();

  if (!details.items.length) {
    formLayout.hidden = true;
    emptyState.hidden = false;
    return;
  }

  // Render ringkasan item yang akan dipesan.
  itemsContainer.innerHTML = details.items
    .map(
      (item) => `
      <div class="summary-item">
        <div class="summary-item-info">
          <strong>${item.name}</strong>
          <span>${item.qty} × ${formatRupiah(item.price)}</span>
        </div>
        <strong>${formatRupiah(item.lineTotal)}</strong>
      </div>
    `
    )
    .join("");

  subtotalElement.textContent = formatRupiah(details.subtotal);
  totalElement.textContent = formatRupiah(details.total);

  // Tampilkan alamat hanya bila pelanggan memilih pengantaran.
  function updateDeliveryFields() {
    const selected = document.querySelector('input[name="deliveryType"]:checked');
    const isDelivery = selected && selected.value === "Pesan Antar";
    addressField.hidden = !isDelivery;
    addressInput.required = Boolean(isDelivery);
    if (!isDelivery) clearFieldError(addressInput);
  }

  deliveryRadios.forEach((radio) => radio.addEventListener("change", updateDeliveryFields));
  updateDeliveryFields();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearAllFieldErrors(form);

    const nameInput = document.getElementById("customer-name");
    const phoneInput = document.getElementById("customer-phone");
    const notesInput = document.getElementById("customer-notes");
    const selectedMethod = document.querySelector('input[name="deliveryType"]:checked');
    const customerName = nameInput.value.trim().replace(/\s+/g, " ");
    const customerPhone = phoneInput.value.trim();
    const phoneDigits = customerPhone.replace(/\D/g, "");
    const deliveryType = selectedMethod ? selectedMethod.value : "";
    const address = addressInput.value.trim().replace(/\s+/g, " ");
    let firstInvalid = null;

    if (customerName.length < 2 || customerName.length > 80) {
      setFieldError(nameInput, "Nama harus terdiri dari 2–80 karakter.");
      firstInvalid = firstInvalid || nameInput;
    }

    // Menerima nomor lokal (08...) atau internasional (628... / +628...).
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setFieldError(phoneInput, "Masukkan nomor WhatsApp aktif (10–15 digit).");
      firstInvalid = firstInvalid || phoneInput;
    } else if (!/^(0|62|8)/.test(phoneDigits)) {
      setFieldError(phoneInput, "Masukkan nomor WhatsApp dengan format Indonesia.");
      firstInvalid = firstInvalid || phoneInput;
    }

    if (!deliveryType) {
      document.getElementById("delivery-error").textContent = "Pilih metode pengambilan atau pengantaran.";
      document.getElementById("delivery-error").hidden = false;
      firstInvalid = firstInvalid || document.querySelector('input[name="deliveryType"]');
    } else {
      document.getElementById("delivery-error").hidden = true;
    }

    if (deliveryType === "Pesan Antar" && address.length < 8) {
      setFieldError(addressInput, "Alamat pengantaran harus diisi (minimal 8 karakter).");
      firstInvalid = firstInvalid || addressInput;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const order = {
      customerName,
      customerPhone,
      deliveryType,
      address: deliveryType === "Pesan Antar" ? address : "",
      notes: notesInput.value.trim(),
      items: details.items,
      total: details.total,
    };

    const message = buildWhatsAppMessage(order);
    const whatsappUrl = createWhatsAppUrl(CONFIG.sellerWhatsApp, message);

    // Buka WhatsApp saat aksi pengguna agar tidak diblokir popup blocker.
    const whatsappWindow = window.open(whatsappUrl, "_blank", "noopener,noreferrer");

    // Tampilkan catatan transparan. Ini baru draf pesan; pesanan belum dikonfirmasi.
    form.hidden = true;
    confirmation.hidden = false;
    document.getElementById("confirmation-name").textContent = customerName;
    const fallbackLink = document.getElementById("whatsapp-fallback");
    fallbackLink.href = whatsappUrl;

    if (whatsappWindow) {
      document.getElementById("whatsapp-status").textContent =
        "Draf pesan WhatsApp telah dibuka di tab baru. Tinjau lalu tekan tombol kirim di WhatsApp untuk menghubungi penjual.";
    } else {
      document.getElementById("whatsapp-status").textContent =
        "Browser mungkin memblokir tab baru. Tekan tombol di bawah untuk membuka draf pesan WhatsApp.";
    }

    confirmation.scrollIntoView({ behavior: "smooth", block: "center" });
  });
});

/* Catatan: setFieldError, clearFieldError, dan clearAllFieldErrors
 * didefinisikan di main.js agar bisa dipakai juga oleh contact.js. */
