"""Package only reviewed manifest entries. Run from the public repository root."""
from pathlib import Path
import hashlib
import json
import zipfile

root = Path.cwd().resolve()
manifest = json.loads((root / 'RELEASE-MANIFEST.json').read_text(encoding='utf-8'))
output = root.parent / 'NEXUS-GITHUB-RELEASE.zip'
with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for entry in manifest['files']:
        source = (root / entry['path']).resolve()
        if not source.is_relative_to(root) or not source.is_file():
            raise ValueError('Invalid manifest path')
        if hashlib.sha256(source.read_bytes()).hexdigest() != entry['sha256']:
            raise ValueError('Manifest mismatch: ' + entry['path'])
        archive.write(source, 'NEXUS-GITHUB-RELEASE/' + entry['path'])
    archive.write(root / 'RELEASE-MANIFEST.json', 'NEXUS-GITHUB-RELEASE/RELEASE-MANIFEST.json')
with zipfile.ZipFile(output) as archive:
    assert archive.testzip() is None
checksum = hashlib.sha256(output.read_bytes()).hexdigest()
(root.parent / 'NEXUS-GITHUB-RELEASE.sha256').write_text(checksum + '  ' + output.name + '\n', encoding='ascii')
print(json.dumps({'files': len(manifest['files']), 'bytes': output.stat().st_size, 'sha256': checksum}))
