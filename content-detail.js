import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'content-detail',
    access: 'read',
    description: '查看单篇文章详情（包含SEO设置）',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [
        { name: 'id', type: 'string', required: true, description: '内容标题（模糊匹配）' },
    ],
    columns: ['title', 'category', 'seoTitle', 'seoKeywords', 'seoDescription'],
    func: async (page, kwargs) => {
        const contentId = kwargs.id;
        
        // Navigate to content list
        await page.goto(URLS.content);
        await page.wait(3);
        await dismissPasswordPopup(page);

        // Find content row and click edit link
        const editClicked = await page.evaluate((cid) => {
            const rows = document.querySelectorAll('table.el-table__body tbody tr');
            for (let i = 0; i < rows.length; i++) {
                const cells = rows[i].querySelectorAll('td');
                const titleCell = cells[2];
                const title = titleCell ? titleCell.textContent.trim() : '';
                
                if (title.includes(cid)) {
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
        }, contentId);

        if (!editClicked.clicked) {
            return { error: '未找到内容: ' + contentId };
        }

        await page.wait(4);
        await dismissPasswordPopup(page);

        // Extract form fields and SEO data
        const details = await page.evaluate(() => {
            const result = {};
            
            const formItems = document.querySelectorAll('.el-form-item');
            formItems.forEach(item => {
                const label = item.querySelector('.el-form-item__label');
                const labelText = label ? label.textContent.trim() : '';
                const input = item.querySelector('input.el-input__inner');
                const textarea = item.querySelector('textarea.el-textarea__inner');
                
                if (input && labelText) {
                    if (labelText.includes('标题') && !labelText.includes('SEO')) result.title = input.value;
                    if (labelText.includes('分类')) result.category = input.value;
                    if (labelText.includes('自定义URL')) result.customUrl = input.value;
                    if (labelText.includes('发布时间')) result.published = input.value;
                }
                if (textarea && labelText) {
                    if (labelText.includes('摘要')) result.summary = textarea.value;
                }
            });
            
            // SEO fields
            const tabs = document.querySelectorAll('[role="tab"]');
            tabs.forEach(tab => {
                const title = tab.textContent.trim();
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
            
            const editor = document.querySelector('.ql-editor, .w-e-text, .ProseMirror');
            result.contentLength = editor ? editor.textContent.length : 0;
            result.pageUrl = window.location.href;
            
            return result;
        });

        const url = new URL(details.pageUrl);
        const bizId = url.searchParams.get('bizId') || '';

        return {
            title: details.title || editClicked.title,
            id: bizId,
            category: details.category || '',
            summary: details.summary || '',
            customUrl: details.customUrl || '',
            published: details.published || '',
            seoTitle: details.seoTitle || '',
            seoKeywords: details.seoKeywords || '',
            seoDescription: details.seoDescription || '',
            contentLength: details.contentLength || 0
        };
    },
});
