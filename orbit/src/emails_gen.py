import os as _os, sys as _sys; _sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..', 'build'))
from paths import OUT
import os, re
T = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..', 'templates', 'email')
SITE = 'https://nixbys.github.io/strand/'   # each email links to the demo page that continues its flow
BASE = dict(brand='Orbit (demo)', address='Orbit Labs (demo), 100 Example Street.', lang='en', dir='ltr', accent='#d92d1a', on_accent='#ffffff', accent_ink='#c4261a',
            name='Ada', expires='1 hour', action_label='Open Orbit', action_url=SITE, settings_url=SITE + 'settings.html')
DATA = {
  'verify': dict(action_label='Confirm email address', action_url=SITE + 'verify.html'),
  'reset': dict(action_label='Choose a new password', action_url=SITE + 'forgot.html'),
  'receipt': dict(reference='ORB-4821-0937', date='14 December 2026', total='$54.00', action_label='View your order', action_url=SITE + 'admin-orders.html', items=[('Orbit tee', '$28.00'), ('Desk mat', '$26.00')]),
  'notification': dict(title='Mika replied to your post', summary='Mika Kato replied to "Saturday run": "Count me in, see you at 8."', action_label='Read the reply', action_url=SITE + 'feed.html'),
}
def fill(s, d):
    s = re.sub(r'\{\{#items\}\}(.*?)\{\{/items\}\}', lambda m: ''.join(m.group(1).replace('{{item}}', a).replace('{{price}}', b) for a, b in d.get('items', [])), s, flags=re.S)
    return re.sub(r'\{\{(\w+)\}\}', lambda m: str(d.get(m.group(1), m.group(0))), s)
os.makedirs(f'{OUT}/emails', exist_ok=True)
for k, extra in DATA.items():
    d = dict(BASE, **extra)
    for ext in ('html', 'txt'):
        out = fill(open(f'{T}/{k}.{ext}').read(), d)
        assert '{{' not in out, (k, ext)
        open(f'{OUT}/emails/{k}.{ext}', 'w').write(out)
print('emails ok')
