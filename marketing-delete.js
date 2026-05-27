import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'marketing-delete',
    access: 'write',
    description: '删除营销页面（需 --confirm=true）',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'title', type: 'string', required: true, description: '要删除的营销页面标题（模糊匹配）' },
        { name: 'confirm', type: 'boolean', required: true, description: '确认删除（必须为true）' },
    ],
    columns: ['deleted', 'title', 'message'],
    func: async (page, kwargs) => {
        if (!kwargs.confirm) {
            return { error: '安全确认：删除操作需要 --confirm=true 参数' };
        }

        await page.goto(URLS.marketing);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Find and delete marketing page
        const deleteResult = await page.evaluate((t) => {
            const rows = document.querySelectorAll('table.el-table__body tbody tr');
            for (let i = 0; i < rows.length; i++) {
                const cells = rows[i].querySelectorAll('td');
                const name = cells[1]?.textContent?.trim() || cells[2]?.textContent?.trim() || '';
                
                if (name.includes(t)) {
                    rows[i].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
                    
                    // Find delete link
                    const links = rows[i].querySelectorAll('a.el-link, span.el-link--inner');
                    for (const link of links) {
                        if (link.textContent.includes('删除')) {
                            if (link.__vue__) {
                                link.__vue__.$emit('click');
                            } else {
                                link.click();
                            }
                            return { found: true, title: name };
                        }
                    }
                    
                    // Try dropdown
                    const dropdown = rows[i].querySelector('.el-dropdown-text, .el-dropdown-selfdefine');
                    if (dropdown) {
                        dropdown.click();
                        return { found: true, title: name, hasDropdown: true };
                    }
                }
            }
            return { found: false };
        }, kwargs.title);

        if (!deleteResult.found) {
            return { error: '未找到营销页面: ' + kwargs.title };
        }

        await page.wait(1);

        // Click delete from dropdown if needed
        if (deleteResult.hasDropdown) {
            await page.evaluate(() => {
                const items = document.querySelectorAll('.el-dropdown-menu__item');
                for (const item of items) {
                    if (item.textContent.includes('删除')) {
                        item.click();
                        return true;
                    }
                }
                return false;
            });
            await page.wait(1);
        }

        // Confirm deletion
        await page.evaluate(() => {
            const dialogs = document.querySelectorAll('.el-message-box, .el-dialog');
            for (const dialog of dialogs) {
                if (dialog.offsetParent !== null || dialog.style.display !== 'none') {
                    const btn = dialog.querySelector('.el-button--primary, .el-button--danger');
                    if (btn) { btn.click(); return true; }
                }
            }
            return false;
        });

        await page.wait(2);

        const result = await page.evaluate(() => {
            const errors = document.querySelectorAll('.el-message--error');
            const msgs = document.querySelectorAll('.el-message--success');
            if (errors.length > 0) return { success: false, message: errors[0].textContent.trim() };
            if (msgs.length > 0) return { success: true, message: msgs[0].textContent.trim() };
            return { success: true, message: '营销页面已删除' };
        });

        return {
            deleted: result.success,
            title: deleteResult.title,
            message: result.message
        };
    },
});
