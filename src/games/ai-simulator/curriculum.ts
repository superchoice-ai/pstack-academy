import { pack, type Pack } from "./text.ts";
import { brief, has, lamp, role } from "./rubric.ts";
import { AGENTS, MORE_PROMPTS } from "./rest.ts";

export type Edge = { from: number; to: number };

export type Check = {
  id: string;
  label: Pack;
  test: (text: string) => boolean;
};

export type PromptLevel = {
  mode: "prompt";
  level: number;
  district: "harbor" | "market" | "downtown" | "mirage" | "tower";
  par: number;
  skill: Pack;
  title: Pack;
  story: Pack;
  mission: Pack;
  source: Pack;
  hint: Pack;
  lesson: Pack;
  checks: Check[];
  solution: Pack;
};

export type AgentNode = { title: Pack; note: Pack };

export type AgentLevel = {
  mode: "agent";
  level: number;
  district: "factory" | "plaza" | "tower";
  par: number;
  skill: Pack;
  title: Pack;
  story: Pack;
  mission: Pack;
  hint: Pack;
  lesson: Pack;
  rules: Pack[];
  nodes: AgentNode[];
  require: Edge[];
  forbid: Edge[];
  gate: number | null;
  solution: Edge[];
};

export type Level = PromptLevel | AgentLevel;

