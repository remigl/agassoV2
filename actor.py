skin='bf764f'
shirt='147474'
dark='172135'
white='fff8ea'
hair='362124'
trim='dafa55'
# torso and collar
loft('jersey',[(.878,.181,.113),(.893,.194,.126),(.924,.187,.119),(.973,.174,.115),(1.01,.185,.117),(1.035,.172,.12),(1.11,.164,.112),(1.21,.183,.124),(1.29,.214,.142),(1.365,.23,.144),(1.41,.236,.13),(1.447,.214,.118),(1.479,.117,.102),(1.488,.087,.085)],32,.023)
fitted('jersey',shirt)
loft('neck',[(1.41,.094,.084),(1.49,.072,.076),(1.57,.063,.071,.016),(1.62,.076,.08,.022)])
fitted('neck',skin)
loft('collar',[(1.465,.112,.103),(1.482,.099,.098),(1.495,.087,.088)])
fitted('collar',dark)
loft('face',[(1.54,.032,.04,.082),(1.554,.057,.062,.067),(1.589,.081,.088,.039),(1.64,.092,.108,.028),(1.671,.093,.11,.022),(1.7,.095,.105,.022),(1.75,.097,.106,.019),(1.785,.083,.086,.013),(1.812,.038,.045,.009)],24)
fitted('face',skin,'head')
oval(skin,0,.137,1.644,.016,.018,.026,'head')
oval('733932',0,.134,1.603,.028,.006,.004,'head')
oval(hair,0,-.013,1.73,.107,.116,.107,'head')
oval(hair,0,-.051,1.689,.095,.072,.09,'head')
for j in range(49):
    t=j*2.4
    z=R(.13,1.32)
    r=R(.018,.035)
    oval(pick([hair,'281a18','201617','432a20']),.094*cos(t)*cos(z),-.005+.11*sin(t)*cos(z),1.742+.081*sin(z),r,r,r,'curls')
loft('band',[(1.696,.109,.131,.006),(1.717,.111,.134,.006),(1.733,.11,.131,.006)],24,.006)
fitted('band',white,'head')
for s in [-1,1]:
    bar(white,(0,-.121,1.713),(s*.043,-.146,1.626+s*.021),.012,'box','ties')
    oval('1b181a',s*.042,.122,1.671,.016,.006,.006,'head')
    oval(hair,s*.044,.119,1.689,.025,.008,.006,'head')
    oval(skin,s*.097,.009,1.647,.016,.021,.033,'head')
    bar(dark,(s*.06,-.101,1.469),(s*.206,-.078,1.423),.019,'box','detail')
    bar(trim,(s*.074,-.112,1.45),(s*.21,-.084,1.409),.005,'box','detail')
    bar(dark,(s*.17,-.021,.94),(s*.187,-.055,1.29),.014,'box','detail')
oval('384251',0,-.173,1.245,.161,.101,.224,'pack')
oval('855538',0,-.242,1.184,.124,.046,.114,'pack')
oval(hair,0,-.086,1.59,.131,.086,.19,'locks')
part('box','101a1f',(0,.398,1.502),(.07,.012,.04),group='phone')
# back insignia
for j in range(3):
    bar(white,(-.036+.024*j,-.145,1.34),(-.014+.024*j,-.144,1.379),.005,'box','detail')
loft('shorts',[(.762,.15,.111),(.834,.195,.133),(.932,.185,.12),(.957,.171,.118)],24,.015)
fitted('shorts',dark,'pelvis')
loft('quad',[(-.045,.077,.081),(.06,.099,.109),(.17,.092,.104),(.27,.076,.086),(.36,.059,.068),(.41,.058,.06),(.455,.047,.046)])
loft('hem',[(-.02,.094,.115),(.066,.111,.122),(.185,.113,.121),(.213,.116,.125)],20,.025)
loft('calf',[(-.037,.048,.045),(.01,.055,.061),(.07,.061,.071),(.124,.06,.073),(.18,.051,.064),(.262,.038,.046),(.356,.032,.041),(.425,.036,.039)])
loft('sock',[(.225,.049,.058),(.236,.052,.059),(.256,.048,.055),(.312,.042,.049),(.394,.041,.046),(.432,.046,.048)])
loft('bicep',[(-.071,.041,.042),(-.041,.066,.066),(.011,.074,.079),(.066,.068,.07),(.14,.059,.061),(.203,.051,.055),(.27,.04,.045),(.329,.036,.037)])
loft('sleeve',[(-.06,.049,.056),(-.021,.081,.092),(.042,.083,.088),(.126,.079,.084)],20,.015)
loft('forearm',[(-.025,.034,.036),(.012,.042,.044),(.07,.048,.048),(.125,.042,.041),(.237,.028,.03),(.27,.029,.029),(.3,.038,.038),(.336,.035,.038),(.36,.021,.023)])
loft('sole',[(-.071,.069,.139,.058),(-.065,.077,.15,.062),(-.039,.078,.152,.064),(-.031,.076,.149,.063)],24)
loft('trainer',[(-.037,.073,.147,.062),(-.006,.071,.143,.06),(.009,.069,.129,.047),(.048,.058,.085,.009),(.072,.056,.067,-.007)],24)
for i,s in enumerate([-1,1]):
    for k,c,g in [('quad',skin,'thigh'),('hem',dark,'thigh'),('calf',skin,'shin'),('sock',white,'shin'),('bicep',skin,'arm'),('sleeve',shirt,'arm'),('forearm',skin,'wrist'),('sole',white,'shoe'),('trainer','ef5821','shoe')]:
        fitted(k,c,g+str(i))
    for z in [.251,.271]:
        part('pole',dark,(0,0,z),(.05,.057,.006),group='shin'+str(i))
    part('pole',white,(0,0,.231),(.037,.038,.04),group='wrist'+str(i))
    for j in range(4):
        bar(white,(-.034,.036+j*.018,.07-j*.01),(.034,.04+j*.018,.07-j*.01),.004,'pole','lace'+str(i))
    bar(dark,(0,-.082,-.034),(0,-.079,.054),.016,'box','lace'+str(i))
    bar(trim,(s*.07,-.009,.012),(s*.074,.118,-.022),.009,'box','lace'+str(i))
