import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'content-create',
    access: 'write',
    description: '新增内容/文章（需要内容管理权限）',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'title', type: 'string', required: true, description: '文章标题' },
        { name: 'summary', type: 'string', required: false, description: '文章摘要' },
        { name: 'seo-title', type: 'string', required: false, description: 'SEO标题' },
        { name: 'seo-desc', type: 'string', required: false, description: 'SEO描述' },
        { name: 'seo-keywords', type: 'string', required: false, description: 'SEO关键词' },
    ],
    columns: ['created', 'title', 'message'],
    func: async (page, kwargs) => {
        // Navigate to content list
        await page.goto(URLS.content);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Check for 401
        const currentUrl = await page.evaluate(() => window.location.href);
        if (currentUrl.includes('401')) {
            return { error: '内容管理权限不足（401）。当前账号可能没有内容编辑权限。' };
        }

        // Click "添加" button
        const addClicked = await page.evaluate(() => {
            const buttons = document.querySelectorAll('button, .el-button');
            for (const btn of buttons) {
                if (btn.textContent.includes('添加') || btn.textContent.includes('新增')) {
                    btn.click();
                    return true;
                }
            }
            return false;
        });

        if (!addClicked) {
            return { error: '未找到添加按钮' };
        }

        await page.wait(4);
        await dismissPasswordPopup(page);

        // Fill title
        const titleSet = await page.evaluate((title) => {
            const inputs = document.querySelectorAll('input.el-input__inner');
            for (const input of inputs) {
                const ph = input.placeholder || '';
                if (ph.includes('标题') || ph.includes('请输入')) {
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

        // Fill summary if provided
        if (kwargs.summary) {
            await page.evaluate((val) => {
                const formItems = document.querySelectorAll('.el-form-item');
                for (const item of formItems) {
                    const label = item.querySelector('.el-form-item__label');
                    if (label && label.textContent.includes('摘要')) {
                        const ta = item.querySelector('textarea.el-textarea__inner');
                        if (ta) {
                            const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
                            setter.call(ta, val);
                            ta.dispatchEvent(new Event('input', { bubbles: true }));
                            ta.dispatchEvent(new Event('change', { bubbles: true }));
                            return true;
                        }
                    }
                }
                return false;
            }, kwargs.summary);
        }

        // Fill SEO fields
        const seoFields = [
            { arg: 'seo-title', tabKw: 'Title' },
            { arg: 'seo-desc', tabKw: 'Description' },
            { arg: 'seo-keywords', tabKw: '关键词' },
        ];

        for (const field of seoFields) {
            const value = kwargs[field.arg];
            if (!value) continue;

            await page.evaluate((tabKw, val) => {
                const tabs = document.querySelectorAll('[role="tab"]');
                for (const tab of tabs) {
                    if (tab.textContent.includes(tabKw)) {
                        tab.click();
                        const panel = tab.nextElementSibling || tab.parentElement;
                        const target = panel ? panel.querySelector('input, textarea') : null;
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
            }, field.tabKw, value);
        }

        // Save
        const saved = await page.evaluate(() => {
            const buttons = document.querySelectorAll('button.el-button--primary');
            for (const btn of buttons) {
                const txt = btn.textContent.trim();
                if ((txt === '保存' || txt === '发布') && !btn.closest('.el-dialog') && !btn.closest('.el-message-box')) {
                    btn.click();
                    return { clicked: txt };
                }
            }
            return { error: '未找到保存按钮' };
        });

        if (saved.error) return { error: saved.error };

        await page.wait(3);

        const result = await page.evaluate(() => {
            const errors = document.querySelectorAll('.el-message--error');
            const msgs = document.querySelectorAll('.el-message--success');
            if (errors.length > 0) return { success: false, message: errors[0].textContent.trim() };
            if (msgs.length > 0) return { success: true, message: msgs[0].textContent.trim() };
            return { success: true, message: '内容已创建' };
        });

        return {
            created: result.success,
            title: kwargs.title,
            message: result.message
        };
    },
});
