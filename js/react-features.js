(function () {
    const { useState, useEffect, createElement: h, Fragment } = window.React;
    const { createRoot } = window.ReactDOM;

    const PROMO_CODES = {
        'MIKOV-15': 0.15,
        'START-10': 0.10
    };

    const CATEGORIES = [
        { id: 'web', label: 'Веб-платформы' },
        { id: 'crm', label: 'CRM / ERP' },
        { id: 'mobile', label: 'Мобильные приложения' },
        { id: 'automation', label: 'Автоматизация и API' }
    ];

    // Единое реактивное хранилище состояния для всех 9 фич (с сохранением в localStorage через try/catch)
    const state = {
        cart: readJsonFromStorage(STORAGE_KEYS.cart, []),
        favorites: readJsonFromStorage(STORAGE_KEYS.favorites, []),
        compare: readJsonFromStorage(STORAGE_KEYS.compare, []),
        theme: readJsonFromStorage(STORAGE_KEYS.theme, 'dark'),
        promo: readJsonFromStorage(STORAGE_KEYS.promo, ''),
        promoStatus: '',
        profile: readJsonFromStorage(STORAGE_KEYS.profile, { name: '', company: '', email: '', phone: '' }),
        requests: readJsonFromStorage(STORAGE_KEYS.requests, []),
        toast: ''
    };

    const listeners = new Set();
    let toastTimer = null;

    function notify() {
        listeners.forEach((fn) => fn());
        syncStaticDomIndicators();
    }

    function subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
    }

    function useStore() {
        const [, setTick] = useState(0);
        useEffect(() => subscribe(() => setTick((t) => t + 1)), []);
        return state;
    }

    function showToast(text) {
        state.toast = text;
        notify();
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            state.toast = '';
            notify();
        }, 2800);
    }

    // Экспортируем showStoreToast для совместимости с js/main.js
    window.showStoreToast = showToast;

    function calculateSubtotal(items) {
        return items.reduce((sum, item) => sum + item.price * item.qty, 0);
    }

    function calculateFinalTotal(items, promoCode) {
        const subtotal = calculateSubtotal(items);
        const rate = PROMO_CODES[promoCode] || 0;
        return Math.round(subtotal * (1 - rate));
    }

    function formatRub(val) {
        return `${Number(val || 0).toLocaleString('ru-RU')} ₽`;
    }

    const actions = {
        addToCart(solution) {
            const existing = state.cart.find((item) => item.id === solution.id);
            if (existing) {
                state.cart = state.cart.map((item) =>
                    item.id === solution.id ? { ...item, qty: item.qty + 1 } : item
                );
            } else {
                state.cart = [
                    ...state.cart,
                    { id: solution.id, title: solution.title, price: solution.price, qty: 1 }
                ];
            }
            writeJsonToStorage(STORAGE_KEYS.cart, state.cart);
            showToast(`Добавлено в корзину: ${solution.title}`);
        },

        updateQty(id, delta) {
            state.cart = state.cart
                .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
                .filter((item) => item.qty > 0);
            writeJsonToStorage(STORAGE_KEYS.cart, state.cart);
            notify();
        },

        removeFromCart(id) {
            state.cart = state.cart.filter((item) => item.id !== id);
            writeJsonToStorage(STORAGE_KEYS.cart, state.cart);
            showToast('Позиция удалена из корзины');
        },

        clearCart() {
            state.cart = [];
            writeJsonToStorage(STORAGE_KEYS.cart, state.cart);
            showToast('Корзина очищена');
        },

        toggleFavorite(id) {
            const target = storeSolutions.find((item) => item.id === id);
            if (state.favorites.includes(id)) {
                state.favorites = state.favorites.filter((fid) => fid !== id);
                showToast(`Удалено из избранного: ${target ? target.title : `#${id}`}`);
            } else {
                state.favorites = [...state.favorites, id];
                showToast(`Добавлено в избранное: ${target ? target.title : `#${id}`}`);
            }
            writeJsonToStorage(STORAGE_KEYS.favorites, state.favorites);
            notify();
        },

        toggleCompare(id) {
            const target = storeSolutions.find((item) => item.id === id);
            if (state.compare.includes(id)) {
                state.compare = state.compare.filter((cid) => cid !== id);
                showToast(`Убрано из сравнения: ${target ? target.title : `#${id}`}`);
            } else {
                const next = state.compare.length >= 3 ? [...state.compare.slice(1), id] : [...state.compare, id];
                state.compare = next;
                showToast(`Добавлено в сравнение: ${target ? target.title : `#${id}`}`);
            }
            writeJsonToStorage(STORAGE_KEYS.compare, state.compare);
            notify();
        },

        toggleTheme() {
            state.theme = state.theme === 'light' ? 'dark' : 'light';
            applyThemeClass(state.theme);
            writeJsonToStorage(STORAGE_KEYS.theme, state.theme);
            showToast(`Тема: ${state.theme === 'light' ? 'светлая' : 'тёмная Google'}`);
        },

        applyPromo(rawCode) {
            const code = String(rawCode || '').trim().toUpperCase();
            if (PROMO_CODES[code]) {
                state.promo = code;
                state.promoStatus = `Промокод ${code} применён (скидка ${Math.round(PROMO_CODES[code] * 100)}%).`;
                writeJsonToStorage(STORAGE_KEYS.promo, code);
                showToast(`Промокод ${code} активирован`);
            } else {
                state.promo = '';
                state.promoStatus = 'Неизвестный промокод. Используйте MIKOV-15 или START-10.';
                writeJsonToStorage(STORAGE_KEYS.promo, '');
                showToast('Неизвестный промокод');
            }
            notify();
        },

        resetPromo() {
            state.promo = '';
            state.promoStatus = 'Промокод сброшен.';
            writeJsonToStorage(STORAGE_KEYS.promo, '');
            showToast('Промокод сброшен');
        },

        saveProfile(nextProfile) {
            state.profile = nextProfile;
            writeJsonToStorage(STORAGE_KEYS.profile, nextProfile);
            showToast('Профиль сохранён');
        },

        addRequest(text) {
            const rec = {
                id: Date.now(),
                author: state.profile.name || 'Клиент',
                text,
                createdAt: new Date().toLocaleString('ru-RU')
            };
            state.requests = [rec, ...state.requests];
            writeJsonToStorage(STORAGE_KEYS.requests, state.requests);
            showToast('Обращение сохранено в личном кабинете');
        }
    };

    function applyThemeClass(theme) {
        if (theme === 'light') {
            document.body.classList.add('theme-light');
        } else {
            document.body.classList.remove('theme-light');
        }
    }

    function syncStaticDomIndicators() {
        const totalCount = state.cart.reduce((acc, item) => acc + item.qty, 0);
        const subtotal = calculateSubtotal(state.cart);
        const finalTotal = calculateFinalTotal(state.cart, state.promo);

        const headerCartBtn = document.getElementById('headerCartLink');
        if (headerCartBtn) {
            headerCartBtn.textContent = `Корзина (${totalCount})`;
        }

        document.querySelectorAll('[data-cart-summary]').forEach((el) => {
            el.textContent =
                `Корзина: ${totalCount} шт. | Избранное: ${state.favorites.length} | Сравнение: ${state.compare.length} | ` +
                `Сумма: ${subtotal.toLocaleString('ru-RU')} руб.` +
                (state.promo ? ` | Со скидкой (${state.promo}): ${finalTotal.toLocaleString('ru-RU')} руб.` : '');
        });

        document.querySelectorAll('[data-fav-solution]').forEach((btn) => {
            const id = Number(btn.dataset.favSolution);
            const active = state.favorites.includes(id);
            btn.setAttribute('aria-pressed', String(active));
            btn.style.backgroundColor = active ? 'var(--color-accent)' : '';
            btn.style.color = active ? '#131314' : '';
        });

        document.querySelectorAll('[data-compare-solution]').forEach((btn) => {
            const id = Number(btn.dataset.compareSolution);
            const active = state.compare.includes(id);
            btn.setAttribute('aria-pressed', String(active));
            btn.textContent = active ? 'В сравнении' : 'Сравнить';
        });
    }

    // Фича 4: Переключатель темы (кнопка-иконка)
    function ThemeToggleApp() {
        const s = useStore();
        const isDark = s.theme !== 'light';
        return h(
            'button',
            {
                type: 'button',
                className: 'button button--secondary button--icon',
                onClick: actions.toggleTheme,
                'aria-label': isDark ? 'Включить светлую тему' : 'Включить тёмную тему',
                title: isDark ? 'Светлая тема' : 'Тёмная тема Google'
            },
            isDark
                ? h(
                      'svg',
                      { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': 'true' },
                      h('circle', { cx: 12, cy: 12, r: 4 }),
                      h('path', {
                          d: 'M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41'
                      })
                  )
                : h(
                      'svg',
                      { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': 'true' },
                      h('path', { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' })
                  )
        );
    }

    // Фича 3: Промокоды (MIKOV-15, START-10)
    function PromoCodeApp() {
        const s = useStore();
        const [input, setInput] = useState(s.promo || '');

        function handleSubmit(e) {
            e.preventDefault();
            actions.applyPromo(input);
        }

        return h(
            'div',
            { style: { marginTop: '12px', marginBottom: '12px' } },
            h(
                'form',
                { className: 'hero-banner__buttons', onSubmit: handleSubmit },
                h('label', { htmlFor: 'reactPromoInput', className: 'skip-link' }, 'Промокод'),
                h('input', {
                    id: 'reactPromoInput',
                    type: 'text',
                    className: 'filter-input',
                    style: { maxWidth: '280px' },
                    placeholder: 'Промокод: MIKOV-15 или START-10',
                    value: input,
                    onChange: (e) => setInput(e.target.value)
                }),
                h('button', { type: 'submit', className: 'button button--secondary button--small' }, 'Применить промокод'),
                s.promo &&
                    h(
                        'button',
                        {
                            type: 'button',
                            className: 'button button--outline button--small',
                            onClick: () => {
                                setInput('');
                                actions.resetPromo();
                            }
                        },
                        'Сбросить'
                    )
            ),
            s.promoStatus && h('p', { className: 'js-message', style: { marginTop: '8px' } }, s.promoStatus)
        );
    }

    // Фича 1: Корзина с расчётом суммы через reduce и табличным выводом
    function CartTableApp() {
        const s = useStore();
        if (s.cart.length === 0) {
            return h('p', { className: 'section-header__desc' }, 'Корзина пуста. Добавьте решение из каталога или витрины.');
        }

        const subtotal = calculateSubtotal(s.cart);
        const finalTotal = calculateFinalTotal(s.cart, s.promo);
        const totalLabel = s.promo
            ? `Итого (${s.promo}): ${formatRub(finalTotal)} (без скидки ${formatRub(subtotal)})`
            : `Итого: ${formatRub(subtotal)}`;

        return h(
            'div',
            { className: 'table-wrapper' },
            h(
                'table',
                { className: 'data-table' },
                h(
                    'thead',
                    null,
                    h(
                        'tr',
                        null,
                        h('th', null, 'Позиция'),
                        h('th', null, 'Кол-во'),
                        h('th', null, 'Цена'),
                        h('th', null, 'Сумма'),
                        h('th', null, 'Удалить')
                    )
                ),
                h(
                    'tbody',
                    null,
                    s.cart.map((item) =>
                        h(
                            'tr',
                            { key: item.id },
                            h('td', null, item.title),
                            h(
                                'td',
                                null,
                                h(
                                    'div',
                                    { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } },
                                    h(
                                        'button',
                                        {
                                            type: 'button',
                                            className: 'button button--secondary button--small',
                                            onClick: () => actions.updateQty(item.id, -1),
                                            'aria-label': `Уменьшить ${item.title}`
                                        },
                                        '−'
                                    ),
                                    h('span', null, `${item.qty} шт.`),
                                    h(
                                        'button',
                                        {
                                            type: 'button',
                                            className: 'button button--secondary button--small',
                                            onClick: () => actions.updateQty(item.id, 1),
                                            'aria-label': `Увеличить ${item.title}`
                                        },
                                        '+'
                                    )
                                )
                            ),
                            h('td', null, formatRub(item.price)),
                            h('td', null, formatRub(item.price * item.qty)),
                            h(
                                'td',
                                null,
                                h(
                                    'button',
                                    {
                                        type: 'button',
                                        className: 'button button--secondary button--small',
                                        onClick: () => actions.removeFromCart(item.id),
                                        'aria-label': `Удалить ${item.title}`
                                    },
                                    '×'
                                )
                            )
                        )
                    )
                ),
                h(
                    'tfoot',
                    null,
                    h(
                        'tr',
                        null,
                        h('th', { colSpan: 4 }, totalLabel),
                        h(
                            'th',
                            null,
                            h(
                                'button',
                                { type: 'button', className: 'button button--secondary button--small', onClick: actions.clearCart },
                                'Очистить'
                            )
                        )
                    )
                )
            )
        );
    }

    // Фича 7: Сравнение решений в виде таблицы
    function CompareTableApp() {
        const s = useStore();
        const selected = storeSolutions.filter((item) => s.compare.includes(item.id));
        if (selected.length === 0) {
            return h('p', { className: 'section-header__desc' }, 'Нажмите «Сравнить» на карточках решений, чтобы увидеть таблицу сравнения.');
        }

        return h(
            'div',
            { className: 'table-wrapper' },
            h(
                'table',
                { className: 'data-table' },
                h(
                    'thead',
                    null,
                    h(
                        'tr',
                        null,
                        h('th', null, 'Решение'),
                        h('th', null, 'Стек'),
                        h('th', null, 'Срок'),
                        h('th', null, 'Стоимость'),
                        h('th', null, 'Действия')
                    )
                ),
                h(
                    'tbody',
                    null,
                    selected.map((item) =>
                        h(
                            'tr',
                            { key: item.id },
                            h('td', null, item.title),
                            h('td', null, item.stack),
                            h('td', null, item.term),
                            h('td', null, formatRub(item.price)),
                            h(
                                'td',
                                null,
                                h(
                                    'div',
                                    { style: { display: 'flex', gap: '6px' } },
                                    h(
                                        'button',
                                        {
                                            type: 'button',
                                            className: 'button button--primary button--small',
                                            onClick: () => actions.addToCart(item)
                                        },
                                        'В корзину'
                                    ),
                                    h(
                                        'button',
                                        {
                                            type: 'button',
                                            className: 'button button--secondary button--small',
                                            onClick: () => actions.toggleCompare(item.id)
                                        },
                                        'Убрать'
                                    )
                                )
                            )
                        )
                    )
                )
            )
        );
    }

    // Фича 5: Таблица избранных решений
    function FavoritesTableApp() {
        const s = useStore();
        const selected = storeSolutions.filter((item) => s.favorites.includes(item.id));
        if (selected.length === 0) {
            return h('p', { className: 'section-header__desc' }, 'В избранном пока нет решений. Нажмите ★ в каталоге, чтобы сохранить нужные позиции.');
        }

        return h(
            'div',
            { className: 'table-wrapper' },
            h(
                'table',
                { className: 'data-table' },
                h(
                    'thead',
                    null,
                    h('tr', null, h('th', null, 'Решение'), h('th', null, 'Стек'), h('th', null, 'Стоимость'), h('th', null, 'Действия'))
                ),
                h(
                    'tbody',
                    null,
                    selected.map((item) =>
                        h(
                            'tr',
                            { key: item.id },
                            h('td', null, item.title),
                            h('td', null, item.stack),
                            h('td', null, formatRub(item.price)),
                            h(
                                'td',
                                null,
                                h(
                                    'div',
                                    { style: { display: 'flex', gap: '8px' } },
                                    h(
                                        'button',
                                        {
                                            type: 'button',
                                            className: 'button button--primary button--small',
                                            onClick: () => actions.addToCart(item)
                                        },
                                        'В корзину'
                                    ),
                                    h(
                                        'button',
                                        {
                                            type: 'button',
                                            className: 'button button--secondary button--small',
                                            onClick: () => actions.toggleFavorite(item.id)
                                        },
                                        'Убрать'
                                    )
                                )
                            )
                        )
                    )
                )
            )
        );
    }

    // Фича 6: Поиск по каталогу и фильтрация чекбоксами
    function CatalogControlsApp() {
        const s = useStore();
        const [query, setQuery] = useState('');
        const [checkedCats, setCheckedCats] = useState(CATEGORIES.map((c) => c.id));

        useEffect(() => {
            const cards = Array.from(document.querySelectorAll('[data-catalog-card]'));
            const countEl = document.querySelector('[data-catalog-count]');
            const q = query.trim().toLowerCase();
            let visible = 0;

            cards.forEach((card) => {
                const cat = card.dataset.category || '';
                const text = (card.dataset.title + ' ' + card.textContent).toLowerCase();
                const show = checkedCats.includes(cat) && (q === '' || text.includes(q));
                card.hidden = !show;
                if (show) visible += 1;
            });

            if (countEl) {
                countEl.textContent = `Найдено решений: ${visible}`;
            }
        }, [query, checkedCats]);

        function toggleCat(id) {
            setCheckedCats((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
        }

        const totalCount = s.cart.reduce((acc, item) => acc + item.qty, 0);
        const subtotal = calculateSubtotal(s.cart);

        return h(
            Fragment,
            null,
            h('h2', { className: 'filter-panel__heading' }, 'Поиск и фильтрация (React)'),
            h(
                'div',
                { className: 'filter-group' },
                h('label', { htmlFor: 'catalogSearchInput', className: 'filter-group__title' }, 'Поиск по каталогу'),
                h('input', {
                    id: 'catalogSearchInput',
                    type: 'search',
                    className: 'filter-input',
                    placeholder: 'Название или ключевое слово...',
                    value: query,
                    onChange: (e) => setQuery(e.target.value)
                })
            ),
            h(
                'fieldset',
                { className: 'filter-group', style: { border: 0 } },
                h('legend', { className: 'filter-group__title' }, 'Фильтр по направлениям'),
                h(
                    'ul',
                    { className: 'filter-group__list' },
                    CATEGORIES.map((cat) =>
                        h(
                            'li',
                            { key: cat.id },
                            h(
                                'label',
                                { className: 'filter-checkbox' },
                                h('input', {
                                    type: 'checkbox',
                                    checked: checkedCats.includes(cat.id),
                                    onChange: () => toggleCat(cat.id)
                                }),
                                h('span', null, cat.label)
                            )
                        )
                    )
                )
            ),
            h(
                'p',
                { className: 'js-message' },
                `Корзина: ${totalCount} шт. | Избранное: ${s.favorites.length} | Сумма: ${subtotal.toLocaleString('ru-RU')} руб.`
            )
        );
    }

    // Фича 8: Уведомления (Toast) и Виджет-чат
    function ToastApp() {
        const s = useStore();
        return h(
            'div',
            {
                className: `store-toast${s.toast ? ' store-toast--visible' : ''}`,
                role: 'status',
                'aria-live': 'polite'
            },
            s.toast
        );
    }

    function ChatWidgetApp() {
        const [isOpen, setIsOpen] = useState(false);
        const [draft, setDraft] = useState('');
        const [messages, setMessages] = useState([
            { id: 1, text: "mikoverr's studio: Здравствуйте! Поможем подобрать IT-решение и скидку." }
        ]);

        function handleSend(e) {
            e.preventDefault();
            const text = draft.trim();
            if (!text) return;
            const now = Date.now();
            setMessages((prev) => [
                ...prev,
                { id: now, text: `Вы: ${text}` },
                { id: now + 1, text: "mikoverr's studio: Приняли вопрос! Промокоды: MIKOV-15 и START-10." }
            ]);
            setDraft('');
        }

        return h(
            Fragment,
            null,
            h(
                'div',
                { className: `chat-widget__panel${isOpen ? ' chat-widget__panel--open' : ''}` },
                h('div', { className: 'chat-widget__header' }, "Чат с mikoverr's studio"),
                h(
                    'div',
                    { className: 'chat-widget__log' },
                    messages.map((m) => h('p', { key: m.id, className: 'chat-widget__msg' }, m.text))
                ),
                h(
                    'form',
                    { className: 'chat-widget__form', onSubmit: handleSend },
                    h('label', { htmlFor: 'reactChatInput', className: 'skip-link' }, 'Сообщение в чат'),
                    h('input', {
                        id: 'reactChatInput',
                        type: 'text',
                        className: 'filter-input',
                        placeholder: 'Ваш вопрос...',
                        value: draft,
                        onChange: (e) => setDraft(e.target.value)
                    }),
                    h('button', { type: 'submit', className: 'button button--primary button--small' }, '→')
                )
            ),
            h(
                'button',
                {
                    type: 'button',
                    className: 'chat-widget__toggle',
                    'aria-expanded': String(isOpen),
                    onClick: () => setIsOpen((v) => !v)
                },
                isOpen ? 'Скрыть чат' : 'Чат студии'
            )
        );
    }

    // Фича 9: Личный кабинет (профиль + история обращений)
    function AccountProfileApp() {
        const s = useStore();
        const [form, setForm] = useState(s.profile);

        function handleSubmit(e) {
            e.preventDefault();
            if (!form.name.trim() || !form.email.trim()) return;
            actions.saveProfile({
                name: form.name.trim(),
                company: form.company.trim(),
                email: form.email.trim(),
                phone: form.phone.trim()
            });
        }

        return h(
            Fragment,
            null,
            h('h2', { className: 'feedback-card__title' }, 'Данные профиля'),
            h(
                'form',
                { className: 'feedback-form', onSubmit: handleSubmit },
                h(
                    'div',
                    { className: 'form-group' },
                    h('label', { htmlFor: 'profileName', className: 'form-label' }, 'Имя и фамилия *'),
                    h('input', {
                        id: 'profileName',
                        type: 'text',
                        className: 'form-input',
                        required: true,
                        placeholder: 'Александр Иванов',
                        value: form.name,
                        onChange: (e) => setForm((p) => ({ ...p, name: e.target.value }))
                    })
                ),
                h(
                    'div',
                    { className: 'form-group' },
                    h('label', { htmlFor: 'profileCompany', className: 'form-label' }, 'Компания'),
                    h('input', {
                        id: 'profileCompany',
                        type: 'text',
                        className: 'form-input',
                        placeholder: 'ООО «Технологии»',
                        value: form.company,
                        onChange: (e) => setForm((p) => ({ ...p, company: e.target.value }))
                    })
                ),
                h(
                    'div',
                    { className: 'form-group' },
                    h('label', { htmlFor: 'profileEmail', className: 'form-label' }, 'E-mail *'),
                    h('input', {
                        id: 'profileEmail',
                        type: 'email',
                        className: 'form-input',
                        required: true,
                        placeholder: 'client@company.ru',
                        value: form.email,
                        onChange: (e) => setForm((p) => ({ ...p, email: e.target.value }))
                    })
                ),
                h(
                    'div',
                    { className: 'form-group' },
                    h('label', { htmlFor: 'profilePhone', className: 'form-label' }, 'Телефон'),
                    h('input', {
                        id: 'profilePhone',
                        type: 'tel',
                        className: 'form-input',
                        placeholder: '+7 (999) 000-00-00',
                        value: form.phone,
                        onChange: (e) => setForm((p) => ({ ...p, phone: e.target.value }))
                    })
                ),
                h('button', { type: 'submit', className: 'button button--primary button--block' }, 'Сохранить профиль')
            )
        );
    }

    function AccountRequestsApp() {
        const s = useStore();
        const [draft, setDraft] = useState('');
        const [serverRecords, setServerRecords] = useState([]);

        useEffect(() => {
            if (!window.location.protocol.startsWith('http')) return;
            fetch('/api/feedback')
                .then((res) => (res.ok ? res.json() : []))
                .then((data) => {
                    if (Array.isArray(data)) setServerRecords(data);
                })
                .catch(() => {});
        }, []);

        function handleSubmit(e) {
            e.preventDefault();
            const text = draft.trim();
            if (!text) return;
            actions.addRequest(text);
            setDraft('');
        }

        const allItems = [
            ...s.requests.map((r) => ({ id: `local-${r.id}`, label: `${r.author} (${r.createdAt}): ${r.text}` })),
            ...serverRecords.map((r) => ({ id: `srv-${r.id}`, label: `#${r.id} ${r.name}: ${r.message || 'Без сообщения'}` }))
        ];

        return h(
            Fragment,
            null,
            h('h2', { className: 'feedback-card__title' }, 'История обращений'),
            h(
                'form',
                { className: 'feedback-form', onSubmit: handleSubmit, style: { marginBottom: '16px' } },
                h(
                    'div',
                    { className: 'form-group' },
                    h('label', { htmlFor: 'accountReqInput', className: 'form-label' }, 'Новое обращение'),
                    h('textarea', {
                        id: 'accountReqInput',
                        className: 'form-textarea',
                        rows: 2,
                        placeholder: 'Опишите вопрос по проекту или смете...',
                        value: draft,
                        onChange: (e) => setDraft(e.target.value)
                    })
                ),
                h('button', { type: 'submit', className: 'button button--secondary button--small' }, 'Добавить обращение')
            ),
            allItems.length === 0
                ? h('p', { className: 'section-header__desc' }, 'Обращений пока нет.')
                : h(
                      'ul',
                      { className: 'account-feedback-list' },
                      allItems.map((item) => h('li', { key: item.id, className: 'account-feedback-list__item' }, item.label))
                  )
        );
    }

    // Инициализация и монтирование React-компонентов на текущей странице
    applyThemeClass(state.theme);

    document.querySelectorAll('[data-add-solution]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = Number(btn.dataset.addSolution);
            const found = storeSolutions.find((item) => item.id === id) || product;
            actions.addToCart(found);
        });
    });

    document.querySelectorAll('[data-fav-solution]').forEach((btn) => {
        btn.addEventListener('click', () => actions.toggleFavorite(Number(btn.dataset.favSolution)));
    });

    document.querySelectorAll('[data-compare-solution]').forEach((btn) => {
        btn.addEventListener('click', () => actions.toggleCompare(Number(btn.dataset.compareSolution)));
    });

    const themeRoot = document.getElementById('themeToggleRoot');
    if (themeRoot) createRoot(themeRoot).render(h(ThemeToggleApp));

    document.querySelectorAll('[data-promo-root]').forEach((el) => createRoot(el).render(h(PromoCodeApp)));
    document.querySelectorAll('[data-cart-table]').forEach((el) => createRoot(el).render(h(CartTableApp)));
    document.querySelectorAll('[data-compare-panel]').forEach((el) => createRoot(el).render(h(CompareTableApp)));
    document.querySelectorAll('[data-favorites-table]').forEach((el) => createRoot(el).render(h(FavoritesTableApp)));

    const catalogControlsRoot = document.querySelector('[data-catalog-controls-root]');
    if (catalogControlsRoot) createRoot(catalogControlsRoot).render(h(CatalogControlsApp));

    const toastRoot = document.getElementById('storeToastRoot');
    if (toastRoot) createRoot(toastRoot).render(h(ToastApp));

    const chatRoot = document.querySelector('.chat-widget');
    if (chatRoot) createRoot(chatRoot).render(h(ChatWidgetApp));

    const profileRoot = document.getElementById('accountProfileRoot');
    if (profileRoot) createRoot(profileRoot).render(h(AccountProfileApp));

    const requestsRoot = document.getElementById('accountRequestsRoot');
    if (requestsRoot) createRoot(requestsRoot).render(h(AccountRequestsApp));

    syncStaticDomIndicators();
})();
