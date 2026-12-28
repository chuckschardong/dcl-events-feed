#!/usr/bin/env python3
"""Wisp slopes report — ROADMAP A41 (2026-12-14).

Writes hub/slopes.json from OnTheSnow's Wisp snow report, which OnTheSnow takes straight
from the resort. (Wisp's own mountain-report page sits behind a Cloudflare bot check, so a
server can't read it; the site links visitors to it for the full details.)

    python3 scripts/fetch_slopes.py                    # fetch the live page
    python3 scripts/fetch_slopes.py --file page.html   # read a saved copy (tests)
    python3 slopes/fetch_slopes.py --out slopes.json   # in the public feed repo: its always-on checker, every 30 minutes (Dec 28, 2026)

Runs from .github/workflows/fetch-slopes.yml a few times a day, November–April.
Writes only when something changed. If the page can't be read or its layout changes,
it leaves the last good file alone and exits with an error, so the Action shows red.
Standard library only.
"""
import json, re, sys, urllib.request
from datetime import datetime, timezone
from pathlib import Path

URL = 'https://www.onthesnow.com/maryland/wisp/skireport'
WISP = 'https://www.wispresort.com/mountain-report-cams/'
OUT = Path(__file__).resolve().parent.parent / 'hub' / 'slopes.json'
CM = 2.54


def rows_of(html):
    """The page carries its data as numbered rows ("27:{...}") inside self.__next_f.push(...) scripts."""
    chunks = re.findall(r'self\.__next_f\.push\(\[1,"(.*?)"\]\)</script>', html, re.S)
    data = ''.join(json.loads('"' + c + '"') for c in chunks).encode('utf-8')
    rows, i = {}, 0
    while i < len(data):
        m = re.compile(rb'([0-9a-f]+):(?:T([0-9a-f]+),)?').match(data, i)
        if m and m.group(2):   # a text row gives its length in bytes and has no line break after it
            i = m.end() + int(m.group(2), 16)
            continue
        end = data.find(b'\n', i)
        end = len(data) if end < 0 else end
        if m:
            try: rows[m.group(1).decode()] = json.loads(data[m.end():end])
            except ValueError: pass
        i = end + 1
    return rows


def resolve(v, rows, depth=0):
    if depth > 8: return v
    if isinstance(v, str) and re.fullmatch(r'\$[0-9a-f]+', v): return resolve(rows.get(v[1:]), rows, depth + 1)
    if isinstance(v, dict): return {k: resolve(x, rows, depth + 1) for k, x in v.items()}
    if isinstance(v, list): return [resolve(x, rows, depth + 1) for x in v]
    return v


def find(rows, *keys):
    """The first object holding all these keys, however deep it sits."""
    todo = list(rows.values())
    while todo:
        v = todo.pop(0)
        if isinstance(v, dict):
            if all(k in v for k in keys): return v
            todo += v.values()
        elif isinstance(v, list): todo += v
    return None


def inches(cm):
    return None if cm is None else round(cm / CM)


