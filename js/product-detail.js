/* =============================================
   HCar Website - Product Detail JavaScript
   ============================================= */

// =============================================
// GLOBAL STATE
// =============================================
let siteData = null;
let currentProduct = null;
let currentImageIndex = 0;
let selectedVariant = null;
let selectedYear = null;
let quantity = 1;
let cart = JSON.parse(localStorage.getItem('hcar_cart') || '[]');

// =============================================
// INIT
// =============================================
async function init() {
  try {
    siteData = await loadData();
    const slug = getSlugFromURL();
    currentProduct = siteData.products.find(p => p.slug === slug);

    if (!currentProduct) {
      // Fallback to first product
      currentProduct = siteData.products[0];
    }

    selectedVariant = currentProduct.variants[0];
    selectedYear = currentProduct.yearOptions?.[currentProduct.yearOptions.length - 1] || '';

    renderTopBar();
    renderHeader();
    renderNav();
    renderFeaturesBar();
    renderBreadcrumb();
    renderProductDetail();
    renderRelatedProducts();
    renderFooter();
    initEventListeners();
    updateCartCount();
  } catch (error) {
    console.error('Failed to load product detail:', error);
  }
}

// =============================================
// DATA LOADER
// =============================================
async function loadData() {
  const response = await fetch('../js/mockdata.json');
  if (!response.ok) throw new Error('Failed to load mockdata.json');
  return response.json();
}

function getSlugFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get('slug') || '';
}

// =============================================
// SHARED RENDER FUNCTIONS (reused from main.js)
// =============================================
function renderTopBar() {
  const el = document.getElementById('topbar');
  if (!el || !siteData) return;
  el.innerHTML = `
    <div class="container">
      <div class="topbar-inner">
        <div class="topbar-links">
          <a href="tel:${siteData.site.phone}">
            <svg viewBox="0 0 24 24" fill="currentColor" style="width:14px;height:14px;"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57-.11.35-.02.74-.24 1.02l-2.21 2.2z"/></svg>
            ${siteData.site.phone}
          </a>
          <a href="mailto:${siteData.site.email}">
            <svg viewBox="0 0 24 24" fill="currentColor" style="width:14px;height:14px;"><path d="M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
            ${siteData.site.email}
          </a>
        </div>
        <div class="topbar-promo">🔥 MIỄN PHÍ VẬN CHUYỂN TOÀN QUỐC – CAM KẾT GIÁ TỐT NHẤT</div>
        <div class="topbar-links">
          <a href="${siteData.site.socialLinks.facebook}" target="_blank">Facebook</a>
          <a href="${siteData.site.socialLinks.zalo}" target="_blank">Zalo</a>
        </div>
      </div>
    </div>
  `;
}

