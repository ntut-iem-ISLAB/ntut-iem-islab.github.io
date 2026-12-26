// 榮譽事蹟：[西元年, [項目, …]]，新的年份放最上面。
export const HON = [
  ['2019', [
    '指導研究團隊參加「2019 SOLOMON AI Vision Camp」競賽獲第二名'
  ]],
  ['2017', [
    '升等教授',
    '榮任管理學院副院長',
    '「2017 第十屆崇越論文大賞 管理論文碩士組」林祐丞 獲得優等論文獎',
    '「2017 富邦人壽管理碩士論文競賽」林祐丞 獲得優勝',
    '「2017 富邦人壽管理碩士論文競賽」江婉真 獲得佳作'
  ]],
  ['2014', [
    '指導專題獲第一屆瑪利 MAMA盃「心智障礙應用APP」校園創意競賽參賽獲獎',
    '指導碩士生參加「2014第19屆全國大專校院資訊應用服務創新競賽」獲第二名',
    '指導研究團隊獲「 2014年第二屆工業工程學會電腦與資訊系統行動APP競賽」勇奪第一名',
    '指導研究團隊榮獲「2014全國工業工程與管理大學生專題論文競賽」服務系統與科技管理組佳作殊榮'
  ]],
  ['2012', [
    '升等副教授',
    '指導林依柔同學獲得The Best Student Paper'
  ]],
  ['2011', [
    '指導張卜元同學獲得精實學生論文比賽第一名'
  ]],
  ['2009', [
    '指導研究團隊參加 「RFID專題製作競賽」榮獲第一名',
    '中華電信創新應用大賽榮獲第一名',
    '指導徐世倫同學通過 NSF CMMI Grantees and Research Conference',
    '指導王文冠同學通過 NSF CMMI Grantees and Research Conference',
    '東海大學98學年度優良導師'
  ]]
];

