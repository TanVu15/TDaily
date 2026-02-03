import { useTheme } from '../context/ThemeContext';
import { useEffect, useState } from 'react';

export const BackgroundLayer = () => {
  const { backgroundImage, backgroundBlur, theme } = useTheme();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed inset-0 z-[-10]">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700"
        style={{
          backgroundImage: `url('${backgroundImage}')`,
          transform: `translateY(${scrollY * 0.3}px) scale(1.1)`,
          filter: `blur(${backgroundBlur}px)`
        }}
      />
      
      {/* Gradient Overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(135deg, ${theme.surface}, ${theme.surface})`
        }}
      />
      
      {/* Accent Gradient */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at 20% 50%, ${theme.primary}15, transparent 50%),
                       radial-gradient(circle at 80% 80%, ${theme.secondary}15, transparent 50%)`
        }}
      />
    </div>
  );
};