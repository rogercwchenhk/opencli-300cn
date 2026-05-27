# 300cn content create

Create new content/article on the 300cn backend.

## Options

- `--title <title>` — Article title (required)
- `--category <category>` — Content category
- `--summary <summary>` — Article summary
- `--content <content>` — Article body (rich text)
- `--keywords <keywords>` — SEO keywords

## Steps

1. Navigate to content list:
   `opencli browser default open "https://new2024112519481078960.fastindexs.com/npmanager/article/list/143150160001?instance=NEW2024112519481078960"`
   Wait 3s.

2. Click the "添加" (Add) button (class `product-add-btn`).
   Wait 3s for the content creation form to load.

3. Fill in the fields:
   a. 标题 (Title) — input field (max 60 chars)
   b. 内容分类 (Category) — dropdown selection
   c. 摘要 (Summary) — textarea (max 500 chars)
   d. 内容 (Content) — textarea for article body
   e. 关键词 (Keywords) — input field

4. Upload cover image (optional):
   Find upload area labeled "上传封面图".
   Use `opencli browser default upload <file_path> <ref>`.

5. Set SEO (optional):
   - 网页标题: input
   - 网页描述: textarea
   - 收录设置: select (允许收录/禁止收录)

6. Submit: Click "保存" button.

7. Verify: Check for success message or redirect.

## Notes

- Content creation form is similar to product creation form.
- May require content editor permissions (current account returned 401 on content list).
- If 401 error, check account permissions with the site administrator.