const prompts: PromptLevel[] = [
  {
    mode: "prompt",
    level: 1,
    district: "harbor",
    par: 50,
    skill: pack({
      ar: "الدور والسياق",
      en: "Role and context",
      es: "Rol y contexto",
      fr: "Rôle et contexte",
      hi: "भूमिका और संदर्भ",
      ja: "役割と文脈",
      pt: "Papel e contexto",
      ru: "Роль и контекст",
      th: "บทบาทและบริบท",
      zh: "角色与上下文",
    }),
    title: pack({
      ar: "من يكتب، ولمن",
      en: "Who is writing, and for whom",
      es: "Quién escribe y para quién",
      fr: "Qui écrit, et pour qui",
      hi: "कौन लिख रहा है, किसके लिए",
      ja: "誰が、誰に書くか",
      pt: "Quem escreve, e para quem",
      ru: "Кто пишет и для кого",
      th: "ใครเขียน และเขียนให้ใคร",
      zh: "谁在写，写给谁",
    }),
    story: pack({
      ar: "AI Boss على رصيف النيون. وردية الليل تسأل النموذج بكلمة واحدة، فيجيب عن مدينة لا يراها.",
      en: "AI Boss is on the neon pier. The night crew asks the model with one word, and it answers about a city it cannot see.",
      es: "AI Boss está en el muelle de neón. El turno de noche pregunta con una sola palabra y el modelo habla de una ciudad que no ve.",
      fr: "AI Boss est sur le quai néon. L’équipe de nuit pose une question d’un mot, et le modèle parle d’une ville qu’il ne voit pas.",
      hi: "AI Boss नियॉन घाट पर है। रात की पाली एक शब्द पूछती है, और मॉडल उस शहर की बात करता है जिसे वह देख नहीं सकता।",
      ja: "AI Boss はネオンの埠頭にいる。夜勤が一言で尋ねると、モデルは見えない街の話を始める。",
      pt: "AI Boss está no cais de néon. O turno da noite pergunta com uma palavra, e o modelo fala de uma cidade que não vê.",
      ru: "AI Boss на неоновом пирсе. Ночная смена спрашивает одним словом, и модель рассказывает о городе, которого не видит.",
      th: "AI Boss ยืนอยู่ที่ท่าไฟนีออน ทีมกลางคืนถามโมเดลแค่คำเดียว เลยได้คำตอบเรื่องเมืองที่ไม่มีใครเห็น",
      zh: "AI Boss 站在霓虹码头。夜班只用一个词提问，模型就讲起一座它看不见的城市。",
    }),
    mission: pack({
      ar: "اكتب توجيهًا يعطي النموذج وظيفة كاتب الرصيف وجمهور وردية الليل، ويلصق شحنة المصابيح من Busan، ويطلب موجزًا قصيرًا.",
      en: "Write a prompt that gives the model the dock clerk’s job and the night crew as the audience, includes the lamp shipment from Busan, and asks for a short briefing.",
      es: "Escribe un prompt que dé al modelo el puesto de empleado del muelle y al turno de noche como público, incluya las lámparas de Busan y pida un resumen corto.",
      fr: "Écrivez un prompt qui donne au modèle le poste de commis du quai et l’équipe de nuit comme public, inclut les lampes de Busan et demande un court compte-rendu.",
      hi: "ऐसा प्रॉम्प्ट लिखें जो मॉडल को गोदी लिपिक का काम और रात की पाली को पाठक दे, Busan की लैंप खेप जोड़े, और छोटा सार माँगे।",
      ja: "モデルに埠頭事務の仕事と夜勤という読み手を与え、Busan のランプを入れ、短い要約を頼むプロンプトを書く。",
      pt: "Escreva um prompt que dê ao modelo o cargo de escriturário do cais e o turno da noite como público, inclua as lâmpadas de Busan e peça um resumo curto.",
      ru: "Напишите промпт, который задаёт модели должность клерка причала и ночную смену как читателя, включает лампы из Busan и просит короткую сводку.",
      th: "เขียนพรอมป์ต์ที่บอกว่าโมเดลเป็นเสมียนท่า เขียนให้ทีมกลางคืน ใส่ของที่เป็นโคมจาก Busan และขอสรุปสั้น ๆ",
      zh: "写一条提示：让模型担任码头文员，读者是夜班，写进 Busan 的灯具，并要一份简短简报。",
    }),
    source: pack({
      ar: "سجل الرصيف: 3 صناديق مصابيح من Busan، صندوق كابلات من Osaka. لا شحن طعام اليوم.",
      en: "Pier log: 3 crates of lamps from Busan, 1 crate of cables from Osaka. No food cargo today.",
      es: "Registro del muelle: 3 cajas de lámparas desde Busan, 1 caja de cables desde Osaka. Hoy no hay carga de comida.",
      fr: "Journal du quai : 3 caisses de lampes de Busan, 1 caisse de câbles d’Osaka. Pas de cargaison alimentaire aujourd’hui.",
      hi: "घाट लॉग: Busan से लैंप के 3 क्रेट, Osaka से केबल का 1 क्रेट। आज खाद्य माल नहीं।",
      ja: "埠頭の記録: Busan からランプ 3 箱、Osaka からケーブル 1 箱。今日の食料貨物はない。",
      pt: "Registro do cais: 3 caixas de lâmpadas de Busan, 1 caixa de cabos de Osaka. Sem carga de comida hoje.",
      ru: "Журнал пирса: 3 ящика ламп из Busan, 1 ящик кабеля из Osaka. Продовольственного груза сегодня нет.",
      th: "บันทึกท่า: โคม 3 ลังจาก Busan สายไฟ 1 ลังจาก Osaka วันนี้ไม่มีสินค้าอาหาร",
      zh: "码头记录：Busan 来的灯具 3 箱，Osaka 来的电缆 1 箱。今天没有食品货。",
    }),
    hint: pack({
      ar: "سمِّ الوظيفة والجمهور، ثم الصق شحنة المصابيح من Busan، ثم اطلب موجزًا.",
      en: "Name the job and the audience, paste the lamps from Busan, then ask for a briefing.",
      es: "Nombra el puesto y el público, pega las lámparas de Busan y pide un resumen.",
      fr: "Nommez le poste et le public, collez les lampes de Busan, puis demandez un compte-rendu.",
      hi: "काम और पाठक बताएँ, Busan की लैंप चिपकाएँ, फिर सार माँगें।",
      ja: "仕事と読み手を書き、Busan のランプを貼り、要約を頼む。",
      pt: "Diga o cargo e o público, cole as lâmpadas de Busan e peça um resumo.",
      ru: "Назовите должность и читателя, вставьте лампы из Busan и попросите сводку.",
      th: "บอกหน้าที่และผู้อ่าน วางโคมจาก Busan แล้วขอสรุป",
      zh: "写出职务和读者，贴上 Busan 的灯具，再要一份简报。",
    }),
    lesson: pack({
      ar: "الدور يضبط الجمهور والنبرة. لا يضيف وقائع. ضع سجل الرصيف في التوجيه لأن النموذج لا يرى الرصيف. اللقب وحده لا يجعل الإجابة صحيحة.",
      en: "A role sets the audience and the tone. It does not add facts. Put the pier log in the prompt, because the model cannot see the pier. A job title alone does not make the answer true.",
      es: "El rol fija el público y el tono. No añade hechos. Pon el registro del muelle en el prompt, porque el modelo no ve el muelle. Un cargo solo no vuelve verdadera la respuesta.",
      fr: "Un rôle fixe le public et le ton. Il n’ajoute pas de faits. Mettez le journal du quai dans le prompt, car le modèle ne voit pas le quai. Un titre seul ne rend pas la réponse vraie.",
      hi: "भूमिका पाठक और लहजा तय करती है। तथ्य नहीं जोड़ती। घाट का लॉग प्रॉम्प्ट में रखें, क्योंकि मॉडल घाट नहीं देखता। पदनाम अकेला उत्तर को सच नहीं बनाता।",
      ja: "役割は読み手と口調を決める。事実は増えない。モデルは埠頭を見ないので、記録をプロンプトに入れる。肩書だけでは答えは正しくならない。",
      pt: "O papel define o público e o tom. Não acrescenta fatos. Coloque o registro do cais no prompt, porque o modelo não vê o cais. O cargo sozinho não torna a resposta verdadeira.",
      ru: "Роль задаёт читателя и тон. Она не добавляет фактов. Вставьте журнал пирса в промпт: модель не видит пирс. Должность сама по себе не делает ответ верным.",
      th: "บทบาทกำหนดผู้อ่านและน้ำเสียง ไม่ได้เพิ่มข้อเท็จจริง ต้องวางบันทึกท่าไว้ในพรอมป์ต์เพราะโมเดลมองไม่เห็นท่า ชื่อตำแหน่งอย่างเดียวไม่ทำให้คำตอบจริง",
      zh: "角色只定读者和语气，不补充事实。模型看不见码头，所以要把码头记录放进提示。头衔本身不会让答案变真。",
    }),
    checks: [
      {
        id: "role",
        label: pack({
          ar: "حدّد الوظيفة والجمهور",
          en: "Name the job and the audience",
          es: "Nombra el puesto y el público",
          fr: "Nommez le poste et le public",
          hi: "काम और पाठक लिखें",
          ja: "仕事と読み手を書く",
          pt: "Diga o cargo e o público",
          ru: "Назовите должность и читателя",
          th: "บอกหน้าที่และผู้อ่าน",
          zh: "写出职务和读者",
        }),
        test: (text) => has(text, role),
      },
      {
        id: "fact",
        label: pack({
          ar: "أدرج مصابيح Busan من السجل",
          en: "Include the lamps from Busan",
          es: "Incluye las lámparas de Busan",
          fr: "Incluez les lampes de Busan",
          hi: "Busan की लैंप शामिल करें",
          ja: "Busan のランプを入れる",
          pt: "Inclua as lâmpadas de Busan",
          ru: "Включите лампы из Busan",
          th: "ใส่โคมจาก Busan",
          zh: "写上 Busan 的灯具",
        }),
        test: (text) => has(text, lamp) && /busan/i.test(text),
      },
      {
        id: "task",
        label: pack({
          ar: "اطلب موجزًا قصيرًا",
          en: "Ask for a short briefing",
          es: "Pide un resumen corto",
          fr: "Demandez un court compte-rendu",
          hi: "छोटा सार माँगें",
          ja: "短い要約を頼む",
          pt: "Peça um resumo curto",
          ru: "Попросите короткую сводку",
          th: "ขอสรุปสั้น ๆ",
          zh: "要一份简短简报",
        }),
        test: (text) => has(text, brief),
      },
    ],
    solution: pack({
      ar: "أنت كاتب الرصيف تكتب لوردية الليل. السجل: مصابيح من Busan وكابلات من Osaka. لا طعام. اكتب موجزًا قصيرًا من هذا السجل فقط.",
      en: "You are the dock clerk writing a briefing for the night crew. Log: lamps from Busan, cables from Osaka. No food. Use only this log.",
      es: "Eres el empleado del muelle y escribes un resumen para el turno de noche. Registro: lámparas desde Busan, cables desde Osaka. Sin comida. Usa solo este registro.",
      fr: "Vous êtes le commis du quai et vous rédigez un compte-rendu pour l’équipe de nuit. Journal : lampes de Busan, câbles d’Osaka. Pas de nourriture. N’utilisez que ce journal.",
      hi: "आप गोदी लिपिक हैं और रात की पाली के लिए सार लिख रहे हैं। लॉग: Busan से लैंप, Osaka से केबल। भोजन नहीं। केवल यही लॉग।",
      ja: "あなたは埠頭の事務員です。夜勤向けの要約を書いてください。記録: Busan のランプ、Osaka のケーブル。食料なし。この記録だけを使う。",
      pt: "Você é o escriturário do cais e escreve um resumo para o turno da noite. Registro: lâmpadas de Busan, cabos de Osaka. Sem comida. Use só este registro.",
      ru: "Вы клерк причала и пишете сводку для ночной смены. Журнал: лампы из Busan, кабели из Osaka. Еды нет. Используйте только этот журнал.",
      th: "คุณเป็นเสมียนท่า เขียนสรุปให้กะดึก บันทึก: โคมจาก Busan สายไฟจาก Osaka ไม่มีอาหาร ใช้เฉพาะบันทึกนี้",
      zh: "你是码头文员，为夜班写一份简报。记录：Busan 的灯具，Osaka 的电缆。没有食品。只用这份记录。",
    }),
  },
];

