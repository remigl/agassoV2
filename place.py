iron='35252a'
stone='e6d1ae'
box('c3af98',0,0,-.2,94,105,.2)
# Four faces with bracing along the curved piers
def corner(i,h,r):
    return ((1 if i%4 in (0,1) else -1)*r,754+(1 if i%4 in (1,2) else -1)*r,h-24)
levels=[(0,59,8),(57,35,6),(115,19,5),(165,11,3),(240,6,2),(277,5,1)]
for i in range(4):
    for (a,u,w),(d,v,t) in zip(levels,levels[1:]):
        n=6
        for j in range(n):
            def node(j,s):
                f=j/n
                return corner(i,a+(d-a)*f,u+(v-u)*f+s*(w+(t-w)*f))
            for s in (-1,1):
                bar(iron,node(j,s),node(j+1,s),w*.15,'box')
                bar(iron,node(j,s),node(j+1,-s),w*.093,'box')
            bar(iron,node(j,1),node(j,-1),w*.1,'box')
    for j in range(18):
        def arc(j):
            p=Vector(corner(i,0,50)).lerp(Vector(corner(i+1,0,50)),j/18)
            p.z+=14+31*sin(pi*j/18)**.6
            return p
        bar(iron,arc(j),arc(j+1),1.6)
        top=arc(j);top.z=33
        bar(iron,arc(j),top,.52)
    for h,r in [(57,37),(115,20),(277,6)]:
        bar(iron,corner(i,h,r),corner(i+1,h,r),3,'box')
        box(iron,0,754,h-19,r+4,r+4,1)
box(iron,0,754,262,4,4,9)
bar(iron,(0,754,267),(0,754,306),1.25)

# Deck rails, tower lights, second-tier lattice
for h,r in [(57,37),(115,20),(277,6)]:
    for z in [h-27,h-21,h-16]:
        box('ffbe61',0,754-r-1,z,r+3,.52,.52)
    for i in range(-int(r),int(r),3):
        box(iron,i,754-r,h-19,.45,1,5)
for j in range(22):
    z=115+j*7.3
    r=4+14*(1-j/22)**2
    for s in [-1,1]:
        bar(iron,(s*r,754-r,z-24),(-s*r*.92,754-r,z-16.7),.68,'box')
        box('ffbe61',s*r,753-r,z-24,.61,.45,.57)
for j in range(62):
    x=R(-158,158)
    h=R(3,10)
    box(pick([stone,'988476','cebca1']),x,190,h/2,4,8,h/2)
    box('484452',x,190,h,4,8,1)
    box('564c49',x+2,190,h+1,.43,.45,1.22)
    for u in [-3,-1,1,3]:
        box(pick(['ffbe61','51494a','594f4d']),x+u,181.9,h-1.6,.33,.2,.61)
# Irregular branch clusters with individual leaf cards
verts=[];faces=[]
for j in range(228):
    v=Vector([R(-1,1),R(-1,1),R(-1,1)]).normalized()*R(.39,1)
    tangent=Vector([R(-.19,.19),R(-.19,.19),R(-.16,.16)])
    up=Vector([R(-.13,.13),R(-.13,.13),R(.06,.18)])
    l=len(verts)
    verts.extend([tuple(v-tangent),tuple(v+up),tuple(v+tangent),tuple(v-up)])
    faces.append((l,l+1,l+2,l+3))
surface('foliage',verts,faces)
for s in (-1,1):
    for j in range(8):
        box(stone,s*(17.5+j*.35),0,.085*j,.19,32,.085*(j+1))
    for j in range(22):
        y=j*2.7-24
        x=s*(21+.007*y*y)
        box(stone,x,y,8,1,.62,8)
        box('473e3b',x+s*2,y,7,1,1.4,7)
        for z in [2,6,10,14]:
            box('232a33',x+s*.91,y+1.35,z,.12,.65,1.95)
            box('c8ab81',x+s*.74,y+1.35,z,.12,.035,1.95)
        for z,w,h in [(1.52,1.25,.25),(14.6,1.2,.26),(15,1.38,.13),(16,2,.91),(17.12,2.24,.24),(17.55,2.36,.1)]:
            box(stone,x,y,z,w,1.42,h)
        for z in [3.4,5.1,6.8,8.5,10.2,11.9,13.6]:
            box('a08e74',x-s,y,z,.012,.62,.018)
    for j in range(17):
        x=s*R(8,42);y=R(30,57)
        h=R(3.2,6.4)
        bar('493429',(x,y,0),(x+.15,y,h*.8),.16)
        for l in range(8):
            a=R(-2.2,2.2);d=R(-2.1,2.1);z=h+R(-.86,1.9)
            bar('493429',(x,y,h*.47),(x+a,y+d,z),.065)
            c=pick(['686533','5c602c','887124','925326','b1782d','484c2b'])
            oval(c,x+a,y+d,z,1.19,1.16,1.04)
            part('foliage',c,(x+a,y+d,z),(2.12,2.03,1.76))
    for y in range(-16,31,9):
        x=s*12
        metal='25242b'
        bar(metal,(x,y,0),(x,y,4.65),.058)
        for z,r,h in [(.28,.155,.54),(.06,.21,.08),(.81,.125,.51),(1.13,.096,.06),(3.86,.11,.08),(4,.09,.16),(4.79,.075,.09)]:
            part('pole',metal,(x,y,z),(r,r,h*.5))
        for t in [-1,1]:
            bar(metal,(x,y,4.01),(x+t*.44,y,4.36),.039)
            bar(metal,(x+t*.44,y,4.36),(x+t*.44,y,4.5),.041)
        for t in [-1,0,1]:
            a=x+t*.44;z=4.66-.31*abs(t)
            part('pole',metal,(a,y,z),(.14,.14,.05))
            part('pole','fff3c9',(a,y,z+.25),(.155,.155,.21))
            for u in [-1,1]:bar(metal,(a+u*.121,y-.093,z),(a+u*.121,y-.093,z+.46),.012)
            oval(metal,a,y,z+.47,.21,.21,.073)
            oval(metal,a,y,z+.55,.045,.045,.087)
        for l in [-1,1]:
            box(iron,x-2*s,y+l,.24,.25,.05,.24)
            box(iron,x-1.73*s,y+l,.66,.033,.036,.32)
        for l in range(4):box('955c38',x-2*s+l*.14,y,.48,.06,1.3,.04)
        for l in range(3):box('885337',x-1.73*s,y,.68+l*.11,.044,1.3,.046)
