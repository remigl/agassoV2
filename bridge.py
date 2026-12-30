"""Local Blender bridge. Exchange mesh and animation data over files, no server."""
import subprocess, pathlib, os, sys
os.chdir(pathlib.Path(__file__).parent)
for stage in sys.argv[1:] or ['place','actor']:
    assert stage in ('place','actor')
    subprocess.run(['blender','-b','--factory-startup','--python-exit-code','1','-P','studio.py','--',stage],check=True)
