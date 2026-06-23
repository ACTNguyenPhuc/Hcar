/* =============================================
   HCar Website - Main JavaScript
   ============================================= */

// =============================================
// PATH RESOLUTION
// =============================================
// Detect if running from root (index.html) or pages/ subdirectory
const IS_ROOT = !window.location.pathname.includes('/pages/');
const BASE_PATH = IS_ROOT ? '' : '../';

function resolvePath(path) {
  // Paths in mockdata start with "../" for use from pages/
  // Strip leading "../" when at root level
  if (IS_ROOT && path.startsWith('../')) {
    return path.slice(3);
  }
  return path;
}

// =============================================
// GLOBAL STATE
// =============================================
let siteData = null;
let cart = JSON.parse(localStorage.getItem('hcar_cart') || '[]');
let currentBannerIndex = 0;
let bannerInterval = null;

// =============================================
// INIT
// =============================================
async function init() {
  try {
    siteData = await loadData();
    renderPage();
    initEventListeners();
    updateCartCount();
  } catch (error) {
    console.error('Failed to load data:', error);
  }
}

// =============================================
// DATA LOADER
// =============================================
async function loadData() {
  const path = IS_ROOT ? 'js/mockdata.json' : '../js/mockdata.json';
  const response = await fetch(path);
  if (!response.ok) throw new Error('Failed to load mockdata.json');
  return response.json();
}

// =============================================
// RENDER PAGE
// =============================================
function renderPage() {
  renderTopBar();
  renderHeader();
  renderNav();
  renderFeaturesBar();
  renderHeroSlider();
  renderCategories();
  renderProducts();
  renderBrands();
  renderBenefits();
  renderTestimonials();
  renderFooter();
  startBannerSlider();
}