function renderHeader() {
  const el = document.getElementById('header');
  if (!el || !siteData) return;
  el.innerHTML = `
    <div class="container">
      <div class="header-inner">
        <a href="../index.html" class="logo">
          <img src="${siteData.site.logo}" alt="${siteData.site.name}"
            onerror="this.outerHTML='<div style=\\'font-size:1.8rem;font-weight:900;font-family:Montserrat,sans-serif;\\'><span>H</span><span style=\\'color:#e00;\\'>Car</span></div>'">
        </a>
        <div class="search-bar">
          <input type="text" placeholder="Tìm kiếm thảm lót sàn theo dòng xe..." id="searchInput">
          <button class="search-btn" onclick="handleSearch()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          </button>
        </div>
        <div class="header-actions">
          <div class="header-phone">
            <div class="icon">
              <svg viewBox="0 0 24 24" fill="currentColor" style="width:16px;height:16px;"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57-.11.35-.02.74-.24 1.02l-2.21 2.2z"/></svg>
            </div>
            <div>
              <div class="label">Mua hàng Online</div>
              <div class="number">${siteData.site.phone}</div>
            </div>
          </div>
          <a href="../index.html#" class="header-cart" id="cartBtn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
            <span class="cart-count" id="cartCount">0</span>
          </a>
          <button class="hamburger" id="hamburger" aria-label="Menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderNav() {
  const el = document.getElementById('nav');
  if (!el || !siteData) return;
  const links = siteData.navigation.map(n =>
    `<a href="${n.id === 'home' ? '../index.html' : n.url}">${n.label}</a>`
  ).join('');
  el.innerHTML = `<div class="container"><nav class="nav-inner">${links}</nav></div>`;
}

function renderFeaturesBar() {
  const el = document.getElementById('featuresBar');
  if (!el || !siteData) return;
  const iconPaths = {
    'shield-check': '<path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>',
    'truck': '<path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/><path d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1"/>',
    'credit-card': '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
    'refresh-cw': '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>',
    'headphones': '<path d="M3 18v-6a9 9 0 0118 0v6"/><path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z"/>'
  };
  const items = siteData.features.map(f => `
    <div class="feature-item">
      <div class="icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;">${iconPaths[f.icon] || ''}</svg>
      </div>
      <div class="text">
        <div class="title">${f.title}</div>
        <div class="desc">${f.description}</div>
      </div>
    </div>
  `).join('');
  el.innerHTML = `<div class="features-bar-inner">${items}</div>`;
}

// =============================================
// BREADCRUMB
// =============================================
function renderBreadcrumb() {
  const el = document.getElementById('breadcrumb');
  if (!el || !currentProduct) return;
  el.innerHTML = `
    <div class="container">
      <div class="breadcrumb-inner">
        <a href="../index.html">Trang chủ</a>
        <span>›</span>
        <a href="../index.html#products">Sản phẩm</a>
        <span>›</span>
        <a href="../index.html#products">${currentProduct.brand} ${currentProduct.model}</a>
        <span>›</span>
        <span class="current">${currentProduct.shortName}</span>
      </div>
    </div>
  `;
}

// =============================================
// PRODUCT DETAIL
// =============================================
function renderProductDetail() {
  const el = document.getElementById('productDetail');
  if (!el || !currentProduct) return;

  const reviews = siteData.reviews.filter(r => r.productId === currentProduct.id);

  el.innerHTML = `
    <div class="container">
      <div class="product-detail-inner">
        <!-- GALLERY -->
        <div class="product-gallery" id="productGallery">
          ${renderGallery()}
        </div>

        <!-- INFO PANEL -->
        <div class="product-info" id="productInfoPanel">
          ${renderInfoPanel()}
        </div>
      </div>

      <!-- TABS SECTION -->
      <div class="product-tabs-section">
        <div class="tabs-nav">
          <button class="tab-btn active" data-tab="description">Mô Tả Sản Phẩm</button>
          <button class="tab-btn" data-tab="specs">Thông Số Kỹ Thuật</button>
          <button class="tab-btn" data-tab="reviews">Đánh Giá (${reviews.length})</button>
          <button class="tab-btn" data-tab="shipping">Vận Chuyển & Bảo Hành</button>
        </div>

        <div class="tab-content active" id="tab-description">
          ${renderDescriptionTab()}
        </div>
        <div class="tab-content" id="tab-specs">
          ${renderSpecsTab()}
        </div>
        <div class="tab-content" id="tab-reviews">
          ${renderReviewsTab(reviews)}
        </div>
        <div class="tab-content" id="tab-shipping">
          ${renderShippingTab()}
        </div>
      </div>
    </div>
  `;

  // Init tab switching
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}

function renderGallery() {
  const images = currentProduct.images;
  const thumbs = images.map((img, i) => `
    <div class="gallery-thumb ${i === 0 ? 'active' : ''}" data-index="${i}" onclick="changeMainImage(${i})">
      <img src="${img}" alt="${currentProduct.name} ảnh ${i + 1}" loading="lazy"
        onerror="this.src='data:image/svg+xml,<svg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 100 100\\'><rect width=\\'100\\' height=\\'100\\' fill=\\'%23f0f0f0\\'/></svg>'">
    </div>
  `).join('');

  const badgeHtml = currentProduct.badge
    ? `<span class="badge badge-red">${currentProduct.badge}</span>`
    : '';

  return `
    <div class="gallery-main" id="galleryMain" onclick="openLightbox()">
      <img src="${images[0]}" alt="${currentProduct.name}" id="mainImage"
        onerror="this.src='data:image/svg+xml,<svg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 400 400\\'><rect width=\\'400\\' height=\\'400\\' fill=\\'%23f5f5f5\\'/><text x=\\'50%\\' y=\\'50%\\' text-anchor=\\'middle\\' dy=\\'.3em\\' fill=\\'%23aaa\\' font-size=\\'16\\'>HCar Product</text></svg>'">
      <div class="gallery-badge-wrap">${badgeHtml}</div>
      <div class="gallery-zoom-hint">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
        Phóng to
      </div>
    </div>
    <div class="gallery-thumbs" id="galleryThumbs">${thumbs}</div>
  `;
}

function renderInfoPanel() {
  const price = currentProduct.price + (selectedVariant?.priceAdd || 0);

  const variantBtns = currentProduct.variants.map(v => `
    <button class="variant-btn ${v.id === selectedVariant?.id ? 'active' : ''}"
      data-variant-id="${v.id}" onclick="selectVariant('${v.id}')">
      ${v.name}${v.priceAdd > 0 ? ` <small style="opacity:0.8">+${formatPrice(v.priceAdd)}</small>` : ''}
    </button>
  `).join('');

  const yearOptions = currentProduct.yearOptions?.map(y =>
    `<option value="${y}" ${y === selectedYear ? 'selected' : ''}>${y}</option>`
  ).join('') || '';

  const highlights = [
    'Khuôn đúc 3D chính xác 100%',
    'Chất liệu TPE không độc hại',
    'Không mùi, không ngấm nước',
    'Miễn phí vận chuyển toàn quốc',
    'Đổi trả trong 15 ngày',
    'Bảo hành 12 tháng'
  ];

  return `
    <!-- Brand tag -->
    <div class="product-brand-tag">
      <svg viewBox="0 0 24 24" fill="currentColor" style="width:12px;height:12px;"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
      ${currentProduct.brand} · ${currentProduct.model} · ${currentProduct.years}
    </div>

    <!-- Product Name -->
    <h1 class="product-detail-name">${currentProduct.name}</h1>

    <!-- Meta Row -->
    <div class="product-meta-row">
      <div class="product-rating">
        <div class="stars">${createStars(currentProduct.rating)}</div>
        <span class="rating-num">${currentProduct.rating}</span>
      </div>
      <span class="divider-dot">·</span>
      <span class="review-count">${currentProduct.reviewCount} đánh giá</span>
      <span class="divider-dot">·</span>
      <span class="sold-count">Đã bán ${currentProduct.soldCount}</span>
      <div class="stock-status in-stock">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        Còn hàng
      </div>
    </div>

    <!-- Price -->
    <div class="product-price-section">
      <div class="price-main" id="currentPrice">${formatPrice(price)}</div>
      <div class="price-original-row">
        <span class="price-strike" id="originalPrice">${formatPrice(currentProduct.originalPrice + (selectedVariant?.priceAdd || 0))}</span>
        <span class="save-badge">Tiết kiệm ${currentProduct.discount}%</span>
      </div>
      <div class="limited-offer">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>
        Ưu đãi có hạn – Đặt hàng ngay!
      </div>
    </div>

    <!-- Loại / Variant -->
    <div class="variant-section">
      <div class="variant-label">
        Loại: <span class="selected-variant" id="selectedVariantName">${selectedVariant?.name || ''}</span>
      </div>
      <div class="variant-grid" id="variantGrid">${variantBtns}</div>
    </div>

    <!-- Năm sản xuất -->
    ${yearOptions ? `
    <div class="variant-section">
      <div class="variant-label">Năm sản xuất:</div>
      <select class="year-select" id="yearSelect" onchange="selectYear(this.value)">
        ${yearOptions}
      </select>
    </div>
    ` : ''}

    <!-- Purchase -->
    <div class="purchase-section">
      <div class="quantity-control">
        <button class="qty-btn" onclick="changeQty(-1)">−</button>
        <input type="number" class="qty-input" value="1" min="1" max="99" id="qtyInput" onchange="setQty(this.value)">
        <button class="qty-btn" onclick="changeQty(1)">+</button>
      </div>
      <button class="buy-btn" onclick="buyNow()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
        MUA NGAY
      </button>
      <button class="cart-btn" onclick="addToCartDetail()" title="Thêm vào giỏ">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.99-1.61L23 6H6"/></svg>
      </button>
    </div>

    <!-- Highlights -->
    <div class="product-highlights">
      ${highlights.map(h => `
        <div class="highlight-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          ${h}
        </div>
      `).join('')}
    </div>

    <!-- Shipping -->
    <div class="shipping-section">
      <div class="shipping-row">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/><path d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1"/></svg>
        <span class="shipping-label">Vận chuyển:</span>
        <span class="shipping-value"><span>Miễn phí</span> toàn quốc, giao trong 24-48h</span>
      </div>
      <div class="shipping-row">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
        <span class="shipping-label">Đổi trả:</span>
        <span class="shipping-value">Trong <span>15 ngày</span> nếu không hài lòng</span>
      </div>
      <div class="shipping-row">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        <span class="shipping-label">Bảo hành:</span>
        <span class="shipping-value"><span>12 tháng</span> online toàn quốc</span>
      </div>
      <div class="shipping-row">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
        <span class="shipping-label">Thanh toán:</span>
        <span class="shipping-value">Thanh toán <span>khi nhận hàng</span> (COD)</span>
      </div>
    </div>

    <!-- Payment logos -->
    <div class="payment-section">
      <span class="payment-label">Thanh toán:</span>
      <div class="payment-logos">
        ${siteData.paymentMethods.map(p => `<span class="pay-logo">${p.toUpperCase()}</span>`).join('')}
      </div>
    </div>
  `;
}

// =============================================
// TAB CONTENT
// =============================================
function renderDescriptionTab() {
  const desc = currentProduct.description || '';
  const features = currentProduct.features || [];

  return `
    <div class="desc-grid">
      <div>
        <p class="desc-intro">${desc.replace(/\n/g, '<br>')}</p>
        <h3 class="highlight-title">⭐ Tiêu Chuẩn 5 Không</h3>
        <ul class="highlight-list">
          <li>KHÔNG mùi – An toàn cho sức khỏe người dùng</li>
          <li>KHÔNG ngấm nước – Chống thấm tuyệt đối 100%</li>
          <li>KHÔNG lạnh – Phù hợp mọi điều kiện thời tiết</li>
          <li>KHÔNG trơn – Bề mặt gai chống trượt an toàn</li>
          <li>KHÔNG phai màu – Giữ màu bền theo thời gian</li>
        </ul>
      </div>
      <div>
        <h3 class="highlight-title">✅ Tính Năng Nổi Bật</h3>
        <ul class="highlight-list">
          ${features.map(f => `<li>${f}</li>`).join('')}
        </ul>
        <div style="margin-top:24px;padding:20px;background:rgba(220,0,0,0.04);border-left:4px solid #e00;border-radius:0 8px 8px 0;">
          <strong style="color:#e00;font-size:0.9rem;">🎁 ƯU ĐÃI ĐẶC BIỆT</strong>
          <p style="margin-top:8px;font-size:0.85rem;color:#555;line-height:1.6;">Đặt hàng hôm nay nhận ngay ưu đãi giảm 20% + miễn phí vận chuyển toàn quốc + bảo hành 12 tháng chính hãng.</p>
        </div>
      </div>
    </div>
  `;
}

function renderSpecsTab() {
  const specs = currentProduct.specifications || {};
  const specLabels = {
    material: 'Chất liệu',
    thickness: 'Độ dày',
    color: 'Màu sắc',
    rows: 'Số hàng ghế',
    warranty: 'Bảo hành'
  };

  const rows = Object.entries(specs).map(([key, val]) => `
    <tr>
      <td>${specLabels[key] || key}</td>
      <td>${val}</td>
    </tr>
  `).join('');

  return `
    <div style="max-width:600px;">
      <h3 class="highlight-title">Thông Số Kỹ Thuật Chi Tiết</h3>
      <table class="specs-table">
        <tr><td>Thương hiệu</td><td>HCar</td></tr>
        <tr><td>Hãng xe</td><td>${currentProduct.brand}</td></tr>
        <tr><td>Model xe</td><td>${currentProduct.model}</td></tr>
        <tr><td>Năm sản xuất</td><td>${currentProduct.years}</td></tr>
        ${rows}
        <tr><td>Xuất xứ</td><td>Việt Nam</td></tr>
        <tr><td>Tiêu chuẩn</td><td>5 KHÔNG – Không mùi, không ngấm nước, không lạnh, không trơn, không phai màu</td></tr>
      </table>
    </div>
  `;
}

function renderReviewsTab(reviews) {
  const avgRating = currentProduct.rating;
  const totalReviews = currentProduct.reviewCount;

  // Distribution mock
  const dist = [
    { star: 5, pct: 78, count: Math.round(totalReviews * 0.78) },
    { star: 4, pct: 15, count: Math.round(totalReviews * 0.15) },
    { star: 3, pct: 5,  count: Math.round(totalReviews * 0.05) },
    { star: 2, pct: 1,  count: Math.round(totalReviews * 0.01) },
    { star: 1, pct: 1,  count: Math.round(totalReviews * 0.01) }
  ];

  const barRows = dist.map(d => `
    <div class="review-bar-row">
      <span class="bar-label">${d.star} ★</span>
      <div class="bar-track"><div class="bar-fill" style="width:${d.pct}%"></div></div>
      <span class="bar-count">${d.count}</span>
    </div>
  `).join('');

  const reviewCards = reviews.length > 0
    ? reviews.map(r => `
      <div class="review-card">
        <div class="review-card-top">
          <div class="review-avatar">${r.author.charAt(0)}</div>
          <div>
            <div class="review-author-name">${r.author}</div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="review-date">${formatDate(r.date)}</span>
              ${r.verified ? `<span class="review-verified"><svg viewBox="0 0 24 24" fill="currentColor" style="width:11px;height:11px;"><path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg> Đã mua hàng</span>` : ''}
            </div>
          </div>
        </div>
        <div class="review-card-stars">${createStars(r.rating)}</div>
        <p class="review-card-text">${r.content}</p>
        <div style="margin-top:10px;font-size:0.75rem;color:#aaa;">${r.helpfulCount} người thấy hữu ích</div>
      </div>
    `).join('')
    : `<div style="text-align:center;padding:40px;color:#aaa;">Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá sản phẩm này!</div>`;

  return `
    <div class="reviews-header">
      <div class="review-summary">
        <div class="review-big-score">${avgRating}</div>
        <div class="review-big-stars">${createStars(avgRating)}</div>
        <div class="review-total">${totalReviews} đánh giá</div>
      </div>
      <div class="review-bars">${barRows}</div>
    </div>
    <div class="reviews-list">${reviewCards}</div>
    <div style="text-align:center;margin-top:28px;">
      <button class="btn btn-outline" onclick="showToast('Tính năng viết đánh giá sẽ ra mắt sớm!')">
        ✍️ Viết Đánh Giá
      </button>
    </div>
  `;
}

function renderShippingTab() {
  return `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:24px;">
      <div style="background:#f8f9fa;border-radius:12px;padding:28px;">
        <h3 style="font-weight:800;font-size:1rem;margin-bottom:16px;text-transform:uppercase;">🚚 Chính Sách Vận Chuyển</h3>
        <ul style="display:flex;flex-direction:column;gap:12px;font-size:0.88rem;color:#555;line-height:1.6;">
          <li>✅ Miễn phí vận chuyển toàn quốc cho tất cả đơn hàng</li>
          <li>✅ Giao hàng trong 24-48 giờ với đơn nội thành Hà Nội, TP.HCM</li>
          <li>✅ Giao hàng 2-4 ngày các tỉnh thành khác</li>
          <li>✅ Đóng gói cẩn thận, an toàn trong suốt quá trình vận chuyển</li>
          <li>✅ Có thể theo dõi đơn hàng trực tuyến</li>
          <li>✅ Hỗ trợ COD – Thanh toán khi nhận hàng</li>
        </ul>
      </div>
      <div style="background:#f8f9fa;border-radius:12px;padding:28px;">
        <h3 style="font-weight:800;font-size:1rem;margin-bottom:16px;text-transform:uppercase;">🔄 Chính Sách Đổi Trả</h3>
        <ul style="display:flex;flex-direction:column;gap:12px;font-size:0.88rem;color:#555;line-height:1.6;">
          <li>✅ Đổi trả miễn phí trong vòng 15 ngày kể từ ngày nhận hàng</li>
          <li>✅ Hoàn tiền 100% nếu sản phẩm bị lỗi do nhà sản xuất</li>
          <li>✅ Đổi sản phẩm khác nếu không vừa ý (chưa qua sử dụng)</li>
          <li>✅ Quy trình đổi trả đơn giản, nhanh chóng</li>
          <li>✅ Hỗ trợ 24/7 qua hotline và Zalo</li>
        </ul>
      </div>
      <div style="background:#f8f9fa;border-radius:12px;padding:28px;">
        <h3 style="font-weight:800;font-size:1rem;margin-bottom:16px;text-transform:uppercase;">🛡️ Chính Sách Bảo Hành</h3>
        <ul style="display:flex;flex-direction:column;gap:12px;font-size:0.88rem;color:#555;line-height:1.6;">
          <li>✅ Bảo hành chính hãng 12 tháng</li>
          <li>✅ Bảo hành online toàn quốc – không cần mang xe đến cửa hàng</li>
          <li>✅ Bảo hành lỗi kỹ thuật, sứt vỡ do sản xuất</li>
          <li>✅ Hỗ trợ kỹ thuật lắp đặt miễn phí</li>
          <li>✅ Cam kết sản phẩm chính hãng, không hàng giả hàng nhái</li>
        </ul>
      </div>
    </div>
  `;
}

// =============================================
// RELATED PRODUCTS
// =============================================
function renderRelatedProducts() {
  const el = document.getElementById('relatedProducts');
  if (!el || !siteData || !currentProduct) return;

  const related = siteData.products
    .filter(p => p.id !== currentProduct.id &&
      (p.brand === currentProduct.brand || p.category === currentProduct.category))
    .slice(0, 4);

  if (related.length === 0) return;

  const cards = related.map(p => createProductCard(p)).join('');

  el.innerHTML = `
    <div class="related-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Sản Phẩm <span>Liên Quan</span></h2>
          <div class="underline"></div>
        </div>
        <div class="product-grid">${cards}</div>
      </div>
    </div>
  `;
}

// =============================================
// FOOTER
// =============================================
function renderFooter() {
  const el = document.getElementById('footer');
  if (!el || !siteData) return;

  el.innerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <div class="logo-wrap">
              <img src="${siteData.site.logo}" alt="${siteData.site.name}" style="height:48px;"
                onerror="this.style.display='none'">
            </div>
            <p class="tagline">Chuyên cung cấp thảm lót sàn ô tô cao cấp, khuôn đúc chính xác cho mọi dòng xe tại Việt Nam.</p>
            <div class="contact-item">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57-.11.35-.02.74-.24 1.02l-2.21 2.2z"/></svg>
              <span>${siteData.site.phone}</span>
            </div>
            <div class="contact-item">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
              <span>${siteData.site.email}</span>
            </div>
            <div class="footer-social">
              <a href="${siteData.site.socialLinks.facebook}" class="social-btn" target="_blank">Fb</a>
              <a href="${siteData.site.socialLinks.zalo}" class="social-btn" target="_blank">Zl</a>
              <a href="${siteData.site.socialLinks.youtube}" class="social-btn" target="_blank">Yt</a>
              <a href="${siteData.site.socialLinks.tiktok}" class="social-btn" target="_blank">Tk</a>
            </div>
          </div>
          <div class="footer-col">
            <h3>Sản Phẩm</h3>
            <ul>
              ${siteData.categories.map(c => `<li><a href="../index.html#products">${c.name}</a></li>`).join('')}
            </ul>
          </div>
          <div class="footer-col">
            <h3>Hãng Xe</h3>
            <ul>
              ${siteData.brands.slice(0, 8).map(b => `<li><a href="../index.html#brands">${b.name}</a></li>`).join('')}
            </ul>
          </div>
          <div class="footer-col">
            <h3>Hỗ Trợ</h3>
            <ul>
              <li><a href="#">Chính sách đổi trả</a></li>
              <li><a href="#">Chính sách bảo hành</a></li>
              <li><a href="#">Hướng dẫn mua hàng</a></li>
              <li><a href="#">Câu hỏi thường gặp</a></li>
              <li><a href="#">Liên hệ hỗ trợ</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div class="container">
        <div class="footer-bottom">
          <p>© 2024 HCar – Bảo vệ sàn xe yêu. Thiết kế bởi HCar Team.</p>
          <div class="footer-payment">
            ${siteData.paymentMethods.map(p => `<span class="payment-badge">${p.toUpperCase()}</span>`).join('')}
          </div>
        </div>
      </div>
    </footer>
  `;
}

