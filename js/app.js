/* ==========================================
   БАНКЕТ ЛЮКС — JavaScript логика
   ========================================== */

// ====== ОСНОВНЫЕ ПЕРЕМЕННЫЕ ======
const STORAGE_KEY = 'banquetLux_photos';

// Названия категорий для отображения
const CATEGORY_LABELS = {
    banquet: 'Банкет',
    wedding: 'Свадьба',
    corporate: 'Корпоратив',
    birthday: 'День рождения'
};

// ====== ИНИЦИАЛИЗАЦИЯ ======
document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initParticles();
    initGallery();
    initUploadForm();
    initLightbox();
    initScrollAnimations();
    updatePhotoCount();
});

// ====== НАВИГАЦИЯ ======
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const links = document.querySelectorAll('.nav-link');

    // Прокрутка — добавление/удаление класса "scrolled"
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    });

    // Мобильное меню
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navLinks.classList.toggle('open');
    });

    // Активная ссылка при клике
    links.forEach(link => {
        link.addEventListener('click', () => {
            links.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            // Закрыть мобильное меню
            navToggle.classList.remove('active');
            navLinks.classList.remove('open');
        });
    });

    // Активная ссылка при прокрутке
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY + 100;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            if (scrollY >= top && scrollY < top + height) {
                links.forEach(l => l.classList.remove('active'));
                const activeLink = document.querySelector(`.nav-link[href="#${id}"]`);
                if (activeLink) activeLink.classList.add('active');
            }
        });
    });
}

// ====== ЧАСТИЦЫ В HERO ======
function initParticles() {
    const container = document.getElementById('heroParticles');
    if (!container) return;

    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'hero-particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = 60 + Math.random() * 40 + '%';
        particle.style.animationDelay = Math.random() * 8 + 's';
        particle.style.animationDuration = 6 + Math.random() * 6 + 's';
        particle.style.width = 2 + Math.random() * 4 + 'px';
        particle.style.height = particle.style.width;
        container.appendChild(particle);
    }
}

// ====== ГАЛЕРЕЯ ======
function initGallery() {
    renderGallery();
    initFilters();
}

// Получить фотографии из localStorage
function getPhotos() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error('Ошибка чтения из localStorage:', e);
        return [];
    }
}

// Сохранить фотографии в localStorage
function savePhotos(photos) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
    } catch (e) {
        console.error('Ошибка сохранения в localStorage:', e);
        showToast('Ошибка сохранения. Возможно, хранилище переполнено.', 'error');
    }
}

// Отрисовка галереи
function renderGallery(filter = 'all') {
    const grid = document.getElementById('galleryGrid');
    const empty = document.getElementById('galleryEmpty');
    const photos = getPhotos();

    // Фильтрация
    const filtered = filter === 'all' 
        ? photos 
        : photos.filter(p => p.category === filter);

    grid.innerHTML = '';

    if (filtered.length === 0) {
        grid.style.display = 'none';
        empty.style.display = 'block';
    } else {
        grid.style.display = 'grid';
        empty.style.display = 'none';

        filtered.forEach((photo, index) => {
            const card = createGalleryCard(photo, index);
            grid.appendChild(card);
        });
    }

    updatePhotoCount();
}

// Создание карточки
function createGalleryCard(photo, index) {
    const card = document.createElement('div');
    card.className = 'gallery-card';
    card.style.animationDelay = (index * 0.08) + 's';
    card.dataset.id = photo.id;
    card.dataset.category = photo.category;

    card.innerHTML = `
        <div class="card-image">
            <img src="${photo.image}" alt="${photo.title}" loading="lazy">
            <div class="card-overlay">
                <div class="view-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                    </svg>
                </div>
            </div>
        </div>
        <div class="card-info">
            <h3>${escapeHtml(photo.title)}</h3>
            <span class="card-category">${CATEGORY_LABELS[photo.category] || photo.category}</span>
        </div>
        <button class="card-delete" title="Удалить фото" onclick="event.stopPropagation(); deletePhoto('${photo.id}')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
        </button>
    `;

    // Клик по карточке — открыть lightbox
    card.addEventListener('click', () => {
        openLightbox(photo.id);
    });

    return card;
}

