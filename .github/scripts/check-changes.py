#!/usr/bin/env python3
"""Gate กัน Library ใหม่และการแก้ Test เดิม

กฎที่ตรวจ (AGENTS.md):
  * หมวด 3 ข้อห้ามข้อ 1 และ 5: Library ใหม่ต้องมีชื่ออยู่ใน spec.md ที่ Merge แล้ว หรือใน Tech Stack (หมวด 1)
  * หมวด 3 ข้อห้ามข้อ 2: ห้ามลบ, Skip หรือแก้ Test เดิม ยกเว้นแก้ตาม spec ที่เปลี่ยน (อ้าง CR หรือ Rework ใน PR)
  * หมวด 3 DO ข้อ 5: Bug fix ต้อง Commit Test ที่ Fail ก่อน แล้วแก้โค้ดโดยไม่แตะ Test นั้น

ใช้ 2 แบบ:
  python3 .github/scripts/check-changes.py hook
      PreToolUse hook ของ Claude Code (.claude/settings.json) อ่าน JSON จาก stdin
      เจอเรื่องที่ต้องให้คนตัดสินจะตอบ "ask" ให้ขึ้นหน้าต่างยืนยัน ตรวจไม่ได้ (ไม่มี python3 หรือไม่มี main) จะปล่อยผ่าน
  python3 .github/scripts/check-changes.py ci --base <ref> --head <ref> [--branch <ชื่อ Branch>]
      CI ของ PR (.github/workflows/change-guard.yml) อ่าน PR description จาก env PR_BODY

ชื่อ Library ที่อนุมัติแล้ว คือชื่อที่เขียนเป็น `code` (ในเครื่องหมาย backtick) ตรงตามชื่อที่ติดตั้ง
ใน spec.md ที่อยู่บน main แล้ว หรือในหมวด 1 ของ AGENTS.md บน main เช่น `fastapi` หรือ `@sveltejs/kit`
ปรับ TEST_PATH_PATTERNS, NEUTRAL_PATH_PATTERNS และ SKIP_MARKERS ให้ตรงกับ apps/ ของโปรเจกต์ (README หมวด 13.3)
ต้องใช้ Python 3.8 ขึ้นไป ไม่ต้องติดตั้ง Package เพิ่ม
"""
from __future__ import annotations

import difflib
import fnmatch
import json
import os
import re
import shlex
import subprocess
import sys

# ---------------------------------------------------------------- ค่าที่ปรับต่อโปรเจกต์

# ไฟล์ Test (Regex เทียบกับ Path จาก root ของ Repo)
TEST_PATH_PATTERNS = [
    r"(^|/)(tests?|__tests__|e2e)/",
    r"(^|/)test_[^/]*\.py$",
    r"(^|/)[^/]*_test\.py$",
    r"(^|/)conftest\.py$",
    r"\.(test|spec)\.[cm]?[jt]sx?$",
]
# Path ที่ไม่ใช่ทั้งโค้ดและ Test (ไม่นับเป็น Test และไม่นับเป็นการแก้โค้ดตอนตรวจลำดับ Commit ของ Bug fix)
NEUTRAL_PATH_PATTERNS = [
    r"^(intent|docs|\.github|\.claude|\.agents|\.local)/",
    r"(^|/)node_modules/",
    r"\.md$",
]
# การ Skip หรือ Focus Test ซึ่งทำให้ Test อื่นไม่ถูกรัน
SKIP_MARKERS = re.compile(
    r"@pytest\.mark\.(skip|skipif|xfail)\b|\bpytest\.(skip|xfail)\(|@unittest\.(skip|skipIf|skipUnless|expectedFailure)\b"
    r"|\b(it|test|describe|suite|context|bench)\.(skip|only|todo|fails)\b|\bx(it|test|describe)\(|\bf(it|describe)\("
)
# Branch ของ Bug (AGENTS.md หมวด 5.3): bug-<issue>-slug หรือ NNN-<issue>-bug-slug
BUG_BRANCH = re.compile(r"^(bug-[0-9]+-|[0-9]{3,}-[0-9]+-bug(-|$))")
BASE_CANDIDATES = ["origin/main", "main", "origin/master", "master"]
# Package ที่ติดตั้งเพื่อจัดการเครื่องมือ ไม่นับเป็น Library ของโปรเจกต์
IGNORED_PACKAGES = {"pip", "setuptools", "wheel"}
PREFIX = "Always-pause (AGENTS.md หมวด 5.5): "

# ---------------------------------------------------------------- Path

def matches(path: str, patterns) -> bool:
    return any(re.search(p, path) for p in patterns)


