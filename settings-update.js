import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'settings-update',
    access: 'write',
    description: '修改管理设置（系统设置页面）',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'setting', type: 'string', required: true, description: '设置项名称（模糊匹配标签文字）' },
        { name: 'value', type: 'string', required: true, description: '新值' },
    ],
    columns: ['updated', 'setting', 'value', 'message'],
    func: async (page, kwargs) => {
        const setting = kwargs.setting;
        const value = kwargs.value;
        
        // Navigate to settings page using correct URL
        await page.goto(URLS.settings);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Find and update the setting using Element UI native setter
        const updated = await page.evaluate((settingName, newValue) => {
            const formItems = document.querySelectorAll('.el-form-item');
            for (const item of formItems) {
                const label = item.querySelector('.el-form-item__label');
                const labelText = label?.textContent?.trim() || '';
                if (labelText.includes(settingName)) {
                    const input = item.querySelector('input.el-input__inner');
                    const textarea = item.querySelector('textarea.el-textarea__inner');
                    const target = input || textarea;
                    if (target) {
                        // Use native setter to trigger Vue reactivity
                        const proto = input ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype;
                        const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
                        setter.call(target, newValue);
                        target.dispatchEvent(new Event('input', { bubbles: true }));
                        target.dispatchEvent(new Event('change', { bubbles: true }));
                        return { found: true, field: labelText };
                    }
                    // Check for select/dropdown
                    const select = item.querySelector('.el-select');
                    if (select) {
                        select.click();
                        return { found: true, field: labelText, type: 'select', message: '已打开下拉菜单，请手动选择: ' + newValue };
                    }
                }
            }
            return { found: false };
        }, setting, value);

        if (!updated.found) {
            return { error: '未找到设置项: ' + setting };
        }

        if (updated.type === 'select') {
            return {
                updated: false,
                setting: updated.field,
                value: value,
                message: updated.message
            };
        }

        // Click save button
        const saved = await page.evaluate(() => {
            const buttons = document.querySelectorAll('button');
            for (const btn of buttons) {
                const txt = btn.textContent.trim();
                if (txt === '保存' || txt === '确 定' || txt === '确定') {
                    btn.click();
                    return { clicked: txt };
                }
            }
            return { error: '未找到保存按钮' };
        });

        if (saved.error) {
            return { error: saved.error };
        }

        await page.wait(2);

        const result = await page.evaluate(() => {
            const errors = document.querySelectorAll('.el-message--error');
            const msgs = document.querySelectorAll('.el-message--success');
            if (errors.length > 0) return { success: false, message: errors[0].textContent.trim() };
            if (msgs.length > 0) return { success: true, message: msgs[0].textContent.trim() };
            return { success: true, message: '设置已更新' };
        });

        return {
            updated: result.success,
            setting: updated.field,
            value: value,
            message: result.message
        };
    },
});
