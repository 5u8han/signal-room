"""Pull the palette and tool names out of the README role cards (public/assets/profile/roles/*.svg)
into src/lib/role-art.json, so the Experience page can draw the same cards in HTML, where the text
is selectable and searchable. Re-run only if the cards change."""
import glob, html, json, os, re

out = {}
for path in sorted(glob.glob('public/assets/profile/roles/*.svg')):
    name = os.path.basename(path)[:-4]
    role_id = name.split('-', 1)[1]
    svg = open(path, encoding='utf-8').read()
    stops = re.findall(r'stop offset="[\d.]+" stop-color="(#[0-9a-fA-F]{3,8})"', svg)
    chips = [html.unescape(t) for t in re.findall(r'<text class="chip"[^>]*>([^<]+)</text>', svg)]
    when = re.search(r'<text class="when"[^>]*fill="(#[0-9a-fA-F]+)"', svg)
    where = re.search(r'<text class="where"[^>]*fill="(#[0-9a-fA-F]+)"', svg)
    out[role_id] = {
        'from': stops[0], 'via': stops[1], 'to': stops[2], 'glow': stops[3],
        'accent': when.group(1) if when else stops[3],
        'sub': where.group(1) if where else '#dfeaea',
        'tools': chips,
    }
with open('src/lib/role-art.json', 'w', encoding='utf-8') as f:
    json.dump(out, f, indent=2, ensure_ascii=False)
    f.write('\n')
print({k: (v['accent'], len(v['tools'])) for k, v in out.items()})
