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
# HOLIDAY (12/24): Tony, "a special holiday meditation maybe with music in Japanese and Lithuanian and Spanish ... a song but it's also
# meditative and it has a breathing in it". Real notation only.
# FUYU NO YORU 冬の夜 (Jinjo shogaku shoka, 1912, public domain), verse 1 only, notes as in the LilyPond score in the Japanese Wikipedia
# article (G major, 4/4), sung slowly at quarter = 50. Melismas (beamed pairs) carry the syllable's vowel.
R_ = None
F = {'1': [(67,'と',1.5),(71,'も',.5),(71,'し',1),(69,'び',.5),(67,'い',.5),(62,'ち',1.5),(64,'い',.5),(62,'か',1),(67,'く',1),
           (71,'き',1.5),(74,'ぬ',.5),(74,'ぬ',1),(71,'う',.5),(67,'う',.5),(69,'は',1.5),(71,'は',.5),(69,'わ',1),(R_,'',1)],
     '2': [(62,'は',1.5),(64,'あ',.5),(62,'る',1),(67,'の',.5),(69,'お',.5),(71,'あ',1.5),(71,'そ',.5),(69,'び',1),(67,'の',1),
           (69,'た',1.5),(74,'の',.5),(69,'し',1),(69,'さ',1),(69,'か',1.5),(71,'た',.5),(67,'る',1),(R_,'',1)],
     '3': [(67,'い',1.5),(71,'な',.5),(71,'ら',1),(69,'ぶ',.5),(67,'う',.5),(62,'こ',1.5),(64,'ど',.5),(62,'も',1),(67,'わ',1),
           (71,'ゆ',1.5),(74,'う',.5),(74,'び',1),(71,'を',.5),(67,'お',.5),(69,'お',1),(69,'り',.5),(71,'つ',.5),(69,'つ',1),(R_,'',1)],
     '4': [(62,'ひ',1.5),(64,'い',.5),(62,'か',1),(67,'ず',.5),(69,'う',.5),(71,'か',1.5),(71,'ぞ',.5),(69,'え',1),(67,'て',1),
           (69,'よ',1.5),(74,'ろ',.5),(69,'こ',1),(69,'び',1),(69,'い',1.5),(71,'さ',.5),(67,'む',1),(R_,'',1)],
     '5': [(69,'い',1.5),(71,'ろ',.5),(69,'り',.5),(67,'び',.5),(66,'わ',.5),(64,'あ',.5),(62,'と',.5),(64,'お',.5),(66,'ろ',.5),(R_,'',.5),
           (69,'と',.5),(71,'お',.5),(69,'ろ',.5),(R_,'',.5),(74,'そ',1.5),(71,'お',.5),(72,'と',.5),(71,'お',.5),(69,'わ',.5),(67,'あ',.5),
           (66,'ふ',.5),(67,'う',.5),(69,'ぶ',.5),(71,'う',.5),(67,'き',1),(R_,'',1)]}
for k, seq in F.items():
    assert abs(sum(b for n, l, b in seq) - 16) < 1e-9, k
    sing('fuyu-%s-himari' % k, seq, 50, 'himari'); sing('fuyu-%s-kigashima' % k, seq, 50, 'kigashima', shift=-12)
    sing('fuyu-%s-himari-hum' % k, [(n, 'ん' if n is not None else '', b) for n, l, b in seq], 50, 'himari')
# NOCHE DE PAZ: Silent Night (Franz Gruber, 1818, public domain), the contemporary melody as in the score in the English Wikipedia
# article "Silent Night" (C major, 6/8), moved down to G. Only the first line in Spanish, "Noche de paz, noche de amor", which every
# Spanish version shares; the rest of the melody hummed. Durations in eighths; 150 eighths a minute, so a dotted quarter = 1.2 s, the same pulse.
SN = [(67,1.5),(69,.5),(67,1),(64,3), (67,1.5),(69,.5),(67,1),(64,3), (74,2),(74,1),(71,3), (72,2),(72,1),(67,3),
      (69,2),(69,1),(72,1.5),(71,.5),(69,1), (67,1.5),(69,.5),(67,1),(64,3), (69,2),(69,1),(72,1.5),(71,.5),(69,1), (67,1.5),(69,.5),(67,1),(64,3),
      (74,2),(74,1),(77,1.5),(74,.5),(71,1), (72,3),(76,3), (72,1.5),(67,.5),(64,1),(67,1.5),(65,.5),(62,1), (60,5),(None,1)]
assert sum(b for n, b in SN) == 72
NP = [(67,'の',1.5),(69,'ちぇ',.5),(67,'で',1),(64,'ぱ',2.5),(64,'す',.5), (67,'の',1.5),(69,'ちぇ',.5),(67,'で',.5),(67,'あ',.5),(64,'も',2.75),(64,'る',.25)]
assert sum(b for n, l, b in NP) == 12
sing('noche-1-himari', NP, 150, 'himari', shift=-5); sing('noche-1-tsumugi', NP, 150, 'tsumugi', shift=-5)
sing('noche-hum-himari', [(n, 'ん' if n is not None else '', b) for n, b in SN], 150, 'himari', shift=-5)
sing('noche-hum-tsumugi', [(n, 'ん' if n is not None else '', b) for n, b in SN], 150, 'tsumugi', shift=-5)
