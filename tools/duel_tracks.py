# The tunes of the Spanish guitar score: seven original pieces that share two themes. usage: python tools/duel_tracks.py outdir [name ...]   writes wav files. The players are in duel.py.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from duel import Song, mix, tune, calibrate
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
PC = 'E F G E'

def menu():  # The Empty Chair: the theme, alone at first
    s = Song('1-the-empty-chair', 80, -2)
    s.sec('Am F Dm E', 'guitar'); s.arp(58, '0213'); s.synth('drone', -11, .3, 1)
    s.sec(TC, 'theme on guitar'); s.picado(T, 88); s.synth('drone', -11); s.pad('vc', 42, 45, 62, 2, (.5, .8))
    for t, c, k in s.bars(): s.note('gtr', t, 3.5, {'Am': 45, 'G': 43, 'F': 41, 'E': 40}[c], 70); s.note('gtr', t + 1, 2.5, {'Am': 52, 'G': 50, 'F': 48, 'E': 47}[c], 52); s.note('gtr', t + 2, 1.5, {'Am': 57, 'G': 55, 'F': 53, 'E': 52}[c], 52)
    s.sec(UC, 'cello'); s.arp(62, '0123'); s.mel('solovc', U, 86, -12); s.pad('vn2', 46, 57, 76, 3, (.45, .9)); s.bass('cb', 55, (0,), 28, 3.8)
    s.sec(TC, 'orchestra'); s.mel('vn1', T, 96); s.mel('horn', T, 82, -12); s.mel('vn2', H2, 80); s.pad('va', 70, 50, 70, 3); s.pad('choir', 74, 55, 77, 4, (.7, 1)); s.bass('cb', 84, (0, 2), 28, 1.9); s.bass('vc', 80, (0, 2), 36, 1.9); s.timp(74, (0,)); s.arp(74, '0213'); s.roll('timp', 40, 30, 2, 30, 90, .125); s.boom(0, 70)
    s.sec('Am F Dm E', 'alone'); s.arp(60, '3210'); s.mel('oboe', '- 2, E5 1, C5 1 | A4 3, - 1 | - 1, D5 1, F5 1, A5 1 | G#5 3, - 1', 70); s.synth('drone', -12)
    s.sec(UC, 'voice'); s.mel('voice', U, 76); s.mel('solovc', H2, 66, -12); s.pad('vn2', 54, 57, 76, 3, (.6, .95)); s.pad('men', 48, 45, 62, 3, (.5, .9)); s.arp(66, '0123'); s.bass('cb', 66, (0,), 28, 3.8)
    s.sec('Am G F E F G Am Am', 'farewell'); s.picado('E5 2, F5 .5, E5 .5, D5 .5, C5 .5 | D5 2, B4 .5, C5 .5, D5 1 | C5 1.5, B4 .5, A4 1, C5 1 | B4 3, E4 .5, G#4 .5 | A4 1.5, B4 .5, C5 1, A4 1 | B4 1.5, C5 .5, D5 1, B4 1 | A4 4 | - 4', 80); s.pad('va', 44, 50, 70, 3, (.8, .3)); s.pad('cb', 40, 28, 47, 1, (.8, .4))
    for t, c, k in s.bars(): s.note('gtr', t, 3.8, {'Am': 45, 'G': 43, 'F': 41, 'E': 40}[c], 66); s.note('gtr', t + 2, 1.9, {'Am': 57, 'G': 55, 'F': 53, 'E': 52}[c], 48)
    return s