def is_test(path: str) -> bool:
    return matches(path, TEST_PATH_PATTERNS) and not matches(path, NEUTRAL_PATH_PATTERNS)


def is_neutral(path: str) -> bool:
    return matches(path, NEUTRAL_PATH_PATTERNS)


def manifest_kind(path: str):
    if "node_modules/" in path:
        return None
    name = path.rsplit("/", 1)[-1]
    if name == "package.json":
        return "npm"
    if name == "pyproject.toml":
        return "pyproject"
    if re.fullmatch(r"requirements[^/]*\.txt", name):
        return "requirements"
    return None

# ---------------------------------------------------------------- git

def git(root: str, *args: str, check: bool = False):
    proc = subprocess.run(["git", "-C", root, *args], capture_output=True, text=True)
    if check and proc.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)}: {proc.stderr.strip()}")
    return proc


def git_out(root: str, *args: str) -> str:
    return git(root, *args, check=True).stdout


def exists_at(root: str, ref: str, path: str) -> bool:
    return git(root, "cat-file", "-e", f"{ref}:{path}").returncode == 0


def show(root: str, ref: str, path: str):
    proc = git(root, "show", f"{ref}:{path}")
    return proc.stdout if proc.returncode == 0 else None


def find_base(root: str):
    for ref in BASE_CANDIDATES:
        if git(root, "rev-parse", "--verify", "--quiet", f"{ref}^{{commit}}").returncode == 0:
            return ref
    return None


def repo_root(start: str):
    proc = subprocess.run(["git", "-C", start, "rev-parse", "--show-toplevel"], capture_output=True, text=True)
    return proc.stdout.strip() if proc.returncode == 0 else None

# ---------------------------------------------------------------- Dependency

def norm_py(name: str) -> str:
    return re.sub(r"[-_.]+", "-", name).lower()


def req_name(spec: str):
    m = re.match(r"\s*([A-Za-z0-9][A-Za-z0-9._-]*)", spec)
    return norm_py(m.group(1)) if m else None


def npm_name(token: str) -> str:
    # @scope/pkg@^1.0 -> @scope/pkg, pkg@latest -> pkg
    return re.sub(r"(?<=.)@.*$", "", token).lower()


def deps_npm(text: str) -> set:
    data = json.loads(text)
    names = set()
    for key in ("dependencies", "devDependencies", "peerDependencies", "optionalDependencies"):
        section = data.get(key) or {}
        if isinstance(section, dict):
            names.update(n.lower() for n in section)
    return names


def deps_requirements(text: str) -> set:
    names = set()
    for line in text.splitlines():
        line = line.split("#", 1)[0].strip()
        if not line or line.startswith("-"):
            continue
        name = req_name(line)
        if name:
            names.add(name)
    return names


def _pyproject_from_tables(data: dict) -> set:
    project = data.get("project") or {}
    specs = list(project.get("dependencies") or [])
    for group in (project.get("optional-dependencies") or {}).values():
        specs.extend(group or [])
    for group in (data.get("dependency-groups") or {}).values():
        specs.extend(s for s in (group or []) if isinstance(s, str))
    names = {n for n in (req_name(s) for s in specs if isinstance(s, str)) if n}
    poetry = (data.get("tool") or {}).get("poetry") or {}
    tables = [poetry.get("dependencies") or {}, poetry.get("dev-dependencies") or {}]
    tables += [(g or {}).get("dependencies") or {} for g in (poetry.get("group") or {}).values()]
    for table in tables:
        names.update(norm_py(k) for k in table if k.lower() != "python")
    return names


def _strip_comment(line: str) -> str:
    out, quote = [], None
    for ch in line:
        if quote:
            quote = None if ch == quote else quote
        elif ch in "\"'":
            quote = ch
        elif ch == "#":
            break
        out.append(ch)
    return "".join(out).rstrip()


def _unquoted(line: str) -> str:
    return re.sub(r"\"[^\"]*\"|'[^']*'", "", line)


