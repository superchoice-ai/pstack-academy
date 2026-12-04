import { pack, type Pack } from "./text.ts";
import { levelAt, LEVELS } from "./curriculum.ts";
import type { GameMode } from "./screen.ts";

const t = (
  en: string,
  th: string,
  ar: string,
  es: string,
  fr: string,
  hi: string,
  ja: string,
  pt: string,
  ru: string,
  zh: string,
): Pack => pack({ ar, en, es, fr, hi, ja, pt, ru, th, zh });

export type District = {
  id: string;
  name: Pack;
  theme: Pack;
  story: Pack;
  art: string;
};

export type Mission = {
  mode: GameMode;
  level: number;
  district: string;
  title: { th: string; en: string };
  brief: { th: string; en: string };
  placeholder: boolean;
};

export const DISTRICTS: District[] = [
  {
    id: "harbor",
    name: t(
      "Harbor Docks",
      "ท่าเรือฮาร์เบอร์",
      "أرصفة الميناء",
      "Muelles del puerto",
      "Quais du port",
      "बंदरगाह घाट",
      "港の埠頭",
      "Cais do porto",
      "Портовые причалы",
      "港口码头",
    ),
    theme: t(
      "Role, task, and format",
      "บทบาท งาน และรูปแบบ",
      "دور ومهمة وشكل",
      "Rol, tarea y formato",
      "Rôle, tâche et format",
      "भूमिका, काम और रूप",
      "役割、仕事、形式",
      "Papel, tarefa e formato",
      "Роль, задача и формат",
      "角色、任务与格式",
    ),
    story: t(
      "AI Boss lights the docks so a request can name its reader and its shape.",
      "AI Boss จุดไฟท่าเรือ เพื่อให้คำขอระบุผู้อ่านและรูปร่างได้",
      "AI Boss يضيء الأرصفة كي يسمي الطلب قارئه وشكله.",
      "AI Boss enciende los muelles para que un pedido nombre a su lector y su forma.",
      "AI Boss allume les quais pour qu’une demande nomme son lecteur et sa forme.",
      "AI Boss घाट जलाता है ताकि अनुरोध अपने पाठक और अपना रूप बता सके।",
      "AI Boss は、依頼が読み手と形を名指しできるように埠頭を灯す。",
      "AI Boss acende os cais para um pedido nomear o leitor e a forma.",
      "AI Boss зажигает причалы, чтобы запрос назвал читателя и форму.",
      "AI Boss 点亮码头，让请求能写明读者和形状。",
    ),
    art: "harbor",
  },
  {
    id: "market",
    name: t(
      "Market Street",
      "ถนนตลาด",
      "شارع السوق",
      "Calle del mercado",
      "Rue du marché",
      "बाज़ार सड़क",
      "市場通り",
      "Rua do mercado",
      "Рыночная улица",
      "市场街",
    ),
    theme: t(
      "Limits and examples",
      "ข้อจำกัดและตัวอย่าง",
      "حدود وأمثلة",
      "Límites y ejemplos",
      "Limites et exemples",
      "सीमा और उदाहरण",
      "制約と例",
      "Limites e exemplos",
      "Пределы и примеры",
      "限制与例子",
    ),
    story: t(
      "AI Boss lights Market Street so a price and a label can be checked.",
      "AI Boss จุดไฟถนนตลาด เพื่อให้ราคาและป้ายตรวจได้",
      "AI Boss يضيء شارع السوق كي يُفحص السعر والوسم.",
      "AI Boss enciende la calle del mercado para que un precio y una etiqueta se puedan comprobar.",
      "AI Boss allume la rue du marché pour qu’un prix et une étiquette se vérifient.",
      "AI Boss बाज़ार सड़क जलाता है ताकि कीमत और लेबल जाँचे जा सकें।",
      "AI Boss は、値段とラベルを確かめられるように市場通りを灯す。",
      "AI Boss acende a rua do mercado para um preço e um rótulo poderem ser checados.",
      "AI Boss зажигает Рыночную, чтобы цену и метку можно было проверить.",
      "AI Boss 点亮市场街，好让价格和标签都能核对。",
    ),
    art: "market",
  },
  {
    id: "downtown",
    name: t(
      "Downtown Grid",
      "ตารางดาวน์ทาวน์",
      "شبكة وسط المدينة",
      "Cuadrícula del centro",
      "Grille du centre",
      "शहर का जाल",
      "都心の格子",
      "Grade do centro",
      "Сетка центра",
      "市中心网格",
    ),
    theme: t(
      "Revise, then give a schema",
      "แก้ แล้วให้สคีมา",
      "راجع ثم أعطِ مخططًا",
      "Corrige y luego da un esquema",
      "Revoyez, puis donnez un schéma",
      "सुधारें, फिर स्कीमा दें",
      "直してからスキーマを渡す",
      "Revise e depois dê um esquema",
      "Поправьте, затем дайте схему",
      "先改，再给模式",
    ),
    story: t(
      "AI Boss lights the grid so a failed line gets a real limit, and a list gets keys.",
      "AI Boss จุดไฟตาราง เพื่อให้ประโยคที่พลาดได้ขอบจริง และรายชื่อได้คีย์",
      "AI Boss يضيء الشبكة كي تحصل الجملة الفاشلة على حد حقيقي والقائمة على مفاتيح.",
      "AI Boss enciende la cuadrícula para que una frase fallida tenga un límite real y una lista tenga claves.",
      "AI Boss allume la grille pour qu’une phrase ratée ait une vraie limite et qu’une liste ait des clés.",
      "AI Boss जाल जलाता है ताकि असफल पंक्ति को असली सीमा मिले और सूची को कुंजियाँ।",
      "AI Boss は、失敗した文に本当の制限を、名簿にキーを与えるため格子を灯す。",
      "AI Boss acende a grade para uma frase falha ganhar um limite real e uma lista ganhar chaves.",
      "AI Boss зажигает сетку, чтобы у неудачной фразы появился настоящий предел, а у списка — ключи.",
      "AI Boss 点亮网格，让失败的句子得到真实限制，让名单得到键。",
    ),
    art: "downtown",
  },
  {
    id: "mirage",
    name: t(
      "Mirage Boulevard",
      "ถนนมิราจ",
      "شارع السراب",
      "Bulevar Espejismo",
      "Boulevard Mirage",
      "मिराज बुलेवार्ड",
      "ミラージュ大通り",
      "Bulevar Miragem",
      "Бульвар Мираж",
      "幻影大道",
    ),
    theme: t(
      "Claims and the source",
      "ข้ออ้างกับแหล่ง",
      "الادعاء والمصدر",
      "Afirmaciones y la fuente",
      "Affirmations et source",
      "दावे और स्रोत",
      "主張と出典",
      "Afirmações e a fonte",
      "Утверждения и источник",
      "说法与来源",
    ),
    story: t(
      "AI Boss lights Mirage Boulevard so a claim has to point at the log.",
      "AI Boss จุดไฟถนนมิราจ เพื่อให้ข้ออ้างต้องชี้ที่บันทึก",
      "AI Boss يضيء شارع السراب كي يشير الادعاء إلى السجل.",
      "AI Boss enciende el bulevar para que una afirmación señale el registro.",
      "AI Boss allume le boulevard pour qu’une affirmation désigne le journal.",
      "AI Boss मिराज जलाता है ताकि दावा रिकॉर्ड की ओर इशारा करे।",
      "AI Boss は、主張が記録を指すように大通りを灯す。",
      "AI Boss acende o bulevar para uma afirmação apontar para o registro.",
      "AI Boss зажигает бульвар, чтобы утверждение указывало на журнал.",
      "AI Boss 点亮幻影大道，让说法必须指向记录。",
    ),
    art: "mirage",
  },
  {
    id: "factory",
    name: t(
      "Tool Factory",
      "โรงงานเครื่องมือ",
      "مصنع الأدوات",
      "Fábrica de herramientas",
      "Usine à outils",
      "उपकरण कारखाना",
      "ツール工場",
      "Fábrica de ferramentas",
      "Фабрика инструментов",
      "工具厂",
    ),
    theme: t(
      "Tools, order, and schemas",
      "เครื่องมือ ลำดับ และสคีมา",
      "أدوات وترتيب ومخططات",
      "Herramientas, orden y esquemas",
      "Outils, ordre et schémas",
      "उपकरण, क्रम और स्कीमा",
      "ツール、順序、スキーマ",
      "Ferramentas, ordem e esquemas",
      "Инструменты, порядок и схемы",
      "工具、顺序与模式",
    ),
    story: t(
      "AI Boss lights the factory so a tool is called only when its input is real.",
      "AI Boss จุดไฟโรงงาน เพื่อเรียกเครื่องมือเมื่ออินพุตเป็นของจริง",
      "AI Boss يضيء المصنع كي تُستدعى الأداة فقط حين يكون مدخلها حقيقيًا.",
      "AI Boss enciende la fábrica para llamar una herramienta solo cuando su entrada es real.",
      "AI Boss allume l’usine pour n’appeler un outil que lorsque son entrée est réelle.",
      "AI Boss कारखाना जलाता है ताकि उपकरण तभी चले जब उसका इनपुट असली हो।",
      "AI Boss は、入力が本物のときだけツールを呼ぶように工場を灯す。",
      "AI Boss acende a fábrica para chamar uma ferramenta só quando a entrada é real.",
      "AI Boss зажигает фабрику, чтобы инструмент звали только при настоящем входе.",
      "AI Boss 点亮工厂，只有输入是真的才调用工具。",
    ),
    art: "factory",
  },
  {
    id: "plaza",
    name: t(
      "Agent Plaza",
      "พลาซ่าเอเจนต์",
      "ساحة الوكيل",
      "Plaza del agente",
      "Place de l’agent",
      "एजेंट प्लाज़ा",
      "エージェント広場",
      "Praça do agente",
      "Площадь агента",
      "代理广场",
    ),
    theme: t(
      "Routes, errors, and memory",
      "ทางแยก ข้อผิด และความจำ",
      "مسارات وأخطاء وذاكرة",
      "Rutas, errores y memoria",
      "Routes, erreurs et mémoire",
      "मार्ग, त्रुटि और स्मृति",
      "振り分け、失敗、記憶",
      "Rotas, erros e memória",
      "Маршруты, ошибки и память",
      "分流、错误与记忆",
    ),
    story: t(
      "AI Boss lights the plaza so a case can split, fail once, and still remember the berth.",
      "AI Boss จุดไฟพลาซ่า เพื่อให้เรื่องแยกทาง ล้มได้ครั้งหนึ่ง และยังจำท่าจอด",
      "AI Boss يضيء الساحة كي تنقسم الحالة وتفشل مرة وتظل تذكر الرصيف.",
      "AI Boss enciende la plaza para que un caso se divida, falle una vez y aun así recuerde el amarre.",
      "AI Boss allume la place pour qu’un cas se sépare, échoue une fois et se souvienne du poste.",
      "AI Boss प्लाज़ा जलाता है ताकि मामला बँटे, एक बार असफल हो, और बर्थ फिर भी याद रहे।",
      "AI Boss は、案件が分かれ、一度失敗し、それでもバースを覚えているように広場を灯す。",
      "AI Boss acende a praça para um caso se dividir, falhar uma vez e ainda lembrar o cais.",
      "AI Boss зажигает площадь, чтобы случай разделился, один раз сбился и всё же помнил причал.",
      "AI Boss 点亮广场，让事情能分流、失败一次，并且仍然记得泊位。",
    ),
    art: "plaza",
  },
  {
    id: "tower",
    name: t(
      "AI Tower HQ",
      "หอคอยเอไอ",
      "برج الذكاء",
      "Torre de IA",
      "Tour IA",
      "एआई टावर",
      "AIタワー",
      "Torre de IA",
      "Башня ИИ",
      "AI 塔楼",
    ),
    theme: t(
      "A person, a narrow tool, a stop",
      "คน เครื่องมือแคบ และจุดหยุด",
      "شخص وأداة ضيقة وتوقف",
      "Una persona, una herramienta estrecha y una parada",
      "Une personne, un outil étroit et un arrêt",
      "एक व्यक्ति, एक संकीर्ण उपकरण, एक रोक",
      "人、狭いツール、停止",
      "Uma pessoa, uma ferramenta estreita e uma parada",
      "Человек, узкий инструмент и остановка",
      "一个人、一个窄工具、一个停止",
    ),
    story: t(
      "AI Boss lights the tower and stops when the chain is done.",
      "AI Boss จุดไฟหอคอย และหยุดเมื่อสายจบ",
      "AI Boss يضيء البرج ويتوقف حين تنتهي السلسلة.",
      "AI Boss enciende la torre y se detiene cuando la cadena termina.",
      "AI Boss allume la tour et s’arrête quand la chaîne est finie.",
      "AI Boss टावर जलाता है और शृंखला पूरी होते ही रुकता है।",
      "AI Boss は塔を灯し、鎖が終わると止まる。",
      "AI Boss acende a torre e para quando a cadeia acaba.",
      "AI Boss зажигает башню и останавливается, когда цепь кончена.",
      "AI Boss 点亮塔楼，链做完就停。",
    ),
    art: "tower",
  },
];

export function districtById(id: string): District {
  const found = DISTRICTS.find((district) => district.id === id) ?? DISTRICTS[0];
  if (!found) throw new Error("missing district");
  return found;
}

export function missionAt(mode: GameMode, level: number) {
  return levelAt(mode, level);
}

export function missionsIn(mode: GameMode, district: string) {
  return LEVELS.filter((mission) => mission.mode === mode && mission.district === district);
}

export function artSrc(id: string, width: 640 | 960): string {
  return `/art/bay/${id}-${width}.webp`;
}
