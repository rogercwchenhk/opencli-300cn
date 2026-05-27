# 300cn product update

Update an existing product on the 300cn backend.

## Options

- `--id <product_id>` — Product ID to edit (required)
- `--name <name>` — New product name
- `--category <category>` — New category
- `--summary <summary>` — New summary text
- `--content <content>` — New rich text content
- `--keywords <keywords>` — New keywords

## Steps

1. Navigate to product list:
   `opencli browser default open "https://new2024112519481078960.fastindexs.com/npmanager/product/list/143150160001?instance=NEW2024112519481078960"`
   Wait 3s.

2. Find the product row by name or ID.
   Use `opencli browser default find --text "<product_name>"` to locate the row.

3. Click the "操作" (Actions) button on that row to open the dropdown menu.

4. Click "编辑" (Edit) from the dropdown.
   Wait 3s for the edit form to load (same form as create, pre-filled).

5. Modify the desired fields:
   - Title: input near label "产品标题"
   - Category: dropdown near label "产品分类"
   - Summary: textarea near label "摘要"
   - Content: textarea near label "内容"
   - Keywords: input near label "产品关键词"

6. Submit: Click "保存" button (class `save-btn`).

7. Verify: Check for success message.

## Notes

- The edit form is identical to the create form, but pre-filled with existing data.
- Only modified fields need to be updated.
- Category change may affect the product's URL path.
