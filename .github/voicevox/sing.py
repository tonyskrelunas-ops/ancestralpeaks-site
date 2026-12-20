"""Songs for the Song Room (12/19 night). Each line or cycle is sung on its own, so the sessions can be built on the Mac with room to breathe.
Voices: Namine Ritsu (lead), Aoyama Ryusei (the deeper male voice), Meimei Himari and Kasukabe Tsumugi (more women's voices).
Each character's own terms are saved next to the songs (policy-*.txt), read from the engine itself."""
import json, os, urllib.request, urllib.parse
E = 'http://localhost:50021'; os.makedirs('out', exist_ok=True)
def get(p): return json.load(urllib.request.urlopen(E + p))
def post(p, body, raw=False):
    r = urllib.request.urlopen(urllib.request.Request(E + p, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'}, method='POST'))
    return r.read() if raw else json.load(r)
VOICES = {'ritsu': ('波音リツ', 3009), 'himari': ('冥鳴ひまり', 3014), 'tsumugi': ('春日部つむぎ', 3008), 'kigashima': ('麒ヶ島宗麟', 3053), 'suzumatsu': ('雀松朱司', 3052), 'kurono': ('玄野武宏', 3011)}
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
# SORAN-BUSHI, the refrain, from the LilyPond score in the Japanese Wikipedia article (A minor, 2/4): the herring fishermen's hauling song
SA = [(67,'や',1),(69,'れ',.5),(72,'ん',.5),(76,'そ',1),(74,'ら',.5),(72,'ん',.5),(76,'そ',1),(74,'ら',.5),(72,'ん',.5)]
SB = [(74,'そ',1),(72,'ら',.5),(67,'ん',.5),(69,'そ',1),(72,'ら',.5),(67,'ん',.5),(69,'そ',1),(69,'ら',.5),(69,'ん',.5),(69,'は',.5),(69,'い',.5),(69,'は',.5),(69,'い',.5)]
for v, sh in (('kigashima', -12), ('suzumatsu', -12), ('kurono', -12), ('ritsu', 0), ('himari', 0)):
    sing('soran-a-%s' % v, SA, 100, v, shift=sh); sing('soran-b-%s' % v, SB, 100, v, shift=sh)
    sing('soran-full-%s' % v, SA + SB, 100, v, shift=sh)
# LYLIO, a sutartine-style round on the old refrain word lylio: two voices a second apart, and a three-voice canon a bar apart
P1 = [(72,'り',1),(72,'り',1),(71,'りょ',2),(72,'り',1),(71,'り',1),(71,'りょ',2)]
P2 = [(71,'り',1),(71,'り',1),(69,'りょ',2),(71,'り',1),(69,'り',1),(69,'りょ',2)]
sing('lylio-learn-1', P1, 84, 'ritsu'); sing('lylio-learn-2', P2, 84, 'ritsu')
for nm, part, v in (('1', P1, 'ritsu'), ('2', P2, 'himari'), ('3', P1, 'tsumugi')):
    sing('lylio-round-%s' % nm, part * 10, 84, v)
raise SystemExit(0)
for i, seq in L.items():                 # LONG AND SLOW: near a resting heart, the man an octave down
    sing('sakura-L%d-kigashima-slow' % i, seq, 50, 'kigashima', shift=-12)
    sing('sakura-L%d-himari-hum' % i, [(k, 'ん', b) for k, l, b in seq], 50, 'himari')
for v, sh in (('ritsu', 0), ('himari', 0), ('kigashima', -12)):   # long held tones on open vowels, for the spaces between
    sing('tone-%s' % v, [(64 + sh, 'あ', 6), (None, '', 2), (67 + sh, 'お', 6), (None, '', 2), (69 + sh, 'う', 8)], 50, v)
# a sutartine: sadūto (sa-du-to) and tatato, the parts a second apart, and a third voice on lylio
DU = 'どぅ'
try: post('/sing_frame_audio_query?speaker=%d' % TEACHER, {'notes': notes([(67, DU, 1)], 96)})
except Exception as e: print('no du mora', e); DU = 'ど'
UP = [(G4,'さ',1),(A4,DU,1),(G4,'と',2),(A4,'た',1),(A4,'た',1),(G4,'と',2)]
LO = [(F4,'さ',1),(G4,DU,1),(F4,'と',2),(G4,'た',1),(G4,'た',1),(F4,'と',2)]
TH = [(A4,'り',1),(B4,'り',1),(A4,'お',2),(B4,'り',1),(B4,'り',1),(A4,'お',2)]
FO = [(B4,'か',1),(C5,'ん',1),(B4,'か',2),(C5,'ん',1),(C5,'ん',1),(B4,'か',2)]
for nm, part, v in (('up', UP, 'ritsu'), ('lo', LO, 'himari'), ('th', TH, 'tsumugi'), ('fo', FO, 'no7')):
    sing('sut-slow-%s' % nm, part * 10, 60, v)        # the round, long and slow, four voices
