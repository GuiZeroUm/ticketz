#!/bin/sh
set -eu

CONFIG_JSON_OUTPUT="${CONFIG_JSON_OUTPUT:-/var/www/public/config.json}"

if [ "${CONFIG_JSON_DUMP_ALL:-}" = "true" ]; then
# Interruptor de emergencia: emite todo o ambiente (comportamento anterior).
# Cada valor e escapado e as continuacoes de valores multilinha voltam para a
# chave a que pertencem.
env | awk '
  function esc(s,   i, c, out) {
    out = ""
    for (i = 1; i <= length(s); i++) {
      c = substr(s, i, 1)
      if (c == "\\") out = out "\\\\"
      else if (c == "\"") out = out "\\\""
      else if (c == "\n") out = out "\\n"
      else if (c == "\t") out = out "\\t"
      else if (c == "\r") out = out "\\r"
      else out = out c
    }
    return out
  }
  /^[A-Za-z_][A-Za-z0-9_]*=/ {
    eq = index($0, "=")
    n++
    keys[n] = substr($0, 1, eq - 1)
    vals[n] = substr($0, eq + 1)
    next
  }
  # Linha que nao comeca com "NOME=" e continuacao do valor anterior.
  n > 0 { vals[n] = vals[n] "\n" $0 }
  END {
    print "{"
    for (i = 1; i <= n; i++)
      printf "\t\"%s\": \"%s\"%s\n", keys[i], esc(vals[i]), (i < n ? "," : "")
    print "}"
  }
' > "$CONFIG_JSON_OUTPUT"
else
# Somente chaves publicas permitidas entram no config.json. Chaves extras
# podem ser liberadas por CONFIG_JSON_EXTRA_KEYS (lista separada por virgula).
# Chaves ausentes, vazias ou multilinha nao sao emitidas.
awk -v allow="BACKEND_PROTOCOL BACKEND_HOST BACKEND_PORT BACKEND_PATH REACT_APP_BACKEND_URL APP_BASE_DOMAIN LANDING_WHATSAPP_NUMBER RECAPTCHA_SITE_KEY" '
  function esc(s,   i, c, out) {
    out = ""
    for (i = 1; i <= length(s); i++) {
      c = substr(s, i, 1)
      if (c == "\\") out = out "\\\\"
      else if (c == "\"") out = out "\\\""
      else if (c == "\t") out = out "\\t"
      else if (c == "\r") out = out "\\r"
      else if (c in ctl) out = out ctl[c]
      else out = out c
    }
    return out
  }
  function add(k) {
    if (k in seen) return
    seen[k] = 1
    nk++
    names[nk] = k
  }
  BEGIN {
    for (i = 1; i < 32; i++) ctl[sprintf("%c", i)] = sprintf("\\u%04x", i)
    n = split(allow, a, " ")
    for (i = 1; i <= n; i++) add(a[i])
    n = split(ENVIRON["CONFIG_JSON_EXTRA_KEYS"], a, ",")
    bad = 0
    for (i = 1; i <= n; i++) {
      k = a[i]
      gsub(/^[ \t]+|[ \t]+$/, "", k)
      if (k == "") continue
      if (k !~ /^[A-Z][A-Z0-9_]*$/ || k == "CONFIG_JSON_EXTRA_KEYS" || k == "CONFIG_JSON_DUMP_ALL") { bad++; continue }
      add(k)
    }
    if (bad) print "aviso: chaves extras invalidas ignoradas" > "/dev/stderr"
    out = ""
    for (i = 1; i <= nk; i++) {
      k = names[i]
      if (!(k in ENVIRON)) continue
      v = ENVIRON[k]
      if (v == "" || index(v, "\n")) continue
      out = out (out == "" ? "" : ",\n") "\t\"" k "\": \"" esc(v) "\""
    }
    if (out == "") print "{}"
    else printf "{\n%s\n}\n", out
  }
' > "$CONFIG_JSON_OUTPUT"
fi

# Modo de teste: gera somente o config.json.
if [ "${CONFIG_JSON_ONLY:-}" = "true" ]; then
  exit 0
fi

RESOLVERS="$(awk '/^nameserver/{ ip=$2; if (index(ip, ":")) printf "[%s] ", ip; else printf "%s ", ip }' /etc/resolv.conf)"
[ -n "$RESOLVERS" ] || RESOLVERS="127.0.0.11"
BACKEND_UPSTREAM="${BACKEND_SERVICE:-backend}:3000"

printf 'resolver %s valid=10s ipv6=on;\nmap $host $backend_upstream {\n    default "%s";\n}\n' \
  "$RESOLVERS" "$BACKEND_UPSTREAM" > /etc/nginx/conf.d/00-upstream.conf

exec nginx -g "daemon off;"