// =============================================
// TOP BAR
// =============================================
function renderTopBar() {
  const el = document.getElementById('topbar');
  if (!el || !siteData) return;
  el.innerHTML = `
    <div class="container">
      <div class="topbar-inner">
        <div class="topbar-links">
          <a href="tel:${siteData.site.phone}">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57-.11.35-.02.74-.24 1.02l-2.21 2.2z"/></svg>
            ${siteData.site.phone}
          </a>
          <a href="mailto:${siteData.site.email}">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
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



// =============================================
// HEADER
// =============================================
function renderHeader() {
  const el = document.getElementById('header');
  if (!el || !siteData) return;
  el.innerHTML = `
    <div class="container">
      <div class="header-inner">
        <a href="${IS_ROOT ? 'index.html' : '../index.html'}" class="logo">
          <img src="${resolvePath(siteData.site.logo)}" alt="${siteData.site.name}" onerror="this.outerHTML='<div style=\\'font-size:1.8rem;font-weight:900;font-family:Montserrat,sans-serif;\\'><span>H</span><span style=\\'color:#e00;\\'>Car</span></div>'">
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
          <a href="#" class="header-cart" id="cartBtn">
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

// =============================================
// NAVIGATION
// =============================================
function renderNav() {
  const el = document.getElementById('nav');
  if (!el || !siteData) return;
  const links = siteData.navigation.map(n => 
    `<a href="${n.url}" class="${n.id === 'home' ? 'active' : ''}">${n.label}</a>`
  ).join('');
  el.innerHTML = `<div class="container"><nav class="nav-inner">${links}</nav></div>`;
}

// =============================================
// FEATURES BAR
// =============================================
function renderFeaturesBar() {
  const el = document.getElementById('featuresBar');
  if (!el || !siteData) return;
  const icons = {
    'shield-check': '<path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>',
    'truck': '<path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/><path d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"/>',
    'credit-card': '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
    'refresh-cw': '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>',
    'headphones': '<path d="M3 18v-6a9 9 0 0118 0v6"/><path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z"/>'
  };
  const items = siteData.features.map(f => `
    <div class="feature-item">
      <div class="icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;">
          ${icons[f.icon] || ''}
        </svg>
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
// HERO SLIDER
// =============================================
function renderHeroSlider() {
  const el = document.getElementById('hero');
  if (!el || !siteData) return;

  const slideImgs = [
    resolvePath(siteData.products[0]?.thumbnail || ''),
    resolvePath(siteData.products[1]?.thumbnail || ''),
    resolvePath(siteData.products[2]?.thumbnail || '')
  ];

  const slides = siteData.banners.map((b, i) => `
    <div class="hero-slide ${i === 0 ? 'active' : ''}" style="background: ${b.bgGradient};">
      <div class="hero-content">
        <div class="hero-badge">${b.badge}</div>
        <h1 class="hero-title">${formatHeroTitle(b.title)}</h1>
        <p class="hero-subtitle">${b.subtitle}</p>
        <p class="hero-desc">${b.description}</p>
        <div class="hero-cta">
          <a href="${b.ctaUrl}" class="btn btn-primary">${b.cta}</a>
          <a href="tel:${siteData.site.phone}" class="btn" style="background:rgba(255,255,255,0.12);color:white;border:1px solid rgba(255,255,255,0.25);">
            <svg viewBox="0 0 24 24" fill="currentColor" style="width:16px;height:16px;"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57-.11.35-.02.74-.24 1.02l-2.21 2.2z"/></svg>
            Gọi ngay
          </a>
        </div>
      </div>
      <div class="hero-decoration">
        <div class="hero-img-wrap">
          <img src="${slideImgs[i]}" alt="${b.title}" onerror="this.parentElement.style.display='none'">
        </div>
      </div>
    </div>
  `).join('');

  const dots = siteData.banners.map((_, i) => 
    `<button class="hero-dot ${i === 0 ? 'active' : ''}" data-index="${i}" aria-label="Slide ${i+1}"></button>`
  ).join('');

  el.innerHTML = `
    <div class="hero-slider" id="heroSlider">
      ${slides}
      <div class="hero-controls">${dots}</div>
      <button class="hero-arrow hero-prev" id="heroPrev" aria-label="Trước">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <button class="hero-arrow hero-next" id="heroNext" aria-label="Tiếp">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>
  `;
}

function formatHeroTitle(title) {
  // Make certain words red
  const keywords = ['TPE', 'Rối A2', 'Miễn Phí'];
  let result = title;
  keywords.forEach(kw => {
    result = result.replace(kw, `<span>${kw}</span>`);
  });
  return result;
}

function startBannerSlider() {
  bannerInterval = setInterval(() => goToSlide((currentBannerIndex + 1) % 3), 5000);
}

function goToSlide(index) {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  if (!slides.length) return;

  slides[currentBannerIndex]?.classList.add('prev');
  setTimeout(() => slides[currentBannerIndex]?.classList.remove('prev'), 600);

  slides[currentBannerIndex]?.classList.remove('active');
  dots[currentBannerIndex]?.classList.remove('active');

  currentBannerIndex = index;

  slides[currentBannerIndex]?.classList.add('active');
  dots[currentBannerIndex]?.classList.add('active');
}

// =============================================
// CATEGORIES
// =============================================
function renderCategories() {
  const el = document.getElementById('categories');
  if (!el || !siteData) return;
  const cards = siteData.categories.map(c => `
    <div class="category-card" onclick="filterByCategory('${c.id}')">
      <div class="category-icon">${c.icon}</div>
      <div class="category-name">${c.name}</div>
      <div class="category-count">${c.count} sản phẩm</div>
    </div>
  `).join('');
  el.innerHTML = `
    <div class="section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Danh Mục <span>Sản Phẩm</span></h2>
          <div class="underline"></div>
        </div>
        <div class="category-grid">${cards}</div>
      </div>
    </div>
  `;
}

// =============================================
// PRODUCTS
// =============================================
function renderProducts(filter = 'all') {
  const el = document.getElementById('products');
  if (!el || !siteData) return;

  let products = siteData.products;
  if (filter !== 'all') {
    products = products.filter(p => p.category === filter);
  }

  const filterTabs = `
    <div class="filter-tab active" data-filter="all">Tất cả</div>
    ${siteData.categories.map(c => 
      `<div class="filter-tab" data-filter="${c.id}">${c.name}</div>`
    ).join('')}
  `;

  const cards = products.map(p => createProductCard(p)).join('');

  el.innerHTML = `
    <div class="section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Sản Phẩm <span>Nổi Bật</span></h2>
          <div class="underline"></div>
          <p class="section-subtitle">Thảm lót sàn ô tô cao cấp, khuôn đúc chính xác cho mọi dòng xe</p>
        </div>
        <div class="products-controls">
          <div class="filter-tabs" id="filterTabs">${filterTabs}</div>
          <select class="sort-select" id="sortSelect">
            <option value="default">Mặc định</option>
            <option value="price-asc">Giá tăng dần</option>
            <option value="price-desc">Giá giảm dần</option>
            <option value="rating">Đánh giá cao</option>
            <option value="sold">Bán chạy nhất</option>
          </select>
        </div>
        <div class="product-grid" id="productGrid">${cards}</div>
        <div class="pagination" id="pagination">
          <button class="page-btn active">1</button>
          <button class="page-btn">2</button>
          <button class="page-btn">3</button>
          <button class="page-btn">›</button>
        </div>
      </div>
    </div>
  `;

  // Re-attach event listeners for filter tabs
  initFilterTabs();
  initSortSelect();
}

function createProductCard(product) {
  const stars = createStars(product.rating);
  const badgeHtml = product.badge ? `<div class="product-card-badge"><span class="badge badge-red">${product.badge}</span></div>` : '';
  return `
    <div class="product-card" onclick="goToDetail('${product.slug}')">
      <div class="product-card-img">
        <img src="${resolvePath(product.thumbnail)}" alt="${product.name}" loading="lazy" onerror="this.src='data:image/svg+xml,<svg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 300 300\\'><rect width=\\'300\\' height=\\'300\\' fill=\\'%23f0f0f0\\'/><text x=\\'50%\\' y=\\'50%\\' text-anchor=\\'middle\\' dy=\\'.3em\\' fill=\\'%23aaa\\' font-size=\\'14\\'>Hình ảnh</text></svg>'">
        ${badgeHtml}
        <div class="product-card-actions">
          <button class="action-btn" onclick="event.stopPropagation(); addToCart('${product.id}')" title="Thêm vào giỏ">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
          </button>
          <button class="action-btn" onclick="event.stopPropagation(); goToDetail('${product.slug}')" title="Xem nhanh">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>
      </div>
      <div class="product-card-info">
        <div class="product-card-meta">
          <span class="brand-tag">${product.brand}</span>
        </div>
        <h3 class="product-card-name">${product.name}</h3>
        <div class="product-card-rating">
          <div class="stars">${stars}</div>
          <span class="rating-text">${product.rating} (${product.reviewCount})</span>
          <span class="rating-text">· Đã bán ${product.soldCount}</span>
        </div>
        <div class="product-card-price">
          <span class="price-current">${formatPrice(product.price)}</span>
          <span class="price-original">${formatPrice(product.originalPrice)}</span>
          <span class="price-discount">-${product.discount}%</span>
        </div>
        <a href="${IS_ROOT ? 'pages/' : ''}product-detail.html?slug=${product.slug}" class="product-card-btn" onclick="event.stopPropagation()">Xem chi tiết</a>
      </div>
    </div>
  `;
}

// =============================================
// BRANDS
// =============================================
function renderBrands() {
  const el = document.getElementById('brands');
  if (!el || !siteData) return;

  const cards = siteData.brands.map(b => `
    <div class="brand-card" onclick="filterByBrand('${b.id}')">
      <div class="brand-logo" style="background: ${b.logoColor};">${b.name.substring(0, 2).toUpperCase()}</div>
      <div class="brand-name">${b.name}</div>
      <div class="brand-count">${b.productCount} SP</div>
    </div>
  `).join('');

  el.innerHTML = `
    <div class="section section-alt">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Theo <span>Hãng Xe</span></h2>
          <div class="underline"></div>
          <p class="section-subtitle">Tìm thảm lót sàn phù hợp với dòng xe của bạn</p>
        </div>
        <div class="brands-grid">${cards}</div>
      </div>
    </div>
  `;
}

// =============================================
// BENEFITS
// =============================================
function renderBenefits() {
  const el = document.getElementById('benefits');
  if (!el || !siteData) return;

  const benefitData = [
    { icon: 'shield', title: 'Chất Lượng Đảm Bảo', desc: 'Sản phẩm được kiểm định nghiêm ngặt theo tiêu chuẩn 5 KHÔNG: không mùi, không ngấm nước, không lạnh, không trơn, không phai màu.' },
    { icon: 'target', title: 'Khuôn Đúc Chính Xác', desc: 'Mỗi bộ thảm được đúc theo khuôn riêng của từng dòng xe, đảm bảo ôm khít 100% không dịch chuyển khi lái xe.' },
    { icon: 'award', title: 'Cam Kết Bảo Hành', desc: 'Bảo hành 12 tháng chính hãng. Đổi trả trong 15 ngày nếu không hài lòng với chính sách hoàn tiền 100%.' },
    { icon: 'truck', title: 'Giao Hàng Nhanh', desc: 'Miễn phí vận chuyển toàn quốc. Đặt hàng hôm nay giao hàng trong 24-48 giờ trên cả nước.' },
    { icon: 'users', title: 'Tư Vấn Chuyên Nghiệp', desc: 'Đội ngũ tư vấn am hiểu về xe và phụ kiện xe, hỗ trợ chọn sản phẩm phù hợp cho từng dòng xe.' },
    { icon: 'star', title: 'Hơn 10.000 Khách Hài Lòng', desc: 'Được tin tưởng bởi hơn 10.000 khách hàng trên toàn quốc với đánh giá trung bình 4.8/5 sao.' }
  ];

  const iconSVGs = {
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>',
    truck: '<path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/><path d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1"/>',
    users: '<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'
  };

  const cards = benefitData.map(b => `
    <div class="benefit-card">
      <div class="benefit-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${iconSVGs[b.icon]}</svg>
      </div>
      <h3 class="benefit-title">${b.title}</h3>
      <p class="benefit-desc">${b.desc}</p>
    </div>
  `).join('');

  el.innerHTML = `
    <div class="section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Vì Sao Chọn <span>HCar?</span></h2>
          <div class="underline"></div>
        </div>
        <div class="benefits-grid">${cards}</div>
      </div>
    </div>
  `;
}

// =============================================
// TESTIMONIALS
// =============================================
function renderTestimonials() {
  const el = document.getElementById('testimonials');
  if (!el || !siteData) return;

  const cards = siteData.testimonials.map(t => `
    <div class="testimonial-card">
      <div class="testimonial-stars">
        ${Array(t.rating).fill('<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>').join('')}
      </div>
      <p class="testimonial-content">"${t.content}"</p>
      <div class="testimonial-author">
        <div class="author-avatar">${t.author.charAt(t.author.indexOf(' ') + 1)}</div>
        <div class="author-info">
          <div class="name">${t.author}</div>
          <div class="car">${t.car}</div>
        </div>
      </div>
    </div>
  `).join('');

  el.innerHTML = `
    <div class="section section-alt">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Khách Hàng <span>Nói Gì?</span></h2>
          <div class="underline"></div>
        </div>
        <div class="testimonials-grid">${cards}</div>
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
              <img src="${resolvePath(siteData.site.logo)}" alt="${siteData.site.name}" onerror="this.style.display='none'">
            </div>
            <p class="tagline">Chuyên cung cấp thảm lót sàn ô tô cao cấp, khuôn đúc chính xác cho mọi dòng xe tại Việt Nam. Cam kết chất lượng, giá cả cạnh tranh.</p>
            <div class="contact-item">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57-.11.35-.02.74-.24 1.02l-2.21 2.2z"/></svg>
              <span>${siteData.site.phone}</span>
            </div>
            <div class="contact-item">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
              <span>${siteData.site.email}</span>
            </div>
            <div class="contact-item">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
              <span>${siteData.site.address}</span>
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
              ${siteData.categories.map(c => `<li><a href="#">${c.name}</a></li>`).join('')}
            </ul>
          </div>
          <div class="footer-col">
            <h3>Hãng Xe</h3>
            <ul>
              ${siteData.brands.slice(0, 8).map(b => `<li><a href="#">${b.name}</a></li>`).join('')}
            </ul>
          </div>
          <div class="footer-col">
            <h3>Hỗ Trợ</h3>
            <ul>
              <li><a href="#">Chính sách đổi trả</a></li>
              <li><a href="#">Chính sách bảo hành</a></li>
              <li><a href="#">Hướng dẫn mua hàng</a></li>
              <li><a href="#">Hướng dẫn lắp đặt</a></li>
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
// EVENT LISTENERS
// =============================================
function initEventListeners() {
  // Hero navigation
  document.addEventListener('click', (e) => {
    if (e.target.closest('#heroPrev') || e.target.closest('.hero-prev')) {
      clearInterval(bannerInterval);
      goToSlide((currentBannerIndex - 1 + 3) % 3);
      startBannerSlider();
    }
    if (e.target.closest('#heroNext') || e.target.closest('.hero-next')) {
      clearInterval(bannerInterval);
      goToSlide((currentBannerIndex + 1) % 3);
      startBannerSlider();
    }
    if (e.target.classList.contains('hero-dot')) {
      clearInterval(bannerInterval);
      goToSlide(parseInt(e.target.dataset.index));
      startBannerSlider();
    }
    // Hamburger
    if (e.target.closest('#hamburger')) {
      openDrawer();
    }
    if (e.target.classList.contains('mobile-overlay')) {
      closeDrawer();
    }
    if (e.target.closest('#drawerClose')) {
      closeDrawer();
    }
  });

  // Scroll to top
  const scrollTop = document.getElementById('scrollTop');
  if (scrollTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        scrollTop.classList.add('show');
      } else {
        scrollTop.classList.remove('show');
      }
    });
    scrollTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Search on Enter
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && document.activeElement?.id === 'searchInput') {
      handleSearch();
    }
  });

  // Cart button
  document.addEventListener('click', (e) => {
    if (e.target.closest('#cartBtn')) {
      e.preventDefault();
      showToast('🛒 Giỏ hàng của bạn đang trống. Hãy thêm sản phẩm!');
    }
  });
}

