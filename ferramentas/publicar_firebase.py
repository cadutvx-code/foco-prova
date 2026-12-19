"""Publica uma pasta no Firebase Hosting usando a API REST (sem firebase-tools).
Uso: python publicar_firebase.py <pasta> <site_id> <projeto> <token>"""
import sys, os, gzip, hashlib, json, urllib.request

pasta, site, projeto, token = sys.argv[1:5]
API = "https://firebasehosting.googleapis.com/v1beta1"
H = {"Authorization": f"Bearer {token}", "x-goog-user-project": projeto, "Content-Type": "application/json"}

def req(metodo, url, corpo=None, headers=None, bruto=False):
    dados = corpo if bruto else (json.dumps(corpo).encode() if corpo is not None else None)
    r = urllib.request.Request(url, data=dados, method=metodo, headers=headers or H)
    with urllib.request.urlopen(r) as resp:
        t = resp.read()
        return json.loads(t) if t and not bruto else t

# 1) arquivos: cada um compactado em gzip e identificado pelo sha256 do gzip
arquivos, por_hash = {}, {}
for raiz, _, nomes in os.walk(pasta):
    if ".git" in raiz.split(os.sep): continue
    for n in nomes:
        caminho = os.path.join(raiz, n)
        rel = "/" + os.path.relpath(caminho, pasta).replace(os.sep, "/")
        if rel.startswith("/.git") or rel.startswith("/.github/") or rel.startswith("/ferramentas/") or rel in ("/README.md", "/.nojekyll", "/CLAUDE.md", "/CONTINUAR.md", "/.gitignore"): continue
        gz = gzip.compress(open(caminho, "rb").read(), mtime=0)
        h = hashlib.sha256(gz).hexdigest()
        arquivos[rel] = h; por_hash[h] = gz
print("arquivos:", len(arquivos))

# 2) nova versão com cabeçalhos (sem cache no index para atualizações aparecerem na hora) + segurança
SEC = {
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(self), geolocation=()",
    "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
    "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.gstatic.com https://*.gstatic.com https://apis.google.com https://*.googleapis.com https://www.google.com https://*.google.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://unpkg.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://www.gstatic.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self' https://*.googleapis.com https://*.google.com https://*.gstatic.com https://*.firebaseapp.com https://*.firebaseio.com wss://*.firebaseio.com https://hipocampo-pagamento.pagamento-worker.workers.dev https://api.mercadopago.com https://cdn.jsdelivr.net https://unpkg.com https://cdnjs.cloudflare.com; frame-src 'self' https://accounts.google.com https://*.google.com https://*.firebaseapp.com https://hipocampo.web.app https://focoprova.web.app; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self' https://accounts.google.com https://*.google.com https://*.firebaseapp.com"
}
SEC_HTML = {**SEC, "Cache-Control": "no-cache"}
versao = req("POST", f"{API}/sites/{site}/versions", {"config": {"headers": [
    {"glob": "/index.html", "headers": SEC_HTML},
    {"glob": "/", "headers": SEC_HTML},
    {"glob": "**/*.js", "headers": SEC},
    {"glob": "**/*.html", "headers": SEC_HTML},
    {"glob": "**/*", "headers": {"X-Content-Type-Options": "nosniff"}}]}})["name"]
print("versão:", versao)

# 3) informa os arquivos; envia só os que o Firebase ainda não tem
pop = req("POST", f"{API}/{versao}:populateFiles", {"files": arquivos})
faltam, url_up = pop.get("uploadRequiredHashes", []), pop.get("uploadUrl")
print("enviando:", len(faltam))
for h in faltam:
    req("POST", f"{url_up}/{h}", por_hash[h], headers={"Authorization": f"Bearer {token}", "x-goog-user-project": projeto, "Content-Type": "application/octet-stream"}, bruto=True)

# 4) finaliza e publica
req("PATCH", f"{API}/{versao}?update_mask=status", {"status": "FINALIZED"})
rel = req("POST", f"{API}/sites/{site}/releases?versionName={versao}", {})
print("PUBLICADO:", rel.get("name"))
