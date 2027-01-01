# The tunes of the Spanish guitar score: seven original pieces that share two themes. usage: python tools/duel_tracks.py outdir [name ...]   writes wav files. The players are in duel.py.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from duel import Song, mix, tune, calibrate, CH
# the theme of the whole score: a long note thrown up, falling back step by step, then a second try that climbs higher
T = 'E5 2, F5 .5, E5 .5, D5 .5, C5 .5 | D5 2, B4 .5, C5 .5, D5 1 | C5 1.5, B4 .5, A4 1, C5 1 | B4 3, E4 .5, G#4 .5 | A5 2, G5 .5, F5 .5, E5 .5, D5 .5 | G5 1.5, F5 .5, D5 1, B4 1 | F5 1, E5 .5, D5 .5, C5 1, A4 1 | G#4 1, B4 1, E5 2'
TC = 'Am G F E Am G F E'
# the second theme: what was lost
U = 'A4 1, C5 1, F5 2 | E5 1.5, D5 .5, D5 2 | G5 3, E5 1 | B4 1, D5 1, G#5 2 | A5 3, E5 1 | F5 1.5, E5 .5, C5 2 | D5 1, E5 1, F5 1, A5 1 | G#5 2, E5 2'
UC = 'F G C E Am F Dm E'
H2 = 'C5 2, A4 1, G#4 1 | B4 2, G4 2 | A4 2, F4 2 | G#4 3, B4 1 | E5 2, C5 2 | D5 2, B4 2 | C5 2, A4 2 | B4 2, G#4 2'  # a lower voice under the theme
W = 'A4 .5, C5 .5, E5 3 | D5 .5, E5 .5, D5 1, B4 2 | C5 .5, D5 .5, C5 1, A4 2 | B4 4 | A5 3, G5 .5, E5 .5 | F5 1, E5 1, C5 2 | D5 1.5, C5 .5, B4 1, A4 1 | G#4 4'
WC = 'Am G F E Am F Dm E'
R = 'E5 1, E5 .5, F5 .5, E5 1, C5 1 | D5 1, D5 .5, E5 .5, D5 1, B4 1 | C5 1, C5 .5, D5 .5, C5 1, A4 1 | B4 .5, C5 .5, B4 1, G#4 2 | A5 1.5, G5 .5, A5 1, E5 1 | F5 1, E5 .5, D5 .5, C5 2 | D5 1, F5 1, A5 1, F5 1 | E5 2, G#5 2'
RC = 'Am G F E Am F Dm E'
Y = 'E5 3, F5 1 | E5 2, C5 2 | D5 3, C5 1 | B4 4 | A4 1, C5 1, E5 2 | G5 1, F5 1, E5 2 | D5 1.5, C5 .5, A4 2 | G#4 4'
YC = 'Am F G E Am C Dm E'
P = 'E5 1, F5 .5, E5 .5, D5 1, E5 1 | F5 1.5, E5 .5, C5 2 | E5 .5, D5 .5, C5 .5, B4 .5, C5 1, D5 1 | B4 1, G#4 1, E4 2'  # a proud answer in the Spanish scale
Z = 'E5 1, A5 2, G5 .5, F5 .5 | D5 1, G5 2, F5 .5, E5 .5 | C5 1, F5 2, E5 .5, D5 .5 | B4 1, E5 1, G#5 1, B5 1 | C6 2, B5 .5, A5 .5, E5 1 | B5 2, A5 .5, G5 .5, D5 1 | A5 2, G5 .5, F5 .5, C5 1 | B5 2, G#5 2'  # the third theme: the charge
V = 'E5 .75, E5 .75, F5 .5, E5 .75, C5 .75, D5 .5 | D5 .75, D5 .75, E5 .5, D5 .75, B4 .75, C5 .5 | C5 .75, C5 .75, D5 .5, C5 .75, A4 .75, B4 .5 | B4 .5, C5 .5, D5 .5, F5 .5, E5 1, G#5 1'  # the hook: three, three, two
V2 = 'A5 .75, A5 .75, B5 .5, A5 .75, E5 .75, G5 .5 | G5 .75, G5 .75, A5 .5, G5 .75, D5 .75, F5 .5 | F5 .75, F5 .75, G5 .5, F5 .75, C5 .75, E5 .5 | E5 .5, F5 .5, G#5 .5, B5 .5, A5 1, G#5 1'
def q(x): return ', '.join(n + ' .25' if not n.endswith('_') else n[:-1] + ' .5' for n in x.split())
F1 = ' | '.join(q(x) for x in ('A5 G5 F5 E5 F5 E5 D5 C5 D5 C5 B4 A4 B4_ E5_', 'G5 F5 E5 D5 E5 D5 C5 B4 C5 B4 A4 G4 A4_ D5_', 'F5 E5 D5 C5 D5 C5 B4 A4 B4 A4 G4 F4 A4_ C5_', 'E4 F4 G#4 A4 B4 C5 D5 E5 F5 E5 D5 C5 B4_ G#4_'))  # the blade: sixteenths falling in waves
F2 = ' | '.join(q(x) for x in ('E5 A4 C5 E5 A5 E5 C5 A4 E5 A4 C5 E5 F5 E5 D5 C5', 'D5 G4 B4 D5 G5 D5 B4 G4 D5 G4 B4 D5 E5 D5 C5 B4', 'C5 F4 A4 C5 F5 C5 A4 F4 C5 F4 A4 C5 D5 C5 B4 A4', 'B4 E4 G#4 B4 E5 B4 G#4 E4 F5 E5 D5 C5 B4 A4 G#4 B4'))
A4 = 'Am G F E'
E8 = (0, .5, 1, 1.5, 2, 2.5, 3, 3.5)
#        electric guitars      kick                snare               bass                              Spanish guitars
RH = {'gallop': ('X.xxx.xxx.xxx.xx', '8..68.6.8..68.6.', '....9.......9...', E8, 'D.DUD.DUD.DUD.DU'),
      'sync':   ('X..X..X.X..X..X.', '8..8..8.8..8..8.', '....9.......9..5', (0, .75, 1.5, 2, 2.75, 3.5), 'D..D..DUD..D..DU'),
      'double': ('X.xxX.xxX.xxX.xx', '8585858585858585', '....9.......9.55', E8, 'D.DUD.DUD.DUD.DU'),
      'stomp':  ('X..x..X...X.x.x.', '8..8..8...8.8...', '....9.......9...', (0, .75, 1.5, 2.5, 3, 3.5), 'D..D..D...D.D.DU'),
      'half':   ('X.....X...X.....', '8.....8...8.....', '........9.......', (0, 1.5, 2.5, 3), 'D..DU.DUD..DU.DU')}
