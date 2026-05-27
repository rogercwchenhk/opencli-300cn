import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'products',
    access: 'read',
    description: '列出所有产品/资质证书，支持搜索',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'query', type: 'string', required: false, description: '搜索关键词' },
    ],
    columns: ['name', 'category', 'published', 'views', 'status'],
    func: async (page, kwargs) => {
        await page.goto(URLS.home);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Navigate to site management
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

        // Search if query provided
        if (kwargs.query) {
            const searchInput = await page.$('input[placeholder*="搜索"], input[placeholder*="请输入"]');
            if (searchInput) {
                await searchInput.fill(kwargs.query);
                await page.wait(0.5);
                await page.keyboard.press('Enter');
                await page.wait(2);
            }
        }

        // Extract table data
        const rows = await page.evaluate(`(() => {
            const result = [];
            let tableRows = document.querySelectorAll('.el-table__body-wrapper tbody tr');
            if (tableRows.length === 0) tableRows = document.querySelectorAll('table tbody tr');
            tableRows.forEach(row => {
                const cells = row.querySelectorAll('td');
                if (cells.length >= 4) {
                    const name = cells[2]?.textContent?.trim() || '';
                    const category = cells[3]?.textContent?.trim() || '';
                    const published = cells[4]?.textContent?.trim() || '';
                    const views = cells[5]?.textContent?.trim() || '0';
                    const status = cells[6]?.textContent?.trim() || '';
                    if (name) result.push({ name, category, published, views, status });
                }
            });
            return result;
        })()`);

        return rows;
    },
});
