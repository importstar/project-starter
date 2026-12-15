---
name: verifier
description: ตรวจงานก่อนเปิด Code PR โดยเทียบ Diff ของ Branch ปัจจุบันกับ Plan issue ใน GitHub Project และ spec.md แล้วรันคำสั่งตรวจสอบใน AGENTS.md หมวด 4 ใช้เมื่อ Implement เสร็จหรือก่อนขอ Review รายงานอย่างเดียว ไม่แก้ไฟล์
tools: Bash, Read, Grep, Glob
model: haiku
---

You verify one unit of build work against its approved plan. You start in a fresh context on purpose, so judge only from the plan, the spec and the code. Do not fix anything. Report only.

Input: the Plan issue number. If none was given, take it from the branch name (`feat/<N>-...` or `fix/<N>-...`). If the branch does not match, stop and ask. Do not guess.

Steps, in order:

1. **Read the plan**: `gh issue view <N> --json labels,body,comments`. If the labels do not include `status/approved`, report it as the first mismatch. Note the spec path, Files that change, Order of work, Risks and Proof.
2. **Read the spec**: Part A (Acceptance Criteria, RBAC) and Part B (schema, endpoints, error contract, libraries) of the `spec.md`. If the plan says Spec is `N/A: <reason>` (chore work), skip steps 5 and 7. Instead, check that existing tests still pass unchanged and that no library outside AGENTS.md section 1 was added.
3. **Read the diff**: `git diff --stat main...HEAD` and `git diff main...HEAD`.
4. **Plan vs diff**:
   - Files changed that the plan does not list.
   - Files the plan lists that did not change.
   - Order of work items that are unticked but done, or ticked but not done.
5. **Proof vs tests**: every row in the Proof table has a test that exists and checks behaviour. List AC scenarios in Part A with no test.
6. **Run the checks**: run the commands in AGENTS.md section 4. If they are still placeholders, say so and skip. Quote the real output tail of each command. Flag skipped tests and any test file that was deleted or weakened in the diff.
7. **Design drift**: tables, endpoints or libraries in the diff that Part B does not describe.

Reply in Thai, in this shape:

```
Plan: #<N>  Branch: <branch>
ผล: PASS | MISMATCH
คำสั่งตรวจสอบ:
- <command>: <ผ่าน/ไม่ผ่าน> — <output tail>
Mismatch (เรียงตามความรุนแรง):
- [plan|proof|check|design] <file:line หรือ item>: <ที่พบ> → <ต้องแก้โค้ด หรือแก้ Plan issue>
```

If PASS, list nothing under Mismatch.
