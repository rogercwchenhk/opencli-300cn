import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'dashboard',
    access: 'read',
    description: '查看后台概况（产品数/内容数/营销页/AI发布）',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [],
    columns: ['metric', 'value'],
    func: async (page, kwargs) => {
        await page.goto(URLS.home);
        await page.wait(3);
        await dismissPasswordPopup(page);

        const metrics = await page.evaluate(`(() => {
            const items = [];
            const cards = document.querySelectorAll('.el-card, .metric-card, .stat-card, .dashboard-card');
            cards.forEach(card => {
                const label = card.querySelector('.el-card__header, .card-title, .metric-label, h3, h4, p');
                const value = card.querySelector('.el-card__body, .card-value, .metric-value, .stat-value, span, div');
                if (label && value) {
                    items.push({
                        metric: label.textContent.trim(),
                        value: value.textContent.trim()
                    });
                }
            });
            return items;
        })()`);

        // Extract additional info
        const info = await page.evaluate(`(() => {
            const items = [];
            const links = document.querySelectorAll('a[href*="product"], a[href*="content"], a[href*="marketing"]');
            links.forEach(link => {
                items.push({
                    metric: 'link: ' + link.textContent.trim(),
                    value: link.href
                });
            });
            return items;
        })()`);

        return [...metrics, ...info];
    },
});
