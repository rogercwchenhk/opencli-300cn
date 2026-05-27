# opencli-300cn

OpenCLI adapter for [300.cn (中企动力)](https://www.300.cn) website management platform.

Manage your company website hosted on 300.cn directly from the terminal — products, content, SEO settings, marketing pages, analytics, and more.

## Requirements

- [OpenCLI](https://github.com/nicepkg/opencli) installed
- Chrome browser logged into 300.cn management console
- Chrome Bridge enabled (`opencli chrome bridge enable`)

## Installation

```bash
opencli install https://github.com/rogercwchenhk/opencli-300cn
```

Or manually:
```bash
git clone https://github.com/rogercwchenhk/opencli-300cn.git ~/.opencli/clis/300cn
```

## Commands

### Query Commands (12)

| Command | Description |
|---------|-------------|
| `opencli 300cn console` | Check login status and control panel |
| `opencli 300cn dashboard` | Dashboard overview (products, content, expiry) |
| `opencli 300cn products` | List all products with search |
| `opencli 300cn product-detail` | View product detail by ID or name |
| `opencli 300cn content` | List content/articles |
| `opencli 300cn content-detail` | View content detail by ID or title |
| `opencli 300cn seo` | View SEO settings (TDK, robots, sitemap) |
| `opencli 300cn marketing` | List marketing pages |
| `opencli 300cn settings` | View management settings |
| `opencli 300cn analytics` | View analytics data |
| `opencli 300cn editor` | Open visual editor |
| `opencli 300cn ai` | View AI content publishing status |

### Write Commands (14)

| Command | Description |
|---------|-------------|
| `opencli 300cn product-create` | Create new product |
| `opencli 300cn product-update` | Update existing product by ID or name |
| `opencli 300cn product-delete` | Delete product (requires --confirm=true) |
| `opencli 300cn content-create` | Create new content/article |
| `opencli 300cn content-update` | Update existing content by ID or title |
| `opencli 300cn content-delete` | Delete content (requires --confirm=true) |
| `opencli 300cn seo-update` | Update SEO settings |
| `opencli 300cn marketing-create` | Create marketing page |
| `opencli 300cn marketing-update` | Update existing marketing page |
| `opencli 300cn marketing-delete` | Delete marketing page (requires --confirm=true) |
| `opencli 300cn upload` | Upload image or file to media library |
| `opencli 300cn settings-update` | Update management settings |
| `opencli 300cn site-toggle` | Toggle website online/offline |
| `opencli 300cn analytics-export` | Export analytics data |

## Examples

```bash
# Check if logged in
opencli 300cn console

# List all products
opencli 300cn products --search "服务器"

# View product detail
opencli 300cn product-detail --name "服务器维保"

# Create a new product
opencli 300cn product-create --name "IT维保服务" --category "IT维保" --summary "专业IT维保"

# Update product SEO
opencli 300cn product-update --name "服务器维保" --seo-title "服务器维保 - 广东励康"

# Delete a product (safety confirmation required)
opencli 300cn product-delete --name "测试产品" --confirm=true

# Upload an image
opencli 300cn upload --path ./photo.jpg --name "产品照片"

# Update SEO settings
opencli 300cn seo-update --title "广东励康 - 专业IT维保" --description "提供服务器维保服务"

# Toggle site offline for maintenance
opencli 300cn site-toggle --status offline
```

## Technical Notes

- **Strategy**: Cookie (reuses Chrome browser session)
- **Bypasses EdgeOne WAF** via real Chrome session
- **Element UI** form events properly triggered
- **Instance Code**: NEW2024112519481078960
- **Management URL**: https://new2024112519481078960.fastindexs.com/npmanager/

## Safety

- Delete commands require `--confirm=true` flag
- All write operations trigger Element UI validation

## License

MIT
