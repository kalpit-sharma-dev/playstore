package secure

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"crypto/sha256"
	"encoding/binary"
	"errors"
	"fmt"
	"io"
	"os"
)

const magic = "HDFC1"

// DeriveKey turns any passphrase into a 32-byte key.
func DeriveKey(passphrase string) []byte {
	sum := sha256.Sum256([]byte(passphrase))
	return sum[:]
}

func Encrypt(key, plaintext []byte) ([]byte, error) {
	if len(key) != 32 {
		return nil, errors.New("encryption key must be 32 bytes (use DeriveKey)")
	}
	block, err := aes.NewCipher(key)
	if err != nil {
		return nil, err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}
	nonce := make([]byte, gcm.NonceSize())
	if _, err := io.ReadFull(rand.Reader, nonce); err != nil {
		return nil, err
	}
	out := make([]byte, 0, len(magic)+4+len(nonce)+len(plaintext)+gcm.Overhead())
	out = append(out, []byte(magic)...)
	lenBuf := make([]byte, 4)
	binary.BigEndian.PutUint32(lenBuf, uint32(len(nonce)))
	out = append(out, lenBuf...)
	out = append(out, nonce...)
	out = append(out, gcm.Seal(nil, nonce, plaintext, nil)...)
	return out, nil
}

func Decrypt(key, blob []byte) ([]byte, error) {
	if len(key) != 32 {
		return nil, errors.New("encryption key must be 32 bytes")
	}
	if len(blob) < len(magic)+4 {
		return nil, errors.New("ciphertext too short")
	}
	if string(blob[:len(magic)]) != magic {
		// not encrypted — return as-is for plain JSON compatibility
		return blob, nil
	}
	nonceLen := int(binary.BigEndian.Uint32(blob[len(magic) : len(magic)+4]))
	rest := blob[len(magic)+4:]
	if nonceLen <= 0 || len(rest) < nonceLen {
		return nil, errors.New("invalid ciphertext header")
	}
	nonce, ct := rest[:nonceLen], rest[nonceLen:]
	block, err := aes.NewCipher(key)
	if err != nil {
		return nil, err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}
	return gcm.Open(nil, nonce, ct, nil)
}

func IsEncrypted(blob []byte) bool {
	return len(blob) >= len(magic) && string(blob[:len(magic)]) == magic
}

func WriteFileAtomic(path string, data []byte, perm os.FileMode) error {
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, data, perm); err != nil {
		return err
	}
	return os.Rename(tmp, path)
}

func EnsurePrivateDir(dir string) error {
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return err
	}
	// best-effort tighten permissions
	if err := os.Chmod(dir, 0o700); err != nil {
		return fmt.Errorf("chmod data dir: %w", err)
	}
	return nil
}
