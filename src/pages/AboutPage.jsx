import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from '@mui/material';

function AboutPage() {
    return (
        <Box component="main" sx={{ maxWidth: 1140, mx: 'auto', px: 2, py: 4, display: 'grid', gap: 3 }}>
            <Paper sx={{ p: 3, display: 'grid', gap: 1.5 }}>
                <Typography variant="h4" component="h1" fontWeight={800}>
                    О студии mikoverr&apos;s studio
                </Typography>
                <Typography color="text.secondary">
                    Мы разрабатываем коммерческие веб-платформы, CRM/ERP-системы, мобильные приложения и сервисы
                    автоматизации для компаний из разных отраслей.
                </Typography>
                <Typography color="text.secondary">
                    Каждый проект выстраивается по прозрачным этапам: от аналитики и архитектуры до передачи прав на код,
                    настройки окружения и пост-релизной поддержки.
                </Typography>
            </Paper>

            <Paper sx={{ p: 3, display: 'grid', gap: 2 }}>
                <Typography variant="h5" component="h2">
                    Пакеты реализации и SLA
                </Typography>
                <TableContainer>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Пакет</TableCell>
                                <TableCell>Срок</TableCell>
                                <TableCell>Бюджет</TableCell>
                                <TableCell>Поддержка</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            <TableRow>
                                <TableCell>MVP Start</TableCell>
                                <TableCell>от 3 недель</TableCell>
                                <TableCell>от 180 000 ₽</TableCell>
                                <TableCell>14 дней гарантии</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell>Business Pro</TableCell>
                                <TableCell>от 6 недель</TableCell>
                                <TableCell>от 280 000 ₽</TableCell>
                                <TableCell>30 дней SLA</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell>Enterprise</TableCell>
                                <TableCell>от 10 недель</TableCell>
                                <TableCell>от 520 000 ₽</TableCell>
                                <TableCell>До 12 месяцев SLA</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
}

export default AboutPage;