// 成員：每一屆一組，新的屆別放最上面。
// 每位成員寫成 ['姓名', '照片檔名']，照片放在 img/。還沒有照片時留空字串，網站會改用姓氏代替。
// 第三欄是英文版顯示的護照拼音（照本人護照填），例如 ['王小明', 'xxx.jpg', 'WANG, HSIAO-MING']；沒填就顯示中文姓名。
export const TEAM = [
  {
    year: 115,
    school: '國立臺北科技大學 工業工程與管理系',
    members: [
      ['蔡炅曄', 'isl115_1.jpg'],
      ['簡煒宸', 'isl115_2.jpg'],
      ['吳宣瑩', 'isl115_3.jpg'],
      ['李采軒', 'isl115_4.jpg']
    ]
  },
  {
    year: 114,
    school: '國立臺北科技大學 工業工程與管理系',
    members: [
      ['曾裕翔', '1a1707_4ab5c97abe20456fbe1e4d1862a633df_mv2.jpg'],
      ['施孟伶', '1a1707_ca56bc880df5472ab6340fdaf757ab47_mv2.jpg'],
      ['李友維', '1a1707_f3452e0bfa884f6fba16df02bcfc9966_mv2.jpg']
    ]
  },
  {
    year: 113,
    school: '國立臺北科技大學 工業工程與管理系',
    members: [
      ['林羿慶', '1a1707_062b72ba9e7e488689649d35c4fd62a7_mv2.jpg'],
      ['戴翊如', '1a1707_1907d14da6a043bcb6da1f7f229aa059_mv2.jpg'],
      ['鄭羽彤', '1a1707_d7b1e7204df34819812fbf3d8a4de42b_mv2.jpg'],
      ['劉俐秀', '1a1707_aafac27f388f47f0966e608bfca5137b_mv2.jpg']
    ]
  },
  {
    year: 112,
    school: '國立臺北科技大學 工業工程與管理系',
    members: [
      ['黃翊寧', '1a1707_6dcca038399f4d2c8a2368cc5d17dc77_mv2.jpg'],
      ['江芮宇', '1a1707_1ed5e537de6f4863bef165240b8ca22a_mv2.jpg'],
      ['許菀芸', '1a1707_964af7d60cb1488b885efbf70d3e12bb_mv2.jpg'],
      ['莊雅涵', '1a1707_6f1a5afc1bf1464eb188849aaf4ecfa8_mv2.jpg']
    ]
  },
  {
    year: 111,
    school: '國立臺北科技大學 工業工程與管理系',
    members: [
      ['蔡葰錡', '1a1707_ca48f97c27bb490ca96e8d98887c62dc_mv2.jpg'],
      ['葉建緯', '1a1707_dbfa872aff3b437c9f7add2e6e14f003_mv2.png'],
      ['莊鎮溢', '1a1707_4f494e653272499187c07f2891541cd5_mv2.jpg'],
      ['黃彥翔', '1a1707_d6e22d9506a54351b5835da8af884893_mv2.png']
    ]
  },
  {
    year: 110,
    school: '國立臺北科技大學 工業工程與管理系',
    members: [
      ['李嘉容', '1a1707_b890f5f573864948929364e30da36e8e_mv2.jpg'],
      ['劉宗閔', '1a1707_42518412c2ab4c8893c559e836eaf4d0_mv2.jpg'],
      ['詹郁琪', '1a1707_85def367916340f6b4d2afc6fca1d814_mv2.jpg'],
      ['顏淳涵', '1a1707_0f935632c5834c509fdb4f84b538372d_mv2.jpg']
    ]
  },
  {
    year: 109,
    school: '國立臺北科技大學 工業工程與管理系',
    members: [
      ['洪梓峻', '1a1707_17a7af1b07f1442c8795355099087ca6_mv2.jpg'],
      ['林良韋', '1a1707_8df333cf48be41afb23e3108ecc5076b_mv2.jpg'],
      ['謝昌霖', '1a1707_b1b87f48cdfb44f2809a488a2eba5845_mv2.jpg']
    ]
  },
  {
    year: 108,
    school: '國立臺北科技大學 工業工程與管理系',
    members: [
      ['宋珮祺', '1a1707_1c541fd251fb4e9381cc6e2e32a38d00_mv2.jpg'],
      ['葉哲嘉', '1a1707_88b14d820f0e4577b1fea0d2e131d51d_mv2_d_1318_1318_s_2.jpg']
    ]
  },
  {
    year: 107,
    school: '國立臺北科技大學 工業工程與管理系',
    members: [
      ['蔡宗穎', '1a1707_d53628f6844c4357a821aa993b9c8ef6_mv2.jpg'],
      ['張聿鈞', '1a1707_201ead7b52b24c2e9d03defed6e74ff7_mv2.jpg'],
      ['黃怡瑄', '1a1707_e5f6f3422ec1491aa3b83f855bdc4d49_mv2.jpg'],
      ['蘇于凱', '1a1707_bae4571ed05f40eea01ae63bdf549632_mv2.jpg']
    ]
  },
  {
    year: 106,
    school: '國立臺北科技大學 工業工程與管理系',
    members: [
      ['林辰方', 'aa8b71_1c0a3156a5b24acca776bc6da7e8cd5d_mv2.jpg'],
      ['張絜雯', 'aa8b71_70822c0107c943ef9b1adc5bd1ee68a4_mv2.jpg'],
      ['溫敏雯', 'aa8b71_e07110f7049046fdaaef3378e32ce31b_mv2.jpg'],
      ['黃柏維', 'aa8b71_a50df77b740d4fa995e9b05f6346b5b2_mv2.jpg']
    ]
  },
  {
    year: 105,
    school: '國立臺北科技大學 工業工程與管理系',
    members: [
      ['王婉慈', ''],
      ['張鈞軸', 'aa8b71_41a61f1773a44828abb5d471d2bffc6c_mv2.jpg'],
      ['陳廷華', 'aa8b71_44343d03614d4ba980f1f036ea711dcb_mv2.jpg'],
      ['洪佳妤', 'aa8b71_d15f563fee5547bdb494103c3ca7a330_mv2.jpg'],
      ['蔣佑政', 'aa8b71_430c406fbd3e440b926a63a5d7bef846_mv2.jpg']
    ]
  },
  {
    year: 104,
    school: '國立臺北科技大學 工業工程與管理系',
    members: [
      ['王啟鑫', 'aa8b71_5021a719c1bc4f21994761ac115260a0_mv2.jpg'],
      ['林祐丞', 'aa8b71_ab233e1c4ee74f8dac6272d6bf06e2f7_mv2.jpg'],
      ['江宛真', 'aa8b71_d2fc21cdfa4f42daaef09a42c8826db6_mv2.jpg'],
      ['楊依璇', 'aa8b71_15b557ea31544016bef7c2fd883fe79b_mv2.png']
    ]
  },
  {
    year: 103,
    school: '私立東海大學 工業工程與經營資訊學系',
    members: [
      ['徐嘉圻', '1a1707_7fe24b5e8f0d45339ba38b8815198658_mv2.jpg'],
      ['游晉張', ''],
      ['王佑仁', '1a1707_292976844cb5423baff48dc3fc4d2b67_mv2.jpg'],
      ['洪紹鈞', '1a1707_33027676d8444b63b807c2e7062182cd_mv2.jpg']
    ]
  },
  {
    year: 102,
    school: '私立東海大學 工業工程與經營資訊學系',
    members: [
      ['賴俊雄', '1a1707_70d81ff835d2414d9fbde145f598bcc8_mv2.jpg'],
      ['李嘉稜', '1a1707_ebc69a4c180b4681ba77ad44bc5d3f30_mv2.jpg'],
      ['石麒瑋', '1a1707_7ef23cdbdf3d49d9a35ca5dccfa29487_mv2.jpg'],
      ['游忠軒', '1a1707_a99d2ddbff2049c3bb8485948f7f549b_mv2.jpg']
    ]
  }
];

// 教授學歷：[學校與系所, 學位]
export const EDU = [
  ['美國賓州州立大學 工業工程系', '博士'],
  ['私立東海大學 工業工程與經營資訊學系', '碩士、學士']
];

// 教授經歷：[單位, 職稱]
export const EXP = [
  ['國立臺北科技大學 工業工程與管理系', '副教授、教授'],
  ['陽明交通大學 經營管理學系', '兼任教授'],
  ['King Mongkut\'s University of Technology Thonburi (KMUTT), 泰國', '訪問學者'],
  ['東海大學 工業工程與經營管理學系', '助理教授、副教授'],
  ['東海大學 產學與育成中心', '主任']
];
