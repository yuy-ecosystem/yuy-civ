# B003 riverside shop · reusable experience case / B003 沿河商铺·可复用经验案例

| Whole-building views / 整栋画面 | Eighth-round close-up / 第八轮近景 |
|---|---|
| ![B003 whole-building pair, December 11 front and December 9 earlier corner](shop.jpg) | ![Close-up montage cropped from original eighth-round images](detail.jpg) |

B003 is a real case of DeepSeek V4.1 Flash working in the existing YUY data engine, reusing experience Claude had already documented and some existing generators. The experiment could expand the engine or add components when needed. DeepSeek did not separately introduce art assets and did not use Blender. The pre-existing base package included a Poly Haven brick texture referenced by the original brick-grey configuration. The independent public example uses the project's own brick.grey generator and has no external art-asset dependency. Reference images informed the work and were not imported assets. The public example is [data-engine/examples/b003](https://github.com/YIncg03/data-engine/tree/main/examples/b003). The close-up montage beside this text is cropped from original eighth-round images.

B003 是 DeepSeek V4.1 Flash 在既有元悠数据引擎上完成的真实案例，复用了 Claude 已沉淀的经验和部分既有生成器。实验可按需要扩展引擎或新增构件。DeepSeek 没有另行引入美术素材，也未使用 Blender。实验底座原已随包包含 Poly Haven 砖贴图，原 brick-grey 配置引用了该贴图。独立公开示例改用项目自有 brick.grey 生成器，不依赖外部美术素材。参照图用于指导工作，不属于导入资产。公开示例见[data-engine/examples/b003](https://github.com/YIncg03/data-engine/tree/main/examples/b003)。旁侧近景为第八轮原图裁切拼版。

## What the record shows / 记录展示的内容

The team reviewed eight rounds. In round seven DeepSeek traced a floor colour problem to the ageing target of a tung-oil finish and used a local override. In round eight it located a shared fault: a parameter table supplied `sharp` before the builder could use its default chamfer. The lesson is how to decide **where to intervene**: a local finish, a particular component, or a shared interpreter.

实验经历八轮反馈与修订。第七轮，DeepSeek 将楼板偏色追到桐油老化目标，在单栋材料包里覆盖。第八轮，多件木构缺少倒角，原因却是参数表预填了 `sharp`，阻止建造器走默认分支。可迁移的判断是**先确定该在哪一层改**：局部做法、具体构件，还是共享解释器。

The original reviewer checked the B003 and B001 results but left B002 unverified. On 17 December 2026 we built each model twice in separate Node processes from the same laboratory working copy. The control removed only the line that strips `sharp`. All six geometry checks exited successfully.

原复核确认了 B003 和 B001 的修复后读数，B002 当时未复核。2026 年 12 月 17 日，我们对三栋建筑分别用独立 Node 进程重建，对照组仅在内存中移除解释器处理 `sharp` 的一行。六次几何检查正常退出。

| Building / 建筑 | Without that line / 去掉该行 | With that line / 保留该行 |
|---|---:|---:|
| B003 | 221,404 | 455,804 |
| B001 | 159,090 | 307,986 |
| B002 | 261,486 | 479,470 |

These triangle counts show that **one change affected three buildings**. They do not measure visual quality or show that a new model learned the diagnosis. Test explicit sharp edges separately: the laboratory change stripped both explicit and defaulted `sharp` values.

三角面计数说明**同一处改动在三栋建筑上生效**。它没有回答画质是否更好，也没有回答下一位模型能否学会这种诊断。实验室按值移除了 `sharp`，连显式尖角要求也可能被覆盖。下一任务应把“明确要求保持尖角”作为反例一起验证。

## Keep failures and review visible / 保留失败与复核

The executor listed five reasons a parameter might appear ineffective: no consumer, an unread field, no geometry operation using the parameter, a change too small to see, or a silent fallback. The 17 December review added two tests: **did the change reach the intended surface, and do different inputs produce different outputs?**

执行者整理了五类原因：登记项没人用、求值器没读字段、构件参数没进几何运算、幅度太小、校验回退。12 月 17 日复核补了两个问题：**改动到达了指定表面吗？不同输入真的产生了不同输出吗？**

| Evidence / 证据 | What to carry forward / 下一次怎么做 |
|---|---|
| Eaves tiles use `TILE`; `darkMaterial` affects the roof bed. / 瓦当和滴水用 `TILE`，原先怀疑的 `darkMaterial` 只管卧瓦底板。 | Trace the visible part back to its geometry and material. / 从可见部位追到几何和材质，再选择修正层。 |
| Both counter bodies used `wood-counter` with `blob` and `ring`; both tops used `wood-dark` without them. / 两块柜身有斑块与环形分布，两块台面用另一种材质，没接这两项。 | Check the target face and an unchanged neighbour. / 对照目标面与邻面，别把登记成功当成台面已出现水渍。 |
| All 20 half-boards were 35.0025 mm thick, contrary to the five paper estimates. Tenons projected 5 mm, not the reported 8 mm. / 两架五层共 20 块半板全是 35.0025 毫米，原来纸算的五种厚度未出现。榫头按配方外伸 5 毫米，交付文字写了 8 毫米。 | Ordinary division cancels the intended variation in `j*7-(j*7/5)*5`. Check actual values and a side view. / 普通除法抵消了预期变化，要对实例读数去重，外观还要用侧面近景判断。 |
| The same arithmetic pattern left one float32 colour input across 37 floorboards. / 楼板也出现了相同的运算抵消，37 块板的逐板着色输入转为单精度后只有一种。 | Test overall tint and per-board variation separately. / 将整体变色和逐板差异分开验证。 |

**Evidence quality.** The delivered floor setting was once disabled after a failed proof run, then restored. Recounting the archived images reproduced 143,077 / 270,000 samples (52.99%) above a summed absolute RGB difference of 6, with a mean sum of 13.42. Yet the images show 66 vs 46 items and 259,661 vs 241,948 triangles. Reusing an old baseline prevents attribution to one switch. Two identical 13:42 files likewise cannot establish unchanged default lighting.

**对照是否有效。** 楼板验证曾因中断留下关闭态，后来恢复为开启。两幅存档图复算所得的 52.99% 可以重复：每隔两像素采样，RGB 绝对差之和超过 6 的点有 143,077 / 270,000，均值 13.42。两图却分别显示 66 件和 46 件、259,661 面和 241,948 面。旧基准图混入了别的变化，无法归因给这一个开关。两张 13:42 存档图相同，也不足以证明默认光照在改动前后相同。

**Review the reviewer.** The reported stone readings belong to an automatically updated measurement field. For this entry, changing that field alone did not change the decision; changing the actual threshold did. These numbers alone do not establish that the executor lowered the acceptance threshold.

**复核意见也要可验证。** 原记录把青石读数变化解读为降低验收线。出图工具会自动更新 `current.detail`；判据读取的下限是另一字段 `detail`。在内存中只改变最近读数，判定不变；改变正式下限，判定才改变。现有数字不足以认定执行者降低了验收线。应分开保存测量、标准与签收记录。

## A migration trial for the next model / 给下一模型的迁移试验

**Proposed, not run.** Use fresh sessions of the same model with equal tools, assets, feedback and budget. Give only one group the diagnostic notes, without solutions. Start with a new building, then try an unfamiliar domain. Record a predicted cause and a way to disprove it before editing. Compare blinded visual reviews, first correct diagnoses, regressions, human interventions, retries, time and cost separately.

**建议试验，尚未执行。** 用同一模型的新会话，保持工具、资产、反馈次数和预算一致，只给一组额外的诊断经验，不给答案。先做陌生建筑，再换到结构相似的其他领域。改前写下可检验的预测和反例，改后分别记录首次正确定位、盲评观感、回归、人工介入、重试、时间和成本。

For example, if a lamp shade stays dark, predict which mesh receives the emissive material. If it is already the shade, drop the wrong-binding hypothesis. B003 has no controlled model comparison or final human visual sign-off; it cannot quantify savings or establish that a weaker model caught up with a stronger one.

例如灯罩不亮，先预测发光材质是否挂到了灯架。若实际绑定的就是灯罩，就放弃“挂错部位”假设，继续查其他层。B003 本身没有模型对照组，也没有最终人工视觉验收，无法量化节省或证明弱模型已追平强模型。

## Evidence and protocol boundary / 证据与协议边界

This page summarizes the eighth-round source records and links the public data-engine example. Its compact protocol-shaped retrospective is [examples/b003/record.json](../../examples/b003/record.json). That JSON was authored for this repository after the experiment. It is a retrospective record, not a ready-to-import bundle. The reference client will reject it unless an integrator explicitly supplies source authorization, an Apache-2.0 license allowlist, and an evidence-verification policy. This case does not provide those credentials or change global trust policy. The record is not signed or authenticated, does not reproduce raw prompts or private logs, and does not show that production Civ clients exchanged the experiment data. Observed identifies attributable retrospective claims, not automatic verification. Follow the cited case-study sections and preserve their uncertainty.

本文整理第八轮来源记录并链接公开数据引擎示例。紧凑的协议结构化复盘见[examples/b003/record.json](../../examples/b003/record.json)。该 JSON 是实验后为本仓库编写的复盘记录，不是可直接导入的交换包。除非集成方明确提供来源授权、Apache-2.0 许可白名单和证据验证策略，参考客户端会拒绝导入。本案例不提供这些凭据，也不更改全局信任政策。该记录未经签名或认证，不复刻原始提示或私有日志，也不代表生产 Civ 客户端曾交换实验数据。observed 表示复盘中归属明确的主张，不代表自动核实。应回到所引案例章节并保留其中的不确定性。
