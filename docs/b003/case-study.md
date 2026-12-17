# B003 riverside shop · reusable experience case / B003 沿河商铺·可复用经验案例

| Whole-building views / 整栋画面 | Eighth-round close-up / 第八轮近景 |
|---|---|
| ![B003 whole-building pair, December 11 front and December 9 earlier corner](shop.jpg) | ![Close-up montage cropped from original eighth-round images](detail.jpg) |

B003 is a real case of DeepSeek V4.1 Flash working in the existing YUY data engine, reusing experience Claude had already documented and some existing generators. The experiment could expand the engine or add components when needed. DeepSeek did not separately introduce art assets and did not use Blender. The pre-existing base package included a Poly Haven brick texture referenced by the original brick-grey configuration. The independent public example uses the project's own brick.grey generator and has no external art-asset dependency. Reference images informed the work and were not imported assets. The public example is [data-engine/examples/b003](https://github.com/YIncg03/data-engine/tree/main/examples/b003). The close-up montage beside this text is cropped from original eighth-round images.

B003 是 DeepSeek V4.1 Flash 在既有元悠数据引擎上完成的真实案例，复用了 Claude 已沉淀的经验和部分既有生成器。实验可按需要扩展引擎或新增构件。DeepSeek 没有另行引入美术素材，也未使用 Blender。实验底座原已随包包含 Poly Haven 砖贴图，原 brick-grey 配置引用了该贴图。独立公开示例改用项目自有 brick.grey 生成器，不依赖外部美术素材。参照图用于指导工作，不属于导入资产。公开示例见[data-engine/examples/b003](https://github.com/YIncg03/data-engine/tree/main/examples/b003)。旁侧近景为第八轮原图裁切拼版。

## What the record shows / 记录展示的内容

The experiment took feedback and review across eight rounds. Round eight captured a transferable diagnosis: the geometry builder had a default chamfer branch, while the parameter-default table supplied edge as sharp, preventing that branch from running. The recorded fix removed the equivalent default at the shared geometry layer. The source report says B003 triangle count changed from 221,404 to 455,804 and B001 measured 307,986 after the same change. Its reviewer did not independently verify the B002 figure of 479,470.

实验经历八轮反馈与评审。第八轮沉淀了一项可迁移的诊断：几何建造器已有默认倒角分支，但参数缺省表填入 sharp，导致该分支无法执行。记录中的修复是在共享几何层移除这个等价缺省值。来源报告称 B003 三角数由 221,404 变为 455,804，同一改动后 B001 实测为 307,986。复核者没有独立核实报告中的 B002 数字 479,470。

Tracing a value from registration through its consumer can reveal a shared root cause. It does not establish that every local defect belongs in the engine. The case also records five real reasons a parameter change may have no visible effect: no registered consumer, field not read by the evaluator, no geometry consumer, value too small, or validation silently falling back. Test the applicable cause in each new system.

沿登记、求值到实际消费者追踪参数，有机会找到共用根因。这并不意味着所有局部问题都应改引擎。案例还归纳出五种本轮实际出现的“参数改了但效果未显现”原因：没有登记消费者、求值器未读取字段、构件没有几何消费者、数值过小、校验拦截后静默回退。迁移到新系统时仍要逐项验证。

## Keep failures and review visible / 保留失败与复核

- The shelf-thickness adjustment was recalculated as 35.0, 38.2, 41.4, 36.6, and 39.8 mm. The reported tenon projection was 8 mm, while source review recalculated 5 mm and noted that a close-up image was unavailable.
- Review corrected the eaves attribution. Eaves tiles use TILE; darkMaterial applies to the roof bed.
- The counter-top marks were not confirmed in the reviewed image. The lighting default's equivalence was not re-rendered and checked. The case reports no control group, so it cannot show speed or cost gains from reuse.
- An image or triangle count does not establish photorealism, final human acceptance, or model-capability improvement. One building does not prove a general result or that a model caught up with a stronger model.

- 货架厚度复算为 35.0、38.2、41.4、36.6、39.8 毫米。交付报告称榫头外伸 8 毫米，来源复核复算为 5 毫米，并指出缺少近景图。
- 评审纠正了檐口材质归因。檐口瓦使用 TILE，darkMaterial 用于屋面底板。
- 评审图中未确认台面痕迹。光照默认路径的等价性没有通过重新渲染核验。案例没有对照组，无法说明复用带来速度或成本收益。
- 单张图片或三角数不能证明照片级效果、最终人工验收或模型能力提升。单栋建筑不能证明一般性结论，也不能证明模型追平更强模型。

## Evidence and protocol boundary / 证据与协议边界

This page summarizes the eighth-round source records and links the public data-engine example. Its compact protocol-shaped retrospective is [examples/b003/record.json](../../examples/b003/record.json). That JSON was authored for this repository after the experiment. It is a retrospective record, not a ready-to-import bundle. The reference client will reject it unless an integrator explicitly supplies source authorization, an Apache-2.0 license allowlist, and an evidence-verification policy. This case does not provide those credentials or change global trust policy. The record is not signed or authenticated, does not reproduce raw prompts or private logs, and does not show that production Civ clients exchanged the experiment data. Observed identifies attributable retrospective claims, not automatic verification. Follow the cited case-study sections and preserve their uncertainty.

本文整理第八轮来源记录并链接公开数据引擎示例。紧凑的协议结构化复盘见[examples/b003/record.json](../../examples/b003/record.json)。该 JSON 是实验后为本仓库编写的复盘记录，不是可直接导入的交换包。除非集成方明确提供来源授权、Apache-2.0 许可白名单和证据验证策略，参考客户端会拒绝导入。本案例不提供这些凭据，也不更改全局信任政策。该记录未经签名或认证，不复刻原始提示或私有日志，也不代表生产 Civ 客户端曾交换实验数据。observed 表示复盘中归属明确的主张，不代表自动核实。应回到所引案例章节并保留其中的不确定性。
