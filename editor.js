import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'editor',
    access: 'read',
    description: '查看可视化编辑器状态',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [],
    columns: ['type', 'title'],
    func: async (page, kwargs) => {
        await page.goto(URLS.editor);
        await page.wait(3);
        await dismissPasswordPopup(page);

        const editorInfo = await page.evaluate(`(() => {
            const items = [];
            const elements = document.querySelectorAll('.editor-toolbar, .toolbar, .menu, .panel');
            elements.forEach(el => {
                const label = el.querySelector('label, h3, h4, .title, .panel-title');
                if (label) {
                    items.push({
                        type: 'editor_panel',
                        title: label.textContent.trim()
                    });
                }
            });
            return items;
        })()`);

        const pageStructure = await page.evaluate(`(() => {
            const items = [];
            const sections = document.querySelectorAll('section, .section, .block, .component');
            sections.forEach(section => {
                const title = section.querySelector('h1, h2, h3, h4, .title, .section-title');
                if (title) {
                    items.push({
                        type: 'page_section',
                        title: title.textContent.trim()
                    });
                }
            });
            return items;
        })()`);

        return [...editorInfo, ...pageStructure];
    },
});