def _pyproject_fallback(text: str) -> set:
    """อ่านเฉพาะส่วน Dependency สำหรับ Python ที่ไม่มี tomllib (ต่ำกว่า 3.11)"""
    names, table, in_array, owner = set(), "", False, False

    def collect(fragment: str):
        for a, b in re.findall(r"\"([^\"]+)\"|'([^']+)'", fragment):
            n = req_name(a or b)
            if n:
                names.add(n)

    for raw in text.splitlines():
        line = _strip_comment(raw)
        if in_array:
            if owner:
                collect(line)
            in_array = "]" not in _unquoted(line)
            continue
        header = re.match(r"\s*\[\[?([^\]]+)\]\]?\s*$", line)
        if header:
            table = header.group(1).strip()
            continue
        kv = re.match(r"\s*([A-Za-z0-9_.\"'-]+)\s*=\s*(.*)$", line)
        if not kv:
            continue
        key, value = kv.group(1).strip("\"'"), kv.group(2)
        if re.fullmatch(r"tool\.poetry\.(dev-)?dependencies|tool\.poetry\.group\.[^.]+\.dependencies", table):
            if key.lower() != "python":
                names.add(norm_py(key))
            continue
        if value.startswith("["):
            owner = (table == "project" and key == "dependencies") or table in (
                "project.optional-dependencies", "dependency-groups")
            if owner:
                collect(value)
            in_array = "]" not in _unquoted(value)
    return names


def deps_pyproject(text: str) -> set:
    try:
        import tomllib  # Python 3.11+
    except ImportError:
        return _pyproject_fallback(text)
    return _pyproject_from_tables(tomllib.loads(text))


def deps_of(kind: str, text) -> set:
    if not text:
        return set()
    parse = {"npm": deps_npm, "pyproject": deps_pyproject, "requirements": deps_requirements}[kind]
    return parse(text) - IGNORED_PACKAGES


def approval_text(root: str, base: str) -> str:
    """ข้อความที่อนุมัติ Library แล้ว: spec.md ทุกฉบับและหมวด 1 ของ AGENTS.md บน base
    อ่านจาก base เท่านั้น เพื่อไม่ให้ Branch อนุมัติ Library ของตัวเอง"""
    files = [p for p in git_out(root, "ls-tree", "-r", "--name-only", base, "--", "intent").splitlines()
             if re.fullmatch(r"intent/[^/]+/spec\.md", p) and not p.startswith("intent/_template/")]
    parts = [show(root, base, p) or "" for p in files]
    agents = show(root, base, "AGENTS.md") or ""
    m = re.search(r"(?ms)^## [^\n]*?\s1\.\s[^\n]*\n(.*?)(?=^## |\Z)", agents)
    if m:
        parts.append(re.sub(r"\[ระบุ[^\]]*\]", "", m.group(1)))
    return "\n".join(parts)


def is_approved(name: str, text: str) -> bool:
    if name.startswith("@"):
        body = re.escape(name)
    else:
        body = "[-_.]".join(re.escape(part) for part in re.split(r"[-_.]+", name))
    return re.search(rf"`\s*{body}(\[[^\]`]*\])?\s*([@=<>~!^ ][^`]*)?`", text, re.IGNORECASE) is not None

# ---------------------------------------------------------------- Test

def skip_count(text: str) -> int:
    return len(SKIP_MARKERS.findall(text or ""))


def significant(line: str) -> bool:
    return len(re.findall(r"[A-Za-z0-9]", line)) >= 3


def removed_lines(before: str, after: str) -> list:
    a, b = before.splitlines(), after.splitlines()
    out = []
    for tag, i1, i2, _j1, _j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag in ("replace", "delete"):
            out.extend(a[i1:i2])
    return out


def bug_commits(root: str, merge_base: str, head: str):
    """Commit ของ Branch (เก่าไปใหม่) พร้อมไฟล์ Test และไฟล์โค้ดที่แต่ละ Commit แตะ"""
    for sha in git_out(root, "rev-list", "--reverse", "--no-merges", f"{merge_base}..{head}").split():
        files = git_out(root, "diff-tree", "--no-commit-id", "--name-only", "-r", "--root", sha).splitlines()
        yield sha, {f for f in files if is_test(f)}, [f for f in files if not is_test(f) and not is_neutral(f)]


def bug_locked(root: str, merge_base: str, head: str) -> set:
    """Test ที่จำลอง Bug: Test ใน Commit ที่มาก่อน Commit แรกที่แก้โค้ด (AGENTS.md หมวด 3 DO ข้อ 5)"""
    locked = set()
    for _sha, tests, code in bug_commits(root, merge_base, head):
        if code:
            break
        locked |= tests
    return locked


def diff_lines(diff: str):
    """แยกบรรทัดที่ลบ (-) และเพิ่ม (+) จาก git diff โดยไม่นับ Header ของไฟล์"""
    minus, plus, in_hunk = [], [], False
    for line in diff.splitlines():
        if line.startswith("diff --git"):
            in_hunk = False
        elif line.startswith("@@"):
            in_hunk = True
        elif in_hunk and line.startswith("-"):
            minus.append(line[1:])
        elif in_hunk and line.startswith("+"):
            plus.append(line[1:])
    return minus, plus

