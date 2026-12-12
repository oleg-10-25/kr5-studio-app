import { Alert, Box, Typography } from '@mui/material';
import ProductCard from './ProductCard';

function ProductList({
    products,
    favoriteIds,
    compareIds,
    onAddToCart,
    onToggleFavorite,
    onToggleCompare
}) {
    if (products.length === 0) {
        return (
            <Alert severity="info">
                По выбранным условиям поиска и фильтров решения не найдены.
            </Alert>
        );
    }

    return (
        <Box component="section" aria-label="Список коммерческих IT-решений">
            <Typography variant="h5" component="h2" gutterBottom>
                Решения в каталоге ({products.length})
            </Typography>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' },
                    gap: 3
                }}
            >
                {products.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                        isFavorite={favoriteIds.includes(product.id)}
                        isCompared={compareIds.includes(product.id)}
                        onAddToCart={onAddToCart}
                        onToggleFavorite={onToggleFavorite}
                        onToggleCompare={onToggleCompare}
                    />
                ))}
            </Box>
        </Box>
    );
}

export default ProductList;
