// 日光國民小學 84 種突發情境總匯（七大主題 × 各 12 件 = 84 件）
// 學生依嚴重程度分為：天使學生 (angel)、調皮學生 (naughty)、惡劣學生 (bad_student)
// 另有白目同事 (colleague)、恐龍家長 (dino_parent)
import { CASES_PART_1 } from './cases_part1.js?v=1.5';
import { CASES_PART_2 } from './cases_part2.js?v=1.5';
import { CASES_PART_3 } from './cases_part3.js?v=1.5';
import { CASES_PART_4 } from './cases_part4.js?v=1.5';

export const VERDICT_KEYS = ['free', 'erase', 'pond', 'slap', 'expel'];

export const VERDICT_META = {
  free:  { label: '自由下課', short: '自由下課', severity: 0 },
  erase: { label: '罰跪寫悔過書', short: '罰跪悔過', severity: 1 },
  pond:  { label: '踢到生態池裡', short: '踢生態池', severity: 2 },
  slap:  { label: '搧耳光', short: '搧耳光', severity: 3 },
  expel: { label: '強制退學', short: '強制退學', severity: 4 }
};

export const ROLE_LABELS = {
  angel: '😇 天使學生',
  naughty: '😜 調皮學生',
  bad_student: '😈 惡劣學生',
  colleague: '💼 白目同事',
  dino_parent: '🦖 恐龍家長'
};

export const SUBJECT_META = {
  science: { id: 'science', label: '自然科', color: '#059669', boardNote: '自然實驗請勿亂倒小蘇打、勿把蠶寶寶放講桌！' },
  social:  { id: 'social',  label: '社會科', color: '#2563eb', boardNote: '社會課請尊重歷史人物、禁止拆地球儀投籃！' },
  music:   { id: 'music',   label: '音樂科', color: '#9333ea', boardNote: '直笛請用嘴巴吹、禁止教室開藍牙電音趴！' },
  chinese: { id: 'chinese', label: '國文科', color: '#b45309', boardNote: '聯絡簿嚴禁自己簽注音、造句請勿爆料老師！' },
  pe:      { id: 'pe',      label: '體育科', color: '#dc2626', boardNote: '禁止拉椅子與偷藏運動鞋、800公尺請勿裝病！' },
  guard:   { id: 'guard',   label: '上學導護', color: '#0284c7', boardNote: '紅線勿違停、穿堂禁騎滑板車、斑馬線別甩尾！' },
  lunch:   { id: 'lunch',   label: '午餐時間', color: '#d97706', boardNote: '禁偷吃同學布丁、熱湯區勿推擠、別彈青椒！' }
};

export const SUBJECT_KEYS = Object.keys(SUBJECT_META);

export const CLASSROOM_CASES = [
  ...CASES_PART_1,
  ...CASES_PART_2,
  ...CASES_PART_3,
  ...CASES_PART_4
];

export const AMBIENT_CLASSROOM_QUIPS = [
  '老師今天看起來超兇…',
  '好刺激喔我在吃瓜！',
  '老師腳上的粉紅塑膠拖鞋在發光耶',
  '快看快看要開罵了！',
  '我剛剛沒講話喔老師！',
  '隔壁班都在偷看了啦',
  '這下要被丟進生態池了吧',
  '老師冷靜啊深呼吸！',
  '聯絡簿先藏起來好了…',
  '今天值日生好倒楣喔'
];

export const COMBAT_TAUNTS = {
  angelHit: ['老師我哪裡做錯了嗎嗚嗚…', '老師手有沒有震痛？', '我只是想幫忙耶…'],
  studentHit: ['哇好痛！', '粉紅拖鞋超準！', '老師我會寫作業了！', '飛太遠了吧！', '救命啊老師暴走了！', '看到星星了！'],
  colleagueHit: ['欸我是同事耶！', '我的咖啡！', '好啦評鑑表我自己寫！', '不要打臉！', '老師冷靜啊！'],
  dinoShield: ['我手機在錄影喔！', '打不到打不到～', '1999 正在連線中！', '敢碰我我就告你！'],
  dinoHit: ['我的名牌包！', '手機飛出去了啦！', '這老師不講武德！', '我叫校長出來！', '救命啊粉紅拖鞋會轉彎！'],
  pondDrop: ['撲通！掉進生態池了！！', '老師我吃到荷葉了啦！', '救命有烏龜咬我鞋子！'],
  bossLines: [
    '「就是你欺負我們家寶貝？！叫日光國小校長出來！」',
    '「我已開直播！全台網友都在看你拿粉紅拖鞋！」',
    '「吃我一記 1999 萬言投訴書！」',
    '「限量名牌包橫掃！給我立刻道歉！」',
    '「竟然把我的投訴單用拖鞋打回來？！」'
  ],
  clockOutShock: [
    '欸？！老師你去哪？！',
    '我還沒投訴完耶！！',
    '四點了就這樣走掉喔？！',
    '老師你明天給我記住！',
    '居然四點準時打卡下班？！'
  ]
};
