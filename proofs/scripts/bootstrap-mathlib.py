#!/usr/bin/env python3
"""Sprint 0 bootstrap: shallow-clone mathlib and its transitive deps at the
exact revs pinned by mathlib v4.17.0, then emit the top-level lake-manifest.json.

Why: the sandbox network to github.com is flaky, so `lake update`'s full-history
`git clone` (multi-GB) reliably dies. Shallow fetches at pinned SHAs are small and
reliable (GitHub allows reachable-SHA1-in-want). This mirrors what lake would do.
"""
import json
import os
import subprocess
import sys

from pathlib import Path
ROOT = str(Path(__file__).resolve().parents[2])
PKGDIR = os.path.join(ROOT, ".lake", "packages")
MATHLIB_REV = "v4.17.0"

# seed: name -> (url, rev, inputRev, scope)
SEED = {
    "mathlib": ("https://github.com/leanprover-community/mathlib4", MATHLIB_REV, MATHLIB_REV, "leanprover-community"),
}


def run(cmd, cwd=None, timeout=300):
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout)


def shallow_clone(name, url, rev, dest):
    """Clone `url` at commit/tag `rev` shallowly into `dest`."""
    if os.path.isdir(os.path.join(dest, ".git")):
        return True
    os.makedirs(dest, exist_ok=True)
    # git init
    run(["git", "init", "-q"], cwd=dest)
    run(["git", "remote", "add", "origin", url], cwd=dest)
    # fetch the specific rev shallowly (reachable-SHA1-in-want)
    for attempt in range(10):
        r = run(["git", "fetch", "--depth", "1", "origin", rev], cwd=dest, timeout=300)
        if r.returncode == 0:
            break
        print(f"    retry {attempt+1} fetch {name}@{rev[:8]} (rc={r.returncode})", flush=True)
    else:
        return False
    r = run(["git", "-c", "advice.detachedHead=false", "checkout", "-q", "FETCH_HEAD"], cwd=dest)
    if r.returncode != 0:
        return False
    return True


def resolve(packages):
    """packages: dict name -> entry dict. Recursively add transitive deps."""
    queue = list(packages.keys())
    seen = set(packages.keys())
    while queue:
        name = queue.pop(0)
        entry = packages[name]
        dest = os.path.join(PKGDIR, name)
        print(f"cloning {name} @ {entry['rev'][:8]}", flush=True)
        if not shallow_clone(name, entry["url"], entry["rev"], dest):
            print(f"!! FAILED to clone {name}", flush=True)
            return False
        # read its manifest for transitive deps
        mf = os.path.join(dest, "lake-manifest.json")
        if not os.path.isfile(mf):
            continue
        try:
            d = json.load(open(mf))
        except Exception as e:
            print(f"    (manifest read error for {name}: {e})", flush=True)
            continue
        for p in d.get("packages", []):
            pname = p["name"]
            if pname in seen:
                continue
            seen.add(pname)
            packages[pname] = {
                "url": p["url"],
                "rev": p["rev"],
                "inputRev": p.get("inputRev", ""),
                "scope": p.get("scope", ""),
                "configFile": p.get("configFile", "lakefile.toml"),
                "manifestFile": p.get("manifestFile", "lake-manifest.json"),
            }
            queue.append(pname)
    return True


def main():
    os.makedirs(PKGDIR, exist_ok=True)
    # mathlib seed entry
    packages = {}
    for name, (url, rev, inputRev, scope) in SEED.items():
        packages[name] = {
            "url": url, "rev": rev, "inputRev": inputRev, "scope": scope,
            "configFile": "lakefile.lean", "manifestFile": "lake-manifest.json",
        }
    if not resolve(packages):
        sys.exit(1)

    # determine mathlib's actual commit SHA from the checkout
    mathlib_dest = os.path.join(PKGDIR, "mathlib")
    r = run(["git", "rev-parse", "HEAD"], cwd=mathlib_dest)
    mathlib_sha = r.stdout.strip()
    packages["mathlib"]["rev"] = mathlib_sha

    # build top-level manifest (lake format 1.1.0)
    manifest = {
        "version": "1.1.0",
        "packagesDir": ".lake/packages",
        "packages": [],
    }
    # order: mathlib first, then the rest (order matches lake's resolution)
    ordered = ["mathlib"] + [n for n in packages if n != "mathlib"]
    for name in ordered:
        e = packages[name]
        manifest["packages"].append({
            "url": e["url"],
            "type": "git",
            "subDir": None,
            "scope": e["scope"],
            "rev": e["rev"],
            "name": name,
            "manifestFile": e.get("manifestFile", "lake-manifest.json"),
            "inputRev": e["inputRev"],
            "inherited": False,
            "configFile": e["configFile"],
        })

    out = os.path.join(ROOT, "lake-manifest.json")
    with open(out, "w") as f:
        json.dump(manifest, f, indent=1)
        f.write("\n")
    print(f"\nwrote {out}")
    print("resolved packages:")
    for name in ordered:
        print(f"  {name:18s} {packages[name]['rev'][:12]}")


if __name__ == "__main__":
    main()
