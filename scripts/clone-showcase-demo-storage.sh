#!/usr/bin/env sh
# Clone Supabase Storage objects from the template invitation folder to each
# showcase demo invitation. Run after 20261228130100_seed_showcase_demo_invitations.sql.
set -eu

SOURCE_ID="${SHOWCASE_TEMPLATE_INVITATION_ID:-937b873e-8761-4310-b6e4-16c0bb761e5b}"
STORAGE_CONTAINER="${SUPABASE_STORAGE_CONTAINER:-supabase_storage_weddinc}"

TARGETS="
c0de0001-0001-4001-8001-000000000001
c0de0002-0002-4002-8002-000000000002
c0de0003-0003-4003-8003-000000000003
"

clone_bucket() {
  bucket="$1"
  for target in $TARGETS; do
    echo "Cloning $bucket: $SOURCE_ID -> $target"
    docker exec "$STORAGE_CONTAINER" sh -c "
      set -eu
      src='/mnt/stub/stub/$bucket/$SOURCE_ID'
      dst='/mnt/stub/stub/$bucket/$target'
      if [ ! -d \"\$src\" ]; then
        echo \"Source missing: \$src\" >&2
        exit 1
      fi
      rm -rf \"\$dst\"
      mkdir -p \"\$(dirname \"\$dst\")\"
      cp -a \"\$src\" \"\$dst\"
    "
  done
}

clone_bucket invitation-media
clone_bucket invitation-audio

echo "Storage clone complete."