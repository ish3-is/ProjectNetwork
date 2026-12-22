"""Optional local PDF review (requires PyMuPDF). Reports classifications, never matched text."""
from pathlib import Path
import json
import re
import pymupdf

patterns = [
    r"[CD]:[\\/](?:Users|Spark)[\\/]",
    r"https?://(?:localhost|127\.0\.0\.1)",
    r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
    r"gh[pousr]_[A-Za-z0-9]{30,}",
]
items, findings = [], []
for source in Path("public/docs").glob("*.pdf"):
    doc = pymupdf.open(source)
    links = [link.get("uri", "") for page in doc for link in page.get_links()]
    content = "\n".join(page.get_text() for page in doc)
    content += json.dumps(doc.metadata) + "\n".join(links)
    matches = [index for index, pattern in enumerate(patterns) if re.search(pattern, content, re.I)]
    active = [xref for xref in range(1, doc.xref_length()) if re.search(r"/S\s*/(?:JavaScript|Launch)|/EmbeddedFiles", doc.xref_object(xref))]
    row = {"file": source.name, "pages": len(doc), "attachments": doc.embfile_count(), "activeObjects": len(active), "textPatternFindings": matches, "links": len(links)}
    items.append(row)
    if matches or active or doc.embfile_count():
        findings.append(source.name)
Path(".qa").mkdir(exist_ok=True)
Path(".qa/pdf-security.json").write_text(json.dumps({"files": items, "pages": sum(row["pages"] for row in items), "findings": findings}, indent=2), encoding="utf-8")
print(f"PDF files: {len(items)}; pages: {sum(row['pages'] for row in items)}; findings: {len(findings)}")
if findings:
    raise SystemExit(1)
