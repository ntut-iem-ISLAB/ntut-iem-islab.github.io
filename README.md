# 智慧型製造系統實驗室網站

國立臺北科技大學工業工程與管理系 ISLab 的 GitHub Pages 靜態網站，使用 HTML、CSS 與原生 JavaScript 模組。

## 發布到 GitHub Pages

1. 解壓縮後，將內容放在儲存庫的發布目錄。使用 `main` 分支根目錄發布時，請讓 `index.html`、`assets/`、`data/` 與 `img/` 位於同一層。
2. 提交檔案到發布分支。若儲存庫尚未啟用 Pages，至 GitHub 的 **Settings → Pages → Build and deployment** 選擇 **Deploy from a branch**，再選 **main / (root)**。
3. 部署完成後，開啟網站並確認導覽、照片及計畫／著作的篩選。

專案已附 `.nojekyll`，不需安裝 npm 套件或執行建置指令。正式網址為 [ntut-iem-islab.github.io](https://ntut-iem-islab.github.io/)。

## 在電腦上預覽

在 `index.html` 所在資料夾執行下列指令，再開啟 [localhost:8000](http://localhost:8000/)。

```powershell
py -m http.server 8000
```

macOS 或 Linux 可改用 `python3 -m http.server 8000`。瀏覽器需透過 HTTP 載入 JavaScript 模組。Google Fonts 與 Facebook 動態牆需要網路。

## 更新內容

| 內容 | 檔案 |
| --- | --- |
| 計畫與分類 | `data/projects.js` |
| 期刊論文、專書、研討會與出版紀錄連結 | `data/publications.js` |
| 成員名單、教授經歷與榮譽 | `data/people.js` |
| 相簿與照片對照 | `data/photos.js`、`img/` |
| 首頁研究故事 | `data/research.js` |
| 各分頁的文案與版型 | `assets/js/views.js` |
| Facebook 粉絲專頁 | `assets/js/facebook.js` |
| 樣式 | `assets/css/site.css` |

新增成員時，請一起更新 `TEAM` 與照片順序 `PH`。網站會依原始名單順序配對照片，再將屆別按新到舊排序。新增相片可放進 `img/`，並在 `IMGS` 加入檔案對照。

`index.html` 保留正式站的 Canonical 與 JSON-LD。根目錄的 `sitemap.xml`、`robots.txt` 和 Google 驗證檔供正式站使用。
