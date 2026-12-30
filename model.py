"""Smooth profile surfaces in Blender. All measurements in metres."""
def surface(name,verts,faces):
    m=b.data.meshes.new(name)
    m.from_pydata(verts,[],faces)
    m.update()
    for f in m.polygons:f.use_smooth=True
    m.calc_loop_triangles()
    cache[name]=m
    data['mesh'][name]=dict(v=[[round(x,5) for x in (*v.co,*v.normal)] for v in m.vertices],i=[i for t in m.loop_triangles for i in t.vertices])
def loft(name,profile,n=16,fold=0):
    verts=[]
    faces=[]
    for row,values in enumerate(profile):
        z,w,d,*off=values
        for i in range(n):
            t=2*pi*i/n
            f=1+fold*(sin(7*t+z*4)+.48*cos(5*t-18*z)+.5*sin(38*z+2*t))
            verts.append((w*cos(t)*f,d*sin(t)*f+(off or [0])[0],z+fold*.21*cos(3*t+z*6)))
            if row:
                j=row*n+i;k=row*n+(i+1)%n
                faces.append((j-n,k-n,k,j))
    faces.extend([tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))])
    surface(name,verts,faces)
def fitted(k,c,g='base',p=(0,0,0),s=(1,1,1)):
    return part(k,c,p,s,group=g)
