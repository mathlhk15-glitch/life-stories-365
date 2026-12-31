#!/usr/bin/env python3
"""stories 폴더의 글을 읽어 _site 폴더에 사이트를 만든다. (필요: Python 3.9+, Pillow)
형식이 틀린 글은 그 글만 건너뛰고 나머지는 그대로 만든다."""
import html, json, os, re, shutil, sys, datetime, hashlib
from pathlib import Path
R = Path(__file__).resolve().parent.parent
OUT = R / "_site"
esc = lambda s: html.escape(s, quote=True)
warn = []

def note(f, m):
    warn.append(f"{f}: {m}"); print(f"::warning::{f} — {m}")

def read(p):
    b = p.read_bytes()
    for enc in ("utf-8-sig", "utf-16" if b[:2] in (b"\xff\xfe", b"\xfe\xff") else "utf-8", "cp949"):
        try: return b.decode(enc).replace("\r\n", "\n").replace("\r", "\n")
        except UnicodeError: pass
    raise ValueError("글자 형식을 읽을 수 없습니다. UTF-8로 저장해 주세요")

def parse(p):
    t = read(p)
    m = re.search(r"^[ \t]*-{3,}[ \t]*$", t, re.M)
    if not m: raise ValueError("제목과 본문을 나누는 --- 줄이 없습니다")
    d = {}
    for l in t[:m.start()].split("\n"):
        k = re.match(r"\s*([^:：]+?)\s*[:：]\s*(.*?)\s*$", l)
        if k: d[k[1].replace(" ", "")] = k[2]
    d["본문"] = t[m.end():].strip("\n").strip()
    if not d.get("제목"): raise ValueError("'제목:' 줄이 없습니다")
    if not d["본문"]: raise ValueError("본문이 비어 있습니다")
    return d

tags = lambda s: [x.strip() for x in re.split(r"[,，·]", s or "") if x.strip()]
paras = lambda b: [x.strip("\n") for x in re.split(r"\n[ \t]*\n", b) if x.strip()]

def load():
    S = {}
    for p in sorted((R / "stories").iterdir()):
        if p.suffix.lower() not in (".txt", ".md") or p.name.startswith(("_", ".")): continue
        k = re.match(r"\d+", p.name)
        if not k: note(p.name, "파일 이름이 번호로 시작해야 합니다. 예) 041.txt"); continue
        n = int(k[0])
        if n in S: note(p.name, f"{n}번 글이 이미 있어 건너뜁니다"); continue
        try: d = parse(p)
        except ValueError as e: note(p.name, str(e)); continue
        body = d["본문"]; first = re.split(r"(?<=[.?!。])\s", body.replace("\n", " "))[0]
        S[n] = dict(n=n, id=f"{n:03}", t=d["제목"], h=d.get("한줄소개") or (first if len(first) < 60 else first[:56] + "…"),
            b=d.get("묶음") or "새로 들어온 이야기", o=d.get("뿌리", ""), th=tags(d.get("주제")), mo=tags(d.get("마음")),
            si=tags(d.get("상황")), q=d.get("새길문장", ""), m=max(1, round(len(re.sub(r"\s", "", body)) / 380)), body=body)
    return [S[k] for k in sorted(S)]

def images(S):
    try: from PIL import Image, ImageOps
    except ImportError: Image = None
    (OUT / "img/t").mkdir(parents=True)
    src = {}
    for p in sorted((R / "art").iterdir()):
        k = re.match(r"\d+", p.name)
        if k and p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"): src.setdefault(int(k[0]), p)
    base = [k for k in sorted(src) if k <= 40] or sorted(src)
    for s in S:
        p = src.get(s["n"]); s["own"] = bool(p)
        # 그림이 없는 새 글은 같은 주제의 그림을 빌려 온다
        if not p:
            same = [x["n"] for x in S if x["n"] in base and set(x["th"]) & set(s["th"])] or base
            p = src[same[s["n"] * 7 % len(same)]]
        try:
            if not Image: raise ImportError
            im = ImageOps.fit(ImageOps.exif_transpose(Image.open(p)).convert("RGB"), (1200, 750))
            im.save(OUT / f"img/{s['id']}.jpg", quality=84, optimize=True, progressive=True)
            im.resize((400, 250)).save(OUT / f"img/t/{s['id']}.jpg", quality=80, optimize=True)
        except Exception as e:
            if Image: note(p.name, f"그림을 열지 못했습니다 ({e})")
            q = p if not Image else src[base[0]]
            shutil.copy(q, OUT / f"img/{s['id']}.jpg"); shutil.copy(q, OUT / f"img/t/{s['id']}.jpg")