def glass():  # Glass Horizon: quiet sky, a machine humming, somebody far away
    s = Song('2-glass-horizon', 76, 3)
    s.sec('Am Am F F', 'machine'); s.synth('pulse', -15, .1, 1); s.synth('pad', -11, .3, 1)
    s.sec('Am F Dm E Am F Dm E', 'guitar'); s.synth('pulse', -14); s.synth('pad', -10); s.picado('E5 1.5, F5 .5, E5 2 | C5 3, - 1 | D5 1, E5 .5, D5 .5, A4 2 | B4 3, - 1 | E5 1.5, F5 .5, A5 2 | G5 .5, F5 .5, C5 3 | D5 1, F5 1, E5 1, D5 1 | E5 3, - 1', 70); s.bass('cb', 44, (0,), 28, 3.8)
    s.sec(YC, 'voice'); s.synth('pulse', -14); s.synth('pad', -11); s.arp(60, '0213', 1); s.mel('voice', Y, 74); s.pad('va', 52, 52, 71, 3, (.5, .9)); s.bass('cb', 56, (0,), 28, 3.8)
    s.sec(YC, 'strings'); s.synth('pulse', -13); s.mel('vn1', Y, 84, 0); s.mel('solovc', 'A3 2, E4 2 | F4 2, A3 2 | B3 2, G4 2 | G#3 2, B3 2 | C4 2, A3 2 | G4 2, E4 2 | F4 2, D4 2 | B3 2, E3 2', 76); s.pad('vn2', 62, 57, 76, 3, (.7, 1)); s.pad('horn', 52, 50, 66, 2, (.5, .9)); s.arp(66, '0123'); s.bass('cb', 70, (0, 2), 28, 1.9); s.drum('tom', 46, '5.....3.4.......', 41)
    s.sec('F G Am Am F G E E', 'rise'); s.synth('pulse', -12); s.pad('choir', 64, 55, 77, 4, (.5, 1)); s.pad('vn1', 66, 69, 88, 2, (.5, 1)); s.pad('vc', 66, 41, 60, 2, (.6, 1)); s.arp(72, '0213'); s.bass('cb', 74, (0, 2), 28, 1.9); s.drum('tom', 58, '6..3..4.5..3..4.', (41, 43)); s.timp(60, (0,), (0, 4)); s.roll('timp', 40, 28, 4, 20, 80)
    s.sec('Am F Dm E', 'guitar again'); s.synth('pad', -11); s.trem_g('E5 2, F5 1, E5 1 | C5 4 | D5 2, F5 2 | E5 4', 66); s.bass('cb', 50, (0,), 28, 3.8)
    for t, c, k in s.bars(): s.note('gtr', t, 3.9, {'Am': 45, 'F': 41, 'Dm': 50, 'E': 40}[c], 68)
    s.sec('Am F Am Am', 'gone'); s.synth('pulse', -15, 1, .05); s.synth('pad', -12, 1, .2); s.mel('voice', 'E5 3, F5 1 | E5 4 | C5 2, B4 2 | A4 4', 58); s.note('gtr', 12, 4, 45, 60); s.note('gtr', 12.06, 4, 52, 50); s.note('gtr', 12.12, 4, 57, 50); s.note('gtr', 12.18, 4, 64, 50)
    return s

