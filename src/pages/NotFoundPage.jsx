import { Button, Paper, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

function NotFoundPage() {
    return (
        <Paper component="main" sx={{ maxWidth: 680, mx: 'auto', my: 6, p: 4, display: 'grid', gap: 2 }}>
            <Typography variant="h4" component="h1">404 — Страница не найдена</Typography>
            <Typography color="text.secondary">Проверьте адрес маршрута или вернитесь на главную.</Typography>
            <Button component={Link} to="/" variant="contained" sx={{ width: 'fit-content' }}>
                На главную
            </Button>
        </Paper>
    );
}

export default NotFoundPage;