function initFilterTabs() {
  const tabs = document.querySelectorAll('.filter-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      filterByCategory(tab.dataset.filter);
    });
  });
}

function initSortSelect() {
  const select = document.getElementById('sortSelect');
  if (select) {
    select.addEventListener('change', sortProducts);
  }
}

// =============================================
// FILTER & SORT
// =============================================
function filterByCategory(categoryId) {
  if (!siteData) return;
  let products = categoryId === 'all' 
    ? siteData.products 
    : siteData.products.filter(p => p.category === categoryId);
  renderProductGrid(products);

  // Update active tab
  document.querySelectorAll('.filter-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.filter === categoryId);
  });

  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function filterByBrand(brandId) {
  if (!siteData) return;
  const products = siteData.products.filter(p => p.brand.toLowerCase() === brandId.toLowerCase() ||
    p.tags.includes(brandId));
  renderProductGrid(products);
  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function sortProducts() {
  if (!siteData) return;
  const sortValue = document.getElementById('sortSelect')?.value;
  let products = [...siteData.products];
  switch (sortValue) {
    case 'price-asc': products.sort((a, b) => a.price - b.price); break;
    case 'price-desc': products.sort((a, b) => b.price - a.price); break;
    case 'rating': products.sort((a, b) => b.rating - a.rating); break;
    case 'sold': products.sort((a, b) => b.soldCount - a.soldCount); break;
  }
  renderProductGrid(products);
}

function renderProductGrid(products) {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  if (products.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:60px;color:#999;">Không tìm thấy sản phẩm phù hợp.</div>';
  } else {
    grid.innerHTML = products.map(p => createProductCard(p)).join('');
  }
}

// =============================================
// NAVIGATION
// =============================================
function goToDetail(slug) {
  window.location.href = `${IS_ROOT ? 'pages/' : ''}product-detail.html?slug=${slug}`;
}

// =============================================
// CART
// =============================================
function addToCart(productId) {
  if (!siteData) return;
  const product = siteData.products.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, name: product.name, price: product.price, qty: 1 });
  }
  localStorage.setItem('hcar_cart', JSON.stringify(cart));
  updateCartCount();
  showToast(`✅ Đã thêm "${product.shortName}" vào giỏ hàng!`);
}

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const el = document.getElementById('cartCount');
  if (el) el.textContent = count;
}

