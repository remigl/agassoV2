iron='544641'
stone='e6d1ae'
box('d9c7af',0,0,-.2,46,46,.2)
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
                bar(iron,node(j,s),node(j+1,-s),w*.065,'box')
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
for j in range(85):
    x=R(-240,240)
    h=R(3,10)
    box(pick([stone,'cbb6a5','eee0cb']),x,190,h/2,6,8,h/2)
    box('666775',x,190,h,6,8,1)
for s in (-1,1):
    for j in range(7):
        box(stone,s*(20+j*.36),0,.085*j, .19,29,.085*(j+1))
    for j in range(23):
        y=j*2.7-28
        x=s*(23+.009*y*y)
        box(stone,x,y,8,1,.62,8)
        box('836f63',x+s*2,y,7,1,1.4,7)
        box('f1dec0',x,y,16,2,1.44,1.5)
        box('b19b7c',x,y,17.7,2.2,1.44,.2)
    for j in range(20):
        x=s*R(6,43);y=R(34,54)
        bar('654436',(x,y,0),(x,y,6),.26)
        for l in range(6):
            oval(pick(['51704b','828842','627934','aba448']),x+R(-2,2),y+R(-2,2),R(4,8),2.1,2,2)
    for y in range(-16,31,9):
        x=s*12
        bar('323637',(x,y,0),(x,y,5),.075)
        bar('323637',(x,y,0),(x,y,.9),.16)
        oval('fff3c9',x,y,5.25,.25,.25,.36)
        for l in [-1,1]:box(iron,x-2*s,y+l,.24,.25,.05,.24)
        for l in range(4):box('955c38',x-2*s+l*.14,y,.48,.06,1.3,.04)