def western():  # Gallows Wind: a western with jets. Whistle, snare drum, trumpet, and a guitar that rides
    s = Song('3-gallows-wind', 124, 2); RIDE = 'D.DUD.DUD.DUD.DU'
    s.sec('Am Am F E', 'wind'); s.pad('trem', 46, 64, 84, 2, (.3, 1)); s.synth('drone', -10); s.note('bell', 0, 6, 57, 84); s.note('bell', 8, 6, 53, 80); s.note('bell', 12, 6, 52, 84); s.picado('- 2, A4 .5, C5 .5, E5 1 | - 4 | - 2, F5 .5, E5 .5, C5 1 | B4 1, G#4 3', 76)
    s.sec(WC, 'whistle'); s.strum(58, RIDE); s.mel('whistle', W, 84, 12); s.bass('bassg', 72, (0, 1, 2, 3), 28, .8, (1, 3)); s.drum('snare', 38, '5...2.2.5...2222', 38); s.synth('drone', -14)
    s.sec(WC, 'strings join'); s.strum(66, RIDE); s.mel('whistle', W, 84, 12); s.mel('vn1', H2, 74); s.pad('vc', 62, 43, 62, 2); s.bass('bassg', 82, (0, 1, 2, 3), 28, .8, (1, 3)); s.drum('snare', 48, '6...2.2.6...3333', 38); s.drum('kick', 74, '8.......7.......', 36); s.hits('horn', 62, (0,), 53, 1.2, 3); s.roll('snare', 38, 28, 4, 24, 70)
    s.sec(WC, 'trumpet'); s.boom(0, 84); s.strum(74, RIDE); s.mel('tpt', W, 96); s.mel('tpt', W, 60, -12); s.pad('trem', 66, 64, 84, 3); s.pad('men', 74, 45, 62, 3); s.bass('bassg', 92, (0, .5, 1, 1.5, 2, 2.5, 3, 3.5), 28, .42); s.bass('cb', 78, (0, 2), 28, 1.5); s.drum('snare', 56, '7...3.3.7...3333', 38); s.drum('kick', 92, '8.....6.8.....6.', 36); s.timp(80, (0, 2))
    s.sec('Dm Am E Am Dm Am F E', 'answer'); s.strum(76, RIDE); s.mel('vn1', 'F5 1.5, E5 .5, D5 1, F5 1 | E5 2, C5 2 | B4 1, D5 1, G#5 1, B5 1 | A5 4 | F5 1.5, G5 .5, A5 1, D6 1 | C6 2, A5 2 | A5 1, G5 1, F5 1, E5 1 | E5 2, G#5 2', 96); s.mel('vn2', 'F5 1.5, E5 .5, D5 1, F5 1 | E5 2, C5 2 | B4 1, D5 1, G#5 1, B5 1 | A5 4 | F5 1.5, G5 .5, A5 1, D6 1 | C6 2, A5 2 | A5 1, G5 1, F5 1, E5 1 | E5 2, G#5 2', 86, -12); s.pad('choir', 80, 55, 77, 4, (.75, 1)); s.hits('tbn', 84, (0, 1.5, 3), 45, .6, 2); s.hits('tpt', 74, (0, 1.5, 3), 62, .4, 2); s.bass('bassg', 92, (0, .5, 1, 1.5, 2, 2.5, 3, 3.5), 28, .42); s.drum('snare', 54, '7...3.3.7...3333', 38); s.drum('kick', 92, '8.....6.8.....6.', 36); s.timp(82, (0, 2))
    s.sec('Am Am F E', 'standoff'); s.synth('drone', -9); s.note('bell', 0, 6, 57, 92); s.note('bell', 8, 6, 53, 88); s.picado('E5 3, F5 .5, E5 .5 | D5 .5, C5 .5, B4 .5, C5 .5, A4 2 | C5 1.5, B4 .25, C5 .25, A4 2 | G#4 1, B4 1, E5 2', 90); s.pad('trem', 44, 64, 84, 2, (.3, 1)); s.roll('snare', 38, 8, 8, 14, 70)
    s.sec(TC, 'the theme'); s.boom(0, 92); s.strum(80, RIDE); s.mel('horn', T, 100, -12); s.mel('tpt', T, 92); s.mel('vn1', T, 92); s.mel('vn2', H2, 80); s.pad('choir', 84, 55, 77, 4); s.pad('vc', 76, 43, 62, 2); s.bass('bassg', 96, (0, .5, 1, 1.5, 2, 2.5, 3, 3.5), 28, .42); s.bass('tuba', 80, (0, 2), 28, 1.6); s.drum('snare', 58, '7...3.3.7...3333', 38); s.drum('kick', 96, '8.....6.8.....6.', 36); s.timp(88, (0, 2))
    s.sec('Am G F E', 'two of them'); s.strum(58, 'D.......D.......'); s.synth('drone', -11); s.mel('tpt', 'E5 1.5, F5 .25, E5 .25, D5 .5, C5 .5, B4 1 | - 4 | C5 1.5, D5 .25, C5 .25, B4 .5, A4 .5, F4 1 | - 4', 84); s.picado('- 4 | B4 .5, C5 .5, D5 .5, G5 .5, F5 .5, D5 .5, B4 1 | - 4 | G#4 .5, A4 .5, B4 .5, E5 .5, G#5 2', 100); s.drum('snare', 36, '5...2.2.5...2222', 38); s.pad('trem', 50, 64, 84, 2, (.4, 1)); s.roll('timp', 40, 14, 2, 40, 96)
    s.sec(UC, 'the sky'); s.boom(0, 94); s.strum(78, RIDE); s.mel('vn1', U, 104); s.mel('solovn', U, 84); s.mel('horn', U, 92, -12); s.pad('choir', 86, 55, 77, 4, (.8, 1)); s.hits('tpt', 76, (0, 1.5, 3), 62, .4, 2); s.bass('bassg', 96, (0, .5, 1, 1.5, 2, 2.5, 3, 3.5), 28, .42); s.bass('tuba', 78, (0, 2), 28, 1.6); s.drum('snare', 56, '7...3.3.7...3333', 38); s.drum('kick', 94, '8.....6.8.....6.', 36); s.timp(88, (0, 2))
    s.sec('Am Am F E Am Am', 'rides off'); s.strum(60, RIDE); s.mel('whistle', 'A4 .5, C5 .5, E5 3 | - 4 | C5 .5, D5 .5, C5 1, A4 2 | B4 4 | A4 4 | - 4', 74, 12); s.bass('bassg', 70, (0, 2), 28, 1.2); s.drum('snare', 32, '5...2.2.5...2222', 38, bars=(0, 1, 2, 3)); s.note('bell', 16, 7, 57, 80)
    return s

