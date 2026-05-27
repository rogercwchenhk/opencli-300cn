import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'analytics-export',
    access: 'write',
    description: '导出数据分析报告',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'export-format', type: 'string', required: false, description: '导出格式: csv, excel (默认: csv)' },
        { name: 'range', type: 'string', required: false, description: '时间范围: 7d, 30d, 90d (默认: 7d)' },
    ],
    columns: ['exported', 'format', 'dateRange', 'message'],
    func: async (page, kwargs) => {
        const format = kwargs['export-format'] || 'csv';
        const dateRange = kwargs.range || '7d';
        
        // Navigate to analytics page
        await page.goto(URLS.analytics);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Set date range if not default
        if (dateRange !== '7d') {
            const rangeText = dateRange === '30d' ? '30天' : '90天';
            
            await page.evaluate(() => {
                const selectors = document.querySelectorAll('.el-date-editor, .el-select, .el-radio-group');
                for (const sel of selectors) {
                    if (sel.textContent.includes('7天') || sel.textContent.includes('近7天')) {
                        sel.click();
                        return true;
                    }
                }
                // Try clicking radio buttons
                const radios = document.querySelectorAll('.el-radio-button__inner, .el-radio__label');
                for (const radio of radios) {
                    if (radio.textContent.includes('7天')) {
                        radio.click();
                        return true;
                    }
                }
                return false;
            });

            await page.wait(2);

            await page.evaluate((targetText) => {
                const options = document.querySelectorAll('.el-select-dropdown__item, .el-radio-button__inner, .el-radio__label');
                for (const opt of options) {
                    if (opt.textContent.includes(targetText)) {
                        opt.click();
                        return true;
                    }
                }
                return false;
            }, rangeText);

            await page.wait(2);
        }

        // Find and click export button
        const exportClicked = await page.evaluate(() => {
            const buttons = document.querySelectorAll('button, .el-button');
            for (const btn of buttons) {
                if (btn.textContent.includes('导出') || btn.textContent.includes('下载')) {
                    btn.click();
                    return { clicked: true, text: btn.textContent.trim() };
                }
            }
            return { clicked: false };
        });

        if (!exportClicked.clicked) {
            return { error: '未找到导出按钮。当前页面可能不支持数据导出。' };
        }

        await page.wait(2);

        // Handle format selection dialog if it appears
        const formatLabel = format === 'csv' ? 'CSV' : 'Excel';
        await page.evaluate((fmtLabel) => {
            const dialogs = document.querySelectorAll('.el-message-box, .el-dialog');
            for (const dialog of dialogs) {
                if (dialog.offsetParent !== null || dialog.style.display !== 'none') {
                    const options = dialog.querySelectorAll('.el-radio, .el-checkbox, .el-radio__label');
                    for (const opt of options) {
                        if (opt.textContent.includes(fmtLabel)) {
                            opt.click();
                            break;
                        }
                    }
                    const confirmBtn = dialog.querySelector('.el-button--primary, .el-button--success');
                    if (confirmBtn) {
                        confirmBtn.click();
                        return true;
                    }
                }
            }
            return false;
        }, formatLabel);

        await page.wait(3);

        const result = await page.evaluate(() => {
            const errors = document.querySelectorAll('.el-message--error');
            const msgs = document.querySelectorAll('.el-message--success');
            if (errors.length > 0) return { success: false, message: errors[0].textContent.trim() };
            if (msgs.length > 0) return { success: true, message: msgs[0].textContent.trim() };
            return { success: true, message: '数据导出请求已提交' };
        });

        return {
            exported: result.success,
            format: format,
            dateRange: dateRange,
            message: result.message
        };
    },
});
