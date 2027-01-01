import sys,os;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from comp import compose
from PIL import Image
L=eval(sys.argv[1]);C=6
sh=Image.new('RGB',(480*C,600*((len(L)+C-1)//C)),(38,30,92))
for n,(h,c) in enumerate(L):
    im=compose(h,dict(zip('htlg',c))).crop((40,100,520,700));sh.paste(im,((n%C)*480,(n//C)*600),im)
WORK=os.environ.get('WORK','/tmp/skins')
sh=sh.resize((int(sh.width*.66),int(sh.height*.66)),Image.LANCZOS);sh.save(WORK+'/zoom.png')
