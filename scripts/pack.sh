#!/bin/sh
# Folds lib/ into index.html, for sharing or publishing a game as one file.
# sh pack.sh path/to/game-folder [output.html]
set -eu
dir=$1; out=${2:-$1/game.html}
[ -f "$dir/index.html" ] && [ -f "$dir/lib/three.js" ] && [ -f "$dir/lib/fonts.css" ] || { echo "Need index.html, lib/three.js and lib/fonts.css in $dir" >&2; exit 1; }
{ while IFS= read -r line || [ -n "$line" ]; do
  case $line in
    '<script src="lib/three.js"></script>') echo '<script>'; cat "$dir/lib/three.js"; echo; echo '</script>' ;;
    '<link rel="stylesheet" href="lib/fonts.css">') echo '<style>'; cat "$dir/lib/fonts.css"; echo '</style>' ;;
    *) printf '%s\n' "$line" ;;
  esac
done < "$dir/index.html"; } > "$out"
grep -q 'src="lib/\|href="lib/' "$out" && { echo "Something still points at lib/" >&2; exit 1; }
echo "$out ($(($(wc -c < "$out") / 1024)) KB)"
