import shutil
import yaml
from pathlib import Path

# ──────────────────────────────────────────
# CONFIG
# ──────────────────────────────────────────
ROOT_DIR    = Path("./Archive")
OUTPUT_FILE = "master_index.yaml"
NODE_CFG    = "_node_config.yaml"   # เก็บแยกจาก meta.yaml

# ──────────────────────────────────────────
# LOW-LEVEL HELPERS
# ──────────────────────────────────────────

def load_yaml(path: Path) -> dict:
    if path.exists():
        with open(path, "r", encoding="utf-8") as f:
            return yaml.safe_load(f) or {}
    return {}

def save_yaml(path: Path, data: dict):
    with open(path, "w", encoding="utf-8") as f:
        yaml.dump(data, f, allow_unicode=True, sort_keys=False)

def safe_iterdir(path: Path) -> list:
    """sorted iterdir ที่ไม่ crash ถ้าโฟลเดอร์ว่างหรือไม่มี"""
    if not path.exists() or not path.is_dir():
        return []
    return sorted(p for p in path.iterdir() if not p.name.startswith("."))

def subfolders(path: Path) -> list:
    return [p.name for p in safe_iterdir(path) if p.is_dir()]

def inp(label: str, hint: str = "") -> str:
    h = f"  [{hint}]" if hint else ""
    return input(f"  {label}{h}: ").strip()

def section(title: str):
    print(f"\n{'='*44}\n  {title}\n{'='*44}")

def subsection(title: str):
    print(f"\n  --- {title} ---")

def init_system():
    (ROOT_DIR / "MV_Archive").mkdir(parents=True, exist_ok=True)
    (ROOT_DIR / "Study_Archive").mkdir(parents=True, exist_ok=True)

# ──────────────────────────────────────────
# SMART SELECT
# ──────────────────────────────────────────

def smart_select(prompt: str, parent: Path):
    """คืน (folder_name, is_new)"""
    existing = subfolders(parent)
    if existing:
        print("\n  [มีอยู่แล้ว]")
        for i, v in enumerate(existing, 1):
            print(f"    {i:>2}. {v}")
    print("  " + "-" * 32)
    raw = input(f"  👉 {prompt} (เลข / ชื่อใหม่): ").strip()
    if raw.isdigit():
        idx = int(raw) - 1
        if 0 <= idx < len(existing):
            return existing[idx], False
    return raw, True

# ──────────────────────────────────────────
# META / NODE-CONFIG INHERITANCE
# ──────────────────────────────────────────

def _chain(folder: Path) -> list:
    parts = folder.relative_to(ROOT_DIR).parts
    chain, cur = [], ROOT_DIR
    for p in parts:
        cur = cur / p
        chain.append(cur)
    return chain

def inherited_meta(folder: Path) -> dict:
    merged = {}
    for node in _chain(folder):
        merged.update(load_yaml(node / "meta.yaml"))
    return merged

def inherited_node_cfg(folder: Path) -> dict:
    merged = {}
    for node in _chain(folder):
        merged.update(load_yaml(node / NODE_CFG))
    return merged

# ──────────────────────────────────────────
# NODE CONFIG WIZARD
# ──────────────────────────────────────────

VISIBILITY_VALID = {"public", "private", "unlisted"}

