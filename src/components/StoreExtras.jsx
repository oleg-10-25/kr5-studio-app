import { useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Paper,
    Snackbar,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography
} from '@mui/material';
import {
    calculateCartSubtotal,
    calculateCartTotalWithPromo,
    formatPrice,
    PROMO_CODES
} from '../utils/productUtils';

export function CartAndCompareSection({
    products,
    cartItems,
    compareIds,
    promoCode,
    onApplyPromo,
    onRemoveFromCart,
    onToggleCompare
}) {
    const [promoInput, setPromoInput] = useState(promoCode || '');
    const comparedProducts = products.filter((item) => compareIds.includes(item.id));
    const subtotal = calculateCartSubtotal(cartItems);
    const total = calculateCartTotalWithPromo(cartItems, promoCode);

    function handlePromoSubmit(event) {
        event.preventDefault();
        onApplyPromo(promoInput.trim().toUpperCase());
    }

    return (
        <Box sx={{ display: 'grid', gap: 4, mt: 5 }}>
            <Paper id="cart-section" sx={{ p: 3, display: 'grid', gap: 2 }}>
                <Typography variant="h5" component="h2">
                    Корзина выбранных решений
                </Typography>

                <Box
                    component="form"
                    onSubmit={handlePromoSubmit}
                    sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}
                >
                    <TextField
                        label="Промокод (MIKOV-15 или START-10)"
                        size="small"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                    />
                    <Button type="submit" variant="outlined">
                        Применить промокод
                    </Button>
                </Box>

                {promoCode && (
                    <Alert severity="success">
                        Активирован промокод {promoCode} (скидка {Math.round(PROMO_CODES[promoCode] * 100)}%).
                    </Alert>
                )}

                {cartItems.length === 0 ? (
                    <Alert severity="info">Корзина пуста. Добавьте решение из каталога.</Alert>
                ) : (
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Решение</TableCell>
                                    <TableCell>Кол-во</TableCell>
                                    <TableCell>Цена</TableCell>
                                    <TableCell>Сумма</TableCell>
                                    <TableCell>Удалить</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {cartItems.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell>{item.title}</TableCell>
                                        <TableCell>{item.qty} шт.</TableCell>
                                        <TableCell>{formatPrice(item.price)}</TableCell>
                                        <TableCell>{formatPrice(item.price * item.qty)}</TableCell>
                                        <TableCell>
                                            <Button size="small" color="error" onClick={() => onRemoveFromCart(item.id)}>
                                                ×
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                <TableRow>
                                    <TableCell colSpan={5}>
                                        <strong>
                                            Итого: {formatPrice(total)}
                                            {promoCode ? ` (без скидки ${formatPrice(subtotal)})` : ''}
                                        </strong>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Paper>

            <Paper id="compare-section" sx={{ p: 3, display: 'grid', gap: 2 }}>
                <Typography variant="h5" component="h2">
                    Таблица сравнения решений
                </Typography>

                {comparedProducts.length === 0 ? (
                    <Alert severity="info">
                        Нажмите «Сравнить» на карточках решений, чтобы сравнить их в таблице.
                    </Alert>
                ) : (
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Решение</TableCell>
                                    <TableCell>Стек</TableCell>
                                    <TableCell>Срок</TableCell>
                                    <TableCell>Стоимость</TableCell>
                                    <TableCell>Действие</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {comparedProducts.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell>{item.title}</TableCell>
                                        <TableCell>{item.stack}</TableCell>
                                        <TableCell>{item.term}</TableCell>
                                        <TableCell>{formatPrice(item.price)}</TableCell>
                                        <TableCell>
                                            <Button size="small" onClick={() => onToggleCompare(item.id)}>
                                                Убрать
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Paper>
        </Box>
    );
}

export function ChatAndToast({ toastMessage, onCloseToast }) {
    const [openChat, setOpenChat] = useState(false);
    const [draft, setDraft] = useState('');
    const [messages, setMessages] = useState([
        "mikoverr's studio: Здравствуйте! Подскажем решение под ваш бизнес."
    ]);

    function handleSend(event) {
        event.preventDefault();
        const text = draft.trim();
        if (!text) {
            return;
        }
        setMessages((prev) => [
            ...prev,
            `Вы: ${text}`,
            "mikoverr's studio: Спасибо за вопрос! Детали и смету уточним в каталоге или контактах."
        ]);
        setDraft('');
    }

    return (
        <>
            <Snackbar
                open={Boolean(toastMessage)}
                autoHideDuration={2800}
                onClose={onCloseToast}
                message={toastMessage}
            />

            <Box sx={{ position: 'fixed', right: 20, bottom: 20, zIndex: 1200 }}>
                {openChat && (
                    <Paper elevation={6} sx={{ width: 300, p: 2, mb: 1.5, display: 'grid', gap: 1.5 }}>
                        <Typography variant="subtitle1" fontWeight={700}>
                            Чат mikoverr&apos;s studio
                        </Typography>
                        <Box sx={{ maxHeight: 170, overflowY: 'auto', display: 'grid', gap: 1 }}>
                            {messages.map((msg, index) => (
                                <Typography key={index} variant="body2" color="text.secondary">
                                    {msg}
                                </Typography>
                            ))}
                        </Box>
                        <Box component="form" onSubmit={handleSend} sx={{ display: 'flex', gap: 1 }}>
                            <TextField
                                size="small"
                                fullWidth
                                placeholder="Ваш вопрос..."
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                            />
                            <Button type="submit" variant="contained" size="small">
                                →
                            </Button>
                        </Box>
                    </Paper>
                )}
                <Button variant="contained" onClick={() => setOpenChat((prev) => !prev)}>
                    {openChat ? 'Скрыть чат' : 'Чат студии'}
                </Button>
            </Box>
        </>
    );
}
