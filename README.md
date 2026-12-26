# 智慧型製造系統實驗室網站

國立臺北科技大學工業工程與管理系 ISLab 的網站，正式網址是 [ntut-iem-islab.github.io](https://ntut-iem-islab.github.io/)。使用 HTML、CSS 和原生 JavaScript 模組，不用安裝套件。

## 更新內容

平常只需要改 `data/` 裡的檔案，存檔推到 `main` 就會自動發布。大約一分鐘後，GitHub 會再把最新內容寫進各分頁的 HTML，讓搜尋引擎和 AI 讀得到，並留下一筆「自動更新網頁內容」的紀錄。下次在電腦上修改前，記得先執行 `git pull`。

| 要改什麼 | 檔案 |
| --- | --- |
| 計畫 | `data/projects.js` |
| 期刊論文、專書、研討會論文 | `data/publications.js` |
| 成員、教授學經歷、榮譽事蹟 | `data/people.js` |
| 首頁主視覺的問句、研究故事 | `data/research.js` |
| 電話、地址、信箱、Facebook、舊網站說明 | `data/lab.js` |
| 主選單名稱、搜尋結果的標題與描述 | `data/pages.js` |

成員照片放在 `img/`。每個檔案最上面有格式說明。實驗室生活直接顯示 Facebook 專頁，不用另外更新。

### 新增計畫

在 `LIST` 最上面加一行：

```
科產|計畫名稱(合作單位)|2026-06-01~2027-05-31|搜尋關鍵字
```

最前面的代號決定計畫類型，對照表在同一個檔案。關鍵字可以省略。件數、「進行中」標示和首頁的近期計畫都會自動更新。

### 新增著作

在 `JOURNAL` 或 `CONFERENCE` 最上面加一行，行尾可以加上 DOI 連結：

```
Author A, Chen-Yang Cheng(鄭辰仰) (2026). Title of the paper. Journal Name. | https://doi.org/10.xxxx/xxxxx
```

年份圖表和篇數會自動更新。

### 新增成員

照片放進 `img/`，再到 `TEAM` 加上 `['姓名', '照片檔名']`。沒有照片時，檔名留空字串 `''`，網站會顯示姓氏。年級（碩一、碩二、畢業校友）依目前學年度自動計算。

## 中英雙語

中文版在網站根目錄，英文版在 `/en/`，右上角可以切換。**平常只要改中文。** 推到 `main` 後，GitHub 會用 AI（Google Gemini）把還沒有英文的句子翻好，存進 `data/en.js`，再產生兩種語言的網頁。

第一次要設定金鑰：到 [Google AI Studio](https://aistudio.google.com/apikey) 建立 API key，再到這個 repo 的 Settings → Secrets and variables → Actions → New repository secret，名稱填 `GEMINI_API_KEY`。金鑰只貼在那裡，不要寫進任何檔案。沒設定或翻譯失敗時，英文版會先顯示中文，網站照常發布。

- 翻得不好：直接改 `data/en.js` 右邊的英文，之後不會被蓋掉。中文改過的句子會重新翻譯。
- 成員英文姓名：照本人護照拼音，寫在 `data/people.js` 的第三欄，例如 `['王小明', 'xxx.jpg', 'WANG, HSIAO-MING']`。沒填就顯示中文，AI 不會翻人名欄位。
- 按鈕、標題等固定文字寫在程式裡（`t('中文', 'English')`），改中文時要一起改英文。
- 論文題目和期刊名稱照原文列出，不翻譯。
- Actions 紀錄裡出現黃色警告，代表那次沒翻成功。在 Actions 分頁按「Run workflow」可以重跑。模型停用時，改 `tools/translate.mjs` 的 `MODEL`。

## 在電腦上預覽

在 `index.html` 所在的資料夾執行下列指令，再開啟 [localhost:8000](http://localhost:8000/)。直接點開 HTML 檔不會顯示內容。

```powershell
py -m http.server 8000
```

macOS 或 Linux 改用 `python3 -m http.server 8000`。

## 給搜尋引擎和 AI 的內容

中英文各七個 `index.html`、`sitemap.xml` 和 `llms.txt` 都由 `tools/build-pages.mjs` 產生，不要手動修改，下次更新時會被蓋掉。

推到 `main` 之後，`.github/workflows/build-pages.yml` 會自動執行。可以在 GitHub 的 Actions 分頁看結果，也可以在那裡按「Run workflow」重跑一次。想先在電腦上產生的話，安裝 [Node.js](https://nodejs.org/) 22 以上的版本，再執行：

```powershell
node tools/build-pages.mjs
```

自動更新失敗時，訪客看到的內容仍然是最新的，只有搜尋引擎和 AI 會暫時讀到前一版。

## 檔案結構

| 位置 | 用途 |
| --- | --- |
| `index.html`、`professor/`、`projects/`、`publications/`、`team/`、`life/`、`join/` | 各分頁，由 `tools/build-pages.mjs` 產生 |
| `tools/build-pages.mjs` | 產生各分頁、網站地圖、`llms.txt` 和結構化資料 |
| `assets/js/views.js` | 各分頁的文案與版型 |
| `assets/js/hero-scene.js`、`scene-charger.js`、`scene-papers.js`、`scene-arm.js` | 首頁 3D 主視覺：粒子依序生成充電樁、論文、機械手臂 |
| `assets/js/scene-kit.js` | 3D 場景共用的材質和形狀 |
| `assets/js/illustrations.js` | 三則研究故事的動畫 |
| `assets/js/motion.js`、`assets/js/stage.js` | 進場動畫；動畫的播放與暫停 |
| `assets/vendor/three.js` | 3D 引擎 three.js（MIT 授權），不要手動修改 |
| `assets/js/archives.js` | 計畫與著作的搜尋、篩選、清單 |
| `assets/css/site.css` | 樣式，顏色集中在檔案最上面 |
| `img/share.jpg` | 貼到 LINE、Facebook 時的預覽圖 |

- 舊網址（例如 `#coop`、`#pubs?q=…`）會自動轉到新的分頁。
- 首頁可以按「暫停動畫」。訪客的電腦如果設定了減少動態效果，網站會先停在靜止畫面，按「播放動畫」才會動。
- 不支援 3D 的瀏覽器會改顯示 `img/hero-scene.webp`。
- 琥珀色只用在「進行中」和主要按鈕。
- `robots.txt`、`sitemap.xml`、`llms.txt` 和 Google 驗證檔供搜尋引擎使用，請保留。`.nojekyll` 也要保留。
