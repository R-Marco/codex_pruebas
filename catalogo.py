"""Actualiza el catálogo local o prepara un sitio estático para GitHub Pages."""
import argparse
import json
import re
import shutil
from html import escape
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent
REPO = 'https://github.com/R-Marco/codex_pruebas/tree/main/'
START = '<!-- inicio: proyectos -->'
END = '<!-- fin: proyectos -->'


def proyectos():
    for folder in sorted(ROOT.iterdir(), key=lambda p: p.name.casefold()):
        if not folder.is_dir() or folder.name.startswith('.') or folder.name in {'_site', 'node_modules', 'tmp', '__pycache__'}:
            continue
        if not (folder / 'README.md').is_file():
            if (folder / 'index.html').exists() or (folder / 'proyecto.json').exists():
                raise SystemExit(f'Falta {folder.name}/README.md')
            continue
        if folder.is_symlink() or any(p.is_symlink() for p in folder.rglob('*')):
            raise SystemExit(f'No se publican enlaces simbólicos en {folder.name}')
        yield folder


def tarjeta(folder):
    readme = (folder / 'README.md').read_text(encoding='utf-8-sig')
    heading = re.search(r'^#[ \t]+([^\n]+)', readme, re.M)
    name = escape(heading[1].strip() if heading else folder.name)
    body = readme[heading.end():] if heading else readme
    summary = escape(' '.join(body.strip().split('\n\n')[0].split()))
    meta = folder / 'proyecto.json'
    options = json.loads(meta.read_text(encoding='utf-8')) if meta.exists() else {}
    web = (folder / 'index.html').is_file()
    category = escape(options.get('categoria', 'Web' if web else 'Proyecto'))
    label = escape(options.get('accion', 'Abrir') if web else 'Ver código')
    slug = quote(folder.name, safe='')
    code = REPO + slug
    url = f'./{slug}/index.html' if web else code
    cover = next((f'portada.{ext}' for ext in ('webp', 'png', 'jpg', 'svg')
                  if (folder / f'portada.{ext}').is_file()), None)
    image = (f'<img src="./{slug}/{cover}" alt="">' if cover else
             '<svg aria-hidden="true"><use href="#marca"/></svg>')
    return f'''    <article>
      <a class="cover" href="{url}" aria-label="{label} · {name}" tabindex="-1">{image}</a>
      <div class="details">
        <span class="category">{category}</span>
        <h2>{name}</h2>
        <p>{summary}</p>
        <div class="actions">
          <a class="open" href="{url}" aria-label="{label} · {name}">{label} <svg aria-hidden="true"><use href="#arrow"/></svg></a>
          <a class="readme" href="{code}#readme" aria-label="Leer documentación de {name}"><svg aria-hidden="true"><use href="#book"/></svg> README</a>
        </div>
      </div>
    </article>'''


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--publicar', action='store_true', help='Crear el directorio _site para Pages')
    args = parser.parse_args()
    folders = list(proyectos())
    cards = '\n'.join(tarjeta(folder) for folder in folders)
    template = (ROOT / 'index.html').read_text(encoding='utf-8')
    before, after = template.split(START)
    _, after = after.split(END)
    html = f'{before}{START}\n{cards}\n    {END}{after}'
    target = ROOT
    if args.publicar:
        target = ROOT / '_site'
        target.mkdir()
        for folder in folders:
            if (folder / 'index.html').is_file():
                shutil.copytree(folder, target / folder.name, ignore=shutil.ignore_patterns(
                    '.*', 'node_modules', '__pycache__', 'README.md', 'AGENTS.md', 'proyecto.json'))
            else:
                for cover in folder.glob('portada.*'):
                    if cover.suffix in {'.png', '.webp', '.svg', '.jpg'}:
                        (target / folder.name).mkdir(exist_ok=True)
                        shutil.copyfile(cover, target / folder.name / cover.name)
    (target / 'index.html').write_text(html, encoding='utf-8')
    print(f'{len(folders)} proyecto(s) en {target.name}/index.html')


if __name__ == '__main__':
    main()