def go(s, chords, label, kind, L=100, gtr=True, first=True, fill=True, riser=0, strum=True):  # the rhythm section of one part, with its entrance and its way out
    s.sec(chords, label); g, k, sn, b, st = RH[kind]; n = len(s.c)
    if first: s.impact(0)
    if n > 4: s.note('crash', 16, 4, 49, 96, .002, True)
    if gtr: s.chug(L - 4, g)
    s.drum('kick', L, k, 36); s.drum('rock', L, sn, 38, bars=range(n - 1) if fill else None); s.bass('bassg', L, b, 28, .42)
    if strum: s.strum(L - 20, st)
    if fill: s.fill(n - 1)
    if riser: s.riser(n * 4 - riser, riser)
def motor(s, L=90, a='01210121', b='00100210'): s.ost('vaf', L, 57, a, .25); s.ost('vcf', L + 2, 45, b, .25)
def stabs(s, L=100, w=(0, .75, 1.5), choir=True, bars=None):
    s.hits('tbnS', L, w, 45, .35, 3, bars); s.hits('hornS', L, w, 57, .35, 3, bars); s.hits('tptS', L - 6, w, 64, .3, 3, bars)
    if choir: s.hits('choirS', L, w, 60, .4, 4, bars); s.hits('menS', L, w, 48, .4, 3, bars)
def big(s, tune_, L=108, low=True, lead=False):  # a tune on everything
    s.mel('vn1', tune_, L); s.mel('tpt', tune_, L - 8); s.mel('horn', tune_, L, -12)
    if low: s.mel('vn2', tune_, L - 6, -12)
    if lead: s.mel('lead', tune_, L - 10, -12)
def flash(s, t, a=64, b=88, n=8, L=108): s.run(t, a, b, n, L, 'runv')  # violins shoot upwards into the beat
def stop(s, n=2, chord='Am'):  # the end: one blow, and its echo
    s.sec(' '.join([chord] * n), 'end'); s.impact(0, -4); s.strum(108, 'R...............', True, '................'); s.c = s.c[:1]; stabs(s, 112, (0,)); s.hits('tbn', 104, (0,), 45, 3, 3); s.hits('choir', 104, (0,), 57, 3.5, 4); s.hits('rhyL', 104, (0,), 45, 4, 2); s.hits('rhyR', 104, (0,), 45, 4, 2); s.timp(112, (0,))

def charge(s, L=106, kind='gallop'):  # the third theme on everything
    go(s, TC, 'charge', kind, L); big(s, Z, L + 6); s.pad('choir', L - 8, 57, 79, 4); s.pad('men', L - 12, 45, 62, 3); motor(s, L - 14); s.timp(L - 4, (0, 2)); flash(s, 16); flash(s, 32)
def chase(s, L=106):  # guitar and violins race each other over the brass
    go(s, A4 + ' ' + A4, 'chase', 'sync', L); s.picado(F2 + '|' + F2, L + 6); s.mel('runv', F2 + '|' + F2, L - 6); s.mel('horn', Z, L, -12); s.mel('tbn', H2, L - 8, -12); stabs(s, L - 6, (0, .75, 1.5)); s.ost('vcf', L - 12, 45, '00100100', .25); s.timp(L - 4, (0, .75, 1.5)); flash(s, 32)
