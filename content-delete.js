import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'content-delete',
    access: 'write',
    description: '删除内容/文章（需 --confirm=true）',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'title', type: 'string', required: true, description: '要删除的文章标题（模糊匹配）' },
        { name: 'confirm', type: 'boolean', required: true, description: '确认删除（必须为true）' },
    ],
    columns: ['deleted', 'title', 'message'],
    func: async (page, kwargs) => {
        if (!kwargs.confirm) {
            return { error: '安全确认：删除操作需要 --confirm=true 参数' };
        }

        await page.goto(URLS.content);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Find article and click delete via "更多" dropdown
        const deleteResult = await page.evaluate((t) => {
            const rows = document.querySelectorAll('table.el-table__body tbody tr');
            for (let i = 0; i < rows.length; i++) {
                const cells = rows[i].querySelectorAll('td');
                const title = cells[2] ? cells[2].textContent.trim() : '';
                
                if (title.includes(t)) {
                    rows[i].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
                    
                    // Find "更多" dropdown and click it
                    const dropdownText = rows[i].querySelector('.el-dropdown-text, .el-dropdown-selfdefine');
                    if (dropdownText) {
                        dropdownText.click();
                        return { found: true, title: title, hasDropdown: true };
                    }
                    
                    // Or find direct delete link
                    const links = rows[i].querySelectorAll('a.el-link, span.el-link--inner');
                    for (const link of links) {
                        if (link.textContent.includes('删除')) {
                            if (link.__vue__) {
                                link.__vue__.$emit('click');
                            } else {
                                link.click();
                            }
                            return { found: true, title: title, hasDropdown: false, directDelete: true };
                        }
                    }
                    
                    return { found: true, title: title, hasDropdown: false, directDelete: false };
                }
            }
            return { found: false };
        }, kwargs.title);

        if (!deleteResult.found) {
            return { error: '未找到内容: ' + kwargs.title };
        }

        await page.wait(1);

        // If dropdown was opened, click "删除" menu item
        if (deleteResult.hasDropdown && !deleteResult.directDelete) {
            await page.evaluate(() => {
                const menuItems = document.querySelectorAll('.el-dropdown-menu__item');
                for (const item of menuItems) {
                    if (item.textContent.includes('删除')) {
                        item.click();
                        return true;
                    }
                }
                return false;
            });
            await page.wait(1);
        }

        // Confirm deletion in dialog
        const confirmed = await page.evaluate(() => {
            const dialogs = document.querySelectorAll('.el-message-box, .el-dialog');
            for (const dialog of dialogs) {
                if (dialog.offsetParent !== null || dialog.style.display !== 'none') {
                    const confirmBtn = dialog.querySelector('.el-button--primary, .el-button--danger');
                    if (confirmBtn) {
                        confirmBtn.click();
                        return true;
                    }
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
            return { success: true, message: '内容已删除' };
        });

        return {
            deleted: result.success,
            title: deleteResult.title,
            message: result.message
        };
    },
});
