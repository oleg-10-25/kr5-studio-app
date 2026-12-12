import { useEffect, useMemo, useState } from 'react';
import { Box, CssBaseline, ThemeProvider, Typography } from '@mui/material';
import { Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import { ChatAndToast } from './components/StoreExtras';
import AboutPage from './pages/AboutPage';
import CatalogPage from './pages/CatalogPage';
import ContactsPage from './pages/ContactsPage';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import ProductPage from './pages/ProductPage';
import { createStudioTheme } from './theme/muiTheme';
import { PROMO_CODES } from './utils/productUtils';

const STORAGE_KEYS = {
  cart: 'mikoverr_react_cart',
  favorites: 'mikoverr_react_favorites',
  compare: 'mikoverr_react_compare',
  theme: 'mikoverr_react_theme'
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
}

function App() {
  const [themeMode, setThemeMode] = useState(() => localStorage.getItem(STORAGE_KEYS.theme) || 'dark');
  const [cartItems, setCartItems] = useState(() => loadJson(STORAGE_KEYS.cart, []));
  const [favoriteIds, setFavoriteIds] = useState(() => loadJson(STORAGE_KEYS.favorites, []));
  const [compareIds, setCompareIds] = useState(() => loadJson(STORAGE_KEYS.compare, []));
  const [promoCode, setPromoCode] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.theme, themeMode);
  }, [themeMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(compareIds));
  }, [compareIds]);

  const muiTheme = useMemo(() => createStudioTheme(themeMode), [themeMode]);
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  function handleAddToCart(product) {
    setCartItems((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        return prev.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { id: product.id, title: product.title, price: product.price, qty: 1 }];
    });
    setToastMessage(`Добавлено в корзину: ${product.title}`);
  }

  function handleRemoveFromCart(productId) {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
    setToastMessage('Позиция удалена из корзины');
  }

  function handleToggleFavorite(productId) {
    setFavoriteIds((prev) => {
      const next = prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId];
      setToastMessage(prev.includes(productId) ? 'Удалено из избранного' : 'Добавлено в избранное');
      return next;
    });
  }

  function handleToggleCompare(productId) {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        setToastMessage('Убрано из сравнения');
        return prev.filter((id) => id !== productId);
      }
      const next = prev.length >= 3 ? [...prev.slice(1), productId] : [...prev, productId];
      setToastMessage('Добавлено в таблицу сравнения');
      return next;
    });
  }

  function handleApplyPromo(code) {
    if (PROMO_CODES[code]) {
      setPromoCode(code);
      setToastMessage(`Промокод ${code} применён`);
    } else {
      setPromoCode('');
      setToastMessage('Неизвестный промокод (доступны MIKOV-15 и START-10)');
    }
  }

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Header
          cartCount={cartCount}
          themeMode={themeMode}
          onToggleTheme={() => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark'))}
        />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/catalog"
            element={
              <CatalogPage
                cartItems={cartItems}
                favoriteIds={favoriteIds}
                compareIds={compareIds}
                promoCode={promoCode}
                onApplyPromo={handleApplyPromo}
                onAddToCart={handleAddToCart}
                onRemoveFromCart={handleRemoveFromCart}
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={handleToggleCompare}
              />
            }
          />
          <Route path="/catalog/:productId" element={<ProductPage onAddToCart={handleAddToCart} />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contacts" element={<ContactsPage onNotify={setToastMessage} />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        <Box component="footer" sx={{ mt: 'auto', borderTop: 1, borderColor: 'divider', py: 3, px: 2 }}>
          <Box sx={{ maxWidth: 1140, mx: 'auto', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1.5fr' }, gap: 3 }}>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>mikoverr&apos;s studio</Typography>
              <Typography variant="body2" color="text.secondary">
                Интернет-магазин коммерческих IT-решений для бизнеса из разных сфер.
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Страницы</Typography>
              <Typography variant="body2"><Link to="/">Главная</Link> · <Link to="/catalog">Каталог</Link></Typography>
              <Typography variant="body2"><Link to="/about">О нас</Link> · <Link to="/contacts">Контакты</Link></Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>Контакты</Typography>
              <Typography variant="body2" color="text.secondary">Адрес: г. Москва, технопарк «Индустриальный», 408</Typography>
              <Typography variant="body2" color="text.secondary">Телефон: +7 (999) 000-00-00</Typography>
              <Typography variant="body2" color="text.secondary">Режим работы: Пн–Пт, 10:00 — 20:00</Typography>
              <Typography variant="body2" color="text.secondary">Почта: hello@mikoverr.studio</Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                <a href="https://t.me" target="_blank" rel="noopener noreferrer">Telegram</a> ·{' '}
                <a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a>
              </Typography>
            </Box>
          </Box>
          <Typography variant="caption" color="text.secondary" display="block" align="center" sx={{ mt: 3 }}>
            &copy; 2026 mikoverr&apos;s studio. Все права защищены.
          </Typography>
        </Box>

        <ChatAndToast toastMessage={toastMessage} onCloseToast={() => setToastMessage('')} />
      </Box>
    </ThemeProvider>
  );
}

export default App;
