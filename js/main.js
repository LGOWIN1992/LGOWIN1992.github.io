// js/main.js
import router from './router.js';

try {
    const { createApp } = Vue;

    const app = createApp({
        mounted() {
            // Remove loading text when app is mounted
            const loading = document.getElementById('loading');
            if (loading) loading.style.display = 'none';
        }
    });

    // Use Element Plus
    app.use(ElementPlus);

    // Register Icons
    for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
        app.component(key, component);
    }

    app.use(router);
    app.mount('#app');
} catch (e) {
    console.error('Vue App init failed:', e);
    document.getElementById('loading').innerText = '加载失败，请查看控制台报错 (F12)';
}
