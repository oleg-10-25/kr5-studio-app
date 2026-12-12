import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

function HomePage() {
    return (
        <Box component="main" sx={{ maxWidth: 1140, mx: 'auto', px: 2, py: 5, display: 'grid', gap: 4 }}>
            <Paper sx={{ p: { xs: 3, md: 5 }, display: 'grid', gap: 2.5 }}>
                <Typography variant="overline" color="primary" fontWeight={700}>
                    mikoverr&apos;s studio · Магазин коммерческих IT-решений
                </Typography>
                <Typography variant="h3" component="h1" fontWeight={800}>
                    Готовые IT-решения и заказная разработка для бизнеса
                </Typography>
                <Typography color="text.secondary" sx={{ maxWidth: 720 }}>
                    Веб-платформы, CRM/ERP-системы, мобильные приложения и сервисы автоматизации из разных сфер.
                    Добавляйте решения в корзину, сравнивайте в таблице и оставляйте обращение.
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <Button component={Link} to="/catalog" variant="contained" size="large">
                        Перейти в каталог
                    </Button>
                    <Button component={Link} to="/about" variant="outlined" size="large">
                        О студии
                    </Button>
                </Stack>
            </Paper>

            <Box
                id="advantages"
                component="section"
                aria-label="Преимущества студии"
                sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 3 }}
            >
                <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" component="h2" gutterBottom>
                        Разные отрасли бизнеса
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Решения для торговли, логистики, сервисных компаний, аналитики и внутренних процессов.
                    </Typography>
                </Paper>
                <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" component="h2" gutterBottom>
                        Прозрачная архитектура и API
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Модульный подход, понятные этапы реализации, интеграции и передача прав на код.
                    </Typography>
                </Paper>
                <Paper id="popular" sx={{ p: 3 }}>
                    <Typography variant="h6" component="h2" gutterBottom>
                        Сравнение и расчёт сметы
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Сравнивайте стек, сроки и стоимость решений в таблице и применяйте промокоды в корзине.
                    </Typography>
                </Paper>
            </Box>
        </Box>
    );
}

export default HomePage;
