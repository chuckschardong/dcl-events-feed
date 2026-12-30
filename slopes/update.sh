#!/usr/bin/env bash
# Wisp slopes report for the website and guest guides (dcl-tourism-site ROADMAP A41). Called by "Live roads" every 15 minutes;
# reads the report every second time, 6 AM to 9 PM Eastern, November to April. Publishes only when the report changed.
# Also the other ski areas within a day trip (ROADMAP A66): ski-nearby.json. One failing never stops the other.
# Needs TOKEN and GITHUB_REPOSITORY. Never fails the roads run.
set -u
turn=${1:-1}; m=$(TZ=America/New_York date +%-m); h=$(TZ=America/New_York date +%-H)
[ $((turn % 2)) = 1 ] || exit 0
case $m in 11|12|1|2|3|4) ;; *) exit 0;; esac
[ "$h" -ge 6 ] && [ "$h" -le 20 ] || exit 0
for try in 1 2 3; do
  rm -rf /tmp/slopes-feed; git clone -q --depth 1 --branch main "${FEED_URL:-https://x-access-token:${TOKEN}@github.com/${GITHUB_REPOSITORY}.git}" /tmp/slopes-feed || { sleep 5; continue; }
  cd /tmp/slopes-feed || exit 0
  python3 slopes/fetch_slopes.py --out slopes.json || { echo "::warning::Could not read the slopes report this time"; git checkout -q -- slopes.json; }
  [ -f slopes/fetch_ski_nearby.py ] && { python3 slopes/fetch_ski_nearby.py --out ski-nearby.json || { echo "::warning::Could not read the nearby ski areas this time"; git checkout -q -- ski-nearby.json 2>/dev/null || rm -f ski-nearby.json; }; }
  [ -z "$(git status --porcelain -- slopes.json ski-nearby.json)" ] && exit 0
  python3 - <<'P'
import json
d = json.load(open('slopes.json', encoding='utf-8')); d.pop('_help', None); t = json.dumps(d, indent=2, ensure_ascii=False)
open('slopes.json', 'w', encoding='utf-8').write(t + '\n'); open('slopes.js', 'w', encoding='utf-8').write('window.HUB_SLOPES = ' + t + ';\n')
P
  git add slopes.json slopes.js; [ -f ski-nearby.json ] && git add ski-nearby.json; git commit -qm "Slopes report $(date -u +%Y-%m-%dT%H:%MZ)"
  printf '{"sha":"%s","at":"%s"}\n' "$(git rev-parse HEAD)" "$(date -u +%Y-%m-%dT%H:%MZ)" > version.json; git add version.json; git commit -qm "Newest version"
  if git push -q origin main; then
    # twice: right after a push jsDelivr can still pick up the old copy and keep it for hours (Dec 30)
    echo "Slopes report published"; for wait in 0 75; do sleep $wait; for f in slopes.js slopes.json ski-nearby.json version.json; do curl -s -m 15 "https://purge.jsdelivr.net/gh/${GITHUB_REPOSITORY}@main/$f" >/dev/null || true; done; done; exit 0
  fi
  sleep 5   # someone else published in between: start again from theirs
done
echo "::warning::Could not publish the slopes report this time"; exit 0
