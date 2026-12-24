from inst import *
def cents(x,m,a=.04,b=.45):
    y=x[int(a*SR):int(b*SR)]; n=1<<18; F=np.abs(np.fft.rfft(y*np.hanning(len(y)),n)); fr=np.fft.rfftfreq(n,1/SR); f=hz(m); best=None
    q=(fr>f*2**(-1.3/12))&(fr<f*2**(1.3/12)); i=np.argmax(F[q]); return 1200*np.log2(fr[q][i]/f), F[q][i]/F.max()
R={'tpt':(55,86),'tptS':(55,86),'tptm':(55,86),'tbn':(43,72),'tbnS':(43,72),'horn':(43,78),'hornS':(43,78),'tubaS':(28,55),'vln':(57,96),'vlnS':(57,96),'vlnP':(57,96),'vla':(48,84),'vlaP':(48,84),'vc':(36,72),'cbP':(28,52),'svln':(57,93),'fl':(60,96),'flS':(60,96),'cl':(50,88),'clS':(50,88),'bsn':(34,67),'picc':(74,103),'glk':(74,108),'glkL':(74,108),'vib':(53,96),'vibH':(53,96),'mar':(48,96),'marL':(48,96),'bal':(48,90),'xyl':(65,108),'chm':(60,91),'tub':(60,79),'kal':(60,96),'kalK':(55,90),'mbi':(50,90),'hps':(45,96),'harp':(33,96),'folk':(45,90),'ocaS':(70,98),'oca':(70,98),'rec':(65,96),'recS':(72,103),'epH':(40,96),'clv':(40,96),'pno':(30,96),'sax':(46,82),'saxL':(46,82),'wg':(60,96)}
def audit(x,m,harm):
    c,s=fine(np.stack([x,x],1),hz(m),harm=harm); return c,s
if __name__=='__main__':
    import sys
    for k,(a,b) in R.items():
        x=I(k); o=[]
        for m in range(a,b+1,2):
            B=Buf(int(.8*SR),.1); x(B,.2,m,.5,.9); h=1 if k in('glk','glkL','vib','vibH','mar','marL','bal','xyl','chm','kal','kalK','mbi','wg','tub') else 6; c,s=audit((B.L+B.R)[int(.17*SR):],m,h); o.append((m,c,s))
        bad=[(m,round(c)) for m,c,s in o if abs(c)>14 and s>.08]; print(f'{k:6s} median |c| {np.median([abs(c) for m,c,s in o]):4.0f}  bad {len(bad)}/{len(o)} {bad[:14]}')
