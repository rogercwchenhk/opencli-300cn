import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'product-update',
    access: 'write',
    description: '修改产品/资质证书',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'name', type: 'string', required: true, description: '要修改的产品名称（模糊匹配）' },
        { name: 'new-name', type: 'string', required: false, description: '新的产品名称' },
        { name: 'summary', type: 'string', required: false, description: '新的概要描述' },
        { name: 'seo-title', type: 'string', required: false, description: '新的SEO标题' },
        { name: 'seo-keywords', type: 'string', required: false, description: '新的SEO关键词' },
        { name: 'seo-description', type: 'string', required: false, description: '新的SEO描述' },
    ],
    columns: ['updated', 'name', 'fields', 'message'],
    func: async (page, kwargs) => {
        const productName = kwargs.name;
        
        // Navigate to product list
        await page.goto(URLS.product);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Find product and click edit
        const editClicked = await page.evaluate((pname) => {
            const rows = document.querySelectorAll('table.el-table__body tbody tr');
            for (let i = 0; i < rows.length; i++) {
                const cells = rows[i].querySelectorAll('td');
                const name = cells[2] ? cells[2].textContent.trim() : '';
                
                if (name.includes(pname)) {
                    rows[i].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
                    const editLink = rows[i].querySelector('td:last-child a.el-link');
                    if (editLink) {
                        if (editLink.__vue__) {
                            editLink.__vue__.$emit('click');
                        } else {
                            editLink.click();
                        }
                        return { clicked: true, name: name };
                    }
                }
            }
            return { clicked: false };
        }, productName);

        if (!editClicked.clicked) {
            return { error: '未找到产品: ' + productName };
        }

        await page.wait(4);
        await dismissPasswordPopup(page);

        // Update fields using Element UI native setter
        const updatedFields = [];
        
        const fieldsToUpdate = [
            { arg: 'new-name', label: '产品名称', type: 'input' },
            { arg: 'summary', label: '概要描述', type: 'textarea' },
        ];

        for (const field of fieldsToUpdate) {
            const value = kwargs[field.arg];
            if (!value) continue;
            
            const done = await page.evaluate((labelText, newValue, fieldType) => {
                const formItems = document.querySelectorAll('.el-form-item');
                for (const item of formItems) {
                    const label = item.querySelector('.el-form-item__label');
                    if (label && label.textContent.includes(labelText)) {
                        const target = fieldType === 'textarea' 
                            ? item.querySelector('textarea.el-textarea__inner')
                            : item.querySelector('input.el-input__inner');
                        if (target) {
                            const proto = fieldType === 'textarea' 
                                ? HTMLTextAreaElement.prototype 
                                : HTMLInputElement.prototype;
                            const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
                            setter.call(target, newValue);
                            target.dispatchEvent(new Event('input', { bubbles: true }));
                            target.dispatchEvent(new Event('change', { bubbles: true }));
                            return true;
                        }
                    }
                }
                return false;
            }, field.label, value, field.type);
            
            if (done) updatedFields.push(field.label);
        }

        // Update SEO fields
        const seoFields = [
            { arg: 'seo-title', tabKeyword: 'Title', label: 'SEO标题' },
            { arg: 'seo-keywords', tabKeyword: '关键词', label: 'SEO关键词' },
            { arg: 'seo-description', tabKeyword: 'Description', label: 'SEO描述' },
        ];

        for (const field of seoFields) {
            const value = kwargs[field.arg];
            if (!value) continue;
            
            const done = await page.evaluate((tabKw, newValue) => {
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
                            setter.call(target, newValue);
                            target.dispatchEvent(new Event('input', { bubbles: true }));
                            target.dispatchEvent(new Event('change', { bubbles: true }));
                            return true;
                        }
                    }
                }
                return false;
            }, field.tabKeyword, value);
            
            if (done) updatedFields.push(field.label);
        }

        if (updatedFields.length === 0) {
            return { error: '没有指定要修改的字段' };
        }

        // Click save button - prefer the main "保存" button (not dialog buttons)
        const saved = await page.evaluate(() => {
            const buttons = document.querySelectorAll('button.el-button--primary');
            for (const btn of buttons) {
                const txt = btn.textContent.trim();
                if (txt === '保存' && !btn.closest('.el-dialog') && !btn.closest('.el-message-box')) {
                    btn.click();
                    return { clicked: txt };
                }
            }
            // Fallback: any save button
            for (const btn of buttons) {
                const txt = btn.textContent.trim();
                if (txt === '保存' || txt === '发布') {
                    btn.click();
                    return { clicked: txt };
                }
            }
            return { error: '未找到保存按钮' };
        });

        if (saved.error) {
            return { error: saved.error };
        }

        await page.wait(3);

        const result = await page.evaluate(() => {
            const errors = document.querySelectorAll('.el-message--error');
            const msgs = document.querySelectorAll('.el-message--success');
            if (errors.length > 0) return { success: false, message: errors[0].textContent.trim() };
            if (msgs.length > 0) return { success: true, message: msgs[0].textContent.trim() };
            return { success: true, message: '产品已更新' };
        });

        return {
            updated: result.success,
            name: editClicked.name,
            fields: updatedFields.join(', '),
            message: result.message
        };
    },
});