def menu():  # The Empty Chair: the title. The theme at a canter, from a single guitar to everybody in a minute
    s = Song('1-the-empty-chair', 138, -2)
    s.sec(A4, 'guitar'); s.impact(0, -8); s.strum(96, 'R..D..DUD..D..DU'); s.picado(V, 104); s.drum('tom', 88, '8..5..8.8..5..85', (41, 43)); s.drum('gran', 92, '8.......8.......', 36); s.riser(12, 4); flash(s, 16)
    go(s, TC, 'theme', 'half', 94, riser=4); s.picado(T, 110, 0, False); motor(s, 86); s.mel('horn', T, 86, -12); s.timp(90, (0, 2)); flash(s, 16); flash(s, 32)
    go(s, TC, 'orchestra', 'gallop', 102); big(s, T); motor(s, 88); s.pad('choir', 92, 57, 79, 4); s.pad('men', 86, 45, 62, 3); s.timp(96, (0, 2)); flash(s, 32)
    go(s, UC, 'second theme', 'half', 98); s.mel('vn1', U, 108); s.mel('voice', U, 96); s.mel('horn', U, 96, -12); s.pad('choir', 86, 57, 79, 4); motor(s, 88, '01230123', '01210121'); s.timp(94, (0, 2)); flash(s, 16)
    chase(s, 102)
    s.sec('Am F Dm E', 'breath'); s.impact(0, -10); s.strum(70, 'D..DU.DUD..DU.DU'); s.mel('solovn', 'E5 2, C5 2 | A5 2, F5 2 | F5 1, E5 1, D5 1, F5 1 | E5 2, G#5 2', 100); s.ost('vcf', 88, 45, '01210121', .25); s.drum('gran', 90, '8.....6.8.....66', 36); s.roll('snare', 38, 8, 8, 24, 100); s.riser(8, 8, -12); s.fill(3)
    go(s, TC, 'everybody', 'double', 106); big(s, T, 112, lead=True); s.pad('choir', 98, 57, 79, 4); s.pad('men', 92, 45, 62, 3); motor(s, 92); s.timp(100, (0, 2)); flash(s, 16); flash(s, 32)
    go(s, A4 + ' ' + A4, 'hook', 'sync', 106); big(s, V + '|' + V2, 110); stabs(s, 100, (0, .75, 1.5, 2, 2.75, 3.5)); s.picado(V + '|' + V2, 108, 0, False); motor(s, 88)
    charge(s, 108, 'double')
    stop(s); return s

def glass():  # Glass Horizon: pursuit at the edge of the sky. Machines, a voice, and no time to look
    s = Song('2-glass-horizon', 150, 3); D = 'Am F G E'
    s.sec('Am Am F E', 'machine'); s.impact(0, -7); s.synth('pulse', -7); s.ost('vcf', 86, 45, '00100100', .25); s.arp(92, '0213', .5); s.drum('kick', 92, '8...8...8...8...', 36); s.riser(8, 8); flash(s, 16)
    go(s, D + ' ' + D, 'chase', 'sync', 98, riser=4); s.synth('pulse', -8); s.picado('E5 .75, A5 .75, G5 .5, E5 1, D5 .5, C5 .5 | C5 .75, F5 .75, E5 .5, C5 1, B4 .5, A4 .5 | B4 .75, D5 .75, G5 .5, F5 1, D5 .5, B4 .5 | G#4 .5, B4 .5, E5 .5, F5 .5, E5 2 | E5 .75, A5 .75, G5 .5, E5 1, D5 .5, C5 .5 | C5 .75, F5 .75, E5 .5, C5 1, D5 .5, E5 .5 | D5 .75, G5 .75, F5 .5, D5 1, B4 .5, D5 .5 | E5 1, F5 .5, E5 .5, G#5 2', 110); motor(s, 88); stabs(s, 92, (0,), False)
    go(s, YC, 'voice', 'half', 98); s.synth('pulse', -8); s.mel('voice', Y, 106); s.mel('vn1', Y, 92); s.pad('choir', 86, 57, 79, 4); motor(s, 90); s.pad('horn', 84, 50, 66, 3); s.timp(92, (0, 1.5)); flash(s, 16)
    go(s, YC, 'full speed', 'double', 104); s.synth('pulse', -9); big(s, Y, 110); s.mel('voice', Y, 92); s.pad('choir', 92, 57, 79, 4); motor(s, 92); stabs(s, 96, (0, .75), False); flash(s, 16); flash(s, 32)
    chase(s, 104)
    s.sec('F F G G', 'glass'); s.synth('pulse', -6); s.synth('pad', -7); s.trem_g('A5 2, C6 2 | A5 2, F5 2 | B5 2, D6 2 | B5 2, G5 2', 96); s.ost('vcf', 84, 45, '0121', .25); s.drum('tom', 92, '8..5..8.8..5.855', (41, 43, 45)); s.roll('snare', 38, 8, 8, 20, 102); s.riser(8, 8, -11); s.fill(3)
    go(s, A4 + ' ' + A4, 'blades', 'gallop', 106); s.picado(F1 + '|' + F1, 112); s.ost('vn2f', 90, 64, '0121', .25); s.mel('tpt', 'E5 4 | D5 4 | C5 4 | B4 2, E5 2 | A5 4 | G5 4 | F5 4 | E5 2, G#5 2', 100); s.mel('horn', 'E5 4 | D5 4 | C5 4 | B4 2, E5 2 | A5 4 | G5 4 | F5 4 | E5 2, G#5 2', 100, -12); stabs(s, 96, (0, 1.5, 3)); s.ost('vcf', 90, 45, '00100210', .25); flash(s, 32)
    go(s, TC, 'the theme', 'double', 108); s.synth('pulse', -9); big(s, T, 114, lead=True); s.mel('voice', T, 94); s.pad('choir', 98, 57, 79, 4); s.pad('men', 92, 45, 62, 3); motor(s, 92); s.timp(100, (0, 2)); flash(s, 16); flash(s, 32)
    go(s, D + ' ' + D, 'last look', 'sync', 106); s.synth('pulse', -8); s.mel('vn1', 'E5 2, A5 2 | C6 3, B5 1 | B5 2, D6 2 | B5 2, G#5 2 | E5 2, A5 2 | C6 3, D6 1 | D6 2, B5 2 | G#5 2, B5 2', 112); s.mel('voice', 'E5 2, A5 2 | C6 3, B5 1 | B5 2, D6 2 | B5 2, G#5 2 | E5 2, A5 2 | C6 3, D6 1 | D6 2, B5 2 | G#5 2, B5 2', 98); s.pad('choir', 96, 57, 79, 4); stabs(s, 98, (0, .75, 1.5)); motor(s, 90)
    stop(s); return s

