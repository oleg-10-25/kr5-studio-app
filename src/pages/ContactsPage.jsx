import { useState } from 'react';
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material';

function ContactsPage({ onNotify }) {
    const [form, setForm] = useState({ name: '', email: '', message: '' });
    const [submitted, setSubmitted] = useState(false);

    function handleSubmit(event) {
        event.preventDefault();
        if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
            return;
        }
        setSubmitted(true);
        onNotify("Обращение отправлено в mikoverr's studio");
        setForm({ name: '', email: '', message: '' });
    }

    return (
        <Box component="main" sx={{ maxWidth: 1140, mx: 'auto', px: 2, py: 4, display: 'grid', gap: 3 }}>
            <Typography variant="h4" component="h1" fontWeight={800}>
                Контакты mikoverr&apos;s studio
            </Typography>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
                <Paper sx={{ p: 3, display: 'grid', gap: 1.5 }}>
                    <Typography variant="h6" component="h2">Адрес и связь</Typography>
                    <Typography color="text.secondary">Адрес: г. Москва, технопарк «Индустриальный», 408</Typography>
                    <Typography color="text.secondary">Телефон: +7 (999) 000-00-00</Typography>
                    <Typography color="text.secondary">Режим работы: Пн–Пт, 10:00 — 20:00</Typography>
                    <Typography color="text.secondary">Почта: hello@mikoverr.studio</Typography>
                    <Button
                        component="a"
                        href="https://yandex.ru/maps/?text=Москва"
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="outlined"
                        sx={{ width: 'fit-content', mt: 1 }}
                    >
                        Открыть на Яндекс Картах ↗
                    </Button>
                </Paper>

                <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" component="h2" gutterBottom>Обратная связь</Typography>
                    <Stack component="form" spacing={2} onSubmit={handleSubmit}>
                        <TextField
                            label="Имя"
                            required
                            value={form.name}
                            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        />
                        <TextField
                            label="E-mail"
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                        />
                        <TextField
                            label="Сообщение"
                            multiline
                            rows={4}
                            required
                            value={form.message}
                            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                        />
                        <Button type="submit" variant="contained">Отправить</Button>
                        {submitted && <Alert severity="success">Сообщение принято командой студии.</Alert>}
                    </Stack>
                </Paper>
            </Box>
        </Box>
    );
}

export default ContactsPage;
