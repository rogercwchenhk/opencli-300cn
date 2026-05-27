import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'content-update',
    access: 'write',
    description: '修改内容/文章',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'title', type: 'string', required: true, description: '要修改的文章标题（模糊匹配）' },
        { name: 'new-title', type: 'string', required: false, description: '新的文章标题' },
        { name: 'summary', type: 'string', required: false, description: '新的摘要' },
        { name: 'seo-title', type: 'string', required: false, description: '新的SEO标题' },
        { name: 'seo-keywords', type: 'string', required: false, description: '新的SEO关键词' },
        { name: 'seo-description', type: 'string', required: false, description: '新的SEO描述' },
    ],
    columns: ['updated', 'title', 'fields', 'message'],
    func: async (page, kwargs) => {
        const articleTitle = kwargs.title;
        
        await page.goto(URLS.content);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Find article and click edit
        const editClicked = await page.evaluate((t) => {
            const rows = document.querySelectorAll('table.el-table__body tbody tr');
            for (let i = 0; i < rows.length; i++) {
                const cells = rows[i].querySelectorAll('td');
                const title = cells[2] ? cells[2].textContent.trim() : '';
                
                if (title.includes(t)) {
                    rows[i].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
                    const editLink = rows[i].querySelector('td:last-child a.el-link');
                    if (editLink) {
                        if (editLink.__vue__) {
                            editLink.__vue__.$emit('click');
                        } else {
                            editLink.click();
                        }
                        return { clicked: true, title: title };
                    }
                }
            }
            return { clicked: false };
        }, articleTitle);

        if (!editClicked.clicked) {
            return { error: '未找到内容: ' + articleTitle };
        }

        await page.wait(4);
        await dismissPasswordPopup(page);

        const updatedFields = [];

        // Update basic fields
        if (kwargs['new-title']) {
            const done = await page.evaluate((val) => {
                const items = document.querySelectorAll('.el-form-item');
                for (const item of items) {
                    const lbl = item.querySelector('.el-form-item__label');
                    if (lbl && lbl.textContent.includes('标题') && !lbl.textContent.includes('SEO')) {
                        const input = item.querySelector('input.el-input__inner');
                        if (input) {
                            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
                            setter.call(input, val);
                            input.dispatchEvent(new Event('input', { bubbles: true }));
                            input.dispatchEvent(new Event('change', { bubbles: true }));
                            return true;
                        }
                    }
                }
                return false;
            }, kwargs['new-title']);
            if (done) updatedFields.push('标题');
        }

        if (kwargs.summary) {
            const done = await page.evaluate((val) => {
                const items = document.querySelectorAll('.el-form-item');
                for (const item of items) {
                    const lbl = item.querySelector('.el-form-item__label');
                    if (lbl && lbl.textContent.includes('摘要')) {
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
            if (done) updatedFields.push('摘要');
        }

        // Update SEO fields
        const seoFields = [
            { arg: 'seo-title', tabKw: 'Title', label: 'SEO标题' },
            { arg: 'seo-keywords', tabKw: '关键词', label: 'SEO关键词' },
            { arg: 'seo-description', tabKw: 'Description', label: 'SEO描述' },
        ];

        for (const field of seoFields) {
            const value = kwargs[field.arg];
            if (!value) continue;
            
            const done = await page.evaluate((tabKw, val) => {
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
            
            if (done) updatedFields.push(field.label);
        }

        if (updatedFields.length === 0) {
            return { error: '没有指定要修改的字段' };
        }

        // Save - prefer main save button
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
                if (txt === '保存' || txt === '发布') {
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
            return { success: true, message: '内容已更新' };
        });

        return {
            updated: result.success,
            title: editClicked.title,
            fields: updatedFields.join(', '),
            message: result.message
        };
    },
});