def parse(html):
    rows = rows_of(html)
    rep = find(rows, 'reportStatus', 'updatedAt', 'lifts')
    if not rep:
        raise SystemExit('✖ OnTheSnow page layout not recognised: leaving hub/slopes.json alone')
    r = resolve(rep, rows)
    lifts, runs, terr = r.get('lifts') or {}, r.get('runs') or {}, r.get('terrain') or {}
    if not isinstance(runs.get('total'), int) or not isinstance(lifts.get('total'), int):
        raise SystemExit('✖ OnTheSnow report has no run/lift totals: leaving hub/slopes.json alone')
    st, snow, depths = r.get('status') or {}, r.get('snow') or {}, r.get('depths') or {}
    proj = find(rows, 'projectedOpening') or {}
    level = lambda k: {'open': (terr.get(k) or {}).get('openNum') or 0, 'total': (terr.get(k) or {}).get('total') or 0}
    by = {'green': level('runsBeginner'), 'blue': level('runsIntermediate'), 'black': level('runsAdvanced')}
    ex = level('runsExpert')
    if ex['total']: by['black'] = {'open': by['black']['open'] + ex['open'], 'total': by['black']['total'] + ex['total']}
    tubes, parks = terr.get('tubes') or {}, terr.get('parks') or {}
    night = sorted({d.get('day') for d in (r.get('schedule') or []) if isinstance(d, dict) and d.get('isNight')})
    hours = {str(d.get('day')): [d.get('from', '')[:5], d.get('to', '')[:5]] for d in (r.get('schedule') or []) if isinstance(d, dict) and not d.get('isNight')}
    open_now = (runs.get('open') or 0) > 0 or (lifts.get('open') or 0) > 0
    return {
        'status': 'open' if open_now else 'closed',
        'reportedAt': r.get('updatedAt'),
        'openingDate': st.get('openingDate') or proj.get('projectedOpening'),
        'closingDate': st.get('closingDate') or proj.get('projectedClosing'),
        'runs': {'open': runs.get('open') or 0, 'total': runs['total']},
        'lifts': {'open': lifts.get('open') or 0, 'total': lifts['total']},
        'byLevel': {k: v for k, v in by.items() if v['total']},
        'tubing': None if not tubes.get('total') else (tubes.get('open') or 0) > 0,
        'terrainPark': None if not parks.get('total') else (parks.get('open') or 0) > 0,
        'nightDays': night,          # 0 = Sunday … 6 = Saturday, from Wisp's posted schedule
        'hours': hours,              # day → [from, to] (24-hour clock)
        'snow': {'last24': inches(snow.get('last24')), 'last48': inches(snow.get('last48')), 'last72': inches(snow.get('last72')),
                 'base': inches(depths.get('base') if depths.get('base') is not None else snow.get('base')),
                 'summit': inches(depths.get('summit') if depths.get('summit') is not None else snow.get('summit'))},
        'note': (r.get('comment') or '').strip()[:280],
    }


def main():
    global OUT
    if '--out' in sys.argv: OUT = Path(sys.argv[sys.argv.index('--out') + 1]).resolve()
    if '--file' in sys.argv:
        html = Path(sys.argv[sys.argv.index('--file') + 1]).read_text(encoding='utf-8', errors='replace')
    else:
        req = urllib.request.Request(URL, headers={'User-Agent': 'Mozilla/5.0 (compatible; DCL-Tourism slopes report; +https://deepcreeklake-tourism.netlify.app)'})
        with urllib.request.urlopen(req, timeout=30) as resp:
            html = resp.read().decode('utf-8', errors='replace')
    report = parse(html)
    ov_path = Path(__file__).resolve().with_name('slopes-override.json') if '--out' in sys.argv else OUT.with_name('slopes-override.json')   # Chuck's corrections (e.g. opening day not announced yet)
    ov = json.loads(ov_path.read_text()) if ov_path.exists() else {}
    if report['status'] != 'open' and ov.get('openingDate'):
        tbd = str(ov['openingDate']).lower() == 'tbd'
        report['openingDate'] = None if tbd else ov['openingDate']
        report['openingTbd'] = tbd
    old = json.loads(OUT.read_text()) if OUT.exists() else {}
    # The day Wisp first showed as open this season (Oct to May), so the site and guides can announce it (Dec 27, 2026)
    day = str(report.get('reportedAt') or '')[:10]
    was = old.get('openedOn')
    if was and day and (int(day[:4]) - (int(day[5:7]) < 7)) != (int(was[:4]) - (int(was[5:7]) < 7)): was = None   # a new winter
    if was or report['status'] == 'open': report['openedOn'] = was or day or None
    keep = ('schemaVersion', '_help', 'source', 'sourceLabel', 'details', 'checked')
    if {k: v for k, v in old.items() if k not in keep} == report:
        print(f"No change: {report['status']}, {report['runs']['open']}/{report['runs']['total']} runs")
        return
    data = {
        'schemaVersion': 1,
        '_help': 'Wisp slopes report (ROADMAP A41), written by scripts/fetch_slopes.py. Do not edit by hand. Snow in inches.',
        'source': URL, 'sourceLabel': 'OnTheSnow (reported by Wisp Resort)', 'details': WISP,
        **report,
    }
    OUT.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f"Updated hub/slopes.json: {report['status']}, {report['runs']['open']}/{report['runs']['total']} runs, "
          f"{report['lifts']['open']}/{report['lifts']['total']} lifts, opening {report['openingDate']}")


if __name__ == '__main__':
    main()
