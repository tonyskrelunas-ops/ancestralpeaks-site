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
# YUKI 雪 (Jinjo shogaku shoka, 1911, public domain): the notes as in the score in the Japanese Wikipedia article (F major, 2/4),
# moved up a whole step to G so it sits with the sutartine's F-A / G-B. Sung slowly (quarter = 50), the same pulse as the sutartine.
R_ = None
Y = {'11': [(72,'ゆ',.75),(74,'う',.25),(72,'き',.75),(74,'や',.25),(72,'こ',.5),(72,'ん',.5),(69,'こ',.5),(R_,'',.5),
            (69,'あ',.75),(70,'ら',.25),(69,'れ',.75),(70,'や',.25),(69,'こ',.5),(69,'ん',.5),(65,'こ',.5),(R_,'',.5)],
     '12': [(69,'ふ',1),(65,'て',.5),(67,'わ',.5),(69,'ふ',1),(65,'て',.5),(67,'わ',.5),(69,'ず',.75),(70,'ん',.25),(72,'ず',.5),(72,'ん',.5),(67,'つ',.75),(69,'も',.25),(67,'る',.5),(R_,'',.5)],
     '13': [(72,'や',.75),(74,'あ',.25),(72,'ま',.75),(74,'も',.25),(72,'の',.5),(72,'は',.5),(69,'ら',.5),(69,'も',.5),(69,'わ',.75),(70,'た',.25),(69,'ぼ',.75),(70,'し',.25),(69,'か',.5),(69,'ぶ',.5),(65,'り',.5),(R_,'',.5)],
     '14': [(74,'か',1),(72,'れ',.5),(69,'き',.5),(72,'の',.5),(72,'こ',.5),(69,'ら',.5),(65,'ず',.5),(69,'は',.5),(69,'な',.5),(67,'が',.75),(67,'さ',.25),(65,'く',1),(R_,'',1)],
     '22': [(69,'ふ',1),(65,'て',.5),(67,'も',.5),(69,'ふ',1),(65,'て',.5),(67,'も',.5),(69,'ま',.75),(70,'だ',.25),(72,'ふ',.5),(72,'り',.5),(67,'や',.75),(69,'ま',.25),(67,'ぬ',.5),(R_,'',.5)],
     '23': [(72,'い',.75),(74,'い',.25),(72,'ぬ',.75),(74,'わ',.25),(72,'よ',.5),(72,'ろ',.5),(69,'こ',.5),(69,'び',.5),(69,'に',.75),(70,'わ',.25),(69,'か',.75),(70,'け',.25),(69,'ま',.5),(69,'わ',.5),(65,'り',.5),(R_,'',.5)],
     '24': [(74,'ね',1),(72,'こ',.5),(69,'わ',.5),(72,'こ',.5),(72,'た',.5),(69,'つ',.5),(65,'で',.5),(69,'ま',.5),(69,'る',.5),(67,'く',.75),(67,'な',.25),(65,'る',1),(R_,'',1)]}
for k, seq in Y.items():
    assert sum(b for n, l, b in seq) == 8, k
    sing('yuki-%s-himari' % k, seq, 50, 'himari', shift=2); sing('yuki-%s-kigashima' % k, seq, 50, 'kigashima', shift=2 - 12)
    if k[0] == '1': sing('yuki-%s-himari-hum' % k, [(n, 'ん' if n is not None else '', b) for n, l, b in seq], 50, 'himari', shift=2)
