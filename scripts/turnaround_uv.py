"""UV landmarks on the 1774 x 887 sheet, in the character's standing pose."""
from math import copysign, pi, sin

def limit(x, low, high):
    return min(high,max(low,x))

def profile(y, pairs):
    for (a,u),(b,v) in zip(pairs,pairs[1:]):
        if y<=b:
            return u+(v-u)*limit((y-a)/(b-a),0,1)
    return pairs[-1][1]

def project(part,key,p,center):
    """Choose a chart per polygon. Keep seams on garment sides and folds."""
    x,y,z=p
    cx,cy,cz=center
    side=-1 if cx<0 else 1
    u=abs(x)
    if part=='hood':
        # Keep each whole polygon in one drawing, including the jaw folds.
        if key=='lining':
            return 888+z*.33,318+limit((y-240)*.17,-7,14)
        if cz< -27:
            w=profile(y,[(125,0),(150,28),(205,72),(256,92),(304,108),(332,82),(354,20)])
            return 1586-copysign(min(u*.93,w),x),limit(141+(y-125)*.89,141,344)
        if cy>272 or (abs(cx)>92 and cz<44):
            return 864+.61*z,limit(290+.58*(y-290),249,333)
        # Map each half of the peak between the forehead and outside seam.
        w=profile(y,[(125,0),(151,34),(185,64),(232,90),(290,116)])
        inset=profile(y,[(125,0),(169,0),(194,45),(217,68),(254,96),(290,112)])
        xx=limit(u*.99,inset,w)
        return 232+limit(z*.058,0,6)+copysign(min(xx,106),x),limit(y+4,131,269)
    if part=='pack':
        # The end of the roll and side pouch have their own profile drawing.
        if abs(cx)>78 and (cz>-117 or abs(cx)>96):
            if cy<417:
                return 840+limit((z+108)*.92,-26,26),379+limit((y-383)*.96,-25,25)
            return 842+limit((z+108)*.78,-25,25),limit(y,431,507)
        w=profile(y,[(350,71),(369,81),(410,80),(425,74),(456,98),(491,97),(516,71),(525,54)])
        return 1588-copysign(min(w-5,u*.97),x),limit(y,355,519)
    if part=='body':
        if key=='pants':
            return 188+limit(x*.22,-23,23),590+limit((y-550)*.45,0,28)
        if cz< -12:
            if cy<518:
                return 898+limit(z*.45,-25,25),limit(y,360,510)
            return 1584-limit(x*.82,-84,84),limit(y+4,529,572)
        if cy<348:
            return 239+x*.55,356
        # Align the brooch and waist clasp, keeping the flared hem below the belt.
        w=profile(y,[(340,48),(367,77),(398,58),(456,59),(497,69),(540,79),(577,92)])
        centerline=profile(y,[(340,238),(411,242),(479,243),(578,244)])
        if abs(cx)>63 and cy>380 and cy<506 and abs(cz)<42:
            return 978+limit(z*.21,-5,6),limit(y,383,505)
        return centerline+limit(x,-w-11,w),limit(y,347,576)
    if part.startswith(('arm','elbow')):
        # Sleeve centerlines follow the relaxed arms, including angled cuffs.
        axis=profile(y,[(367,68),(390,73),(449,94),(488,103),(520,111),(552,110)])
        if key=='handPaint':
            # Use the profile for the curled fingertips, away from gaps
            # between the thumb and index finger in the front elevation.
            return limit(932+(z-25)*.51,921,944),limit(500+(y-490)*.78,500,541)
        if key=='shade':
            return 939+z*.38,478
        if cz< -7 or (abs(cx)>profile(cy,[(367,68),(390,73),(449,94),(488,103)])+12 and cz<15):
            return 923+limit(z*.68,-17,17),limit(y,393,478)
        mid=profile(y,[(368,69),(390,76),(445,92),(486,104)])
        radius=min(21,profile(y,[(440,14),(465,21)])) if key=='hem' else 12
        return 231+side*(mid+limit(u-axis,-radius,radius)),limit(y,380,479)
    if part.startswith(('leg','knee','ankle')):
        if key=='pants':
            return 234+side*(46+limit(u-46,-23,23)),limit(y,585,626)
        if cz< -9:
            return 1584-side*(53+limit(u-50,-22,22)),limit(y+3,635,765)
        if abs(abs(cx)-50-.235*cz)>26 and cz<67:
            return 916+limit(z,-31,profile(y,[(629,34),(708,31),(724,62),(745,84)])),limit(y,635,760)
        # Each boot fans away from the center. Preserve the lacing and split cuff.
        off=profile(y,[(628,50),(672,50),(699,51),(721,57),(753,66),(774,66)])
        w=profile(y,[(628,33),(665,36),(674,24),(710,22),(726,26),(750,32),(774,33)])
        return 233+side*(off+limit(u-off,-w,w)),limit(y+1,633,769)
    raise ValueError(part)

def tail_uv(index,count):
    # Wrap a strip of the illustrated tail across every ring, including its curl.
    ring,j=divmod(index,10)
    t=ring/max(1,count//10-1)
    return 1586+sin(j*pi/5)*7,592+30*t