def western():  # Gallows Wind: a western at the speed of sound
    s = Song('3-gallows-wind', 164, 2); RIDE = 'D.DUD.DUD.DUD.DU'
    s.sec('Am Am F E', 'bell'); s.impact(0, -6); s.note('bell', 0, 6, 57, 116); s.note('bell', 8, 6, 53, 112); s.strum(92, RIDE); s.mel('whistle', 'A4 .5, C5 .5, E5 3 | - 4 | C5 .5, D5 .5, C5 1, A4 2 | B4 4', 100, 12); s.drum('snare', 86, '8...5.5.8...5555', 38); s.riser(8, 8); flash(s, 16)
    go(s, WC, 'whistle', 'gallop', 96, gtr=False); s.mel('whistle', W, 104, 12); s.hits('hornS', 90, (0, 1.5, 3), 57, .3, 3); s.drum('snare', 74, '7...4.4.7...4444', 38); s.ost('vcf', 84, 45, '0010', .25)
    go(s, WC, 'trumpet', 'gallop', 102); s.mel('tpt', W, 112); s.mel('tpt', W, 84, -12); s.mel('lead', W, 84, -12); stabs(s, 94, (0, 1.5, 3)); motor(s, 88); s.pad('men', 88, 45, 62, 3); s.timp(96, (0, 2)); flash(s, 16); flash(s, 32)
    HI = 'F5 1.5, E5 .5, D5 1, F5 1 | E5 2, C5 2 | B4 1, D5 1, G#5 1, B5 1 | A5 4 | F5 1.5, G5 .5, A5 1, D6 1 | C6 2, A5 2 | A5 1, G5 1, F5 1, E5 1 | E5 2, G#5 2'
    go(s, 'Dm Am E Am Dm Am F E', 'answer', 'double', 104); big(s, HI, 112); s.pad('choir', 96, 57, 79, 4); motor(s, 92); s.timp(98, (0, 2)); stabs(s, 92, (0, .75), False); flash(s, 16); flash(s, 32)
    s.sec(A4, 'two of them'); s.impact(0, -7); s.strum(84, 'D..D..D.D..D..DU'); s.mel('tpt', 'E5 .75, E5 .25, E5 .5, F5 .5, E5 .5, C5 .5, A4 1 | - 4 | C5 .75, C5 .25, C5 .5, D5 .5, C5 .5, A4 .5, F4 1 | - 4', 110); s.picado('- 4 | ' + q('G5 F5 E5 D5 E5 D5 C5 B4 C5 B4 A4 G4 A4_ D5_') + ' | - 4 | ' + q('E4 F4 G#4 A4 B4 C5 D5 E5 F5 E5 F5 G#5 B5_ G#5_'), 114); s.drum('tom', 98, '8..5..8.8..5.855', (41, 43, 45)); s.drum('gran', 100, '8.......8.......', 36); s.riser(8, 8, -11); s.roll('snare', 38, 8, 8, 20, 104)
    go(s, A4 + ' ' + A4, 'draw', 'sync', 106); big(s, V + '|' + V2, 110); s.picado(V + '|' + V2, 108, 0, False); stabs(s, 102, (0, .75, 1.5, 2, 2.75, 3.5)); motor(s, 90); flash(s, 16); flash(s, 32)
    go(s, UC, 'the sky', 'half', 102); s.mel('vn1', U, 112); s.mel('voice', U, 92); s.mel('horn', U, 104, -12); s.mel('lead', U, 86, -12); s.pad('choir', 96, 57, 79, 4); motor(s, 92, '01230123', '01210121'); s.timp(98, (0, 1.5)); s.riser(24, 8, -12); flash(s, 32)
    charge(s, 106)
    s.tr += 1; go(s, TC, 'the theme', 'double', 108); big(s, T, 114); s.mel('whistle', T, 92, 12); s.pad('choir', 100, 57, 79, 4); s.pad('men', 94, 45, 62, 3); motor(s, 94); s.timp(102, (0, 2)); flash(s, 16); flash(s, 32)
    go(s, WC, 'one last time', 'gallop', 108); big(s, W, 112, lead=True); s.mel('whistle', W, 96, 12); stabs(s, 100, (0, 1.5, 3)); motor(s, 92); s.timp(102, (0, 2))
    stop(s); return s

