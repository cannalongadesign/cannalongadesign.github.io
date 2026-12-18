"""Send every URL in sitemap.xml to IndexNow. Run from the repo root: python3 -I .github/indexnow.py"""
import glob, json, os, re, sys, urllib.error, urllib.request

HOST = 'cannalongadesign.com'
keys = [f[:-4] for f in glob.glob('*.txt') if re.fullmatch(r'[0-9a-f]{32}\.txt', f)]
if len(keys) != 1:
    sys.exit(f'expected one <32-hex-key>.txt at the repo root, found {keys}')
key = keys[0]
urls = re.findall(r'<loc>([^<]+)</loc>', open('sitemap.xml').read())
body = json.dumps({'host': HOST, 'key': key, 'keyLocation': f'https://{HOST}/{key}.txt', 'urlList': urls}).encode()
req = urllib.request.Request('https://api.indexnow.org/indexnow', data=body,
                             headers={'Content-Type': 'application/json; charset=utf-8'})
try:
    with urllib.request.urlopen(req, timeout=30) as r:
        status, text = r.status, r.read().decode(errors='replace')
except urllib.error.HTTPError as e:
    status, text = e.code, e.read().decode(errors='replace')
print(f'IndexNow {status} for {len(urls)} URLs {text}'.strip())
sys.exit(0 if status in (200, 202) else 1)
