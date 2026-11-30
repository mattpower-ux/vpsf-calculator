import json
from math import floor

SYSTEM_WEIGHT = {
    "Structure": 5, "Roof": 5, "Windows and doors": 3, "HVAC": 3,
    "Water heater": 2, "Solar panels": 3, "Battery storage": 3,
    "Major appliances": 1, "Waterproofing / envelope": 4,
    "Other major equipment": 1,
}


def insurance_points(value: str) -> int:
    lowered=(value or "").lower()
    if "verified insurer discount" in lowered or "verified insurance discount" in lowered:
        return 15
    if "inspection" in lowered or "qualifying documentation" in lowered:
        return 8
    return 0


def parse_warranty_records(value) -> list[dict]:
    if isinstance(value,list):
        return [record for record in value[:20] if isinstance(record,dict)]
    if not isinstance(value,str) or len(value) > 10000:
        return []
    try:
        records=json.loads(value)
    except (TypeError,ValueError):
        return []
    return [record for record in records[:20] if isinstance(record,dict)] if isinstance(records,list) else []


def warranty_points(records) -> int:
    total=0.0
    for record in parse_warranty_records(records):
        if record.get("status") != "active" or record.get("transferability") == "no":
            continue
        try:
            years=max(0,float(record.get("remainingYears") or 0))
        except (TypeError,ValueError):
            years=0
        if not years:
            continue
        remaining=1 if years >= 10 else .75 if years >= 5 else .4
        coverage={"parts-labor":1,"workmanship":.8,"product":.65,"parts":.6,"performance":.35,"unknown":.25}.get(record.get("coverage"),.25)
        transferable={"verified":1,"unknown":.5}.get(record.get("transferability"),0)
        proration={"nonprorated":1,"prorated":.5,"unknown":.7}.get(record.get("proration"),.7)
        documentation=1 if record.get("documented") else .25
        total += SYSTEM_WEIGHT.get(record.get("system"),1) * remaining * coverage * transferable * proration * documentation
    return min(15,floor(total + .5))
