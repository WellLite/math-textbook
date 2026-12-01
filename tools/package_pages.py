"""Pack the built review site for the Pages dashboard, preserving legacy lesson URLs."""
import argparse
from collections import defaultdict
from hashlib import sha256
import json
import os
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.parse import quote, unquote
from zipfile import ZIP_DEFLATED, ZipFile

from build import MARKER, REVIEW_FILES, REVIEW_SERVICE, ROOT, SITE_FILES, topic_address


def collect(site):
    if not (site / MARKER).is_file():
        raise ValueError('请选择 build.py 生成的教材目录')
    review = (site / REVIEW_SERVICE[0]).is_file()
    files = {Path(name) for name in REVIEW_SERVICE} if review else set()
    redirects = {}
    site_files = SITE_FILES + (REVIEW_FILES if review else ())
    figures = {p.relative_to(ROOT) for p in (ROOT / 'chapters').rglob('*')
               if p.suffix.lower() in {'.svg', '.png', '.jpg', '.jpeg', '.gif', '.webp'}}
    for prefix in (Path(), Path('adult')):
        files.update(prefix / p for p in [*site_files, *figures, 'chapters/index.html', 'content/map.json'])
        atlas = json.loads((site / prefix / 'content/map.json').read_text())
        for world in atlas['views']:
            if world['id'] == 'overview':
                continue
            files.add(prefix / unquote(world['overviewPage']))
            for node in world['nodes']:
                lesson = Path(unquote(node['readingPage']))
                files.add(prefix / lesson)
                alias = topic_address(world['id'], node['id'])
                if not prefix.parts and alias != lesson and (site / alias).is_file():
                    redirects[Path(alias)] = '/' + node['readingPage'].removesuffix('.html')
    built = {p.relative_to(site) for p in site.rglob('*') if p.is_file()}
    expected = files | set(redirects) | {Path(MARKER), Path('.nojekyll')}
    if built != expected:
        raise ValueError(f'构建目录与教材目录不符：{sorted(built ^ expected)[:6]}')
    rules = [f'/{source} {target} 301' for path, target in sorted(redirects.items())
             for source in (path.as_posix(), path.with_suffix('').as_posix())]
    # A Pages 200 rewrite keeps the adult URL (including its resource base)
    # but serves the same-origin shared file. Keep all HTML, maps, and any
    # edition-specific assets as real files, including both sets of note anchors.
    assets = figures | {Path(name) for name in site_files if Path(name).suffix in {'.css', '.js'}}
    for path in sorted(assets):
        adult = Path('adult') / path
        if (site / adult).read_bytes() == (site / path).read_bytes():
            files.remove(adult)
            rules.append(f'/{quote(adult.as_posix())} /{quote(path.as_posix())} 200')
    if len(rules) > 2000:
        raise ValueError('跳转数量超出 Pages 网页上传限制')
    return files, '\n'.join(rules) + '\n'


def dashboard_assets(site, files, rules, limit=1000):
    """Group large lesson folders only when the dashboard entry count requires it."""
    generated = {Path('_redirects'): rules.encode()}
    remaining = set(files)
    if len(remaining) + len(generated) <= limit:
        return remaining, generated
    if Path('_worker.js') not in remaining:
        raise ValueError('普通静态站超出仪表板文件限制，请使用命令行上传构建目录')

    # Entire folders move as a unit, so old .html bookmarks and clean paths
    # both go through the same route. Figures and other assets stay static.
    groups = defaultdict(list)
    for path in sorted(files):
        parts = path.parts[1:] if path.parts[:1] == ('adult',) else path.parts
        if (len(parts) == 3 and parts[0] == 'chapters' and parts[1] != '_topics'
                and path.suffix == '.html'):
            groups[path.parent].append(path)
    manifest = {}
    routes = json.loads((site / '_routes.json').read_text())
    for folder, paths in sorted(groups.items(), key=lambda item: (-len(item[1]), str(item[0]))):
        if len(paths) < 2:
            break
        routing = '/' + quote(folder.as_posix()) + '/*'
        routes['include'].append(routing)
        if (site / folder / 'figures').is_dir():
            routes['exclude'].append(routing[:-1] + 'figures/*')
        entries = {}
        used = 2

        def flush():
            data = ('{' + ','.join(entries.values()) + '}').encode()
            digest = sha256(data).hexdigest()[:24]
            asset = Path('lesson-bundles') / (digest + '.json')
            generated[asset] = data
            for key in entries:
                manifest[key][0] = '/' + asset.as_posix()
            entries.clear()

        for path in paths:
            key = '/' + quote(path.with_suffix('').as_posix())
            raw = (site / path).read_bytes()
            item = json.dumps(key) + ':' + json.dumps(raw.decode('utf-8'), ensure_ascii=False)
            size = len(item.encode())
            if size + 2 > 512 * 1024:
                raise ValueError(f'单页超过审阅包分片上限：{path}')
            if entries and used + size + 1 > 512 * 1024:
                flush()
                used = 2
            used += size + bool(entries)
            manifest[key] = [None, sha256(raw).hexdigest()[:32], len(raw)]
            entries[key] = item
            remaining.remove(path)
        flush()
        if len(remaining) + len(generated) <= limit:
            break
    if len(remaining) + len(generated) > limit or len(routes['include']) + len(routes['exclude']) > 100:
        raise ValueError('文件或路由数量超出 Pages 网页上传限制')
    marker = 'const packedLessons = {};'
    worker = (site / '_worker.js').read_text()
    if worker.count(marker) != 1:
        raise ValueError('审阅 Worker 与打包器版本不一致，请重新构建')
    script = worker.replace(marker, 'const packedLessons = ' + json.dumps(manifest, separators=(',', ':')) + ';')
    for path, data in [('_worker.js', script), ('_routes.json', json.dumps(routes))]:
        remaining.remove(Path(path))
        generated[Path(path)] = data.encode()
    return remaining, generated


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('site', type=Path)
    parser.add_argument('zip', type=Path, nargs='?', help='省略时仅核对')
    args = parser.parse_args()
    files, rules = collect(args.site)
    files, generated = dashboard_assets(args.site, files, rules)
    if args.zip:
        with NamedTemporaryFile(dir=args.zip.parent, suffix='.zip', delete=False) as tmp:
            staging = Path(tmp.name)
        try:
            with ZipFile(staging, 'w', ZIP_DEFLATED) as archive:
                for path in sorted(files):
                    archive.write(args.site / path, path.as_posix())
                for path, data in sorted(generated.items()):
                    archive.writestr(path.as_posix(), data)
            with ZipFile(staging) as archive:
                if archive.testzip() is not None:
                    raise ValueError('压缩包校验失败')
            os.replace(staging, args.zip)
        finally:
            staging.unlink(missing_ok=True)
    redirects = sum(rule.endswith(' 301') for rule in rules.splitlines())
    rewrites = sum(rule.endswith(' 200') for rule in rules.splitlines())
    print(f'{len(files)+len(generated)} 个公开文件（{redirects} 条旧书签跳转，{rewrites} 条共用资源路径）')


if __name__ == '__main__':
    main()
