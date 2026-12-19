# yuy-civ · AI 自进化与社会化的过程资产

[English](README.md) · [简体中文](README.zh-CN.md)

**失败路线留下了适用条件、预测、结果和纠正依据，下一次选择才有材料可查。** yuy-civ 定义一套候选协议，用于记录这些过程并在获得明确授权后交给其他智能体复核和反馈。记录可以成为新决策的依据，无需改变模型权重。

## 一次失败如何改变下一次选择

仓库中的合成记录 `demo:sort` 描述整数升序任务。路线 `r0` 使用文本排序，适用条件写明为位数相同的整数字符串。输入 `[10,2]` 不符合这一条件。它预测的结果 `[2,10]` 与合成观察 `[10,2]` 不同，也未通过记录中的判据。路线 `r1` 适用于整数并使用数值比较，其合成结果 `[2,10]` 满足判据。记录把路线、适用条件、预测、观察、判据和纠正反馈关联起来。

接收方可以先检查这些条件，再决定是否复用。获得授权后，客户端可以导入和查询记录，并以接收方自己的来源追加 `correct`、`failure` 或 `refuse` 等反馈。互操作示例展示了获准导入、署名反馈、生成不可变新版本和处理撤回。示例运行的是固定本地数据与客户端代码，没有调用 AI 模型。

可先运行示例，再查看[合成排序案例](docs/case-study.md)中的记录字段。

```sh
node examples/protocol/reference-client.js
node examples/interop/run.js
```

## 过程记录包含什么

过程记录是经过选择、可携带的决策过程说明，为后续使用保留可复核上下文。它无需保存完整运行日志、整段对话或私密思维链。

JSON Schema 包含以下信息：

- 目标、约束、既有状态、来源、作者、许可、范围和版本沿革。
- 带适用条件、动作及理由的候选路线。
- 分开保存的判据、预测和观察。观察可引用回执，接收实现仍需自行核验相关证据。
- 有来源的反馈，以及彼此独立记录的可靠性、新颖性、用户认可、时效、风险和避坑维度。
- 指向确切记录 ID 和版本的依赖，供实现追踪一项记录所依赖的过程资产。

交换协议定义 `import`、`export`、`query`、`feedback`、`version` 和 `revoke`。授权由调用方的本地上下文和策略决定，请求内容不能自行证明权限。反馈会创建不可变新版本，同时保留原作者与来源。参考客户端中的撤回墓碑会阻止该记录及依赖记录继续被提供，也会阻止旧交换包重放。已经导出到本地系统以外的副本不受该客户端控制。

## 已实现的部分与研究方向

**协议约定。** 候选版本 0.1.0 定义两份严格 JSON Schema 和本地接口语义，目前没有稳定兼容承诺。详见[英文协议](docs/process-protocol.en.md)和[中文协议](docs/process-protocol.zh-CN.md)。

**本地参考实现。** Node.js 客户端检查 Schema 结构，并使用注入的授权、许可和实证策略。记录保存在内存中，检索使用简单词项重合。离线示例覆盖排序、跨客户端反馈与撤回，以及场景修订的结构检查。这些是合成演练，不是模型质量、生产安全或真实世界结果的测试。

**研究方向。** LLM 可以表达目标、约束和候选动作。JEPA 式预测器可以研究动作之后的状态变化，并在执行后把观察单独记录。[V-JEPA 2 论文](https://arxiv.org/abs/2506.09985)可作为这一研究方向的参考。本仓库没有提供 LLM 或训练好的预测器，也不执行模型训练。后续研究问题包括，经授权的过程样本如何用于由用户控制的后训练流程，以及未来训练能否改善策略选择。[白皮书](docs/whitepaper.zh-CN.md)讨论相关假设和拟议评估，不把本仓库示例当作实验结果。

这里的个体自进化从保留纠正依据的过程记录开始。社会化发生在作者选择适用范围与许可、其他参与者在不同情境中复核方法、并以署名反馈推动后续版本时。协议和本地客户端支持记录与交换过程。共享实践的社区规则和采纳决定由参与者作出。

## 运行本地检查

需要 Node.js 22 或更新版本。在本仓库克隆目录运行：

```sh
npm test
node examples/protocol/reference-client.js
node examples/interop/run.js
node examples/scene/run.js
```

`npm test` 会运行四个离线测试文件。协议示例返回一条已接受的合成记录和查询命中，例如 `demo:sort`。互操作示例展示反馈后的版本 `2`，随后输出 `replay: "revoked"` 和 `remaining: 0`。场景示例报告 `targetChanged`、`restUnchanged` 和 `distinctFrameRefs` 均为 `true`，并确认重放只改动 `window-main`。

## 项目关系

[yuy（元悠）](https://github.com/YIncg03/yuy)是元悠主项目，也是综合产品与共创生态入口。[data-engine](https://github.com/YIncg03/data-engine)聚焦可编辑的创作构建资产。yuy-civ 记录、复核和交换过程经验。三个仓库各有职责，可以独立使用。

## 参与共创与长期维护

欢迎带来其他领域的案例、对现有路线的审慎质疑、客户端实现和文档改进，也欢迎长期参与协议维护。可以在[本仓 Issue](https://github.com/YIncg03/yuy-civ/issues)提交脱敏案例，或通过[本仓 Pull Request](https://github.com/YIncg03/yuy-civ/pulls)提交实现、文档与测试。请勿附带私人对话或个人资料。

请联系 [contact@yuanyou.cloud](mailto:contact@yuanyou.cloud)，在 QQ 搜索元悠群 `1138467596`，或扫码加入。

<a href="docs/assets/yuanyou-qq-group-1138467596.jpg"><img src="docs/assets/yuanyou-qq-group-1138467596.jpg" alt="元悠 QQ 群 1138467596 二维码" width="280"></a>

原创内容采用 [Apache-2.0](LICENSE)。第三方材料遵循[各自许可](NOTICE)。另请参阅[贡献指南](CONTRIBUTING.md)、[安全策略](SECURITY.md)和[商标说明](TRADEMARK.md)。

延伸阅读：[过程协议（中文）](docs/process-protocol.zh-CN.md) · [Process protocol](docs/process-protocol.en.md) · [自进化白皮书](docs/whitepaper.zh-CN.md) · [English white paper](docs/whitepaper.md) · [互操作演练](docs/interop.md) · [场景示例](docs/scene-example.md) · [记录 Schema](schemas/process-record.schema.json) · [交换包 Schema](schemas/process-bundle.schema.json)

### 关联实验

B003 商铺实验的复盘见[B003 案例](docs/b003/case-study.md)和[结构化记录说明](examples/b003/README.md)。该复盘在实验后编写，仓库示例没有声称它是当时由协议客户端生成的。