def wizard_node_cfg(folder: Path, name: str):
    """ถามทุก node ใหม่ — แสดง inherited ก่อน แล้วกรอกทับ/ข้ามได้"""
    inh     = inherited_node_cfg(folder.parent)
    current = load_yaml(folder / NODE_CFG)

    subsection(f"Node Config: {name}")

    def _show(key):
        src = "node นี้" if key in current else ("inherited" if key in inh else "ยังไม่ได้ตั้ง")
        val = current.get(key) or inh.get(key) or "—"
        print(f"    {key:12s}: {val}  ({src})")

    _show("color1"); _show("color2"); _show("visibility")
    print()

    cfg = dict(current)

    inh_v = inh.get("color1", "")
    v = inp("color1", f"inherited={inh_v}" if inh_v else "เช่น #FF5733 | Enter=ข้าม")
    if v: cfg["color1"] = v

    inh_v = inh.get("color2", "")
    v = inp("color2", f"inherited={inh_v}" if inh_v else "เช่น #2ECC71 | Enter=ข้าม")
    if v: cfg["color2"] = v

    inh_v = inh.get("visibility", "")
    while True:
        v = inp("visibility", f"inherited={inh_v}" if inh_v else "public/private/unlisted | Enter=ข้าม")
        if not v: break
        if v in VISIBILITY_VALID:
            cfg["visibility"] = v; break
        print(f"  ⚠️  ต้องเป็น public / private / unlisted")

    if cfg:
        save_yaml(folder / NODE_CFG, cfg)
        print("  ✅ บันทึก node config แล้ว")
    else:
        print("  (ข้าม — ไม่มีการบันทึก)")


def wizard_edit_node_cfg(base: Path, labels: list):
    path = base
    for label in labels:
        name, _ = smart_select(label, path)
        path = path / name
        if not path.exists():
            print(f"  ❌ ไม่พบ '{path}'"); return
    wizard_node_cfg(path, path.name)

# ──────────────────────────────────────────
# FIELD HELPERS
# ──────────────────────────────────────────

def ask_fields(fields: dict, inh: dict) -> dict:
    result = {}
    for key, label in fields.items():
        if key in inh:
            print(f"  ✔ {label}: {inh[key]}  (inherited)")
        else:
            v = inp(label)
            if v: result[key] = v
    return result

# ──────────────────────────────────────────
# MV ARCHIVE
# ──────────────────────────────────────────
MV_COUNTRY_FIELDS = {"region": "ภูมิภาค / สัญชาติ (เช่น ไทย, Korean)"}
MV_ARTIST_FIELDS  = {"artist_name": "ชื่อศิลปิน / วง",
                     "genre":       "แนวเพลงหลัก (เช่น Pop, Kpop)"}
MV_ALBUM_FIELDS   = {"album_name":   "ชื่ออัลบั้ม",
                     "release_year": "ปีที่วางจำหน่าย"}
MV_LEVELS = ["ประเทศ", "ศิลปิน", "อัลบั้ม", "เพลง"]

def _mv_layer(parent: Path, label: str, fields):
    name, is_new = smart_select(label, parent)
    node = parent / name
    node.mkdir(parents=True, exist_ok=True)
    if is_new and fields:
        subsection(f"Metadata: {name}")
        data = ask_fields(fields, inherited_meta(parent))
        save_yaml(node / "meta.yaml", data)
        if input("  ตั้งค่า node config (สี/visibility)? (y/N): ").strip().lower() == "y":
            wizard_node_cfg(node, name)
    return node

def wizard_mv_add():
    section("🎵 MV Archive — เพิ่มเพลง")
    base = ROOT_DIR / "MV_Archive"

    l1 = _mv_layer(base, "ประเทศ / ภูมิภาค", MV_COUNTRY_FIELDS)
    l2 = _mv_layer(l1,   "ศิลปิน / วง",      MV_ARTIST_FIELDS)
    l3 = _mv_layer(l2,   "อัลบั้ม",           MV_ALBUM_FIELDS)

    # ชั้น 4: เพลง (quick-play)
    song, _ = smart_select("ชื่อเพลง", l3)
    l4 = l3 / song
    l4.mkdir(exist_ok=True)
    subsection(f"เพลง: {song}")
    sm = load_yaml(l4 / "meta.yaml")
    sm["title"] = song
    audio = inp("[Path] ไฟล์เสียง quick-play (หน้า list)")
    if audio: sm["primary_audio"] = audio
    gs = inp("genre เฉพาะเพลง (Enter=ข้าม)")
    if gs: sm["genre_specific"] = gs
    save_yaml(l4 / "meta.yaml", sm)
    if input("  ตั้งค่า node config (สี/visibility)? (y/N): ").strip().lower() == "y":
        wizard_node_cfg(l4, song)

    # ชั้น 5: _detail
    detail = l4 / "_detail"
    detail.mkdir(exist_ok=True)
    subsection("รายละเอียดเชิงลึก (_detail)")
    dm  = load_yaml(detail / "meta.yaml")
    mv1 = inp("[Path] MV หลัก")
    mv2 = inp("[Path] MV เสริม (Enter=ข้าม)")
    mvs = [v for v in [mv1, mv2] if v]
    if mvs: dm["mv_files"] = mvs
    save_yaml(detail / "meta.yaml", dm)
    lyr = inp("เนื้อเพลง (Enter=ข้ามแก้ lyrics.txt ทีหลัง)")
    lf  = l4 / "lyrics.txt"
    if lyr: lf.write_text(lyr, encoding="utf-8")
    elif not lf.exists(): lf.touch()

    print(f"\n  ✅ บันทึกเพลง '{song}' สำเร็จ!")

