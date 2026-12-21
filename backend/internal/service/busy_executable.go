package service

import (
	"fmt"
	"os"
	"path/filepath"
)

// swapBusyExecutable is the Windows fallback only. move must not overwrite
// a new entry created by a concurrent writer. Keep the old image if recovery
// fails, or if a retiring process still prevents deletion.
func swapBusyExecutable(source, destination string, move func(string, string) error) error {
	for _, name := range []string{source, destination} {
		info, err := os.Lstat(name)
		if err != nil {
			return err
		}
		if !info.Mode().IsRegular() {
			return fmt.Errorf("not a regular executable: %s", name)
		}
	}
	dir, err := os.MkdirTemp(filepath.Dir(destination), ".sub2api-retired-*")
	if err != nil {
		return err
	}
	defer func() { _ = os.Remove(dir) }() // only if empty
	old := filepath.Join(dir, "previous.exe")
	if err := move(destination, old); err != nil {
		return fmt.Errorf("stage running executable: %w", err)
	}
	if err := move(source, destination); err != nil {
		if restoreErr := move(old, destination); restoreErr != nil {
			return fmt.Errorf("install failed: %w; restore failed (previous executable at %s): %w", err, old, restoreErr)
		}
		return fmt.Errorf("install failed, restored previous executable: %w", err)
	}
	_ = os.Remove(old)
	return nil
}
