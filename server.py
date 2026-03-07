import os, http.server, socketserver, json

PORT = int(os.environ.get('PORT', 3030))
os.chdir(os.path.dirname(os.path.abspath(__file__)))

# Load .env file
def load_env():
    env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.env')
    env_vars = {}
    if os.path.exists(env_path):
        with open(env_path) as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, value = line.split('=', 1)
                    env_vars[key.strip()] = value.strip()
    return env_vars

ENV = load_env()

class PortfolioHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass  # silence logs

    def do_GET(self):
        if self.path == '/api/config':
            data = json.dumps({'GROQ_API_KEY': ENV.get('GROQ_API_KEY', '')})
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(data.encode())
        else:
            super().do_GET()

with socketserver.TCPServer(('', PORT), PortfolioHandler) as httpd:
    print(f'Serving on port {PORT}', flush=True)
    httpd.serve_forever()
