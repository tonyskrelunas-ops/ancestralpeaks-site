"""Namine Ritsu (VOICEVOX) sings two short pieces from old, free melodies: the first phrases of Sakura, Sakura (Japanese folk song,
traditional), and a sutartine-style refrain in two parts a second apart (the Lithuanian interlocking way), sung on old sound-words.
Credit as the licence asks: VOICEVOX:波音リツ."""
import json, os, urllib.request
E = 'http://localhost:50021'; os.makedirs('out', exist_ok=True)
def get(p): return json.load(urllib.request.urlopen(E + p))
def post(p, body, raw=False):
    r = urllib.request.urlopen(urllib.request.Request(E + p, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'}, method='POST'))
    return r.read() if raw else json.load(r)
singers = get('/singers'); teacher = None; voice = None
for s in singers:
    for st in s.get('styles', []):
        print(s['name'], st['name'], st['id'], st.get('type'))
        if '波音リツ' in s['name'] or 'リツ' in s['name']:
            if st.get('type') == 'singing_teacher' and teacher is None: teacher = st['id']
            if st.get('type') in ('frame_decode', 'sing') and voice is None: voice = st['id']
teacher = teacher or 6000
print('teacher', teacher, 'voice', voice)
FPS = 93.75
def notes(seq, bpm):
    q = 60.0 / bpm; out = [{'key': None, 'frame_length': 30, 'lyric': ''}]
    for key, lyric, beats in seq: out.append({'key': key, 'frame_length': max(1, round(beats * q * FPS)), 'lyric': lyric})
    out.append({'key': None, 'frame_length': 45, 'lyric': ''}); return out
def sing(name, seq, bpm, vid):
    score = {'notes': notes(seq, bpm)}
    q = post('/sing_frame_audio_query?speaker=%d' % teacher, score)
    wav = post('/frame_synthesis?speaker=%d' % vid, q, raw=True)
    open('out/%s.wav' % name, 'wb').write(wav); print('sang', name, len(wav))
# Sakura, Sakura in its usual key (A minor, the miyako-bushi notes), the lyric as it is sung: "sora wa", "kagiri"; a slur is sung on the vowel
A4, B4, C5, F4, E4, C4, B3 = 69, 71, 72, 65, 64, 60, 59
sakura = [(A4,'さ',1),(A4,'く',1),(B4,'ら',2), (A4,'さ',1),(A4,'く',1),(B4,'ら',2),
          (A4,'や',1),(B4,'よ',1),(C5,'い',1),(B4,'の',1), (A4,'そ',1),(B4,'ら',.5),(A4,'あ',.5),(F4,'わ',2),
          (E4,'み',1),(C4,'わ',1),(E4,'た',1),(F4,'す',1), (E4,'か',1),(E4,'ぎ',.5),(C4,'い',.5),(B3,'り',2)]
DU = 'どぅ'
try: post('/sing_frame_audio_query?speaker=%d' % teacher, {'notes': notes([(67, DU, 1)], 96)})
except Exception as e: print('no du mora, using ど', e); DU = 'ど'
for vid in [3009]:
    sing('sakura-ritsu-%d' % vid, sakura, 66, vid)
    G4, A4, F4 = 67, 69, 65
    upper = [(G4,'さ',1),(A4,DU,1),(G4,'と',2),(A4,'た',1),(A4,'た',1),(G4,'と',2)] * 4
    lower = [(F4,'さ',1),(G4,DU,1),(F4,'と',2),(G4,'た',1),(G4,'た',1),(F4,'と',2)] * 4
    sing('sutartine-upper-%d' % vid, upper, 96, vid); sing('sutartine-lower-%d' % vid, lower, 96, vid)