def burn():  # Burn Line: dogfight. Rock band and orchestra, galloping
    s = Song('4-burn-line', 152, 0); G = 'X.xxx.xxx.xxx.xx'; ST = 'D..DU.DUD..DU.DU'; E8 = (0, .5, 1, 1.5, 2, 2.5, 3, 3.5)
    def band(L, kick='8..5..7.8..5..6.', sn='....8.......8..2'): s.chug(L, G); s.bass('bassg', L + 6, E8, 28, .42); s.drum('kick', L + 8, kick, 36); s.drum('rock', L, sn, 38)
    s.sec('Am G F E', 'strike'); s.strum(96, 'R.......D..DU.DU'); s.ost('vcf', 78, 45, '0010', .25)
    s.sec('Am G F E', 'strings'); s.strum(84, ST); s.ost('vcf', 86, 45, '00100210', .25); s.ost('vaf', 82, 57, '01210121', .25); s.drum('kick', 84, '8...8...8...8...', 36); s.roll('tom', 45, 14, 2, 50, 104, .25)
    s.sec(RC, 'riff'); s.boom(0, 96); band(92); s.picado(R, 104); s.ost('vn2f', 72, 64, '0121', .25); s.hits('tbn', 80, (0,), 45, .8, 2)
    s.sec(RC, 'riff, violins'); band(94); s.mel('vn1', R, 96, 0); s.picado(R, 96); s.ost('vaf', 80, 57, '01210121', .25); s.hits('horn', 84, (0, 1.5, 3), 53, .5, 3); s.strum(66, ST); s.roll('tom', 45, 30, 2, 50, 104, .25)
    s.sec(UC, 'second theme'); s.boom(0, 96); s.chug(86, 'X.......X.....X.'); s.bass('bassg', 94, E8, 28, .42); s.drum('kick', 98, '8.....6.8.6.....', 36); s.drum('rock', 90, '....8.......8...', 38); s.mel('vn1', U, 104, 0); s.mel('vn2', U, 92, -12); s.mel('horn', U, 86, -12); s.pad('choir', 84, 55, 77, 4, (.8, 1)); s.ost('vcf', 78, 45, '01210121', .25)
    s.sec('Am Am F F', 'air'); s.synth('pulse', -11); s.arp(80, '0213', .5); s.pad('trem', 54, 64, 84, 2, (.4, 1)); s.drum('tom', 52, '6.....4.5.......', 41); s.picado('E5 1, F5 .5, E5 .5, C5 2 | - 4 | A4 1, C5 .5, D5 .5, E5 2 | - 4', 88)
    s.sec('Dm Dm E E', 'climb'); s.synth('pulse', -10); s.ost('vcf', 80, 45, '0121', .25); s.ost('vn2f', 78, 64, '0121', .25); s.pad('horn', 74, 53, 69, 3, (.6, 1)); s.drum('kick', 88, '8...8...8...8...', 36); s.roll('snare', 38, 8, 8, 20, 78); s.roll('tom', 45, 14, 2, 50, 108, .25); s.chug(78, 'x.x.x.x.x.x.x.x.')
    s.sec(TC, 'guitar solo'); s.boom(0, 100); band(94); s.mel('lead', 'E5 1.5, F5 .25, E5 .25, D5 .5, C5 .5, A4 1 | B4 1, D5 .5, G5 1.5, F5 .5, D5 .5 | E5 .5, F5 .5, A5 1.5, G5 .5, F5 1 | E5 1, G#5 1, B5 2 | C6 1.5, B5 .25, A5 .25, E5 1, A5 1 | B5 1, G5 .5, D5 1.5, G5 1 | A5 .5, G5 .25, F5 .25, C5 1, F5 .5, A5 .5, C6 1 | B5 3, G#5 1', 100); s.pad('choir', 72, 55, 77, 4); s.ost('vaf', 76, 57, '01210121', .25)
    s.sec(TC, 'the theme'); s.boom(0, 100); band(96); s.mel('vn1', T, 108, 0); s.mel('tpt', T, 92, 0); s.mel('horn', T, 100, -12); s.pad('choir', 90, 55, 77, 4); s.ost('vcf', 84, 45, '01210121', .25); s.strum(76, ST); s.timp(90, (0, 2)); s.roll('tom', 45, 30, 2, 50, 108, .25)
    s.sec('F F Am Am Dm Dm E E', 'above the clouds'); s.synth('pad', -10); s.synth('pulse', -13); s.arp(84, '0213', .5); s.mel('voice', 'A4 2, C5 2 | F5 3, E5 1 | E5 4 | C5 2, B4 2 | A4 2, D5 2 | F5 3, E5 1 | E5 4 | G#5 4', 84); s.pad('va', 56, 52, 71, 3, (.5, 1)); s.drum('tom', 58, '6.....4.5.......', 41); s.roll('tom', 45, 28, 4, 30, 108, .25); s.roll('snare', 38, 24, 8, 12, 80)
    s.sec(RC, 'riff returns'); s.boom(0, 100); band(96); s.picado(R, 108); s.mel('lead', R, 90); s.mel('tpt', 'E5 4 | D5 4 | C5 4 | B4 2, G#4 2 | A4 2, E5 2 | F5 2, C5 2 | D5 2, F5 2 | E5 2, G#5 2', 88); s.ost('vaf', 82, 57, '01210121', .25); s.ost('vcf', 82, 45, '00100210', .25)
    s.sec('F G Am Am F G E E', 'last pass'); s.boom(0, 96); band(96); s.mel('vn1', 'A5 2, C6 2 | B5 2, D6 2 | C6 3, B5 1 | A5 4 | A5 2, C6 2 | B5 2, G5 2 | G#5 4 | B5 4', 106); s.mel('lead', 'C5 2, F5 2 | D5 2, G5 2 | E5 4 | C5 4 | F5 2, A5 2 | D5 2, G5 2 | E5 4 | G#5 4', 86); s.pad('choir', 92, 55, 77, 4); s.pad('tbn', 82, 45, 62, 3); s.ost('vcf', 82, 45, '01210121', .25); s.strum(78, ST)
    s.sec('Am Am', 'end'); s.boom(0, 104); s.strum(104, 'R...............'); s.hits('tbn', 100, (0,), 45, 2, 3, (0,)); s.hits('horn', 100, (0,), 57, 2, 3, (0,)); s.hits('rhyL', 90, (0,), 45, 4, 2, (0,)); s.hits('rhyR', 90, (0,), 45, 4, 2, (0,)); s.hits('choir', 90, (0,), 57, 3, 3, (0,)); s.timp(104, (0,), (0,))
    return s

