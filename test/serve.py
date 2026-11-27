"""Servidor local para el banco de pruebas (sin caché, para ver siempre el código más reciente).

Uso (desde la carpeta del proyecto):  python test/serve.py
Luego abre http://localhost:8765/test/test.html
"""
import http.server
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", PORT), NoCache) as httpd:
        print(f"Banco de pruebas en http://localhost:{PORT}/test/test.html")
        httpd.serve_forever()