def burn():  # Burn Line: dogfight, flat out
    s = Song('4-burn-line', 176, 0)
    s.sec(A4, 'strike'); s.impact(0, -4); stabs(s, 112, (0, .75, 1.5)); s.strum(108, 'R..D..D.D..DU.DU'); s.chug(100, 'X..X..X.........'); s.drum('kick', 106, '8..8..8.....8.8.', 36); s.fill(1); s.fill(3); s.picado('- 2, E5 .25, F5 .25, E5 .25, D5 .25, C5 .5, E5 .5 | - 2, D5 .25, E5 .25, D5 .25, C5 .25, B4 .5, D5 .5 | - 2, C5 .25, D5 .25, C5 .25, B4 .25, A4 .5, C5 .5 | - 2, B4 .25, C5 .25, D5 .25, F5 .25, E5 .5, G#5 .5', 112); flash(s, 16)
    go(s, A4 + ' ' + A4, 'blades', 'gallop', 104); s.picado(F1 + '|' + F1, 114); s.ost('vn2f', 92, 64, '0121', .25); s.ost('vcf', 92, 45, '00100210', .25); s.hits('tbnS', 98, (0, 1.5, 3), 45, .35, 3); s.hits('hornS', 96, (0, 1.5, 3), 57, .35, 3); flash(s, 32)
    go(s, RC, 'riff', 'gallop', 106); s.mel('lead', R, 108); s.mel('vn1', R, 106); s.mel('tpt', R, 96); motor(s, 92); stabs(s, 96, (0,)); s.timp(98, (0, 2)); flash(s, 16); flash(s, 32)
    go(s, UC, 'second theme', 'double', 106); s.mel('vn1', U, 114); s.mel('vn2', U, 104, -12); s.mel('horn', U, 104, -12); s.pad('choir', 98, 57, 79, 4); motor(s, 92, '01230123', '01210121'); s.timp(100, (0, 2)); flash(s, 16); flash(s, 32)
    go(s, A4 + ' ' + A4, 'hook', 'sync', 108); big(s, V + '|' + V2, 112); s.picado(V + '|' + V2, 110, 0, False); stabs(s, 104, (0, .75, 1.5, 2, 2.75, 3.5)); motor(s, 90)
    s.sec('Dm Dm E E', 'over the top'); s.impact(0, -7); s.synth('pulse', -7); s.picado(q('F5 D5 A4 D5 F5 D5 A4 D5 F5 E5 D5 C5 B4 A4 G4 F4') + '|' + q('A5 F5 D5 F5 A5 F5 D5 F5 A5 G5 F5 E5 D5 C5 B4 A4') + '|' + q('G#5 E5 B4 E5 G#5 E5 B4 E5 G#5 F5 E5 D5 C5 B4 A4 G#4') + '|' + q('B5 G#5 E5 G#5 B5 G#5 E5 G#5 B5 A5 G#5 F5 E5_ G#5_'), 112); s.ost('vcf', 92, 45, '0121', .25); s.drum('kick', 104, '8...8...8.8.8888', 36); s.roll('snare', 38, 8, 8, 30, 108); s.riser(4, 12, -10); s.fill(3); flash(s, 16)
    go(s, TC, 'guitar solo', 'double', 108); s.mel('lead', 'E5 1, F5 .25, E5 .25, D5 .25, C5 .25, A4 .5, C5 .5, E5 .5, A5 .5 | G5 .75, F5 .25, D5 .5, B4 .5, D5 .25, E5 .25, F5 .25, G5 .25, B5 1 | A5 .5, C6 .5, A5 .25, G5 .25, F5 .25, E5 .25, F5 1, A5 1 | G#5 .5, B5 .5, E5 .25, F5 .25, G#5 .25, B5 .25, E6 2 | C6 1, B5 .25, A5 .25, G5 .25, E5 .25, A5 1, C6 1 | B5 .75, A5 .25, G5 .5, D5 .5, G5 .25, A5 .25, B5 .25, D6 .25, B5 1 | C6 .5, A5 .5, F5 .5, C5 .5, F5 .25, G5 .25, A5 .25, C6 .25, D6 1 | E6 2, D6 .25, C6 .25, B5 .25, A5 .25, G#5 1', 112); s.pad('choir', 90, 57, 79, 4); motor(s, 92); stabs(s, 96, (0, .75), False); flash(s, 32)
    s.tr += 2; go(s, TC, 'the theme', 'double', 110); big(s, T, 116, lead=True); s.pad('choir', 102, 57, 79, 4); s.pad('men', 96, 45, 62, 3); motor(s, 94); s.timp(106, (0, 2)); flash(s, 16); flash(s, 32)
    chase(s, 108); charge(s, 110, 'double')
    go(s, A4 + ' ' + A4, 'blades again', 'gallop', 110); s.picado(F1 + '|' + F1, 114); s.mel('runv', F1 + '|' + F1, 104); big(s, 'E5 4 | D5 4 | C5 4 | B4 2, E5 2 | A5 4 | G5 4 | F5 4 | E5 2, G#5 2', 108); stabs(s, 102, (0, 1.5, 3)); s.ost('vcf', 94, 45, '00100210', .25); s.timp(104, (0, 2)); flash(s, 16)
    go(s, 'F G Am Am F G E E', 'last pass', 'double', 110); big(s, 'A5 2, C6 2 | B5 2, D6 2 | C6 3, B5 1 | A5 4 | A5 2, C6 2 | B5 2, G5 2 | G#5 4 | B5 4', 114); s.pad('choir', 104, 57, 79, 4); s.pad('tbn', 92, 45, 62, 3); motor(s, 94); s.timp(106, (0, 2)); flash(s, 32, 64, 92)
    stop(s); return s

