import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { AppBar, Badge, Box, Button, IconButton, Toolbar, Typography } from '@mui/material';
import { NavLink } from 'react-router-dom';

function Header({ cartCount, themeMode, onToggleTheme }) {
    const getVariant = ({ isActive }) => (isActive ? 'contained' : 'text');

    return (
        <AppBar position="sticky" color="default" elevation={1}>
            <Toolbar sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" component="div" fontWeight={700}>
                        mikoverr&apos;s studio
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Интернет-магазин коммерческих IT-решений
                    </Typography>
                </Box>

                <Button component={NavLink} to="/" end variant={getVariant}>
                    Главная
                </Button>
                <Button component={NavLink} to="/catalog" variant={getVariant}>
                    Каталог
                </Button>
                <Button component={NavLink} to="/about" variant={getVariant}>
                    О нас
                </Button>
                <Button component={NavLink} to="/contacts" variant={getVariant}>
                    Контакты
                </Button>
                <Button component="a" href="/#advantages" variant="text">
                    Преимущества
                </Button>
                <Button component="a" href="/#popular" variant="text">
                    Хиты
                </Button>

                <IconButton
                    color="primary"
                    onClick={onToggleTheme}
                    aria-label="Переключить тему оформления"
                    title="Переключить тему"
                >
                    {themeMode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
                </IconButton>

                <Button
                    component={NavLink}
                    to="/catalog#cart-section"
                    variant="outlined"
                    startIcon={
                        <Badge badgeContent={cartCount} color="primary">
                            <ShoppingCartIcon fontSize="small" />
                        </Badge>
                    }
                >
                    Корзина
                </Button>
            </Toolbar>
        </AppBar>
    );
}

export default Header;
