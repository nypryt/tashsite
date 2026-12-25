#!/bin/sh
# Rebuilds both demos from the main and preview branches. Run inside the tashsite folder.
set -e
site=$(pwd)
build() {
work=$(mktemp -d)
git clone --depth 1 --branch "$1" https://github.com/nypryt/Tash.git "$work/tash"
cd "$work/tash"
go mod download
cp -r "$(go list -m -f '{{.Dir}}' github.com/charmbracelet/bubbletea)" "$work/tea"
chmod -R u+w "$work/tea"
cat > "$work/tea/tty_js.go" <<'GO'
package tea

import (
	"errors"
	"os"
)

const suspendSupported = false

func suspendProcess()                                 {}
func (p *Program) initInput() error                   { return nil }
func (p *Program) listenForResize(done chan struct{}) { close(done) }
func openInputTTY() (*os.File, error)                 { return nil, errors.New("no tty") }
GO
go mod edit -replace "github.com/charmbracelet/bubbletea=$work/tea"
sed -i.bak 's|^//go:build !windows$|//go:build !windows \&\& !js|' internal/execx/proc_unix.go
printf '//go:build js\n\npackage execx\n\nimport "os/exec"\n\nfunc configureProcessTree(cmd *exec.Cmd) {}\n' > internal/execx/proc_js.go
mkdir web
cp "$site/demo-main.go.txt" web/main.go
GOFLAGS=-mod=mod GOOS=js GOARCH=wasm go build -trimpath -ldflags="-s -w" -o "$site/$2" ./web
root=$(go env GOROOT)
cp "$root/lib/wasm/wasm_exec.js" "$site/" 2>/dev/null || cp "$root/misc/wasm/wasm_exec.js" "$site/"
cd "$site"
}

build main tash.wasm
build preview tash-preview.wasm
echo "Done: both demos rebuilt"