# ---------------------------------------------------------------- Hook

class Ctx:
    def __init__(self, root: str):
        self.root = root
        self._cache = {}

    def _get(self, key, make):
        if key not in self._cache:
            self._cache[key] = make()
        return self._cache[key]

    @property
    def base(self):
        return self._get("base", lambda: find_base(self.root))

    @property
    def branch(self) -> str:
        return self._get("branch", lambda: git(self.root, "rev-parse", "--abbrev-ref", "HEAD").stdout.strip())

    def approvals(self) -> str:
        return self._get("approvals", lambda: approval_text(self.root, self.base))

    def base_files(self) -> list:
        return self._get("files", lambda: git_out(self.root, "ls-tree", "-r", "--name-only", self.base).splitlines())

    def existing_deps(self) -> set:
        def make():
            names = set()
            for path in self.base_files():
                kind = manifest_kind(path)
                if kind:
                    try:
                        names |= deps_of(kind, show(self.root, self.base, path))
                    except Exception:
                        pass
            return names
        return self._get("deps", make)

    def locked(self) -> set:
        """Test ที่จำลอง Bug ซึ่ง Commit แล้วใน Branch ของ Bug (เกณฑ์เดียวกับ CI)"""
        def make():
            if not BUG_BRANCH.match(self.branch):
                return set()
            merge_base = git_out(self.root, "merge-base", self.base, "HEAD").strip()
            return bug_locked(self.root, merge_base, "HEAD")
        return self._get("locked", make)


def rel_to(root: str, path: str):
    rel = os.path.relpath(os.path.realpath(path), os.path.realpath(root)).replace(os.sep, "/")
    return None if rel == ".." or rel.startswith("../") else rel


