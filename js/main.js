console.log('Файл main.js подключён');
console.log(product);
console.table(product);

function formatPrice(price) {
    return `${price.toLocaleString('ru-RU')} руб.`;
}

function calculateDiscount(price, discountPercent) {
    return (price * discountPercent) / 100;
}

function calculateFinalPrice(price, discountPercent) {
    const discountValue = calculateDiscount(price, discountPercent);
    return price - discountValue;
}

function getProductStatus(item) {
    if (item.isAvailable) {
        return 'Доступно к запуску';
    }
    return 'Слот занят';
}

function createProductSummary(item) {
    const finalPrice = calculateFinalPrice(item.price, item.discountPercent);
    const status = getProductStatus(item);
    return `${item.title}: от ${formatPrice(finalPrice)} (скидка ${item.discountPercent}%). Статус: ${status}. Рейтинг: ${item.rating}.`;
}

const productSummary = createProductSummary(product);
console.log('Размер скидки:', formatPrice(calculateDiscount(product.price, product.discountPercent)));
console.log('Итоговая цена:', formatPrice(calculateFinalPrice(product.price, product.discountPercent)));
console.log(productSummary);

const messageElement = document.querySelector('.js-message');
const productOutputElement = document.querySelector('.product-output');

if (messageElement) {
    messageElement.textContent = 'JavaScript и React (CDN) подключены корректно. Вывод выполнен через textContent.';
}

if (productOutputElement) {
    productOutputElement.textContent = productSummary;
}

const openModalBtn = document.getElementById('openModalBtn');
const openModalBtnCta = document.getElementById('openModalBtnCta');
const closeModalBtn = document.getElementById('closeModalBtn');
const fastOrderDialog = document.getElementById('fastOrderDialog');
const fastOrderForm = document.getElementById('fastOrderForm');
const btnToTop = document.getElementById('btnToTop');

[openModalBtn, openModalBtnCta].forEach((btn) => {
    if (btn && fastOrderDialog) {
        btn.addEventListener('click', () => fastOrderDialog.showModal());
    }
});

if (closeModalBtn && fastOrderDialog) {
    closeModalBtn.addEventListener('click', () => fastOrderDialog.close());
}

if (fastOrderForm && fastOrderDialog) {
    fastOrderForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!fastOrderForm.checkValidity()) {
            fastOrderForm.reportValidity();
            return;
        }
        fastOrderForm.reset();
        fastOrderDialog.close();
        if (window.showStoreToast) window.showStoreToast('Заявка отправлена!');
    });
}

if (btnToTop) {
    btnToTop.addEventListener('click', (event) => {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

async function sendFeedbackToGoBackend(payload) {
    if (!window.location.protocol.startsWith('http')) {
        return;
    }
    try {
        await fetch('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    } catch (err) {
        console.warn('Go-бэкенд недоступен, работаем в локальном режиме:', err);
    }
}

const feedbackForm = document.getElementById('feedbackForm');
if (feedbackForm) {
    feedbackForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!feedbackForm.checkValidity()) {
            feedbackForm.reportValidity();
            return;
        }
        const formData = new FormData(feedbackForm);
        await sendFeedbackToGoBackend({
            name: String(formData.get('name') || ''),
            email: String(formData.get('email') || ''),
            message: String(formData.get('message') || ''),
            source: 'contacts-form'
        });
        feedbackForm.reset();
        if (window.showStoreToast) window.showStoreToast('Обращение отправлено!');
    });
}
