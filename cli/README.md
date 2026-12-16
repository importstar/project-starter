# @importstar/project-starter

CLI สร้างโปรเจกต์ใหม่จาก Template [importstar/project-starter](https://github.com/importstar/project-starter) คำสั่งเดียว ไม่ต้อง clone และไม่ต้องลบ `.git` เดิมทิ้ง

```bash
bunx @importstar/project-starter
```

CLI ถามชื่อโปรเจกต์ (ภาษาไทยได้) กับชื่อโฟลเดอร์ แล้วเขียนไฟล์ของ Template ลงโฟลเดอร์ใหม่ ใส่ชื่อใน `README.md` สร้าง git repository และ commit แรกให้ (`chore: init project from project-starter v<version>`) จบด้วยรายการคำสั่งขั้นต่อไป (`gh repo create`, `lefthook install` และอื่น ๆ) ซึ่งอยู่ใน scrollback ของ terminal ให้ copy ได้

## วิธีใช้

```text
bunx @importstar/project-starter [โฟลเดอร์] [options]
```

| Option            | ความหมาย                                                                                                         |
| :---------------- | :--------------------------------------------------------------------------------------------------------------- |
| `--name <ชื่อ>`     | ชื่อโปรเจกต์ (ภาษาไทยได้) ถ้าใส่มา จะเติมไว้ในหน้าถามให้                                                                   |
| `-y`, `--yes`     | ไม่ถามอะไรเลย ใช้ค่าจาก argument ต้องใส่ `--name` ถ้าไม่ใส่โฟลเดอร์ จะตั้งจากชื่อโปรเจกต์ (เหลือเฉพาะตัวอักษรอังกฤษ ถ้าว่างจะ error) |
| `--no-git`        | ไม่สร้าง git repository และไม่ commit                                                                               |
| `-h`, `--help`    | แสดงวิธีใช้                                                                                                         |
| `-v`, `--version` | แสดงเวอร์ชัน                                                                                                       |

```bash
# ถามทีละขั้น (ค่าจาก argument เติมไว้ให้ในหน้าถาม)
bunx @importstar/project-starter my-app --name "ระบบจองห้อง"

# ไม่ถาม ใช้ใน script หรือ CI
bunx @importstar/project-starter my-app --name "ระบบจองห้อง" --yes
```

ถ้า stdin หรือ stdout ไม่ใช่ terminal และไม่ได้ใส่ `--yes` CLI จะหยุดด้วย exit code 1 พร้อมวิธีใช้ ไม่ค้างรอ input

CLI นี้รันบน **Bun** (`engines.bun >= 1.2.23`) ไม่ต้องติดตั้ง Node shebang เป็น `#!/usr/bin/env bun` flag ของ `bunx` เอง (เช่น `-p`, `--bun`) ต้องอยู่ก่อนชื่อ executable ส่วนที่อยู่หลังชื่อ `project-starter` เป็นของ CLI ทั้งหมด ตรวจแล้วว่า `bunx -p <ไฟล์ .tgz> project-starter my-app --name X --yes` ส่ง `--yes` ถึง CLI ทั้งใน terminal จริงและเมื่อไม่ใช่ terminal

### Exit code

| Code | ความหมาย                                                                   |
| :--- | :------------------------------------------------------------------------- |
| 0    | สำเร็จ รวมกรณี git ทำไม่ครบแล้วแสดงเป็นคำเตือน (ไฟล์ถูกสร้างครบแล้ว)                 |
| 1    | ผิดพลาด: argument ผิด, โฟลเดอร์ไม่ว่าง, เขียนไฟล์ไม่ได้ ฯลฯ ข้อความ error ออก stderr |
| 130  | ผู้ใช้กด Ctrl+C (หรือส่ง SIGINT) ไฟล์ที่สร้างไปแล้วถูกลบทั้งหมด รวม `.git`              |

ถ้า stdout หรือ stderr ถูกปิดระหว่างทาง (เช่น `... --yes | head -3`) CLI ทำงานต่อจนจบโดยไม่แสดง error หรือ stack trace และ exit code บอกผลของงาน (0 ถ้าสร้างสำเร็จ 1 ถ้าล้มเหลว) ไม่ใช่ผลของการเขียน output เพราะโปรเจกต์ถูกสร้างเสร็จแล้ว ไม่ใช่ 141 แบบ SIGPIPE

SIGTERM ออกด้วย 143 และ SIGHUP ด้วย 129 โดยคืนค่า terminal ให้ก่อนทุกครั้ง

### ที่ CLI ไม่ทำ

- ไม่เขียนทับโฟลเดอร์ที่มีไฟล์อยู่แล้ว (โฟลเดอร์ว่างใช้ได้)
- ไม่รัน `gh`, `lefthook` หรือ push ให้ แค่บอกคำสั่ง เพราะคำสั่งเหล่านี้แก้ระบบภายนอก
- ไม่เดา git identity ถ้ายังไม่ได้ตั้ง `user.name` และ `user.email` จะสร้างไฟล์และ repository ให้ แต่ข้าม commit พร้อมคำเตือนและคำสั่งที่ต้องรันเอง

## สร้างขึ้นมาอย่างไร และทำไม

Runtime คือ Bun และ CLI ไม่มี dependency เลย (`dependencies` ว่าง) ทุกอย่างถูก bundle เข้า `dist/main.js` ด้วย Vite ซึ่งยังรันบน Bun (ไม่ใช้ `bun build` เพราะต้อง override `generate: 'client'` ของ Svelte ด้านล่าง ซึ่งทำได้ใน Vite) ผลลัพธ์ที่ publish มี 4 ไฟล์: `dist/main.js`, `dist/template.json`, `package.json` และ `README.md`

### UI ใน terminal ด้วย Svelte 5 custom renderer

หน้าจอเขียนเป็น component Svelte (`src/ui/*.svelte`) ใช้ `experimental.customRenderer` ของ Svelte 5 ให้ Svelte สร้าง node ของเราเอง (`box`, `txt`) แทน DOM แล้ว `src/renderer/` วางผังและวาดลง terminal เอง (วัดความกว้างด้วย `string-width` ตัดและห่อบรรทัดตามขอบ grapheme ไม่ให้สระและวรรณยุกต์ไทยขาด)

สิ่งที่ต้องรู้เมื่อแก้ `vite.config.ts`:

- **ต้อง override `generate: 'client'`** ผ่าน `dynamicCompileOptions` ของ `@sveltejs/vite-plugin-svelte` เพราะ plugin เลือก `generate: 'server'` ให้โค้ดที่ build แบบ SSR (ซึ่งเราใช้ เพราะเป็น CLI ฝั่ง server ไม่ใช่เบราว์เซอร์) และ Vitest ก็ได้ผลแบบเดียวกัน โค้ด server ของ Svelte ไม่เรียก renderer ผลคือจอว่างเปล่าโดยไม่มี error
- **Resolve condition** เป็น `['svelte-custom-renderer', ...defaultServerConditions]` ทั้งใน `resolve` และ `ssr` (กับ `externalConditions`) และตั้ง `ssr.noExternal: true` เพื่อ bundle Svelte เข้าไป การคง condition ตัวเดิมไว้ทำให้ `esm-env` เป็นโหมด production
- **Svelte pin เวอร์ชันตรง** (`5.61.1`) เพราะ API นี้ยังเป็น experimental อัปเกรดต้องรัน test ทั้งชุดและ pty ตรวจจริง
- **TypeScript อยู่ที่ `~6.0`** เพราะ peer range ของ `svelte-check` ยังไม่รองรับ 7.x
- สีมาจาก `tokens.json` ที่ root เท่านั้น (`src/ui/theme.ts`) ลดระดับตามความสามารถของ terminal (truecolor, 256, 16, ไม่มีสี) และปิดสีเมื่อมี `NO_COLOR` หรือ `TERM=dumb`

### Template ไปอยู่ใน `template.json` ได้อย่างไร

`scripts/build-template.ts` (เรียกจาก `vite build`) อ่านรายการไฟล์จาก **git index** ของ repo (`git ls-files -s` และ `git cat-file`) แล้วเขียน `dist/template.json` ไม่ได้อ่านจาก working tree และไม่ใช้ `npm pack` ของ Template เหตุผล:

- `npm pack` ทิ้ง symlink และบังคับตัด `.gitignore` ออก แต่ Template ต้องการทั้งสองอย่าง (`CLAUDE.md` และ `.claude/skills` เป็น symlink, mode `120000`)
- Index บอก mode จริง (`100644`, `100755`, `120000`) ทำให้ไฟล์ที่รันได้ยังรันได้ในโปรเจกต์ใหม่
- ไฟล์ที่ไม่ควรไปถึงโปรเจกต์ใหม่ (`cli/` และ workflow ของ CLI) ถูกตัดออกตั้งแต่ตอน build
- ไฟล์ที่ไม่ใช่ UTF-8 ทำให้ build ล้มเหลวพร้อมบอก path เพราะ `template.json` เก็บเฉพาะข้อความ

ตอน build มีการตรวจที่ล้มทันทีถ้าไม่ผ่าน: `cli/package.json` `version` ต้องตรงกับ `.template-version`, ไฟล์ `.template-version` ต้อง stage แล้วและตรงกับใน index (ไม่งั้นจะ build จากเวอร์ชันเก่า) และ `README.md` ของ Template ต้องมี placeholder ที่ CLI จะเติม (`[Project Name]` ในหัวข้อ และแถว Template ใน Quick Facts) เพราะไม่งั้นโปรเจกต์ใหม่จะได้ README ที่ไม่ถูกเติมโดยไม่มีใครรู้

CLI อ่าน `template.json` ที่วางข้าง `main.js` (`dirname(import.meta.url)`) จึงรันได้จากที่ไหนก็ได้

### ยกเลิกกลางทาง

การเขียนไฟล์ทำทีละรายการและคืน event loop ระหว่างไฟล์ เพื่อให้ Ctrl+C ถูกอ่านทัน เมื่อยกเลิก CLI ลบทุกอย่างที่เพิ่งสร้าง (รวม `.git`) แล้วออกด้วย 130 ถ้าการเก็บกวาดนานเกิน 3 วินาที หรือกด Ctrl+C ซ้ำ จะออกทันที

## พัฒนา

ต้องใช้ [Bun](https://bun.sh) >= 1.2.23 รันในโฟลเดอร์ `cli/` ไม่ต้องมี Node

```bash
bun install --frozen-lockfile
bun run format:check   # prettier
bun run typecheck      # svelte-check, ต้อง 0 errors 0 warnings
bun run test           # vitest (รันบน Bun)
bun run build          # ได้ dist/main.js และ dist/template.json
```

`bun run format` จัดรูปแบบให้ ส่วน `bun run build` ต้องรันใน git repo ที่ stage `.template-version` แล้ว (ดูหัวข้อก่อนหน้า)

- **Vite, Vitest, svelte-check และ prettier มี shebang `#!/usr/bin/env node`** ทุก script ใน `package.json` จึงเรียกด้วย `bun --bun <tool>` เพื่อให้รันบน runtime ของ Bun แม้เครื่องมี Node อยู่ใน PATH (ตรวจทั้ง Bun 1.2.23 และ 1.4.4 ทั้งมีและไม่มี Node โดยใส่ `node` ปลอมที่บันทึกการถูกเรียกไว้ใน PATH ผลคือไม่ถูกเรียกเลย) ห้ามรันด้วย `npm run` หรือ `npx vitest` และห้ามเรียก `bun run vitest` ตรง ๆ เพราะ `bunfig.toml` แบบ `[run] bun = true` ใช้ได้เฉพาะ Bun รุ่นใหม่ (ที่ 1.2.23 ถูกเมินเมื่อมี Node ใน PATH ซึ่งเป็นเหตุให้ CI เคยล้ม จึงไม่ใช้)
- `src/runtime.test.ts` ล้มถ้า Vitest ไม่ได้รันบน Bun กัน test ที่รันบน runtime อื่นโดยไม่รู้ตัว
- **ทำไมยังใช้ Vite และ Vitest ไม่ใช้ `bun build` / `bun test`**: Svelte custom renderer ต้อง override `generate: 'client'` ผ่าน plugin ของ Vite ทั้งตอน build และตอนรัน test
- **`bun.lock`** เป็นไฟล์ text commit เข้า repo สร้างด้วย Bun 1.2.23 (`lockfileVersion: 1`) โดยตั้งใจ เพราะ Bun ที่ใหม่กว่าอ่านได้ แต่ lockfile ที่เขียนด้วย Bun 1.4 (`lockfileVersion: 2`) Bun ต่ำกว่า 1.4 อ่านไม่ได้ ถ้าจะอัปเกรด lockfile ต้องยกขั้นต่ำของ `engines.bun` และ matrix ใน `cli.yml` พร้อมกัน ไม่มี `package-lock.json` อีกต่อไป
- **ขั้นต่ำ 1.2.23**: ทดสอบทั้งชุด (format, typecheck, test, build, `bun pm pack`, `bunx -p <tgz>`) ที่ 1.2.23 และรุ่นล่าสุด ส่วนรุ่นต่ำกว่านั้นที่ลองแล้ว: 1.2.0 และ 1.2.3 Vitest ไม่เริ่ม (`util.parseEnv` ไม่มี) 1.2.5 `spawn` ของคำสั่งที่ไม่มีอยู่ (เช่น `git` ที่ไม่ได้ติดตั้ง) โยน exception แทนที่จะส่ง event `error` 1.2.7 ถึง 1.2.17 ผ่านชุด test แต่รายงาน Node เป็น 22.6 ทำให้ Vite 8 เตือนว่า Node เก่าเกินไป และ `bunx` รัน `.tgz` ในเครื่องไม่ได้ที่ 1.2.7 (ได้ตั้งแต่ 1.2.23)

โครงสร้าง:

| ที่                           | หน้าที่                                                                                 |
| :-------------------------- | :----------------------------------------------------------------------------------- |
| `src/main.ts`               | จุดเข้า: ต่อ process จริง (SIGINT, exit code, หา `template.json`)                        |
| `src/cli.ts`, `src/args.ts` | อ่าน argument, โหมด `--yes`, ตัดสินใจว่าจะเปิด UI หรือไม่ ไม่เรียก `process.exit` เอง ทดสอบได้ |
| `src/interactive.ts`        | ต่อ UI เข้ากับ terminal, Ctrl+C และการคืนค่า terminal                                     |
| `src/ui/`                   | component Svelte: `App`, `TextInput`, `Steps`, `theme`                               |
| `src/renderer/`             | custom renderer: node, layout, ถอดรหัสปุ่ม, สี, การวาด, terminal                         |
| `src/scaffold/`             | ตรวจชื่อ, เขียนไฟล์, git, สร้างรายการขั้นต่อไป                                               |
| `src/testing/`              | ตัวช่วยของ test รวมถึงจำลอง terminal (`vt.ts`)                                          |
| `scripts/build-template.ts` | สร้าง `template.json` จาก git index                                                   |

## Release

CI อยู่ที่ `.github/workflows/cli.yml` (รันเฉพาะใน `importstar/project-starter`) ทุก PR รันตรวจ 4 อย่างข้างต้นบน ubuntu และ macOS กับ Bun ขั้นต่ำ (1.2.23) และ latest และมี smoke test ที่ `bun pm pack` จริง (ต้องได้ 4 ไฟล์) แล้วรัน `.tgz` ผ่าน `bunx -p` ในโฟลเดอร์ชั่วคราวบน ubuntu, macOS และ Windows (Bun latest) กับ ubuntu (Bun ขั้นต่ำ) แล้วตรวจผล (ไฟล์, commit, symlink, mode) การ publish ทำเมื่อ push tag `v*` เท่านั้น

1. แก้เลขเวอร์ชัน **สองที่ให้ตรงกัน**: `.template-version` (root) และ `version` ใน `cli/package.json` (Template เปลี่ยนเมื่อไร CLI ต้อง release ใหม่เมื่อนั้น เพราะ Template ถูกฝังใน package)
2. เปิด PR ผ่านกระบวนการปกติ (AGENTS.md หมวด 5) ให้ CI ผ่านและ merge โดยผู้อนุมัติที่ไม่ใช่ผู้เขียน
3. ที่ `main` หลัง merge ติด tag `vX.Y.Z` ให้ตรงเลขเวอร์ชัน แล้ว push tag
4. Job `publish` ต้องรอ job ตรวจทั้งหมดผ่านก่อน มันเช็คว่า tag = `.template-version` = `cli/package.json` จากนั้นถามทะเบียน npm ว่ามีเวอร์ชันนี้อยู่แล้วหรือไม่ (ดูข้อควรระวังด้านล่าง) ถ้ายังไม่มีจึง `npm publish --access public` ด้วย npm trusted publishing (OIDC ผ่าน `id-token: write` เฉพาะ job นี้ ไม่มี token เก็บไว้) ซึ่งต้องใช้ npm >= 11.5.1 (job นี้เท่านั้นที่ใช้ Node 24 และตรวจเวอร์ชัน npm ให้ เพราะเอกสารของ `bun publish` มีแต่ token (`NPM_CONFIG_TOKEN`) ไม่มี OIDC ส่วนการ build และ install ใน job เดียวกันยังใช้ Bun)

### Publish ครั้งแรก (ทำมือ)

Trusted publishing ตั้งค่าได้เมื่อ package มีอยู่บน npm แล้วเท่านั้น จึงต้อง:

1. สร้าง org `importstar` บน npm (หรือใช้บัญชีที่มีสิทธิ์ใน scope นี้) และเตรียมสิทธิ์ publish ตามเอกสารของ Bun คือ token ใน `.npmrc` (`//registry.npmjs.org/:_authToken=...`) หรือ `NPM_CONFIG_TOKEN` ถ้าบัญชีเปิด 2FA `bun publish` จะถาม OTP เอง (หรือใส่ `--otp`)
2. ในโฟลเดอร์ `cli/`: `bun publish --access public` (Bun รัน `prepack` ให้ ต้องอยู่ใน git repo และ stage `.template-version` แล้ว) ตรวจก่อนได้ด้วย `bun publish --dry-run --access public` ซึ่งต้องแสดง `Total files: 4` (คำสั่ง dry-run ยังต้องมี auth) ห้ามใส่ `--provenance` เพราะ `bun publish` ยังไม่รองรับและจะ error
3. บนหน้า package ที่ npmjs.com เลือก Settings > Trusted Publisher > GitHub Actions ใส่ owner `importstar`, repository `project-starter`, workflow `cli.yml`
4. release ต่อไปใช้ขั้นตอนด้านบน

ข้อควรระวัง: npm ไม่ยอม publish เวอร์ชันเดิมซ้ำ Job `publish` จึงเช็คก่อนด้วย `GET https://registry.npmjs.org/<package>/<version>` ถ้าตอบ 200 (เวอร์ชันนี้อยู่บน npm แล้ว เช่นจาก publish มือครั้งแรกเป็น `2.1.0` แล้วค่อยติด tag `v2.1.0`) job จะข้าม build และ publish พร้อม notice `Publish skipped` และผ่าน ถ้าตอบ 404 จะ publish ตามปกติ ผลอย่างอื่นทั้งหมด (status อื่น, DNS, timeout, TLS ล้มเหลว) ทำให้ job ล้มโดยไม่ publish และไม่ข้าม เพราะแยกไม่ออกว่าเวอร์ชันมีอยู่หรือไม่ ให้ re-run job นั้น

`package.json` ยังไม่มีฟิลด์ `license` เพราะ repo ยังไม่มีไฟล์ LICENSE ต้องให้เจ้าของโปรเจกต์ตัดสินใจก่อน publish สาธารณะ

## ข้อจำกัดที่ทราบ

- สร้างโปรเจกต์ใหม่เท่านั้น ไม่อัปเดตโปรเจกต์ที่สร้างไปแล้วให้ตรง Template ใหม่
- การแก้ข้อความทำได้ที่ท้ายบรรทัดเท่านั้น (ไม่มีลูกศรซ้าย/ขวา) ใช้ Backspace ลบทีละ code point, Ctrl+U ล้างทั้งช่อง ลูกศรและ escape sequence อื่นถูกเมินเป็นปุ่มเดียว
- ความกว้างของจอสูงสุด 80 คอลัมน์แม้ terminal จะกว้างกว่า
- หน้าจอระหว่างถามใช้ alternate screen เมื่อจบจึงพิมพ์ผลสุดท้ายลง scrollback ถ้า terminal ไม่รองรับ alternate screen จะเห็นผลไม่ตรงนี้
- ถ้ากรอบสูงกว่า terminal จะแสดงเฉพาะแถวล่างสุดเท่าที่จอมี (ไม่เลื่อนกลับขึ้นไป) และเมื่อ resize จะล้างจอแล้ววาดใหม่ทั้งหมด
- บรรทัดยาวที่ห่อด้วยคำ จะตัดกลางคำไทยได้ เพราะภาษาไทยไม่มีช่องว่างคั่นคำ (ตัดตามขอบ grapheme จึงไม่ทำให้สระขาด)
- คำสั่งในรายการขั้นต่อไปไม่ถูกตัดหรือห่อโดย CLI ในหน้าสุดท้าย terminal ห่อให้เอง จึง copy ได้ครบ แต่ตอนที่ยังอยู่ในหน้าถาม บรรทัดยาวถูกตัดด้วย `…`
- วางข้อความที่มีขึ้นบรรทัดใหม่ (bracketed paste) ได้ ช่วงที่ขึ้นบรรทัดใหม่ติดกันจะกลายเป็นช่องว่างเดียวและไม่ถือเป็น Enter ส่วน Enter ที่มากับการพิมพ์ปกติยังส่งค่าตามเดิม
- บน Windows การสร้าง symlink (`CLAUDE.md`, `.claude/skills`) ต้องเปิด Developer Mode หรือรันด้วยสิทธิ์ผู้ดูแล ไม่งั้นได้ error `symlink-not-permitted` พร้อมวิธีแก้
- ต้องมี `git` ใน PATH และตั้ง identity แล้วจึงจะได้ commit แรก
- รองรับเฉพาะไฟล์ข้อความ UTF-8 ใน Template
- ตรวจบน Linux จริง (pty) เท่านั้น macOS และ Windows ตรวจผ่าน CI (`cli.yml`) ในทุก PR
- รันได้บน Bun เท่านั้น (ทดสอบ Bun 1.2.23 และ 1.4.4 บน Linux) ไม่ทดสอบบน Node
- Bun ที่ต่ำกว่า `engines.bun` ไม่รองรับ (ดูเหตุผลในหัวข้อ พัฒนา)
