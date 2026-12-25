# Stereo-XFactor 论文填空母版

这是一个无需构建工具的本地交互式论文写作工作台。

## 打开

建议通过本地 HTTP 服务打开，因为全文语料使用 `fetch` 读取 JSON。进入 `paper_workbench/` 后执行：

```bash
python3 -m http.server 8765
```

然后打开 `http://localhost:8765/`。

## 已有功能

- 按章节展开 `Introduction / Method / Experiments / Results / Discussion`
- 按段落查看段落作用和句子槽位
- 每个槽位选择候选句，或直接写自己的句子
- 右侧实时组合当前论文草稿
- 搜索和筛选论文语料句子
- 读取 `data/corpus_full.json` 中的 60 篇开放获取论文和 22,000+ 条句子
- 按主题或原论文筛选，按批次显示句子，避免页面一次渲染全部全文
- 每条句子保留论文 URL、来源类型、用途标签和可回溯的全文 `.txt` 文件
- 将候选句加入语料库
- 本地 `localStorage` 自动保存
- 导出工作区 JSON
- 导出带 YAML frontmatter 的 Obsidian Markdown
- 导入之前导出的 JSON 工作区

## 数据结构

`data/paper_template.js` 同时包含论文母版和初始语料库。后续可拆成：

- `data/paper_template.json` 论文章节、段落和句子槽位
- `corpus/papers/*.md` 每篇原论文的元数据和原句
- `corpus/sentences/*.md` 每条句子的主题、来源和可模仿位置
- `exports/*.md` 从工作台导出的当前草稿

当前版本把母版种子放在 JavaScript，把批量论文语料放在 JSON 和 `data/papers/*.txt`。后续接入 Obsidian 时，不需要改变页面交互，只需把数据层改成读取 Markdown/JSON 或一个轻量本地 API。

## 批量构建语料

```bash
python3 tools/build_corpus.py
```

脚本从 arXiv 检索相关开放获取论文，下载 PDF，保存全文文本并拆分句子。结果写入 `data/papers.json` 和 `data/corpus_full.json`。原论文句子保留原文和链接，使用时仍需遵守原论文许可与引用规范。
