#!/usr/bin/env python3
"""Give every stylesheet and script link a version made from the file's own contents.

Browsers check every .css and .js file with the server on each visit, so nothing depends on
these versions for visitors to get a change. To refresh them after an edit:

    python tools/stamp.py           rewrite the links in every page
    python tools/stamp.py --check   change nothing; fail if a link is out of date

It also checks that the inline <script> and <style> blocks and style="..." attributes still
match the fingerprints in the Content-Security-Policy in vercel.json.
"""
import base64
import hashlib
import html
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LINK = re.compile(rb'((?:href|src)="/)([^"?#:]+\.(?:css|js))(?:\?v=[^"]*)?(")')
INLINE = re.compile(rb'<(script|style)>(.*?)</\1>', re.S)
ATTR = re.compile(rb'\sstyle="([^"]*)"')


def pages():
    for path in sorted(ROOT.rglob('*.html')):
        if not any(part.startswith('.') or part == 'node_modules' for part in path.relative_to(ROOT).parts):
            yield path


def version(path):
    # line endings differ between Windows and the server; the version must not
    return hashlib.sha1(path.read_bytes().replace(b'\r\n', b'\n')).hexdigest()[:8].encode()


def fingerprint(body):
    return 'sha256-' + base64.b64encode(hashlib.sha256(body).digest()).decode()


def policy():
    config = json.loads((ROOT / 'vercel.json').read_text(encoding='utf-8'))
    for rule in config.get('headers', []):
        for header in rule['headers']:
            if header['key'].startswith('Content-Security-Policy'):
                return header['value']
    return ''


def main():
    check = '--check' in sys.argv
    csp = policy()
    problems = []

    for page in pages():
        name = page.relative_to(ROOT).as_posix()
        before = page.read_bytes()

        def stamp(m):
            target = ROOT / m.group(2).decode()
            if not target.is_file():
                problems.append(f'{name}: links to a missing file /{m.group(2).decode()}')
                return m.group(0)
            return m.group(1) + m.group(2) + b'?v=' + version(target) + m.group(3)

        after = LINK.sub(stamp, before)
        if after != before:
            if check:
                problems.append(f'{name}: a version is out of date; run python tools/stamp.py')
            else:
                page.write_bytes(after)
                print('updated', name)

        text = after.replace(b'\r\n', b'\n')
        inline = [(f'<{m.group(1).decode()}>', m.group(2)) for m in INLINE.finditer(text)]
        inline += [('style attribute', html.unescape(m.group(1).decode()).encode()) for m in ATTR.finditer(text)]
        for what, body in inline:
            if fingerprint(body) not in csp:
                problems.append(f"{name}: inline {what} is not in the policy: '{fingerprint(body)}'")

    for line in problems:
        print(line)
    sys.exit(1 if problems else 0)


if __name__ == '__main__':
    main()