// =============================================
// SEARCH
// =============================================
function handleSearch() {
  const query = document.getElementById('searchInput')?.value?.trim();
  if (!query || !siteData) return;
  const products = siteData.products.filter(p => 
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    p.brand.toLowerCase().includes(query.toLowerCase()) ||
    p.model.toLowerCase().includes(query.toLowerCase())
  );
  renderProductGrid(products);
  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  if (products.length === 0) {
    showToast(`Không tìm thấy sản phẩm cho "${query}"`);
  }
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
        <img src="${resolvePath(siteData.site.logo)}" alt="${siteData.site.name}" style="height:36px;filter:brightness(0)invert(1);" onerror="this.style.display='none'">
        <button id="drawerClose" class="drawer-close" aria-label="Đóng">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>
      <nav class="drawer-nav">
        ${siteData.navigation.map(n => `<a href="${n.url}">› ${n.label}</a>`).join('')}
        ${siteData.categories.map(c => `<a href="#" onclick="filterByCategory('${c.id}');closeDrawer()"> ${c.icon} ${c.name}</a>`).join('')}
      </nav>
      <div class="drawer-contact">
        <a href="tel:${siteData.site.phone}">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57-.11.35-.02.74-.24 1.02l-2.21 2.2z"/></svg>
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
// TOAST NOTIFICATION
// =============================================
function showToast(message, duration = 3000) {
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
// UTILITIES
// =============================================
function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
}

function createStars(rating) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    const filled = i <= Math.round(rating);
    html += `<svg viewBox="0 0 24 24" class="${filled ? '' : 'empty'}"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="${filled ? 'currentColor' : 'none'}" stroke="${filled ? 'currentColor' : '#ccc'}" stroke-width="1.5"/></svg>`;
  }
  return html;
}

// =============================================
// BOOT
// =============================================
document.addEventListener('DOMContentLoaded', init);
