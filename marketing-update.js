import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'marketing-update',
    access: 'write',
    description: '修改营销页面',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'id', type: 'string', required: true, description: '营销页面ID或名称' },
        { name: 'title', type: 'string', required: false, description: '新标题' },
        { name: 'content', type: 'string', required: false, description: '新内容' },
    ],
    columns: ['updated', 'id', 'name', 'message'],
    func: async (page, kwargs) => {
        const pageId = kwargs.id;
        const title = kwargs.title;
        const content = kwargs.content;
        
        // Navigate to marketing list
        await page.goto(URLS.marketing);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Find marketing page
        const found = await page.evaluate((pid) => {
            const rows = document.querySelectorAll('table.el-table__body tbody tr');
            for (let i = 0; i < rows.length; i++) {
                const cells = rows[i].querySelectorAll('td');
                const name = cells[1]?.textContent?.trim() || cells[2]?.textContent?.trim() || '';
                const link = cells[1]?.querySelector('a') || cells[2]?.querySelector('a');
                const href = link?.getAttribute('href') || '';
                const bizIdMatch = href.match(/bizId=(\d+)/);
                const bizId = bizIdMatch ? bizIdMatch[1] : '';
                
                if (name.includes(pid) || bizId === pid) {
                    rows[i].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
                    return { name, bizId, rowIndex: i };
                }
            }
            return null;
        }, pageId);

        if (!found) {
            return { error: '未找到营销页面: ' + pageId };
        }

        // Find and click edit link
        const editClicked = await page.evaluate((rowIdx) => {
            const rows = document.querySelectorAll('table.el-table__body tbody tr');
            const row = rows[rowIdx];
            if (!row) return false;
            
            row.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
            
            const links = row.querySelectorAll('a, .el-link, span.link');
            for (const link of links) {
                if (link.textContent.includes('编辑') || link.textContent.includes('修改')) {
                    link.click();
                    return true;
                }
            }
            return false;
        }, found.rowIndex);

        if (!editClicked) {
            return { error: '未找到编辑链接' };
        }

        await page.wait(3);
        await dismissPasswordPopup(page);

        // Update fields using Element UI native setter
        if (title) {
            await page.evaluate((newTitle) => {
                const input = document.querySelector('input[placeholder*="标题"], input[placeholder*="名称"], input.el-input__inner');
                if (input) {
                    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
                    setter.call(input, newTitle);
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    input.dispatchEvent(new Event('change', { bubbles: true }));
                    return true;
                }
                return false;
            }, title);
        }

        if (content) {
            await page.evaluate((newContent) => {
                const editor = document.querySelector('.ql-editor, .w-e-text, .ProseMirror');
                if (editor) {
                    editor.innerHTML = newContent;
                    editor.dispatchEvent(new Event('input', { bubbles: true }));
                    return true;
                }
                return false;
            }, content);
        }

        // Click save
        const saved = await page.evaluate(() => {
            const buttons = document.querySelectorAll('button');
            for (const btn of buttons) {
                const txt = btn.textContent.trim();
                if (txt === '保存' || txt === '发布' || txt === '确 定') {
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
            return { success: true, message: '营销页面已更新' };
        });

        return {
            updated: result.success,
            id: found.bizId,
            name: found.name,
            message: result.message
        };
    },
});
