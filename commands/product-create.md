# 300cn product create

Create a new product on the 300cn backend.

## Steps

1. Navigate to product list:
   `opencli browser default open "https://new2024112519481078960.fastindexs.com/npmanager/product/list/143150160001?instance=NEW2024112519481078960"`
   Wait 3s for page to load.

2. Click the "新增产品" button (find by text "新增产品" or class `product-add-btn`).
   Wait 3s for the product creation form to load.

3. Fill in the required fields:

   a. 产品分类 (Category) — Click the category dropdown, then select target:
      - 运维服务 (index 59)
      - 技术运维 (index 58)
      - 项目集成 (index 65)
      - 人力外包 (index 66)

   b. 产品标题 (Title) — input field (max 60 chars).
      Find input near label "产品标题".

   c. 摘要 (Summary) — textarea (max 500 chars).
      Find textarea near label "摘要".

   d. 内容 (Content) — textarea for rich text description.
      Find textarea near label "内容".

   e. 产品关键词 (Keywords) — input field.
      Find input near label "产品关键词".

4. Upload cover image (optional):
   Find upload area labeled "上传封面图".
   Use `opencli browser default upload <file_path> <ref>`.

5. Upload gallery images (optional):
   Find upload area labeled "上传图册".
   Use `opencli browser default upload <file_path> <ref>`.

6. Set SEO (optional):
   - 网页标题: input near label "网页标题"
   - 网页描述: textarea near label "网页描述"
   - 收录设置: select near label "收录设置" (允许收录/禁止收录)

7. Submit: Click "保存" button (class `save-btn`).

8. Verify: Check for success toast message or redirect to product list.

## Notes

- Category is mandatory — form won't save without it.
- All Element UI components — use ref-based targeting.
- Cover image shows upload progress bar.
- After save, page redirects to product list.
