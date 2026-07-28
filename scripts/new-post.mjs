import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = dirname(dirname(fileURLToPath(import.meta.url)));
const [, , slug, title] = process.argv;

if (!slug || !title) {
  console.error('用法：npm run new:post -- my-post "文章标题"');
  process.exit(1);
}

if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error("slug 只能包含小写字母、数字和单个连字符。");
  process.exit(1);
}

const postPath = join(projectDir, "posts", `${slug}.md`);
if (existsSync(postPath)) {
  console.error(`文章已存在：posts/${slug}.md`);
  process.exit(1);
}

const now = new Date();
const date = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, "0"),
  String(now.getDate()).padStart(2, "0"),
].join("-");

const indexPath = join(projectDir, "posts.json");
const posts = JSON.parse(readFileSync(indexPath, "utf8"));
posts.unshift({
  slug,
  title,
  date,
  summary: "请在 posts.json 中填写这篇文章的摘要。",
  tags: ["笔记"],
  readingTime: "3 分钟",
});

writeFileSync(indexPath, `${JSON.stringify(posts, null, 2)}\n`);
writeFileSync(
  join(projectDir, "posts.txt"),
  `${posts
    .map((post, index) => `${index + 1}|${post.date}|${post.slug}|${post.title}`)
    .join("\n")}\n`,
);
writeFileSync(
  postPath,
  `# ${title}\n\n在这里开始写作。\n\n## 第一个小节\n\n正文内容。\n`,
);

console.log(`已创建 posts/${slug}.md`);
console.log("接下来编辑 Markdown 与 posts.json 中的摘要、标签和阅读时间。");
