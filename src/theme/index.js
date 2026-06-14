// ============================================================
// Campus App Theme Configuration
// ============================================================

const theme = {
  // ---- Colors ----
  colors: {
    primary: '#4A90D9',       // Fresh blue
    secondary: '#FF6B6B',     // Coral red
    accent: '#FFD93D',        // Sunny yellow
    success: '#6BCB77',       // Green
    background: '#F8F9FE',    // Light lavender white
    cardBackground: '#FFFFFF', // White
    textPrimary: '#2D3436',    // Dark charcoal
    textSecondary: '#636E72',  // Medium gray
    border: '#E8E8EE',        // Subtle border
    error: '#E74C3C',          // Error red
    warning: '#F39C12',        // Warning orange
    info: '#3498DB',           // Info blue
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent',

    // Gradient presets
    primaryGradient: ['#4A90D9', '#6BB5E8'],
    secondaryGradient: ['#FF6B6B', '#FF8E8E'],
    accentGradient: ['#FFD93D', '#FFE57A'],
    successGradient: ['#6BCB77', '#8ED99A'],
  },

  // ---- Border Radius ----
  borderRadius: {
    xs: 4,
    sm: 8,
    md: 12,
    card: 16,
    lg: 20,
    xl: 24,
    full: 9999,
  },

  // ---- Font Sizes ----
  fontSizes: {
    xs: 10,
    sm: 12,
    caption: 12,
    body: 14,
    md: 14,
    subtitle: 16,
    lg: 16,
    title: 20,
    xl: 24,
    xxl: 28,
    xxxl: 32,
  },

  // ---- Font Weights ----
  fontWeights: {
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },

  // ---- Spacing ----
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
    xxxl: 48,
  },

  // ---- Shadows ----
  shadows: {
    sm: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 8,
    },
    xl: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
      elevation: 12,
    },
  },

  // ---- Typography presets ----
  typography: {
    title: {
      fontSize: 20,
      fontWeight: '600',
      color: '#2D3436',
      lineHeight: 28,
    },
    subtitle: {
      fontSize: 16,
      fontWeight: '500',
      color: '#2D3436',
      lineHeight: 22,
    },
    body: {
      fontSize: 14,
      fontWeight: '400',
      color: '#2D3436',
      lineHeight: 20,
    },
    caption: {
      fontSize: 12,
      fontWeight: '400',
      color: '#636E72',
      lineHeight: 16,
    },
    button: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
      lineHeight: 22,
    },
  },

  // ---- Common component styles ----
  button: {
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  largeCard: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
};

export default theme;
