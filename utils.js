export const INSTANCE_CODE = 'NEW2024112519481078960';
export const SITE_ID = '143150160001';
export const BASE = 'https://new2024112519481078960.fastindexs.com/npmanager';

export const URLS = {
  home: BASE + '/home?instance=' + INSTANCE_CODE,
  product: BASE + '/product/list/' + SITE_ID + '?instance=' + INSTANCE_CODE,
  productEdit: BASE + '/static/product/edit/' + SITE_ID,
  content: BASE + '/content?instance=' + INSTANCE_CODE,
  contentEdit: BASE + '/static/content/' + SITE_ID,
  seo: BASE + '/cms/seo/?instance=' + INSTANCE_CODE,
  marketing: BASE + '/marketing/pages?instance=' + INSTANCE_CODE,
  settings: BASE + '/setting/systemSet?instance=' + INSTANCE_CODE,
  analytics: BASE + '/analysis?instance=' + INSTANCE_CODE,
  editor: BASE + '/website/pc/index.html?instance=' + INSTANCE_CODE,
  ai: BASE + '/ai/content',
};

export const Q = (arr) => JSON.stringify(arr);

export function dismissPasswordPopup(page) {
  return page.evaluate(`(function() {
    var btns = document.querySelectorAll('button, .el-button, [role="button"]');
    for (var i = 0; i < btns.length; i++) {
      var txt = btns[i].textContent.trim();
      if (txt === '取消' || txt === '关闭' || txt === '取 消' || txt === '×') {
        btns[i].click();
        return 'dismissed';
      }
    }
    var closeBtns = document.querySelectorAll('.el-dialog__headerbtn, .el-message-box__headerbtn, [aria-label="Close"]');
    for (var j = 0; j < closeBtns.length; j++) {
      closeBtns[j].click();
      return 'dismissed_close';
    }
    return 'no_popup';
  })()`);
}

export function closeDialogsIIFE() {
  return `(() => {
    document.querySelectorAll('.el-dialog__headerbtn, button[aria-label="Close"], button[aria-label="close"]').forEach(b => b.click());
    document.querySelectorAll('.el-notification, .el-message').forEach(e => e.remove());
    return 'dialogs_closed';
  })()`;
}