# ---------- 부록(책을 열며, 함께 읽는 자리 …) : 간단한 마크다운 ----------
def inline(t):
    t = esc(t)
    t = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", r'<a href="\2" target="_blank" rel="noopener">\1</a>', t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    return re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"<em>\1</em>", t)

def md(t, S):
    byt = {s["t"]: s for s in S}; out = []
    def ln(x):
        x = inline(x)
        return re.sub(r"(?<!\d)(\d\d) ([^<·|]+?)(?= ·|$|<| \|)", lambda m: f'<a href="../s/{byt[html.unescape(m[2].strip())]["id"]}.html">{m[0]}</a>' if html.unescape(m[2].strip()) in byt else m[0], x)
    for b in re.split(r"\n\s*\n", t.strip()):
        L = b.split("\n")
        if L[0].startswith("### "): out.append(f"<h2>{inline(L[0][4:])}</h2>"); L = L[1:]
        if not L: continue
        if L[0].startswith("|"):
            c = [[x.strip() for x in l.strip().strip("|").split("|")] for l in L]
            hd = c[0]; out.append('<div class="tbl"><table><thead><tr>' + "".join(f"<th>{inline(x)}</th>" for x in hd) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f'<td data-l="{esc(hd[i])}">{ln(x)}</td>' for i, x in enumerate(r)) + "</tr>" for r in c[2:]) + "</tbody></table></div>")
        elif L[0].startswith("- "): out.append("<ul>" + "".join(f"<li>{ln(l[2:])}</li>" for l in L) + "</ul>")
        elif re.match(r"\d+\. ", L[0]): out.append("<ol>" + "".join(f"<li>{ln(re.sub(r'^[0-9]+[.] ', '', l))}</li>" for l in L) + "</ol>")
        elif L[0].startswith(">"):
            out.append("<blockquote>" + "".join(f"<p>{inline(x)}</p>" for x in re.split(r"\n\n", "\n".join(re.sub(r"^> ?", "", l) for l in L)) if x.strip()) + "</blockquote>")
        else: out.append("<p>" + "<br>".join(ln(l) for l in L) + "</p>")
    return "\n".join(out)