bar(dark,(0,0,-.08),(0,0,.215),.022,g='bat')
for s in [-1,1]:bar('ef5821',(0,0,.15),(s*.08,0,.325),.012,g='bat')
from mathutils import Quaternion
part('ring','ff6433',(0,0,.47),(.152,.195,.2),Quaternion((1,0,0),pi/2),'bat')
for i in range(-6,7):
    a=i/7
    h=(1-a*a)**.5
    bar(white,(a*.15,0,.47-h*.19),(a*.15,0,.47+h*.19),.002,'box','bat')
    bar(white,(-h*.15,0,.47+a*.19),(h*.15,0,.47+a*.19),.002,'box','bat')
# Sample hand targets from Blender's Bezier curves
data['clips']={}
for name,poses in dict(swing=[(.42,.39,1.08),(.67,-.29,1.29),(.68,.32,1.14),(-.21,.46,1.58),(.42,.39,1.08)],walk=[(0,.27,.11),(0,0,.07),(0,-.27,.07),(0,0,.18),(0,.27,.11)]).items():
    target=b.data.objects.new(name,None)
    b.context.scene.collection.objects.link(target)
    for i,p in enumerate(poses):
        target.location=p
        target.keyframe_insert('location',frame=i*10)
    data['clips'][name]=[[round(f.evaluate(j),4) for f in target.animation_data.action.fcurves] for j in range(41)]
# Blender rest skeleton, used as the length reference for the runtime solver
b.ops.object.armature_add(enter_editmode=True)
rig=b.context.object
rig.name='Athlete'
bones=rig.data.edit_bones
bones.remove(bones[0])
def joint(name,head,tail,parent=None):
    bone=bones.new(name);bone.head=head;bone.tail=tail
    if parent:bone.parent=bones[parent]
    return bone
joint('pelvis',(0,0,.86),(0,0,.98))
joint('base',(0,0,.98),(0,0,1.49),'pelvis')
joint('head',(0,0,1.49),(0,0,1.81),'base')
for j,s in enumerate([-1,1]):
    i=str(j)
    joint('thigh'+i,(s*.105,0,.94),(s*.105,0,.51),'pelvis')
    joint('shin'+i,(s*.105,0,.51),(s*.105,0,.08),'thigh'+i)
    joint('shoe'+i,(s*.105,0,.08),(s*.105,.19,.08),'shin'+i)
    joint('arm'+i,(s*.21,0,1.4),(s*.21,0,1.08),'base')
    joint('wrist'+i,(s*.21,0,1.08),(s*.21,0,.76),'arm'+i)
joint('bat',(.21,0,.76),(.21,0,.29),'wrist1')
b.ops.object.mode_set(mode='OBJECT')
data['lengths']={x.name:round(x.length,4) for x in rig.data.bones}
# Assemble separate rigid pieces in rest space and bind them to the rig.
from mathutils import Matrix
for obj,entry in zip([o for o in b.context.scene.objects if o.type=='MESH'],data['parts']):
    group=entry[0]
    if group in ('pack','phone','locks'):obj.hide_render=True;obj.hide_set(True)
    target={'pack':'base','phone':'base','locks':'head','ties':'head','curls':'head','detail':'base','lace0':'shoe0','lace1':'shoe1'}.get(group,group)
    bone=rig.data.bones[target]
    local=Matrix.LocRotScale(obj.location,obj.rotation_quaternion,obj.scale)
    if target.startswith(('thigh','shin','arm','wrist','bat')):
        local=Matrix.Translation(bone.head_local) @ Matrix.Rotation(pi,4,'X') @ local
    if target.startswith('shoe'):
        local=Matrix.Translation(bone.head_local) @ local
    obj.parent=rig
    obj.parent_type='BONE'
    obj.parent_bone=target
    obj.matrix_parent_inverse=(bone.matrix_local @ Matrix.Translation((0,bone.length,0))).inverted()
    obj.matrix_basis=local
for name,values in {'base':[0,-.55,0,.68,0],'arm1':[.3,1.15,.85,-.45,.3],'arm0':[-.28,-.48,-.41,-.25,-.28],'wrist1':[.3,.1,-.38,-.72,.3],'thigh0':[.12,.2,.18,.25,.12],'thigh1':[-.12,-.25,-.18,-.13,-.12]}.items():
    pose=rig.pose.bones[name]
    pose.rotation_mode='XYZ'
    for i,value in enumerate(values):
        pose.rotation_euler=(0,value,0) if name=='base' else (-.36 if 'arm' in name else 0,0,value)
        pose.keyframe_insert(data_path='rotation_euler',frame=i*10+1)
b.context.scene.frame_end=41
b.context.scene.frame_set(1)
