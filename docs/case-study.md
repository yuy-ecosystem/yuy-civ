# Synthetic case · 合成排序示例

[English](../README.md) · [简体中文](../README.zh-CN.md) · [Synthetic bundle](../examples/protocol/synthetic-bundle.json)

Run offline from the repository root with Node.js 22 or newer. 在仓库根目录使用 Node.js 22 或更新版本离线运行。

~~~sh
node examples/protocol/reference-client.js
node --test test/process-protocol.test.js
~~~

Check for an `accepted` import and a hit for `demo:sort` version 1. Inspect the bundle to compare both routes against the required output `[2,10]`.

检查导入状态和命中版本，再对照样例中的两条路线。判据要求将整数按数值升序排列。

| Route / 路线 | Prediction / 预测 | Synthetic observation / 合成观察 |
|---|---|---|
| r0 · Text / 字典序 | [2,10] | [10,2] · fail / 失败 |
| r1 · Numeric / 数值比较 | — | [2,10] · pass / 通过 |

The client retrieves a fixture. Its score measures query relevance. Synthetic receipts establish neither real execution nor model improvement or independent interoperability.

客户端检索的是预设记录。检索分数只表示匹配程度。合成回执无法证明真实执行、模型能力提升或独立客户端互通。
