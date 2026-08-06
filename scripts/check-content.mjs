import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const chaptersDirectory = path.join(repositoryRoot, "docs", "chapters");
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

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(`ERROR: ${failure}`);
  }
  process.exit(1);
}

console.log("PASS: 3 chapters are public-preview safe");