def wizard_mv_delete():
    section("🗑️  MV Archive — ลบข้อมูล")
    base   = ROOT_DIR / "MV_Archive"
    print("  ระดับ: 1=เพลง  2=อัลบั้ม  3=ศิลปิน  4=ประเทศ")
    level  = input("  👉 ระดับ: ").strip()
    steps  = {"1": 4, "2": 3, "3": 2, "4": 1}.get(level, 0)
    if not steps: print("  ❌ ระดับไม่ถูกต้อง"); return
    path = base
    for lbl in MV_LEVELS[:steps]:
        name, _ = smart_select(lbl, path); path = path / name
    if not path.exists(): print("  ❌ ไม่พบ"); return
    if input(f"\n  ⚠️  ลบ '{path.name}' ทั้งหมด? (y/N): ").strip().lower() == "y":
        shutil.rmtree(path); print(f"  ✅ ลบ '{path.name}' แล้ว")
    else: print("  ยกเลิก")

def wizard_mv_edit_cfg():
    section("⚙️  MV Archive — แก้ไข Node Config")
    print("  ระดับ: 1=ประเทศ  2=ศิลปิน  3=อัลบั้ม  4=เพลง")
    level = input("  👉 ระดับ: ").strip()
    steps = {"1": 1, "2": 2, "3": 3, "4": 4}.get(level, 0)
    if not steps: print("  ❌ ระดับไม่ถูกต้อง"); return
    wizard_edit_node_cfg(ROOT_DIR / "MV_Archive", MV_LEVELS[:steps])

# ──────────────────────────────────────────
# STUDY ARCHIVE
# ──────────────────────────────────────────
STUDY_INST_FIELDS   = {"institution_name": "ชื่อสถาบัน"}
STUDY_YEAR_FIELDS   = {"academic_year":    "ปีการศึกษา (เช่น 2567)"}
STUDY_SEM_FIELDS    = {"semester":         "เทอม (เช่น 1, 2, Summer)"}
STUDY_COURSE_FIELDS = {
    "course_name":  "ชื่อวิชาเต็ม",
    "course_type":  "ชนิด (เช่น CS, GE, Major)",
    "lecturer":     "อาจารย์ผู้สอน",
    "ta":           "TA (ถ้ามี)",
    "grading":      "เกณฑ์ตัดเกรด (เช่น A>=80)",
    "score_items":  "รายการคะแนน (เช่น Quiz 20%, Midterm 30%)",
    "syllabus":     "URL รายการสอน",
}
STUDY_LEVELS = ["สถาบัน", "ปี", "เทอม", "วิชา", "หัวข้อ"]

def _study_layer(parent: Path, label: str, fields):
    name, is_new = smart_select(label, parent)
    node = parent / name
    node.mkdir(parents=True, exist_ok=True)
    if is_new and fields:
        subsection(f"Metadata: {name}")
        data = ask_fields(fields, inherited_meta(parent))
        save_yaml(node / "meta.yaml", data)
        if input("  ตั้งค่า node config (สี/visibility)? (y/N): ").strip().lower() == "y":
            wizard_node_cfg(node, name)
    return node