export const LEVELS: Level[] = [...prompts, ...MORE_PROMPTS, ...AGENTS];

export function levelAt(mode: "prompt" | "agent", level: number): Level {
  const found = LEVELS.find((item) => item.mode === mode && item.level === level);
  if (!found) throw new Error(`missing ${mode} ${level}`);
  return found;
}

export function isPrompt(level: Level): level is PromptLevel {
  return level.mode === "prompt";
}

export const DAILY_EXTRAS: { id: string; show: Pack; accept: string[] }[] = [
  {
    id: "short",
    show: pack({
      ar: "اجعله قصيرًا",
      en: "keep it short",
      es: "que sea breve",
      fr: "restez bref",
      hi: "इसे छोटा रखें",
      ja: "短く書く",
      pt: "seja breve",
      ru: "пишите коротко",
      th: "เขียนให้สั้น",
      zh: "写短一些",
    }),
    accept: [
      "keep it short",
      "เขียนให้สั้น",
      "اجعله قصيرًا",
      "que sea breve",
      "restez bref",
      "इसे छोटा रखें",
      "短く書く",
      "seja breve",
      "пишите коротко",
      "写短一些",
    ],
  },
  {
    id: "order",
    show: pack({
      ar: "بالترتيب",
      en: "in this order",
      es: "en este orden",
      fr: "dans cet ordre",
      hi: "इसी क्रम में",
      ja: "この順で",
      pt: "nesta ordem",
      ru: "в этом порядке",
      th: "ตามลำดับนี้",
      zh: "按这个顺序",
    }),
    accept: [
      "in this order",
      "ตามลำดับนี้",
      "بالترتيب",
      "en este orden",
      "dans cet ordre",
      "इसी क्रम में",
      "この順で",
      "nesta ordem",
      "в этом порядке",
      "按这个顺序",
    ],
  },
  {
    id: "cite",
    show: pack({
      ar: "اذكر المصدر",
      en: "name the source",
      es: "nombra la fuente",
      fr: "nommez la source",
      hi: "स्रोत का नाम लिखें",
      ja: "出典を書く",
      pt: "nomeie a fonte",
      ru: "назовите источник",
      th: "ระบุแหล่ง",
      zh: "写出来源",
    }),
    accept: [
      "name the source",
      "ระบุแหล่ง",
      "اذكر المصدر",
      "nombra la fuente",
      "nommez la source",
      "स्रोत का नाम लिखें",
      "出典を書く",
      "nomeie a fonte",
      "назовите источник",
      "写出来源",
    ],
  },
  {
    id: "abstain",
    show: pack({
      ar: "إن لم يوجد فقل ذلك",
      en: "say if it is missing",
      es: "di si falta",
      fr: "dites si cela manque",
      hi: "न हो तो कहें",
      ja: "無ければそう書く",
      pt: "diga se faltar",
      ru: "скажите, если этого нет",
      th: "ถ้าไม่มีให้บอก",
      zh: "没有就直说",
    }),
    accept: [
      "say if it is missing",
      "ถ้าไม่มีให้บอก",
      "إن لم يوجد فقل ذلك",
      "di si falta",
      "dites si cela manque",
      "न हो तो कहें",
      "無ければそう書く",
      "diga se faltar",
      "скажите, если этого нет",
      "没有就直说",
    ],
  },
];

export function dailyExtra(date: string) {
  let hash = 0;
  for (const char of date) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  const extra = DAILY_EXTRAS[hash % DAILY_EXTRAS.length];
  if (!extra) throw new Error("missing daily extra");
  return extra;
}
