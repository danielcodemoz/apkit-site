"""Capture APKit 0.2.9 running against its own simulated ADB device."""
import os, sys, time, json, tempfile
from pathlib import Path
from PIL import ImageGrab

root = Path.cwd()
app_dir = root / 'desktop'
sys.path.insert(0, str(app_dir))
data = Path(tempfile.mkdtemp())
for key in ['DOWNLOADS','APPDATA','HOME']:
    os.environ['APKIT_'+key] = str(data / key)
os.environ['FAKE_ADB_STATE'] = str(data/'phone')
for tool in ['adb','scrcpy']:
    os.environ['APKIT_'+tool.upper()] = str(app_dir / 'tests/fake' / tool)
lang = sys.argv[1]
out = root / ('shots-'+lang)
out.mkdir(exist_ok=True)
from apkit import config, ui, __version__
assert __version__ == '0.2.9'
cfg = config.load_config()
cfg.mirror_auto_open = cfg.mirror_visible = False
cfg.guide_hide = cfg.guide_done = True
cfg.theme, cfg.last_tab, cfg.lang, cfg.log_level = 'light','device',lang,'info'
config.save_config(cfg)
app = ui.App()
frames, clicks = [], []
def wait(t=.22, until=None):
    limit=time.monotonic()+t
    while time.monotonic()<limit:
        app.update()
        if until and until(): return
        time.sleep(.016)
    if until and not until(): raise AssertionError('timeout at '+app.page)
def snap(t):
    wait(.15)
    # Xvfb has no window manager. Keep idle Tk option lists behind the root.
    if t != 14.55:
        app.lift()
        app.update()
        app.tk.call('raise', '.')
        app.update_idletasks()
    assert app.winfo_width() == 1280
    file=str(len(frames))+'.png'
    ImageGrab.grab(bbox=(0,0,1280,800), xdisplay='').save(out/file)
    frames.append([t,file])
def tap(t,w,action=None):
    x,y=w.winfo_rootx()+w.winfo_width()//2,w.winfo_rooty()+w.winfo_height()//2
    print('Step',t,x,y,flush=True)
    assert 0<=x<1280 and 0<=y<800
    clicks.append([t,x,y])
    if action: action()
    else: w.invoke()
def tab(t,name):
    tap(t,app.tabbar.buttons[name])
    wait(.55)
    app.flush_deferred()
    assert app.page==name
    snap(t+.1)
def state():
    try: return json.loads((data/'phone/state.json').read_text())
    except (OSError,ValueError): return {}
wait(.7)
app.overrideredirect(True)
app.geometry('1280x800+0+0')
wait(18,lambda: app.device_ready and app.dev_info)
app.flush_deferred()
wait(1)
snap(0)
pkg='dev.danielpro.mare'
app.add_entry(config.AppEntry('Maré',pkg,str(root/'Mare.apk')))
wait(.8)
tab(3.35,'apps')
wait(.6)
tap(5.36,app.cards[pkg].b_install)
snap(5.44)
wait(10,lambda: pkg in state().get('installed',{}) and not app.busy)
wait(.85)
snap(6.25)
tap(7.77,app.cards[pkg].b_open)
wait(8,lambda: pkg in state().get('running',{}))
wait(.85)
snap(8.12)
tab(9.9,'errors')
rows = [('info','Maré','Mapa carregado','Map loaded'),('info','GPS','Maputo · 25 °C','Maputo · 25 °C'),('warn','Sync','Ligação lenta','Slow connection'),('error','Sync','Tempo limite excedido','Request timed out'),('info','Maré','Dados locais disponíveis','Local data available'),('info','Sync','Ligação restabelecida','Connection restored')]
for i,(level,tag,pt,en) in enumerate(rows):
    message=pt if lang=='pt' else en
    app.accept_log(level, f'12-12 09:41:0{i}.000  1234  1234 {level[0].upper()} {tag}: {message}')
    if i%2: snap(10.12+.16*i)
tap(12.02,app.search_e,app.search_e.focus_set)
for i,ch in enumerate('Sync'):
    app.search_e.insert('end',ch)
    app.on_filter()
    snap(12.23+i*.16)
reports=[]
app.saved_dialog=lambda title,path: reports.append(Path(path))
app.lift()
tap(14.47,app.exp_btn)
snap(14.55)
menu=app._menus[-1]
clicks.append([15.51, min(1110,app.exp_btn.winfo_rootx()+67),app.exp_btn.winfo_rooty()+62])
app.close_popups()
app.export_errors_txt()
assert reports and 'Sync' in reports[0].read_text(encoding='utf-8') and 'GPS' not in reports[0].read_text(encoding='utf-8')
snap(15.62)
print('Install, launch and filtered report OK')
tab(16.3,'files')
wait(6,lambda: bool(app.fitems))
snap(16.65)
folder=next(i for i in app.tree.get_children() if app.tree.item(i,'text').strip()=='Download')
x,y,w,h=app.tree.bbox(folder)
clicks.append([18.24, app.tree.winfo_rootx()+x+75,app.tree.winfo_rooty()+y+h//2])
app.files_load('/sdcard/Download')
wait(.85)
snap(18.4)
tap(20.45,app.gear)
wait(.7)
app.flush_deferred()
wait(.7)
snap(20.55)
tap(22.32,app._tiles['dark']['outer'],lambda:app.choose_theme('dark'))
wait(.7)
snap(22.43)
tab(24.63,'device')
(out/'timeline.json').write_text(json.dumps([frames,clicks]))
print('Captured',lang,len(frames))
app._stop.set()
app.destroy()