def iron():  # Low Iron: attack on the ground. Heavy, close, relentless
    s = Song('5-low-iron', 148, -3); D = 'E F G E'; PP = P + '|' + P
    s.sec('E E F E', 'engines'); s.impact(0, -4); s.synth('pulse', -6); s.chug(100, 'X..x..X...x.X.xx'); s.hits('tbnS', 108, (0, .75), 40, .5, 3); s.hits('menS', 106, (0, .75), 47, .5, 3); s.drum('tom', 104, '8..5..8.8..5.855', (41, 43)); s.drum('gran', 104, '8.....8...8.....', 36); s.riser(12, 4); s.fill(3); flash(s, 16)
    go(s, D + ' ' + D, 'march in', 'stomp', 104); s.synth('pulse', -9); s.picado(PP, 112); s.ost('vcf', 94, 40, '00102010', .25); s.hits('tbnS', 98, (0, .75, 1.5), 40, .35, 3); s.timp(96, (0, 1.5)); flash(s, 32)
    go(s, D + ' ' + D, 'brass', 'stomp', 106); s.mel('tbn', PP, 112, -12); s.mel('horn', PP, 110, -12); s.mel('tpt', PP, 104); motor(s, 92); s.hits('choirS', 104, (0, .75, 1.5), 57, .4, 4); s.hits('menS', 104, (0, .75, 1.5), 45, .4, 3); s.timp(100, (0, 1.5)); flash(s, 16); flash(s, 32)
    go(s, RC, 'strings above', 'gallop', 104); s.mel('vn1', R, 112); s.mel('vn2', R, 102, -12); s.mel('lead', R, 92, -12); s.pad('men', 92, 45, 62, 3); s.pad('choir', 88, 57, 77, 3); motor(s, 92); s.timp(98, (0, 2)); flash(s, 16)
    go(s, 'E E F F', 'machine', 'stomp', 100, fill=False, strum=False); s.synth('pulse', -6); s.picado(q('E4 F4 G#4 A4 B4 A4 G#4 F4 E4 F4 G#4 B4 E5_ B4_') + '|' + q('E5 F5 E5 D5 C5 B4 A4 G#4 A4 B4 C5 D5 E5_ G#4_') + '|' + q('F4 A4 C5 F5 E5 C5 A4 F4 F4 A4 C5 F5 A5_ F5_') + '|' + q('A5 G5 F5 E5 D5 C5 B4 A4 C5 B4 A4 G4 F4_ A4_'), 112)
    chase(s, 104)
    s.sec('G G E E', 'tightening'); s.synth('pulse', -6); s.ost('vcf', 94, 40, '0121', .25); s.ost('vn2f', 92, 64, '0121', .25); s.pad('horn', 92, 50, 68, 3, (.6, 1)); s.pad('choir', 92, 57, 79, 4, (.6, 1)); s.roll('snare', 38, 4, 12, 26, 108); s.drum('kick', 104, '8...8...8.8.8888', 36); s.roll('timp', 40, 12, 4, 50, 112); s.strum(92, 'D.D.D.D.D.D.DDDD'); s.riser(4, 12, -10); s.fill(3); flash(s, 16)
    go(s, TC, 'the theme, low', 'double', 108); s.mel('horn', T, 114, -12); s.mel('tbn', T, 110, -12); s.mel('tpt', T, 104); s.mel('vn1', H2, 108, 12); s.pad('choir', 102, 57, 79, 4); s.pad('men', 98, 45, 62, 3); motor(s, 94); s.timp(104, (0, 1.5)); flash(s, 16); flash(s, 32)
    go(s, A4 + ' ' + A4, 'hook', 'sync', 108); big(s, V + '|' + V2, 112, lead=True); stabs(s, 106, (0, .75, 1.5, 2, 2.75, 3.5)); motor(s, 92); s.timp(104, (0, .75, 1.5))
    go(s, TC, 'all of it', 'double', 110); big(s, T, 116); s.picado(T, 104, 0, False); s.mel('tbn', H2, 104, -12); s.pad('choir', 104, 57, 79, 4); s.pad('men', 98, 45, 62, 3); motor(s, 94); s.timp(106, (0, 1.5)); flash(s, 16); flash(s, 32)
    stop(s, 2, 'E'); return s

