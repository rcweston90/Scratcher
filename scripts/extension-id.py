#!/usr/bin/env python3
"""Print the Chrome extension ID for a public key.

Usage: extension-id.py KEY_FILE
KEY_FILE holds the public key from the Developer Dashboard (Package tab,
"View public key"), with or without the BEGIN/END lines and line breaks.

Chrome derives the ID from the SHA-256 hash of the key's DER bytes: the first
16 bytes as hex, with each hex digit 0-f mapped to a letter a-p.
"""
import base64
import hashlib
import re
import sys


def read_key(path):
    text = open(path, encoding="utf-8").read()
    if "PRIVATE KEY" in text:
        sys.exit("This is a private key. Use the public key from the Developer Dashboard; never commit a .pem.")
    body = re.sub(r"-----(BEGIN|END) PUBLIC KEY-----", "", text)
    body = re.sub(r"\s+", "", body)
    if not body:
        sys.exit(f"{path} is empty.")
    try:
        der = base64.b64decode(body, validate=True)
    except Exception:
        sys.exit(f"{path} is not a base64 public key.")
    return body, der


def extension_id(der):
    digest = hashlib.sha256(der).hexdigest()[:32]
    return "".join(chr(ord("a") + int(c, 16)) for c in digest)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    key, der = read_key(sys.argv[1])
    print(extension_id(der))
