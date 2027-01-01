#!/usr/bin/env python3
"""Ski areas within a day trip (ROADMAP A66, 2026-12-30). Runs beside the Wisp report in the public feed repo.

    python3 slopes/fetch_ski_nearby.py --out ski-nearby.json     # hub/ski-nearby.json is copied next to this file

Also the two state parks' cross-country and sledding reports (A69), read from their own pages.
Takes the hand-kept facts and adds each resort's report from OnTheSnow, read the same way as Wisp's.
A resort that can't be read keeps its last report (the page shows the date and drops it once it is old).
"""
import html as H, json, re, sys, urllib.request
from datetime import date, datetime, timedelta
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


def lines(html):
    s = H.unescape(re.sub(r'<[^>]+>', '\n', re.sub(r'<(script|style)[\s\S]*?</\1>', '', html))).replace('\u200b', '')
    return [x for x in (re.sub(r'\s+', ' ', l).strip() for l in s.split('\n')) if x]


def trail_report(html):
    """Snow trails (A69): the dated ski report on a Maryland state park page. Only what it plainly says; anything unclear is left out."""
    L = lines(html); day = None; body = []
    for i, l in enumerate(L):
        m = re.match(r'(?:.*(?:ski|snow|trail|winter)[^:]*\(?updated:? *)?(\d{1,2})/(\d{1,2})/(\d{2,4})\)?:?\s*(.*)$', l, re.I)
        w = None if m else re.match(r'([A-Z][a-z]+ \d{1,2}, \d{4}):\s*(.*)$', l)
        if not (m or w): continue
        if m: y = int(m[3]); d, rest = date(y + 2000 if y < 100 else y, int(m[1]), int(m[2])), m[4]
        else: d, rest = datetime.strptime(w[1], '%B %d, %Y').date(), w[2]
        body = [rest]
        for x in L[i + 1:i + 14]:
            if re.match(r'(park )?reservations|garrett county|[\d-]{12,}$', x, re.I): break
            body.append(x)
        if re.search(r'\b(snow|ski|groom)', ' '.join(body), re.I): day = d; break
    if not day: return None
    said = [s.strip() for s in re.split(r'(?<=[.!])\s+(?=[A-Z])', re.sub(r'\b([ap])\.m\.', r'\1m', ' '.join(body))) if s.strip()]
    no = lambda s: re.search(r"\b(not|no|never|unable|cannot|can't|without|closed|unavailable|suspended)\b", s, re.I)
    r = {'reportedAt': day.isoformat()}
    for s in said:
        m = re.search(r'(\d+)(?:\s*(?:-|to)\s*(\d+))?\s*(?:inches|inch|")[^.]*\bsnow', s, re.I)
        if m and 'snow' not in r: r['snow'] = int(m[1])
        elif re.search(r'\bno snow\b', s, re.I): r['snow'] = 0
        if re.search(r'\bgroom', s, re.I):
            if not no(s):
                r['groomed'] = True; t = re.search(r'\bThe (.{3,80}?) trails? (?:was|were|is|are|has been|have been)\b', s, re.I)
                if t: r['groomedTrails'] = t[1]
                ago = 1 if re.search(r'\byesterday\b', s, re.I) else 0 if re.search(r'\b(today|this morning)\b', s, re.I) else None
                if ago is not None: r['groomedOn'] = (day - timedelta(days=ago)).isoformat()
            elif 'groomed' not in r: r['groomed'] = False
        if re.search(r'\brent', s, re.I) and re.search(r'\b(skis?|snowshoes?)\b', s, re.I):
            r['rentals'] = not no(s); t = re.search(r'(\d{1,2}(?::\d\d)?) ?(am|pm) ?(?:to|-|–) ?(\d{1,2}(?::\d\d)?) ?(am|pm)', s, re.I)
            if t and r['rentals']: r['rentalHours'] = f'{t[1]} {t[2].upper()} to {t[3]} {t[4].upper()}'
        if re.search(r'\bsled', s, re.I): r['sledding'] = not no(s)
        if re.search(r'\bthin\b', s, re.I): r['thin'] = True
    return r if len(r) > 1 else None


def build(cfg, old, read=get):
    was = {r['id']: r.get('now') for r in (old or {}).get('resorts', [])}
    out = {'schemaVersion': 1, 'sourceLabel': 'OnTheSnow', 'wisp': {'schedule': cfg['wisp']['schedule'], 'hoursFrom': cfg['wisp']['hoursFrom'], 'tubing': cfg['wisp'].get('tubing'), 'ages': cfg['wisp'].get('ages')}, 'resorts': []}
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
    had = {t['id']: t.get('now') for t in (old or {}).get('trails', [])}; out['trails'] = []
    for c in cfg.get('trails', []):
        t = dict(c)
        try: n = trail_report(read(c['report']))
        except Exception as e: n = None; print(f"::warning::{c['name']}: {e}")
        if n or had.get(c['id']): t['now'] = n or had[c['id']]
        out['trails'].append(t)
    return out


def main():
    to = Path(sys.argv[sys.argv.index('--out') + 1])
    cfg = json.loads((HERE / 'ski-nearby.json').read_text(encoding='utf-8'))
    old = json.loads(to.read_text(encoding='utf-8')) if to.exists() else {}
    new = build(cfg, old)
    if new != old: to.write_text(json.dumps(new, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    for t in new['trails']: print(t['name'], t.get('now'))
    for r in new['resorts']: print(r['name'], (r.get('now') or {}).get('runs'))


if __name__ == '__main__':
    main()
