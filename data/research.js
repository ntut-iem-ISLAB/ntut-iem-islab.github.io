// 首頁主視覺輪流生成的三個題目。順序對應 3D 場景：充電樁、論文、機械手臂，不能對調。
// tab 是按鈕名稱，prompt 是逐字打出來的問句，result 是下方連結的文字，page 和 query 是連到哪一頁、搜尋什麼。
export const HERO_EXAMPLES = [
  {
    tab: '維運客服',
    prompt: '充電樁出現異常，該怎麼處理？',
    result: '充電樁維運 RAG 智慧客服與工單派工整合系統',
    page: 'projects',
    query: '充電樁'
  },
  {
    tab: '論文閱讀',
    prompt: '幫我整理這篇論文的重點',
    result: '結合大型語言模型與 RAG 的學術文獻閱讀系統',
    page: 'publications',
    query: 'Automated Academic Literature Reading'
  },
  {
    tab: '智慧夾取',
    prompt: '教機械手臂夾起這個零件',
    result: '生成式 AI 強化智慧夾取與人機協作組裝',
    page: 'projects',
    query: '智慧夾取與示範學習'
  }
];

// 首頁的三則研究故事
export const RESEARCH_STORIES = [
  {
    section:'生成式 AI',
    title:'把現場資訊|變成下一步行動',
    question:'設備出現異常時，維運人員怎麼快速找到處理方式？',
    body:'生成式 AI 搭配檢索增強生成（RAG），可以先查找手冊與紀錄，再把答案整理成操作建議。文字、影像與設備資料也能一起呈現在介面上，協助現場人員判斷。',
    query:'充電樁',
    caseLabel:'看案例：充電樁維運客服與工單派工',
    diagram:'從維運提問到處理建議',
    visual:'exchange',
    left:['現場提問','設備異常要怎麼處理？'],
    right:['資料依據','手冊、影像與設備紀錄'],
    output:['應用方式','提供處理建議，銜接工單派工']
  },
  {
    section:'智慧製造',
    title:'先在虛擬產線，試一遍改法',
    question:'想換一種排程或組裝方式，怎麼先知道可不可行？',
    body:'我們用數位雙生表示設備和作業流程，再用製程模擬與排程比較不同方案。調整能先在虛擬環境試過，才知道值得把什麼帶回現場。',
    query:'以數位雙生為基底',
    caseLabel:'看案例：數位雙生與機械手臂組裝',
    diagram:'從工廠現場到虛擬驗證',
    visual:'flow',
    left:['現場條件','機台、工單與作業限制'],
    right:['虛擬環境','數位雙生與製程模擬'],
    output:['比較依據','交期、產出或組裝可行性']
  },
  {
    section:'日常服務',
    title:'從一次挑選，看見使用者需求',
    question:'同樣在找商品，不同的人為什麼需要不同建議？',
    body:'我們從瀏覽與選購行為找線索，辨識不同客群的需求，再把這些線索轉成可以比較的推薦方式。',
    query:'3C零售',
    caseLabel:'看案例：從零售資料辨識客群',
    diagram:'從行為資料到推薦',
    visual:'merge',
    left:['使用情境','瀏覽與選購行為'],
    right:['分析方法','偏好建模與客群辨識'],
    output:['應用方式','依需求提出不同商品建議']
  }
];
