import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'analytics',
    access: 'read',
    description: '查看数据分析',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [],
    columns: ['metric', 'value'],
    func: async (page, kwargs) => {
        await page.goto(URLS.analytics);
        await page.wait(3);
        await dismissPasswordPopup(page);

        const analytics = await page.evaluate(`(() => {
            const items = [];
            const cards = document.querySelectorAll('.el-card, .metric-card, .stat-card, .chart-card');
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

        const charts = await page.evaluate(`(() => {
            const items = [];
            const chartElements = document.querySelectorAll('canvas, .chart-container, .echarts-container');
            chartElements.forEach((chart, index) => {
                items.push({
                    metric: 'chart_' + index,
                    value: chart.offsetWidth + 'x' + chart.offsetHeight
                });
            });
            return items;
        })()`);

        return [...analytics, ...charts];
    },
});
