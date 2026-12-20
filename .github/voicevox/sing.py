"""Songs for the Song Room (12/19 night). Each line or cycle is sung on its own, so the sessions can be built on the Mac with room to breathe.
Voices: Namine Ritsu (lead), Aoyama Ryusei (the deeper male voice), Meimei Himari and Kasukabe Tsumugi (more women's voices).
Each character's own terms are saved next to the songs (policy-*.txt), read from the engine itself."""
import json, os, urllib.request, urllib.parse
E = 'http://localhost:50021'; os.makedirs('out', exist_ok=True)
def get(p): return json.load(urllib.request.urlopen(E + p))
def post(p, body, raw=False):
    r = urllib.request.urlopen(urllib.request.Request(E + p, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'}, method='POST'))
    return r.read() if raw else json.load(r)
VOICES = {'ritsu': ('波音リツ', 3009), 'himari': ('冥鳴ひまり', 3014), 'tsumugi': ('春日部つむぎ', 3008), 'suzumatsu': ('雀松朱司', 3052), 'kigashima': ('麒ヶ島宗麟', 3053), 'kurono': ('玄野武宏', 3011), 'kenzaki': ('剣崎雌雄', 3021), 'jii': ('ちび式じい', 3042)}
singers = get('/singers')
for key, (name, sid) in VOICES.items():
    sp = [s for s in singers if s['name'] == name][0]
    try:
        info = get('/speaker_info?' + urllib.parse.urlencode({'speaker_uuid': sp['speaker_uuid'], 'resource_format': 'url'}))
    except Exception:
        info = get('/speaker_info?' + urllib.parse.urlencode({'speaker_uuid': sp['speaker_uuid']}))
    open('out/policy-%s.txt' % key, 'w').write(name + '\n\n' + info.get('policy', ''))
    print('policy', key, len(info.get('policy', '')))
TEACHER = 6000; FPS = 93.75
def notes(seq, bpm):
    q = 60.0 / bpm; out = [{'key': None, 'frame_length': 30, 'lyric': ''}]
    for key, lyric, beats in seq: out.append({'key': key, 'frame_length': max(1, round(beats * q * FPS)), 'lyric': lyric})
    out.append({'key': None, 'frame_length': 45, 'lyric': ''}); return out
def sing(name, seq, bpm, voice, shift=0):
    seq = [(k + shift if k is not None else None, l, b) for k, l, b in seq]
    q = post('/sing_frame_audio_query?speaker=%d' % TEACHER, {'notes': notes(seq, bpm)})
    open('out/%s.wav' % name, 'wb').write(post('/frame_synthesis?speaker=%d' % VOICES[voice][1], q, raw=True)); print('sang', name)
A4, B4, C5, F4, E4, C4, B3, G4 = 69, 71, 72, 65, 64, 60, 59, 67
L = {1: [(A4,'さ',1),(A4,'く',1),(B4,'ら',2),(A4,'さ',1),(A4,'く',1),(B4,'ら',2)],
     2: [(A4,'や',1),(B4,'よ',1),(C5,'い',1),(B4,'の',1),(A4,'そ',1),(B4,'ら',.5),(A4,'あ',.5),(F4,'わ',2)],
     3: [(E4,'み',1),(C4,'わ',1),(E4,'た',1),(F4,'す',1),(E4,'か',1),(E4,'ぎ',.5),(C4,'い',.5),(B3,'り',2)],
     4: [(A4,'か',1),(B4,'す',1),(C5,'み',1),(B4,'か',1),(A4,'く',1),(B4,'も',.5),(A4,'お',.5),(F4,'か',2)],
     5: [(E4,'に',1),(C4,'お',1),(E4,'い',1),(F4,'ぞ',1),(E4,'い',1),(E4,'ず',.5),(C4,'う',.5),(B3,'る',2)],
     6: [(A4,'い',1),(A4,'ざ',1),(B4,'や',2),(A4,'い',1),(A4,'ざ',1),(B4,'や',2)],
     7: [(E4,'み',1),(F4,'に',1),(B4,'ゆ',.5),(A4,'う',.5),(F4,'か',1),(E4,'ん',4)]}
for i, seq in L.items():                 # this run: a woman's answer (Himari) and the candidate men, each an octave down
    sing('sakura-L%d-himari' % i, seq, 66, 'himari')
    sing('sakura-L%d-himari-slow' % i, seq, 50, 'himari')
    for man in ('suzumatsu', 'kigashima', 'kurono', 'kenzaki', 'jii'):
        try: sing('sakura-L%d-%s' % (i, man), seq, 66, man, shift=-12)
        except Exception as e: print('could not sing', man, e)
raise SystemExit(0)
# a sutartine: sadūto (sa-du-to) and tatato, the parts a second apart, and a third voice on lylio
DU = 'どぅ'
try: post('/sing_frame_audio_query?speaker=%d' % TEACHER, {'notes': notes([(67, DU, 1)], 96)})
except Exception as e: print('no du mora', e); DU = 'ど'
UP = [(G4,'さ',1),(A4,DU,1),(G4,'と',2),(A4,'た',1),(A4,'た',1),(G4,'と',2)]
LO = [(F4,'さ',1),(G4,DU,1),(F4,'と',2),(G4,'た',1),(G4,'た',1),(F4,'と',2)]
TH = [(A4,'り',1),(B4,'り',1),(A4,'お',2),(B4,'り',1),(B4,'り',1),(A4,'お',2)]
for nm, part, v in (('up', UP, 'ritsu'), ('lo', LO, 'himari'), ('th', TH, 'tsumugi')):
    sing('sut-learn-%s' % nm, part, 96, 'ritsu')
    sing('sut-round-%s' % nm, part * 12, 96, v)