def read(path: str) -> str:
    try:
        with open(path, encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        return ""


def simulate(tool: str, ti: dict, before: str):
    if tool == "Write":
        return ti.get("content", "")
    edits = ti.get("edits") if tool == "MultiEdit" else [ti]
    text = before
    for e in edits or []:
        old, new = e.get("old_string", ""), e.get("new_string", "")
        if old and old not in text:
            return None
        text = text.replace(old, new) if e.get("replace_all") else text.replace(old, new, 1)
    return text


def library_reasons(ctx: Ctx, names, where: str) -> list:
    approvals = ctx.approvals()
    missing = sorted(n for n in names if not is_approved(n, approvals))
    if not missing:
        return []
    return [f"เพิ่ม Library ใหม่ ({', '.join(missing)}) ใน {where} ซึ่งยังไม่มีชื่อใน spec.md บน main "
            "(Part B หรือ Areas of Concern) หรือใน Tech Stack ต้องมี spec ที่ระบุและ TL อนุมัติก่อน (หมวด 3 ข้อห้ามข้อ 1 และ 5)"]


def test_edit_reasons(ctx: Ctx, rel: str, before: str, after: str) -> list:
    reasons = []
    if skip_count(after) > skip_count(before):
        reasons.append(f"เพิ่ม skip หรือ only ใน {rel} ซึ่งทำให้ Test ไม่ถูกรัน (หมวด 3 ข้อห้ามข้อ 2)")
    base_text = show(ctx.root, ctx.base, rel)
    if base_text is not None:
        base_lines = {l.strip() for l in base_text.splitlines()}
        kept = {l.strip() for l in after.splitlines()}  # ย้ายบรรทัดหรือแก้แค่ช่องว่างไม่นับ
        if any(significant(l) and l.strip() in base_lines and l.strip() not in kept for l in removed_lines(before, after)):
            reasons.append(f"แก้หรือลบบรรทัดของ Test เดิมบน main ใน {rel} ทำได้เฉพาะเมื่อ spec เปลี่ยน (CR หรือ Rework) (หมวด 3 ข้อห้ามข้อ 2)")
    if rel in ctx.locked() and after != before:
        reasons.append(f"Branch นี้เป็นการแก้ Bug และ {rel} ถูก Commit เป็น Test ที่จำลอง Bug แล้ว ห้ามแตะ (หมวด 3 DO ข้อ 5)")
    return reasons


def hook_edit(tool: str, ti: dict, cwd: str) -> list:
    path = ti.get("file_path") or ""
    if not path:
        return []
    path = path if os.path.isabs(path) else os.path.join(cwd, path)
    if not manifest_kind(path) and not matches(path, TEST_PATH_PATTERNS):
        return []  # ไม่ใช่ Manifest หรือ Test: ไม่ต้องเรียก git
    parent = os.path.dirname(path)
    root = repo_root(parent if os.path.isdir(parent) else cwd)
    rel = rel_to(root, path) if root else None
    if not rel:
        return []
    kind, test = manifest_kind(rel), is_test(rel)
    if not kind and not test:
        return []
    ctx = Ctx(root)
    if not ctx.base:
        return []
    try:
        before = read(path)
        after = simulate(tool, ti, before)
        if after is None:
            return []  # old_string ไม่ตรง การแก้จะล้มเหลวอยู่แล้ว
        reasons = []
        if kind and exists_at(root, ctx.base, rel):  # Manifest ใหม่ (ตั้งต้น apps/) ไม่ตรวจ
            try:
                new = deps_of(kind, after) - deps_of(kind, before)
            except Exception:
                return [f"อ่าน {rel} หลังแก้ไม่ได้ จึงตรวจ Library ใหม่ไม่ได้ ให้คนตรวจเอง (หมวด 3 ข้อห้ามข้อ 5)"]
            if new:
                reasons += library_reasons(ctx, new, rel)
        if test:
            reasons += test_edit_reasons(ctx, rel, before, after)
        return reasons
    except Exception as exc:  # ตรวจไม่ได้: ให้คนตัดสินเฉพาะไฟล์ที่อยู่ในขอบเขต
        return [f"ตรวจ {rel} ไม่ได้ ({exc}) ให้คนตรวจเอง"]


# ---- Bash

SEPARATORS = set(";&|()")
REDIRECTS = {">": "เขียนทับ", ">|": "เขียนทับ", "&>": "เขียนทับ", ">>": "ต่อท้าย", "&>>": "ต่อท้าย"}
VALUE_FLAGS = {
    "npm": {"--prefix", "-w", "--workspace", "--registry", "--tag"},
    "pnpm": {"-C", "--dir", "--filter", "-F", "--registry"},
    "yarn": {"--cwd", "--registry"},
    "bun": {"--cwd", "--registry"},
    "pip": {"-r", "--requirement", "-c", "--constraint", "-e", "--editable", "-i", "--index-url",
            "--extra-index-url", "-t", "--target", "-f", "--find-links", "--python", "--prefix", "--root"},
    "uv": {"--group", "--optional", "--project", "--directory", "-p", "--python", "--index", "--default-index",
           "--extra-index-url", "-r", "--requirements", "--package", "--tag", "--branch", "--rev", "-c", "--constraints"},
    "poetry": {"-G", "--group", "-E", "--extras", "--source", "-C", "--directory", "-P", "--project", "--python"},
    "pdm": {"-G", "--group", "-p", "--project"},
    "pipenv": {"-r", "--requirements", "--python", "--pypi-mirror"},
    "truncate": {"-s", "--size", "-r", "--reference"},
}
NPM_ADD = {"add", "i", "in", "ins", "inst", "insta", "instal", "install", "isnt", "isnta", "isntal", "isntall"}


HEREDOC = re.compile(r"(?<!<)<<(-?)[ \t]*(['\"]?)([A-Za-z_][A-Za-z0-9_]*)\2")


def strip_heredocs(command: str) -> str:
    """ตัดเนื้อหาของ Heredoc ออก (เช่น ข้อความ Commit) เก็บบรรทัดที่เปิด Heredoc ไว้เพื่อยังเห็น Redirect"""
    out, pending = [], []
    for line in command.split("\n"):
        if pending:
            strip_tabs, delim = pending[0]
            if (line.lstrip("\t") if strip_tabs else line) == delim:
                pending.pop(0)
            continue
        out.append(line)
        pending = [(m.group(1) == "-", m.group(3)) for m in HEREDOC.finditer(line)]
    return "\n".join(out)


def join_lines(command: str) -> str:
    """แปลงขึ้นบรรทัดใหม่ที่อยู่นอกเครื่องหมายคำพูดเป็น ; และตัด Comment ออก"""
    out, quote, prev, i, n = [], None, "\n", 0, len(command)
    while i < n:
        ch = command[i]
        if quote == "'":
            quote = None if ch == "'" else quote
        elif quote == '"':
            if ch == "\\" and i + 1 < n:
                out.append(command[i:i + 2])
                i += 2
                continue
            quote = None if ch == '"' else quote
        elif ch == "\\" and i + 1 < n:
            if command[i + 1] != "\n":
                out.append(command[i:i + 2])
            i += 2
            continue
        elif ch in "'\"":
            quote = ch
        elif ch == "#" and (prev.isspace() or prev in SEPARATORS):
            while i < n and command[i] != "\n":
                i += 1
            continue
        elif ch == "\n":
            ch = ";"
        out.append(ch)
        prev = ch
        i += 1
    return "".join(out)


def segments(command: str):
    text = join_lines(strip_heredocs(command))
    try:
        lex = shlex.shlex(text, posix=True, punctuation_chars=True)
        lex.whitespace_split = True
        lex.commenters = ""
        tokens = list(lex)
    except ValueError:
        tokens = text.replace(";", " ; ").split()
    seg = []
    for t in tokens:
        if t and set(t) <= SEPARATORS:
            if seg:
                yield seg
            seg = []
        else:
            seg.append(t)
    if seg:
        yield seg


def strip_prefix(seg: list) -> list:
    i = 0
    while i < len(seg) and (re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*=.*", seg[i])
                            or seg[i] in ("sudo", "command", "exec", "time", "env", "nice", "nohup")):
        i += 1
    return seg[i:]


def positionals(args: list, family: str = "") -> list:
    flags, out, skip = VALUE_FLAGS.get(family, set()), [], False
    for a in args:
        if skip:
            skip = False
        elif a in flags:
            skip = True
        elif not a.startswith("-") or a == "-":
            out.append(a)
    return out


def install_targets(seg: list) -> list:
    """รายชื่อ Package ถ้าคำสั่งนี้เพิ่ม Library เข้าโปรเจกต์ (ไม่นับการติดตั้งจาก Lockfile หรือแบบ Global)"""
    tool, rest = os.path.basename(seg[0]), seg[1:]
    if tool in ("npm", "pnpm", "yarn", "bun"):
        if any(a in ("-g", "--global") for a in rest):
            return []
        pos = positionals(rest, tool)
        if pos[:1] and pos[0] in NPM_ADD:
            return [npm_name(p) for p in pos[1:] if not re.match(r"^(\.|/|~|file:|link:|workspace:)", p)]
        return []
    if tool in ("pip", "pip3") or (tool.startswith("python") and rest[:2] == ["-m", "pip"]) or (tool == "uv" and rest[:1] == ["pip"]):
        args = rest[2:] if tool.startswith("python") else rest[1:] if tool == "uv" else rest
        pos = positionals(args, "pip")
        if pos[:1] == ["install"]:
            pkgs = [p for p in pos[1:] if not re.match(r"^(\.|/|~)", p) and not p.endswith((".whl", ".tar.gz", ".zip"))]
            return [n for n in (req_name(p) for p in pkgs) if n]
        return []
    sub = {"uv": "add", "poetry": "add", "pdm": "add", "pipenv": "install"}.get(tool)
    if sub:
        pos = positionals(rest, tool)
        if pos[:1] == [sub]:
            return [n for n in (req_name(p) for p in pos[1:]) if n]
    return []


def file_targets(seg: list) -> list:
    """[(การกระทำ, [Path])] ของคำสั่งที่ลบ ย้าย หรือเขียนทับไฟล์"""
    out = [(REDIRECTS[t], [seg[i + 1]]) for i, t in enumerate(seg[:-1]) if t in REDIRECTS]
    seg = [t for i, t in enumerate(seg) if t not in REDIRECTS and (i == 0 or seg[i - 1] not in REDIRECTS)]
    tool = os.path.basename(seg[0]) if seg else ""
    if tool == "git" and len(seg) > 1:
        pos = positionals(seg[1:])
        if pos[:1] == ["rm"]:
            out.append(("ลบ", pos[1:]))
        elif pos[:1] == ["mv"]:
            out.append(("ย้าย", pos[1:-1]))
    elif tool in ("rm", "unlink", "shred"):
        out.append(("ลบ", positionals(seg[1:])))
    elif tool == "mv":
        out.append(("ย้าย", positionals(seg[1:])[:-1]))
    elif tool == "cp":
        out.append(("เขียนทับ", positionals(seg[1:])[-1:]))
    elif tool in ("tee", "truncate"):
        out.append(("เขียนทับ", positionals(seg[1:], tool)))
    elif tool in ("sed", "gsed", "perl") and any(re.fullmatch(r"-[a-zA-Z]*i\S*|--in-place\S*", a) for a in seg[1:]):
        out.append(("แก้", positionals(seg[1:])))
    return out


def protected_tests(ctx: Ctx, rel: str) -> list:
    """Test บน main หรือ Test ที่จำลอง Bug ซึ่งอยู่ที่ Path นี้ (ไฟล์ โฟลเดอร์ หรือ Glob)"""
    files = set(ctx.base_files()) | ctx.locked()
    if rel == ".":
        hits = files
    elif any(ch in rel for ch in "*?["):
        hits = {f for f in files if fnmatch.fnmatch(f, rel) or fnmatch.fnmatch(f, rel.rstrip("/") + "/*")}
    else:
        hits = {f for f in files if f == rel or f.startswith(rel.rstrip("/") + "/")}
    return sorted(f for f in hits if is_test(f))


def hook_bash(command: str, cwd: str) -> list:
    reasons, here, state = [], cwd, {}

    def context():
        if "ctx" not in state:
            root = repo_root(cwd)
            ctx = Ctx(root) if root else None
            state["ctx"] = ctx if ctx and ctx.base else None
        return state["ctx"]

    for raw in segments(command):
        seg = strip_prefix(raw)
        if not seg:
            continue
        if seg[0] == "cd":
            here = os.path.normpath(os.path.join(here, os.path.expanduser(seg[1]))) if len(seg) > 1 else os.path.expanduser("~")
            continue
        pkgs = [p for p in install_targets(seg) if p not in IGNORED_PACKAGES]
        if pkgs:
            if context():
                new = set(pkgs) - context().existing_deps()
                if new:
                    reasons += library_reasons(context(), new, "คำสั่ง " + " ".join(seg[:2]))
            continue
        for action, paths in file_targets(seg):
            if not paths or not context():
                continue
            hits = []
            for p in paths:
                rel = rel_to(context().root, os.path.join(here, os.path.expanduser(p)))
                if rel:
                    hits += protected_tests(context(), rel)
            if hits:
                shown = ", ".join(hits[:5]) + (f" และอีก {len(hits) - 5} ไฟล์" if len(hits) > 5 else "")
                reasons.append(f"{action}ไฟล์ Test เดิม ({shown}) (หมวด 3 ข้อห้ามข้อ 2 และ DO ข้อ 5)")
    return reasons


def run_hook() -> int:
    try:
        data = json.load(sys.stdin)
    except Exception:
        return 0
    tool, ti = data.get("tool_name"), data.get("tool_input") or {}
    cwd = data.get("cwd") or os.getcwd()
    try:
        if tool == "Bash":
            reasons = hook_bash(ti.get("command") or "", cwd)
        elif tool in ("Edit", "Write", "MultiEdit"):
            reasons = hook_edit(tool, ti, cwd)
        else:
            reasons = []
    except Exception as exc:
        reasons = [f"Gate กัน Library และ Test ตรวจคำสั่งนี้ไม่ได้ ({exc}) ให้คนตรวจเอง"]
    if reasons:
        out = {"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "ask",
                                      "permissionDecisionReason": PREFIX + " · ".join(reasons)}}
        print(json.dumps(out, ensure_ascii=False))
    return 0

