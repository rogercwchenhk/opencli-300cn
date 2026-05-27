# 300cn seo update

Update SEO settings on the 300cn backend.

## Options

- `--tab <tab>` — SEO tab to update: `base` (基础设置), `engine` (收录设置), `advanced` (高级设置)
- `--title <title>` — 网站标题 (Website Title)
- `--keywords <keywords>` — 网站关键词 (Website Keywords)
- `--description <description>` — 网站描述 (Website Description, max 200 chars)
- `--indexing <value>` — 收录设置: `allow` (允许收录) or `block` (禁止收录)
- `--robots <content>` — Robots.txt content
- `--sitemap <content>` — Sitemap content
- `--og-title <title>` — Open Graph title
- `--og-description <desc>` — Open Graph description
- `--og-image <url>` — Open Graph image URL
- `--structured <json>` — 结构化标签 (Structured Data)
- `--head-tags <html>` — Head区标签 (Custom head tags)
- `--body-tags <html>` — Body区标签 (Custom body tags)

## Steps

1. Navigate to SEO settings:
   `opencli browser default open "https://new2024112519481078960.fastindexs.com/npmanager/mhSeo/index/143150160001?instance=NEW2024112519481078960"`
   Wait 3s.

2. Based on --tab parameter, click the appropriate tab:
   - "基础设置" (Base Settings) — default tab
   - "收录设置" (Indexing Settings) — click tab
   - "高级设置" (Advanced Settings) — click tab

3. For base settings (--tab base or default):
   a. 网站标题: Fill input near label "网站标题"
   b. 网站关键词: Fill input near label "网站关键词"
   c. 网站描述: Fill textarea near label "网站描述"

4. For indexing settings (--tab engine):
   a. 收录设置: Select radio/checkbox for 允许收录 or 禁止收录
   b. 点击"保存"按钮

5. For advanced settings (--tab advanced):
   a. Robots.txt: Fill textarea near label "robots.txt"
   b. Sitemap: Fill textarea near label "sitemap"
   c. Open Graph: Fill title, description, image fields
   d. 结构化标签: Fill textarea near label "结构化标签"
   e. Head区标签: Fill textarea near label "head区标签"
   f. Body区标签: Fill textarea near label "body区标签"

6. Submit: Click "保存" button in the active tab section.

7. Verify: Check for success message.

## Notes

- Each tab has its own save button.
- SEO changes may take time to reflect on the live site.
- 网站描述 max 200 characters.
- Changes to robots.txt and sitemap affect search engine crawling.
- Structured data should be valid JSON-LD format.
- Open Graph tags affect social media sharing previews.
