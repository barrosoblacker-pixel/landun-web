# ApiPlatform 会话交接记录

## 工作范围

- 项目目录：`D:\Cly-workSpace\blueshield-web`。
- 主要改动范围限制在 `src/views/ApiPlatform`。
- 不要修改 `src/views/chat` 目录下的代码，只参考其功能实现。
- 不要修改全局文档预览封装：
  - `src/components/biz/docxPreview.vue`
  - `src/components/biz/OnlyOfficeEditor/OnlyOfficeEditor.vue`
- `ApiPlatform` 下代码使用 JavaScript/Vue，不使用 TypeScript。
- 尽量保持 `ApiPlatform` 当前视觉风格，只迁移功能。

## 产品与模块

- 页面产品名为「知几」。
- 核心模块：
  - 聊天会话
  - 能力库
  - 文件管理
- 能力库目前只展示真实已接入能力「隐患识别」。
- 不展示假数据能力，例如「安全评估」。
- 「隐患识别」对应原 `chat` 中的隐患识别能力，聊天模式为 `type/mode: classify`。
- 未选择能力时为普通聊天模式。

## 权限规则

- 文件管理菜单权限：`ai:fileManage`。
- 能力库菜单权限当前也使用：`ai:fileManage`。
- 隐患识别能力显示权限可接受：
  - `ai:fileManage`
  - `system:hazardIdent`
  - `system:hazardIdent:chat`
- 历史会话中 `type: classify` 的数据归类为「隐患识别」；如果账号无隐患识别权限，则不展示该分类。

## 聊天会话

- 聊天功能从原 `chat` 迁移，但不改动原 `chat` 目录。
- 历史会话支持按类别折叠和展开。
- 每条历史会话记录时间取 `update_time`，接口返回为时间戳，需要格式化展示。
- 聊天流中每一条消息时间取 `created_at`，接口返回为时间戳，需要格式化展示，显示在消息上方。
- 助手头像使用「知几」图标，与导航栏顶部一致。
- 用户头像优先使用真实用户头像，没有真实头像时使用当前 fallback。
- 普通聊天模式暂时隐藏上传图片和文件能力，代码不要删除，要保留标注，后续可能恢复。
- 隐患识别能力下可以上传图片。
- 聊天回答需要支持 Markdown、公式、Thinking 模式、复制按钮。
- `<think>...</think>` 内容要按 Thinking 模式处理，不能直接混入普通回答。
- 接口回答里可能包含 `[ID:n]` 或 `Fig.n` 这类引用标记，需要与 `reference.chunks` 对应。
- 引用展示规则：
  - 只展示回答中实际引用到的切片，不展示全部 `reference.chunks`。
  - 回答文本中的 `Fig.3` 代表对应切片。
  - 下方显示对应切片图。
  - 再下方显示引用文件。
  - 引用文件数据优先来自 `reference.doc_aggs`。
- 聊天会话中的非图片类预览已暂时关闭，代码不要删除，需要有标注，后续可能恢复。

## 文件与文档预览

- 文件管理预览路径：`/api/file/preview/{file_id}`，仅用于文件管理。
- 聊天会话引用文档预览路径：`/api/document/{doc_id}`。
- 预览必须在当前页面弹窗中打开，不要打开新窗口。
- `pdf` 预览目前可正常工作。
- `docx` 不应触发浏览器下载，应在 ApiPlatform 自己的弹窗预览组件中处理。
- 不要改动全局 `docxPreview.vue` 和 `OnlyOfficeEditor.vue`，如需参考，只在 `ApiPlatform` 下实现独立预览组件。
- 目前 ApiPlatform 预览组件可关注：`src/views/ApiPlatform/components/FileDocumentPreview.vue`。
- 聊天会话引用文档名称过长时，需要鼠标移入显示完整名称。
- `md` 文档预览格式此前有问题，需要继续关注样式和渲染效果。

## 文件管理

- 文件管理功能从原 `chat` 迁移，但不改动原 `chat` 目录。
- 新增按钮已要求放开，但后续又要求「文件管理的新增暂时提示开发中」；以最新需求为准时需检查当前代码状态。
- 新增文件夹：
  - 文件夹名称必填。
  - 名称最多 50 字。
- 上传文件：
  - 上传文件必填。
  - 上传组件单独封装。
  - 只能选择文档类文件。
  - 允许后缀：`doc`、`docx`、`pdf`、`xls`、`xlsx`、`txt`、`text`、`csv`、`ppt`、`pptx`、`rtf`、`odt`。
- 下载接口：`/api/file/download/{file_id}`。
- 删除：
  - 文件和文件夹都能删除。
  - 删除前需要用户确认。
