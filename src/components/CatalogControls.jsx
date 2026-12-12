import {
    Box,
    Checkbox,
    FormControl,
    FormControlLabel,
    FormGroup,
    FormLabel,
    InputLabel,
    MenuItem,
    Select,
    TextField
} from '@mui/material';
import { getCategoryTitle } from '../utils/productUtils';

const CATEGORIES = ['web', 'crm', 'mobile', 'automation'];

function CatalogControls({
    searchQuery,
    selectedCategories,
    sortType,
    onSearchChange,
    onToggleCategory,
    onSortChange
}) {
    return (
        <Box
            component="section"
            aria-label="Поиск, фильтрация и сортировка каталога"
            sx={{ display: 'grid', gap: 2, mb: 3 }}
        >
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' },
                    gap: 2
                }}
            >
                <TextField
                    label="Поиск по каталогу"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Введите название или задачу..."
                    fullWidth
                />

                <FormControl fullWidth>
                    <InputLabel id="sort-label">Сортировка</InputLabel>
                    <Select
                        labelId="sort-label"
                        value={sortType}
                        label="Сортировка"
                        onChange={(e) => onSortChange(e.target.value)}
                    >
                        <MenuItem value="default">По умолчанию</MenuItem>
                        <MenuItem value="price-asc">Сначала дешевле</MenuItem>
                        <MenuItem value="price-desc">Сначала дороже</MenuItem>
                        <MenuItem value="title-asc">По названию А–Я</MenuItem>
                    </Select>
                </FormControl>
            </Box>

            <FormControl component="fieldset">
                <FormLabel component="legend">Направления (фильтр чекбоксами)</FormLabel>
                <FormGroup row sx={{ gap: 2, flexWrap: 'wrap' }}>
                    {CATEGORIES.map((category) => (
                        <FormControlLabel
                            key={category}
                            control={
                                <Checkbox
                                    checked={selectedCategories.includes(category)}
                                    onChange={() => onToggleCategory(category)}
                                />
                            }
                            label={getCategoryTitle(category)}
                        />
                    ))}
                </FormGroup>
            </FormControl>
        </Box>
    );
}

export default CatalogControls;
