import { createTheme } from '@mui/material/styles';

export function createStudioTheme(mode = 'dark') {
    const isDark = mode === 'dark';
    return createTheme({
        palette: {
            mode,
            primary: {
                main: isDark ? '#8ab4f8' : '#1a73e8'
            },
            secondary: {
                main: isDark ? '#81c995' : '#0f9d58'
            },
            background: {
                default: isDark ? '#131314' : '#f8fafc',
                paper: isDark ? '#1e1f20' : '#ffffff'
            },
            text: {
                primary: isDark ? '#e3e3e3' : '#0f172a',
                secondary: isDark ? '#c4c7c5' : '#475569'
            }
        },
        shape: {
            borderRadius: 12
        },
        typography: {
            fontFamily: '"Google Sans", "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
        }
    });
}
