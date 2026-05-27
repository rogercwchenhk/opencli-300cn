import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'ai',
    access: 'read',
    description: '查看AI内容发布状态',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [],
    columns: ['metric', 'value'],
    func: async (page, kwargs) => {
        await page.goto(URLS.ai);
        await page.wait(3);
        await dismissPasswordPopup(page);

        const aiData = await page.evaluate(`(() => {
            const items = [];
            const cards = document.querySelectorAll('.el-card, .ai-card, .content-card');
            cards.forEach(card => {
                const label = card.querySelector('.el-card__header, .card-title, h3, h4, p');
                const value = card.querySelector('.el-card__body, .card-value, .content-value, span, div');
                if (label && value) {
                    items.push({
                        metric: label.textContent.trim(),
                        value: value.textContent.trim()
                    });
                }
            });
            return items;
        })()`);

        const aiContent = await page.evaluate(`(() => {
            const items = [];
            let tableRows = document.querySelectorAll('.el-table__body-wrapper tbody tr');
            if (tableRows.length === 0) tableRows = document.querySelectorAll('table tbody tr');
            tableRows.forEach(row => {
                const cells = row.querySelectorAll('td');
                if (cells.length >= 3) {
                    const title = cells[0]?.textContent?.trim() || '';
                    const status = cells[1]?.textContent?.trim() || '';
                    const created = cells[2]?.textContent?.trim() || '';
                    if (title) items.push({ metric: title, value: status + ' | ' + created });
                }
            });
            return items;
        })()`);

        return [...aiData, ...aiContent];
    },
});
