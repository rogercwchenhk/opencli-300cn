import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'site-toggle',
    access: 'write',
    description: '网站上线/下线切换（通过管理设置页面）',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'action', type: 'string', required: false, description: '操作: online, offline, status (默认: status)' },
    ],
    columns: ['site', 'status', 'changed', 'message'],
    func: async (page, kwargs) => {
        const action = kwargs.action || 'status';
        
        // Navigate to settings page where site status toggle lives
        await page.goto(URLS.settings);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Find site status toggle
        const statusInfo = await page.evaluate(() => {
            // Look for switch elements related to site status
            const switches = document.querySelectorAll('.el-switch');
            for (let i = 0; i < switches.length; i++) {
                const sw = switches[i];
                const parent = sw.closest('.el-form-item');
                const label = parent?.querySelector('.el-form-item__label')?.textContent?.trim() || '';
                const isChecked = sw.classList.contains('is-checked');
                
                if (label.includes('网站') || label.includes('上线') || label.includes('状态') || label.includes('开启')) {
                    return { found: true, label: label, isOnline: isChecked, index: i };
                }
            }
            
            // Fallback: check role="switch" elements
            const roleSwitches = document.querySelectorAll('[role="switch"]');
            for (let i = 0; i < roleSwitches.length; i++) {
                const isChecked = roleSwitches[i].getAttribute('aria-checked') === 'true';
                return { found: true, label: '网站状态', isOnline: isChecked, index: i, type: 'role-switch' };
            }
            
            return { found: false };
        });

        if (!statusInfo.found) {
            return { error: '未找到网站状态开关。可能需要在"网站状态"子菜单中操作。' };
        }

        // If just checking status
        if (action === 'status') {
            return {
                site: 'www.leadcom.com.cn',
                status: statusInfo.isOnline ? 'online' : 'offline',
                label: statusInfo.label,
                message: statusInfo.isOnline ? '网站当前处于上线状态' : '网站当前处于下线状态'
            };
        }

        // Determine if toggle needed
        const shouldBeOnline = action === 'online';
        if (statusInfo.isOnline === shouldBeOnline) {
            return {
                site: 'www.leadcom.com.cn',
                status: statusInfo.isOnline ? 'online' : 'offline',
                changed: false,
                message: '网站已经是' + (statusInfo.isOnline ? '上线' : '下线') + '状态'
            };
        }

        // Click the switch
        await page.evaluate((idx, type) => {
            const selector = type === 'role-switch' ? '[role="switch"]' : '.el-switch';
            const switches = document.querySelectorAll(selector);
            if (switches[idx]) {
                switches[idx].click();
                return true;
            }
            return false;
        }, statusInfo.index, statusInfo.type);

        await page.wait(2);

        // Handle confirmation dialog
        await page.evaluate(() => {
            const dialogs = document.querySelectorAll('.el-message-box, .el-dialog');
            for (const dialog of dialogs) {
                if (dialog.offsetParent !== null || dialog.style.display !== 'none') {
                    const confirmBtn = dialog.querySelector('.el-button--primary, .el-button--success');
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
            return { success: true, message: '网站状态已更新' };
        });

        return {
            site: 'www.leadcom.com.cn',
            status: shouldBeOnline ? 'online' : 'offline',
            changed: true,
            message: result.message
        };
    },
});
