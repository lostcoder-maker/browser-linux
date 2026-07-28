const config = window.BLOG_CONFIG || {};
const page = document.body.dataset.page;

async function retireLegacyRootWorker() {
  if (!("serviceWorker" in navigator)) return;
  const rootScope = new URL("./", location.href).href;
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    registrations
      .filter((registration) => registration.scope === rootScope)
      .map((registration) => registration.unregister()),
  );
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function applyConfig() {
  document.querySelectorAll("[data-site-title]").forEach((el) => {
    el.textContent = config.title || "LostCoder Lab";
  });
  document.querySelectorAll("[data-site-author]").forEach((el) => {
    el.textContent = config.author || "LostCoder";
  });
  document.querySelectorAll("[data-site-tagline]").forEach((el) => {
    el.textContent = config.tagline || "";
  });
  document.querySelectorAll("[data-site-description]").forEach((el) => {
    el.textContent = config.description || "";
  });
  document.querySelectorAll("#year").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}

async function loadPosts() {
  const response = await fetch("posts.json", { cache: "no-cache" });
  if (!response.ok) throw new Error(`posts.json: ${response.status}`);
  return response.json();
}

function formatDate(value) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function postUrl(post) {
  return `post.html?slug=${encodeURIComponent(post.slug)}`;
}

function renderTags(tags = []) {
  return tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("");
}

function renderHome(posts) {
  const list = document.getElementById("post-list");
  document.getElementById("post-count").textContent = `${posts.length} 篇`;
  list.innerHTML = posts
    .map(
      (post, index) => `
        <article class="post-card">
          <a class="post-card-link" href="${postUrl(post)}">
            <div class="post-index">${String(index + 1).padStart(2, "0")}</div>
            <div class="post-card-body">
              <div class="post-meta">
                <time datetime="${escapeHtml(post.date)}">${formatDate(post.date)}</time>
                <span>${escapeHtml(post.readingTime || "")}</span>
              </div>
              <h3>${escapeHtml(post.title)}</h3>
              <p>${escapeHtml(post.summary)}</p>
              <div class="post-tags">${renderTags(post.tags)}</div>
            </div>
            <span class="post-arrow">↗</span>
          </a>
        </article>
      `,
    )
    .join("");
}

function renderArchives(posts) {
  const years = posts.reduce((grouped, post) => {
    const year = post.date.slice(0, 4);
    (grouped[year] ||= []).push(post);
    return grouped;
  }, {});
  document.getElementById("archive-list").innerHTML = Object.entries(years)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(
      ([year, entries]) => `
        <section class="archive-year">
          <h2>${year}</h2>
          <div>
            ${entries
              .map(
                (post) => `
                  <a class="archive-row" href="${postUrl(post)}">
                    <time>${post.date.slice(5).replace("-", ".")}</time>
                    <span>${escapeHtml(post.title)}</span>
                    <span class="archive-arrow">→</span>
                  </a>
                `,
              )
              .join("")}
          </div>
        </section>
      `,
    )
    .join("");
}

function inlineMarkdown(value) {
  let output = escapeHtml(value);
  output = output.replace(/`([^`]+)`/g, "<code>$1</code>");
  output = output.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  output = output.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  output = output.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+|\.{0,2}\/[^)\s]+)\)/g,
    '<a href="$2" rel="noopener">$1</a>',
  );
  return output;
}

function markdownToHtml(markdown) {
  const lines = markdown.replaceAll("\r\n", "\n").split("\n");
  const html = [];
  let paragraph = [];
  let listType = null;
  let code = [];
  let inCode = false;

  const flushParagraph = () => {
    if (paragraph.length) {
      html.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
      paragraph = [];
    }
  };
  const closeList = () => {
    if (listType) {
      html.push(`</${listType}>`);
      listType = null;
    }
  };

  for (const line of lines) {
    if (line.startsWith("```")) {
      flushParagraph();
      closeList();
      if (inCode) {
        html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
        code = [];
      }
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      code.push(line);
      continue;
    }
    if (!line.trim()) {
      flushParagraph();
      closeList();
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      html.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
      continue;
    }

    if (line.startsWith("> ")) {
      flushParagraph();
      closeList();
      html.push(`<blockquote>${inlineMarkdown(line.slice(2))}</blockquote>`);
      continue;
    }

    const unordered = line.match(/^[-*]\s+(.+)$/);
    const ordered = line.match(/^\d+\.\s+(.+)$/);
    if (unordered || ordered) {
      flushParagraph();
      const nextType = unordered ? "ul" : "ol";
      if (listType !== nextType) {
        closeList();
        html.push(`<${nextType}>`);
        listType = nextType;
      }
      html.push(`<li>${inlineMarkdown((unordered || ordered)[1])}</li>`);
      continue;
    }

    paragraph.push(line.trim());
  }

  flushParagraph();
  closeList();
  if (inCode && code.length) {
    html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
  }
  return html.join("\n");
}

async function renderPost(posts) {
  const slug = new URLSearchParams(location.search).get("slug");
  const post = posts.find((entry) => entry.slug === slug);
  const article = document.getElementById("article");
  if (!post) {
    document.title = `文章不存在 · ${config.title || "LostCoder Lab"}`;
    article.innerHTML = `
      <div class="article-error">
        <p class="eyebrow">404 · NOT FOUND</p>
        <h1>这篇文章不存在。</h1>
        <a href="./">返回首页 →</a>
      </div>`;
    return;
  }

  const response = await fetch(`posts/${encodeURIComponent(post.slug)}.md`);
  if (!response.ok) throw new Error(`post markdown: ${response.status}`);
  const markdown = await response.text();
  document.title = `${post.title} · ${config.title || "LostCoder Lab"}`;
  article.innerHTML = `
    <header class="article-header">
      <div class="post-meta">
        <time datetime="${escapeHtml(post.date)}">${formatDate(post.date)}</time>
        <span>${escapeHtml(post.readingTime || "")}</span>
      </div>
      <div class="post-tags">${renderTags(post.tags)}</div>
    </header>
    <div class="article-content">${markdownToHtml(markdown)}</div>
  `;
}

async function init() {
  retireLegacyRootWorker().catch(() => {});
  applyConfig();
  try {
    const posts = await loadPosts();
    if (page === "home") renderHome(posts);
    if (page === "archives") renderArchives(posts);
    if (page === "post") await renderPost(posts);
  } catch (error) {
    const target =
      document.getElementById("post-list") ||
      document.getElementById("archive-list") ||
      document.getElementById("article");
    if (target) {
      target.innerHTML =
        '<p class="load-error">内容暂时无法读取，请稍后刷新页面。</p>';
    }
    console.error(error);
  }
}

init();
