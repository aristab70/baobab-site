"""Apercu local du site compile (dist/), avec les routes du canal de l'appli relayees vers le
serveur reel : /api/v1/app/version, /downloads/*, /apk. Usage : python outils/apercu.py [port]"""
import http.server, os, sys, urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(os.path.dirname(ICI), 'dist')
AMONT = 'https://api.baobabsuper.app'


class Sans302(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


OUVREUR = urllib.request.build_opener(Sans302)


class Apercu(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=DIST, **k)

    def relayer(self, methode):
        req = urllib.request.Request(AMONT + self.path, method=methode)
        try:
            r = OUVREUR.open(req, timeout=20)
        except urllib.error.HTTPError as e:
            r = e
        self.send_response(r.status if hasattr(r, 'status') else r.code)
        for h in ('Content-Type', 'Content-Length', 'Location', 'Accept-Ranges'):
            if r.headers.get(h):
                self.send_header(h, r.headers[h])
        self.end_headers()
        if methode == 'GET' and not self.path.startswith('/downloads/'):
            self.wfile.write(r.read())

    def aiguiller(self, methode):
        p = self.path.split('?')[0]
        if p in ('/api/v1/app/version', '/apk') or p.startswith('/downloads/'):
            return self.relayer(methode)
        if '.' not in os.path.basename(p) and p != '/' and os.path.exists(os.path.join(DIST, p.strip('/') + '.html')):
            self.path = p + '.html'
        return super().do_GET() if methode == 'GET' else super().do_HEAD()

    def do_GET(self):
        self.aiguiller('GET')

    def do_HEAD(self):
        self.aiguiller('HEAD')


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4321
    http.server.ThreadingHTTPServer(('127.0.0.1', port), Apercu).serve_forever()
