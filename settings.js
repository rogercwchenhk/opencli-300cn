import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'settings',
    access: 'read',
    description: '查看管理设置',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [],
    columns: ['setting', 'value'],
    func: async (page, kwargs) => {
        await page.goto(URLS.home);
        await page.wait(3);
        await dismissPasswordPopup(page);

        await page.evaluate(`(() => {
            const spans = document.querySelectorAll('span');
            for (const s of spans) { if (s.textContent.trim() === '管理设置') { s.click(); return; } }
        })()`);
        await page.wait(1.5);
        await page.evaluate(`(() => {
            const el = document.querySelector('[title="数字门户通用版"]');
            if (el) el.click();
        })()`);
        await page.wait(3);

        const settings = await page.evaluate(`(() => {
            const items = [];
            const forms = document.querySelectorAll('.el-form-item, .setting-item, .config-item');
            forms.forEach(form => {
                const label = form.querySelector('label, .el-form-item__label, .item-label');
                const value = form.querySelector('.el-form-item__content, .item-value, input, textarea, select');
                if (label && value) {
                    items.push({
                        setting: label.textContent.trim(),
                        value: value.value || value.textContent.trim() || '_'
                    });
                }
            });
            return items;
        })()`);

        return settings;
    },
});
