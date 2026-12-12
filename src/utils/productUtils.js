export const PROMO_CODES = {
    'MIKOV-15': 0.15,
    'START-10': 0.10
};

export function formatPrice(price) {
    return `${Number(price || 0).toLocaleString('ru-RU')} ₽`;
}

export function getCategoryTitle(category) {
    const map = {
        web: 'Веб-платформы',
        crm: 'CRM / ERP',
        mobile: 'Мобильные приложения',
        automation: 'Автоматизация и API'
    };
    return map[category] || category;
}

export function getPreparedProducts(products, query, selectedCategories, sortType) {
    let result = [...products];
    const normalizedQuery = query.trim().toLowerCase();

    if (normalizedQuery) {
        result = result.filter(
            (item) =>
                item.title.toLowerCase().includes(normalizedQuery) ||
                item.description.toLowerCase().includes(normalizedQuery)
        );
    }

    if (Array.isArray(selectedCategories)) {
        result =
            selectedCategories.length === 0
                ? []
                : result.filter((item) => selectedCategories.includes(item.category));
    }

    if (sortType === 'price-asc') {
        result.sort((a, b) => a.price - b.price);
    } else if (sortType === 'price-desc') {
        result.sort((a, b) => b.price - a.price);
    } else if (sortType === 'title-asc') {
        result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
}

export function calculateCartSubtotal(cartItems) {
    return cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function calculateCartTotalWithPromo(cartItems, promoCode) {
    const subtotal = calculateCartSubtotal(cartItems);
    const discount = PROMO_CODES[promoCode] || 0;
    return Math.round(subtotal * (1 - discount));
}