def wizard_study_add():
    section("📚 Study Archive — เพิ่มหัวข้อ")
    base = ROOT_DIR / "Study_Archive"

    l1 = _study_layer(base, "สถาบัน",     STUDY_INST_FIELDS)
    l2 = _study_layer(l1,   "ปีการศึกษา", STUDY_YEAR_FIELDS)
    l3 = _study_layer(l2,   "เทอม",        STUDY_SEM_FIELDS)
    l4 = _study_layer(l3,   "รหัสวิชา",    STUDY_COURSE_FIELDS)

    # ชั้น 5: หัวข้อ
    topic, _ = smart_select("หัวข้อ / สัปดาห์ (เช่น Week01_Arrays)", l4)
    l5 = l4 / topic
    l5.mkdir(exist_ok=True)
    subsection(f"หัวข้อ: {topic}")
    tm = load_yaml(l5 / "meta.yaml")
    tm["topic"] = topic
    d = inp("วันที่สอน (YYYY-MM-DD)")
    s = inp("[Path] Slide / PDF")
    a = inp("[Path] บันทึกเสียง / วิดีโอ")
    n = inp("Note เพิ่มเติม")
    if d: tm["study_date"]   = d
    if s: tm["slide"]        = s
    if a: tm["audio_record"] = a
    if n: tm["notes"]        = n
    save_yaml(l5 / "meta.yaml", tm)
    if input("  ตั้งค่า node config (สี/visibility)? (y/N): ").strip().lower() == "y":
        wizard_node_cfg(l5, topic)

    print(f"\n  ✅ บันทึกหัวข้อ '{topic}' สำเร็จ!")

def wizard_study_delete():
    section("🗑️  Study Archive — ลบข้อมูล")
    base   = ROOT_DIR / "Study_Archive"
    print("  ระดับ: 1=หัวข้อ  2=วิชา  3=เทอม  4=ปี  5=สถาบัน")
    level  = input("  👉 ระดับ: ").strip()
    steps  = {"1": 5, "2": 4, "3": 3, "4": 2, "5": 1}.get(level, 0)
    if not steps: print("  ❌ ระดับไม่ถูกต้อง"); return
    path = base
    for lbl in STUDY_LEVELS[:steps]:
        name, _ = smart_select(lbl, path); path = path / name
    if not path.exists(): print("  ❌ ไม่พบ"); return
    if input(f"\n  ⚠️  ลบ '{path.name}' ทั้งหมด? (y/N): ").strip().lower() == "y":
        shutil.rmtree(path); print(f"  ✅ ลบ '{path.name}' แล้ว")
    else: print("  ยกเลิก")

def wizard_study_edit_cfg():
    section("⚙️  Study Archive — แก้ไข Node Config")
    print("  ระดับ: 1=สถาบัน  2=ปี  3=เทอม  4=วิชา  5=หัวข้อ")
    level = input("  👉 ระดับ: ").strip()
    steps = {"1": 1, "2": 2, "3": 3, "4": 4, "5": 5}.get(level, 0)
    if not steps: print("  ❌ ระดับไม่ถูกต้อง"); return
    wizard_edit_node_cfg(ROOT_DIR / "Study_Archive", STUDY_LEVELS[:steps])

# ──────────────────────────────────────────
# EXPORT
# ──────────────────────────────────────────

