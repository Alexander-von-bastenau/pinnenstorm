from song import *
_c={}
class Timp(Multi):
    def __init__(s):
        s.z={};s.gain=1;s.rel=.5;s.att=0;s.rr=0
        for i,k in enumerate((41.47,46.84,49.5,52.43,54.55)):
            for f in sorted(glob.glob(SMP+f'vcsl/Membranophones/Struck Membranophones/Timpani 1/Hit/Timpani{i+1}_Hit_v[34]*')):
                x=load(f); n=int(round(k)); s.z.setdefault(n,[]).append((x,(k-n)*100,1/(np.abs(x).max()+1e-6)))
        s.k=np.array(sorted(s.z))
V='vcsl/Idiophones/Struck Idiophones/'; M='vcsl/Membranophones/Struck Membranophones/'
DEF={
 'tpt':lambda:Multi('vsco/Brass/Trumpet/sus/*_v3_*',1,rel=.1),'tptS':lambda:Multi('vsco/Brass/Trumpet/stac/*_v3_*',1,rel=.08),'tptm':lambda:Multi('vsco/Brass/Trumpet/harmonM-sus/*',1,rel=.1),
 'tbn':lambda:Multi('vsco/Brass/Tenor Trombone/sus/*_v2_*',1,rel=.1),'tbnS':lambda:Multi('vsco/Brass/Tenor Trombone/stac/*_v[34]_*',1,rel=.08),
 'horn':lambda:Multi('vsco/Brass/F Horn/sus/*_v3_*',1,rel=.18),'hornS':lambda:Multi('vsco/Brass/F Horn/stac/*_v3_*',1,rel=.1),'tubaS':lambda:Multi('vsco/Brass/Tuba/stac/*_v2_*',1,rel=.08),'tuba':lambda:Multi('vsco/Brass/Tuba/sus/*',1,rel=.1),
 'vln':lambda:Multi('vsco/Strings/Violin Section/susVib/*_v2*',1,rel=.22),'vlnS':lambda:Multi('vsco/Strings/Violin Section/Spic/*_v2_*',1,rel=.12),'vlnP':lambda:Multi('vsco/Strings/Violin Section/Pizz/*_v2_*',1,rel=.3),'vlnT':lambda:Multi('vsco/Strings/Violin Section/Trem/*',1,rel=.2),
 'vla':lambda:Multi('vsco/Strings/Viola Section/susvib/*_v2_*',1,rel=.22),'vlaS':lambda:Multi('vsco/Strings/Viola Section/spic/*',1,rel=.12),'vlaP':lambda:Multi('vsco/Strings/Viola Section/pizz/*',1,rel=.3),
 'vc':lambda:Multi('vsco/Strings/Cello Section/susvib/*_v3_*',1,rel=.25),'vcS':lambda:Multi('vsco/Strings/Cello Section/spic/*_v2_*',1,rel=.12),'cbP':lambda:Multi('vsco/Strings/Solo Contrabass/Pizz/*_v1_*',1,rel=.15),
 'svln':lambda:Multi('vsco/Strings/Solo Violin/Arco Vib/*',0,rel=.18),
 'fl':lambda:Multi('vsco/Woodwinds/Flute/susvib/*',1,rel=.12),'flS':lambda:Multi('vsco/Woodwinds/Flute/stac/*_v2_*',1,rel=.08),'cl':lambda:Multi('vsco/Woodwinds/Clarinet/susLong/*_v2_*',1,rel=.1),'clS':lambda:Multi('vsco/Woodwinds/Clarinet/stac/*_v2_*',1,rel=.08),'bsn':lambda:Multi('vsco/Woodwinds/Bassoon/stac/*',1,rel=.08),'bsnL':lambda:Multi('vsco/Woodwinds/Bassoon/sus/*',1,rel=.1),'picc':lambda:Multi('vsco/Woodwinds/Piccolo/Sus/*',1,rel=.1),
 'glk':lambda:Multi(V+'Glockenspiel/*medium*',1,rel=.6,harm=1),'glkL':lambda:Multi(V+'Glockenspiel/*loud*',1,rel=.6,harm=1),'vib':lambda:Multi(V+'Vibraphone/Soft Mallets/*_v2_*',1,rel=.35,harm=1),'vibH':lambda:Multi(V+'Vibraphone/Hard Mallets/*_v2_*',1,rel=.35,harm=1),'mar':lambda:Multi(V+'Marimba/*med*',1,rel=.3,harm=1),'marL':lambda:Multi(V+'Marimba/*loud*',1,rel=.3,harm=1),'bal':lambda:Multi(V+'Balafon/Hard Mallet/*',1,rel=.25,harm=1),'xyl':lambda:Multi(V+'Xylophone/*/*',1,rel=.25,harm=1),'chm':lambda:Multi(V+'Hand Chimes/*',1,rel=.5,harm=1),'tub':lambda:Multi(V+'Tubular Bells 1/*_f*',1,rel=.8,tune=False),
 'kal':lambda:Multi('vcsl/Idiophones/Plucked Idiophones/Kalimba, Tanzania/*',1,rel=.3,harm=1),'kalK':lambda:Multi('vcsl/Idiophones/Plucked Idiophones/Kalimba, Kenya/*',1,rel=.3,harm=1),'mbi':lambda:Multi('vcsl/Idiophones/Plucked Idiophones/Mbira dzaVadzimu*/*',1,rel=.3,harm=1),
 'hps':lambda:Multi('vcsl/Chordophones/Zithers/Harpsichord, French/Sustains/*',1,rel=.09),'harp':lambda:Multi('vcsl/Chordophones/Composite Chordophones/Concert Harp/*_mf*',0,rel=.6),'folk':lambda:Multi('vcsl/Chordophones/Composite Chordophones/Folk Harp/*_v3_*',1,rel=.5),
 'ocaS':lambda:Multi('vcsl/Aerophones/Edge-blown Aerophones/Ocarina, Small/Staccato/*',1,rel=.06),'oca':lambda:Multi('vcsl/Aerophones/Edge-blown Aerophones/Ocarina, Small/Sustain/*',1,rel=.08),'rec':lambda:Multi('vcsl/Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/Sustain/*',1,rel=.08),'recS':lambda:Multi('vcsl/Aerophones/Edge-blown Aerophones/Baroque Soprano Recorder/Staccato/*',1,rel=.06),
 'ep':lambda:Multi('vcsl/Electrophones/TX81Z/FM Piano/*vl2*',0,rel=.15),'epH':lambda:Multi('vcsl/Electrophones/TX81Z/FM Piano/*vl3*',0,rel=.12),'clv':lambda:Multi('vcsl/Electrophones/TX81Z/Clavisynth/*vl3*',2,rel=.05),
 'pno':lambda:Multi('vcsl/Chordophones/Zithers/Grand Piano, Kawai/Sustains/*_v3_*',1,rel=.2),'sax':lambda:Multi('vcsl/Aerophones/Reed Aerophones/Tenor Saxophone/Staccato/*',1,rel=.08),'saxL':lambda:Multi('vcsl/Aerophones/Reed Aerophones/Tenor Saxophone/Vibrato/*',1,rel=.1),
 'wg':lambda:Multi('vcsl/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/*',1,rel=.5,harm=1),
 # percussion
 'shk':lambda:Hit(V+'Shaker, Small/Mid_ShakerHighFaster_*'),'shkL':lambda:Hit(V+'Shaker, Large/LShaker_Shake*'),'cab':lambda:Hit(V+'Cabasa/Cabasa1_Hit*'),'cabR':lambda:Hit(V+'Cabasa/Cabasa1_Rub_v2*'),'tam':lambda:Hit(V+'Tambourine 1/Tamb1_Hit*'),'tamS':lambda:Hit(V+'Tambourine 1/Tamb1_Shake*'),
 'clapA':lambda:Hit(V+'Claps/Clap_rr*'),'claps':lambda:Hit(V+'Claps/SoloClap*'),'clave':lambda:Hit(V+'Claves/Claves1_Hit_v[23]*'),'cow':lambda:Hit(V+'Cowbells/Cowbell1_Muted*'),'wood':lambda:Hit(V+'Woodblock/wood_click_f*'),'woodH':lambda:Hit(V+'Woodblock/wood_click3*'),'gui':lambda:Hit(V+'Guiro/Guiro_Hit*'),'guiL':lambda:Hit(V+'Guiro/Guiro_[MS]*'),
 'anv':lambda:Hit(V+'Anvil/Anvil_Hit1_v[23]*'),'anv2':lambda:Hit(V+'Anvil/Anvil_Hit3_v[23]*'),'brk':lambda:Hit(V+'Brake Drum/BrakeDrum1_Hammer_v[23]*'),'brk2':lambda:Hit(V+'Brake Drum/BrakeDrum2_Hammer3_v[23]*'),'slb':lambda:Hit(V+'Sleigh Bells/Sleighbells_Hit*'),'slbS':lambda:Hit(V+'Sleigh Bells/sleighbell2_hit*'),'slit':lambda:Hit(V+'Slit Drum/LogDrumHi*v3*'),'slitL':lambda:Hit(V+'Slit Drum/LogDrumLo*v3*'),
 'caj':lambda:Hit(V+'Cajon/Cajon_hit1_f_*'),'cajS':lambda:Hit(V+'Cajon/Cajon_hit3_f_*'),'rat':lambda:Hit(V+'Ratchet/Ratchet1_Crank*'),'flx':lambda:Hit(V+'Flexatone/flexatone[12].wav'),'fcym':lambda:Hit(V+'Finger Cymbals/*'),'slap':lambda:Hit(V+'Slapstick/slapstick_rr*'),'tri':lambda:Hit(V+'Triangles/*Hit_v2*'),
 'hhC':lambda:Hit(V+'Hi-Hat Cymbal/HiHat_HitC_v3*'),'hhO':lambda:Hit(V+'Hi-Hat Cymbal/HiHat_HitO_*'),'hhL':lambda:Hit(V+'Hi-Hat Cymbal/HiHat_HitLoose*'),'crash':lambda:Hit(V+'Clash Cymbals 1/cymbal_crash1_ff*'),'crashS':lambda:Hit(V+'Clash Cymbals 1/cymbal_crash1_short*'),'ride':lambda:Hit(V+'Suspended Cymbal 1/susCymb1_hit_stick_mp1*'),'rideB':lambda:Hit(V+'Suspended Cymbal 1/susCymb1_hit_bell_mf1*'),'cres2':lambda:Hit(V+'Suspended Cymbal 1/susCymb1_cresc_2s*',thr=.002),'cres1':lambda:Hit(V+'Suspended Cymbal 1/susCymb1_cresc_1.5s*',thr=.002),'cres4':lambda:Hit(V+'Suspended Cymbal 1/susCymb1_cresc_4s*',thr=.002),
 'gong':lambda:Hit(V+'Gong 1/gong_f.wav'),'btree':lambda:Hit(V+'Bell Tree/Stroke/*'),'mtree':lambda:Hit(V+'Mark Trees/Legacy/*'),
 'sn1':lambda:Hit(M+'Snare Drum, Modern 1/Snare2_HitSN_v[79]_*'),'sn1s':lambda:Hit(M+'Snare Drum, Modern 1/Snare2_HitSN_v3_*'),'sn2':lambda:Hit(M+'Snare Drum, Modern 2/Snare3M_HitSN_v5_*'),'sn2s':lambda:Hit(M+'Snare Drum, Modern 2/Snare3M_HitSN_v2_*'),'sn3':lambda:Hit(M+'Snare Drum, Modern 3/Snare4_rimshot_v4_*'),'xst':lambda:Hit(M+'Snare Drum, Modern 2/Snare3M_Xstick*'),
 'bd':lambda:Hit(M+'Bass Drum 1/BDrumNew_hit_v[57]_*'),'bdX':lambda:Hit(M+'Bass Drum 2/bassdrum_hit_ff*'),'tomH':lambda:Hit(M+'Tom 1/Stick/*v[34]*'),'tomL':lambda:Hit(M+'Tom 2/Stick/*v[34]*'),'frm':lambda:Hit(M+'Frame Drum/HDrumL_Hit_v3*'),'frmS':lambda:Hit(M+'Frame Drum/HDrumS_Hit_v3*'),
 'cng':lambda:Hit(M+'Conga/Conga_HitN_v3*'),'cngM':lambda:Hit(M+'Conga/Conga_HitFM_v2*'),'qui':lambda:Hit(M+'Conga/Quinto_HitN_v3*'),'tmb':lambda:Hit(M+'Conga/Tumba_HitN_v3*'),'bgH':lambda:Hit(M+'Bongos/BongoH_Hit1_v3*'),'bgL':lambda:Hit(M+'Bongos/BongoL_Hit1_v3*'),'dar1':lambda:Hit(M+'Darbuka/Darbuka_1_hit_vl2*'),'dar3':lambda:Hit(M+'Darbuka/Darbuka_3_hit_vl2*'),'dar5':lambda:Hit(M+'Darbuka/Darbuka_5_hit_vl2*'),
 'timp':lambda:Timp(),
}
def I(k):
    if k not in _c: _c[k]=DEF[k]()
    return _c[k]
if __name__=='__main__':
    import time
    for k in DEF:
        t=time.time()
        try:
            x=I(k)
            if isinstance(x,Multi): print(k,'zones',[int(z) for z in x.k][:40],'len %.1fs'%(np.mean([len(q[0])/SR for v in x.z.values() for q in v])),'cents',[round(q[1]) for v in list(x.z.values())[:6] for q in v][:8],'%.1fs'%(time.time()-t))
            else: print(k,'hits',len(x.x),'len',[round(len(q)/SR,2) for q in x.x][:6],'%.1fs'%(time.time()-t))
        except Exception as e: print('!!',k,repr(e)[:200])