def duel():  # Last Two Flying: the final duel, in rolling triplets
    s = Song('6-last-two-flying', 166, 5, swing=True); T3 = 1 / 3; Q8 = (0, 2 * T3, 1, 1 + 2 * T3, 2, 2 + 2 * T3, 3, 3 + 2 * T3)
    def st(f, *a, **k): s.swing = False; f(*a, **k); s.swing = True
    def band(chords, label, L=106, gt='X.xX.xX.xX.x', kick='8.58.58.58.5', sn='...9.....9..', strum='D.DD.DD.DDUD', riser=0):
        s.sec(chords, label); n = len(s.c); s.impact(0); st(s.chug, L - 4, gt); s.drum('kick', L, kick, 36); s.drum('rock', L, sn, 38, bars=range(n - 1)); st(s.bass, 'bassg', L, Q8, 28, .34); st(s.strum, L - 20, strum); n > 4 and s.note('crash', 16, 4, 49, 98, .002, True)
        st(fl, n - 1); riser and s.riser(n * 4 - riser, riser)
    def fl(b):
        for j, k in enumerate((50, 48, 47, 45, 43, 41)): s.note('tom', b * 4 + 2 + j * T3, .3, k, 96 + 3 * j, .003, True); s.note('rock', b * 4 + 2 + j * T3, .2, 38, 60 + 9 * j, .003, True)
    def mot(L=92): st(s.ost, 'vaf', L, 57, '012210', T3, 3); st(s.ost, 'vcf', L, 45, '001002', T3, 3)
    HB = (0, 2 * T3, 4 * T3)
    def stb(L=102, w=HB, choir=True): st(stabs, s, L, w, choir)
    def rush(t): st(flash, s, t)
    SP = lambda x: ', '.join(f'{n} {T3}' for n in x.split())
    B1 = ' | '.join(SP(x) for x in ('A5 G5 E5 F5 E5 C5 D5 C5 A4 C5 E5 A5', 'G5 F5 D5 E5 D5 B4 C5 B4 G4 B4 D5 G5', 'F5 E5 C5 D5 C5 A4 B4 A4 F4 A4 C5 F5', 'E5 F5 E5 D5 C5 B4 G#4 B4 D5 E5 G#5 B5'))
    s.sec(A4, 'guitar alone'); s.impact(0, -5); st(s.strum, 108, 'R..D.DD.DDUD'); st(s.picado, B1, 114, 0, False); s.drum('gran', 104, '8.....8..8..', 36); s.riser(8, 8, -12); rush(16)
    band(TC, 'the theme', 102); s.picado(T, 112, 0, False); s.mel('vn1', T, 100); mot(88); st(s.hits, 'hornS', 96, HB, 57, .3, 3); s.timp(96, (0, 2)); rush(16); rush(32)
    band('E F E F', 'choir', 104, 'X.X.X.X.X.X.'); s.pad('choir', 108, 57, 79, 4); s.pad('men', 104, 45, 62, 3); stb(106); mot(94); s.timp(104, (0, 2)); rush(16)
    band(TC, 'the duel begins', 108); big(s, T, 114); mot(94); s.pad('choir', 96, 57, 79, 4); stb(98, (0,), False); s.timp(102, (0, 2)); rush(16); rush(32)
    band(A4 + ' ' + A4, 'blades', 106); st(s.picado, B1 + '|' + B1, 114, 0, False); s.mel('tpt', 'E5 4 | D5 4 | C5 4 | B4 2, E5 2 | A5 4 | G5 4 | F5 4 | E5 2, G#5 2', 108); s.mel('horn', 'E5 4 | D5 4 | C5 4 | B4 2, E5 2 | A5 4 | G5 4 | F5 4 | E5 2, G#5 2', 106, -12); stb(104); st(s.ost, 'vcf', 94, 45, '001002', T3, 3)
    band(UC, 'second theme', 106, 'X.....X..X..', '8....58..8.5'); s.mel('vn1', U, 114); s.mel('voice', U, 98); s.mel('horn', U, 106, -12); s.pad('choir', 100, 57, 79, 4); mot(94); s.timp(102, (0, 2)); rush(16); rush(32)
    band(TC, 'charge', 108); big(s, Z, 114); s.pad('choir', 100, 57, 79, 4); mot(94); s.timp(104, (0, 2)); stb(98, (0,), False); rush(16); rush(32)
    s.sec('Am F Dm E', 'silence'); s.impact(0, -8); st(s.strum, 76, 'D..D..D..D.D'); s.mel('voice', 'E5 2, A5 2 | C6 2, A5 2 | A5 1, G5 1, F5 1, D5 1 | E5 2, G#5 2', 104); s.drum('gran', 100, '8.....6.....', 36); st(s.ost, 'vcf', 84, 45, '012', T3, 3); s.roll('snare', 38, 8, 8, 24, 110, 1 / 6); s.roll('timp', 40, 8, 8, 40, 114, 1 / 6); s.riser(4, 12, -9); st(fl, 3); rush(16)
    s.tr += 2
    band(TC, 'everything', 112, kick='858858858858'); big(s, T, 118, lead=True); s.pad('choir', 108, 57, 79, 4); s.pad('men', 102, 45, 62, 3); mot(96); s.timp(110, (0, 2)); stb(100, (0,), False); rush(16); rush(32)
    band(UC, 'the last turn', 110, kick='858858858858'); s.mel('vn1', U, 118); s.mel('voice', U, 102); s.mel('tpt', U, 104); s.mel('horn', U, 110, -12); s.mel('lead', 'C5 2, A5 2 | B5 2, G5 2 | E5 2, C6 2 | B5 4 | C6 2, A5 2 | A5 2, F5 2 | F5 2, D5 2 | E5 2, B5 2', 100); s.pad('choir', 106, 57, 79, 4); mot(96); s.timp(108, (0, 2)); rush(16); rush(32)
    band(A4 + ' ' + A4, 'blade to blade', 112); st(s.picado, B1 + '|' + B1, 116, 0, False); st(s.mel, 'runv', B1 + '|' + B1, 106); stb(110); s.pad('men', 100, 45, 62, 3); s.timp(108, (0, 2)); st(s.ost, 'vcf', 96, 45, '001002', T3, 3)
    band(TC, 'the theme, at the end', 112, kick='858858858858'); big(s, T, 118, lead=True); s.mel('voice', T, 100); s.pad('choir', 108, 57, 79, 4); s.pad('men', 102, 45, 62, 3); mot(96); s.timp(110, (0, 2)); rush(16); rush(32)
    st(stop, s); return s

