# Builds the F-14A's cockpit from src/models/pit14_layout.js: the Su-37's script (tools/pit37.py) with other colours, without that jet's own things, and with a flat windscreen between two posts.
# usage: Blender -b --factory-startup -P tools/pit14.py -- layout.json out.glb out_ao.png [samples] [size]
import os
S37=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pit37.py')).read()
def swap(a,b,to=None):                                             # a..to (or a alone) becomes b
    global S37; i=S37.index(a); j=S37.index(to,i) if to else i+len(a); S37=S37[:i]+b+S37[j:]
swap("TEAL=((.093,.235,.320),.52,.05,0); TEA2=((.060,.155,.215),.60,.05,0)","TEAL=((.150,.160,.166),.55,.05,0); TEA2=((.055,.058,.062),.60,.05,0)")
# the yellow and black handle hangs on the right here: it throws the canopy off
swap("striped([(-.304,-.330,-.655),(-.310,-.352,-.645),(-.312,-.390,-.630),(-.309,-.420,-.619),(-.294,-.430,-.619)],.0066)","striped([(.304,-.330,-.655),(.310,-.352,-.645),(.312,-.390,-.630),(.309,-.420,-.619),(.294,-.430,-.619)],.0066)")
# the sight throws its picture on the windscreen itself: only a low black box with its lens is left
swap("for s in (-1,1):\n    beam(hq(s*.0905","","box(np.array([0,-.1860,-.7180])")
swap("tube(curve([(-.082,-.168,-.706)","lathe(np.array([0,-.1585,-.7180]),(X,Z*-1,Y),[(.040,0),(.040,.004),(.034,.0075),(.018,.0105),(.0001,.0115)],((.05,.09,.11),.10,.3,0),30)\nfor s in (-1,1): box(np.array([s*.0700,-.1560,-.7180]),(X,Z*-1,Y),.026,.050,.010,DKG,.003)\n","# ---------- ahead of the glass")
# the nose is black against glare, and carries nothing
swap("NOS=((.33,.36,.37),.55,.05,0)","NOS=((.030,.031,.033),.85,0,0)"); swap("o=np.array([.310,-.192,-1.38])","","# ---------- the round front bow")
swap("mirror(75,105,-.006,.031,.018,taper=0); ","")
POSTS='''
# ---------- the two posts of the windscreen, from the bow down to the nose, and the frame at its foot
for s in (-1,1):
    p=bw(90-s*31,.004,-.020); q=np.array([s*.250,-.255,-1.300]); m=(p+q)/2+np.array([s*.006,.026,0]); C=curve([p,m,q],14)
    for a,b in zip(C[:-1],C[1:]): beam(a,b,X,.0135,.020,.0135,.020,IRON)
    for a in C[1:-1:2]: lathe(np.array(a)+Z*.0100,basis(Z),[(.0024,0),(.0019,.0014)],STL,8)
tube(curve([(-.250,-.255,-1.300),(-.14,-.238,-1.345),(0,-.232,-1.360),(.14,-.238,-1.345),(.250,-.255,-1.300)],24),.012,IRON,8)
'''
swap("# ---------- sills behind the bow",POSTS+"# ---------- sills behind the bow")
exec(compile(S37,'pit37.py for the F-14A','exec'),globals())
