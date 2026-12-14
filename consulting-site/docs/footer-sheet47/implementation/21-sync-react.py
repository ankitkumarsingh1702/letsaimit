#!/usr/bin/env python3
"""Synchronize the built footer revision into the existing React export.

Run the native build first. This standard-library tool checks the pinned v46
baseline and all inputs before applying a bounded plan. --dry-run writes nothing.
Only the shared renderer, public/pages.css, Footer.jsx's id, all 61 files in the
existing native snapshot, the manifest assets value and the verifier installation
can change. The original verifier is archived once, without altering its bytes.
Publication metadata is retained verbatim; synchronization is not publication.
After applying, run the React build, current scope verifier and behavior tests.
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


COMMIT = '9a3440e5fee9277c167fb13e2d207512b96d6b63'
OLD_VERIFIER_SHA = '38ef31322d6b9f25f2defb77f50db80d30c218fd0a67ef2ff952bcbb04d10c54'
PINNED = {
    'build.mjs': '9339e7b1776550325ada28e1125d7072f356f82b7dfdc4617eba95f295aa2554',
    'content.js': '1847f9267e25f941a60759468169b81cea860968c72a2cf06b41a39347039fa9',
    'index.html': '523bdf161c847ac581ede491a4182333f54975889ec3613c5a48bb28eb537c39',
    'services-index.html': 'bba4f095f1c0b9c4a98f8a154de67a4ab1f1851fd1ba26c5897e7aa0bdc84ff1',
    'page-chrome.js': '8d980302fb637ecaa7cd6f60695cddb1c569078dde4204c296e6edefa9676c2a',
    'pages.css': 'fe7a80d5d782c42032086552f89f5a6e656f7470e79b4386a33bcf332113c270',
    'preservation-manifest.json': 'e6f5341eedc63ad5435ee2a6b238fbc4c9bc0adb665be3f1ab729736d5393573',
    'production-manifest.json': '15283b60b2fccb54da472e6337019a48515a2770e86cc21785a2a8e8bb2e9e1f',
}
CHANGED_OUTPUTS = {'index.html', 'services/index.html', 'pages.css'}


class SyncError(Exception):
    pass


def require(condition, message):
    if not condition:
        raise SyncError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def no_symlinks(path):
    for current in (path, *path.parents):
        require(not current.is_symlink(), f'Symlink is not supported: {current}')


def inventory(directory):
    no_symlinks(directory)
    require(directory.is_dir(), f'Required directory missing: {directory}')
    result = {}
    for path in sorted(directory.rglob('*')):
        no_symlinks(path)
        if path.is_file():
            result[path.relative_to(directory).as_posix()] = path
        else:
            require(path.is_dir(), f'Unexpected non-file: {path}')
    return result


def safe_name(value):
    require(isinstance(value, str) and value, 'Inventory path must be a nonempty string.')
    path = PurePosixPath(value)
    require(not path.is_absolute() and '..' not in path.parts and '\\' not in value
            and value == path.as_posix(), f'Unsafe inventory path: {value!r}')
    return value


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
        require(len(dict(attrs)) == len(attrs), f'Duplicate HTML attributes on {tag}.')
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


def one(root, **selector):
    found = nodes(root, **selector)
    require(len(found) == 1, f'Expected exactly one HTML element {selector}; found {len(found)}.')
    return found[0]


def signature(node, exclude=None):
    if node is exclude:
        return None
    if isinstance(node, str):
        return re.sub(r'\s+', ' ', node) if node.strip() else None
    return (node.tag, sorted(node.attrs.items()),
            [value for child in node.children if (value := signature(child, exclude)) is not None])


def visible_text(node):
    if isinstance(node, str):
        value = ' '.join(node.split())
        return [value] if value else []
    if node.attrs.get('aria-hidden') == 'true':
        return []
    return [value for child in node.children for value in visible_text(child)]


def footer_and_body(data):
    doc = Document(data).root
    body = one(doc, tag='body')
    top = one(body, element_id='top')
    footer = one(top, tag='footer', class_name='site-footer')
    require(any(child is footer for child in top.children), 'The shared footer must be a direct child of #top.')
    return footer, body


def check_built_page(data, baseline, label, require_new=True):
    footer, body = footer_and_body(data)
    old, old_body = footer_and_body(baseline)
    require(signature(body, footer) == signature(old_body, old), f'{label}: body changed outside the shared footer.')
    if not require_new:
        return footer
    require(footer.attrs == {'class': 'site-footer reading', 'id': 'footer'}, f'{label}: stable footer wrapper missing; build native first.')
    for name in ('footer-stage', 'footer-atmosphere', 'footer-watermark', 'footer-sheet', 'footer-brand-row', 'footer-columns', 'legal-row'):
        one(footer, class_name=name)
    atmosphere = one(footer, class_name='footer-atmosphere')
    require(atmosphere.attrs.get('aria-hidden') == 'true', f'{label}: decorative atmosphere must be aria-hidden.')
    expected = ['LetsAimIt', 'Home', 'Services', 'LetsAimIt Private Limited', 'Bengaluru, India',
                'Email', 'LinkedIn', 'Privacy', 'Back to top', '© 2026 Dhiraj Mishra']
    require(sorted(visible_text(footer)) == sorted(expected), f'{label}: required footer text changed.')
    links, old_links = nodes(footer, tag='a'), nodes(old, tag='a')
    require(len(links) == len(old_links) == 6, f'{label}: exactly six original destinations are required.')
    def metadata(link):
        return {key: value for key, value in link.attrs.items() if key != 'class'}
    require(sorted((metadata(a) for a in links), key=lambda a: a['href']) ==
            sorted((metadata(a) for a in old_links), key=lambda a: a['href']), f'{label}: footer destinations or ARIA changed.')
    require([signature(img) for img in nodes(footer, tag='img')] ==
            [signature(img) for img in nodes(old, tag='img')], f'{label}: genuine footer image attributes changed.')
    for link in links:
        original = next(a for a in old_links if a.attrs.get('href') == link.attrs.get('href'))
        require([signature(svg) for svg in nodes(link, tag='svg')] ==
                [signature(svg) for svg in nodes(original, tag='svg')], f'{label}: original functional SVG changed.')
    privacy = one(footer, tag='button', class_name='privacy-button')
    require(signature(privacy) == signature(one(old, tag='button', class_name='privacy-button')),
            f'{label}: Privacy button hook changed.')
    require(len(nodes(footer, tag='button')) == 1, f'{label}: unexpected footer control.')
    return footer


def asset_value_span(text):
    """Locate one top-level assets value; retain every other literal byte."""
    decoder, index = json.JSONDecoder(), text.index('{') + 1
    spans = []
    while True:
        while index < len(text) and (text[index].isspace() or text[index] == ','):
            index += 1
        require(index < len(text), 'Incomplete preservation manifest.')
        if text[index] == '}':
            break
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
            spans.append((start, index))
    require(len(spans) == 1, 'Manifest needs exactly one top-level assets value.')
    return spans[0]


@dataclass
class Copy:
    source: str
    destination: Path
    before: bytes | None
    after: bytes


def stage_file(path, data, mode):
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(dir=path.parent, prefix='.' + path.name + '.footer-sync-', delete=False) as stream:
            temporary = Path(stream.name)
            stream.write(data)
            stream.flush()
            os.fsync(stream.fileno())
        temporary.chmod(mode)
        return temporary
    except BaseException:
        if temporary is not None:
            temporary.unlink(missing_ok=True)
        raise


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--native', required=True, type=Path, help='Managed native checkout with an up-to-date dist/')
    parser.add_argument('--react', required=True, type=Path, help='Existing separate React export')
    parser.add_argument('--verifier', type=Path, default=Path(__file__).with_name('20-verify-footer-scope.mjs'), help='New footer verifier; defaults to the sibling 20 artifact')
    parser.add_argument('--dry-run', action='store_true', help='Perform the complete preflight without writes')
    parser.add_argument('--json', action='store_true', help='Emit the complete copy/hash report on stdout')
    args = parser.parse_args()
    for path in (args.native.absolute(), args.react.absolute(), args.verifier.absolute()):
        no_symlinks(path)
    native, react, verifier_path = args.native.resolve(), args.react.resolve(), args.verifier.resolve()
    require(native.is_dir() and react.is_dir(), 'Both roots must already exist.')
    require(native != react and native not in react.parents and react not in native.parents, 'Native and React roots must be separate.')
    watched = {}

    def read(path, optional=False):
        no_symlinks(path)
        require(path.parent.is_dir(), f'Destination parent is missing: {path.parent}')
        if optional and not path.exists():
            data = None
        else:
            require(path.is_file(), f'Required regular file missing: {path}')
            data = path.read_bytes()
        if path in watched:
            require(watched[path] == data, f'Input changed during preflight: {path}')
        watched[path] = data
        return data

    history = react / 'docs/history/version-46'
    baseline = {name: read(history / name) for name in PINNED}
    for name, expected in PINNED.items():
        require(digest(baseline[name]) == expected, f'Pinned v46 baseline changed: {name}')
    old_manifest = json.loads(baseline['preservation-manifest.json'])
    production = json.loads(baseline['production-manifest.json'])
    require(production.get('baselineVersion') == 46 and production.get('baselineCommit') == COMMIT,
            'Production baseline identity is not v46.')
    expected_files = {safe_name(item['path']): item for item in production['files']}
    require(len(expected_files) == len(production['files']) == 61, 'Pinned production inventory must contain exactly 61 unique files.')
    dist, snapshot = native / 'dist', react / 'reference/current-published'
    source_files, snapshot_files = inventory(dist), inventory(snapshot)
    for label, files in (('native', source_files), ('bundled snapshot', snapshot_files)):
        require(set(files) == set(expected_files),
                f'Unexpected {label} production inventory (including QA files). '
                f'Added: {sorted(set(files) - set(expected_files))}; missing: {sorted(set(expected_files) - set(files))}')
    source = {name: read(path) for name, path in source_files.items()}
    previous = {name: read(path) for name, path in snapshot_files.items()}
    for name, item in expected_files.items():
        if name not in CHANGED_OUTPUTS:
            for label, data in (('native', source[name]), ('bundled snapshot', previous[name])):
                require(len(data) == item['bytes'] and digest(data) == item['sha256'], f'Unrelated {label} output changed: {name}')
    for name in ('content.js', 'build.mjs'):
        require(read(native / name) == read(react / 'reference' / name) == baseline[name], f'Unrelated native/reference source changed: {name}')
    renderer_path = native / 'page-chrome.js'
    renderer = read(renderer_path)
    marker = b'export function footerContents'
    offset = baseline['page-chrome.js'].index(marker)
    require(renderer.find(marker) == offset and renderer[:offset] == baseline['page-chrome.js'][:offset], 'Original helper/header prefix must remain byte-identical.')
    require(all(token in renderer for token in (b'footer-stage', b'footer-sheet', b'export const siteFooter', b'id="footer"')), 'Native renderer is not the integrated footer.')
    css = source['pages.css']
    require(len(baseline['pages.css']) == 23980 and len(css) > 23980 and css.startswith(baseline['pages.css']), 'All 23,980 baseline CSS bytes must remain an unchanged prefix.')
    require(b'#top > .site-footer' in css[23980:], 'Footer-scoped CSS is missing.')
    newest_source = max(path.stat().st_mtime_ns for path in (renderer_path, native / 'content.js', native / 'build.mjs'))
    built_footers = []
    for path, baseline_name in (('index.html', 'index.html'), ('services/index.html', 'services-index.html')):
        require(source_files[path].stat().st_mtime_ns >= newest_source, f'{path} is older than native source; run the native build first.')
        built_footers.append(check_built_page(source[path], baseline[baseline_name], path))
        check_built_page(previous[path], baseline[baseline_name], 'existing snapshot ' + path, require_new=False)
    require(signature(built_footers[0]) == signature(built_footers[1]), 'The two native routes must use identical shared footer markup.')

    manifest_path = react / 'reference/preservation-manifest.json'
    manifest_bytes = read(manifest_path)
    manifest_text, manifest = manifest_bytes.decode('utf-8'), json.loads(manifest_bytes)
    assets = manifest.get('assets')
    require(isinstance(assets, list) and len(assets) == 56, 'Current manifest must contain all 56 shared assets.')
    require([item.get('path') for item in assets] == [item['path'] for item in old_manifest['assets']], 'Shared asset paths/order changed.')
    for key in ('projectId', 'audience', 'publicUrl', 'publishedUrl', 'routes'):
        require(manifest.get(key) == old_manifest.get(key), f'Published identity changed: {key}')
    shared = {name for name in source_files if name.startswith('assets/') or name.endswith('.css')}
    require(len(shared) == 56, 'Native shared inventory must contain exactly 56 assets.')
    new_assets = []
    for record in assets:
        name = safe_name(record['path'])
        require(name in shared, f'Unknown shared asset: {name}')
        for label, data in (('public', read(react / 'public' / name)), ('snapshot', previous[name])):
            require(len(data) == record['bytes'] and digest(data) == record['sha256'], f'Existing {label} asset differs from its manifest: {name}')
        if name != 'pages.css':
            require(len(source[name]) == record['bytes'] and digest(source[name]) == record['sha256'], f'Unrelated shared asset changed: {name}')
        new_assets.append({**record, 'bytes': len(source[name]), 'sha256': digest(source[name])})
    require({record['path'] for record in assets} == shared, 'Manifest does not cover all shared assets.')
    start, end = asset_value_span(manifest_text)
    replacement = json.dumps(new_assets, ensure_ascii=False, indent=2).replace('\n', '\n  ')
    updated_manifest = manifest_bytes if new_assets == assets else (manifest_text[:start] + replacement + manifest_text[end:]).encode('utf-8')
    require({k: v for k, v in json.loads(updated_manifest).items() if k != 'assets'} ==
            {k: v for k, v in manifest.items() if k != 'assets'}, 'Publication metadata would change.')

    footer_path = react / 'src/components/Footer.jsx'
    wrapper = read(footer_path)
    old_tag = b'<footer className="site-footer reading" dangerouslySetInnerHTML={{ __html: footerContents(contact) }} />'
    new_tag = b'<footer className="site-footer reading" id="footer" dangerouslySetInnerHTML={{ __html: footerContents(contact) }} />'
    require(wrapper.count(b'<footer') == 1 and (old_tag in wrapper or new_tag in wrapper), 'Unexpected React footer wrapper; id-only update cannot be proven.')
    updated_wrapper = wrapper.replace(old_tag, new_tag)
    verifier = read(verifier_path)
    require(b'Footer-only v46 audit' in verifier and b'export async function verifyFooterScope' in verifier and COMMIT.encode() in verifier,
            'The supplied verifier is not the current footer scope audit.')
    current_verifier_path = react / 'scripts/verify-scoped-revision.mjs'
    current_verifier = read(current_verifier_path)
    archive_path = history / 'verify-scoped-revision.mjs'
    archive = read(archive_path, optional=True)
    if archive is None:
        require(digest(current_verifier) == OLD_VERIFIER_SHA, 'Cannot archive an unexpected previous verifier.')
        archived_bytes = current_verifier
    else:
        require(digest(archive) == OLD_VERIFIER_SHA, 'The historical engagement verifier changed.')
        archived_bytes = archive
        require(digest(current_verifier) == OLD_VERIFIER_SHA or current_verifier == verifier,
                'Current verifier differs from both the original and supplied footer verifier; review before replacing.')

    copies = []

    def plan(origin, destination, after, allow_new=False):
        require(destination.is_relative_to(react) and not destination.is_relative_to(native), 'Destination escaped the separate React root.')
        require(destination not in [entry.destination for entry in copies], f'Duplicate copy destination: {destination}')
        copies.append(Copy(str(origin), destination, read(destination, optional=allow_new), after))

    for relative in ('src/gallery/page-chrome.js', 'reference/page-chrome.js'):
        current = read(react / relative)
        require(current.find(marker) == offset and current[:offset] == baseline['page-chrome.js'][:offset], f'Existing React helper/header prefix changed: {relative}')
        plan(renderer_path, react / relative, renderer)
    plan('existing wrapper plus stable footer id', footer_path, updated_wrapper)
    plan(dist / 'pages.css', react / 'public/pages.css', css)
    for name, data in source.items():
        plan(source_files[name], snapshot_files[name], data)
    plan('native asset bytes; all other metadata retained verbatim', manifest_path, updated_manifest)
    plan('original engagement verifier, unchanged', archive_path, archived_bytes, allow_new=True)
    plan(verifier_path, current_verifier_path, verifier)
    changed = [entry for entry in copies if entry.before != entry.after]

    # Finish every preflight before writes; detect concurrent input/inventory edits.
    for path, data in list(watched.items()):
        require(read(path, optional=data is None) == data, f'Input changed during preflight: {path}')
    require(set(inventory(dist)) == set(source_files) and set(inventory(snapshot)) == set(snapshot_files), 'Production inventory changed during preflight.')
    if not args.dry_run:
        staged, backups, committed = {}, {}, []
        try:
            for entry in changed:
                mode = entry.destination.stat().st_mode & 0o777 if entry.before is not None else 0o644
                staged[entry.destination] = stage_file(entry.destination, entry.after, mode)
                if entry.before is not None:
                    backups[entry.destination] = stage_file(entry.destination, entry.before, mode)
            for entry in changed:
                no_symlinks(entry.destination)
                now = entry.destination.read_bytes() if entry.destination.exists() else None
                require(now == entry.before, f'Destination changed during sync: {entry.destination}')
                if entry.before is None:
                    os.link(staged[entry.destination], entry.destination)  # Refuse a concurrent archive creation.
                else:
                    os.replace(staged[entry.destination], entry.destination)
                committed.append(entry)
            for entry in copies:
                require(entry.destination.read_bytes() == entry.after, f'Copy verification failed: {entry.destination}')
        except BaseException:
            for entry in reversed(committed):
                # Do not overwrite a concurrent edit while rolling back our writes.
                if entry.destination.is_file() and not entry.destination.is_symlink() and entry.destination.read_bytes() == entry.after:
                    if entry.before is None:
                        entry.destination.unlink()
                    else:
                        os.replace(backups[entry.destination], entry.destination)
            raise
        finally:
            for temporary in [*staged.values(), *backups.values()]:
                temporary.unlink(missing_ok=True)
    report = {
        'mode': 'dry-run' if args.dry_run else 'applied', 'native': str(native), 'react': str(react),
        'baselineVersion': 46, 'baselineCommit': COMMIT, 'nativeBuildFiles': 61, 'unchangedProductionFiles': 58,
        'manifestAssets': 56, 'unchangedSharedAssets': 55, 'changedFiles': len(changed),
        'publicationMetadataPreservedVerbatimOutsideAssets': True, 'publicationPerformed': False,
        'existingHistoricalFilesModified': False, 'previousVerifierArchivedSha256': OLD_VERIFIER_SHA,
        'currentVerifierSha256': digest(verifier),
        'verificationStillRequired': ['React build', 'current scope verifier', 'behavior tests', 'real browser measurements'],
        'copies': [{'source': entry.source, 'destination': str(entry.destination.relative_to(react)),
                    'changed': entry.before != entry.after, 'created': entry.before is None,
                    'bytes': len(entry.after), 'sha256': digest(entry.after)} for entry in copies],
    }
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(f"{report['mode']}: {len(changed)} changed files; 61 native files and 56 shared assets verified.")
        for entry in changed:
            print(f'  {entry.destination.relative_to(react)} ({len(entry.after)} bytes; sha256 {digest(entry.after)})')
        print('Publication metadata is unchanged. Run the React build and current verification commands next.')


if __name__ == '__main__':
    try:
        main()
    except (SyncError, OSError, ValueError, KeyError, TypeError, StopIteration) as exc:
        print(f'Sync failed: {exc}', file=sys.stderr)
        sys.exit(1)
