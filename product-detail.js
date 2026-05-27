import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'product-detail',
    access: 'read',
    description: '查看单个产品详情（包含SEO设置）',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'id', type: 'string', required: true, description: '产品名称（模糊匹配）' },
    ],
    columns: ['name', 'category', 'seoTitle', 'seoKeywords', 'seoDescription', 'customUrl'],
    func: async (page, kwargs) => {
        const productId = kwargs.id;
        
        // Navigate to product list
        await page.goto(URLS.product);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Find product row and click edit link
        const editClicked = await page.evaluate((pid) => {
            const rows = document.querySelectorAll('table.el-table__body tbody tr');
            for (let i = 0; i < rows.length; i++) {
                const cells = rows[i].querySelectorAll('td');
                const nameCell = cells[2];
                const name = nameCell ? nameCell.textContent.trim() : '';
                
                if (name.includes(pid)) {
                    // Hover to reveal action links
                    rows[i].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
                    
                    // Find and click edit link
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
        }, productId);

        if (!editClicked.clicked) {
            return { error: '未找到产品: ' + productId };
        }

        await page.wait(4);
        await dismissPasswordPopup(page);

        // Extract all form fields and SEO data from edit page
        const details = await page.evaluate(() => {
            const result = {};
            
            // Get standard form fields
            const formItems = document.querySelectorAll('.el-form-item');
            formItems.forEach(item => {
                const label = item.querySelector('.el-form-item__label');
                const labelText = label ? label.textContent.trim() : '';
                const input = item.querySelector('input.el-input__inner');
                const textarea = item.querySelector('textarea.el-textarea__inner');
                
                if (input && labelText) {
                    if (labelText.includes('产品名称')) result.name = input.value;
                    if (labelText.includes('概要描述')) result.summary = input.value;
                    if (labelText.includes('自定义URL')) result.customUrl = input.value;
                    if (labelText.includes('发布时间')) result.published = input.value;
                    if (labelText.includes('浏览量')) result.views = input.value;
                    if (labelText.includes('产品类型')) result.productType = input.value;
                }
                if (textarea && labelText) {
                    if (labelText.includes('概要描述')) result.summary = textarea.value;
                }
            });
            
            // Get SEO fields from collapsible tabs
            const tabs = document.querySelectorAll('[role="tab"]');
            tabs.forEach(tab => {
                const title = tab.textContent.trim();
                // Expand SEO tabs
                if (title.includes('Title') || title.includes('Description') || title.includes('关键词建议')) {
                    tab.click();
                    const panel = tab.nextElementSibling || tab.parentElement;
                    const input = panel ? panel.querySelector('input, textarea') : null;
                    if (input) {
                        if (title.includes('Title')) result.seoTitle = input.value;
                        if (title.includes('Description')) result.seoDescription = input.value;
                        if (title.includes('关键词')) result.seoKeywords = input.value;
                    }
                }
            });
            
            // Get rich text content length
            const editor = document.querySelector('.ql-editor, .w-e-text, .ProseMirror');
            result.contentLength = editor ? editor.textContent.length : 0;
            
            // Get current URL for bizId
            result.pageUrl = window.location.href;
            
            return result;
        });

        // Extract bizId from URL
        const url = new URL(details.pageUrl);
        const bizId = url.searchParams.get('bizId') || '';

        return {
            name: details.name || editClicked.name,
            id: bizId,
            category: details.productType || '',
            summary: details.summary || '',
            customUrl: details.customUrl || '',
            published: details.published || '',
            views: details.views || '',
            seoTitle: details.seoTitle || '',
            seoKeywords: details.seoKeywords || '',
            seoDescription: details.seoDescription || '',
            contentLength: details.contentLength || 0
        };
    },
});
