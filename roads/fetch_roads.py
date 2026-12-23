#!/usr/bin/env python3
"""Live road data for the guest guides (dcl-tourism-site ROADMAP GD37).

Reads the Maryland CHART public feeds, keeps what matters for driving to Deep Creek Lake, tests every camera stream,
and writes roads.json. The workflow puts that one file on the "live" branch, so this repo's history doesn't grow.
A feed that fails is left out (and named in "missing"), never shown as "all clear".
"""
import json, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

BASE = 'https://chartexp1.sha.maryland.gov/CHARTExportClientService/'
UA = {'User-Agent': 'DeepCreekLakeGuestGuides/1.0 (+https://deepcreeklake-tourism.netlify.app)'}
# Garrett County plus I-68 through Frostburg
BOX = dict(lat=(39.18, 39.76), lng=(-79.50, -78.88))


def get(url, timeout=25):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
        return r.read().decode('utf-8', 'replace')


def feed(name):
    for wait in (0, 4):
        time.sleep(wait)
        try:
            j = json.loads(get(BASE + name))
            d = j.get('data') if isinstance(j, dict) else j
            if isinstance(d, list) and (not isinstance(j, dict) or j.get('success', True)):
                return d
        except Exception as e:
            print(name, 'failed:', e, file=sys.stderr)
    return None


def near(x):
    try:
        return BOX['lat'][0] <= float(x['lat']) <= BOX['lat'][1] and BOX['lng'][0] <= float(x['lon']) <= BOX['lng'][1]
    except Exception:
        return False


def ours(x):
    return near(x) and str(x.get('county') or 'Garrett') in ('Garrett', 'Allegany', '')


def num(s):
    n = [int(v) for v in re.findall(r'-?\d+', str(s or ''))]
    return n


def text(s):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', str(s or ''))).strip()[:240]


def plays(cam):
    """A camera can say ONLINE while its stream is dead, so ask for the stream itself."""
    base = 'https://%s/rtplive/%s/' % (cam.get('cctvIp'), cam.get('id'))
    if not re.match(r'^https://[a-z0-9.-]+\.maryland\.gov/rtplive/[0-9a-f]+/$', base):
        return False
    try:
        m = get(base + 'playlist.m3u8', 12)
        sub = [l for l in m.splitlines() if l and not l.startswith('#')]
        if not sub or '#EXTM3U' not in m:
            return False
        c = get(sub[0] if sub[0].startswith('https://') else base + sub[0], 12)
        return '#EXTINF' in c
    except Exception:
        return False


def main(out):
    names = dict(events='getEventMapDataJSON.do', closures='getActiveClosureMapDataJSON.do', stations='getRWISMapDataJSON.do',
                 snow='getSEPMapDataJSON.do', cams='getCameraMapDataJSON.do')
    with ThreadPoolExecutor(5) as ex:
        raw = dict(zip(names, ex.map(feed, names.values())))
    now = int(time.time())
    o = {'at': now, 'source': 'Maryland DOT CHART', 'missing': [k for k, v in raw.items() if v is None]}

    if raw['stations'] is not None:
        o['stations'] = []
        for x in filter(near, raw['stations']):
            pv, air, up = num(x.get('pavementTemp')), num(x.get('airTemp')), int((x.get('lastUpdate') or 0) / 1000)
            if not pv or now - up > 3 * 3600 or not -40 <= min(pv) <= 150:
                continue   # no reading, or an old one
            p = str(x.get('precipitationType') or '')
            o['stations'].append({'id': str(x.get('id')), 'name': re.sub(r'\s+', ' ', x.get('name') or ''), 'lat': x['lat'], 'lng': x['lon'], 'road': min(pv),
                                  'air': air[0] if air else None, 'gust': (num(x.get('gustSpeed')) or [None])[0],
                                  'precip': '' if re.search('no data|none', p, re.I) else text(p), 'at': up})
    if raw['cams'] is not None:
        cams = [x for x in raw['cams'] if near(x) and re.fullmatch('[0-9a-f]{20,40}', str(x.get('id')))]
        with ThreadPoolExecutor(8) as ex:
            ok = list(ex.map(plays, cams))
        o['cams'] = [{'id': x['id'], 'name': re.sub(r'\s+', ' ', x.get('description') or ''), 'lat': x['lat'], 'lng': x['lon'], 'ok': good} for x, good in zip(cams, ok)]
    ev = {}
    for key in ('events', 'closures'):
        for x in filter(ours, raw[key] or []):
            t = ' '.join([str(x.get('incidentType') or ''), str(x.get('description') or '')])
            if re.search('signal', t, re.I):
                continue
            ev[x.get('id')] = {'id': x.get('id'), 'text': text(x.get('description')), 'type': text(x.get('incidentType')), 'closed': bool(x.get('closed')),
                               'lanes': text(x.get('lanesStatus')), 'lat': x['lat'], 'lng': x['lon'], 'since': int((x.get('startDateTime') or x.get('createTime') or 0) / 1000)}
    if raw['events'] is not None and raw['closures'] is not None:
        o['events'] = list(ev.values())
    if raw['snow'] is not None:
        o['snow'] = [{'county': text(x.get('name')), 'since': int((x.get('timeDeclared') or 0) / 1000), 'lifted': int(max(x.get('timeLifted') or 0, 0) / 1000), 'note': text(x.get('snowEmergencyExceptionMsg'))}
                     for x in raw['snow'] if re.search('garrett', json.dumps(x), re.I)]
    if len(o['missing']) == len(names):
        sys.exit('Every CHART feed failed; the last file stays up.')
    json.dump(o, open(out, 'w'), separators=(',', ':'))
    print('stations', len(o.get('stations', [])), '| cams', sum(c['ok'] for c in o.get('cams', [])), 'of', len(o.get('cams', [])), 'play | events', len(o.get('events', [])), '| snow', o.get('snow'), '| missing', o['missing'])
    for c in o.get('cams', []):
        print('  ', 'ok  ' if c['ok'] else 'dead', c['id'], c['name'])


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'roads.json')
