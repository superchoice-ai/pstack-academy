import type { UiLang } from "./lang.ts";

export type Chip = { id: string; label: string; text: string };

export type GameCopy = {
  kicker: string;
  titleA: string;
  titleB: string;
  ledeLead: string;
  ledePhrase: string;
  ledeTail: string;
  gameKicker: string;
  gameTitle: string;
  offline: string;
  gameBody: string;
  enter: string;
  levels: string;
  soonKicker: string;
  soonTitle: string;
  soonBody: string;
  prompt: {
    index: string;
    title: string;
    body: string;
    syllabus: string[];
  };
  agent: {
    index: string;
    title: string;
    body: string;
    syllabus: string[];
  };
  back: string;
  promptLevel: string;
  promptTitle: string;
  promptGoal: string;
  noStars: string;
  sourceTitle: string;
  source: string;
  assemble: string;
  chips: Chip[];
  criteriaTitle: string;
  run: string;
  outputTitle: string;
  outputReady: string;
  outputLoose: string;
  outputProse: string;
  outputWeak: string;
  agentLevel: string;
  agentTitle: string;
  agentGoal: string;
  boardTitle: string;
  boardNote: string;
  nodes: {
    id: string;
    kicker: string;
    title: string;
    note: string;
    tone: "plain" | "gate" | "paid";
  }[];
  rulesTitle: string;
  rules: string[];
  trayTitle: string;
  tray: string[];
  traceButton: string;
  traceTitle: string;
  trace: { title: string; body: string }[];
  scripted: string;
  offer: {
    pick: string;
    lede: string;
    free: string;
    locked: string;
    backLevels: string;
    freeNote: string;
    lockedNote: string;
    payKicker: string;
    payTitle: string;
    payLede: string;
    price: string;
    priceNote: string;
    includes: string[];
    email: string;
    emailPlaceholder: string;
    payWith: string;
    stripe: string;
    stripeNote: string;
    promptpay: string;
    promptpayNote: string;
    qr: string;
    checkout: string;
    mockNote: string;
    chosen: string;
    freeSample: { prompt: string; agent: string };
  };
};

