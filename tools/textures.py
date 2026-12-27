# Fetches the CC0 surface textures (Poly Haven) at 1k and packs each one:
#   name.webp   = colour (rgb)      name_n.webp = normal xy (rg) + roughness (b)
import sys,os,io,json,urllib.request,concurrent.futures as cf
from PIL import Image
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
S={'asphalt':'asphalt_02','concrete':'concrete_floor_worn_001','wall':'concrete_wall_008','paving':'concrete_pavement_02','grass':'aerial_grass_rock','forest':'forrest_ground_01','sand':'aerial_beach_01','rock':'aerial_rocks_02','roof':'gravel_concrete_03','metal':'metal_plate','plaster':'plastered_wall_02','brick':'brick_wall_006'}
def get(u): return Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'texture-fetch'}),timeout=60).read()))
def one(k):
    s=S[k]
    try:
        f=json.load(urllib.request.urlopen(urllib.request.Request('https://api.polyhaven.com/files/'+s,headers={'User-Agent':'texture-fetch'}),timeout=60))
        d=get(f[next(x for x in ('Diffuse','diffuse','Color') if x in f)]['1k']['jpg']['url']).convert('RGB')
        n=get(f['nor_gl']['1k']['jpg']['url']).convert('RGB'); r=get(f['Rough']['1k']['jpg']['url']).convert('L')
        d.resize((1024,1024)).save(f'{out}/{k}.webp',quality=86)
        a,b,_=n.resize((1024,1024)).split(); Image.merge('RGB',(a,b,r.resize((1024,1024)))).save(f'{out}/{k}_n.webp',quality=88)
        return k,s,'ok',tuple(round(x) for x in d.resize((1,1)).getpixel((0,0)))
    except Exception as e: return k,s,repr(e)[:120]
with cf.ThreadPoolExecutor(6) as ex:
    for r in ex.map(one,S): print(*r)