- 重命名：
  - 文件和文件夹都支持。
  - 只调用一次 `PUT /api/file/{file_id}/rename`。
  - 重命名文件时，输入框不允许修改文件后缀。
  - 提交时需要带上原文件后缀。
  - 文件夹不追加后缀。
  - 名称限制 50 字。
- 文件夹或文件名称过长时，鼠标移入显示完整名称。
- 宫格模式下，鼠标移入时不要用全卡片蒙层遮挡文件名；操作按钮应尽量底部悬浮，保证名称 tooltip 可用。

## 文件管理接口

- 接口文档地址用户提供过：`http://192.168.5.36:2445/docs`。
- 已确认/使用过的接口：
  - `GET /api/file/list`
  - `POST /api/file/folder`
  - `POST /api/file/upload`
  - `GET /api/file/download/{file_id}`
  - `PUT /api/file/{file_id}/rename`
  - `DELETE /api/file/{file_id}`
  - `GET /api/file/preview/{file_id}`

## 刷新与 Loading

- 聊天会话、能力库、文件管理都需要刷新按钮。
- 点击刷新时要有 loading 效果。
- 最近已处理过：
  - `CapabilityLibrary.vue` 增加刷新按钮和 loading。
  - `ChatWorkspace.vue` 在历史会话头部和聊天头部增加刷新按钮，历史列表使用 loading。
  - `FileManager.vue` 现有刷新按钮增加 loading 状态。

## 视觉与交互

- 页面背景渐变需要比普通纯色更明显，整体更接近原型。
- 聊天输入区域不要和聊天框整体割裂。
- 聊天框头部、历史会话区域、左侧导航都经过多轮视觉调整。
- 左侧导航支持折叠与展开。
- 历史会话自身折叠按钮已改为按分类折叠，不再做整体侧栏收起。
- 右上角更多菜单：
  - 保留删除当前会话功能。
  - 重命名会话、导出聊天暂时提示「开发中」。
- 能力卡片：
  - 介绍语一行展示。
  - 鼠标移入显示全部。
  - 每个卡片布局一致。
  - 不需要显示调用量、平均延迟、实时、成功率等假指标。

## 已知调试重点

- 聊天引用文件曾多次未正确显示，重点检查 `reference` 字段，尤其是 `reference.chunks` 与 `reference.doc_aggs`。
- 用户提供过一条典型 `reference` 结构：
  - `chunks` 中包含 `id`、`content`、`document_id`、`document_name`、`image_id`、`positions` 等。
  - `doc_aggs` 中包含 `doc_id`、`doc_name`、`count`。
  - `total` 为切片总数。
- 回答中公式重复展示的问题曾出现过，怀疑与 Markdown/公式渲染组件有关；需要参考原 `chat` 或 `D:\Cly-workSpace\ragflow-web` 的正常实现，但不要直接修改无关项目。
- 用户强调：复制同样的 Markdown 到其他 Markdown 软件能正常展示，因此排查重点应放在当前 Markdown 渲染组件和预处理逻辑。

## 最近验证命令

- 最近用于验证的命令：
  - `pnpm exec eslint src/views/ApiPlatform/components/CapabilityLibrary.vue src/views/ApiPlatform/components/ChatWorkspace.vue src/views/ApiPlatform/components/FileManager.vue`
  - `pnpm exec vue-tsc --noEmit`
- 后续继续修改前后建议仍运行针对性 `eslint` 和 `vue-tsc --noEmit`。

## 当前注意事项

- 用户账号信息曾用于自测登录，但不要写入代码或提交到仓库。
- 当前会话里出现过大量 UI 细节迭代，继续工作前应先读取当前 `ApiPlatform` 文件状态，不要凭记忆修改。
- 若需要视觉验证，启动本地开发服务并用浏览器截图检查。

## 本轮会话新增规则

- 用户提供的知几接口文档地址为 `http://192.168.2.13:2446/docs`，OpenAPI JSON 通常为 `http://192.168.2.13:2446/openapi.json`。对齐接口时只改当前知几/ApiPlatform 模块，接口声明在 web 端，避免影响其他业务模块。
- SafeClaw 聊天接口 `/api/claw/chat/artifact/stream` 的请求体按当前文档只保留 `session_id`、`mode`、`messages`，不要再发送旧字段 `managed_file_ids`、`file_ids`、`chat_files`、`message`、`conversation_id`、`dialog_id`。
- SafeClaw 生成文件可能直接返回 `/api/documents/{object_name}`，预览时必须保持该路径，只追加 `ext` 和 `prefix=document`，不要再拼成 `/api/document//api/documents/...`。
- SafeClaw 回答生成的文件扩展名可能是 `document`、`file` 等泛值，需从 `name`、`doc_name`、`preview_url`、`url`、`doc_id`、`id` 等字段兜底解析真实后缀，避免 docx 被 iframe 触发下载，也避免 PDF/DOC 图标显示不一致。
- 黑夜模式适配不能只改单个聊天入口。涉及聊天内容、Markdown 表格、代码块、附件卡、历史会话、输入框时，需要同时检查 `ChatWorkspace`、`SafeClawWorkspace`、隐患识别模式以及共用的 `ApiMarkdown`，确保表格/文档块不出现白底、浅字、割裂输入框。

