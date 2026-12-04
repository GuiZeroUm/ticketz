#!/bin/sh
# Testes da geracao do config.json em docker-entrypoint.sh.
# Uso: sh scripts/docker-entrypoint.test.sh (requer jq)
set -u

DIR="$(cd "$(dirname "$0")/.." && pwd)"
ENTRY="$DIR/docker-entrypoint.sh"
SHELL_BIN="${TEST_SHELL:-sh}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT INT TERM
OUT="$TMP/config.json"
FAILS=0
NL='
'

# Executa o entrypoint com ambiente controlado.
run() {
  rm -f "$OUT"
  env -i PATH="$PATH" CONFIG_JSON_ONLY=true CONFIG_JSON_OUTPUT="$OUT" "$@" \
    "$SHELL_BIN" "$ENTRY" 2>/dev/null
}

check() {
  name="$1"
  shift
  if "$@"; then
    echo "PASS: $name"
  else
    echo "FAIL: $name"
    FAILS=$((FAILS + 1))
  fi
}

keys() { jq -c 'keys' "$OUT"; }

t_allowlist() {
  run HOME=/x-sentinela OUTRA_VAR=x-sentinela FOO_SECRET=x-sentinela \
    BACKEND_HOST=x-sentinela BACKEND_PORT=443 || return 1
  [ "$(keys)" = '["BACKEND_HOST","BACKEND_PORT"]' ]
}

t_extras() {
  run BACKEND_HOST=h FOO_PUBLIC=x-sentinela BAR_2=y FOO_SECRET=x-sentinela \
    CONFIG_JSON_EXTRA_KEYS=" FOO_PUBLIC , BAR_2" || return 1
  [ "$(keys)" = '["BACKEND_HOST","BAR_2","FOO_PUBLIC"]' ] &&
    [ "$(jq -r .FOO_PUBLIC "$OUT")" = "x-sentinela" ]
}

t_extras_invalid() {
  run foo_lower=x A.B=x 'X$Y=x' FOO_OK=x \
    CONFIG_JSON_EXTRA_KEYS='foo_lower,A.B,X$Y,, ,1ABC,CONFIG_JSON_EXTRA_KEYS,CONFIG_JSON_DUMP_ALL,FOO_OK' ||
    return 1
  [ "$(keys)" = '["FOO_OK"]' ]
}

t_dump_all() {
  run CONFIG_JSON_DUMP_ALL=true FOO_SECRET=x-sentinela BACKEND_HOST=h || return 1
  [ "$(jq -r .FOO_SECRET "$OUT")" = "x-sentinela" ] &&
    [ "$(jq -r .BACKEND_HOST "$OUT")" = "h" ] &&
    [ "$(jq -r .PATH "$OUT")" = "$PATH" ]
}

t_multiline() {
  run BACKEND_HOST="a${NL}b" BACKEND_PORT=1 || return 1
  [ "$(keys)" = '["BACKEND_PORT"]' ]
}

t_missing_empty() {
  run BACKEND_HOST= BACKEND_PATH= BACKEND_PORT=1 || return 1
  [ "$(keys)" = '["BACKEND_PORT"]' ]
}

t_escape() {
  tab="$(printf '\t')"
  v="a\"b\\c${tab}d/e"
  run BACKEND_HOST="$v" || return 1
  [ "$(jq -r .BACKEND_HOST "$OUT")" = "$v" ]
}

t_control() {
  cr="$(printf '\r')"
  bel="$(printf '\007')"
  v="x${cr}y${bel}z"
  run BACKEND_HOST="$v" || return 1
  [ "$(jq -j .BACKEND_HOST "$OUT")" = "$v" ]
}

t_empty() {
  run || return 1
  [ "$(jq -c . "$OUT")" = '{}' ]
}

echo "shell: $SHELL_BIN"
check "somente allowlist" t_allowlist
check "extras via CONFIG_JSON_EXTRA_KEYS" t_extras
check "extras invalidas ignoradas" t_extras_invalid
check "interruptor DUMP_ALL" t_dump_all
check "multilinha pulado" t_multiline
check "ausentes e vazias nao emitidas" t_missing_empty
check "escape de aspas, barra e tab" t_escape
check "escape de caracteres de controle" t_control
check "ambiente vazio gera {}" t_empty

if [ "$FAILS" -ne 0 ]; then
  echo "$FAILS caso(s) falharam"
  exit 1
fi
echo "todos os casos passaram"
