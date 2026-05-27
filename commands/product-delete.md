# 300cn product delete

Delete a product from the 300cn backend.

## Options

- `--id <product_id>` — Product ID to delete (required)
- `--name <name>` — Product name to delete (alternative to --id)
- `--force` — Skip confirmation prompt

## Steps

1. Navigate to product list:
   `opencli browser default open "https://new2024112519481078960.fastindexs.com/npmanager/product/list/143150160001?instance=NEW2024112519481078960"`
   Wait 3s.

2. Find the product row by name or ID.

3. Click the "操作" (Actions) button on that row.

4. Click "删除" (Delete) from the dropdown menu.

5. Confirm deletion in the dialog (click "确定" / "确认" button).

6. Verify: Check the product is removed from the list.

## Notes

- Deletion is permanent — no undo.
- The delete action shows a confirmation dialog before proceeding.
- After deletion, the product list refreshes automatically.
