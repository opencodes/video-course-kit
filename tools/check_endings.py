"""List lines whose heard beginning or ending does not match the script. Usage: python check_endings.py LESSON_DIR...

What it adds: check_voice.py scores the whole line, so an invented sound at the end of a long line can
still pass. This compares only the first and last sounds, using voice/check.json, so it takes seconds.
Read each listed line: numbers heard as digits are false alarms.
"""
import sys,glob,json,re; sys.path.insert(0,str(__import__('pathlib').Path(__file__).parent))
sys.modules['faster_whisper']=type(sys)('faster_whisper'); sys.modules['faster_whisper'].WhisperModel=None
from check_voice import sounds
from narration import words
import difflib
for v in sys.argv[1:]:
    d=v.rstrip('/')+'/'; c=json.load(open(d+'voice/check.json',encoding='utf-8'))
    for l in json.load(open(d+'narration.json',encoding='utf-8')):
        r=c.get(l['id']); 
        if not r: print(d,l['id'],'not checked'); continue
        a,b=[re.sub(r'\W','',sounds(x,words)) for x in (l['say'],r['heard'])]
        m=difflib.SequenceMatcher(None,a,b,autojunk=False).get_matching_blocks(); m=[x for x in m if x.size>1]
        ea=len(a)-(m[-1].a+m[-1].size) if m else 99; eb=len(b)-(m[-1].b+m[-1].size) if m else 99; sb=m[0].b if m else 99
        if eb>2 or ea>3 or sb>2: print(d,l['id'],f'end +{eb} -{ea} start +{sb} |',l['say'][-50:],'|',r['heard'][-50:] if eb>2 or ea>3 else r['heard'][:40])