# ---------------------------------------------------------------- CI

def cr_reference(body: str):
    body = re.sub(r"<!--.*?-->", "", (body or "").replace("\r\n", "\n"), flags=re.S)
    for m in re.finditer(r"(?mi)^[ \t>*-]*\**CR\**[ \t]*:[ \t]*(.*?)[ \t]*$", body):
        value = m.group(1).strip().strip("*`").strip()
        if value and not re.fullmatch(r"<[^>]*>|-|n/?a|none|ไม่มี", value, re.IGNORECASE):
            return value
    return None


def ci_libraries(root: str, base: str, head: str, merge_base: str) -> list:
    errors, approvals = [], None
    for path in git_out(root, "diff", "--name-only", "--diff-filter=AMR", merge_base, head).splitlines():
        kind = manifest_kind(path)
        if not kind or not exists_at(root, merge_base, path):
            continue  # ไม่ใช่ Manifest หรือเป็น Manifest ใหม่ (ตั้งต้น apps/)
        try:
            new = deps_of(kind, show(root, head, path)) - deps_of(kind, show(root, merge_base, path))
        except Exception as exc:
            errors.append((path, f"อ่าน {path} ไม่ได้ ({exc})"))
            continue
        if new and approvals is None:
            approvals = approval_text(root, base)
        for name in sorted(n for n in new if not is_approved(n, approvals)):
            errors.append((path, f"Library ใหม่ {name} ยังไม่มีชื่อเป็น `code` ใน spec.md บน {base} (Part B หรือ Areas of Concern) "
                                 "หรือใน Tech Stack ของ AGENTS.md ต้อง Merge spec ที่ระบุ Library นี้และ TL อนุมัติก่อน "
                                 "(AGENTS.md หมวด 3 ข้อห้ามข้อ 1 และ 5)"))
    return errors