// Фильтры
function initFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderGallery(btn.dataset.filter);
        });
    });
}

// Удаление фото
function deletePhoto(id) {
    if (!confirm('Удалить эту фотографию?')) return;

    const photos = getPhotos().filter(p => p.id !== id);
    savePhotos(photos);
    renderGallery(getCurrentFilter());
    showToast('Фотография удалена', 'success');
}

// Получить текущий фильтр
function getCurrentFilter() {
    const active = document.querySelector('.filter-btn.active');
    return active ? active.dataset.filter : 'all';
}

// Обновить счётчик фото в hero
function updatePhotoCount() {
    const stat = document.getElementById('statPhotos');
    if (stat) {
        const count = getPhotos().length;
        animateNumber(stat, count);
    }
}

// Анимация числа
function animateNumber(el, target) {
    const current = parseInt(el.textContent) || 0;
    if (current === target) return;
    
    const step = target > current ? 1 : -1;
    const duration = 400;
    const steps = Math.abs(target - current);
    const interval = duration / steps;
    
    let value = current;
    const timer = setInterval(() => {
        value += step;
        el.textContent = value;
        if (value === target) clearInterval(timer);
    }, Math.max(interval, 20));
}

// ====== ФОРМА ЗАГРУЗКИ ======
function initUploadForm() {
    const form = document.getElementById('uploadForm');
    const dropzone = document.getElementById('uploadDropzone');
    const fileInput = document.getElementById('fileInput');
    const preview = document.getElementById('dropzonePreview');
    const previewImg = document.getElementById('previewImage');
    const previewRemove = document.getElementById('previewRemove');
    const submitBtn = document.getElementById('submitBtn');

    let selectedFile = null;
    let imageDataUrl = null;

    // Drag & Drop
    ['dragenter', 'dragover'].forEach(event => {
        dropzone.addEventListener(event, (e) => {
            e.preventDefault();
            dropzone.classList.add('drag-over');
        });
    });

    ['dragleave', 'drop'].forEach(event => {
        dropzone.addEventListener(event, (e) => {
            e.preventDefault();
            dropzone.classList.remove('drag-over');
        });
    });

    dropzone.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        if (files.length > 0) handleFile(files[0]);
    });

    // Клик по dropzone
    dropzone.addEventListener('click', (e) => {
        if (e.target.closest('.preview-remove') || e.target.closest('.btn-outline')) return;
        fileInput.click();
    });

    // Выбор файла через input
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) handleFile(e.target.files[0]);
    });

    // Обработка файла
    function handleFile(file) {
        // Проверка типа
        if (!file.type.startsWith('image/')) {
            showToast('Пожалуйста, выберите изображение', 'error');
            return;
        }

        // Проверка размера (10 МБ)
        if (file.size > 10 * 1024 * 1024) {
            showToast('Файл слишком большой. Максимум 10 МБ', 'error');
            return;
        }

        selectedFile = file;

        // Показать превью
        const reader = new FileReader();
        reader.onload = (e) => {
            imageDataUrl = e.target.result;
            previewImg.src = imageDataUrl;
            preview.style.display = 'block';
            document.querySelector('.dropzone-content').style.display = 'none';
            validateForm();
        };
        reader.readAsDataURL(file);
    }

    // Удалить превью
    previewRemove.addEventListener('click', (e) => {
        e.stopPropagation();
        clearPreview();
    });

    function clearPreview() {
        selectedFile = null;
        imageDataUrl = null;
        fileInput.value = '';
        previewImg.src = '';
        preview.style.display = 'none';
        document.querySelector('.dropzone-content').style.display = '';
        validateForm();
    }

    // Валидация формы
    function validateForm() {
        const title = document.getElementById('photoTitle').value.trim();
        const category = document.getElementById('photoCategory').value;
        submitBtn.disabled = !(imageDataUrl && title && category);
    }

    // Слушатели для валидации
    document.getElementById('photoTitle').addEventListener('input', validateForm);
    document.getElementById('photoCategory').addEventListener('change', validateForm);

    // Отправка формы
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        if (!imageDataUrl) {
            showToast('Выберите фотографию', 'error');
            return;
        }

        const photo = {
            id: generateId(),
            title: document.getElementById('photoTitle').value.trim(),
            category: document.getElementById('photoCategory').value,
            description: document.getElementById('photoDescription').value.trim(),
            image: imageDataUrl,
            createdAt: new Date().toISOString()
        };

        // Сохранить
        const photos = getPhotos();
        photos.unshift(photo); // Добавить в начало
        savePhotos(photos);

        // Сбросить форму
        form.reset();
        clearPreview();
        submitBtn.disabled = true;

        // Обновить галерею
        renderGallery(getCurrentFilter());

        // Уведомление
        showToast('Фотография успешно добавлена! ✨', 'success');

        // Прокрутить к галерее
        setTimeout(() => {
            document.getElementById('gallery').scrollIntoView({ behavior: 'smooth' });
        }, 500);
    });
}

