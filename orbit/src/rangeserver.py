import os as _os, sys as _sys; _sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..', 'build'))
from paths import OUT
import http.server,os,sys,re
ROOT=f"{OUT}"
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def send_head(s):
        r=s.headers.get("Range"); p=s.translate_path(s.path)
        if not r or not os.path.isfile(p): return super().send_head()
        m=re.match(r"bytes=(\d+)-(\d*)",r); size=os.path.getsize(p); a=int(m.group(1)); b=int(m.group(2)) if m.group(2) else size-1; b=min(b,size-1)
        f=open(p,"rb"); f.seek(a); s.send_response(206); s.send_header("Content-Type",s.guess_type(p)); s.send_header("Accept-Ranges","bytes"); s.send_header("Content-Range",f"bytes {a}-{b}/{size}"); s.send_header("Content-Length",str(b-a+1)); s.end_headers(); s._left=b-a+1; return f
    def copyfile(s,src,dst):
        n=getattr(s,"_left",None)
        if n is None: return super().copyfile(src,dst)
        dst.write(src.read(n)); s._left=None
    def log_message(s,*a): pass
http.server.ThreadingHTTPServer(("",int(sys.argv[1])),H).serve_forever()