def ci_tests(root: str, head: str, merge_base: str) -> list:
    findings = []
    for line in git_out(root, "diff", "--name-status", "-M", merge_base, head).splitlines():
        parts = line.split("\t")
        status, old = parts[0], parts[1]
        new = parts[2] if len(parts) > 2 else old
        if status.startswith(("D", "R")) and is_test(old):
            findings.append((old, f"{'ลบ' if status.startswith('D') else 'ย้าย'} Test เดิม {old}"))
        if not status.startswith(("A", "M", "R")) or not is_test(new):
            continue
        paths = [old, new] if status.startswith("R") else [new]
        minus, plus = diff_lines(git_out(root, "diff", "-U0", "-M", merge_base, head, "--", *paths))
        kept = {l.strip() for l in plus}  # ย้ายบรรทัดหรือแก้แค่ช่องว่างไม่นับ
        if not status.startswith("A") and any(significant(l) and l.strip() not in kept for l in minus):
            findings.append((new, f"แก้หรือลบบรรทัดของ Test เดิมใน {new}"))
        if skip_count("\n".join(plus)) > skip_count("\n".join(minus)):
            findings.append((new, f"เพิ่ม skip หรือ only ใน {new}"))
    return findings


def ci_bug_order(root: str, head: str, merge_base: str) -> list:
    """Branch ของ Bug: ต้องมี Commit ที่มีแค่ Test ก่อน Commit แรกที่แก้โค้ด และหลังจากนั้นห้ามแตะ Test เหล่านั้น"""
    errors, locked, started = [], set(), False
    for sha, tests, code in bug_commits(root, merge_base, head):
        if not started and not code:
            locked |= tests
            continue
        if not started:
            started = True
            if not locked:
                errors.append(("", f"Commit {sha[:8]} แก้โค้ดก่อนมี Commit ที่มีแค่ Test ที่จำลอง Bug "
                                   "(AGENTS.md หมวด 3 DO ข้อ 5: Commit Test ที่ Fail ก่อน แล้วจึงแก้โค้ด)"))
        touched = sorted(tests & locked)
        if touched:
            errors.append((touched[0], f"Commit {sha[:8]} แก้ Test ที่จำลอง Bug ({', '.join(touched)}) "
                                       "(AGENTS.md หมวด 3 DO ข้อ 5: แก้โค้ดโดยไม่แตะ Test นั้น)"))
    if not locked and not started:
        errors.append(("", "Branch ของ Bug ต้องมี Commit ที่มีแค่ Test ที่จำลอง Bug ก่อน Commit ที่แก้โค้ด (AGENTS.md หมวด 3 DO ข้อ 5)"))
    return errors


