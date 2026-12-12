import { useEffect, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Stack, Typography } from '@mui/material';
import { Link, useParams } from 'react-router-dom';
import { getProductById } from '../api/productsApi';
import { formatPrice, getCategoryTitle } from '../utils/productUtils';

function ProductPage({ onAddToCart }) {
    const { productId } = useParams();
    const [product, setProduct] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        async function load() {
            try {
                setIsLoading(true);
                setError('');
                const item = await getProductById(productId, { signal: controller.signal });
                setProduct(item);
            } catch (err) {
                if (err.name === 'AbortError') {
                    return;
                }
                setError(err.message || 'Ошибка загрузки решения.');
            } finally {
                setIsLoading(false);
            }
        }
        load();
        return () => controller.abort();
    }, [productId]);

    if (isLoading) {
        return (
            <Box component="main" sx={{ maxWidth: 1140, mx: 'auto', px: 2, py: 6, textAlign: 'center' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box component="main" sx={{ maxWidth: 1140, mx: 'auto', px: 2, py: 5 }}>
                <Alert severity="error">{error}</Alert>
            </Box>
        );
    }

    if (!product) {
        return (
            <Box component="main" sx={{ maxWidth: 1140, mx: 2, py: 5, display: 'grid', gap: 2 }}>
                <Typography variant="h4" component="h1">Решение не найдено</Typography>
                <Button component={Link} to="/catalog" variant="contained">Вернуться в каталог</Button>
            </Box>
        );
    }

    return (
        <Box component="main" sx={{ maxWidth: 1140, mx: 'auto', px: 2, py: 4, display: 'grid', gap: 2 }}>
            <Button component={Link} to="/catalog" sx={{ width: 'fit-content' }}>
                ← Назад в каталог
            </Button>
            <Card>
                <CardContent sx={{ display: 'grid', gap: 2 }}>
                    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                        <Chip label={getCategoryTitle(product.category)} />
                        <Chip label={product.term} variant="outlined" />
                    </Stack>
                    <Typography variant="h4" component="h1">{product.title}</Typography>
                    <Typography color="text.secondary">{product.description}</Typography>
                    <Typography variant="body2">Технологический стек: {product.stack}</Typography>
                    <Typography variant="h5" fontWeight={700}>{formatPrice(product.price)}</Typography>
                    <Button variant="contained" sx={{ width: 'fit-content' }} onClick={() => onAddToCart(product)}>
                        Добавить в корзину
                    </Button>
                </CardContent>
            </Card>
        </Box>
    );
}

export default ProductPage;
