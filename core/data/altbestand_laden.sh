#!/usr/bin/env bash
# Alte Quoten-Artefakte laden (core-tresor.yml). LISTE = JSON [{id,name}]; Ziel: Ordner $1, je Artefakt eine Zip-Datei. Bricht beim ersten Fehlschlag ab.
set -eo pipefail
mkdir -p "$1"
while IFS=$'\t' read -r id name; do
  gh api "repos/$GITHUB_REPOSITORY/actions/artifacts/$id/zip" > "$1/$name-$id.zip"
  unzip -tqq "$1/$name-$id.zip"
done < <(jq -r '.[]|[.id,.name]|@tsv' <<<"$LISTE")
[ "$(ls "$1" | wc -l)" = "$(jq length <<<"$LISTE")" ]
echo "Artefakte geladen: $(ls "$1" | wc -l)"
