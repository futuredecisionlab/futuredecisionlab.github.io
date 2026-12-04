# Future Decision Lab

Official website of Future Decision Lab (FDL), an independent academic research team. The site uses static HTML, CSS, JavaScript and JSON. It requires no build step, account, package installation, database or API key.

- Website: [futuredecisionlab.github.io](https://futuredecisionlab.github.io/)
- Repository: [futuredecisionlab/futuredecisionlab.github.io](https://github.com/futuredecisionlab/futuredecisionlab.github.io)

## Preview locally

From the repository root, run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://127.0.0.1:8000/). Use HTTP so that the site's JavaScript modules and JSON files can load. English is the default, and the language switch stores the visitor's choice in their browser.

## Maintain public content

Each list in `data/` is a JSON array. Add one object per entry and separate entries with commas. Save files as UTF-8. For names, titles, biographies, affiliations, and descriptions, use `{"en":"…","zh":"…"}` or a plain string when both languages should use the same text. The Chinese site uses the English value for any missing translation. Publish names, photos, affiliations, papers, project details and contact addresses only when verified and approved for public use.

| File | Fields |
| --- | --- |
| `people.json` | Required: `name`. Optional: `role`, `bio`, `areas`, `photo`, `scholar`, `scholarSearch` and `orcid`. Use `scholar` for a verified Google Scholar profile and `scholarSearch` for a publication search when a profile is unavailable. Put approved portraits in the repository root and use a filename such as `member-surname.webp`. The profile URLs must use HTTPS. |
| `publications.json` | Required: `title`, `year` (four-digit JSON number) and `attribution`. Optional: `authors`, `venue`, `areas`, `doi`, `affiliation` and `note`. Use a DOI such as the scheme `10.<registrant>/<suffix>` or its canonical `https://doi.org/` URL. Each `prior` entry also requires `priorInstitution`. |
| `projects.json` | Required: `title` and `attribution` (`lab` for independent FDL projects or `prior` for members’ earlier projects). Optional: `summary`, `period`, `funder`, `grant`, `areas` and an HTTPS `url` for public project details. |
| `settings.json` | Set `contactEmail` to a confirmed public lab email address. Use `null` until a public address is available. |

### Research area identifiers

For each `areas` field, supply an array containing one or more of these identifiers. A record can belong to several research areas.

- `consumer-behavior`
- `marketing-science`
- `behavioral-decision-making`
- `artificial-intelligence-and-business`
- `human-ai-interaction`
- `digital-innovation`

### Publication attribution

- Use `"attribution": "prior"` for work done under a member's prior institutional affiliation. Enter the institution where that work was done as `priorInstitution`.
- Use `"attribution": "external"` for recent work from a member's individual academic appointment outside FDL. Use `affiliation` for the institution recorded on the paper.
- Use `"attribution": "lab"` for work conducted under Future Decision Lab after its establishment. Base attribution on the circumstances of the research and the publication record. The publication year alone is insufficient.
- The Publications page groups these records and filters all three lists by year and research area. Leave any unverified records out.
- Use the formal issue year when available. A paper may have appeared online in an earlier year.

### Update the website

Default English page content lives in the eight root HTML files. When changing text identified by `data-text` or `data-label`, update its entries in `copy.js` as well. The home title's two-line rendering lives in `site.js`. Site styles live in `site.css`. The homepage image is an original illustration and contains no experimental data.

Preview changes locally. Check the pages you edited, both languages, and the layout at desktop and mobile widths before committing and pushing.

## GitHub Pages

Use **Settings → Pages → Build and deployment → Deploy from a branch**, then select **main** and **/ (root)**. The committed `.nojekyll` file tells Pages to serve the files directly. GitHub Pages republishes when changes reach the configured branch. Check **Actions** for deployment status and verify the public URL after a successful run.

---

## 中文维护说明

在仓库根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，打开 [本地预览](http://127.0.0.1:8000/)。网站默认显示英文，可通过页眉切换为简体中文。

- **添加成员**。编辑 `people.json`，填写 `name`、`role`、`bio`、`areas`，并按需添加已获公开许可的头像路径 `photo`、Google Scholar 链接 `scholar` 和 ORCID 链接 `orcid`。
- **添加论文**。编辑 `publications.json`，填写 `title`、数字年份 `year`、`attribution`、`authors`、`venue`、`areas` 和 `doi`。原所属机构成果标为 `prior`，并填写 `priorInstitution`。成员在其他机构的近期成果标为 `external`，可用 `affiliation` 记录论文署名机构。实验室成立后以 FDL 名义开展的成果标为 `lab`。
- **添加项目与联系邮箱**。在 `projects.json` 填写 `title` 和 `attribution`。可补充 `summary`、`period`、`funder`、`grant`、`areas` 和 `url`。通过 `settings.json` 的 `contactEmail` 设置已确认的公开邮箱。
- **更新文案与样式**。英文默认内容在根目录各 HTML 文件，双语字典在 `copy.js`，样式在 `site.css`。按研究方向标识填入 `areas`。双语字段使用 `{"en":"…","zh":"…"}`。
- **发布**。本地核对后将更改提交至 `main`。GitHub Pages 来源为 `main` 的根目录。到 Actions 查看发布结果，并打开公开网址核验。
