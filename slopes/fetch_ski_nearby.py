#!/usr/bin/env python3
"""Ski areas within a day trip (ROADMAP A66, 2026-12-30). Runs beside the Wisp report in the public feed repo.

    python3 slopes/fetch_ski_nearby.py --out ski-nearby.json     # hub/ski-nearby.json is copied next to this file

Takes the hand-kept facts and adds each resort's report from OnTheSnow, read the same way as Wisp's.
A resort that can't be read keeps its last report (the page shows the date and drops it once it is old).
"""
import json, re, sys, urllib.request
from pathlib import Path
import fetch_slopes as S

HERE = Path(__file__).resolve().parent
UA = 'Mozilla/5.0 (compatible; DCL-Tourism slopes report; +https://deepcreeklake-tourism.netlify.app)'


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=30) as r:
        return r.read().decode('utf-8', errors='replace')


def tube_status(html):
    """Canaan Valley's trail report lists each tubing lift, then Open or Closed."""
    words = [w.strip() for w in re.sub(r'<[^>]+>', '\n', re.sub(r'<(script|style)[\s\S]*?</\1>', '', html)).split('\n') if w.strip()]
    said = [words[i + 1].lower() for i in range(len(words) - 1) if words[i].lower() == 'tubing lift' and words[i + 1].lower() in ('open', 'closed')]
    return None if not said else 'open' if 'open' in said else 'closed'


def build(cfg, old, read=get):
    was = {r['id']: r.get('now') for r in (old or {}).get('resorts', [])}
    out = {'schemaVersion': 1, 'sourceLabel': 'OnTheSnow', 'wisp': {'schedule': cfg['wisp']['schedule'], 'hoursFrom': cfg['wisp']['hoursFrom'], 'tubing': cfg['wisp'].get('tubing')}, 'resorts': []}
    for c in cfg['resorts']:
        r = {k: v for k, v in c.items() if not k.startswith('_') and k != 'onTheSnow'}
        if c.get('onTheSnow'):
            r['source'] = f"https://www.onthesnow.com/{c['onTheSnow']}/skireport"
            try:
                p = S.parse(read(r['source']))
                r['now'] = {k: p[k] for k in ('status', 'reportedAt', 'runs', 'lifts')} | {'snow': {k: p['snow'][k] for k in ('last24', 'base')}}
            except (SystemExit, Exception) as e:
                print(f"::warning::{c['name']}: {e}")
                if was.get(c['id']): r['now'] = was[c['id']]
        if c['id'] == 'canaan-valley' and c.get('tubing'):   # its own page says whether the tube park is running
            try: said = tube_status(read(c['tubing']['from']))
            except Exception as e: said = None; print(f"::warning::{c['name']} tubing: {e}")
            if said: r['tubing'] = {**c['tubing'], 'status': said}
        out['resorts'].append(r)
    return out


def main():
    to = Path(sys.argv[sys.argv.index('--out') + 1])
    cfg = json.loads((HERE / 'ski-nearby.json').read_text(encoding='utf-8'))
    old = json.loads(to.read_text(encoding='utf-8')) if to.exists() else {}
    new = build(cfg, old)
    if new != old: to.write_text(json.dumps(new, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    for r in new['resorts']: print(r['name'], (r.get('now') or {}).get('runs'))


if __name__ == '__main__':
    main()
