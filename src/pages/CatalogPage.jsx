import { useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material';
import { getProducts } from '../api/productsApi';
import CatalogControls from '../components/CatalogControls';
import ProductList from '../components/ProductList';
import { CartAndCompareSection } from '../components/StoreExtras';
import { getPreparedProducts } from '../utils/productUtils';

const ALL_CATEGORIES = ['web', 'crm', 'mobile', 'automation'];

function CatalogPage({
    cartItems,
    favoriteIds,
    compareIds,
    promoCode,
    onApplyPromo,
    onAddToCart,
    onRemoveFromCart,
    onToggleFavorite,
    onToggleCompare
}) {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategories, setSelectedCategories] = useState(ALL_CATEGORIES);
    const [sortType, setSortType] = useState('default');

    useEffect(() => {
        const controller = new AbortController();
        async function load() {
            try {
                setIsLoading(true);
                setError('');
                const data = await getProducts({ signal: controller.signal });
                setProducts(data);
            } catch (err) {
                if (err.name === 'AbortError') {
                    return;
                }
                setError(err.message || 'Не удалось загрузить каталог решений.');
            } finally {
                setIsLoading(false);
            }
        }
        load();
        return () => controller.abort();
    }, [reloadKey]);

    function handleToggleCategory(category) {
        setSelectedCategories((prev) =>
            prev.includes(category) ? prev.filter((item) => item !== category) : [...prev, category]
        );
    }

    const visibleProducts = getPreparedProducts(products, searchQuery, selectedCategories, sortType);

    if (isLoading) {
        return (
            <Box component="main" sx={{ maxWidth: 1140, mx: 'auto', px: 2, py: 6, textAlign: 'center' }}>
                <CircularProgress />
                <Typography sx={{ mt: 2 }}>Загрузка каталога решений...</Typography>
            </Box>
        );
    }

    if (error) {
        return (
            <Box component="main" sx={{ maxWidth: 1140, mx: 'auto', px: 2, py: 5, display: 'grid', gap: 2 }}>
                <Alert severity="error">{error}</Alert>
                <Button variant="contained" onClick={() => setReloadKey((k) => k + 1)}>
                    Попробовать снова
                </Button>
            </Box>
        );
    }

    return (
        <Box component="main" sx={{ maxWidth: 1140, mx: 'auto', px: 2, py: 4 }}>
            <Typography variant="h4" component="h1" fontWeight={800} gutterBottom>
                Каталог IT-решений mikoverr&apos;s studio
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
                Поиск по каталогу, фильтрация чекбоксами по направлениям, избранное, корзина и таблица сравнения.
            </Typography>

            <CatalogControls
                searchQuery={searchQuery}
                selectedCategories={selectedCategories}
                sortType={sortType}
                onSearchChange={setSearchQuery}
                onToggleCategory={handleToggleCategory}
                onSortChange={setSortType}
            />

            <ProductList
                products={visibleProducts}
                favoriteIds={favoriteIds}
                compareIds={compareIds}
                onAddToCart={onAddToCart}
                onToggleFavorite={onToggleFavorite}
                onToggleCompare={onToggleCompare}
            />

            <CartAndCompareSection
                products={products}
                cartItems={cartItems}
                compareIds={compareIds}
                promoCode={promoCode}
                onApplyPromo={onApplyPromo}
                onRemoveFromCart={onRemoveFromCart}
                onToggleCompare={onToggleCompare}
            />
        </Box>
    );
}

export default CatalogPage;
