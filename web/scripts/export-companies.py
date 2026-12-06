"""Export the current company directory to the static React frontend."""

import json
import gzip
import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATABASE = ROOT / "src" / "PolymerIntel.Api" / "polymer.db"
OUTPUT = ROOT / "web" / "src" / "data" / "companies.json"
OUTPUT_GZIP = ROOT / "web" / "src" / "data" / "companies.json.gz"
INTERNET_COMPANIES = ROOT / "web" / "src" / "data" / "internet-injection-companies.json"

WIKIPLAST_INJECTION_PAGES = {
    "c2186", "c2330", "c858", "c1736", "c568", "c1572", "c1006", "c801",
    "c1222", "c802", "c924", "c2420", "c2322", "c2401", "c433", "c583", "c1613",
}

VERIFY = {1: "راستی‌آزمایی‌شده", 2: "نیازمند بازبینی", 3: "ردشده"}
PRIORITY = {1: "کم", 2: "متوسط", 3: "زیاد"}
POLYMERS = {
    "PP": "پلی‌پروپیلن", "LDPE": "پلی‌اتیلن سبک", "HDPE": "پلی‌اتیلن سنگین",
    "LLDPE": "پلی‌اتیلن سبک خطی", "PVC": "پی‌وی‌سی", "PET": "پلی‌اتیلن ترفتالات",
    "ABS": "ای‌بی‌اس", "PC": "پلی‌کربنات", "PA": "پلی‌آمید", "POM": "پلی‌استال",
    "PS": "پلی‌استایرن", "GPPS": "پلی‌استایرن معمولی", "HIPS": "پلی‌استایرن مقاوم",
    "EPS": "پلی‌استایرن انبساطی", "PU": "پلی‌یورتان",
}
DOTNET_EPOCH = datetime(1, 1, 1, tzinfo=timezone.utc)


def date_value(value):
    if value is None:
        return None
    if isinstance(value, (int, float)):
        # DateTimeOffsetToBinaryConverter: 11 low bits contain the offset.
        ticks = (int(value) >> 11) * 1000
        return (DOTNET_EPOCH + timedelta(microseconds=ticks / 10)).isoformat()
    return str(value)


def rows_by_company(db, table, fields):
    result = {}
    for row in db.execute(f"SELECT CompanyId, {fields} FROM {table}"):
        result.setdefault(row[0], []).append(dict(row))
    return result


def main():
    db = sqlite3.connect(DATABASE)
    db.row_factory = sqlite3.Row
    contacts = rows_by_company(db, "CompanyContacts", "Kind, Value, SourceUrl")
    products = rows_by_company(db, "CompanyProducts", "Name, SourceUrl")
    processes = rows_by_company(db, "CompanyProcesses", "Name, SourceUrl")
    materials = rows_by_company(db, "MaterialRequirements", "PolymerCode, GradeHint, ProcessFa, RationaleFa, EvidenceKind, EvidenceUrl, Confidence")
    leads = {r["CompanyId"]: dict(r) for r in db.execute("SELECT CompanyId, Score, Priority, BreakdownFa FROM LeadScores")}

    output = []
    query = """SELECT Id, Name, Industry, Activity, City, Province, Website, VerificationState,
        LastVerifiedAt, DiscoveredAt, SourceUrl, CapacityText, SiteGrade, WebsiteSummary
        FROM Companies WHERE VerificationState != 3 ORDER BY Name COLLATE NOCASE"""
    for row in db.execute(query):
        company = dict(row)
        key = company["Id"]
        company["id"] = company.pop("Id")
        company["name"] = company.pop("Name")
        company["industry"] = company.pop("Industry")
        company["city"] = company.pop("City")
        company["province"] = company.pop("Province")
        company["website"] = company.pop("Website")
        company["capacityText"] = company.pop("CapacityText")
        company["verificationFa"] = VERIFY.get(company.pop("VerificationState"), "نیازمند بازبینی")
        company["lastVerifiedAt"] = date_value(company.pop("LastVerifiedAt"))
        company["discoveredAt"] = date_value(company.pop("DiscoveredAt"))
        company["contacts"] = [
            {"kind": c["Kind"], "value": c["Value"], "sourceUrl": c["SourceUrl"]}
            for c in contacts.get(key, [])
        ]
        company["products"] = [p["Name"] for p in products.get(key, [])]
        company["productsFa"] = "، ".join(company["products"]) or None
        company["processes"] = [p["Name"] for p in processes.get(key, [])]
        company["processesFa"] = "، ".join(company["processes"]) or None
        company["materials"] = [
            {"polymerCode": m["PolymerCode"], "polymerNameFa": POLYMERS.get(m["PolymerCode"], m["PolymerCode"]),
             "gradeHint": m["GradeHint"], "processFa": m["ProcessFa"], "rationaleFa": m["RationaleFa"],
             "evidenceKind": m["EvidenceKind"], "evidenceFa": "مصرف تأییدشده" if m["EvidenceKind"] == 1 else "برآورد؛ نیازمند تأیید",
             "evidenceUrl": m["EvidenceUrl"], "confidence": m["Confidence"]}
            for m in materials.get(key, [])
        ]
        company["phone"] = next((c["value"] for c in company["contacts"] if c["kind"].startswith("تلفن")), None)
        pp = next((m for m in company["materials"] if m["polymerCode"].upper() == "PP" and "تزریق" in m["processFa"]), None)
        company["ppInjectionEvidenceFa"] = ("مصرف PP تزریقی تأیید شده" if pp["evidenceKind"] == 1 else "برآورد PP تزریقی؛ نیازمند تأیید شرکت") if pp else None
        company["ppEvidenceUrl"] = pp["evidenceUrl"] if pp else None
        lead = leads.get(key)
        company["score"] = lead["Score"] if lead else None
        company["priorityFa"] = PRIORITY.get(lead["Priority"]) if lead else None
        company["breakdownFa"] = lead["BreakdownFa"] if lead else None
        company["siteGrade"] = company.pop("SiteGrade")
        company["websiteSummary"] = company.pop("WebsiteSummary")
        company["activity"] = company.pop("Activity")
        company["sourceUrl"] = company["SourceUrl"]
        company["sourceLabel"] = "ویکی‌پلاست"
        source_path = company["sourceUrl"].rstrip("/").rsplit("/", 1)[-1]
        company["injectionWork"] = source_path in WIKIPLAST_INJECTION_PAGES
        company.pop("SourceUrl", None)
        output.append(company)

    internet_companies = json.loads(INTERNET_COMPANIES.read_text(encoding="utf-8"))
    known_ids = {item["id"] for item in output}
    output.extend(item for item in internet_companies if item["id"] not in known_ids)
    output.sort(key=lambda item: item["name"].casefold())

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(output, ensure_ascii=False, separators=(",", ":")) + "\n"
    OUTPUT.write_text(serialized, encoding="utf-8")
    OUTPUT_GZIP.write_bytes(gzip.compress(serialized.encode("utf-8"), compresslevel=9, mtime=0))
    print(f"Exported {len(output)} companies to {OUTPUT}")
    print(f"Compressed static snapshot: {OUTPUT_GZIP.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()

