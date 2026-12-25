import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    // "npm start" uses the local backend, "npm run start:remote" the live site.
    const target = mode === 'remote' ? 'https://ekospoj.cz' : 'http://localhost:5288';
    const proxy = { target, changeOrigin: true };

    return {
        base: '/',
        plugins: [react()],
        server: {
            port: 3000,
            proxy: {
                '/api/': proxy,
                '/adm/': proxy,
                '/images/uploads/': proxy,
            },
        },
    };
});
