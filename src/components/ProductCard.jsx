import {
    Button,
    Card,
    CardActions,
    CardContent,
    Chip,
    Stack,
    Typography
} from '@mui/material';
import { Link } from 'react-router-dom';
import { formatPrice, getCategoryTitle } from '../utils/productUtils';

function ProductCard({ product, isFavorite, isCompared, onAddToCart, onToggleFavorite, onToggleCompare }) {
    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    <Chip label={getCategoryTitle(product.category)} size="small" variant="outlined" />
                    <Chip label={product.term} size="small" color="primary" variant="outlined" />
                    {product.discountPercent > 0 && (
                        <Chip label={`-${product.discountPercent}%`} size="small" color="secondary" />
                    )}
                </Stack>

                <Typography variant="h6" component="h2" sx={{ mt: 1 }}>
                    <Link to={`/catalog/${product.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        {product.title}
                    </Link>
                </Typography>

                <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
                    {product.description}
                </Typography>

                <Typography variant="caption" color="text.secondary">
                    Стек: {product.stack} · Рейтинг: {product.rating}
                </Typography>

                <Typography variant="h6" component="p" fontWeight={700} sx={{ mt: 1 }}>
                    {formatPrice(product.price)}
                </Typography>
            </CardContent>

            <CardActions sx={{ flexWrap: 'wrap', gap: 1, px: 2, pb: 2 }}>
                <Button size="small" variant="contained" onClick={() => onAddToCart(product)}>
                    В корзину
                </Button>
                <Button size="small" variant="outlined" onClick={() => onToggleFavorite(product.id)}>
                    {isFavorite ? 'В избранном' : 'Избранное'}
                </Button>
                <Button size="small" variant="text" onClick={() => onToggleCompare(product.id)}>
                    {isCompared ? 'В сравнении' : 'Сравнить'}
                </Button>
                <Button component={Link} to={`/catalog/${product.id}`} size="small">
                    Подробнее
                </Button>
            </CardActions>
        </Card>
    );
}

export default ProductCard;
