# 合成场景窗户修订

本示例用纯本地 JSON 展示如何检查窗户对象的一次修订。它不依赖建模软件、Civ 服务、网络或模型，也不读取真实场景资源。`revision.json` 中的所有数据和帧引用都是合成内容。

从仓库根目录运行默认样例：

```sh
node examples/scene/run.js
```

默认运行会用合成底稿分别尝试按类型和按唯一标识选择窗户，记录一次误改邻窗的失败和一次局部修订成功，再让本地参考客户端交换记录、追加接收端反馈并演练撤回。成功记录仍是合成数据。入口会校验导入的结构、在接收端对照本地底稿复算，并检查版本与撤回结果。

## 从本地文件检查一次修订

可传入数据引擎导出的示例文件。先用随包文件试跑同一条路径。

```sh
node examples/scene/run.js examples/scene/revision.json
node examples/scene/run.js path/to/local-scene-revision.json
```

本地文件最大 1 MiB，按 UTF-8 严格解码。输入只含下方六个字段。这里的输入示例把两帧写成全景与近景。引擎导出的示例通常把两帧写成同一目标的修改前近景与修改后近景。无论来源如何，接收方只检查恰有两个去掉首尾空白后非空且互异的字符串，不打开引用，也不判断视角。前后场景各有一个包含 `window-main` 的顶层数组，支持 `items`、`objects`、`placements`、`instances`、`nodes`、`parts`、`components`、`entities` 或 `windows`。数组至少含两个对象，各有唯一的非空字符串 `id`。

程序要求主窗在同一集合的同一位置且内容确实变化，替换该项后整份场景必须与后稿深度相等。邻项、顺序或环境变化都会导致非零退出。检查只涉及解析后的 JSON 值，不验证属性的业务含义或帧内容。导入成功后，`checks` 只报告固定目标与校验结果。随后演练使用公开底稿，外部场景、文件路径、帧名及身份声明均不进入交换记录或输出。请只选用获准处理的合成数据。

## 输出 Civ 演示载荷

附加 `--export-civ` 时，标准输出只包含内置合成信封。即使给了外部文件，也仅在本地验证它，不转发其内容。

```sh
node examples/scene/run.js --export-civ
node examples/scene/run.js path/to/local-scene-revision.json --export-civ
```

以下是可以直接保存为 UTF-8 JSON 的输入示例。

```json
{
  "format": "scene-revision-example",
  "version": 1,
  "targetId": "window-main",
  "before": { "items": [{ "id": "window-main", "panes": 2 }, { "id": "window-side", "panes": 2 }] },
  "after": { "items": [{ "id": "window-main", "panes": 4 }, { "id": "window-side", "panes": 2 }] },
  "frameRefs": ["synthetic:panorama", "synthetic:close-up"]
}
```

实际输出取自 [revision.json](../examples/scene/revision.json)，只打印到标准输出。要查看完整的 `yuy-process` 记录，请省略附加参数并查看 `updated`。

## 怎样复核交换结果

运行 `node --test test/scene.test.js` 可复查以下结果以及无效输入、隐私边界和打包清单。

- `updated.record.before` 保存公开底稿及两帧引用。对每个 `observations[].after` 原字符串按 UTF-8 计算 SHA-256，可与 `receipt.evidenceRef` 核对。摘要只检查数据一致性。读回来自实际执行的 JSON 序列化和解析，所有观察均标记为 `synthetic`。
- `dimensions` 分列两条路线的通过比例、试改是否越界、修订是否保住邻窗。新颖性、用户认可和时效未测，按当前模式填入 0 并在来源中标明占位。各项不加总。
- `unauthorized` 为 `forbidden`，授权后 `imported` 为 `accepted`。授权来自示例的本地配置，未实现身份认证。接收方先复算再复用，`replay.changed` 仅含 `window-main`。署名 `scene-peer` 的演示反馈生成第 2 版，原始记录仍归 `scene-studio`。
- `withdrawal` 显示接收方无权撤回。来源撤回且墓碑送达后，读回和旧包重放均返回 `revoked`，可导出记录数为 0。已经导出的副本无法远程删除。

## 这个例子能说明什么

前后状态能够展示窗户分格数从两格改成四格，同时保留邻窗。两帧是演示载荷中的引用字段，不是本夹具读取的图像。示例中的第一次尝试按类型选择所有窗户，因误改邻窗而失败。第二次尝试按唯一标识选中主窗，并从未污染的底稿重新开始。两条路线分别记录判据、事前预测、合成观察和反馈。接收端在对象次序不同的本地底稿上复算通过路线，再以自己的来源追加反馈。单看最终几何会漏掉失败路线和修正依据。

本夹具没有记录真实审查过程，也没有运行模型或场景软件。两个参考客户端是本机合成演练，不等于两个独立产品客户端的生产互操作。可选的场景信封也不是完整 `yuy-process` 记录，不能证明视觉正确性、真实执行、能力提升或自进化。
