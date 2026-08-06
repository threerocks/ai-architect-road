import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const chaptersDirectory = path.join(repositoryRoot, "docs", "chapters");
const contentsPath = path.join(repositoryRoot, "docs", "contents.md");
const expectedChapterFiles = ["07.md", "08.md", "09.md"];
const forbiddenPatterns = [
  { label: "个人姓名开场", pattern: /你好，我是刘磊|刘老师|刘磊/u },
  { label: "本机绝对路径", pattern: /\/Users\/[^/]+\//u },
  { label: "未决标记", pattern: /TODO-(?:VERIFY|AUTHOR)|待作者终审/u }
];

const actualChapterFiles = (await readdir(chaptersDirectory))
  .filter((fileName) => fileName.endsWith(".md"))
  .sort();

const failures = [];

if (actualChapterFiles.join(",") !== expectedChapterFiles.join(",")) {
  failures.push(`章节文件应为 ${expectedChapterFiles.join(", ")}，实际为 ${actualChapterFiles.join(", ")}`);
}

for (const chapterFile of actualChapterFiles) {
  const chapterPath = path.join(chaptersDirectory, chapterFile);
  const chapterText = await readFile(chapterPath, "utf8");

  if (!chapterText.startsWith("# ")) {
    failures.push(`${chapterFile}: 缺少一级标题`);
  }

  for (const { label, pattern } of forbiddenPatterns) {
    if (pattern.test(chapterText)) {
      failures.push(`${chapterFile}: 命中${label}`);
    }
  }

  const localImageReferences = [...chapterText.matchAll(/!\[[^\]]*\]\((?!https?:\/\/)([^)]+)\)/gu)];
  for (const imageReference of localImageReferences) {
    failures.push(`${chapterFile}: 存在未纳入试读仓库的本地图片 ${imageReference[1]}`);
  }
}

const contentsText = await readFile(contentsPath, "utf8");
const catalogChapterIds = [...contentsText.matchAll(/data-chapter="(\d{2})"/gu)].map((match) => match[1]);
const expectedCatalogChapterIds = Array.from({ length: 28 }, (_, chapterIndex) =>
  String(chapterIndex).padStart(2, "0")
);
const publishedCatalogEntries = [...contentsText.matchAll(/<a class="catalog-entry is-published"[^>]*data-chapter="(\d{2})"/gu)]
  .map((match) => match[1]);
const pendingCatalogEntries = [...contentsText.matchAll(/<div class="catalog-entry is-pending"[^>]*data-chapter="(\d{2})"[^>]*aria-disabled="true"/gu)]
  .map((match) => match[1]);

if (catalogChapterIds.join(",") !== expectedCatalogChapterIds.join(",")) {
  failures.push("全书目录必须按 00—27 连续列出全部条目");
}

if (publishedCatalogEntries.join(",") !== "07,08,09") {
  failures.push(`可点击目录只能是 07、08、09，实际为 ${publishedCatalogEntries.join(",")}`);
}

if (pendingCatalogEntries.length !== 25) {
  failures.push(`未更新目录应有 25 条，实际为 ${pendingCatalogEntries.length}`);
}

if (/<div class="catalog-entry is-pending"[^>]*href=/u.test(contentsText)) {
  failures.push("未更新目录不能包含 href");
}

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(`ERROR: ${failure}`);
  }
  process.exit(1);
}

console.log("PASS: 3 chapters are public-preview safe");
