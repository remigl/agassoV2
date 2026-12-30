skin='bf764f'
shirt='147474'
dark='172135'
white='fff8ea'
hair='362124'
oval(shirt,0,0,1.235,.219,.146,.33)
oval(shirt,0,0,1.09,.184,.128,.21)
oval(dark,0,0,.948,.2,.15,.143)
oval(skin,0,0,1.52,.077,.082,.14)
oval(skin,0,.018,1.683,.116,.122,.151)
oval(skin,0,.047,1.626,.091,.092,.096)
oval(skin,0,.146,1.66,.019,.018,.033)
oval(hair,0,0,1.77,.126,.136,.092)
oval(hair,0,-.064,1.716,.115,.08,.105)
oval(white,0,0,1.739,.132,.148,.033)
oval('803933',0,.137,1.61,.033,.005,.006)
for i,s in enumerate([-1,1]):
    oval(hair,s*.045,.139,1.69,.013,.007,.009)
    oval(skin,s*.113,.008,1.663,.019,.022,.036)
    oval(shirt,s*.192,0,1.395,.102,.127,.106)
    for n,c,z,l,r in [('thigh',skin,.215,.247,.089),('thigh',dark,.095,.173,.117),('shin',skin,.17,.23,.069),('shin',white,.337,.104,.062),('arm',skin,.16,.193,.068),('arm',shirt,.06,.113,.087),('wrist',skin,.151,.183,.054),('wrist',white,.255,.042,.058),('wrist',skin,.315,.075,.05)]:
        oval(c,0,0,z,r,r,l,n+str(i))
    oval(white,0,.07,0,.077,.151,.067,'shoe'+str(i))
    oval('e67539',0,.07,-.04,.081,.153,.031,'shoe'+str(i))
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
