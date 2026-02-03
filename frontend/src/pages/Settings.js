import { motion } from 'framer-motion';
import { Palette, Image as ImageIcon, Sliders } from 'lucide-react';
import { GlassCard, GlassButton } from '../components/GlassCard';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'sonner';
import { useState } from 'react';

export const Settings = () => {
  const { theme, currentTheme, changeTheme, themes, backgroundBlur, updateBackgroundBlur, setCustomBackgroundImage, customBackground } = useTheme();
  const [customUrl, setCustomUrl] = useState('');

  const handleCustomBackground = () => {
    if (!customUrl) {
      toast.error('Please enter a valid image URL');
      return;
    }

    setCustomBackgroundImage(customUrl);
    toast.success('Custom background applied!');
    setCustomUrl('');
  };

  const clearCustomBackground = () => {
    setCustomBackgroundImage(null);
    toast.success('Custom background cleared');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen p-6 md:p-12"
    >
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-2" style={{ color: theme.primary }}>
            Settings
          </h1>
          <p className="text-white/60 text-lg">Customize your experience</p>
        </div>

        {/* Theme Selection */}
        <GlassCard className="p-6 mb-6" data-testid="theme-section">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 flex items-center justify-center">
              <Palette className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Theme</h2>
              <p className="text-white/60 text-sm">Choose your visual style</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(themes).map(([id, themeData]) => (
              <motion.button
                key={id}
                onClick={() => changeTheme(id)}
                className={`relative p-6 rounded-2xl border-2 transition-all text-left ${
                  currentTheme === id
                    ? 'border-white/40 bg-white/10'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                data-testid={`theme-${id}`}
              >
                {/* Preview */}
                <div
                  className="w-full h-24 rounded-xl mb-4 bg-cover bg-center"
                  style={{
                    backgroundImage: `url('${themeData.background}')`,
                    filter: 'brightness(0.8)'
                  }}
                />

                {/* Theme Info */}
                <h3 className="text-lg font-bold text-white mb-2">{themeData.name}</h3>
                <div className="flex gap-2">
                  <div
                    className="w-6 h-6 rounded-full"
                    style={{ backgroundColor: themeData.primary }}
                  />
                  <div
                    className="w-6 h-6 rounded-full"
                    style={{ backgroundColor: themeData.secondary }}
                  />
                  <div
                    className="w-6 h-6 rounded-full"
                    style={{ backgroundColor: themeData.accent }}
                  />
                </div>

                {/* Selected Indicator */}
                {currentTheme === id && (
                  <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                    <span className="text-white text-sm font-bold">✓</span>
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        </GlassCard>

        {/* Background Blur */}
        <GlassCard className="p-6 mb-6" data-testid="blur-section">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center">
              <Sliders className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Background Blur</h2>
              <p className="text-white/60 text-sm">Adjust background image blur intensity</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="0"
                max="24"
                value={backgroundBlur}
                onChange={(e) => updateBackgroundBlur(parseInt(e.target.value))}
                className="flex-1 h-2 bg-white/10 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, ${theme.primary} 0%, ${theme.primary} ${(backgroundBlur / 24) * 100}%, rgba(255,255,255,0.1) ${(backgroundBlur / 24) * 100}%, rgba(255,255,255,0.1) 100%)`
                }}
                data-testid="blur-slider"
              />
              <span className="text-white font-mono text-lg w-16 text-right">{backgroundBlur}px</span>
            </div>
            <p className="text-white/50 text-sm">Current: {backgroundBlur}px blur</p>
          </div>
        </GlassCard>

        {/* Custom Background */}
        <GlassCard className="p-6" data-testid="custom-bg-section">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-pink-500/20 flex items-center justify-center">
              <ImageIcon className="w-6 h-6 text-pink-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Custom Background</h2>
              <p className="text-white/60 text-sm">Use your own background image</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-white/70 mb-2">Image URL</label>
              <input
                type="text"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full glass-input px-4 py-3 text-white placeholder:text-white/40"
                data-testid="custom-bg-input"
              />
            </div>

            <div className="flex gap-3">
              <GlassButton
                onClick={handleCustomBackground}
                disabled={!customUrl}
                data-testid="apply-custom-bg-btn"
              >
                Apply Custom Background
              </GlassButton>
              {customBackground && (
                <GlassButton
                  variant="ghost"
                  onClick={clearCustomBackground}
                  data-testid="clear-custom-bg-btn"
                >
                  Clear Custom
                </GlassButton>
              )}
            </div>

            {customBackground && (
              <div className="mt-4 p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                <p className="text-green-400 text-sm">
                  ✓ Custom background active
                </p>
              </div>
            )}

            <div className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-white/60 text-sm mb-2">Tips:</p>
              <ul className="text-white/50 text-xs space-y-1 list-disc list-inside">
                <li>Use high-quality images (1920x1080 or higher)</li>
                <li>Darker images work best for readability</li>
                <li>Try free image sources like Unsplash or Pexels</li>
              </ul>
            </div>
          </div>
        </GlassCard>
      </div>
    </motion.div>
  );
};