// ====== LIGHTBOX ======
let currentLightboxIndex = 0;
let lightboxPhotos = [];

function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const closeBtn = document.getElementById('lightboxClose');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');
    const overlay = lightbox.querySelector('.lightbox-overlay');

    // Закрыть
    closeBtn.addEventListener('click', closeLightbox);
    overlay.addEventListener('click', closeLightbox);

    // Навигация
    prevBtn.addEventListener('click', () => navigateLightbox(-1));
    nextBtn.addEventListener('click', () => navigateLightbox(1));

    // Клавиатура
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') navigateLightbox(-1);
        if (e.key === 'ArrowRight') navigateLightbox(1);
    });
}

function openLightbox(photoId) {
    const photos = getPhotos();
    const filter = getCurrentFilter();
    lightboxPhotos = filter === 'all' ? photos : photos.filter(p => p.category === filter);
    currentLightboxIndex = lightboxPhotos.findIndex(p => p.id === photoId);

    if (currentLightboxIndex === -1) return;

    updateLightboxContent();
    document.getElementById('lightbox').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    document.getElementById('lightbox').classList.remove('active');
    document.body.style.overflow = '';
}

function navigateLightbox(direction) {
    currentLightboxIndex += direction;
    if (currentLightboxIndex < 0) currentLightboxIndex = lightboxPhotos.length - 1;
    if (currentLightboxIndex >= lightboxPhotos.length) currentLightboxIndex = 0;
    updateLightboxContent();
}

function updateLightboxContent() {
    const photo = lightboxPhotos[currentLightboxIndex];
    if (!photo) return;

    document.getElementById('lightboxImage').src = photo.image;
    document.getElementById('lightboxImage').alt = photo.title;
    document.getElementById('lightboxTitle').textContent = photo.title;
    document.getElementById('lightboxDescription').textContent = photo.description || '';
    document.getElementById('lightboxCategory').textContent = CATEGORY_LABELS[photo.category] || photo.category;

    // Скрыть/показать навигацию если 1 фото
    const showNav = lightboxPhotos.length > 1;
    document.getElementById('lightboxPrev').style.display = showNav ? '' : 'none';
    document.getElementById('lightboxNext').style.display = showNav ? '' : 'none';
}

// ====== SCROLL АНИМАЦИИ ======
function initScrollAnimations() {
    // Добавить класс для анимации к секциям
    const animatedElements = document.querySelectorAll(
        '.section-header, .gallery-filters, .upload-card, .feature, .about-content, .about-visual'
    );
    
    animatedElements.forEach(el => el.classList.add('fade-in-up'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach(el => observer.observe(el));
}

// ====== УВЕДОМЛЕНИЯ (TOAST) ======
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icon = type === 'success' ? '✅' : '⚠️';
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;

    container.appendChild(toast);

    // Автоудаление через 4 секунды
    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ====== УТИЛИТЫ ======

// Генерация уникального ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// Экранирование HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
