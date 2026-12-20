# 通用任务运行时适配器

`examples/runtime/civ-runtime.js` 提供协议示例之外的本地执行骨架。它通过注入边界连接存储、模型、工具、时钟和事件接收器，不依赖平台身份、网络服务或模型供应商。

## 适配接口

创建运行时需要以下对象。

- `store.read(scope)` 返回当前状态。可选 `store.retrieve({goal, scope})` 返回候选经验，可选 `store.append(entry)` 持久化完整过程并返回 `version`、`persisted` 与证据引用。
- `model.propose(context)` 返回候选路线，路线包含 `id`、非空 `actions` 和六个带来源的 0–1 过程维度。
- `model.predict({task, before, route})` 生成执行前预测。可选 `model.assess(...)` 返回 `pass`、`fail` 或 `partial`，可选 `model.repair(...)` 返回下一轮动作。
- `tool.execute({task, scope, expectedState, action, round})` 执行一个动作。`tool.readback({task, scope})` 读回实际状态。建议返回 `{state, evidence:{kind,source,confidence}}`，其中 `kind` 可为 `observed`、`contrast` 或 `synthetic`。未提供可识别来源时会降为 `synthetic`。
- 可选 `tool.authorize({task,scope,action})` 执行宿主对象级授权检查。运行时始终检查租约有效期和 `scope.allowedTools`。
- `clock.now()` 提供可注入时间。`events(event)` 接收阶段事件，事件回调故障不会改变任务结果。

任务提供 `id`、`goal`、`lease:{id,expiresAt}`、`scope:{id,allowedTools}`，可提供 `selectedRouteId` 和过程维度偏好。调用者显式指定路线时，运行时照该选择执行。否则按非支配层、个体偏好和候选间距离排序。

每一步记录工具结果与重新读回状态。失败评估最多触发配置预算内的修复轮次。完成或最终失败都会交给存储适配器追加过程，回执绑定任务、租约、范围、路线、版本、读回指纹和持久化证据。存储适配器需要自行提供原子提交、版本冲突和撤销语义。

预测、工具观察和模型判断分开保留。运行时报告 `model-judged` 是评估来源分类，不构成外部实证验证。`observed` 与 `contrast` 标签由工具适配器声明，接收方仍须核验来源与证据。该执行对象不是 schema 0.1.0 的新字段集合。发布协议记录时，适配层应映射到现有字段并通过既有观察验证流程，不应把内部分类直接伪装成已认证观察。

## 覆盖边界

该模块不提供持久数据库、身份认证、并发锁、密码学来源证明、模型训练、跨任务记忆压缩或远程撤回。它不执行导入记录内的工具文本。每个部署应将宿主授权、原子存储、证据核验和撤销规则接入适配器后再用于实际工作流。
