# 每日檢查用：抓每條 priceTW.url 的 Apple 台灣官網購買頁，確認 from 起價與 variants 價格都還在頁面上。
# 用法（在 repo 根目錄）：python3 scripts/pricecheck.py；只看有問題的：python3 scripts/pricecheck.py | grep -v "missing=\[\]$"
import re,subprocess
s=open('lib/products.ts',encoding='utf-8').read()
for part in re.split(r'\n  \{\n\s*slug: "',s)[1:]:
    slug=part.split('"')[0]
    m=re.search(r'priceTW:\s*\{\s*from:\s*(\d+).*?url:\s*"([^"]+)"',part,re.S)
    if not m: print(slug,'no priceTW'); continue
    frm,url=int(m.group(1)),m.group(2)
    vb=re.search(r'variants:\s*\[(.*?)\]',part[m.start():],re.S)
    vp=[int(x) for x in re.findall(r'price:\s*(\d+)',vb.group(1))] if vb else []
    html=''
    for i in range(4):
        html=subprocess.run(['curl','-s','-L','--max-time','40',url],capture_output=True).stdout.decode('utf-8','ignore')
        if len(html)>5000: break
    has=lambda n: f'{n:,}' in html or f'"{n}' in html or f'{n}.00' in html or f'>{n}<' in html
    print(f'{slug:20s} from={frm:7d} len={len(html):7d} missing={[p for p in [frm]+vp if not has(p)]}')
