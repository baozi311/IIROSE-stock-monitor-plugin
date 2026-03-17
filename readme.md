# 股票监测插件

这是一个 Koishi 插件，用于监听 IIROSE 适配器的股票更新事件，并将股票数据发送到自定义的监测网站。

## 功能特点

- 自动监听 IIROSE 股票更新事件
- 将股票数据通过 HTTP 请求发送到指定 API
- 支持多种 HTTP 请求方法（GET、POST、PUT）
- 内置重试机制，确保数据发送成功
- 提供测试命令，方便调试

## 安装步骤

### 1. 编译插件

插件已经编译完成，位于 `lib` 目录中。

### 2. 在 Koishi 中安装插件

#### 方法一：通过 Koishi 软件界面

1. 打开 Koishi 软件
2. 进入「插件管理」→「本地插件」
3. 点击「添加插件」
4. 选择 `stock-monitor-plugin` 文件夹
5. 点击「确定」

#### 方法二：手动添加到配置文件

在 Koishi 配置文件（如 `config.ts`）中添加：

```typescript
export default {
  plugins: {
    './path/to/stock-monitor-plugin': {},
  },
}
```

### 3. 配置插件

在 Koishi 软件中找到「stock-monitor」插件，点击「配置」按钮，填写以下信息：

| 配置项 | 说明 | 示例 |
|-------|------|------|
| API 地址 | 股票监测网站的 API 地址 | `https://your-website.com/api/stock` |
| 请求方法 | HTTP 请求方法 | `POST` |
| 请求头 | HTTP 请求头 | `{"Content-Type": "application/json"}` |
| 启用日志 | 是否启用日志记录 | `true` |
| 重试次数 | 失败重试次数 | `3` |
| 重试延迟 | 重试延迟（毫秒） | `1000` |

## 股票数据格式

插件会发送以下股票数据到您的 API：

```json
{
  "unitPrice": 10.5,
  "totalStock": 1000,
  "personalStock": 100,
  "totalMoney": 10000,
  "personalMoney": 1000
}
```

字段说明：
- `unitPrice`: 股票单价
- `totalStock`: 总股票数
- `personalStock`: 个人持有股票数
- `totalMoney`: 总资金
- `personalMoney`: 个人资金

## 使用命令

插件提供以下命令：

### `/stock.test`
测试股票数据发送功能，发送测试数据到您的 API。

### `/stock.config`
查看当前插件的配置信息。

## API 接口要求

您的股票监测网站 API 需要满足以下要求：

### POST 请求示例

如果使用 POST 方法，API 应该能够接收 JSON 格式的数据：

```javascript
// Node.js 示例
app.post('/api/stock', (req, res) => {
  const stockData = req.body;
  console.log('收到股票数据:', stockData);
  res.status(200).json({ success: true });
});
```

### GET 请求示例

如果使用 GET 方法，数据会作为查询参数发送：

```
GET /api/stock?unitPrice=10.5&totalStock=1000&personalStock=100&totalMoney=10000&personalMoney=1000
```

## 工作原理

1. IIROSE 适配器连接到 IIROSE 平台
2. 适配器自动查询股票信息
3. 当股票数据更新时，触发 `iirose/stock-update` 事件
4. 本插件监听该事件
5. 将股票数据通过 HTTP 请求发送到您的 API
6. 如果发送失败，会自动重试（最多重试次数由配置决定）

## 调试技巧

1. **启用日志**：确保 `enableLogging` 设置为 `true`，查看详细日志
2. **使用测试命令**：使用 `/stock.test` 命令测试 API 连接
3. **检查网络**：确保 Koishi 服务器能够访问您的 API 地址
4. **查看 API 日志**：检查您的股票监测网站是否收到请求

## 注意事项

- 确保 IIROSE 适配器已正确配置并运行
- 确保 API 地址可访问且正确
- 如果使用 POST 方法，确保 API 能够处理 JSON 格式的数据
- 如果使用 GET 方法，确保 API 能够处理查询参数

## 故障排除

### 问题：插件未收到股票数据

**解决方案**：
- 检查 IIROSE 适配器是否正常运行
- 查看适配器日志，确认是否触发 `iirose/stock-update` 事件
- 确认插件已启用

### 问题：数据发送失败

**解决方案**：
- 检查 API 地址是否正确
- 检查网络连接
- 查看 Koishi 日志，了解具体错误信息
- 使用 `/stock.test` 命令测试 API 连接

### 问题：重试机制不工作

**解决方案**：
- 检查 `retryCount` 和 `retryDelay` 配置
- 确保错误处理逻辑正确

## 许可证

MIT"# stock-monitor-plugin" 
