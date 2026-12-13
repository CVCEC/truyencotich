"""Phân giọng cho robot VieNeu (CVCEC 13-12-2026): ghi giong-ai/giong.tsv theo tên tệp.

Lời Trâu Con → Hải Đăng: lời mở đầu (tNN-mo-dau), lời chen vào trang (tNN-pKK-tc),
thông điệp cuối truyện (tNN-thong-diep, Trâu Con nói với các bạn, xưng "mình").
Tên truyện (p00), lời truyện từng trang (pKK), thẻ nhân vật (nvK) cũng → Hải Đăng, vì giao diện ghi "Trâu Con đọc" (CVCEC 13-12-2026).
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
ra = ['tep\tgiong\tly_do']
for l in (ROOT / 'giong-ai/can-doc.tsv').read_text(encoding='utf-8').splitlines()[1:]:
    tep = l.split('\t')[0]
    if not tep:
        continue
    if re.search(r'-mo-dau\.mp3$', tep):
        ra.append(f'{tep}\thai-dang\tlời mở đầu của Trâu Con')
    elif re.search(r'-p\d+-tc\.mp3$', tep):
        ra.append(f'{tep}\thai-dang\tTrâu Con chen vào trang')
    elif tep.endswith('-thong-diep.mp3'):
        ra.append(f'{tep}\thai-dang\tthông điệp Trâu Con nói với các bạn')
    elif re.search(r'-nv\d+\.mp3$', tep):
        ra.append(f'{tep}\thai-dang\tthẻ nhân vật, Trâu Con đọc (CVCEC 13-12-2026)')
    else:
        ra.append(f'{tep}\thai-dang\tlời truyện, Trâu Con đọc (CVCEC 13-12-2026)')
(ROOT / 'giong-ai/giong.tsv').write_text('\n'.join(ra) + '\n', encoding='utf-8')
print('giong.tsv:', sum('\thai-dang\t' in x for x in ra), 'Hải Đăng ·', sum('\tngoc-huyen\t' in x for x in ra), 'Ngọc Huyền')
