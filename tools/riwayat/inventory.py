#!/usr/bin/env python3
"""Inventory Warsh v10 aya_text codepoints without copying corpus verses."""
import collections
import json
import re
import sys
import unicodedata

path = sys.argv[1] if len(sys.argv) > 1 else "vendor/riwayat/kfgqpc/warsh/warshData_v10.json"
with open(path, encoding="utf-8-sig") as file:
    records = json.load(file)
counts = collections.Counter()
first = {}
separators = collections.Counter()
for record in records:
    match = re.fullmatch(r"(.*)([ \u00a0])([\u0660-\u0669]+)", record["aya_text"])
    if not match or int(match[3]) != record["aya_no"]:
        raise ValueError(f"Invalid suffix: {record['sura_no']}:{record['aya_no']}")
    separators[match[2]] += 1
    for char in match[1]:
        counts[char] += 1
        first.setdefault(char, f"{record['sura_no']}:{record['aya_no']}")
print(f"Records: {len(records)}; distinct content codepoints: {len(counts)}")
print("Suffix separators:", ", ".join(f"U+{ord(c):04X}: {n}" for c, n in sorted(separators.items())))
print("\n| Codepoint | Unicode name | Count | First reference |")
print("|---|---|---:|---|")
for char, count in sorted(counts.items(), key=lambda item: ord(item[0])):
    print(f"| U+{ord(char):04X} | {unicodedata.name(char, 'UNKNOWN')} | {count} | {first[char]} |")