def gh_error(path: str, msg: str):
    print(f"::error{' file=' + path if path else ''}::{msg}")


def run_ci(args) -> int:
    root = repo_root(os.getcwd()) or os.getcwd()
    base, head, branch = args.base, args.head, args.branch or ""
    merge_base = git_out(root, "merge-base", base, head).strip()
    failed = False

    for path, msg in ci_libraries(root, base, head, merge_base):
        gh_error(path, msg)
        failed = True

    findings = ci_tests(root, head, merge_base)
    if findings:
        cr = cr_reference(os.environ.get("PR_BODY", ""))
        for path, msg in findings:
            if cr:
                print(f"::warning file={path}::{msg} (อ้าง CR: {cr} ให้ Reviewer ตรวจว่า spec เปลี่ยนจริง)")
            else:
                gh_error(path, f"{msg} ทำได้เฉพาะเมื่อ spec เปลี่ยน ให้กรอกบรรทัด 'CR:' ใน PR description "
                               "ด้วยเลขเอกสาร CR และเวอร์ชัน หรือแถว Rework ใน Change Log ของ spec (AGENTS.md หมวด 3 ข้อห้ามข้อ 2)")
                failed = True

    if BUG_BRANCH.match(branch):
        for path, msg in ci_bug_order(root, head, merge_base):
            gh_error(path, msg)
            failed = True

    if not failed:
        print("ผ่าน: ไม่มี Library ที่ยังไม่อนุมัติ และไม่มีการแก้ Test เดิมโดยไม่อ้าง CR")
    return 1 if failed else 0


def main() -> int:
    if sys.argv[1:2] == ["hook"]:
        return run_hook()
    if sys.argv[1:2] == ["ci"]:
        import argparse
        p = argparse.ArgumentParser(prog="check-changes.py ci")
        p.add_argument("--base", required=True)
        p.add_argument("--head", default="HEAD")
        p.add_argument("--branch", default=os.environ.get("HEAD_REF", ""))
        return run_ci(p.parse_args(sys.argv[2:]))
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main())
