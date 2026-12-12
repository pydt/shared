#!/bin/sh
# Regenerates the Angular API client in projects/pydt-shared-lib/src/lib/_gen/swagger/api from the
# api repo's swagger.json, with openapi-generator (Docker).
set -e

OUT=projects/pydt-shared-lib/src/lib/_gen/swagger/api

mkdir -p .tmp

cp ../api/api/_gen/swagger/swagger.json .tmp/swagger.json

rm -rf "$OUT"

MSYS_NO_PATHCONV=1 docker run --rm -v "${PWD}:/local" openapitools/openapi-generator-cli:v7.28.0 generate \
  -i /local/.tmp/swagger.json \
  -g typescript-angular \
  -o "/local/$OUT" \
  --type-mappings=DateTime=Date \
  --additional-properties=ngVersion=22.0.0,modelPropertyNaming=original

rm -rf "$OUT/.openapi-generator" "$OUT/.openapi-generator-ignore" "$OUT/.gitignore" "$OUT/git_push.sh"
