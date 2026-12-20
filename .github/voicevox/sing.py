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
# KAS TAVE, SESIULE (12/20): a two-part sutartine (dvejine), the notes as printed in D. Raciunaite-Vyciniene, "The Archaic Polyphony
# of Lithuanian Sutartines", Lituanus 52:2 (2006): R, the words, on F-A; P, the refrain, on G-B, sung at the same time, 2/4.
# Sung slowly (quarter = 50), the same pulse as the long and slow Sakura, for the Japan-Lithuania song (Tony 12/20).
F4, G4, A4, B4 = 65, 67, 69, 71
def mora(k, alt):
    try: post('/sing_frame_audio_query?speaker=%d' % TEACHER, {'notes': notes([(67, k, 1)], 60)}); return k
    except Exception as e: print('no mora', k, e); return alt
JE, DI = mora('いぇ', 'え'), mora('でぃ', 'で')
R = [(F4,'か',.5),(F4,'た',1),(F4,'べ',.5), (A4,'せ',.5),(A4,'しゅ',1),(F4,'れ',.5), (F4,'ちょ',.5),(F4,'な',.5),(A4,'ぱ',1),
     (F4,'そ',.5),(F4,DI,1),(A4,'の',.5), (F4,'ちゅ',.5),(F4,'と',.5),(A4,JE,1), (F4,'ちゅ',.5),(F4,'て',1),(F4,'れ',.5)]
P = [(G4,'ちゅ',1),(G4,'て',.5),(G4,'れ',.5), (B4,'ちゅ',1),(G4,'て',.5),(G4,'れ',.5), (G4,'ちゅ',1),(B4,'と',.5),(G4,'ちゅ',.5),
     (G4,'て',1),(G4,'れ',1), (G4,'ちゅ',1),(B4,'と',.5),(G4,'ちゅ',.5), (G4,'て',1),(G4,'れ',1)]
assert sum(b for k, l, b in R) == 12 and sum(b for k, l, b in P) == 12
for nm, part, v, sh in (('r-himari', R, 'himari', 0), ('p-ritsu', P, 'ritsu', 0), ('p-kigashima', P, 'kigashima', -12), ('r-kigashima', R, 'kigashima', -12)):
    sing('kt-%s-1' % nm, part, 50, v, shift=sh); sing('kt-%s-6' % nm, part * 6, 50, v, shift=sh)
