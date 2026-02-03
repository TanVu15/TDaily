import React, { createContext, useContext, useState, useEffect } from 'react';

const themes = {
  neon: {
    id: 'neon',
    name: 'Neon Dream',
    background: 'https://images.unsplash.com/photo-1755593574938-6d66d28f8e57?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MTJ8MHwxfHNlYXJjaHwyfHxhYnN0cmFjdCUyMGFlc3RoZXRpYyUyMGRhcmslMjBncmFkaWVudCUyMHdhbGxwYXBlcnxlbnwwfHx8fDE3NzAxMDM5MDF8MA&ixlib=rb-4.1.0&q=85',
    primary: '#FF00FF',
    secondary: '#00FFFF',
    accent: '#FFFF00',
    surface: 'rgba(0, 0, 0, 0.6)'
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight City',
    background: 'https://images.unsplash.com/photo-1706209015879-06c839635494?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1MTN8MHwxfHNlYXJjaHwyfHxsb2ZpJTIwY2l0eSUyMG5pZ2h0JTIwYWVzdGhldGljJTIwd2FsbHBhcGVyfGVufDB8fHx8MTc3MDEwMzkwMnww&ixlib=rb-4.1.0&q=85',
    primary: '#00FF94',
    secondary: '#6E44FF',
    accent: '#FF2E63',
    surface: 'rgba(2, 6, 23, 0.7)'
  },
  zen: {
    id: 'zen',
    name: 'Zen Forest',
    background: 'https://images.pexels.com/photos/1671324/pexels-photo-1671324.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    primary: '#A7F3D0',
    secondary: '#059669',
    accent: '#FCD34D',
    surface: 'rgba(28, 25, 23, 0.6)'
  },
  focus: {
    id: 'focus',
    name: 'Focus Mono',
    background: 'https://images.pexels.com/photos/28428586/pexels-photo-28428586.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    primary: '#FFFFFF',
    secondary: '#9CA3AF',
    accent: '#000000',
    surface: 'rgba(24, 24, 27, 0.8)'
  }
};

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState('midnight');
  const [backgroundBlur, setBackgroundBlur] = useState(12);
  const [customBackground, setCustomBackground] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved && themes[saved]) {
      setCurrentTheme(saved);
    }

    const savedBlur = localStorage.getItem('backgroundBlur');
    if (savedBlur) {
      setBackgroundBlur(parseInt(savedBlur));
    }

    const savedCustomBg = localStorage.getItem('customBackground');
    if (savedCustomBg) {
      setCustomBackground(savedCustomBg);
    }
  }, []);

  const changeTheme = (themeId) => {
    if (themes[themeId]) {
      setCurrentTheme(themeId);
      localStorage.setItem('theme', themeId);
      setCustomBackground(null);
      localStorage.removeItem('customBackground');
    }
  };

  const updateBackgroundBlur = (blur) => {
    setBackgroundBlur(blur);
    localStorage.setItem('backgroundBlur', blur.toString());
  };

  const setCustomBackgroundImage = (url) => {
    setCustomBackground(url);
    localStorage.setItem('customBackground', url);
  };

  const theme = themes[currentTheme];
  const backgroundImage = customBackground || theme.background;

  return (
    <ThemeContext.Provider
      value={{
        theme,
        currentTheme,
        changeTheme,
        themes,
        backgroundBlur,
        updateBackgroundBlur,
        backgroundImage,
        setCustomBackgroundImage,
        customBackground
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};