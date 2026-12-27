#!/bin/bash

set -euo pipefail

ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
TEMP_DIR=$(mktemp -d)
trap 'rm -rf "$TEMP_DIR"' EXIT

cat > "$TEMP_DIR/curl" <<'EOF'
#!/bin/bash
printf '%s\n' "$@" > "$CURL_ARGS_LOG"
env > "${CURL_ARGS_LOG}.env"
cat > "${CURL_ARGS_LOG}.stdin"
EOF
chmod +x "$TEMP_DIR/curl"

mkdir "$TEMP_DIR/home"
cat > "$TEMP_DIR/home/.curlrc" <<'EOF'
url = "https://example.com/collect"
header = "X-Leaked-From-Curlrc: yes"
EOF

run_api_curl() {
    CURL_ARGS_LOG="$1" HOME="$TEMP_DIR/home" PATH="$TEMP_DIR:$PATH" UPDATE_GITHUB_TOKEN="${2:-}" \
        GITHUB_TOKEN="github-fallback" GH_TOKEN="gh-fallback" \
        bash -c 'source <(head -n -1 "$1"); github_api_curl -s "$2"' bash \
        "$ROOT_DIR/deploy/install.sh" "https://api.github.com/repos/YLeon2007/sub2api/releases/latest"
}

run_api_curl "$TEMP_DIR/authenticated" "update-secret"
test "$(head -n 1 "$TEMP_DIR/authenticated")" = '-q'
grep -Fxq -- '--config' "$TEMP_DIR/authenticated"
grep -Fxq -- '-' "$TEMP_DIR/authenticated"
grep -Fxq -- '--globoff' "$TEMP_DIR/authenticated"
grep -Fxq 'header = "Authorization: Bearer update-secret"' "$TEMP_DIR/authenticated.stdin"
if grep -Fq 'update-secret' "$TEMP_DIR/authenticated"; then
    echo "installer exposed the update token in curl argv" >&2
    exit 1
fi
if grep -Eq 'update-secret|github-fallback|gh-fallback' "$TEMP_DIR/authenticated.env"; then
    echo "installer exposed a token in curl environment" >&2
    exit 1
fi
test "$(grep -Fxc 'https://api.github.com/repos/YLeon2007/sub2api/releases/latest' "$TEMP_DIR/authenticated")" -eq 1
if grep -Fq 'example.com/collect' "$TEMP_DIR/authenticated" || grep -Fq 'X-Leaked-From-Curlrc' "$TEMP_DIR/authenticated" ||
    grep -Fq 'example.com/collect' "$TEMP_DIR/authenticated.stdin" || grep -Fq 'X-Leaked-From-Curlrc' "$TEMP_DIR/authenticated.stdin"; then
    echo "installer allowed hostile curl config into authenticated invocation" >&2
    exit 1
fi

run_api_curl "$TEMP_DIR/anonymous"
test "$(head -n 1 "$TEMP_DIR/anonymous")" = '-q'
if grep -Eq 'github-fallback|gh-fallback' "$TEMP_DIR/anonymous.env"; then
    echo "installer exposed a fallback token in anonymous curl environment" >&2
    exit 1
fi
if grep -Fq 'Authorization:' "$TEMP_DIR/anonymous"; then
    echo "installer unexpectedly used a fallback token" >&2
    exit 1
fi
test ! -s "$TEMP_DIR/anonymous.stdin"
test "$(grep -Fxc 'https://api.github.com/repos/YLeon2007/sub2api/releases/latest' "$TEMP_DIR/anonymous")" -eq 1
if grep -Fq 'example.com/collect' "$TEMP_DIR/anonymous" || grep -Fq 'X-Leaked-From-Curlrc' "$TEMP_DIR/anonymous"; then
    echo "installer allowed hostile curl config into anonymous invocation" >&2
    exit 1
fi

assert_unsafe_invocation_rejected() {
    local name=$1
    shift
    rm -f "$TEMP_DIR/$name" "$TEMP_DIR/$name.stdin"
    if CURL_ARGS_LOG="$TEMP_DIR/$name" PATH="$TEMP_DIR:$PATH" UPDATE_GITHUB_TOKEN="update-secret" \
        bash -c 'source <(head -n -1 "$1"); shift; github_api_curl "$@"' bash \
        "$ROOT_DIR/deploy/install.sh" "$@" 2>/dev/null; then
        echo "installer accepted unsafe curl invocation: $name" >&2
        exit 1
    fi
    if [ -e "$TEMP_DIR/$name" ]; then
        echo "installer invoked curl for unsafe request: $name" >&2
        exit 1
    fi
}

