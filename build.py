"""Pack the exported Blender assets and scripts as a single offline page."""
from pathlib import Path
import os
os.chdir(Path(__file__).parent)
def read(name):
    return Path(name).read_text(encoding="utf-8")
page=read("layout.html").split('<script src=')[0]
assets=','.join(read(name+".json") for name in ['place','actor'])
scripts='\n'.join(read(name+".js") for name in ['sim','render','play'])
Path('index.html').write_text(f'{page}<script>const assets=[{assets}]\n{scripts}</script></html>',encoding='utf-8')
