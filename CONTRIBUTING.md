# Contributing to yuy-civ

Thank you for helping improve the candidate process exchange protocol and its offline examples. Contributions are welcome through GitHub pull requests.

## Before you start

Open an issue to discuss substantial changes to the public API, protocol fields, compatibility, or project scope. For small fixes, documentation improvements, and focused tests, you can start with a pull request.

## Fork, branch, and test

1. Fork the repository on GitHub and clone your fork.
2. Create a focused branch from the current default branch, for example `fix/schema-example`.
3. Use Node.js 22 or newer, as required by `package.json`. CI checks versions 22, 24 and 26. The project has no runtime or development dependencies to install.
4. Run `npm ci`, `npm test` and `npm run example:interop` from the repository root. For protocol changes, also run `node examples/protocol/reference-client.js` and check both `docs/process-protocol.en.md` and `docs/process-protocol.zh-CN.md` against the schemas and examples.
5. Open a pull request against the default branch. Explain the problem, the behavior that changed, and the checks you ran. Link any related issue.

Keep each pull request focused. Add or update tests for behavior changes and update the English and Simplified Chinese protocol documents together when protocol behavior changes. Update schemas and examples with the protocol text when their contract changes. Preserve existing public behavior unless a change is intentional, documented, and reviewed for compatibility. Do not present synthetic examples, predictions, or unverified outcomes as real-world evidence.

## Review and acceptance

A pull request may receive questions or requests for revision before it is merged. Passing CI is necessary but does not by itself establish that a protocol change is compatible or that a claim has been validated. Maintainers review scope, tests, documentation, and compatibility before accepting changes.

By submitting a contribution, you agree that it is provided under the repository's Apache License 2.0. Please do not include private data, credentials, or material you do not have permission to contribute.

---

# 为 yuy-civ 贡献

感谢你帮助改进过程交换协议和离线示例。欢迎通过 GitHub Pull Request 贡献。

## 开始之前

涉及公开 API、协议字段、兼容性或项目范围的重要改动，请先开 issue 讨论。小型修复、文档改进和针对性测试可以直接提交 Pull Request。

## 派生、分支与测试

1. 在 GitHub 上派生仓库并克隆你的派生仓库。
2. 从当前默认分支创建聚焦的工作分支，例如 `fix/schema-example`。
3. 使用 Node.js 22 或更新版本，符合 `package.json` 的要求。CI 检查 22、24 和 26。项目没有运行时或开发依赖需要安装。
4. 在仓库根目录运行 `npm ci`、`npm test` 和 `npm run example:interop`。如果改动协议，还应运行 `node examples/protocol/reference-client.js`，并对照 Schema 与样例检查 `docs/process-protocol.en.md` 和 `docs/process-protocol.zh-CN.md`。
5. 向默认分支提交 Pull Request。说明问题、行为变化和已运行的检查，并关联相关 issue。

每个 Pull Request 应聚焦于一项改动。行为发生变化时，请新增或更新测试；协议行为变化时，请同时更新英文和简体中文协议文档。协议文本、Schema 和样例的约定发生变化时，应同步更新。除非有意作出改动并记录及审查兼容性，否则请保留现有公开行为。不要把合成示例、预测或未经验证的结果描述为现实证据。

## 审查与接纳

Pull Request 可能会收到问题或修改请求。CI 通过是必要条件，但这本身不能证明协议改动兼容，也不能证明某项主张已获验证。维护者会审查改动范围、测试、文档和兼容性后再决定是否接纳。

提交贡献即表示你同意该贡献按仓库的 Apache License 2.0 提供。请勿提交私人数据、凭据或你无权贡献的材料。
