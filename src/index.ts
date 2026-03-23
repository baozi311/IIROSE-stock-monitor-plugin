import { Context, Schema, Logger } from 'koishi'

export const name = 'stock-monitor'

export interface StockData {
  unitPrice: number // 股价
  totalStock: number // 总股
  personalStock: number// 持股
  totalMoney: number // 总金
  personalMoney: number // 余额
}

export interface Config {
  apiUrl: string
  method: 'GET' | 'POST'
  headers: Record<string, string>
  retry: number
  retryDelay: number
  enableLog: boolean
}

export const schema: Schema<Config> = Schema.object({
  apiUrl: Schema.string()
    .required()
    .description('接收股票数据的服务器 API'),

  method: Schema.union(['POST', 'GET'])
    .default('POST')
    .description('请求方式'),

  headers: Schema.dict(Schema.string())
    .default({
      'Content-Type': 'application/json',
    })
    .description('HTTP 请求头'),

  retry: Schema.number()
    .default(3)
    .min(0)
    .max(10)
    .description('失败重试次数'),

  retryDelay: Schema.number()
    .default(1000)
    .description('重试间隔(ms)'),

  enableLog: Schema.boolean()
    .default(true)
    .description('是否启用日志'),
})

export function apply(ctx: Context, config: Config) {
  const logger = new Logger('stock-monitor')

  if (config.enableLog) {
    logger.info('插件已启动')
    logger.info('API 地址: ' + config.apiUrl)
  }

  async function sendStockData(data: StockData) {
    // 验证URL格式，确保包含协议
    let apiUrl = config.apiUrl
    if (!apiUrl.startsWith('http://') && !apiUrl.startsWith('https://')) {
      apiUrl = `http://${apiUrl}`
      if (config.enableLog) {
        logger.info(`URL格式修正: ${apiUrl}`)
      }
    }

    for (let i = 0; i <= config.retry; i++) {
      try {
        if (config.enableLog) {
          // logger.info(`发送股票数据到: ${apiUrl}`)
          logger.info('发送数据: %o', data)
          // logger.info('请求方法: %s', config.method)
        }

        let res

        if (config.method === 'POST') {
          res = await ctx.http.post(apiUrl, data, {
            headers: config.headers,
          })
        } else {
          res = await ctx.http.get(apiUrl, {
            params: data,
            headers: config.headers,
          })
        }

        if (config.enableLog) {
          // logger.info('发送成功: %o', res)
        }

        return true
      } catch (err: any) {
        if (config.enableLog) {
          logger.warn(`发送失败 (尝试 ${i + 1}/${config.retry + 1})`)
          logger.error('错误信息: %o', err)
          
          if (err.message.includes('404')) {
            logger.error('错误原因: 服务器返回404 Not Found，可能是API路径不存在')
            logger.error('当前请求地址: %s', apiUrl)
          } else if (err.message.includes('unknown scheme')) {
            logger.error('错误原因: URL格式不正确，缺少http://或https://协议')
            logger.error('当前配置的API地址: %s', config.apiUrl)
          }
        }

        if (i === config.retry) {
          logger.error('发送失败，达到最大重试次数')
          return false
        }

        await new Promise((r) => setTimeout(r, config.retryDelay))
      }
    }
    return false
  }

  // 监听 IIROSE 股票更新
  ;(ctx as any).on('iirose/stock-update', async (data: StockData) => {
    if (config.enableLog) {
      logger.info('收到股票更新事件')
    }

    await sendStockData(data)
  })

  // 测试命令
  ctx.command('stock.test', '测试股票数据发送').action(async () => {
    const testData: StockData = {
      unitPrice: 10,
      totalStock: 1000,
      personalStock: 100,
      totalMoney: 10000,
      personalMoney: 1000,
    }

    const ok = await sendStockData(testData)

    return ok ? '发送成功' : '发送失败'
  })

  // 查看配置
  ctx.command('stock.config', '查看当前配置').action(() => {
    return `API: ${config.apiUrl}
Method: ${config.method}
Retry: ${config.retry}
RetryDelay: ${config.retryDelay}`
  })
}