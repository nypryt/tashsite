#!/bin/sh
# Rebuilds tash.wasm from the latest main repo. Run inside the tashsite folder.
set -e
site=$(pwd)
work=$(mktemp -d)
git clone --depth 1 https://github.com/nypryt/Tash.git "$work/tash"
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
GOFLAGS=-mod=mod GOOS=js GOARCH=wasm go build -trimpath -ldflags="-s -w" -o "$site/tash.wasm" ./web
root=$(go env GOROOT)
cp "$root/lib/wasm/wasm_exec.js" "$site/" 2>/dev/null || cp "$root/misc/wasm/wasm_exec.js" "$site/"
echo "Done: tash.wasm rebuilt"
