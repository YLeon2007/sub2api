//go:build windows

package service

import (
	"errors"

	"golang.org/x/sys/windows"
)

func atomicReplace(source, destination string) error {
	err := moveExecutable(source, destination, windows.MOVEFILE_REPLACE_EXISTING)
	if !errors.Is(err, windows.ERROR_SHARING_VIOLATION) && !errors.Is(err, windows.ERROR_ACCESS_DENIED) && !errors.Is(err, windows.ERROR_USER_MAPPED_FILE) {
		return err
	}
	// A mapped EXE can be renamed but cannot be overwritten. Use the
	// same fallback for updates, locked backups and immediate rollbacks.
	return swapBusyExecutable(source, destination, func(from, to string) error {
		return moveExecutable(from, to, 0)
	})
}

func moveExecutable(source, destination string, flags uint32) error {
	from, err := windows.UTF16PtrFromString(source)
	if err != nil {
		return err
	}
	to, err := windows.UTF16PtrFromString(destination)
	if err != nil {
		return err
	}
	return windows.MoveFileEx(from, to, flags|windows.MOVEFILE_WRITE_THROUGH)
}

func syncDirectory(_ string) error {
	// Windows does not expose Unix directory fsync semantics.
	return nil
}
