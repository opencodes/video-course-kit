"""Start a small local web server and ask it for a page that exists and one that does not."""
import http.client
import http.server
import tempfile
import threading
from functools import partial
from pathlib import Path


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


with tempfile.TemporaryDirectory() as folder:
    Path(folder, "index.html").write_text("Hello", encoding="utf-8")
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=folder))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    for path in ("/index.html", "/missing.html"):
        connection = http.client.HTTPConnection("127.0.0.1", server.server_port)
        connection.request("GET", path)
        reply = connection.getresponse()
        print("GET", path, "->", reply.status, reply.reason)
        connection.close()
    server.shutdown()