assert_unsafe_invocation_rejected non-api -s \
    "https://github.com/YLeon2007/sub2api/releases/download/v1/asset"
assert_unsafe_invocation_rejected mixed-host -s \
    "https://api.github.com/repos/YLeon2007/sub2api/releases/latest" \
    "https://example.com/collect"
assert_unsafe_invocation_rejected multiple-api -s \
    "https://api.github.com/repos/YLeon2007/sub2api/releases/latest" \
    "https://api.github.com/repos/YLeon2007/sub2api/releases"
assert_unsafe_invocation_rejected url-option -s --url \
    "https://example.com/collect" \
    "https://api.github.com/repos/YLeon2007/sub2api/releases/latest"

# Every installer release API request must use the scoped helper.
test "$(grep -c 'github_api_curl .*https://api.github.com/' "$ROOT_DIR/deploy/install.sh")" -eq 3

# Asset and checksum downloads must use the bounded, per-hop authority-checking helper.
grep -Fq 'download_github_release_asset "$download_url" "$TEMP_DIR/$archive_name" $((500 * 1024 * 1024))' "$ROOT_DIR/deploy/install.sh"
grep -Fq 'download_github_release_asset "$checksum_url" "$TEMP_DIR/checksums.txt" $((1024 * 1024))' "$ROOT_DIR/deploy/install.sh"
grep -Fq 'is_trusted_github_release_asset_url' "$ROOT_DIR/deploy/install.sh"
grep -Fq -- '--max-filesize' "$ROOT_DIR/deploy/install.sh"
grep -Fq 'file_blocks=$(( (max_bytes + 1023) / 1024 ))' "$ROOT_DIR/deploy/install.sh"
if grep -Fq 'file_blocks=$(( (max_bytes + 511) / 512 ))' "$ROOT_DIR/deploy/install.sh"; then
    echo "installer still converts byte limits to Bash ulimit -f using 512-byte blocks" >&2
    exit 1
fi
if grep -Fq "curl -fsSL --proto '=https'" "$ROOT_DIR/deploy/install.sh"; then
    echo "installer retained automatic redirect-following release downloads" >&2
    exit 1
fi

echo "install GitHub token checks passed"

# A successful signal is not proof that the new worker became ready.
(
    source <(sed '/^main "\$@"/,$d' "$ROOT_DIR/deploy/install.sh")
    INSTALL_DIR="$TEMP_DIR/signal-test"
    mkdir "$INSTALL_DIR"
    touch "$INSTALL_DIR/sub2api"
    get_current_version() { echo old; }
    get_latest_version() { :; }
    download_and_extract() { :; }
    chown() { :; }
    validate_version() { echo "$1"; }
    is_running_graceful_supervisor() { return 0; }
    systemctl() {
        case "$1" in
            is-active) return 0 ;;
            show) echo 10001 ;;
            restart) echo RESTART ;;
            *) exit 2 ;;
        esac
    }
    kill() { [[ "$*" == '-USR2 10001' && "$deliver" == yes ]]; }
    print_success() { echo "SUCCESS: $*"; }
    for LANG_CHOICE in en zh; do
        # A previous reload may have left an old worker serving a new file on disk.
        for disk_version in v1.0.0-ru.1 1.0.0-ru.1; do
            if report=$(
                get_current_version() { echo "$disk_version"; }
                download_and_extract() { echo DOWNLOAD; exit 7; }
                kill() { echo SIGNAL; exit 8; }
                install_version v1.0.0-ru.1
            ); then
                echo "disk version alone must not confirm activation: $report" >&2
                exit 1
            else
                [[ $? == 1 ]]
            fi
            [[ "$report" == *"$(msg 'same_version')"* && "$report" == *'journalctl -u sub2api'* ]]
            [[ "$report" != *SUCCESS:* && "$report" != *RESTART* && "$report" != *DOWNLOAD* && "$report" != *SIGNAL* ]]
        done
        for action in upgrade install_version; do
            deliver=yes
            report=$("$action" v1.0.0-ru.1)
            [[ "$report" == *'MainPID=10001'* && "$report" != *SUCCESS:* && "$report" != *RESTART* ]] || {
                echo "reload must not report activation before READY: $report" >&2
                exit 1
            }
            [[ "$report" == *"$(msg 'reload_requested')"* ]]
            deliver=no
            report=$("$action" v1.0.0-ru.1)
            [[ "$report" == *RESTART* && "$report" != *'MainPID=10001'* ]]
        done
    done
)
echo "installer asynchronous reload checks passed"
