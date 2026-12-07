"""Запуск усіх перевірок: python3 tests/run.py
Збирає index.html з src/, піднімає два локальні сервери (без акаунтів і з моком Firebase)
і по черзі проганяє flow.py, guest.py, features.py. Знімки екранів — у tests/.out/shots/."""
import os, sys, shutil, subprocess, socket, time
T = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(T); OUT = os.path.join(T, '.out')
def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
subprocess.run([sys.executable, 'build.py'], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
if os.path.exists(os.path.join(ROOT, 'build-check.mjs')): os.remove(os.path.join(ROOT, 'build-check.mjs'))
cfg = {'loc': 'window.FIREBASE_CONFIG = {};', 'cloud': 'window.FIREBASE_CONFIG = { apiKey: "x", authDomain: "x.firebaseapp.com", projectId: "x", appId: "x" };'}
srv, env = [], dict(os.environ)
for name, c in cfg.items():
    d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
    shutil.copy(os.path.join(ROOT, 'index.html'), d)
    open(os.path.join(d, 'config.js'), 'w').write(c)
    p = free_port(); env[name.upper()] = f'http://127.0.0.1:{p}/'
    srv.append(subprocess.Popen([sys.executable, '-m', 'http.server', str(p), '--bind', '127.0.0.1'], cwd=d, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
time.sleep(1)
failed = []
try:
    for t in (sys.argv[1:] or ['flow.py', 'guest.py', 'features.py']):
        r = subprocess.run([sys.executable, os.path.join(T, t)], env=env)
        if r.returncode: failed.append(t)
finally:
    for s in srv: s.kill()
print('\nУСЕ ДОБРЕ' if not failed else f'\nПРОВАЛЕНО: {failed}')
sys.exit(1 if failed else 0)