def collect_mv(base: Path) -> list:
    results = []
    for c in safe_iterdir(base):
        if not c.is_dir(): continue
        mc = load_yaml(c / "meta.yaml")
        for a in safe_iterdir(c):
            if not a.is_dir(): continue
            ma = {**mc, **load_yaml(a / "meta.yaml")}
            for al in safe_iterdir(a):
                if not al.is_dir(): continue
                mal = {**ma, **load_yaml(al / "meta.yaml")}
                for s in safe_iterdir(al):
                    if not s.is_dir(): continue
                    ms  = {**mal, **load_yaml(s / "meta.yaml")}
                    dd  = s / "_detail"
                    md  = load_yaml(dd / "meta.yaml") if dd.exists() else {}
                    lf  = s / "lyrics.txt"
                    lyr = lf.read_text(encoding="utf-8").strip() or None if lf.exists() else None
                    cfg = inherited_node_cfg(s) or None
                    results.append({
                        "schema":      "music_video",
                        "path":        str(s.relative_to(ROOT_DIR)).replace("\\", "/"),
                        "node_config": cfg,
                        "metadata":    {**ms, **md},
                        "lyrics":      lyr,
                    })
    return results

def collect_study(base: Path) -> list:
    results = []
    for i in safe_iterdir(base):
        if not i.is_dir(): continue
        mi = load_yaml(i / "meta.yaml")
        for y in safe_iterdir(i):
            if not y.is_dir(): continue
            my = {**mi, **load_yaml(y / "meta.yaml")}
            for s in safe_iterdir(y):
                if not s.is_dir(): continue
                ms = {**my, **load_yaml(s / "meta.yaml")}
                for c in safe_iterdir(s):
                    if not c.is_dir(): continue
                    mc = {**ms, **load_yaml(c / "meta.yaml")}
                    for t in safe_iterdir(c):
                        if not t.is_dir(): continue
                        mt  = {**mc, **load_yaml(t / "meta.yaml")}
                        cfg = inherited_node_cfg(t) or None
                        results.append({
                            "schema":      "study_material",
                            "path":        str(t.relative_to(ROOT_DIR)).replace("\\", "/"),
                            "node_config": cfg,
                            "metadata":    mt,
                        })
    return results

def export_master():
    section("📦 Export master_index.yaml")
    mv_data    = collect_mv(ROOT_DIR / "MV_Archive")
    study_data = collect_study(ROOT_DIR / "Study_Archive")
    all_data   = mv_data + study_data
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        yaml.dump(all_data, f, allow_unicode=True, sort_keys=False)
    print(f"\n  ✅ Export สำเร็จ!")
    print(f"     MV: {len(mv_data)} เพลง  |  Study: {len(study_data)} หัวข้อ")
    print(f"     📄 {OUTPUT_FILE}")

# ──────────────────────────────────────────
# MENUS
# ──────────────────────────────────────────

def menu_mv():
    while True:
        print("\n  🎵 MV Archive")
        print("   1. เพิ่มเพลง")
        print("   2. ลบข้อมูล")
        print("   3. แก้ไข Node Config")
        print("   0. กลับ")
        c = input("  👉 เลือก: ").strip()
        if   c == "1": wizard_mv_add()
        elif c == "2": wizard_mv_delete()
        elif c == "3": wizard_mv_edit_cfg()
        elif c == "0": break

def menu_study():
    while True:
        print("\n  📚 Study Archive")
        print("   1. เพิ่มหัวข้อ")
        print("   2. ลบข้อมูล")
        print("   3. แก้ไข Node Config")
        print("   0. กลับ")
        c = input("  👉 เลือก: ").strip()
        if   c == "1": wizard_study_add()
        elif c == "2": wizard_study_delete()
        elif c == "3": wizard_study_edit_cfg()
        elif c == "0": break

def main():
    init_system()
    while True:
        print("\n" + "-"*44)
        print("  ARCHIVE MANAGEMENT SYSTEM")
        print("-"*44)
        print("  1. MV Archive")
        print("  2. Study Archive")
        print("  3. Export master_index.yaml")
        print("  0. ออก")
        choice = input("\n  👉 เลือกเมนู: ").strip()
        if   choice == "1": menu_mv()
        elif choice == "2": menu_study()
        elif choice == "3": export_master()
        elif choice == "0":
            print("  Bye!"); break

if __name__ == "__main__":
    main()