// =============================================
// INTERACTIONS
// =============================================
function changeMainImage(index) {
  currentImageIndex = index;
  const mainImg = document.getElementById('mainImage');
  if (mainImg && currentProduct.images[index]) {
    mainImg.style.opacity = '0';
    setTimeout(() => {
      mainImg.src = currentProduct.images[index];
      mainImg.style.opacity = '1';
    }, 200);
  }
  document.querySelectorAll('.gallery-thumb').forEach((t, i) => {
    t.classList.toggle('active', i === index);
  });
}

function selectVariant(variantId) {
  selectedVariant = currentProduct.variants.find(v => v.id === variantId);
  if (!selectedVariant) return;

  // Update buttons
  document.querySelectorAll('.variant-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.variantId === variantId);
  });

  // Update selected label
  const nameEl = document.getElementById('selectedVariantName');
  if (nameEl) nameEl.textContent = selectedVariant.name;

  // Update price
  updatePriceDisplay();
}

function selectYear(year) {
  selectedYear = year;
}

function changeQty(delta) {
  quantity = Math.max(1, Math.min(99, quantity + delta));
  const input = document.getElementById('qtyInput');
  if (input) input.value = quantity;
}

function setQty(val) {
  quantity = Math.max(1, Math.min(99, parseInt(val) || 1));
  const input = document.getElementById('qtyInput');
  if (input) input.value = quantity;
}

