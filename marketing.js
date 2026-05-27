import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'marketing',
    access: 'read',
    description: '列出营销页面',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [],
    columns: ['title', 'type', 'status', 'created'],
    func: async (page, kwargs) => {
        await page.goto(URLS.home);
        await page.wait(3);
        await dismissPasswordPopup(page);

        await page.evaluate(`(() => {
            const spans = document.querySelectorAll('span');
            for (const s of spans) { if (s.textContent.trim() === '营销管理') { s.click(); return; } }
        })()`);
        await page.wait(1.5);
        await page.evaluate(`(() => {
            const el = document.querySelector('[title="数字门户通用版"]');
            if (el) el.click();
        })()`);
        await page.wait(3);

        const pages = await page.evaluate(`(() => {
            const items = [];
            let tableRows = document.querySelectorAll('.el-table__body-wrapper tbody tr');
            if (tableRows.length === 0) tableRows = document.querySelectorAll('table tbody tr');
            tableRows.forEach(row => {
                const cells = row.querySelectorAll('td');
                if (cells.length >= 3) {
                    const title = cells[0]?.textContent?.trim() || '';
                    const type = cells[1]?.textContent?.trim() || '';
                    const status = cells[2]?.textContent?.trim() || '';
                    const created = cells[3]?.textContent?.trim() || '';
                    if (title) items.push({ title, type, status, created });
                }
            });
            return items;
        })()`);

        return pages;
    },
});
