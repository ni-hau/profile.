tailwind.config = {
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['-apple-system', 'BlinkMacSystemFont', 'Inter', 'Prompt', 'sans-serif'],
            },
            animation: {
                'apple-reveal': 'appleReveal 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                'apple-reveal-delay': 'appleReveal 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards',
                'apple-reveal-delay-2': 'appleReveal 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.4s forwards',
            },
            keyframes: {
                appleReveal: {
                    '0%': { opacity: '0', transform: 'translateY(24px) scale(0.98)' },
                    '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
                }
            }
        }
    }
};