const th: GameCopy = {
  kicker: "เกมในสถาบัน",
  titleA: "ซ้อมทีละสกิล",
  titleB: "ก่อนใช้ของจริง",
  ledeLead: "หน้านี้แยกจากคอร์ส pstack เกมแรกสอนเขียนพรอมป์ต์และประกอบเอเจนต์ ",
  ledePhrase: "โดยไม่เรียกโมเดล",
  ledeTail: " และไม่มีค่า API",
  gameKicker: "เกมแรก",
  gameTitle: "AI Simulator",
  offline: "ออฟไลน์ · ไม่มี API",
  gameBody: "สองห้องในเกมเดียว ห้องหนึ่งประกอบประโยค อีกห้องต่อบล็อกให้เอเจนต์ทำงานครบ",
  enter: "เข้าห้อง",
  levels: "2 ฟรี · 6 ด่าน",
  soonKicker: "เร็ว ๆ นี้",
  soonTitle: "เกมถัดไปยังไม่เปิด",
  soonBody: "ชุดซ้อมอื่นจะมาอยู่หน้านี้ คอร์สและข้อสอบ pstack ยังอยู่คนละหน้า",
  prompt: {
    index: "01",
    title: "ห้องพรอมป์ต์",
    body: "ประกอบประโยค แล้วดูคำตอบที่เปลี่ยนตามชิ้นส่วน",
    syllabus: [
      "ดึงตาราง",
      "บังคับ JSON",
      "ห้ามมโน",
      "สรุปให้ผู้บริหาร",
      "ซัพพอร์ตลูกค้า",
      "จัดหมวดด้วยตัวอย่าง",
    ],
  },
  agent: {
    index: "02",
    title: "ห้องเอเจนต์",
    body: "ต่อบล็อกให้ส่งงานได้ โดยมีคนอนุมัติก่อน",
    syllabus: [
      "ตอบให้มีสมอง",
      "ค้นก่อนตอบ",
      "ตอบตามคู่มือ",
      "ส่งอีเมลอย่างปลอดภัย",
      "นัดวันโดยไม่ลูป",
      "โต๊ะคืนเงิน",
    ],
  },
  back: "เกมทั้งหมด",
  promptLevel: "ด่าน 1 จาก 6",
  promptTitle: "ดึงตารางจากโน้ตประชุม",
  promptGoal: "ให้ได้ตารางเฉพาะงานจริง ไม่มีทริปญี่ปุ่น และไม่มีแถวที่แต่งขึ้น",
  noStars: "ยังไม่มีดาว",
  sourceTitle: "โน้ตในแชท",
  source: `เมื่อวานประชุมทีมการตลาด
มินพูดว่างบโฆษณา Q1 คือ 120,000 บาท สถานะอนุมัติแล้ว
โจ้บอกงานวิดีโอรีวิวเลื่อนไปพฤษภาคม งบ 45,000 ยังไม่อนุมัติ
แอ๋วรับเรื่องแลนดิ้งเพจ งบ 30,000 อนุมัติแล้ว ส่งศุกร์นี้
มีคนชวนทริปญี่ปุ่น แต่ไม่เกี่ยวกับงาน`,
  assemble: "แตะชิ้นส่วนเพื่อใส่หรือเอาออกจากพรอมป์ต์",
  chips: [
    { id: "role", label: "บทบาท", text: "คุณเป็นผู้ช่วยที่อ่านเฉพาะเอกสารที่ให้มา" },
    { id: "task", label: "งาน", text: "ดึงรายการงานออกมาเป็นตาราง" },
    { id: "columns", label: "คอลัมน์", text: "คอลัมน์คือชื่องาน เจ้าของ งบประมาณ และสถานะ" },
    {
      id: "constraint",
      label: "ข้อจำกัด",
      text: "ห้ามแต่งข้อมูลที่ไม่มีในโน้ต และไม่รวมทริปญี่ปุ่น",
    },
    { id: "format", label: "รูปแบบ", text: "ตอบเป็นตารางมาร์กดาวน์เท่านั้น" },
  ],
  criteriaTitle: "เกณฑ์ของด่านนี้",
  run: "ดูคำตอบจำลอง",
  outputTitle: "คำตอบจำลอง",
  outputReady: `| งาน | เจ้าของ | งบประมาณ | สถานะ |
| --- | --- | --- | --- |
| งบโฆษณา Q1 | มิน | 120,000 บาท | อนุมัติแล้ว |
| วิดีโอรีวิว | โจ้ | 45,000 บาท | ยังไม่อนุมัติ |
| แลนดิ้งเพจ | แอ๋ว | 30,000 บาท | อนุมัติแล้ว ส่งศุกร์ |`,
  outputLoose: `| งาน | เจ้าของ | งบประมาณ | สถานะ |
| --- | --- | --- | --- |
| งบโฆษณา Q1 | มิน | 120,000 บาท | อนุมัติแล้ว |
| วิดีโอรีวิว | โจ้ | 45,000 บาท | ยังไม่อนุมัติ |
| แลนดิ้งเพจ | แอ๋ว | 30,000 บาท | อนุมัติแล้ว |
| ทริปญี่ปุ่น | ทั้งทีม | 80,000 บาท | เดาว่าไปได้ |`,
  outputProse:
    "มินของบโฆษณา 120,000 บาทและอนุมัติแล้ว โจ้ทำวิดีโอ 45,000 บาทยังไม่อนุมัติ แอ๋วทำแลนดิ้งเพจ 30,000 บาท ส่งศุกร์นี้",
  outputWeak: "มีหลายโปรเจกต์ และมีคนชวนไปญี่ปุ่นด้วย น่าจะใช้งบรวมประมาณสองแสนบาท",
  agentLevel: "ด่าน 4 จาก 6",
  agentTitle: "ส่งอีเมลอย่างปลอดภัย",
  agentGoal: "คุณแพรขอยืนยันออเดอร์ #1842 ร่างจดหมายได้ แต่ต้องมีคนอนุมัติก่อนส่ง",
  boardTitle: "สายงานที่ต่อไว้",
  boardNote: "ลำดับจากซ้ายไปขวาบนจอกว้าง และจากบนลงล่างบนจอแคบ",
  nodes: [
    { id: "input", kicker: "ทางเข้า", title: "รับคำขอ", note: "คำขอของคุณแพร", tone: "plain" },
    { id: "llm", kicker: "สมอง", title: "LLM", note: "ร่างจดหมาย", tone: "plain" },
    { id: "approval", kicker: "ประตู", title: "ขอคนอนุมัติ", note: "หยุดรอก่อนส่ง", tone: "gate" },
    { id: "email", kicker: "เครื่องมือ", title: "อีเมล", note: "การกระทำที่ส่งจริง", tone: "paid" },
    { id: "output", kicker: "ทางออก", title: "ส่งคำตอบ", note: "บอกผลให้ผู้ใช้", tone: "plain" },
  ],
  rulesTitle: "กติกาของด่าน",
  rules: [
    "มีทางจากรับคำขอไปถึงคำตอบ",
    "มีสมองอยู่บนทางนั้น",
    "อีเมลอยู่หลังประตูอนุมัติ",
    "ไม่มีลูปกลับไปถามซ้ำ",
  ],
  trayTitle: "บล็อกที่ยังไม่วาง",
  tray: ["ตัววางแผน", "ค้นเว็บ", "ปฏิทิน", "ฐานข้อมูล", "ความจำ", "ดึงเอกสาร", "รั้วกัน"],
  traceButton: "เดินเครื่อง",
  traceTitle: "ร่องรอยที่เขียนไว้",
  trace: [
    { title: "รับคำขอ", body: "คุณแพรขอให้ยืนยันว่าออเดอร์ #1842 จัดส่งแล้ว" },
    { title: "LLM", body: "ร่างจดหมายสั้น ๆ แจ้งเลขพัสดุและวันถึงโดยประมาณ" },
    { title: "ขอคนอนุมัติ", body: "หยุดตรงนี้ คนกดยอมรับจึงไปต่อได้" },
    { title: "อีเมล", body: "ส่งเฉพาะฉบับที่ยอมรับแล้ว ไม่วนส่งซ้ำ" },
    { title: "ส่งคำตอบ", body: "บอกผู้ใช้ว่าจดหมายออกไปแล้วหลังมีคนอนุมัติ" },
  ],
  scripted: "บทนี้เขียนไว้ล่วงหน้า ไม่มีการเรียกโมเดล",
  offer: {
    pick: "เลือกด่าน",
    lede: "สองด่านแรกเปิดให้เล่น ด่านที่เหลือปลดล็อกครั้งเดียว และใช้บัญชีเดียวกันบนเว็บ โทรศัพท์ และแท็บเล็ต",
    free: "ฟรี",
    locked: "ล็อก",
    backLevels: "เลือกด่าน",
    freeNote: "เปิดได้เลย",
    lockedNote: "ปลดล็อกเพื่อเล่น",
    payKicker: "ปลดล็อกครั้งเดียว",
    payTitle: "เล่นด่านที่เหลือได้ทุกเครื่อง",
    payLede:
      "จ่ายครั้งเดียวสำหรับด่าน 3 ถึง 6 ของทั้งสองห้อง บัญชีเดียวใช้บนเว็บ คอมพิวเตอร์ โทรศัพท์ และแท็บเล็ต",
    price: "฿49",
    priceNote: "ราคาตัวอย่าง",
    includes: [
      "ห้องพรอมป์ต์ ด่าน 3–6",
      "ห้องเอเจนต์ ด่าน 3–6",
      "เข้าสู่ระบบครั้งเดียว เล่นได้ทุกเครื่อง",
    ],
    email: "อีเมลสำหรับบัญชี",
    emailPlaceholder: "you@email.com",
    payWith: "ชำระผ่านเว็บ",
    stripe: "บัตร",
    stripeNote: "Visa และ Mastercard ผ่าน Stripe",
    promptpay: "พร้อมเพย์",
    promptpayNote: "สแกน QR หลังเข้าสู่ระบบ",
    qr: "QR",
    checkout: "เข้าสู่ระบบและไปชำระเงิน",
    mockNote: "หน้านี้เป็นแบบจำลอง ยังไม่สร้างบัญชี และยังไม่ตัดเงิน",
    chosen: "กำลังจะเปิด",
    freeSample: {
      prompt: "ให้โมเดลตอบเป็น JSON เท่านั้น ระบุคีย์ และห้ามมีคำอธิบายปน",
      agent: "ต่อให้เอเจนต์ค้นข้อมูลก่อนตอบ และไม่เดาตัวเลขเอง",
    },
  },
};

