"""Blender session for Agasso. Only local project stages are accepted."""
import os, sys, json
from pathlib import Path
os.chdir(Path(__file__).parent)
if 'bpy' in sys.modules or '--background' in sys.argv:
    import bpy
    print(json.dumps({'connected':bpy.app.version_string,'pid':os.getpid()}),flush=True)
    for line in sys.stdin:
        stage=line.strip()
        if stage=='quit': break
        if stage not in ('actor','place'): continue
        try:
            ns={'stage':stage}
            exec(compile(Path('studio.py').read_text(),'studio.py','exec'),ns)
            if os.getenv('AGASSO_SAVE'):
                bpy.ops.wm.save_as_mainfile(filepath=str(Path(stage+'.blend').resolve()),compress=True)
            print(json.dumps({'export':stage,'meshes':len(bpy.data.meshes),'objects':len(bpy.data.objects),'bones':sum(len(a.bones) for a in bpy.data.armatures)}),flush=True)
        except Exception:
            import traceback
            traceback.print_exc()
            print('ERROR',flush=True)
else:
    import subprocess
    with subprocess.Popen(['blender','--background','--factory-startup','--python',__file__],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True) as proc:
        def reply(key):
            for line in proc.stdout:
                if line.strip()=='ERROR':raise RuntimeError('Blender export failed')
                if line.startswith('{"'+key+'":'):
                    print(line.strip(),flush=True)
                    return
            raise RuntimeError('Blender disconnected')
        reply('connected')
        stages=sys.argv[1:] or ['place','actor']
        for stage in (sys.stdin if stages==['--live'] else stages):
            stage=stage.strip()
            if stage=='quit':break
            if stage not in ('actor','place'):raise ValueError(stage)
            print(stage,file=proc.stdin,flush=True)
            reply('export')
        print('quit',file=proc.stdin,flush=True)