def iron():  # Low Iron: attack on the ground. Heavy, dark, machines and brass
    s = Song('5-low-iron', 132, -3); M = '8..5..8...5.8...'; ST = 'D..D..U.D..D..DU'
    s.sec('E E F E', 'engines'); s.synth('pulse', -9, .2, 1); s.synth('drone', -10); s.hits('tbn', 82, (0,), 40, 1.5, 2, (0, 2)); s.drum('gran', 84, '8...............', 36, 2); s.strum(70, ST, True)
    s.sec('E E F E E E F E', 'march in'); s.synth('pulse', -9); s.strum(78, ST); s.ost('vcf', 84, 40, '00102010', .25); s.drum('kick', 90, M, 36); s.drum('tom', 72, '....6..4......64', (45, 41)); s.picado(P + '|' + P, 96); s.bass('bassg', 88, (0, .75, 1.5, 2, 2.5, 3), 28, .5); s.roll('tom', 41, 30, 2, 46, 100, .25)
    s.sec(PC + ' ' + PC, 'brass'); s.boom(0, 96); s.synth('pulse', -11); s.chug(90, 'X..x..X...x.X.xx'); s.mel('tbn', P + '|' + P, 100, -12); s.mel('horn', P + '|' + P, 94, -12); s.ost('vaf', 80, 52, '0121', .25); s.drum('kick', 98, M, 36); s.drum('rock', 88, '....8.......8...', 38); s.bass('bassg', 94, (0, .75, 1.5, 2, 2.5, 3), 28, .5); s.timp(84, (0, 1.5)); s.strum(66, ST)
    s.sec('Am G F E Dm Am F E', 'strings above'); s.mel('vn1', 'C5 1.5, B4 .5, C5 1, E5 1 | D5 2, B4 2 | A4 1, C5 1, F5 1, A5 1 | G#5 4 | A5 1.5, G5 .5, F5 1, D5 1 | E5 3, C5 1 | F5 1, E5 1, D5 1, C5 1 | B4 2, E5 2', 100); s.mel('vc', 'A3 2, E4 2 | G3 2, D4 2 | F3 2, C4 2 | E3 2, B3 2 | D4 2, A3 2 | C4 2, A3 2 | F3 2, A3 2 | E3 2, G#3 2', 88); s.chug(84, 'X.......X...X...'); s.pad('men', 82, 45, 62, 3, (.7, 1)); s.pad('choir', 70, 57, 77, 3, (.6, 1)); s.drum('kick', 96, M, 36); s.drum('rock', 84, '....8.......8...', 38); s.bass('bassg', 92, (0, .75, 1.5, 2, 2.5, 3), 28, .5); s.arp(84, '0213', .5)
    s.sec('E E F F', 'smoke'); s.synth('drone', -8); s.synth('pulse', -10, 1, .5); s.picado('E4 1, F4 .5, G#4 .5, B4 2 | - 4 | C5 1, B4 .5, A4 .5, G#4 1, F4 1 | - 4', 90); s.pad('trem', 54, 62, 82, 2, (.3, 1)); s.drum('gran', 76, '8...............', 36, 2)
    s.sec('G G E E', 'tightening'); s.synth('pulse', -9); s.ost('vcf', 80, 40, '0121', .25); s.ost('vn2f', 76, 64, '0121', .25); s.pad('horn', 72, 50, 68, 3, (.5, 1)); s.roll('snare', 38, 8, 8, 18, 76); s.roll('timp', 40, 12, 4, 30, 100); s.strum(80, ST)
    s.sec(TC, 'the theme, low'); s.boom(0, 102); s.chug(94, 'X..x..X...x.X.xx'); s.mel('horn', T, 104, -12); s.mel('tbn', T, 96, -12); s.mel('vn1', H2, 92, 12); s.pad('choir', 90, 55, 77, 4); s.ost('vcf', 84, 45, '01210121', .25); s.drum('kick', 100, M, 36); s.drum('rock', 90, '....8.......8..3', 38); s.bass('bassg', 98, (0, .75, 1.5, 2, 2.5, 3), 28, .5); s.timp(92, (0, 1.5)); s.strum(74, ST)
    s.sec(PC + ' E E', 'break through'); s.boom(0, 100); s.chug(96, 'X..x..X...x.X.xx'); s.mel('tpt', P + '| E5 4 | E5 4', 98); s.mel('tbn', P + '| E5 4 | E5 4', 98, -12); s.mel('vn1', P + '| B5 4 | G#5 4', 100, 12); s.pad('men', 90, 45, 62, 3); s.drum('kick', 100, M, 36); s.drum('rock', 90, '....8.......8..3', 38); s.bass('bassg', 98, (0, .75, 1.5, 2, 2.5, 3), 28, .5); s.timp(92, (0, 1.5))
    s.sec('Am F Dm E Am F Dm E', 'ashes'); s.synth('pad', -10); s.synth('pulse', -13); s.arp(80, '0213', 1); s.mel('solovc', 'E4 3, F4 1 | E4 2, C4 2 | D4 3, C4 1 | B3 4 | A3 1, C4 1, E4 2 | A4 2, G4 1, F4 1 | F4 1.5, E4 .5, D4 2 | E4 2, G#4 2', 96); s.mel('voice', '- 4 | - 4 | - 4 | - 4 | C5 4 | C5 2, A4 2 | D5 4 | E5 4', 72); s.pad('men', 60, 45, 62, 3, (.3, 1)); s.drum('gran', 78, '8...............', 36, 2); s.roll('snare', 38, 24, 8, 12, 80); s.roll('tom', 41, 30, 2, 46, 104, .25)
    s.sec(TC, 'all of it'); s.boom(0, 104); s.chug(96, 'X..x..X...x.X.xx'); s.mel('vn1', T, 108); s.mel('tpt', T, 96); s.mel('horn', T, 102, -12); s.mel('tbn', H2, 92, -12); s.pad('choir', 92, 55, 77, 4); s.ost('vcf', 86, 45, '01210121', .25); s.drum('kick', 102, M, 36); s.drum('rock', 92, '....8.......8..3', 38); s.bass('bassg', 100, (0, .75, 1.5, 2, 2.5, 3), 28, .5); s.timp(94, (0, 1.5)); s.strum(80, ST)
    s.sec('E E E', 'after'); s.boom(0, 104); s.strum(96, 'R...............', True, '................'); s.synth('drone', -9, 1, .1); s.synth('pulse', -11, 1, .05); s.hits('tbn', 100, (0,), 40, 2.5, 3, (0,))
    return s

