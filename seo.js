import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'seo',
    access: 'read',
    description: '查看SEO设置（TDK/robots/sitemap/结构化标签）',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [],
    columns: ['item', 'value'],
    func: async (page, kwargs) => {
        await page.goto(URLS.home);
        await page.wait(3);
        await dismissPasswordPopup(page);

        await page.evaluate(`(() => {
            const spans = document.querySelectorAll('span');
            for (const s of spans) { if (s.textContent.trim() === '网站管理') { s.click(); return; } }
        })()`);
        await page.wait(1.5);
        await page.evaluate(`(() => {
            const el = document.querySelector('[title="数字门户通用版"]');
            if (el) el.click();
        })()`);
        await page.wait(3);

        await page.evaluate(`(() => {
            const spans = document.querySelectorAll('span');
            for (const s of spans) { if (s.textContent.trim() === 'SEO优化') { s.click(); return; } }
        })()`);
        await page.wait(2);

        const seoData = await page.evaluate(`(() => {
            const items = [];
            const rows = document.querySelectorAll('.el-table__body-wrapper tbody tr, .el-form-item, .setting-item');
            rows.forEach(row => {
                const label = row.querySelector('label, .el-form-item__label, .item-label');
                const value = row.querySelector('.el-form-item__content, .item-value, input, textarea, select');
                if (label && value) {
                    items.push({
                        item: label.textContent.trim(),
                        value: value.value || value.textContent.trim() || '_'
                    });
                }
            });
            return items;
        })()`);

        const sections = await page.evaluate(`(() => {
            const sections = [];
            const headings = document.querySelectorAll('h3, h4, .section-title, .el-collapse-item__header');
            headings.forEach(h => sections.push({ section: h.textContent.trim() }));
            return sections;
        })()`);

        return [...seoData, ...sections.map(s => ({ item: s.section, value: 'section' }))];
    },
});
