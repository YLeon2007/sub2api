//go:build unit

package service

import (
	"bufio"
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"testing"
	"time"
)

func TestBusyExecutableProcess(t *testing.T) {
	if os.Getenv("SUB2API_TEST_HOLD_IMAGE") != "" {
		fmt.Println("ready")
		_, _ = io.Copy(io.Discard, os.Stdin)
		return
	}
	dir := t.TempDir()
	active := filepath.Join(dir, "server.exe")
	self, err := os.Executable()
	if err != nil {
		t.Fatal(err)
	}
	original, err := os.ReadFile(self)
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(active, original, 0755); err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	worker := exec.CommandContext(ctx, active, "-test.run=^TestBusyExecutableProcess$")
	worker.Env = append(os.Environ(), "SUB2API_TEST_HOLD_IMAGE=1")
	stdin, err := worker.StdinPipe()
	if err != nil {
		t.Fatal(err)
	}
	stdout, err := worker.StdoutPipe()
	if err != nil {
		t.Fatal(err)
	}
	if err = worker.Start(); err != nil {
		t.Fatal(err)
	}
	defer func() {
		_ = stdin.Close()
		if err := worker.Wait(); err != nil {
			t.Error(err)
		}
	}()
	s := bufio.NewScanner(stdout)
	if !s.Scan() || s.Text() != "ready" {
		t.Fatal("worker not running")
	}
	staged := filepath.Join(dir, "new.exe")
	backup := active + ".backup"
	if err = os.WriteFile(staged, []byte("new"), 0755); err != nil {
		t.Fatal(err)
	}
	if err = os.WriteFile(backup, []byte("backup"), 0755); err != nil {
		t.Fatal(err)
	}
	for i, source := range []string{staged, backup} {
		if runtime.GOOS == "windows" {
			err = atomicReplace(source, active)
		} else {
			err = swapBusyExecutable(source, active, os.Rename)
		}
		if err != nil {
			t.Fatal(err)
		}
		b, err := os.ReadFile(active)
		if err != nil || string(b) != []string{"new", "backup"}[i] {
			t.Fatal("wrong live contents", err)
		}
	}
}

func TestBusyExecutableRecovery(t *testing.T) {
	for _, failAt := range []int{1, 2, 3} {
		dir := t.TempDir()
		active, staged := filepath.Join(dir, "live"), filepath.Join(dir, "next")
		for path, text := range map[string]string{active: "original", staged: "incoming"} {
			if err := os.WriteFile(path, []byte(text), 0755); err != nil {
				t.Fatal(err)
			}
		}
		bad := errors.New("move failed")
		calls := 0
		retired := ""
		err := swapBusyExecutable(staged, active, func(from, to string) error {
			calls++
			if calls == 1 {
				retired = to
			}
			if calls == failAt || calls == 2 {
				return bad
			}
			return os.Rename(from, to)
		})
		if !errors.Is(err, bad) {
			t.Fatalf("move %d: %v", failAt, err)
		}
		if failAt == 3 {
			active = retired
		}
		for path, want := range map[string]string{active: "original", staged: "incoming"} {
			if b, err := os.ReadFile(path); err != nil || string(b) != want {
				t.Fatalf("lost %s: %v", want, err)
			}
		}
	}
}
