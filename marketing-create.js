import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'marketing-create',
    access: 'write',
    description: '创建营销页面',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'title', type: 'string', required: true, description: '营销页面标题' },
        { name: 'type', type: 'string', required: false, description: '页面类型: 自定义, 产品, AI生成 (默认: 自定义)' },
    ],
    columns: ['created', 'title', 'type', 'message'],
    func: async (page, kwargs) => {
        await page.goto(URLS.marketing);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Click create button
        const createClicked = await page.evaluate(() => {
            const buttons = document.querySelectorAll('button, .el-button');
            for (const btn of buttons) {
                if (btn.textContent.includes('创建营销页') || btn.textContent.includes('新增')) {
                    btn.click();
                    return true;
                }
            }
            return false;
        });

        if (!createClicked) {
            return { error: '未找到创建营销页按钮' };
        }

        await page.wait(2);

        // Select type if specified
        if (kwargs.type) {
            await page.evaluate((type) => {
                const els = document.querySelectorAll('div, span');
                for (const el of els) {
                    if (el.textContent.trim() === type) {
                        el.click();
                        return true;
                    }
                }
                return false;
            }, kwargs.type);
            await page.wait(1);
        }

        // Fill title
        const titleSet = await page.evaluate((title) => {
            const inputs = document.querySelectorAll('input.el-input__inner');
            for (const input of inputs) {
                const ph = input.placeholder || '';
                if (ph.includes('标题') || ph.includes('请输入') || ph.includes('名称')) {
                    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
                    setter.call(input, title);
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    input.dispatchEvent(new Event('change', { bubbles: true }));
                    return true;
                }
            }
            return false;
        }, kwargs.title);

        if (!titleSet) {
            return { error: '未找到标题输入框' };
        }

        // Submit
        const saved = await page.evaluate(() => {
            const buttons = document.querySelectorAll('button.el-button--primary');
            for (const btn of buttons) {
                const txt = btn.textContent.trim();
                if ((txt === '确定' || txt === '创建') && !btn.closest('.el-dialog')) {
                    btn.click();
                    return { clicked: txt };
                }
            }
            return { error: '未找到确定按钮' };
        });

        if (saved.error) return { error: saved.error };

        await page.wait(3);

        const result = await page.evaluate(() => {
            const errors = document.querySelectorAll('.el-message--error');
            const msgs = document.querySelectorAll('.el-message--success');
            if (errors.length > 0) return { success: false, message: errors[0].textContent.trim() };
            if (msgs.length > 0) return { success: true, message: msgs[0].textContent.trim() };
            return { success: true, message: '营销页面已创建' };
        });

        return {
            created: result.success,
            title: kwargs.title,
            type: kwargs.type || '自定义',
            message: result.message
        };
    },
});