def duel():  # Last Two Flying: the final duel, in rolling triplets
    s = Song('6-last-two-flying', 138, 5, swing=True); B = 'D..DDUD..DDU'; T3 = 1 / 3; E12 = tuple(x * T3 for x in range(12)); QT = (0, 2 * T3, 1, 1 + 2 * T3, 2, 2 + 2 * T3, 3, 3 + 2 * T3)
    def trip(i, L, lo, pat): s.swing = False; s.ost(i, L, lo, pat, T3, 3); s.swing = True
    def bs(L): s.swing = False; s.bass('bassg', L, QT, 28, .34); s.swing = True
    def st(L, p=B): s.swing = False; s.strum(L, p); s.swing = True
    def ch(L, p='X..x.xX..x.x'): s.swing = False; s.chug(L, p); s.swing = True
    def dr(L): s.drum('kick', L, '8....68....5', 36); s.drum('rock', L - 8, '...8.....8..', 38)
    s.sec('Am G F E', 'guitar alone'); st(92, 'R.....D..DDU'); s.picado('- 4 | - 2, B4 .5, C5 .5, D5 1 | C5 1, B4 .5, A4 .5, F4 2 | E4 .5, G#4 .5, B4 1, E5 2', 92)
    s.sec(TC, 'the theme on guitar'); st(54, 'D.....D..D..'); s.picado(T, 104); s.drum('gran', 62, '7.....5.....', 36); s.synth('drone', -12); s.pad('trem', 44, 64, 84, 2, (.2, .9))
    s.sec('E F E F', 'choir'); s.boom(0, 92); s.pad('choir', 92, 55, 77, 4); s.pad('men', 92, 45, 62, 3); trip('vcf', 88, 40, '012'); s.hits('tbn', 88, (0, 2), 40, 1, 2); s.timp(92, (0, 2)); st(78); s.roll('snare', 38, 12, 4, 18, 74, 1 / 6)
    s.sec(TC, 'the duel begins'); s.boom(0, 98); ch(92); bs(96); dr(98); s.mel('vn1', T, 104); s.picado(T, 96, 0, False); trip('vaf', 80, 57, '012210'); s.hits('horn', 84, (0, 3), 53, .6, 3); st(66)
    s.sec(UC, 'second theme'); ch(84, 'X.....X..X..'); bs(94); dr(94); s.mel('vn1', U, 104); s.mel('solovn', U, 84); s.mel('horn', U, 88, -12); s.pad('choir', 86, 55, 77, 4, (.8, 1)); trip('vcf', 80, 45, '012')
    s.sec('Dm Am E Am Dm Am F E', 'blades'); s.boom(0, 94); bs(94); dr(94); ch(88); s.picado('A5 1, G5 .5, F5 .5, E5 1, D5 1 | E5 1, C5 .5, D5 .5, E5 2 | - 4 | - 4 | F5 1, E5 .5, D5 .5, A5 1, F5 1 | E5 1, A5 .5, G5 .5, E5 2 | - 4 | - 4', 108); s.mel('lead', '- 4 | - 4 | G#5 1, B5 .5, A5 .5, G#5 1, E5 1 | A5 1, C6 .5, B5 .5, A5 2 | - 4 | - 4 | A5 1, C6 1, F5 1, A5 1 | B5 1, G#5 1, E5 2', 100); trip('vaf', 78, 57, '012210'); s.hits('tpt', 80, (0, 3), 64, .5, 3)
    s.sec('Am F Dm E', 'silence'); s.arp(72, '0213', .5); s.mel('voice', 'E5 2, C5 2 | A5 3, F5 1 | F5 1, E5 1, D5 2 | E5 4', 84); s.synth('drone', -11); s.pad('vc', 48, 45, 62, 2)
    s.sec('Am F Dm E', 'heartbeat'); s.arp(80, '0213', .5); s.mel('voice', 'E5 2, A5 2 | C6 2, A5 2 | A5 1, G5 1, F5 1, D5 1 | E5 2, G#5 2', 88); s.pad('vn2', 62, 57, 76, 3, (.5, 1)); s.pad('men', 64, 45, 62, 3, (.4, 1)); s.drum('gran', 84, '8.....6.....', 36); trip('vcf', 66, 45, '012'); s.roll('snare', 38, 8, 8, 14, 80, 1 / 6); s.roll('timp', 40, 12, 4, 30, 104, 1 / 6)
    s.tr += 2
    s.sec(TC, 'everything'); s.boom(0, 108); ch(98); bs(100); dr(102); s.mel('vn1', T, 112, 0); s.mel('vn2', T, 100, -12); s.mel('tpt', T, 96); s.mel('horn', T, 104, -12); s.pad('choir', 98, 55, 79, 4); s.pad('men', 92, 45, 62, 3); trip('vcf', 86, 45, '012'); st(78); s.timp(98, (0, 2))
    s.sec(UC, 'the last turn'); s.boom(0, 102); ch(92, 'X.....X..X..'); bs(98); dr(100); s.mel('vn1', U, 112); s.mel('voice', U, 92); s.mel('lead', 'C5 2, A5 2 | B5 2, G5 2 | E5 2, C6 2 | B5 4 | C6 2, A5 2 | A5 2, F5 2 | F5 2, D5 2 | E5 2, B5 2', 84); s.mel('horn', U, 96, -12); s.pad('choir', 96, 55, 79, 4); s.pad('tbn', 82, 45, 62, 3); trip('vcf', 84, 45, '012'); s.timp(96, (0, 2))
    s.sec('Am G F E Am Am', 'one left'); s.boom(0, 100); st(104, 'R.....D..DDU'); s.picado('E5 1, F5 .5, E5 .5, D5 1, C5 1 | D5 1, C5 .5, B4 .5, G4 2 | A4 1, C5 .5, B4 .5, A4 1, F4 1 | G#4 1, B4 1, E5 2 | A4 4 | - 4', 108); s.drum('gran', 88, '8.....6.....', 36, bars=(0, 1, 2, 3)); s.pad('choir', 74, 55, 77, 4, (1, .5)); s.hits('tbn', 100, (0,), 45, 2, 3, (4,)); s.timp(106, (0,), (4,))
    return s

