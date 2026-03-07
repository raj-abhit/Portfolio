import os, http.server, socketserver

PORT = int(os.environ.get('PORT', 3030))
os.chdir(os.path.dirname(os.path.abspath(__file__)))

Handler = http.server.SimpleHTTPRequestHandler
Handler.log_message = lambda *a: None  # silence logs

with socketserver.TCPServer(('', PORT), Handler) as httpd:
    print(f'Serving on port {PORT}', flush=True)
    httpd.serve_forever()
