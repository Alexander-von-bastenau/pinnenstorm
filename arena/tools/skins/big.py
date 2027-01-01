from PIL import Image,ImageDraw,ImageOps
import glob,sys,os
WORK=os.environ.get('WORK','/tmp/skins');os.makedirs(WORK,exist_ok=True)
# the drawings the cuts were measured on: git worktree add /tmp/before b7303b4, then SRC=/tmp/before/arena
A=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))+'/'
S0=os.environ.get('SRC','').rstrip('/')+'/' if os.environ.get('SRC') else A
H=['ninja','snowman','sniper','doctor','graviton','gasmask','magma','vampire','druid']
V={'ninja':['bamboo','eclipse'],'snowman':['miner','glacier'],'sniper':['desert','owl'],'doctor':['raven','clock'],'graviton':['jelly','void'],'gasmask':['diver','hive'],'magma':['blue','dragon'],'vampire':['moon','rose'],'druid':['mushroom','bloom']}
def src(h,i):
    if i==0:
        a=Image.open(glob.glob(S0+'img/herofull-%s-*'%h)[0]).convert('RGBA');a=ImageOps.mirror(a).resize((288,690),Image.LANCZOS)
    else:a=Image.open(S0+'skins/%s_%s_f.webp'%(h,V[h][i-1])).convert('RGBA')
    return a
if __name__=='__main__':
    for h in sys.argv[1:]:
        S=2;y0=230;out=Image.new('RGB',(288*S*3+40,(690-y0)*S),(30,26,70));d=ImageDraw.Draw(out)
        for i in range(3):
            a=src(h,i).crop((0,y0,288,690)).resize((288*S,(690-y0)*S),Image.LANCZOS);ox=i*(288*S+20);out.paste(a,(ox,0),a)
            for x in range(0,289,24):d.line([(ox+x*S,0),(ox+x*S,out.height)],fill=(255,255,255,40) if x%48 else (255,220,80),width=1)
            for y in range(y0+(24-y0%24)%24,690,24):
                d.line([(ox,(y-y0)*S),(ox+288*S,(y-y0)*S)],fill=(120,120,200) if y%48 else (255,220,80),width=1)
                if y%48==0:d.text((ox+2,(y-y0)*S+1),str(y),fill='white')
            for x in range(0,289,48):d.text((ox+x*S+2,2),str(x),fill='white')
        out.save(WORK+'/big_%s.png'%h)
