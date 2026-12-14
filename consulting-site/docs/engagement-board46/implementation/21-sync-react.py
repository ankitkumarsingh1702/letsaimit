#!/usr/bin/env python3
"""Synchronize the built #engage revision into the existing React export.

Run the native build first, then this script, then the React build and verifiers.
Python 3.10+; standard library only. --dry-run performs all preflight checks without
writing. --json emits a byte/hash copy report on stdout, suitable for redirection.

Only these React destinations can change:
  src/gallery/engagements.js, reference/engagements.js, public/pages.css,
  reference/current-published/<every existing native dist file>, and the assets
  value in reference/preservation-manifest.json.
All other manifest bytes are retained, including release state, source commit,
versions, timestamps, URLs and audience. Synchronization is not publication.
Neither native dist, historical baselines nor unrelated React code is modified.
The existing file inventory is intentionally required; unexpected additions,
removals or unrelated drift must be reviewed by the integrating owner.
"""

import argparse
from dataclasses import dataclass, field
import hashlib
from html.parser import HTMLParser
import json
import os
from pathlib import Path, PurePosixPath
import re
import sys
import tempfile


class SyncError(Exception):
    pass


def require(condition, message):
    if not condition:
        raise SyncError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def regular(path):
    require(path.is_file() and not path.is_symlink(), f"Required regular file missing: {path}")
    return path


def inventory(root):
    require(root.is_dir() and not root.is_symlink(), f"Required directory missing: {root}")
    files = {}
    for path in sorted(root.rglob('*')):
        require(not path.is_symlink(), f"Symlink is not supported: {path}")
        if path.is_file():
            files[path.relative_to(root).as_posix()] = path
    return files


def json_module(path, prefix, suffix):
    text = regular(path).read_text(encoding='utf-8')
    match = re.fullmatch(prefix + r'\s*(.*?)\s*' + suffix, text, re.DOTALL)
    require(match is not None, f"Expected a JSON-literal module, without executable data expressions: {path}")
    try:
        return json.loads(match.group(1))
    except json.JSONDecodeError as exc:
        raise SyncError(f"Cannot read canonical data in {path}: {exc}") from exc


@dataclass
class Element:
    tag: str
    attrs: dict = field(default_factory=dict)
    children: list = field(default_factory=list)