def home():  # Who Flies Home: it is over, and it was not free
    s = Song('7-who-flies-home', 72, -2)
    s.sec('F G Am Am', 'breath'); s.pad('vn2', 46, 57, 76, 3, (.3, .9)); s.pad('vc', 46, 41, 60, 2, (.4, .9)); s.note('piano', 0, 4, 65, 50); s.note('piano', 4, 4, 67, 50); s.note('piano', 8, 6, 69, 54)
    s.sec(UC, 'guitar'); s.picado(U, 82); s.pad('va', 46, 50, 69, 3, (.6, .85)); s.bass('cb', 46, (0,), 28, 3.8)
    for t, c, k in s.bars(): s.note('gtr', t, 3.8, {'Am': 45, 'G': 43, 'F': 41, 'E': 40, 'C': 48, 'Dm': 50}[c], 66); s.note('gtr', t + 2, 1.9, {'Am': 57, 'G': 55, 'F': 53, 'E': 52, 'C': 55, 'Dm': 57}[c], 48)
    s.sec(UC, 'violin'); s.arp(64, '0213'); s.mel('solovn', U, 86); s.mel('solovc', 'F3 2, C4 2 | G3 2, B3 2 | C4 2, G4 2 | B3 2, E4 2 | A3 2, C4 2 | F3 2, A3 2 | D4 2, F4 2 | E4 2, B3 2', 72); s.pad('vn2', 54, 57, 74, 3, (.6, 1)); s.bass('cb', 60, (0,), 28, 3.8)
    s.sec('F G C Am F G E E', 'the sky opens'); s.mel('vn1', 'A5 2, C6 2 | B5 3, G5 1 | G5 2, E5 1, G5 1 | A5 4 | A5 2, C6 1, D6 1 | D6 2, B5 2 | B5 2, G#5 2 | E5 4', 98); s.mel('horn', 'F4 2, A4 2 | G4 3, D4 1 | E4 2, G4 2 | C5 4 | F4 2, A4 2 | D5 2, B4 2 | G#4 4 | B4 4', 88); s.pad('choir', 78, 55, 77, 4, (.7, 1)); s.pad('va', 70, 50, 70, 3); s.bass('cb', 80, (0, 2), 28, 1.9); s.bass('vc', 78, (0, 2), 36, 1.9); s.timp(66, (0,)); s.arp(74, '0123'); s.boom(0, 66); s.drum('snare', 26, '4...2.2.4...2222', 38)
    s.sec(TC, 'the theme remembered'); s.mel('oboe', T, 76); s.arp(62, '0213'); s.pad('vn2', 50, 57, 76, 3, (.9, .6)); s.pad('vc', 48, 41, 60, 2)
    s.sec('F G Am Am F G A A', 'home'); s.picado('A4 1.5, B4 .5, C5 2 | B4 1.5, C5 .5, D5 2 | E5 4 | - 4 | A4 1.5, B4 .5, C5 1, F5 1 | D5 2, B4 2 | C#5 4 | - 4', 74); s.pad('va', 48, 50, 69, 3, (.9, .4)); s.pad('men', 38, 45, 62, 3, (.8, .3)); s.pad('cb', 42, 28, 47, 1, (.9, .4))  # it ends in A major, hardly daring to
    for t, c, k in s.bars(): s.note('gtr', t, 3.8, {'Am': 45, 'G': 43, 'F': 41, 'A': 45}[c], 62); s.note('gtr', t + 2, 1.9, {'Am': 57, 'G': 55, 'F': 53, 'A': 57}[c], 46)
    return s
ALL = {'menu': menu, 'glass': glass, 'western': western, 'burn': burn, 'iron': iron, 'duel': duel, 'home': home}
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); calibrate()
    for k in sys.argv[2:] or ALL:
        s = ALL[k](); r = mix(s, f'{out}/{s.name}.wav'); print(s.name, f'{s.b * 60 / s.bpm:.0f} s', ' '.join(f'{i}{v:.0f}' for i, v in r.items()), '|', ' '.join(f'{b * 60 / s.bpm:.0f}:{l}' for b, l in s.marks), flush=True)