function updatePriceDisplay() {
  const basePrice = currentProduct.price + (selectedVariant?.priceAdd || 0);
  const origPrice = currentProduct.originalPrice + (selectedVariant?.priceAdd || 0);

  const priceEl = document.getElementById('currentPrice');
  const origEl = document.getElementById('originalPrice');

  if (priceEl) priceEl.textContent = formatPrice(basePrice);
  if (origEl) origEl.textContent = formatPrice(origPrice);
}

function addToCartDetail() {
  if (!currentProduct) return;
  const existing = cart.find(i => i.id === currentProduct.id && i.variantId === selectedVariant?.id);
  if (existing) {
    existing.qty += quantity;
  } else {
    cart.push({
      id: currentProduct.id,
      variantId: selectedVariant?.id,
      name: currentProduct.name,
      variant: selectedVariant?.name,
      price: currentProduct.price + (selectedVariant?.priceAdd || 0),
      qty: quantity
    });
  }
  localStorage.setItem('hcar_cart', JSON.stringify(cart));
  updateCartCount();
  showToast(`✅ Đã thêm ${quantity} sản phẩm vào giỏ hàng!`);
}

function buyNow() {
  addToCartDetail();
  showToast('🎉 Đặt hàng thành công! Shop sẽ liên hệ xác nhận trong 30 phút.');
}

function switchTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.toggle('active', content.id === `tab-${tabId}`);
  });
}

// =============================================
// LIGHTBOX
// =============================================
function openLightbox() {
  let lb = document.getElementById('imageLightbox');
  if (!lb) {
    lb = document.createElement('div');
    lb.id = 'imageLightbox';
    lb.className = 'lightbox';
    lb.innerHTML = `
      <img src="" alt="" id="lightboxImg">
      <button class="lightbox-close" onclick="closeLightbox()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
      </button>
    `;
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });
    document.body.appendChild(lb);
  }
  const img = lb.querySelector('#lightboxImg');
  if (img && currentProduct.images[currentImageIndex]) {
    img.src = currentProduct.images[currentImageIndex];
  }
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('imageLightbox')?.classList.remove('open');
  document.body.style.overflow = '';
}

// =============================================
// MOBILE DRAWER
// =============================================
function openDrawer() {
  if (!siteData) return;
  let drawer = document.getElementById('mobileDrawer');
  if (!drawer) {
    drawer = document.createElement('div');
    drawer.id = 'mobileDrawer';
    drawer.className = 'mobile-drawer';
    drawer.innerHTML = `
      <div class="drawer-header">
        <img src="${siteData.site.logo}" alt="HCar" style="height:36px;filter:brightness(0)invert(1);" onerror="this.style.display='none'">
        <button id="drawerClose" class="drawer-close">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>
      <nav class="drawer-nav">
        ${siteData.navigation.map(n => `<a href="${n.id === 'home' ? '../index.html' : n.url}">› ${n.label}</a>`).join('')}
      </nav>
      <div class="drawer-contact">
        <a href="tel:${siteData.site.phone}">
          <svg viewBox="0 0 24 24" fill="currentColor" style="width:18px;height:18px;"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57-.11.35-.02.74-.24 1.02l-2.21 2.2z"/></svg>
          ${siteData.site.phone}
        </a>
      </div>
    `;
    document.body.appendChild(drawer);
    const overlay = document.createElement('div');
    overlay.className = 'mobile-overlay';
    overlay.id = 'mobileOverlay';
    document.body.appendChild(overlay);
  }
  drawer.classList.add('open');
  document.getElementById('mobileOverlay')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  document.getElementById('mobileDrawer')?.classList.remove('open');
  document.getElementById('mobileOverlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

// =============================================
// SEARCH
// =============================================
function handleSearch() {
  const query = document.getElementById('searchInput')?.value?.trim();
  if (query) {
    window.location.href = `../index.html?search=${encodeURIComponent(query)}`;
  }
}

// =============================================
// CART COUNT
// =============================================
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const el = document.getElementById('cartCount');
  if (el) el.textContent = count;
}

// =============================================
// PRODUCT CARD (for related)
// =============================================
function createProductCard(product) {
  const stars = createStars(product.rating);
  const badgeHtml = product.badge
    ? `<div class="product-card-badge"><span class="badge badge-red">${product.badge}</span></div>`
    : '';
  return `
    <div class="product-card" onclick="goToDetail('${product.slug}')">
      <div class="product-card-img">
        <img src="${product.thumbnail}" alt="${product.name}" loading="lazy"
          onerror="this.src='data:image/svg+xml,<svg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 300 300\\'><rect width=\\'300\\' height=\\'300\\' fill=\\'%23f0f0f0\\'/></svg>'">
        ${badgeHtml}
        <div class="product-card-actions">
          <button class="action-btn" onclick="event.stopPropagation();" title="Thêm vào giỏ">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.99-1.61L23 6H6"/></svg>
          </button>
        </div>
      </div>
      <div class="product-card-info">
        <div class="product-card-meta"><span class="brand-tag">${product.brand}</span></div>
        <h3 class="product-card-name">${product.name}</h3>
        <div class="product-card-rating">
          <div class="stars">${stars}</div>
          <span class="rating-text">${product.rating} (${product.reviewCount})</span>
        </div>
        <div class="product-card-price">
          <span class="price-current">${formatPrice(product.price)}</span>
          <span class="price-original">${formatPrice(product.originalPrice)}</span>
          <span class="price-discount">-${product.discount}%</span>
        </div>
        <a href="product-detail.html?slug=${product.slug}" class="product-card-btn" onclick="event.stopPropagation()">Xem chi tiết</a>
      </div>
    </div>
  `;
}

function goToDetail(slug) {
  window.location.href = `product-detail.html?slug=${slug}`;
}

// =============================================
// EVENT LISTENERS
// =============================================
function initEventListeners() {
  document.addEventListener('click', (e) => {
    if (e.target.closest('#hamburger')) openDrawer();
    if (e.target.classList.contains('mobile-overlay')) closeDrawer();
    if (e.target.closest('#drawerClose')) closeDrawer();
    if (e.key === 'Escape') {
      closeLightbox();
      closeDrawer();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeDrawer();
    }
    if (e.key === 'Enter' && document.activeElement?.id === 'searchInput') {
      handleSearch();
    }
  });

  const scrollTop = document.getElementById('scrollTop');
  if (scrollTop) {
    window.addEventListener('scroll', () => {
      scrollTop.classList.toggle('show', window.scrollY > 400);
    });
    scrollTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

// =============================================
// UTILITIES
// =============================================
function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

function createStars(rating) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    const filled = i <= Math.round(rating);
    html += `<svg viewBox="0 0 24 24" style="width:${filled ? '14' : '14'}px;height:14px;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="${filled ? '#facc15' : 'none'}" stroke="${filled ? '#facc15' : '#ccc'}" stroke-width="1.5"/></svg>`;
  }
  return html;
}

function showToast(message, duration = 3500) {
  let toast = document.getElementById('globalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.className = 'toast';
    toast.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
      <span class="toast-msg"></span>
    `;
    document.body.appendChild(toast);
  }
  toast.querySelector('.toast-msg').textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.remove('show'), duration);
}

// =============================================
// BOOT
// =============================================
document.addEventListener('DOMContentLoaded', init);
