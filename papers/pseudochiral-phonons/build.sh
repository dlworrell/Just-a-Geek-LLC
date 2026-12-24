#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"

engine="${LUALATEX:-lualatex}"
strict="${STRICT:-1}"
case "$strict" in
  0|1) ;;
  *) echo 'STRICT must be 1 (final checks) or 0 (draft warnings).' >&2; exit 2 ;;
esac

if ! command -v "$engine" >/dev/null; then
  echo 'LuaLaTeX is required. Install TeX Live 2026 with current packages.' >&2
  exit 1
fi

for pass in 1 2 3; do
  "$engine" -interaction=nonstopmode -halt-on-error -file-line-error Quantum_Multipolar_Magnetism.tex > "build-pass-${pass}.log" 2>&1 || {
    tail -60 "build-pass-${pass}.log" >&2
    exit 1
  }
done

# Missing glyphs are always fatal. Overfull boxes are fatal for final builds,
# but are reported as warnings while drafting.
if grep -q 'Missing character:' Quantum_Multipolar_Magnetism.log; then
  echo 'Missing glyphs found; fix them in both draft and strict builds.' >&2
  exit 1
fi
if grep -Eq 'Overfull \\hbox|Overfull \\vbox' Quantum_Multipolar_Magnetism.log; then
  if [[ "$strict" == 1 ]]; then
    echo 'Overfull boxes found. Use STRICT=0 only for draft iteration; fix before release.' >&2
    exit 1
  else
    echo 'Draft mode: overfull-box warnings found; fix before release.' >&2
  fi
fi

if command -v verapdf >/dev/null; then
  validator_status=0
  verapdf --flavour ua2 --format xml Quantum_Multipolar_Magnetism.pdf > Validation_PDFUA2.xml || validator_status=$?
  if [[ "$validator_status" -ne 0 ]] || ! grep -q 'isCompliant="true"' Validation_PDFUA2.xml; then
    if [[ "$strict" == 1 ]]; then
      echo 'PDF/UA-2 validation failed. See Validation_PDFUA2.xml.' >&2
      exit 1
    else
      echo 'Draft mode: PDF/UA-2 validation did not pass. See Validation_PDFUA2.xml.' >&2
    fi
  elif command -v python3 >/dev/null && python3 -c 'import pypdf' 2>/dev/null; then
    python3 inspect_accessibility.py
  fi
else
  if [[ "$strict" == 1 ]]; then
    echo 'veraPDF is required for a strict build. Install it, or use STRICT=0 for an unvalidated draft.' >&2
    exit 1
  else
    echo 'Draft mode: veraPDF was not found; this build has NOT been validated.' >&2
  fi
fi

echo 'Built Quantum_Multipolar_Magnetism.pdf. Inspect validation and reading order before claiming conformity.'
