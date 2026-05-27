import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';
import { existsSync } from 'fs';
import { resolve } from 'path';

cli({
    site: '300cn',
    name: 'upload',
    access: 'write',
    description: '上传图片/文件到媒体库（通过导入功能）',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'file', type: 'string', required: true, description: '本地文件路径' },
        { name: 'target', type: 'string', required: false, description: '上传目标: product, content (默认: product)' },
    ],
    columns: ['uploaded', 'file', 'target', 'message'],
    func: async (page, kwargs) => {
        const filePath = resolve(kwargs.file);
        const target = kwargs.target || 'product';
        
        // Validate file exists
        if (!existsSync(filePath)) {
            return { error: '文件不存在: ' + filePath };
        }

        // Navigate to appropriate page
        let targetUrl;
        if (target === 'product') {
            targetUrl = URLS.product;
        } else if (target === 'content') {
            targetUrl = URLS.content;
        } else {
            return { error: '不支持的上传目标: ' + target + '（支持: product, content）' };
        }

        await page.goto(targetUrl);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Click the "导入" (Import) button
        const importClicked = await page.evaluate(() => {
            const buttons = document.querySelectorAll('button, .el-button');
            for (const btn of buttons) {
                if (btn.textContent.includes('导入')) {
                    btn.click();
                    return { clicked: true, text: btn.textContent.trim() };
                }
            }
            return { clicked: false };
        });

        if (!importClicked.clicked) {
            return { error: '未找到导入按钮，当前页面可能不支持文件导入' };
        }

        await page.wait(2);

        // Try to find file input and upload via CDP
        const fileInputInfo = await page.evaluate(() => {
            const input = document.querySelector('input[type="file"]');
            if (input) {
                return { found: true, accept: input.accept || '*', name: input.name || '' };
            }
            // Check for hidden file inputs
            const allInputs = document.querySelectorAll('input');
            for (const inp of allInputs) {
                if (inp.type === 'file') {
                    return { found: true, accept: inp.accept || '*', name: inp.name || '', hidden: true };
                }
            }
            return { found: false };
        });

        if (!fileInputInfo.found) {
            return { 
                uploaded: false,
                file: filePath,
                target: target,
                message: '导入对话框已打开，但未找到文件选择器。请在Chrome浏览器中手动选择文件。' 
            };
        }

        // Try CDP-based file upload
        try {
            // Use page.evaluate to trigger file input click, then set via CDP
            await page.evaluate(() => {
                const input = document.querySelector('input[type="file"]');
                if (input) input.click();
            });
            await page.wait(1);
            
            // Try setInputFiles if available (Playwright-compatible)
            try {
                const locator = page.locator('input[type="file"]');
                await locator.setInputFiles(filePath);
                await page.wait(3);
            } catch (e) {
                // setInputFiles not available, try alternative
                return {
                    uploaded: false,
                    file: filePath,
                    target: target,
                    message: '文件选择器已打开。Chrome Bridge 限制：无法自动设置文件路径。请在Chrome浏览器中手动选择文件: ' + filePath
                };
            }

            // Check for success
            const result = await page.evaluate(() => {
                const msgs = document.querySelectorAll('.el-message--success, .el-notification--success');
                const errors = document.querySelectorAll('.el-message--error, .el-notification--error');
                
                if (errors.length > 0) {
                    return { success: false, message: errors[0].textContent.trim() };
                }
                if (msgs.length > 0) {
                    return { success: true, message: msgs[0].textContent.trim() };
                }
                return { success: true, message: '文件已上传' };
            });

            return {
                uploaded: result.success,
                file: filePath,
                target: target,
                message: result.message
            };
        } catch (error) {
            return { 
                uploaded: false,
                file: filePath,
                target: target,
                message: '上传失败: ' + error.message + '。请在Chrome浏览器中手动上传。' 
            };
        }
    },
});