## 2026-06-08 会话补充

- 当前主要工作区是 web 项目 `D:\Cly-workSpace\blueshield-web`，知几相关改动集中在 `src/views/ApiPlatform` 和 `src/api/chat/index.ts`。
- 历史会话“查看全部”能力已覆盖普通聊天、隐患识别、SafeClaw：默认侧栏只展示前 30 条，查看全部弹窗支持滚动分页、搜索、关键词高亮，查看全部按钮常显但不作为最后一条数据的尾部。
- 历史会话搜索接口为 `GET /api/conversation/search`。搜索结果命中内容要优先读取 `message_content`/`messageContent` 字段；未搜索时摘要优先展示 assistant 回答内容，不要重复展示标题或用户问题；搜索时展示命中的那条内容并高亮关键词。
- 历史会话导出接口为 `GET /api/conversation/export/pdf`；会话重命名接口为 `/api/conversation/rename`，参数包含 `conversation_id`、`name`、`mode`。
- 历史会话里的文件/图片可点击预览，点击文件不要进入会话详情。实现上避免在会话按钮里嵌套 `<button>`；可使用 `span role="button"` 并阻止冒泡。
- 历史文件展示规则：存在文件或图片时只展示最后 4 个；PC 一行展示，App/WebView 窄屏一行两个。上传文件图标要按文件类型区分，并与回答生成的文档图标保持一致。
- docx 在历史弹窗中不能触发浏览器下载，应复用详情中的预览链路。非图片文件不要把 `download_url` 当 `preview_url/local_preview_url` 使用，应优先用 `doc_id/file_id/id` 生成 `/api/document/{id}?ext=...&prefix=document` 或保持后端给出的 `/api/documents/{object_name}` 路径。
- SafeClaw 支持模型列表 `/api/claw/models` 和模型切换 `/api/claw/model`。模型选择按钮需要轻量、窄、适配黑夜模式；下拉选项若为路径形式，界面只展示最后一段，提交值保持原始完整值。
- 主题偏好接口：保存 `/account/habit/save`，获取 `/account/habit/getHabit`。字段名是 `config`，值是对象而不是字符串；PC/App 分开存储，如 `aiPlatformThemePc`、`aiPlatformThemeApp`。
- 白天/黑夜切换按钮已恢复。图标视觉居中要同时处理 PC 折叠侧栏和 App 顶部；折叠态隐藏文字时需要清掉残留 `gap`，否则图标会偏。
- 黑夜模式参考 KIMI 的暗色风格：底色应偏炭黑/深灰，弹窗要不透出底部 logo；查看全部弹窗、搜索框、文件卡片、模型选择、引用文件、输入框都要避免白底和割裂感。
- SafeClaw 流式生成图片/文档时，`artifact_import` 事件可能先 running 再 completed；尾部“正在处理/整理附件”状态应在回答气泡结束后再出现，并在附件落地后消失，不要过早出现或无附件时闪现。
- 生成图片或文档时，结果可能在 `artifact_import` 或 `result.artifacts/data.files` 中出现，图片预览路径常为 `/api/images/{id}.png`；刷新历史后能看到但流式中看不到时，应优先检查流式 artifact 归一化。
- 文件预览工具栏：图片使用 `el-image` 自定义 toolbar，可加入下载；docx 预览除下载外可加打印，并与 PDF 预览中的下载/打印顺序、间距保持一致。图片预览高度不要撑满全屏。
- App WebView/HarmonyOS 预览文件时要避免 `ERR_UNKNOWN_URL_SCHEME`。HarmonyOS 分支下只做条件判断，不影响 Android 原生逻辑。
- 每次相关改动后建议运行 `git diff --check` 和 `pnpm run type-check`。在沙箱内 `pnpm run type-check` 可能因写入 `C:\Users\Lenovo\AppData\Local\pnpm\.tools` 报 EPERM，需要授权后重跑。
