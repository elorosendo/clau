# Monta dist/clau-ecosystem.html (arquivo único; só a fonte Inter vem de fora).
import json, os, subprocess, sys
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
legacy = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, 'data', 'opportunity-map-v1.json')
subprocess.run([sys.executable, '-I', os.path.join(root, 'tools', 'build_data.py'), os.path.join(root, 'data', 'ecosystem.json'), legacy], check=True)
r = lambda p: open(os.path.join(root, p), encoding='utf-8').read()
data = json.loads(r('data/ecosystem.json'))
seed = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
html = r('src/index.template.html').replace('/*CSS*/', r('src/style.css')).replace('/*DATA*/', seed).replace('/*JS*/', r('src/app.js'))
os.makedirs(os.path.join(root, 'dist'), exist_ok=True)
out = os.path.join(root, 'dist', 'clau-ecosystem.html')
open(out, 'w', encoding='utf-8').write(html)
print('built', out, len(html.encode()), 'bytes')