def main():
    C = json.loads(read(R / "site.json"))
    repo = os.environ.get("GITHUB_REPOSITORY") or C["저장소"]
    url = C["주소"]
    if os.environ.get("GITHUB_REPOSITORY") and "github.io" in url:
        o, r = repo.split("/"); url = f"https://{o.lower()}.github.io/" + ("" if r.lower() == f"{o.lower()}.github.io" else r + "/")
    url = url.rstrip("/") + "/"
    if OUT.exists(): shutil.rmtree(OUT)
    OUT.mkdir()
    S = load()
    if not S: sys.exit("stories 폴더에 읽을 수 있는 글이 없습니다")
    shutil.copytree(R / "assets", OUT / "assets"); images(S)
    ver = hashlib.md5(b"".join(p.read_bytes() for p in sorted((R / "assets").iterdir()) if p.is_file())).hexdigest()[:8]
    T = {p.stem: read(p) for p in (R / "tools/templates").glob("*.html")}
    P = []
    for p in sorted((R / "pages").glob("*.md")):
        d = parse(p); P.append((re.sub(r"^\d+-", "", p.stem), d["제목"], d["본문"]))
    kst = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9)))
    pub = [{k: s[k] for k in ("n", "id", "t", "h", "b", "th", "mo", "si", "m")} for s in S]
    J = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    (OUT / "data.js").write_text(f"window.STORIES={J(pub)};\nwindow.BUILD={J(dict(at=kst.strftime('%Y-%m-%d %H:%M'), warn=warn, repo=repo, branch=os.environ.get('GITHUB_REF_NAME', 'main')))};", "utf-8")
    (OUT / "search.js").write_text(f"window.BODIES={J({s['n']: s['body'] for s in S})};", "utf-8")
    dv = hashlib.md5((OUT / "data.js").read_bytes()).hexdigest()[:8]
    def page(tpl, path, root, title, desc, img, **kw):
        v = dict(root=root, title=esc(title), desc=esc(desc), url=url + path, img=url + img, site=esc(C["제목"]), sub=esc(C["부제"]), ver=ver, dv=dv, count=str(len(S)),
                 robots="" if C.get("검색엔진_노출") else '<meta name="robots" content="noindex">',
                 booknav="".join(f'<a href="{root}book/{k}.html">{esc(t)}</a>' for k, t, _ in P)); v.update(kw)
        fill = lambda t: re.sub(r"\{\{(\w+)\}\}", lambda m: str(v[m[1]]), t)
        v["main"] = fill(T[tpl]); f = OUT / path; f.parent.mkdir(exist_ok=True); f.write_text(fill(T["base"]), "utf-8")
    # 이야기 집
    floors = {}
    for s in S: floors.setdefault(s["b"], []).append(s)
    win = lambda s: f'<a class="win" data-n="{s["n"]}" href="s/{s["id"]}.html"><span class="glass"><img src="img/t/{s["id"]}.jpg" alt="" width="400" height="250" loading="lazy"></span><span class="wt">{esc(s["t"])}</span></a>'
    house = "".join(f'<section class="floor" id="f{i}"><h3>{esc(b)}</h3><div class="wins">{"".join(map(win, L))}</div></section>' for i, (b, L) in enumerate(floors.items(), 1))
    jump = "".join(f'<a href="#f{i}">{esc(b)}</a>' for i, b in enumerate(floors, 1)) if len(floors) > 1 else ""
    page("home", "index.html", "", f'{C["제목"]} — {C["부제"]}', C["소개"], "img/" + S[0]["id"] + ".jpg", house=house, jump=jump, id=S[0]["id"], t=esc(S[0]["t"]), h=esc(S[0]["h"]), m=S[0]["m"], cls="home")
    for i, s in enumerate(S):
        pv, nx = S[i - 1] if i else None, S[i + 1] if i + 1 < len(S) else None
        rel = sorted((x for x in S if x is not s and x not in (pv, nx)), key=lambda x: (-2 * len(set(x["th"]) & set(s["th"])) - len(set(x["mo"]) & set(s["mo"])), (x["n"] - s["n"]) % len(S)))[:3]
        row = lambda x: f'<a class="row" href="{x["id"]}.html"><img src="../img/t/{x["id"]}.jpg" alt="" width="400" height="250" loading="lazy"><span><b>{esc(x["t"])}</b><i>{esc(x["h"])}</i></span></a>'
        nav = (f'<a class="pv" rel="prev" href="{pv["id"]}.html"><i>앞 이야기</i><b>{esc(pv["t"])}</b></a>' if pv else "<span></span>") + (f'<a class="nx" rel="next" href="{nx["id"]}.html"><i>다음 이야기</i><b>{esc(nx["t"])}</b></a>' if nx else '<a class="nx" href="../index.html#house"><i>마지막 이야기입니다</i><b>이야기 집으로</b></a>')
        page("story", f"s/{s['id']}.html", "../", f'{s["t"]} — {C["제목"]}', s["h"], f"img/{s['id']}.jpg", n=s["n"], id=s["id"], t=esc(s["t"]), o=esc(s["o"]), b=esc(s["b"]), m=s["m"], cls="read",
             body="\n".join("<p>" + esc(x).replace("\n", "<br>") + "</p>" for x in paras(s["body"])), q=esc(s["q"]), hasq="" if s["q"] else "hidden", rel="".join(map(row, rel)), nav=nav)
    for k, t, b in P:
        page("book", f"book/{k}.html", "../", f"{t} — {C['제목']}", C["소개"], "img/" + S[0]["id"] + ".jpg", t=esc(t), body=md(b, S), cls="book")
    page("add", "add.html", "", f"새 이야기 넣기 — {C['제목']}", C["소개"], "img/" + S[0]["id"] + ".jpg", cls="add")
    (OUT / "404.html").write_text(f'<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url={esc(url)}"><a href="{esc(url)}">이야기 집으로 가기</a>', "utf-8")
    (OUT / ".nojekyll").touch()
    print(f"완성: 이야기 {len(S)}편, 건너뛴 항목 {len(warn)}개")

main()
