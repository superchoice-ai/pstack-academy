import{o as e}from"./i18n-DzKZxWf9.js";var t=`---
title: "The web will start asking whether anyone is there"
date: 2026-11-08
summary: "An opinion. Sites are getting real tools to tell a person from a bot, a computer-use agent, and a client that only fetched the URL. Most sites still do not ask."
tags: opinion, web, bots, cloudflare
author: SuperChoice AI
opinion: true
---

This is an opinion piece. The product names and the behavior described below are taken from Cloudflare's public docs. The forecast — what I think publishers and teachers will do once those checks are ordinary — is mine. It is not a measurement.

## Three different gates

A person reading a page, a script that requests the URL, a crawler training a model, and a computer-use agent driving a browser are not the same visitor. For a long time, a great many sites treated them as one. The tools to tell them apart are no longer exotic, and they do different jobs.

[Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/) is described as a smart CAPTCHA alternative. The docs say it can be embedded on any site without sending that site's traffic through Cloudflare, and without showing a visitor a CAPTCHA. It runs small non-interactive challenges in the browser — proof-of-work, proof-of-space, probes of web APIs, checks for browser quirks — and adjusts the difficulty so a person often never sees a puzzle. The widget can be managed (a checkbox only when the risk calls for it), non-interactive, or invisible. Its stated job is to distinguish human visitors from automated traffic. It does not, according to the same page, read what you type into the form.

[Cloudflare's bot solutions](https://developers.cloudflare.com/bots/) start from a plainer definition: bots are automated software that sends requests. The docs list what that traffic does, including scraping content, stuffing stolen credentials into login forms, hoarding inventory, and inflating server costs. The products scale from a single toggle (Bot Fight Mode) to per-request bot scores and custom rules (Bot Management for Enterprise). This is a gate on the request, not a widget in the page.

[AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/), formerly AI Audit, is the third gate. The docs say it shows which AI services access a site's content and lets the operator allow or block individual crawlers, watch whether they honor \`robots.txt\`, and, in a private beta, charge per crawl. It is aimed at training crawlers and AI apps fetching pages, not at the person who opened the article to read it.

Put the three next to each other and the shape is clear. One challenges a browser session. One scores automated requests. One sets policy for AI crawlers. A computer-use agent that clicks through a real browser is not the same thing as a crawler that hits a URL, and a person who pastes a direct link is not the same thing as either. Sites now have documented ways to treat those cases differently.

## What I think follows

Today, most independent sites still do not ask you to prove you are a person. I am not citing a census for that sentence. It is the ordinary experience of opening a blog, a doc, or a course and reading it. The page arrives because you asked for the URL. That is still the default of the web, and I think it will stop being the default in more places.

If checks become normal, pages that exist only to be fetched or finished by something unattended get less valuable. I expect more invention in interfaces a person actually stays for: smaller publications, live critique, workshops, credentials that mean someone sat there. I also expect fewer online courses built like this one — a static lesson, a multiple-choice gate, a file at the end. An agent that can read and click will finish those unless the site can tell that a person is present. That is one reason the exam on this academy is explicit about what a browser cannot prevent.

The same pressure can raise how much content a person produces. Agents are already good at drafts. If the public web gets pickier about who may read and post, the scarce thing is attention from a human who will stand behind the result. More output, and a higher premium on work that shows a person was in the loop. I think that is a good trade, and I think a lot of courseware that never needed a teacher in the room will not survive it.

None of that is a law of the tools above. Turnstile, bot scores, and crawl policies are controls a site can turn on. They do not by themselves make the web more inventive. They only make the unattended path more expensive. What people build in the space that opens is the part I am guessing at.

## What this site does, and does not do

The exam can render a Turnstile widget when \`VITE_TURNSTILE_SITE_KEY\` is set. The token is not checked on a server. Until a Worker does that check, the widget is a placeholder for a real gate, not the gate itself. The copy-blocking and the blur when the window loses focus are deterrents. A browser cannot stop a photograph of the screen. The README says so, and this piece should not pretend otherwise.

## Sources

- [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/)
- [Cloudflare bot solutions](https://developers.cloudflare.com/bots/)
- [Cloudflare AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/)
`,n=`---
title: "เว็บจะเริ่มถามว่ามีคนอยู่ตรงนั้นจริงหรือเปล่า"
date: 2026-11-08
summary: "บทความความเห็น เว็บไซต์กำลังมีเครื่องมือจริงสำหรับแยกคนออกจากบอท จากเอเจนต์ที่ใช้คอมพิวเตอร์ และจากไคลเอนต์ที่แค่ขอ URL เว็บส่วนใหญ่ยังไม่ถาม"
tags: opinion, web, bots, cloudflare
author: SuperChoice AI
opinion: true
---

นี่คือบทความความเห็น ชื่อผลิตภัณฑ์และพฤติกรรมด้านล่างมาจากเอกสารสาธารณะของ Cloudflare ส่วนการคาดการณ์ — สิ่งที่ผมคิดว่าผู้เผยแพร่และผู้สอนจะทำเมื่อการตรวจแบบนี้เป็นเรื่องธรรมดา — เป็นของผม มันไม่ใช่ผลการวัด

## ประตูสามบานที่คนละงาน

คนที่อ่านหน้าเว็บ สคริปต์ที่ขอ URL โปรแกรมเก็บข้อมูลเพื่อฝึกโมเดล และเอเจนต์ computer-use ที่ขับเบราว์เซอร์ ไม่ใช่ผู้เยี่ยมชมชนิดเดียวกัน เป็นเวลานานที่เว็บจำนวนมากปฏิบัติกับพวกเขาเหมือนกัน เครื่องมือที่ใช้แยกพวกเขากันไม่ใช่ของแปลกอีกต่อไป และแต่ละชิ้นทำงานคนละอย่าง

[Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/) ถูกอธิบายว่าเป็นทางเลือกที่ฉลาดกว่า CAPTCHA เอกสารบอกว่าฝังในเว็บใดก็ได้โดยไม่ต้องส่งทราฟฟิกของเว็บนั้นผ่าน Cloudflare และโดยไม่ต้องโชว์ CAPTCHA ให้ผู้เยี่ยมชม มันรันโจทย์เล็ก ๆ ที่ไม่ต้องโต้ตอบในเบราว์เซอร์ — proof-of-work, proof-of-space, การสำรวจเว็บ API, การตรวจลักษณะเฉพาะของเบราว์เซอร์ — แล้วปรับความยากเพื่อให้คนมักไม่เห็นปริศนา วิดเจ็ตมีแบบจัดการเอง (แสดงช่องติ๊กเมื่อความเสี่ยงเรียกร้อง) แบบไม่โต้ตอบ หรือแบบมองไม่เห็น งานที่ระบุคือแยกผู้เยี่ยมชมที่เป็นคนออกจากทราฟฟิกอัตโนมัติ ตามหน้าเดียวกัน มันไม่ได้อ่านสิ่งที่คุณพิมพ์ในฟอร์ม

[โซลูชันบอทของ Cloudflare](https://developers.cloudflare.com/bots/) เริ่มจากนิยามที่ตรงกว่า: บอทคือซอฟต์แวร์อัตโนมัติที่ส่งคำขอ เอกสารยกตัวอย่างสิ่งที่ทราฟฟิกนั้นทำ รวมถึงการดึงเนื้อหา การยัดข้อมูลล็อกอินที่ถูกขโมยเข้าฟอร์ม การกักสินค้า และการดันต้นทุนเซิร์ฟเวอร์ ผลิตภัณฑ์มีตั้งแต่สวิตช์เดียว (Bot Fight Mode) ไปจนถึงคะแนนบอทต่อคำขอและกฎที่เขียนเอง (Bot Management สำหรับองค์กร) นี่คือประตูที่คำขอ ไม่ใช่วิดเจ็ตในหน้า

[AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/) ซึ่งเดิมชื่อ AI Audit คือประตูที่สาม เอกสารบอกว่ามันแสดงว่าบริการ AI ใดเข้าถึงเนื้อหาของเว็บ และให้ผู้ดูแลอนุญาตหรือบล็อกโปรแกรมเก็บข้อมูลแต่ละตัว ดูว่าพวกมันทำตาม \`robots.txt\` หรือไม่ และในเบต้าส่วนตัวคิดเงินต่อการเก็บข้อมูล มันเล็งไปที่โปรแกรมเก็บข้อมูลเพื่อฝึกโมเดลและแอป AI ที่ดึงหน้า ไม่ใช่คนที่เปิดบทความมาอ่าน

วางสามอย่างเคียงกันแล้วรูปชัด หนึ่งท้าทายเซสชันในเบราว์เซอร์ หนึ่งให้คะแนนคำขออัตโนมัติ หนึ่งตั้งนโยบายสำหรับโปรแกรมเก็บข้อมูลของ AI เอเจนต์ computer-use ที่คลิกผ่านเบราว์เซอร์จริงไม่ใช่สิ่งเดียวกับโปรแกรมที่กระแทก URL และคนที่วางลิงก์ตรงก็ไม่ใช่ทั้งสองอย่าง ตอนนี้เว็บไซต์มีวิธีที่ถูกเขียนเป็นเอกสารสำหรับปฏิบัติกับกรณีเหล่านี้ต่างกัน

## สิ่งที่ผมคิดว่าตามมา

วันนี้ เว็บอิสระส่วนใหญ่ยังไม่ขอให้คุณพิสูจน์ว่าคุณเป็นคน ผมไม่ได้อ้างสำมะโนสำหรับประโยคนั้น มันคือประสบการณ์ธรรมดาของการเปิดบล็อก เอกสาร หรือคอร์สแล้วอ่าน หน้ามาถึงเพราะคุณขอ URL นั่นยังเป็นค่าเริ่มต้นของเว็บ และผมคิดว่ามันจะเลิกเป็นค่าเริ่มต้นในที่มากขึ้น

ถ้าการตรวจกลายเป็นเรื่องปกติ หน้าที่อยู่เพื่อถูกดึงหรือถูกทำให้จบโดยสิ่งที่ไม่มีคนเฝ้าจะมีค่าน้อยลง ผมคาดว่าจะมีการประดิษฐ์มากขึ้นในส่วนติดต่อที่คนอยู่ต่อจริง: สิ่งพิมพ์เล็ก การวิจารณ์สด เวิร์กช็อป ใบรับรองที่หมายความว่ามีคนนั่งอยู่ ผมยังคาดว่าคอร์สออนไลน์ที่สร้างแบบสถาบันนี้ — บทเรียนนิ่ง ประตูตัวเลือก ไฟล์ตอนท้าย — จะน้อยลง เอเจนต์ที่อ่านและคลิกได้จะทำคอร์สพวกนั้นจบ เว้นแต่เว็บจะบอกได้ว่ามีคนอยู่ นั่นเป็นเหตุผลหนึ่งที่ข้อสอบของสถาบันนี้พูดตรง ๆ ว่าเบราว์เซอร์กันอะไรไม่ได้

แรงเดียวกันนี้ยกระดับปริมาณเนื้อหาที่คนผลิตได้ เอเจนต์ร่างเก่งอยู่แล้ว ถ้าเว็บสาธารณะจู้จี้มากขึ้นว่าใครอ่านและโพสต์ได้ ของที่ขาดคือความสนใจจากมนุษย์ที่ยอมรับผิดชอบผลลัพธ์ ผลผลิตมากขึ้น และราคาของงานที่แสดงว่ามีคนอยู่ในลูปสูงขึ้น ผมคิดว่านี่เป็นการแลกเปลี่ยนที่ดี และผมคิดว่าสื่อการสอนจำนวนมากที่ไม่เคยต้องการครูในห้องจะไม่รอดจากมัน

ไม่มีข้อใดเป็นกฎของเครื่องมือข้างต้น Turnstile คะแนนบอท และนโยบายการเก็บข้อมูล เป็นปุ่มที่เว็บเปิดได้ พวกมันไม่ได้ทำให้เว็บมีความคิดสร้างสรรค์ขึ้นเอง พวกมันแค่ทำให้ทางที่ไม่มีคนเฝ้าแพงขึ้น สิ่งที่คนสร้างในช่องที่เปิดออกคือส่วนที่ผมกำลังเดา

## สิ่งที่เว็บนี้ทำ และไม่ได้ทำ

ข้อสอบแสดงวิดเจ็ต Turnstile ได้เมื่อตั้ง \`VITE_TURNSTILE_SITE_KEY\` โทเคนไม่ถูกตรวจบนเซิร์ฟเวอร์ จนกว่า Worker จะตรวจ ค่าวิดเจ็ตเป็นที่ว่างของประตูจริง ไม่ใช่ประตูเอง การกันการคัดลอกและการเบลอเมื่อหน้าต่างเสียโฟกัสเป็นเครื่องยับยั้ง เบราว์เซอร์หยุดภาพถ่ายของจอไม่ได้ README บอกไว้ และบทความนี้ไม่ควรแสร้งเป็นอย่างอื่น

## แหล่งข้อมูล

- [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/)
- [โซลูชันบอทของ Cloudflare](https://developers.cloudflare.com/bots/)
- [Cloudflare AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/)
`,r=`---
title: "Why a Tesla could fly with an engineer like Lauren Tan"
date: 2026-10-12
summary: "A metaphor, not a biography. What changes when verification is treated as infrastructure, and what pstack actually is."
tags: pstack, engineering, verification
author: SuperChoice AI
opinion: false
---

A Tesla does not fly. This essay does not claim that one will, and it does not claim that anyone at Tesla asked it to. The title is a metaphor. Picture a heavy machine that is very good at staying on the road, and then ask a different question: what happens to a complex product when the people changing it can prove each change against the running thing, instead of arguing from a compile and a hunch?

Flight, in that picture, is not aerodynamics. It is lift that comes from instruments. A team that can close its own loop can attempt work it used to have to babysit. That is the only "flight" this piece is willing to talk about.

## She did not work at Tesla

Lauren Tan did not work at Tesla. Nothing in the public record this academy relies on says she did. We are not describing a Tesla project, a Tesla title, or an endorsement. If you remember one sentence from this post, remember that one. The car is a metaphor for a hard machine. The engineer is a real person whose public work is somewhere else.

Her GitHub profile, [github.com/poteto](https://github.com/poteto), describes her as a software engineer at xAI and a member of the React Compiler core team. The [pstack README](https://github.com/cursor/plugins/blob/main/pstack/README.md) in the Cursor plugins repository says she has worked with millions of lines of code at Meta, Netflix, and Cursor, and that she helps build and maintain React Compiler on the React core team. Those are the employment facts this post will use. It will not add others.

## What pstack is

pstack is her set of skills for doing rigorous engineering work with coding agents, published as a plugin. In Cursor you install it with \`/add-plugin pstack\`. The README is blunt about the goal: not more lines of code, but less code of higher quality. She calls the result fearless parallelism. You only earn the right to run many agents when one agent can be trusted to check its own work.

The everyday door is \`/poteto-mode\`. It matches a task to one of twenty-three playbooks (a bug, a performance trace, a feature, a prototype, an overnight run, and so on) and pulls in other skills as the steps need them. You can pin it as a custom mode with Option+Enter on a Mac or Alt+Enter on Windows, so later turns still see it. \`/setup-pstack\` chooses which models fill which roles. The skills are not tied to one model.

Two guides are worth reading beside this summary. Part 1 is [The Complete Guide to pstack](https://x.com/poteto/status/2094457600259842065). Part 2, on supervising someone smarter than you, is [here](https://x.com/poteto/status/2097732320606507506). The plugin also ships a written guide in the repository, including [Verify the result and open a PR](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/06-verify-and-ship.md).

## Verification as infrastructure

The idea she puts first is easy to say and hard to keep: an agent should be able to tell whether the task is done. If it can run the feature, read the value, and look at the evidence, it can continue until the work is actually finished. If it cannot, you remain the bottleneck, and more agents only means more unchecked diffs.

She treats that ability as infrastructure, closer to a paved road than to a clever prompt. A good verification skill is committed, shared, and maintained. Non-engineers can use the same path. The principle in the plugin is named prove-it-works: "it compiles" is not evidence.

\`/create-verification-skill\` is how a project grows that road. It interviews the repository, not a questionnaire. It works out what a person touches, how the app launches, what can drive it, and what would count as proof. It writes a project-local skill with Launch, Doctor, Drive, Evidence, and Cleanup sections, plus a feature map. Before it hands the skill over, it has to prove the skill once: launch, doctor, drive one feature, capture evidence, clean up, and confirm the evidence survived. If that proof fails, you do not use the output.

## The Feature Map

As an app grows, "click around until it works" stops fitting in a context window. The Feature Map is her answer: a small, searchable map of features written from the user's point of view. The worked example in the plugin says each feature file has four sections, in order: sub-features, how a person gets there, how to drive it with the control command, and gotchas.

She describes the map as materialized memory. The codebase is already the memory of the team's decisions. The map is a compact projection of that memory, cheap enough for an agent to read before it touches the product. \`/maintain-verification-skill\` is the upkeep. The guide suggests running it at least daily, because a map that lags the product will send agents down paths that no longer exist.

## The lever

Markdown that says "then click the button" still leaves every agent to invent a script. The principle she names Build the Lever prefers a small control CLI the skill calls instead. The traits she lists are practical: a few commands that do real work, \`--dry-run\` on anything destructive, subcommands that reveal features gradually, errors that say what to do next, and output a machine can read, such as JSON. Agents spend fewer tokens, and a reviewer can rerun the same command.

In Part 1 she also argues against using local git worktrees as the main way to run many agents. Worktrees cost disk and top out with the machine under your desk. Her recommendation is Cursor's cloud agents: a real computer, a setup that can be snapshotted, and room to parallelize once the dev environment itself is repeatable. That is her argument, from the essay. It is not a claim about cars.

## The metaphor, grounded

A car does not leave the ground because a well-known engineer is in the room. A codebase does not become trustworthy because an agent typed faster. The interesting claim, and the only one this post will make, is narrower. If a team builds verification into the daily path — a feature map, a control command, a skill that has already proved itself once — then the work of changing a hard product starts to look less like hoping and more like flying on instruments.

Lauren Tan's public work is at xAI, on React Compiler, and, by the pstack README, through Meta, Netflix, and Cursor. She did not work at Tesla. The Tesla in the title stays on the road. The lift, if there is any, belongs to the instruments.

## Sources

- [Lauren Tan on GitHub](https://github.com/poteto)
- [pstack README](https://github.com/cursor/plugins/blob/main/pstack/README.md)
- [pstack in the Cursor plugins repository](https://github.com/cursor/plugins/tree/main/pstack)
- [Verify and ship](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/06-verify-and-ship.md)
- [Feature map example](https://github.com/cursor/plugins/blob/main/pstack/skills/create-verification-skill/references/feature-map-example/README.md)
- [The Complete Guide to pstack, Part 1](https://x.com/poteto/status/2094457600259842065)
- [The Complete Guide to pstack, Part 2](https://x.com/poteto/status/2097732320606507506)
`,i=`---
title: "ทำไม Tesla ถึงบินได้ ถ้ามีวิศวกรแบบ Lauren Tan"
date: 2026-10-12
summary: "นี่คืออุปมา ไม่ใช่ประวัติบุคคล อะไรเปลี่ยนไปเมื่อมองการตรวจงานเป็นโครงสร้างพื้นฐาน และ pstack คืออะไรกันแน่"
tags: pstack, engineering, verification
author: SuperChoice AI
opinion: false
---

Tesla ไม่ได้บิน บทความนี้ไม่ได้อ้างว่ารถคันหนึ่งจะบิน และไม่ได้อ้างว่าใครที่ Tesla ขอให้มันบิน ชื่อเรื่องเป็นอุปมา ภาพคือเครื่องจักรหนักที่เก่งเรื่องอยู่บนถนน แล้วคำถามอีกข้อคือ อะไรเกิดขึ้นกับผลิตภัณฑ์ที่ซับซ้อน เมื่อคนที่แก้มันพิสูจน์การเปลี่ยนแปลงแต่ละครั้งกับของที่รันอยู่ได้ แทนการเถียงจากผลคอมไพล์กับความรู้สึก

คำว่าบินในภาพนี้ไม่ใช่อากาศพลศาสตร์ มันคือแรงยกที่มาจากเครื่องวัด ทีมที่ปิดลูปของตัวเองได้จะลองงานที่เคยต้องนั่งเฝ้า นั่นคือ "การบิน" เดียวที่บทความนี้ยอมพูดถึง

## เธอไม่ได้ทำงานที่ Tesla

Lauren Tan ไม่ได้ทำงานที่ Tesla ไม่มีบันทึกสาธารณะที่สถาบันนี้อ้างอิงบอกว่าเธอทำ เราไม่ได้กำลังเล่าโครงการของ Tesla ตำแหน่งที่ Tesla หรือการรับรองใด ๆ ถ้าจะจำประโยคเดียวจากบทความนี้ ให้จำประโยคนั้น รถเป็นอุปมาของเครื่องจักรที่ยาก ส่วนวิศวกรเป็นคนจริงที่งานสาธารณะอยู่ที่อื่น

โปรไฟล์ GitHub ของเธอที่ [github.com/poteto](https://github.com/poteto) บรรยายว่าเธอเป็นซอฟต์แวร์เอนจิเนียร์ที่ xAI และอยู่ในทีมแกน React Compiler [README ของ pstack](https://github.com/cursor/plugins/blob/main/pstack/README.md) ในรีโพซิทอรีปลั๊กอินของ Cursor บอกว่าเธอทำงานกับโค้ดหลายล้านบรรทัดที่ Meta, Netflix และ Cursor และช่วยสร้างกับดูแล React Compiler ในทีมแกน React นี่คือข้อเท็จจริงเรื่องงานที่บทความนี้จะใช้ มันจะไม่เติมข้ออื่น

## pstack คืออะไร

pstack คือชุดสกิลของเธอสำหรับทำงานวิศวกรรมอย่างเข้มงวดกับเอเจนต์เขียนโค้ด เผยแพร่เป็นปลั๊กอิน บน Cursor ติดตั้งด้วย \`/add-plugin pstack\` README พูดตรง ๆ เรื่องเป้าหมาย: ไม่ใช่โค้ดมากขึ้น แต่เป็นโค้ดน้อยลงและคุณภาพสูงขึ้น เธอเรียกผลลัพธ์ว่าความขนานที่ไม่ต้องกลัว คุณได้สิทธิ์รันเอเจนต์หลายตัวก็ต่อเมื่อเอเจนต์ตัวหนึ่งถูกไว้ใจให้ตรวจงานของตัวเองได้

ประตูที่ใช้ทุกวันคือ \`/poteto-mode\` มันจับงานเข้ากับหนึ่งในยี่สิบสาม playbook (บั๊ก ร่องรอยประสิทธิภาพ ฟีเจอร์ ต้นแบบ งานข้ามคืน และอื่น ๆ) แล้วดึงสกิลอื่นตามที่ขั้นตอนต้องการ ปักมันเป็นโหมดกำหนดเองได้ด้วย Option+Enter บน Mac หรือ Alt+Enter บน Windows เพื่อให้เทิร์นถัดไปยังเห็นมัน \`/setup-pstack\` เลือกโมเดลของแต่ละบทบาท สกิลไม่ได้ผูกกับโมเดลเดียว

มีคู่มือสองชิ้นที่ควรอ่านคู่กับบทสรุปนี้ ภาค 1 คือ [The Complete Guide to pstack](https://x.com/poteto/status/2094457600259842065) ภาค 2 เรื่องการกำกับคนที่ฉลาดกว่าคุณอยู่ [ที่นี่](https://x.com/poteto/status/2097732320606507506) ปลั๊กอินยังมีคู่มือในรีโพ รวมถึง [Verify the result and open a PR](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/06-verify-and-ship.md)

## การตรวจงานในฐานะโครงสร้างพื้นฐาน

ความคิดที่เธอวางไว้ต้น ๆ พูดง่ายแต่รักษายาก: เอเจนต์ควรบอกได้ว่างานเสร็จหรือยัง ถ้ารันฟีเจอร์ อ่านค่า และดูหลักฐานได้ มันจะไปต่อจนงานเสร็จจริง ถ้าทำไม่ได้ คุณยังเป็นคอขวด และเอเจนต์ที่มากขึ้นหมายถึงดิฟฟ์ที่ยังไม่ถูกตรวจมากขึ้น

เธอมองความสามารถนั้นเป็นโครงสร้างพื้นฐาน ใกล้กับถนนที่ราดยางมากกว่าพรอมต์ที่ฉลาด สกิลตรวจงานที่ดีถูกคอมมิต ถูกแชร์ และถูกบำรุง คนที่ไม่ใช่วิศวกรใช้เส้นทางเดียวกันได้ หลักในปลั๊กอินชื่อ prove-it-works: "คอมไพล์ผ่าน" ไม่ใช่หลักฐาน

\`/create-verification-skill\` คือวิธีที่โปรเจกต์สร้างถนนนั้น มันสัมภาษณ์รีโพซิทอรี ไม่ใช่แบบสอบถาม มันหาว่าคนแตะอะไร แอปเริ่มอย่างไร อะไรขับมันได้ และอะไรนับเป็นหลักฐาน มันเขียนสกิลในโปรเจกต์ที่มีหัวข้อ Launch, Doctor, Drive, Evidence และ Cleanup พร้อม feature map ก่อนส่งมอบ มันต้องพิสูจน์สกิลหนึ่งรอบ: เปิดแอป ตรวจสุขภาพ ขับหนึ่งฟีเจอร์ เก็บหลักฐาน เก็บกวาด แล้วยืนยันว่าหลักฐานยังอยู่ ถ้าพิสูจน์ไม่ผ่าน อย่าใช้ผลลัพธ์นั้น

## Feature Map

เมื่อแอปโต "คลิกไปเรื่อย ๆ จนใช้ได้" ไม่พอดีหน้าต่างบริบทอีกต่อไป Feature Map คือคำตอบของเธอ: แผนที่ฟีเจอร์เล็ก ๆ ที่ค้นได้ เขียนจากมุมผู้ใช้ ตัวอย่างในปลั๊กอินบอกว่าไฟล์ฟีเจอร์มีสี่ส่วนตามลำดับ: ฟีเจอร์ย่อย วิธีที่คนไปถึง วิธีขับด้วยคำสั่งควบคุม และกับดัก

เธอบรรยายแผนที่ว่าเป็นความจำที่ทำให้เป็นรูปธรรม โค้ดเบสคือความจำของการตัดสินใจของทีมอยู่แล้ว แผนที่คือภาพย่อของความจำนั้น ถูกพอที่เอเจนต์จะอ่านก่อนแตะผลิตภัณฑ์ \`/maintain-verification-skill\` คืองานบำรุง คู่มือแนะนำให้รันอย่างน้อยทุกวัน เพราะแผนที่ที่ตามผลิตภัณฑ์ไม่ทันจะส่งเอเจนต์ไปทางที่ไม่มีอยู่แล้ว

## คันโยก

มาร์กดาวน์ที่บอกว่า "แล้วคลิกปุ่ม" ยังปล่อยให้ทุกเอเจนต์คิดสคริปต์เอง หลักที่เธอชื่อ Build the Lever เลือก CLI ควบคุมเล็ก ๆ ที่สกิลเรียกแทน คุณสมบัติที่เธอระบุใช้ได้จริง: คำสั่งไม่กี่คำที่ทำงานจริง \`--dry-run\` ในสิ่งที่ทำลายข้อมูล คำสั่งย่อยที่ค่อย ๆ เปิดฟีเจอร์ ข้อผิดพลาดที่บอกว่าควรทำอะไรต่อ และผลลัพธ์ที่เครื่องอ่านได้เช่น JSON เอเจนต์ใช้โทเคนน้อยลง และผู้ตรวจรันคำสั่งเดิมซ้ำได้

ในภาค 1 เธอยังเถียงกับการใช้ git worktree บนเครื่องเป็นวิธีหลักในการรันเอเจนต์จำนวนมาก worktree กินดิสก์และชนเพดานที่เครื่องใต้โต๊ะ คำแนะนำของเธอคือ cloud agent ของ Cursor: คอมพิวเตอร์จริง การตั้งค่าที่สแนปช็อตได้ และที่ว่างให้ขนานเมื่องานพัฒนาเองทำซ้ำได้ นั่นคือข้อโต้แย้งของเธอจากบทความ ไม่ใช่ข้ออ้างเรื่องรถ

## อุปมาที่วางบนพื้น

รถไม่ลอยเพราะวิศวกรที่มีชื่ออยู่ในห้อง โค้ดเบสไม่น่าเชื่อถือขึ้นเพราะเอเจนต์พิมพ์เร็วขึ้น ข้ออ้างที่น่าสนใจ และข้อเดียวที่บทความนี้จะทำ มีขอบเขตแคบกว่านั้น ถ้าทีมสร้างการตรวจงานไว้ในเส้นทางประจำวัน — feature map, คำสั่งควบคุม, สกิลที่พิสูจน์ตัวเองแล้วหนึ่งรอบ — งานเปลี่ยนผลิตภัณฑ์ที่ยากจะดูเหมือนการบินด้วยเครื่องวัดมากขึ้น และเหมือนการหวังน้อยลง

งานสาธารณะของ Lauren Tan อยู่ที่ xAI, React Compiler และตาม README ของ pstack ผ่าน Meta, Netflix และ Cursor เธอไม่ได้ทำงานที่ Tesla Tesla ในชื่อเรื่องยังอยู่บนถนน แรงยก ถ้ามี อยู่ที่เครื่องวัด

## แหล่งข้อมูล

- [Lauren Tan บน GitHub](https://github.com/poteto)
- [README ของ pstack](https://github.com/cursor/plugins/blob/main/pstack/README.md)
- [pstack ในรีโพซิทอรีปลั๊กอินของ Cursor](https://github.com/cursor/plugins/tree/main/pstack)
- [Verify and ship](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/06-verify-and-ship.md)
- [ตัวอย่าง feature map](https://github.com/cursor/plugins/blob/main/pstack/skills/create-verification-skill/references/feature-map-example/README.md)
- [The Complete Guide to pstack ภาค 1](https://x.com/poteto/status/2094457600259842065)
- [The Complete Guide to pstack ภาค 2](https://x.com/poteto/status/2097732320606507506)
`,a=`---
title: "Verification is the infrastructure"
summary: "What it means for an agent to check its own work, and how a Feature Map plus a control CLI make that check repeatable."
order: 1
minutes: 14
source: "https://x.com/poteto/status/2094457600259842065"
sourceLabel: "The Complete Guide to pstack, Part 1"
---

This lesson is a community summary by SuperChoice AI. It is not affiliated with or endorsed by Cursor, xAI, or Lauren Tan. The original essay is hers: [Part 1](https://x.com/poteto/status/2094457600259842065). When this course was written, that page returned HTTP 403, so the lesson is original prose drawn from the pstack repository and from public mirrors of the essay. It is not a transcript. Read hers when you can.

In the essay she writes that this way of working let her land on the order of 2,000 pull requests in a month. That figure is her report. This course did not audit it. What the course will ask you to remember is the mechanism, not the number.

## Close the loop

Verification, in this course, means the agent can tell whether the task is done by checking the real artifact. It runs the feature, reads the value, looks at the screenshot or the trace, and continues until the check passes. If it cannot do that, you are still the bottleneck. More agents then means more work you have to review by hand.

She treats a good verification skill as infrastructure. A paved road amplifies everyone who uses it, including people who do not write the code. A clever prompt that lives in one chat does not. The plugin states the same idea as a principle, prove-it-works: do not declare success because the project compiled or because the reply sounded sure.

## Build the skill from the repo

\`/create-verification-skill\` interviews the repository. It works out what a user touches, how the app starts, what can drive it (an existing harness if one exists, otherwise a browser, a terminal, or plain HTTP), and what evidence would prove a behavior. It asks you only what the code cannot answer.

The skill it writes is agent-facing. The sections to remember are Launch, Doctor, Drive, Evidence, and Cleanup, plus a feature map under a features directory. Before the handoff, the generator has to prove the skill once: launch, run the doctor check, drive one feature, capture evidence, clean up, and confirm the evidence is still there. If that rehearsal fails, do not use the output.

She also ships Dr Eggbot with pstack, a bot for making bots. One path she describes is to ask that bot for an engineer bot, then ask the engineer bot to run \`/create-verification-skill\` and to schedule \`/maintain-verification-skill\`. You do not have to use that path. The command itself is the part this exam cares about.

## The Feature Map

Agents get lost once the product has more doors than the prompt can list. The Feature Map is a compact index written from the user's side. The worked example in the plugin is strict about shape. Each feature file opens with a title and a paragraph of user-visible behavior, then exactly four H2 sections:

- Sub-features, short ids with one line each
- How to get to it (user POV), every entry point a person has
- Driving it with the control command, preconditions first, then a user action paired with an exact command and an observable result
- Gotchas, the traps that waste a run

Keep implementation details out. The map names paths, handles, required state, commands, and proof.

She calls this materialized memory. Chat memory and vector stores go stale in ways that are hard to see. The codebase is already the record of what the team decided. The map is a short projection of that record, small enough to spend tokens on. Because it lives in the skill, every contributor shares it.

\`/maintain-verification-skill\` is the upkeep. Run it at least daily. The maintenance skill reads each feature from source, drives each mapped feature once, and ends in one of three outcomes: clean, one pull request of corrections inside the skill directory, or blocked. It does not edit product code to hide a regression. If the live pass finds a product bug, it reports the bug.

## The control CLI

"Build the lever" means giving the agent a tool instead of a paragraph. For verification, the tool is a small CLI. Agents stop rewriting throwaway click scripts, and every run is the same run. The traits she wants:

- A few commands that each do real work
- \`--dry-run\` on anything destructive
- Subcommands, so the surface appears gradually
- Errors that say what to do instead
- Machine-readable output, such as JSON

Spend time making that CLI boring and correct before you add cleverness. Also make the dev environment repeatable: seeded data, test users, one command that brings the stack up the same way. A verification skill that depends on a laptop in a particular mood is not infrastructure.

## Where the agents run

After a few pull requests land this way, the temptation is to parallelize with local git worktrees. Her Part 1 argument is to skip that as the main plan. Worktrees consume disk and top out with the machine you are sitting at. Cursor cloud agents run on a remote computer that can install dependencies, start the app, and record video. The first environment build can be snapshotted so later runs start fast. Parallelism is a consequence of verification, not a substitute for it.

## How you invoke it

Start the task with \`/poteto-mode\`, and name the verification skill when you want a specific kind of proof. A feature prompt asks for a video and screenshots. A bug prompt asks the agent to reproduce on the main branch first, then fix, then show the video. A performance prompt asks for a trace of the status quo before any fix, then a check that the win is real.

In Cursor, picking the skill from the slash menu and pressing Option+Enter (Alt+Enter on Windows) pins it as a custom mode. Plain Enter attaches it to one message only.

Install, from the README, is \`/add-plugin pstack\` in Cursor.

## What the exam will assume you can say

You should be able to say what verification is for, name the sections of the generated skill, name the four feature-file headings, list the CLI traits, and distinguish a Feature Map from a sitemap or a vector store. You should also be able to say, without hedging, that Lauren Tan's public profile is xAI and React Compiler, that the README describes Meta, Netflix, and Cursor, and that she did not work at Tesla.
`,o=`---
title: "การตรวจงานคือโครงสร้างพื้นฐาน"
summary: "การที่เอเจนต์ตรวจงานตัวเองหมายถึงอะไร และ Feature Map กับ CLI ควบคุมทำให้การตรวจนั้นทำซ้ำได้อย่างไร"
order: 1
minutes: 14
source: "https://x.com/poteto/status/2094457600259842065"
sourceLabel: "The Complete Guide to pstack ภาค 1"
---

บทเรียนนี้เป็นบทสรุปชุมชนโดย SuperChoice AI ไม่ได้เกี่ยวข้องหรือได้รับการรับรองจาก Cursor, xAI หรือ Lauren Tan เรียงความต้นฉบับเป็นของเธอ: [ภาค 1](https://x.com/poteto/status/2094457600259842065) ตอนเขียนคอร์สนี้ หน้านั้นตอบ HTTP 403 ดังนั้นบทเรียนจึงเป็นร้อยแก้วต้นฉบับจากรีโพซิทอรี pstack และจากสำเนาสาธารณะของเรียงความ มันไม่ใช่ถอดความ อ่านของเธอเมื่อเข้าได้

ในเรียงความเธอเขียนว่าวิธีทำงานนี้ทำให้เธอลงพูลรีเควสต์ในระดับ 2,000 รายการในหนึ่งเดือน ตัวเลขนั้นเป็นรายงานของเธอ คอร์สนี้ไม่ได้ตรวจสอบ มัน สิ่งที่คอร์สจะขอให้จำคือกลไก ไม่ใช่ตัวเลข

## ปิดลูป

verification ในคอร์สนี้หมายถึงเอเจนต์บอกได้ว่างานเสร็จหรือยังโดยตรวจงานจริง มันรันฟีเจอร์ อ่านค่า ดูภาพหน้าจอหรือร่องรอย แล้วไปต่อจนกว่าการตรวจจะผ่าน ถ้าทำไม่ได้ คุณยังเป็นคอขวด เอเจนต์ที่มากขึ้นจึงหมายถึงงานที่คุณต้องรีวิวด้วยมือมากขึ้น

เธอมอง verification skill ที่ดีเป็นโครงสร้างพื้นฐาน ถนนที่ราดแล้วขยายทุกคนที่ใช้ รวมถึงคนที่ไม่ได้เขียนโค้ด พรอมต์ฉลาดที่อยู่ในแชทเดียวไม่ทำอย่างนั้น ปลั๊กอินกล่าวความคิดเดียวกันเป็นหลัก prove-it-works: อย่าประกาศความสำเร็จเพราะโปรเจกต์คอมไพล์ได้ หรือเพราะคำตอบฟังดูมั่นใจ

## สร้างสกิลจากรีโพ

\`/create-verification-skill\` สัมภาษณ์รีโพซิทอรี มันหาว่าผู้ใช้แตะอะไร แอปเริ่มอย่างไร อะไรขับมันได้ (สายรัดที่มีอยู่แล้ว ไม่งั้นก็เบราว์เซอร์ เทอร์มินัล หรือ HTTP ธรรมดา) และหลักฐานแบบใดจะพิสูจน์พฤติกรรม มันถามคุณเฉพาะสิ่งที่โค้ดตอบไม่ได้

สกิลที่มันเขียนมีผู้อ่านเป็นเอเจนต์ ส่วนที่ต้องจำคือ Launch, Doctor, Drive, Evidence และ Cleanup พร้อม feature map ในไดเรกทอรี features ก่อนส่งมอบ ตัวสร้างต้องพิสูจน์สกิลหนึ่งรอบ: เปิดแอป รันการตรวจสุขภาพ ขับหนึ่งฟีเจอร์ เก็บหลักฐาน เก็บกวาด แล้วยืนยันว่าหลักฐานยังอยู่ ถ้าการซ้อมนั้นล้มเหลว อย่าใช้ผลลัพธ์

เธอยังส่ง Dr Eggbot มากับ pstack เป็นบอทสำหรับสร้างบอท ทางหนึ่งที่เธออธิบายคือขอให้บอทนั้นสร้างบอทวิศวกร แล้วให้บอทวิศวกรรัน \`/create-verification-skill\` และจัดตาราง \`/maintain-verification-skill\` คุณไม่จำเป็นต้องใช้ทางนั้น คำสั่งเองคือส่วนที่ข้อสอบสนใจ

## Feature Map

เอเจนต์หลงเมื่อผลิตภัณฑ์มีประตูมากกว่าที่พรอมต์จะไล่ได้ Feature Map คือดัชนีกะทัดรัดที่เขียนจากฝั่งผู้ใช้ ตัวอย่างในปลั๊กอินเข้มงวดเรื่องรูปทรง ไฟล์ฟีเจอร์เปิดด้วยชื่อเรื่องและย่อหน้าของพฤติกรรมที่ผู้ใช้เห็น แล้วตามด้วย H2 สี่ส่วนพอดี

- Sub-features รหัสสั้นพร้อมหนึ่งบรรทัด
- How to get to it (user POV) ทุกทางเข้าที่คนมี
- Driving it with คำสั่งควบคุม เงื่อนไขก่อน แล้วคู่การกระทำของผู้ใช้กับคำสั่งที่ตรงตัวและผลที่สังเกตได้
- Gotchas กับดักที่ทำให้การรันเสียเปล่า

อย่าใส่รายละเอียดการอิมพลีเมนต์ แผนที่ระบุทาง ที่จับ สถานะที่ต้องมี คำสั่ง และหลักฐาน

เธอเรียกสิ่งนี้ว่าความจำที่ทำให้เป็นรูปธรรม ความจำในแชทและที่เก็บเวกเตอร์เก่าในแบบที่มองยาก โค้ดเบสคือบันทึกของสิ่งที่ทีมตัดสินไปแล้ว แผนที่คือภาพย่อของบันทึกนั้น เล็กพอที่จะใช้โทเคน เพราะมันอยู่ในสกิล ผู้ร่วมทำทุกคนใช้ร่วมกัน

\`/maintain-verification-skill\` คืองานบำรุง รันอย่างน้อยทุกวัน สกิลบำรุงอ่านแต่ละฟีเจอร์จากซอร์ส ขับแต่ละฟีเจอร์ที่ถูกทำแผนที่หนึ่งครั้ง แล้วจบด้วยหนึ่งในสามผล: สะอาด พูลรีเควสต์เดียวของการแก้ไขในไดเรกทอรีสกิล หรือถูกบล็อก มันไม่แก้โค้ดผลิตภัณฑ์เพื่อซ่อนการถดถอย ถ้าการขับสดเจอบั๊กของผลิตภัณฑ์ มันรายงานบั๊ก

## CLI ควบคุม

"สร้างคันโยก" หมายถึงให้เครื่องมือแก่เอเจนต์แทนย่อหน้า สำหรับการตรวจงาน เครื่องมือคือ CLI เล็ก ๆ เอเจนต์เลิกเขียนสคริปต์คลิกที่ใช้แล้วทิ้ง และการรันทุกครั้งเป็นการรันเดียวกัน คุณสมบัติที่เธอต้องการ:

- คำสั่งไม่กี่คำที่แต่ละคำทำงานจริง
- \`--dry-run\` ในสิ่งที่ทำลายข้อมูล
- คำสั่งย่อย เพื่อให้พื้นผิวค่อย ๆ ปรากฏ
- ข้อผิดพลาดที่บอกว่าควรทำอะไรแทน
- ผลลัพธ์ที่เครื่องอ่านได้ เช่น JSON

ใช้เวลาทำให้ CLI นั้นน่าเบื่อและถูกต้องก่อนเพิ่มความฉลาด และทำให้สภาพแวดล้อมพัฒนาทำซ้ำได้: ข้อมูลตั้งต้น ผู้ใช้ทดสอบ คำสั่งเดียวที่ยกสแตกขึ้นแบบเดิม สกิลตรวจงานที่ขึ้นกับอารมณ์ของแล็ปท็อปไม่ใช่โครงสร้างพื้นฐาน

## เอเจนต์รันที่ไหน

หลังจากพูลรีเควสต์สองสามรายการลงด้วยวิธีนี้ สิ่งล่อใจคือการขนานด้วย git worktree บนเครื่อง ข้อโต้แย้งภาค 1 ของเธอคืออย่าใช้ทางนั้นเป็นแผนหลัก worktree กินดิสก์และชนเพดานที่เครื่องที่คุณนั่งอยู่ cloud agent ของ Cursor รันบนคอมพิวเตอร์ระยะไกลที่ติดตั้งดีเพนเดนซี เปิดแอป และบันทึกวิดีโอได้ การสร้างสภาพแวดล้อมครั้งแรกสแนปช็อตได้เพื่อให้รันถัดไปเริ่มเร็ว ความขนานเป็นผลของการตรวจงาน ไม่ใช่สิ่งที่ใช้แทนมัน

## เรียกใช้อย่างไร

เริ่มงานด้วย \`/poteto-mode\` และระบุ verification skill เมื่อคุณต้องการหลักฐานแบบเฉพาะ พรอมต์ฟีเจอร์ขอวิดีโอกับภาพหน้าจอ พรอมต์บั๊กขอให้เอเจนต์ทำซ้ำบนสาขาหลักก่อน แล้วแก้ แล้วโชว์วิดีโอ พรอมต์ประสิทธิภาพขอร่องรอยของสภาพเดิมก่อนแก้ใด ๆ แล้วตรวจว่าชัยชนะเป็นจริง

บน Cursor การเลือกสกิลจากเมนูสแลชแล้วกด Option+Enter (Alt+Enter บน Windows) ปักมันเป็นโหมดกำหนดเอง การกด Enter ธรรมดาแนบมันกับข้อความเดียว

การติดตั้งตาม README คือ \`/add-plugin pstack\` บน Cursor

## สิ่งที่ข้อสอบจะถือว่าคุณพูดได้

คุณควรพูดได้ว่า verification มีไว้ทำอะไร บอกชื่อส่วนของสกิลที่ถูกสร้าง บอกชื่อหัวข้อสี่ส่วนของไฟล์ฟีเจอร์ บอกคุณสมบัติของ CLI และแยก Feature Map ออกจากแผนผังเว็บหรือที่เก็บเวกเตอร์ คุณควรพูดได้โดยไม่เลี่ยงว่าโปรไฟล์สาธารณะของ Lauren Tan คือ xAI และ React Compiler ว่า README เล่า Meta, Netflix และ Cursor และว่าเธอไม่ได้ทำงานที่ Tesla
`,s=`---
title: "Supervising someone smarter than you"
summary: "How to aim a capable agent without micromanaging it: restate, teach, prototype, and throw away a design the evidence rejects."
order: 2
minutes: 16
source: "https://x.com/poteto/status/2097732320606507506"
sourceLabel: "The Complete Guide to pstack, Part 2"
---

This lesson is a community summary by SuperChoice AI. It is not affiliated with or endorsed by Cursor, xAI, or Lauren Tan. The original essay is hers: [Part 2](https://x.com/poteto/status/2097732320606507506). When this course was written, that page returned HTTP 403, so what follows is original prose from the pstack docs and from public mirrors of the essay. It is not a transcript.

Part 1 argued that nothing else matters if the agent cannot check its own work. Part 2 asks the next question: once it can, how do you decide what it should build? Her title for that problem is the art of supervising someone smarter than you, on a codebase no single person still holds in their head.

## Two ways capable models still fail

She names two failure modes she keeps seeing. The model does not understand the intent, because the ask was thin or badly put. Or it does not have enough context to do the work correctly. The two are related. Working well with an agent is mostly the work of putting high-quality context in the window. You can get code that runs without that work. She finds the result better when the context is doing part of the job.

## Say it back

Older models invited micromanagement. Current ones can write the code better than the person prompting, which creates a different problem: you need to say what outcome you want without painting the only path you happen to see.

One technique she uses is the indirect prompt. Instead of stating the bug, she asks the agent to read the thread and restate the underlying issue in plain words before it edits anything. A prompt in that shape, under \`/poteto-mode\`, does three things. It forces a noisy conversation into a problem statement. It lets you catch a fixation on a side issue before any code exists. And it avoids leading the agent with your own hypothesis, which might be wrong or might be smaller than the fix it would have found.

Asking to have the work explained back is also how you keep your own model of the system current. That is the job of \`/teach\`. Under the hood, the essay says, \`/teach\` calls \`/how\` and \`/why\`.

\`/how\` traces how a subsystem actually runs. If the area spans many directories or services, it fans out to faster models. \`/why\` looks for motive. Code says what happens. It rarely says why someone wrote it that way. \`/why\` queries history in parallel: git and review comments, tickets, design docs, chat, monitors, error trackers, and analytics, whatever of those the environment can reach. The research helps you, and it helps the agent, which otherwise states mechanisms it has not read.

\`/recall\` is the piece for work that spans chats. Past transcripts are context you already paid for. A fresh agent can be handed a tight brief of yesterday's virtualization work, then the new bug report, instead of starting from zero.

## Work backward from the reader

She is skeptical of plan modes that specify the implementation and skip everything else. The README jokes that she does not believe in planning. The essay's correction is that she does plan, through code.

For shared libraries she favors README-driven development: write the tutorial a caller would follow, then build backward to that document. When she tried this for an internal client framework, the first README was painful because it mixed a tutorial, a how-to, an architecture essay, and an API reference, in mannered prose. \`/technical-writing\` is the knife she sharpened first. It uses Diátaxis to keep four modes apart:

- Tutorial: a newcomer builds something visible
- How-to: an experienced person solves one real task
- Reference: dry, complete description of the machinery
- Explanation: the tradeoffs and the background

\`/unslop\` is part of that pass so the document stays readable. A plan written this way is also a target the agent can check itself against.

## Do not take the first design

Two planning mistakes show up constantly. Accepting the first design the agent returns. And overcooking an abstract plan that has no evidence under it. When humans wrote design docs, several rounds were normal. Agents make it easy to skip the rounds and also easy to replace them with a longer document that still has not touched the system.

Playbooks in pstack are not separate skills. They are reference files inside \`/poteto-mode\`, loaded when the task matches, partly so unused workflows do not spend tokens. The README lists twenty-three. You usually do not name them. You say \`/poteto-mode\` and describe the work.

The prototyping playbook is her favorite form of planning. Ask for a few options, and ask the verification skill to drive them and bring back screenshots or timings. For a visual change, the variants can sit behind a switcher in the app or in a scratch directory. The point is empirical: the agent answers its own open questions by running something, and it has room to surprise you.

\`/architect\` is the heavier loop, for a boundary other code will depend on. The phases in the essay:

- Ground the problem with \`/how\` and \`/why\`
- Sketch: independent runners, often across model families, each draft a call-site, the core types, the public signatures, and a short rationale, then screen the draft for shallow interfaces and known design failures
- Cross-judge with a different model than the one that sketched
- Implement against the sketch, and surface it if a function suddenly needs state the sketch did not have
- Scrap the design when the evidence says it is wrong

The empirical tells she names: the same workaround appearing at unrelated call sites, or types that need escape hatches such as \`any\` or forced casts. Those are signs to start over, not to add another hatch.

She does not bother adversarially reviewing an abstract plan. Agents invent theoretical risks for that kind of document. Let open questions get answered by a prototype and a verification run.

## A plan, after the design is real

When she does want a written plan, it comes after a design she believes, via the multi-phase planning playbook: \`/poteto-mode\` and a request to turn the design into a plan. Every item is built around proof. The playbook tells the agent that tests alone are not verification. The code has to have been run. A script checks the plan's structure. Each pull request stays small. For a very large effort she might commit the plan temporarily so other agents can see it, then delete it when the work is done. She does not keep plans around as permanent docs.

Most days the interface is shorter than all of the above. A thread that already has the context gets \`/poteto-mode do it\`, or a request to reproduce with the verification skill and to show a video if it reproduces on the main branch. The other skills fire because the mode routes to them.

## What the exam will assume you can say

You should be able to name the two failure modes, explain why a restatement comes before a patch, say what \`/teach\`, \`/how\`, \`/why\`, and \`/recall\` are for, list the four Diátaxis modes, and describe prototyping and \`/architect\` as planning done in code. You should also be able to say that babysitting a pull request stops at merge-ready, and that shipping is the separate decision to land a stack that a fresh agent has verified.
`,c=`---
title: "ศิลปะของการกำกับคนที่ฉลาดกว่าคุณ"
summary: "วิธีเล็งเอเจนต์ที่เก่งโดยไม่จุกจิก: ให้เล่ากลับ สอน สร้างต้นแบบ และทิ้งแบบที่หลักฐานไม่รับ"
order: 2
minutes: 16
source: "https://x.com/poteto/status/2097732320606507506"
sourceLabel: "The Complete Guide to pstack ภาค 2"
---

บทเรียนนี้เป็นบทสรุปชุมชนโดย SuperChoice AI ไม่ได้เกี่ยวข้องหรือได้รับการรับรองจาก Cursor, xAI หรือ Lauren Tan เรียงความต้นฉบับเป็นของเธอ: [ภาค 2](https://x.com/poteto/status/2097732320606507506) ตอนเขียนคอร์สนี้ หน้านั้นตอบ HTTP 403 ดังนั้นสิ่งที่ตามมาเป็นร้อยแก้วต้นฉบับจากเอกสาร pstack และจากสำเนาสาธารณะของเรียงความ มันไม่ใช่ถอดความ

ภาค 1 เถียงว่าไม่มีอะไรสำคัญถ้าเอเจนต์ตรวจงานตัวเองไม่ได้ ภาค 2 ถามคำถามถัดไป: เมื่อมันทำได้แล้ว คุณตัดสินว่ามันควรสร้างอะไรอย่างไร ชื่อที่เธอให้ปัญหานั้นคือศิลปะของการกำกับคนที่ฉลาดกว่าคุณ บนโค้ดเบสที่ไม่มีคนคนเดียวอุ้มไว้ในหัวได้อีกแล้ว

## สองทางที่โมเดลเก่งแล้วยังพลาด

เธอระบุความล้มเหลวสองแบบที่เธอเจอบ่อย โมเดลไม่เข้าใจเจตนา เพราะคำสั่งบางหรือใส่มาไม่ดี หรือมันมีบริบทไม่พอให้ทำงานได้ถูกต้อง ทั้งสองเกี่ยวกัน การทำงานกับเอเจนต์ให้ดีคืองานใส่บริบทคุณภาพสูงเข้าหน้าต่างเป็นส่วนใหญ่ คุณได้โค้ดที่รันโดยไม่มีงานนั้นก็ได้ เธอพบว่าผลดีขึ้นเมื่อบริบทช่วยทำงานส่วนหนึ่ง

## พูดกลับ

โมเดลรุ่นเก่าชวนให้จุกจิก รุ่นปัจจุบันเขียนโค้ดได้ดีกว่าคนสั่ง ซึ่งสร้างปัญหาคนละแบบ: คุณต้องบอกผลลัพธ์ที่ต้องการโดยไม่ระบายทางเดียวที่คุณบังเอิญเห็น

เทคนิคหนึ่งที่เธอใช้คือพรอมต์อ้อม แทนการบอกบั๊ก เธอให้เอเจนต์อ่านเธรดแล้วเล่าปัญหาข้างใต้ด้วยคำธรรมดาก่อนแก้ใด ๆ พรอมต์รูปนั้นใต้ \`/poteto-mode\` ทำสามอย่าง มันบังคับบทสนทนาที่รกให้เป็นประโยคปัญหา มันให้คุณจับการยึดประเด็นข้างเคียงก่อนมีโค้ด และมันเลี่ยงการนำเอเจนต์ด้วยสมมติฐานของคุณ ซึ่งอาจผิดหรืออาจเล็กกว่าทางแก้ที่มันจะเจอ

การขอให้มีคนอธิบายงานกลับมาเป็นวิธีรักษาแบบจำลองระบบของคุณให้ทันด้วย นั่นคืองานของ \`/teach\` ใต้ฝากระโปรง เรียงความบอกว่า \`/teach\` เรียก \`/how\` และ \`/why\`

\`/how\` ตามว่าระบบย่อยรันจริงอย่างไร ถ้าพื้นที่ครอบหลายไดเรกทอรีหรือบริการ มันกระจายไปโมเดลที่เร็วกว่า \`/why\` หาแรงจูงใจ โค้ดบอกว่าเกิดอะไร มันไม่ค่อยบอกว่าทำไมคนเขียนแบบนั้น \`/why\` ค้นประวัติขนานกัน: git กับความเห็นรีวิว ทิกเก็ต เอกสารออกแบบ แชท มอนิเตอร์ ตัวตามข้อผิดพลาด และการวิเคราะห์ เท่าที่สภาพแวดล้อมไปถึง งานค้นช่วยคุณ และช่วยเอเจนต์ ซึ่งไม่งั้นจะกล่าวกลไกที่มันยังไม่ได้อ่าน

\`/recall\` คือชิ้นสำหรับงานที่ข้ามแชท ทรานสคริปต์เก่าคือบริบทที่คุณจ่ายไปแล้ว เอเจนต์ใหม่รับบทสรุปแน่นของงานเวอร์ชวลไลเซชันเมื่อวาน แล้วตามด้วยรายงานบั๊กใหม่ แทนการเริ่มจากศูนย์

## ทำงานย้อนจากผู้อ่าน

เธอสงสัยโหมดแผนที่ระบุการอิมพลีเมนต์และข้ามอย่างอื่น README ล้อว่าเธอไม่เชื่อในการวางแผน ข้อแก้ในเรียงความคือเธอวางแผน ผ่านโค้ด

สำหรับไลบรารีที่ใช้ร่วม เธอชอบ README-driven development: เขียนบทเรียนที่ผู้เรียกจะเดินตาม แล้วสร้างย้อนกลับไปหาเอกสารนั้น เมื่อเธอลองกับเฟรมเวิร์กไคลเอนต์ภายใน README รอบแรกเจ็บเพราะปนบทเรียน คู่มือ เรียงความสถาปัตยกรรม และเอกสาร API ในสำนวนที่เกร็ง \`/technical-writing\` คือมีดที่เธอลับก่อน มันใช้ Diátaxis เพื่อแยกสี่โหมด

- บทเรียน: ผู้เริ่มสร้างสิ่งที่มองเห็น
- คู่มือ: คนที่มีประสบการณ์แก้หนึ่งงานจริง
- เอกสารอ้างอิง: คำบรรยายแห้งและครบของเครื่องจักร
- คำอธิบาย: ข้อแลกเปลี่ยนและภูมิหลัง

\`/unslop\` เป็นส่วนของรอบนั้นเพื่อให้เอกสารยังอ่านได้ แผนที่เขียนแบบนี้ยังเป็นเป้าหมายที่เอเจนต์ตรวจตัวเองได้

## อย่ารับแบบแรก

ความผิดพลาดตอนวางแผนสองอย่างโผล่ตลอด การรับแบบแรกที่เอเจนต์ส่งกลับ และการเคี่ยวแผนนามธรรมที่ไม่มีหลักฐานข้างใต้ เมื่อมนุษย์เขียนเอกสารออกแบบ หลายรอบเป็นเรื่องปกติ เอเจนต์ทำให้ข้ามรอบได้ง่าย และทำให้แทนที่รอบเหล่านั้นด้วยเอกสารที่ยาวขึ้นซึ่งยังไม่แตะระบบได้ง่ายเช่นกัน

playbook ใน pstack ไม่ใช่สกิลแยก มันเป็นไฟล์อ้างอิงข้างใน \`/poteto-mode\` โหลดเมื่องานตรง ส่วนหนึ่งเพื่อไม่ให้เวิร์กโฟลว์ที่ไม่ได้ใช้กินโทเคน README ระบุยี่สิบสามเล่ม คุณมักไม่ต้องเรียกชื่อ คุณพูด \`/poteto-mode\` แล้วอธิบายงาน

playbook ทำต้นแบบคือรูปแบบการวางแผนที่เธอชอบ ขอสองสามทางเลือก แล้วให้ verification skill ขับมันและนำภาพหน้าจอหรือเวลากลับมา สำหรับการเปลี่ยนด้านภาพ แบบต่าง ๆ อยู่หลังสวิตช์ในแอปหรือในไดเรกทอรีทดลอง ประเด็นคือเชิงประจักษ์: เอเจนต์ตอบคำถามเปิดของตัวเองด้วยการรันบางอย่าง และมีที่ให้ทำให้คุณประหลาดใจ

\`/architect\` คือลูปที่หนักกว่า สำหรับขอบเขตที่โค้ดอื่นจะพึ่ง เฟสในเรียงความ:

- ปักปัญหาด้วย \`/how\` และ \`/why\`
- ร่าง: ตัววิ่งอิสระ มักข้ามตระกูลโมเดล แต่ละตัวร่างจุดเรียก ชนิดข้อมูลแกน ลายเซ็นสาธารณะ และเหตุผลสั้น แล้วกรองแบบเรื่องส่วนต่อที่ตื้นและความล้มเหลวของการออกแบบที่รู้จัก
- ให้โมเดลคนละตัวกับคนร่างเป็นผู้ตัดสินข้าม
- ลงมือตามแบบ และยกขึ้นถ้าฟังก์ชันต้องการสถานะที่แบบไม่มี
- ทิ้งแบบเมื่อหลักฐานบอกว่าผิด

สัญญาณเชิงประจักษ์ที่เธอระบุ: ทางลัดเดียวกันโผล่ที่จุดเรียกที่ไม่เกี่ยวกัน หรือชนิดข้อมูลต้องใช้ทางหนีอย่าง \`any\` หรือการแคสต์บังคับ นั่นคือสัญญาณให้เริ่มใหม่ ไม่ใช่สัญญาณให้เพิ่มทางหนีอีกช่อง

เธอไม่สนใจรีวิวแผนนามธรรมแบบหาเรื่อง เอเจนต์คิดความเสี่ยงเชิงทฤษฎีให้เอกสารชนิดนั้น ให้คำถามเปิดได้คำตอบจากต้นแบบและการตรวจงาน

## แผน หลังจากแบบเป็นจริง

เมื่อเธอต้องการแผนที่เขียน มันมาหลังแบบที่เธอเชื่อ ผ่าน playbook วางแผนหลายเฟส: \`/poteto-mode\` พร้อมคำขอให้เปลี่ยนแบบเป็นแผน ทุกรายการสร้างรอบหลักฐาน playbook บอกเอเจนต์ว่าเทสต์อย่างเดียวไม่ใช่การตรวจ โค้ดต้องถูกรัน สคริปต์ตรวจโครงสร้างของแผน แต่ละพูลรีเควสต์เล็ก สำหรับงานใหญ่มากเธออาจคอมมิตแผนชั่วคราวเพื่อให้เอเจนต์อื่นเห็น แล้วลบเมื่องานจบ เธอไม่เก็บแผนไว้เป็นเอกสารถาวร

วันส่วนใหญ่ส่วนติดต่อสั้นกว่าทั้งหมดข้างบน เธรดที่มีบริบทแล้วได้ \`/poteto-mode do it\` หรือคำขอให้ทำซ้ำด้วย verification skill และโชว์วิดีโอถ้ามันเกิดซ้ำบนสาขาหลัก สกิลอื่นทำงานเพราะโหมดส่งต่อไป

## สิ่งที่ข้อสอบจะถือว่าคุณพูดได้

คุณควรบอกชื่อความล้มเหลวสองแบบได้ อธิบายได้ว่าทำไมการเล่ากลับมาก่อนแพตช์ บอกได้ว่า \`/teach\`, \`/how\`, \`/why\` และ \`/recall\` มีไว้ทำอะไร บอกสี่โหมดของ Diátaxis และอธิบายการทำต้นแบบกับ \`/architect\` ว่าเป็นการวางแผนที่ทำในโค้ด คุณควรพูดได้ด้วยว่าการ babysit พูลรีเควสต์หยุดที่สถานะพร้อมรวม และการ shipping คือการตัดสินใจแยกเพื่อลงสแตกที่เอเจนต์ใหม่ตรวจแล้ว
`,l=Object.assign({"../content/posts/humans-at-the-gate/en.md":t,"../content/posts/humans-at-the-gate/th.md":n,"../content/posts/why-a-tesla-could-fly/en.md":r,"../content/posts/why-a-tesla-could-fly/th.md":i}),u=Object.assign({"../content/lessons/pstack-fundamentals/01-verification/en.md":a,"../content/lessons/pstack-fundamentals/01-verification/th.md":o,"../content/lessons/pstack-fundamentals/02-supervising/en.md":s,"../content/lessons/pstack-fundamentals/02-supervising/th.md":c});function d(e){let t={};for(let[n,r]of Object.entries(e)){if(typeof r!=`string`)throw Error(`Expected raw markdown at ${n}`);t[n]=r}return t}function f(e){let t=/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(e);if(!t||t[1]===void 0)return{data:{},body:e};let n={};for(let e of t[1].split(/\r?\n/)){let t=e.indexOf(`:`);if(t===-1)continue;let r=e.slice(0,t).trim(),i=e.slice(t+1).trim();(i.startsWith(`"`)&&i.endsWith(`"`)||i.startsWith(`'`)&&i.endsWith(`'`))&&(i=i.slice(1,-1)),r&&(n[r]=i)}return{data:n,body:e.slice(t[0].length).trim()}}function p(e,t,n){let r=e[t];if(!r)throw Error(`Missing frontmatter "${t}" in ${n}`);return r}function m(){return Object.entries(d(l)).map(([t,n])=>{let r=/\/posts\/([^/]+)\/([a-z]{2})\.md$/.exec(t);if(!r||!r[1]||!r[2]||!e(r[2]))throw Error(`Unrecognized post path ${t}`);let{data:i,body:a}=f(n),o=p(i,`date`,t);if(!/^\d{4}-\d{2}-\d{2}$/.test(o))throw Error(`Bad date in ${t}`);return{slug:r[1],lang:r[2],title:p(i,`title`,t),date:o,summary:p(i,`summary`,t),tags:p(i,`tags`,t).split(`,`).map(e=>e.trim()).filter(Boolean),author:p(i,`author`,t),opinion:i.opinion===`true`,body:a}})}function h(){return Object.entries(d(u)).map(([t,n])=>{let r=/\/lessons\/([^/]+)\/([^/]+)\/([a-z]{2})\.md$/.exec(t);if(!r||!r[1]||!r[2]||!r[3]||!e(r[3]))throw Error(`Unrecognized lesson path ${t}`);let{data:i,body:a}=f(n);return{courseId:r[1],id:r[2],lang:r[3],title:p(i,`title`,t),summary:p(i,`summary`,t),order:Number(p(i,`order`,t)),minutes:Number(p(i,`minutes`,t)),source:p(i,`source`,t),sourceLabel:p(i,`sourceLabel`,t),body:a}})}var g=m(),_=h();function v(e){return[...new Set(g.map(e=>e.slug))].map(t=>y(t,e)).filter(e=>e!==null).sort((e,t)=>e.post.date<t.post.date?1:-1)}function y(e,t){let n=g.find(n=>n.slug===e&&n.lang===t);if(n)return{post:n,fellBack:!1};let r=g.find(t=>t.slug===e&&t.lang===`en`);return r?{post:r,fellBack:t!==`en`}:null}function b(){return[...new Set(g.filter(e=>e.lang===`en`).flatMap(e=>e.tags))].sort()}function x(e,t){return[...new Set(_.filter(t=>t.courseId===e).map(e=>e.id))].map(n=>S(e,n,t)).filter(e=>e!==null).sort((e,t)=>e.lesson.order-t.lesson.order)}function S(e,t,n){let r=_.find(r=>r.courseId===e&&r.id===t&&r.lang===n);if(r)return{lesson:r,fellBack:!1};let i=_.find(n=>n.courseId===e&&n.id===t&&n.lang===`en`);return i?{lesson:i,fellBack:n!==`en`}:null}export{y as a,S as i,v as n,b as r,x as t};