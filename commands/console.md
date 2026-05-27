# 300cn console

Quick check if 300cn console is accessible and account is logged in.

## Steps

1. Open console page:
   `opencli browser default open "https://ec.300.cn/login?service=https://ec.300.cn/ec/passport/cas/login&system=ec&locale=zh_CN"`
   Wait 3s for page to load.

2. Take screenshot and check for logged-in state.

3. Extract: site name, login status, available menus.

## Output

JSON with keys:
- `status`: ok|error
- `message`: description
- `logged_in`: boolean
- `site_name`: extracted site name

## Notes

- This is a read-only command for checking login status.
- For full CRUD operations, use: product-create, product-update, product-delete,
  content-create, content-update, content-delete, seo-update,
  marketing-create, marketing-delete.
- Requires Chrome browser with active 300cn session.
