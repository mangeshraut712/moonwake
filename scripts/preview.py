"""Serve only the self-contained game on the local loopback interface."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
page=(Path(__file__).resolve().parent.parent / 'Moonwake.html').read_bytes()
class Game(BaseHTTPRequestHandler):
 def do_GET(self):
  if self.path.split('?')[0] not in ('/','/Moonwake.html'):
   return self.send_error(404)
  self.send_response(200)
  self.send_header('Content-Type','text/html; charset=utf-8')
  self.send_header('Content-Length',str(len(page)))
  self.end_headers()
  self.wfile.write(page)
with ThreadingHTTPServer(('127.0.0.1', 0), Game) as server:
 print(f'http://127.0.0.1:{server.server_port}/', flush=True)
 server.serve_forever()
