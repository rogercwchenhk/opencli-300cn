import { cli, Strategy } from '@jackwener/opencli/registry';
import { URLS, dismissPasswordPopup } from './utils.js';

cli({
    site: '300cn',
    name: 'console',
    access: 'read',
    description: '打开中企动力管理控制台，返回当前页面状态',
    domain: 'new2024112519481078960.fastindexs.com',
    strategy: Strategy.COOKIE,
    args: [],
    columns: ['item', 'value'],
    func: async (page, kwargs) => {
        await page.goto(URLS.home);
        await page.wait(3);
        await dismissPasswordPopup(page);
        await page.wait(1);

        const info = await page.evaluate(`(function() {
            var results = [];
            results.push({ item: '当前URL', value: window.location.href });
            results.push({ item: '页面标题', value: document.title });
            var url = window.location.href;
            if (url.indexOf('login') >= 0 || url.indexOf('passport') >= 0) {
                results.push({ item: '登录状态', value: '未登录' });
            } else {
                results.push({ item: '登录状态', value: '已登录' });
            }
            var headerEls = document.querySelectorAll('[class*="header"], [class*="company"], [class*="org"]');
            for (var i = 0; i < headerEls.length; i++) {
                var txt = headerEls[i].textContent.trim();
                if (txt.length > 2 && txt.length < 50 && txt.indexOf('广东') >= 0) {
                    results.push({ item: '企业名称', value: txt });
                    break;
                }
            }
            var menuItems = document.querySelectorAll('.nav-item');
            var menus = [];
            for (var j = 0; j < menuItems.length; j++) {
                var menuText = menuItems[j].textContent.trim().split('\\n')[0];
                if (menuText.length > 1 && menuText.length < 20) menus.push(menuText);
            }
            if (menus.length > 0) results.push({ item: '可用菜单', value: menus.join(', ') });
            return results;
        })()`);

        return info;
    },
});
