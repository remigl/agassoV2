import bpy as b, sys, json, math, random
from mathutils import Vector
from math import sin,cos,pi
random.seed(8)
R=random.uniform
pick=random.choice
b.ops.wm.read_factory_settings(use_empty=True)
data=dict(mesh={},parts=[])
cache={}
def mesh(k):
    if k in cache:return cache[k]
    ops=b.ops.mesh
    if k=='box':ops.primitive_cube_add(size=2)
    elif k=='ring':ops.primitive_torus_add(major_segments=24,minor_segments=6,major_radius=1,minor_radius=.052)
    elif k=='pole':ops.primitive_cylinder_add(vertices=10)
    else:ops.primitive_uv_sphere_add(segments=12,ring_count=8)
    o=b.context.object
    m=o.data
    m.calc_loop_triangles()
    data['mesh'][k]=[[round(x,4) for x in (*m.vertices[i].co,*(m.vertices[i].normal if k=='oval' else t.normal))] for t in m.loop_triangles for i in t.vertices]
    b.data.objects.remove(o,do_unlink=True)
    cache[k]=m
    return m
def part(k,c,p,s,q=None,group='base'):
    o=b.data.objects.new(group,mesh(k))
    b.context.scene.collection.objects.link(o)
    o.location=p
    o.scale=s
    if q:
        o.rotation_mode='QUATERNION'
        o.rotation_quaternion=q
    mat=b.data.materials.get(c)
    if not mat:
        mat=b.data.materials.new(c)
        mat.use_nodes=True
        nt=mat.node_tree
        bs=nt.nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=[(v/255)**2.2 for v in bytes.fromhex(c)]+[1]
        if c=='bf764f':bs.inputs['Subsurface Weight'].default_value=.14
        noise=nt.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value=38
        bump=nt.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.18
        nt.links.new(noise.outputs[0],bump.inputs['Height'])
        nt.links.new(bump.outputs[0],bs.inputs['Normal'])
        nt.links.new(noise.outputs[0],bs.inputs['Roughness'])
    if not o.data.materials:o.data.materials.append(mat)
    o.material_slots[0].link='OBJECT'
    o.material_slots[0].material=mat
    data['parts'].append([group,k,c,*[round(x,5) for x in (*p,*s,*(q or (1,0,0,0)))]])
    return o
def bar(c,a,d,r,k='pole',g='base'):
    a,d=Vector(a),Vector(d)
    return part(k,c,(a+d)/2,(r,r,(a-d).length/2),(d-a).to_track_quat('Z','Y'),g)
def box(c,x,y,z,w,l,h):part('box',c,(x,y,z),(w,l,h))
def oval(c,x,y,z,w,l,h,g='base'):return part('oval',c,(x,y,z),(w,l,h),group=g)
exec(open('model.py').read())
exec(open(stage+'.py').read())
assert len(data['parts'])>30
json.dump(data,open(stage+'.json','w'),separators=(',',':'))
print(stage,len(data['parts']))
scene=b.context.scene
world=b.data.worlds.new('Paris • golden hour')
scene.world=world
world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.38,.46,.64,1)
b.ops.object.light_add(type='SUN',location=(0,0,9))
sun=b.context.object
sun.rotation_euler=Vector((.35,-1,-.4)).to_track_quat('-Z','Y').to_euler()
sun.data.energy=4
sun.data.color=(1,.72,.44)
sun.data.angle=.074
location=(0,-14.55,3.05) if stage=='place' else (1.35,3.2,1.34)
target=(0,12,.69) if stage=='place' else (0,0,.95)
b.ops.object.camera_add(location=location)
scene.camera=b.context.object
scene.camera.rotation_euler=(Vector(target)-Vector(location)).to_track_quat('-Z','Y').to_euler()
scene.camera.data.lens=18 if stage=='place' else 34
scene.camera.data.clip_end=1600
