import {createTheme} from '@mui/material/styles'
import {bodyFont, displayFont, jetbrainsMono} from './font'

// Shared by Material UI, Tailwind and the plaza's CSS modules.
export const colors = {
  black: '#0B091B',
  ink: '#100C2D',
  panel: '#24194A',
  raised: '#34245C',
  rule: '#4E3C75',
  edge: '#8C7AB2',
  cream: '#FFF7E7',
  paper: '#FFEBCC',
  muted: '#C9BEDF',
  gold: '#FFCF57',
  red: '#DC0B25',
  hover: '#C20D2B',
  highlight: '#FF5661',
  base: '#8B092A',
  rose: '#FF8896',
  mint: '#83E4C2',
}

const heading = (fontSize: string) => ({
  fontFamily: displayFont.style.fontFamily,
  fontWeight: 400,
  fontSize,
  lineHeight: 1,
  textTransform: 'uppercase' as const,
})

const label = {
  fontFamily: jetbrainsMono.style.fontFamily,
  fontWeight: 700,
  letterSpacing: '0.045em',
  textTransform: 'uppercase' as const,
  fontSize: '0.8125rem',
  lineHeight: 1.4,
}

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {main: colors.red, light: colors.highlight, dark: colors.hover, contrastText: colors.cream},
    secondary: {main: colors.gold, contrastText: colors.ink},
    background: {default: colors.ink, paper: colors.panel},
    text: {primary: colors.cream, secondary: colors.muted, disabled: colors.edge},
    success: {main: colors.mint},
    warning: {main: colors.gold},
    error: {main: colors.rose},
    info: {main: '#9DCFFF'},
    divider: colors.rule,
  },
  typography: {
    fontFamily: bodyFont.style.fontFamily,
    h1: heading('clamp(3.25rem, 7vw, 6rem)'),
    h2: heading('clamp(2.75rem, 5vw, 4rem)'),
    h3: heading('clamp(2.25rem, 4vw, 3.25rem)'),
    h4: heading('2rem'),
    h5: heading('1.75rem'),
    h6: {fontSize: '1.125rem', fontWeight: 700, lineHeight: 1.3},
    body1: {fontSize: '1rem', lineHeight: 1.6},
    body2: {fontSize: '0.9375rem', lineHeight: 1.5},
    caption: {fontFamily: label.fontFamily, fontSize: '0.75rem', lineHeight: 1.5},
    button: label,
    overline: label,
  },
  shape: {borderRadius: 0},
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':root': Object.fromEntries(
          Object.entries(colors).map(([name, color]) => [`--mg-${name}`, color])
        ),
      },
    },
    MuiPaper: {styleOverrides: {root: {backgroundImage: 'none'}}},
    MuiCard: {
      styleOverrides: {root: {border: '2px solid ' + colors.rule, boxShadow: 'none'}},
    },
    MuiButtonBase: {defaultProps: {disableRipple: true}},
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 44,
          padding: '10px 18px',
          transition: 'background-color 100ms, transform 100ms, box-shadow 100ms',
          '&:active': {transform: 'translateY(3px)', boxShadow: 'none'},
          '@media (prefers-reduced-motion: reduce)': {'&:active': {transform: 'none'}},
          '&.Mui-disabled': {color: colors.muted, borderColor: colors.rule, boxShadow: 'none'},
          '&.MuiButton-contained.MuiButton-colorPrimary': {
            border: '3px solid ' + colors.highlight,
            boxShadow: '0 4px ' + colors.base + ', 0 7px ' + colors.ink,
            '&:hover': {boxShadow: '0 4px ' + colors.base + ', 0 7px ' + colors.ink},
          },
          '&.MuiButton-outlined.MuiButton-colorPrimary': {
            color: colors.cream,
            border: '2px solid ' + colors.cream,
            backgroundColor: colors.ink,
            boxShadow: '0 4px ' + colors.edge + ', 0 7px ' + colors.ink,
            '&:hover': {backgroundColor: colors.raised, borderColor: colors.cream},
          },
          '&.MuiButton-text.MuiButton-colorPrimary': {color: colors.gold},
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          minWidth: 44,
          minHeight: 44,
          color: colors.muted,
          '&:hover': {color: colors.gold, backgroundColor: colors.raised},
        },
      },
    },
    MuiBadge: {
      styleOverrides: {badge: {borderRadius: 0, fontFamily: label.fontFamily, fontWeight: 700}},
    },
    MuiDialog: {
      styleOverrides: {paper: {border: '2px solid ' + colors.edge, boxShadow: '6px 6px ' + colors.ink}},
    },
    MuiDialogActions: {styleOverrides: {root: {padding: '16px 24px 24px'}}},
    MuiOutlinedInput: {
      styleOverrides: {
        root: {'&.Mui-focused .MuiOutlinedInput-notchedOutline': {borderColor: colors.gold}},
        notchedOutline: {borderColor: colors.edge, borderWidth: 2},
      },
    },
    MuiInputLabel: {styleOverrides: {root: {'&.Mui-focused': {color: colors.gold}}}},
    MuiAccordion: {
      defaultProps: {disableGutters: true, elevation: 0},
      styleOverrides: {root: {'&:before': {display: 'none'}}},
    },
  },
})

export default theme
