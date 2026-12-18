"""Run from project root: python pabon-stage3-publication/apply_publication.py"""
from pathlib import Path
import datetime
import hashlib
import json
import re
import shutil
import sys

BUNDLE = Path(__file__).resolve().parent
ROOT = Path.cwd()
KEY = r"(const PABON_SESSION_KEY\s*=\s*)(['\"])([^'\"\r\n]+)\2(;)"

def normalized(text):
    return re.sub(KEY, r"\1'__PRESERVE_EXISTING_KEY__'\4", text.replace('\r\n', '\n'))

def main():
    manifest = json.loads((BUNDLE / 'manifest.json').read_text(encoding='utf-8'))
    prepared = {}
    for name, expected in manifest['existing'].items():
        target = ROOT / name
        if not target.is_file():
            sys.exit('STOP: Run from the project root. Missing: ' + name)
        current = target.read_text(encoding='utf-8-sig')
        if hashlib.sha256(normalized(current).encode()).hexdigest() != expected:
            sys.exit('STOP: File differs from the reviewed version; nothing changed: ' + name)
        replacement = (BUNDLE / 'files' / name).read_text(encoding='utf-8')
        if name.endswith('/ToolPage.tsx'):
            old_key = re.search(KEY, current)
            new_key = re.search(KEY, replacement)
            if old_key is None or new_key is None:
                sys.exit('STOP: Cannot preserve session-storage key; nothing changed.')
            replacement = replacement[:new_key.start()] + old_key.group(0) + replacement[new_key.end():]
        prepared[name] = replacement
    for name in manifest['new']:
        if (ROOT / name).exists():
            sys.exit('STOP: New file already exists; nothing changed: ' + name)
        prepared[name] = (BUNDLE / 'files' / name).read_text(encoding='utf-8')
    stamp = datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')
    backup = ROOT / '.pabon-backups' / ('stage3-publication-' + stamp)
    backup.mkdir(parents=True)
    written = []
    try:
        for name in manifest['existing']:
            copy = backup / name
            copy.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / name, copy)
        for name, text in prepared.items():
            target = ROOT / name
            target.parent.mkdir(parents=True, exist_ok=True)
            written.append(name)
            target.write_text(text, encoding='utf-8', newline='\n')
    except Exception:
        for name in reversed(written):
            target = ROOT / name
            if name in manifest['existing']:
                shutil.copy2(backup / name, target)
            elif target.exists():
                target.unlink()
        raise
    for name in prepared:
        print('Updated:', name)
    print('Backup:', backup.relative_to(ROOT))
    print('Existing session-storage key preserved.')
    print('Next: git diff --check && npm run build')

if __name__ == '__main__':
    main()