def home():  # Who Flies Home: the way back, still at full speed, and the count is one short
    s = Song('7-who-flies-home', 144, -2); HC = 'F G C Am F G E E'; HM = 'A5 2, C6 2 | B5 3, G5 1 | G5 2, E5 1, G5 1 | A5 4 | A5 2, C6 1, D6 1 | D6 2, B5 2 | B5 2, G#5 2 | E5 4'
    s.sec('F G Am Am', 'engines'); s.impact(0, -6); s.strum(94, 'D..DU.DUD..DU.DU'); s.mel('horn', 'A4 1.5, B4 .5, C5 2 | B4 1.5, C5 .5, D5 2 | E5 4 | E5 2, A5 2', 104); s.ost('vcf', 90, 45, '01210121', .25); s.drum('snare', 84, '8...5.5.8...5555', 38); s.riser(8, 8); s.fill(3); flash(s, 16)
    go(s, UC, 'guitar', 'gallop', 98); s.picado(U, 110); motor(s, 88); s.pad('horn', 84, 50, 68, 3); s.timp(92, (0, 2)); flash(s, 32)
    go(s, HC, 'the sky opens', 'double', 104); big(s, HM, 112); s.pad('choir', 98, 57, 79, 4); motor(s, 92); s.timp(100, (0, 2)); s.arp(96, '0123', .5); flash(s, 16); flash(s, 32)
    go(s, TC, 'remembering', 'half', 100); s.mel('solovn', T, 112); s.mel('voice', H2, 92); s.picado(T, 92, -12, False); motor(s, 88); s.pad('men', 88, 45, 62, 3); s.timp(94, (0, 1.5)); flash(s, 16)
    go(s, A4 + ' ' + A4, 'still chased', 'sync', 106); big(s, V + '|' + V2, 110); s.picado(F2 + '|' + F2, 108); stabs(s, 102, (0, .75, 1.5)); motor(s, 90); s.timp(100, (0, .75, 1.5)); flash(s, 32)
    charge(s, 106)
    s.sec('F F G G', 'one is missing'); s.impact(0, -8); s.strum(78, 'D..DU.DUD..DU.DU'); s.mel('voice', 'A4 2, C5 2 | F5 3, E5 1 | D5 2, G5 2 | B5 4', 102); s.ost('vcf', 88, 45, '0121', .25); s.drum('gran', 96, '8.....6.8.....66', 36); s.roll('snare', 38, 8, 8, 22, 106); s.riser(4, 12, -10); s.fill(3); flash(s, 16)
    s.tr += 2; go(s, UC, 'for them', 'double', 108); s.mel('vn1', U, 116); s.mel('voice', U, 98); s.mel('tpt', U, 102); s.mel('horn', U, 110, -12); s.pad('choir', 104, 57, 79, 4); s.pad('men', 98, 45, 62, 3); motor(s, 94, '01230123', '01210121'); s.timp(104, (0, 2)); flash(s, 16); flash(s, 32)
    go(s, HC, 'home', 'double', 110); big(s, HM, 116, lead=True); s.pad('choir', 106, 57, 79, 4); s.pad('men', 98, 45, 62, 3); motor(s, 94); s.timp(106, (0, 2)); stabs(s, 96, (0,), False); flash(s, 16); flash(s, 32)
    stop(s, 2, 'A'); return s
ALL = {'menu': menu, 'glass': glass, 'western': western, 'burn': burn, 'iron': iron, 'duel': duel, 'home': home}
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); calibrate()
    for k in sys.argv[2:] or ALL:
        s = ALL[k](); r = mix(s, f'{out}/{s.name}.wav'); print(s.name, f'{s.b * 60 / s.bpm:.0f} s', ' '.join(f'{i}{v:.0f}' for i, v in r.items()), '|', ' '.join(f'{b * 60 / s.bpm:.0f}:{l}' for b, l in s.marks), flush=True)