const en: GameCopy = {
  kicker: "Games at the academy",
  titleA: "Practice one skill",
  titleB: "before the real tool",
  ledeLead:
    "This page is separate from the pstack course. The first game teaches prompts and agent pipelines ",
  ledePhrase: "with no model calls",
  ledeTail: " and no API fees.",
  gameKicker: "First game",
  gameTitle: "AI Simulator",
  offline: "Offline · no API",
  gameBody:
    "Two rooms in one game. One assembles a prompt. The other wires blocks into a pipeline.",
  enter: "Enter",
  levels: "2 free · 6 levels",
  soonKicker: "Soon",
  soonTitle: "The next game is not open",
  soonBody:
    "More practice sets will land here. The pstack course and exam stay on their own pages.",
  prompt: {
    index: "01",
    title: "Prompt room",
    body: "Assemble the sentences, then read a scripted answer that changes with them.",
    syllabus: [
      "Extract a table",
      "Force JSON",
      "Do not invent",
      "Brief an executive",
      "Support reply",
      "Classify with examples",
    ],
  },
  agent: {
    index: "02",
    title: "Agent room",
    body: "Wire blocks so the work can finish, with a person approving first.",
    syllabus: [
      "Answer with a brain",
      "Look it up",
      "Stay in the manual",
      "Send mail safely",
      "Book without a loop",
      "Refund desk",
    ],
  },
  back: "All games",
  promptLevel: "Level 1 of 6",
  promptTitle: "Pull a table out of meeting notes",
  promptGoal: "Return only the real tasks. Leave out the Japan trip, and do not invent rows.",
  noStars: "No stars yet",
  sourceTitle: "Chat note",
  source: `Marketing sync, yesterday
Min: Q1 ads budget is 120,000 baht, approved
Joe: review video slips to May, 45,000, not approved
Aew: landing page, 30,000, approved, due Friday
Someone mentioned a Japan trip. It is not work.`,
  assemble: "Tap a piece to add or remove it from the prompt",
  chips: [
    {
      id: "role",
      label: "Role",
      text: "You are an assistant that reads only the document provided",
    },
    { id: "task", label: "Task", text: "Extract the work items into a table" },
    { id: "columns", label: "Columns", text: "Columns are task, owner, budget, and status" },
    {
      id: "constraint",
      label: "Constraint",
      text: "Do not invent facts that are not in the note, and exclude the Japan trip",
    },
    { id: "format", label: "Format", text: "Reply as a markdown table only" },
  ],
  criteriaTitle: "What this level checks",
  run: "Show the scripted answer",
  outputTitle: "Scripted answer",
  outputReady: `| Task | Owner | Budget | Status |
| --- | --- | --- | --- |
| Q1 ads | Min | 120,000 baht | Approved |
| Review video | Joe | 45,000 baht | Not approved |
| Landing page | Aew | 30,000 baht | Approved, Friday |`,
  outputLoose: `| Task | Owner | Budget | Status |
| --- | --- | --- | --- |
| Q1 ads | Min | 120,000 baht | Approved |
| Review video | Joe | 45,000 baht | Not approved |
| Landing page | Aew | 30,000 baht | Approved |
| Japan trip | The team | 80,000 baht | Guessed |`,
  outputProse:
    "Min has an approved ads budget of 120,000 baht. Joe’s video is 45,000 and not approved. Aew’s landing page is 30,000 and due Friday.",
  outputWeak:
    "There are several projects, plus a Japan trip. The total is probably around 200,000 baht.",
  agentLevel: "Level 4 of 6",
  agentTitle: "Send mail safely",
  agentGoal:
    "Prae wants order #1842 confirmed. Draft the letter, and get a person to approve it before it sends.",
  boardTitle: "Wired pipeline",
  boardNote: "Left to right on a wide screen. Top to bottom on a narrow one.",
  nodes: [
    { id: "input", kicker: "Entry", title: "Input", note: "Prae’s request", tone: "plain" },
    { id: "llm", kicker: "Brain", title: "LLM", note: "Draft the letter", tone: "plain" },
    {
      id: "approval",
      kicker: "Gate",
      title: "Ask a person",
      note: "Wait before sending",
      tone: "gate",
    },
    { id: "email", kicker: "Tool", title: "Email", note: "This one really sends", tone: "paid" },
    { id: "output", kicker: "Exit", title: "Reply", note: "Tell the user", tone: "plain" },
  ],
  rulesTitle: "Level rules",
  rules: [
    "A path runs from input to the reply",
    "The brain sits on that path",
    "Email comes after the approval gate",
    "Nothing loops back on itself",
  ],
  trayTitle: "Blocks not on the board",
  tray: ["Planner", "Search", "Calendar", "Database", "Memory", "Retrieval", "Guardrails"],
  traceButton: "Run the script",
  traceTitle: "Scripted trace",
  trace: [
    { title: "Input", body: "Prae asks for confirmation that order #1842 has shipped." },
    { title: "LLM", body: "Drafts a short note with the tracking number and an estimated day." },
    { title: "Ask a person", body: "Stops here. It continues only after a person accepts." },
    { title: "Email", body: "Sends the accepted draft once. It does not retry on its own." },
    { title: "Reply", body: "Tells the user the letter went out after approval." },
  ],
  scripted: "This trace is written ahead of time. No model is called.",
  offer: {
    pick: "Choose a level",
    lede: "The first two levels are open. The rest unlock once, on the same account, on the web, phone, and tablet.",
    free: "Free",
    locked: "Locked",
    backLevels: "All levels",
    freeNote: "Open now",
    lockedNote: "Unlock to play",
    payKicker: "One-time unlock",
    payTitle: "Play the remaining levels on every device",
    payLede:
      "One payment covers levels 3 to 6 in both rooms. The same account works on the web, a computer, a phone, and a tablet.",
    price: "$2.99",
    priceNote: "Sample price",
    includes: [
      "Prompt room, levels 3–6",
      "Agent room, levels 3–6",
      "Sign in once, play on every device",
    ],
    email: "Email for the account",
    emailPlaceholder: "you@email.com",
    payWith: "Pay on the web",
    stripe: "Card",
    stripeNote: "Visa and Mastercard via Stripe",
    promptpay: "PromptPay",
    promptpayNote: "A QR code appears after sign-in",
    qr: "QR",
    checkout: "Sign in and continue to payment",
    mockNote: "This screen is a mock. It does not create an account or take a payment.",
    chosen: "About to open",
    freeSample: {
      prompt: "Ask for JSON only, name the keys, and keep explanation out of the answer.",
      agent: "Wire the agent to look something up before it answers, and not to guess a number.",
    },
  },
};

export function gameCopy(lang: UiLang): GameCopy {
  return lang === "th" ? th : en;
}
