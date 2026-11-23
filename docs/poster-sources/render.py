import sys
from playwright.sync_api import sync_playwright
from PIL import Image
jobs=sys.argv[1:] or ['p1','p2','p3']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for j in jobs:
        for m,(w,h) in [('',(1800,600)),('m',(1200,900))]:
            pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2)
            pg.goto(f'file:///home/claude/posters/{j}.html'+('?m' if m else ''))
            pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(600)
            out=f'/home/claude/posters/out_{j}{"_m" if m else ""}.png'
            pg.screenshot(path=out); pg.close()
            im=Image.open(out).convert('RGB'); im.resize((w,h),Image.LANCZOS).save(out.replace('.png','.jpg'),quality=86,optimize=True,progressive=True)
            im.save(out.replace('.png','@2x.jpg'),quality=80,optimize=True,progressive=True)
            im.resize((w//2*1, h//2*1)).save(f'/tmp/prev_{j}{"_m" if m else ""}.jpg')
    b.close()
