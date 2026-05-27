import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'seo-update',
    access: 'write',
    description: '更新SEO设置（TDK/robots/sitemap）',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'tdk-title', type: 'string', required: false, description: 'TDK标题' },
        { name: 'tdk-desc', type: 'string', required: false, description: 'TDK描述' },
        { name: 'tdk-keywords', type: 'string', required: false, description: 'TDK关键词' },
        { name: 'robots', type: 'string', required: false, description: 'robots.txt内容' },
    ],
    columns: ['updated', 'fields', 'message'],
    func: async (page, kwargs) => {
        // Navigate to SEO settings page
        await page.goto(URLS.seo);
        await page.wait(3);
        await dismissPasswordPopup(page);

        const updatedFields = [];

        // Update TDK fields
        const tdkFields = [
            { arg: 'tdk-title', placeholder: '标题', label: 'TDK标题' },
            { arg: 'tdk-desc', placeholder: '描述', label: 'TDK描述' },
            { arg: 'tdk-keywords', placeholder: '关键词', label: 'TDK关键词' },
        ];

        for (const field of tdkFields) {
            const value = kwargs[field.arg];
            if (!value) continue;

            const done = await page.evaluate((ph, val) => {
                const inputs = document.querySelectorAll('input.el-input__inner, textarea.el-textarea__inner');
                for (const input of inputs) {
                    const placeholder = input.placeholder || '';
                    if (placeholder.includes(ph)) {
                        const proto = input.tagName === 'TEXTAREA' 
                            ? HTMLTextAreaElement.prototype 
                            : HTMLInputElement.prototype;
                        const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
                        setter.call(input, val);
                        input.dispatchEvent(new Event('input', { bubbles: true }));
                        input.dispatchEvent(new Event('change', { bubbles: true }));
                        return true;
                    }
                }
                // Also check form labels
                const formItems = document.querySelectorAll('.el-form-item');
                for (const item of formItems) {
                    const label = item.querySelector('.el-form-item__label');
                    if (label && label.textContent.includes(ph)) {
                        const target = item.querySelector('input.el-input__inner, textarea.el-textarea__inner');
                        if (target) {
                            const proto = target.tagName === 'TEXTAREA' 
                                ? HTMLTextAreaElement.prototype 
                                : HTMLInputElement.prototype;
                            const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
                            setter.call(target, val);
                            target.dispatchEvent(new Event('input', { bubbles: true }));
                            target.dispatchEvent(new Event('change', { bubbles: true }));
                            return true;
                        }
                    }
                }
                return false;
            }, field.placeholder, value);

            if (done) updatedFields.push(field.label);
        }

        // Update robots.txt if provided
        if (kwargs.robots) {
            const done = await page.evaluate((val) => {
                // Look for robots section
                const tabs = document.querySelectorAll('[role="tab"], .el-collapse-item__header');
                for (const tab of tabs) {
                    if (tab.textContent.includes('Robots') || tab.textContent.includes('robots')) {
                        tab.click();
                        break;
                    }
                }
                const textarea = document.querySelector('textarea.el-textarea__inner');
                if (textarea) {
                    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
                    setter.call(textarea, val);
                    textarea.dispatchEvent(new Event('input', { bubbles: true }));
                    textarea.dispatchEvent(new Event('change', { bubbles: true }));
                    return true;
                }
                return false;
            }, kwargs.robots);

            if (done) updatedFields.push('Robots');
        }

        if (updatedFields.length === 0) {
            return { error: '没有指定要更新的SEO字段' };
        }

        // Save
        const saved = await page.evaluate(() => {
            const buttons = document.querySelectorAll('button.el-button--primary');
            for (const btn of buttons) {
                const txt = btn.textContent.trim();
                if (txt === '保存' && !btn.closest('.el-dialog') && !btn.closest('.el-message-box')) {
                    btn.click();
                    return { clicked: txt };
                }
            }
            for (const btn of buttons) {
                const txt = btn.textContent.trim();
                if (txt === '保存' || txt === '确定') {
                    btn.click();
                    return { clicked: txt };
                }
            }
            return { error: '未找到保存按钮' };
        });

        if (saved.error) return { error: saved.error };

        await page.wait(2);

        const result = await page.evaluate(() => {
            const errors = document.querySelectorAll('.el-message--error');
            const msgs = document.querySelectorAll('.el-message--success');
            if (errors.length > 0) return { success: false, message: errors[0].textContent.trim() };
            if (msgs.length > 0) return { success: true, message: msgs[0].textContent.trim() };
            return { success: true, message: 'SEO设置已更新' };
        });

        return {
            updated: result.success,
            fields: updatedFields.join(', '),
            message: result.message
        };
    },
});