class Document(HTMLParser):
    VOID = set('area base br col embed hr img input link meta param source track wbr'.split())

    def __init__(self, data):
        super().__init__(convert_charrefs=True)
        self.root = Element('document')
        self.stack = [self.root]
        self.feed(data.decode('utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        node = Element(tag, dict(attrs))
        self.stack[-1].children.append(node)
        if tag not in self.VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in self.VOID:
            self.stack.pop()

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, 0, -1):
            if self.stack[index].tag == tag:
                del self.stack[index:]
                return

    def handle_data(self, data):
        self.stack[-1].children.append(data)


def nodes(root, *, tag=None, class_name=None, element_id=None):
    found = []
    for child in root.children:
        if not isinstance(child, Element):
            continue
        if ((tag is None or child.tag == tag)
                and (class_name is None or class_name in child.attrs.get('class', '').split())
                and (element_id is None or child.attrs.get('id') == element_id)):
            found.append(child)
        found.extend(nodes(child, tag=tag, class_name=class_name, element_id=element_id))
    return found


def only(root, **selector):
    found = nodes(root, **selector)
    require(len(found) == 1, f"Built HTML needs exactly one {selector}; found {len(found)}. Run the native build first.")
    return found[0]


def text_of(node):
    def raw(item):
        return item if isinstance(item, str) else ''.join(raw(child) for child in item.children)
    return ' '.join(raw(node).split())


def signature(node):
    if isinstance(node, str):
        return re.sub(r'\s+', ' ', node) if node.strip() else None
    return (node.tag, sorted(node.attrs.items()),
            [value for child in node.children if (value := signature(child)) is not None])


def check_built_copy(data, previous, content):
    section = only(Document(data).root, element_id='engage')
    old_section = only(Document(previous).root, element_id='engage')
    require(signature(only(section, element_id='engage-title')) ==
            signature(only(old_section, element_id='engage-title')), 'The existing How I work heading changed.')
    for name in ('engagement-board', 'engagement-brief', 'engagement-workspace', 'engagement-toolbar'):
        only(section, class_name=name)
    intro = content['sections']['engagements']['intro']
    headline = content['sections']['engagements']['headline']
    require(text_of(only(section, class_name='engagement-intro')) == intro, 'Built engagement intro differs from canonical copy.')
    require(text_of(only(section, class_name='engagement-overview')) == headline, 'Built engagement overview differs from canonical copy.')
    cta = only(section, tag='a', class_name='engagement-cta')
    require(cta.attrs.get('href') == '/#contact' and text_of(cta) == 'Start a conversation', 'Built engagement CTA changed.')
    options = nodes(section, tag='article', class_name='engagement-option')
    require(len(options) == 4, 'Built HTML must contain all four engagement alternatives.')
    expected_text = ['How I work', intro, 'Start a conversation', headline]
    for option, item in zip(options, content['engagements']):
        require(text_of(only(option, tag='h3')) == item['title'], 'Built engagement title differs from canonical copy.')
        ribbon = only(option, class_name='engagement-ribbon')
        require(text_of(only(ribbon, tag='p')) == item['description'], 'Built engagement paragraph differs from canonical copy.')
        require(len(nodes(option, tag='p')) == 1, 'An engagement description must remain one complete paragraph.')
        expected_text.extend((item['title'], item['description']))
    # Adjacent block tags need not have formatting whitespace in the native HTML.
    require(re.sub(r'\s+', '', text_of(section)) == re.sub(r'\s+', '', ' '.join(expected_text)),
            'Unexpected, missing or reordered engagement copy in native build.')


def asset_value_span(text):
    """Locate the top-level assets value without reformatting other metadata."""
    decoder = json.JSONDecoder()
    index = text.index('{') + 1
    while True:
        while text[index].isspace() or text[index] == ',':
            index += 1
        require(text[index] != '}', 'Preservation manifest has no assets value.')
        key, index = decoder.raw_decode(text, index)
        while text[index].isspace():
            index += 1
        require(text[index] == ':', 'Invalid preservation manifest member.')
        index += 1
        while text[index].isspace():
            index += 1
        start = index
        _, index = decoder.raw_decode(text, index)
        if key == 'assets':
            return start, index


@dataclass
class Copy:
    source: str
    destination: Path
    before: bytes
    after: bytes


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--native', required=True, type=Path, help='Native checkout containing built dist/')
    parser.add_argument('--react', required=True, type=Path, help='Existing React export root')
    parser.add_argument('--dry-run', action='store_true', help='Validate and report without writing')
    parser.add_argument('--json', action='store_true', help='Emit the full byte/hash provenance report as JSON')
    args = parser.parse_args()
    native, react = args.native.resolve(), args.react.resolve()
    require(native.is_dir() and react.is_dir(), 'Both explicit roots must already exist.')
    require(native != react and native not in react.parents and react not in native.parents, 'Native and React roots must be separate trees.')
    dist, reference = native / 'dist', react / 'reference/current-published'
    source_files, reference_files = inventory(dist), inventory(reference)
    require(source_files.keys() == reference_files.keys(),
            'Native/reference file inventories differ; no files will be deleted or silently added. '
            f'Native only: {sorted(source_files.keys() - reference_files.keys())}; '
            f'reference only: {sorted(reference_files.keys() - source_files.keys())}')
    for relative in ('index.html', 'services/index.html', 'pages.css', 'app.js'):
        require(relative in source_files, f'Required native build output missing: {relative}')
    watched = {}

    def read(path):
        regular(path)
        for parent in path.parents:
            require(not parent.is_symlink(), f'Symlink ancestor is not supported: {parent}')
        data = path.read_bytes()
        watched[path] = data
        return data

    for relative in ('src/components/Engagements.jsx', 'scripts/build.mjs', 'scripts/verify-preservation.mjs'):
        read(react / relative)
    content_path = native / 'content.js'
    content = json_module(content_path, r'\s*const\s+content\s*=', r';\s*export\s+default\s+content;\s*')
    react_data_path = react / 'src/data/engagements-data.js'
    react_data = json_module(react_data_path, r'\s*export\s+default', r';\s*')
    require(isinstance(content.get('engagements'), list) and len(content['engagements']) == 4,
            'Canonical content must contain exactly four engagements.')
    require(content['engagements'] == react_data, 'Native/React canonical engagement data differs; data will not be overwritten.')
    require(read(content_path) == read(react / 'reference/content.js'), 'Native/reference canonical content differs outside the permitted renderer sync.')
    read(react_data_path)
    renderer_path = native / 'engagements.js'
    renderer = read(renderer_path)
    require(b'export function engagementsContents' in renderer and b'engagement-board' in renderer,
            'Native renderer is not the integrated engagement board.')
    imports = re.findall(r"\bfrom\s+['\"]([^'\"]+)['\"]", renderer.decode('utf-8'))
    require(imports == ['./section-headings.js'], f'Renderer dependencies need explicit review: {imports}')
    heading = read(native / 'section-headings.js')
    require(heading == read(react / 'src/gallery/section-headings.js') == read(react / 'reference/section-headings.js'),
            'Shared title renderer differs; this sync does not modify it.')
    read(native / 'build.mjs')
    newest_source = max(path.stat().st_mtime_ns for path in (renderer_path, content_path, native / 'build.mjs', native / 'section-headings.js'))
    require(source_files['services/index.html'].stat().st_mtime_ns >= newest_source, 'Native Services HTML is older than its source. Run the native build first.')
    source_bytes = {name: read(path) for name, path in source_files.items()}
    old_reference = {name: read(path) for name, path in reference_files.items()}
    check_built_copy(source_bytes['services/index.html'], old_reference['services/index.html'], content)
    for name, data in source_bytes.items():
        if name not in {'pages.css', 'services/index.html'}:
            require(data == old_reference[name], f'Unrelated native output changed: {name}')

    manifest_path = react / 'reference/preservation-manifest.json'
    manifest_bytes = read(manifest_path)
    manifest_text = manifest_bytes.decode('utf-8')
    manifest = json.loads(manifest_text)
    assets = manifest.get('assets')
    require(isinstance(assets, list) and assets, 'Preservation manifest requires an assets array.')
    seen, new_assets = set(), []
    for record in assets:
        name = record.get('path', '')
        path = PurePosixPath(name)
        require(name and not path.is_absolute() and '..' not in path.parts and '\\' not in name and name == path.as_posix(),
                f'Unsafe manifest asset path: {name!r}')
        require(name not in seen and name in source_bytes, f'Duplicate or missing manifest asset: {name}')
        seen.add(name)
        for data, label in ((read(react / 'public' / name), 'public'), (old_reference[name], 'native reference')):
            require(len(data) == record.get('bytes') and digest(data) == record.get('sha256'),
                    f'Existing {label} asset does not match its manifest: {name}')
        data = source_bytes[name]
        if name != 'pages.css':
            require(len(data) == record.get('bytes') and digest(data) == record.get('sha256'),
                    f'Unrelated canonical asset changed: {name}')
        new_assets.append({**record, 'bytes': len(data), 'sha256': digest(data)})
    shared = {name for name in source_files if name.startswith('assets/') or name.endswith('.css')}
    require(seen == shared and 'pages.css' in seen, 'The asset manifest does not describe the complete native asset/CSS inventory.')
    start, end = asset_value_span(manifest_text)
    replacement = json.dumps(new_assets, ensure_ascii=False, indent=2).replace('\n', '\n  ')
    updated_text = manifest_text[:start] + replacement + manifest_text[end:]
    updated_manifest = json.loads(updated_text)
    require({key: value for key, value in manifest.items() if key != 'assets'} ==
            {key: value for key, value in updated_manifest.items() if key != 'assets'}, 'Publication metadata would change.')
    copies = []

    def plan(source, destination, data):
        require(destination.is_relative_to(react) and not destination.is_relative_to(native), 'Copy destination escaped the React root.')
        copies.append(Copy(str(source), destination, read(destination), data))

    plan(renderer_path, react / 'src/gallery/engagements.js', renderer)
    plan(renderer_path, react / 'reference/engagements.js', renderer)
    plan(dist / 'pages.css', react / 'public/pages.css', source_bytes['pages.css'])
    for name, data in source_bytes.items():
        plan(source_files[name], reference_files[name], data)
    plan('native dist asset bytes; existing metadata retained', manifest_path, updated_text.encode('utf-8'))
    changed = [entry for entry in copies if entry.before != entry.after]
    # Finish every preflight before the first write, and reject concurrent edits.
    for path, data in watched.items():
        require(read(path) == data, f'Input changed while preparing synchronization: {path}')
    if not args.dry_run:
        for entry in changed:
            require(entry.destination.read_bytes() == entry.before, f'Destination changed during sync: {entry.destination}')
            mode = entry.destination.stat().st_mode & 0o777
            temporary = None
            try:
                with tempfile.NamedTemporaryFile(dir=entry.destination.parent, prefix='.' + entry.destination.name + '.sync-', delete=False) as stream:
                    temporary = Path(stream.name)
                    stream.write(entry.after)
                    stream.flush()
                    os.fsync(stream.fileno())
                temporary.chmod(mode)
                os.replace(temporary, entry.destination)
            finally:
                if temporary is not None and temporary.exists():
                    temporary.unlink()
        for entry in copies:
            require(entry.destination.read_bytes() == entry.after, f'Copy verification failed: {entry.destination}')
    report = {
        'mode': 'dry-run' if args.dry_run else 'applied',
        'native': str(native), 'react': str(react),
        'nativeBuildFiles': len(source_files), 'manifestAssets': len(new_assets),
        'changedFiles': len(changed), 'publicationMetadataPreserved': True,
        'publicationPerformed': False, 'historicalBaselinesModified': False,
        'copies': [{'source': entry.source, 'destination': str(entry.destination.relative_to(react)),
                    'changed': entry.before != entry.after, 'bytes': len(entry.after),
                    'sha256': digest(entry.after)} for entry in copies],
    }
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(f"{report['mode']}: {len(changed)} changed files; {len(source_files)} native build files and {len(new_assets)} asset records verified.")
        for entry in changed:
            print(f"  {entry.destination.relative_to(react)} ({len(entry.after)} bytes; sha256 {digest(entry.after)})")
        print('Publication metadata and historical baselines are unchanged. Run the React build and existing verifiers next.')


if __name__ == '__main__':
    try:
        main()
    except (SyncError, OSError, ValueError, KeyError, TypeError) as exc:
        print(f'Sync failed: {exc}', file=sys.stderr)
        sys.exit(1)
