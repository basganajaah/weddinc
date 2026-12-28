#!/usr/bin/env node
/**
 * Idempotent Demo Invitations Seed Script (Local Supabase & Supabase Cloud)
 *
 * Seeds and publishes all 6 fictional showcase demo invitations — one per
 * released theme (`modern-minimal`, `classic-elegance`, `botanical-romance`,
 * `terracotta-sunset`, `midnight-romance`, `watercolor-voyage`) — using the
 * exact same fictional dataset and self-contained media/audio uploads.
 *
 * Safety guarantees:
 * - Operates ONLY on the 6 fixed demo invitation UUIDs / `demo-*` slugs.
 * - Never touches, overwrites, or deletes customer invitations or uploads.
 * - Never prints credentials or service-role keys.
 * - Refuses to target Cloud unless `--target=cloud --confirm-cloud-demo-seed`
 *   is explicitly supplied.
 *
 * Usage:
 *   Local: node scripts/seed-demo-invitation.mjs --target=local
 *   Cloud: SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<key> \
 *          node scripts/seed-demo-invitation.mjs --target=cloud --confirm-cloud-demo-seed
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const DEMO_SPECS = [
  {
    index: 1,
    id: "d0000000-0000-4000-8000-000000000001",
    slug: "demo-watercolor-voyage",
    themeSlug: "watercolor-voyage",
    title: "The Wedding of Sagara & Ayudya",
    cardPreset: "blue",
  },
  {
    index: 2,
    id: "c0de0001-0001-4001-8001-000000000001",
    slug: "demo-modern-minimal",
    themeSlug: "modern-minimal",
    title: "The Wedding of Sagara & Ayudya",
    cardPreset: "black",
  },
  {
    index: 3,
    id: "c0de0002-0002-4002-8002-000000000002",
    slug: "demo-classic-elegance",
    themeSlug: "classic-elegance",
    title: "The Wedding of Sagara & Ayudya",
    cardPreset: "yellow",
  },
  {
    index: 4,
    id: "c0de0003-0003-4003-8003-000000000003",
    slug: "demo-botanical-romance",
    themeSlug: "botanical-romance",
    title: "The Wedding of Sagara & Ayudya",
    cardPreset: "green",
  },
  {
    index: 5,
    id: "d0000000-0000-4000-8000-000000000005",
    slug: "demo-terracotta-sunset",
    themeSlug: "terracotta-sunset",
    title: "The Wedding of Sagara & Ayudya",
    cardPreset: "yellow",
  },
  {
    index: 6,
    id: "d0000000-0000-4000-8000-000000000006",
    slug: "demo-midnight-romance",
    themeSlug: "midnight-romance",
    title: "The Wedding of Sagara & Ayudya",
    cardPreset: "gray",
  },
];

const SOURCE_GALLERY_FILES = [
  {
    slot: "1",
    fileName: "alpine-lake-first-light.webp",
    sourceRelPath:
      "public/themes/watercolor-voyage/backgrounds/alpine-lake-first-light.webp",
  },
  {
    slot: "2",
    fileName: "the-lake-crossing.webp",
    sourceRelPath: "public/themes/watercolor-voyage/voyage/the-lake-crossing.webp",
  },
  {
    slot: "3",
    fileName: "sea-glass-breaker.webp",
    sourceRelPath: "public/themes/watercolor-voyage/water/sea-glass-breaker.webp",
  },
];

const SOURCE_COUPLE_PHOTOS = {
  groom: "public/themes/watercolor-voyage/voyage/the-lake-crossing.webp",
  bride: "public/themes/watercolor-voyage/florals/meadow-posy.webp",
};

function makeUuid(groupHex, demoIndex, itemIndex) {
  const g = groupHex.padStart(8, "0");
  const d = String(demoIndex).padStart(4, "0");
  const n = String(itemIndex).padStart(12, "0");
  return `${g}-${d}-4000-8000-${n}`;
}

function loadDotEnvLocal(repoRoot) {
  const envPath = path.join(repoRoot, ".env.local");
  if (!fs.existsSync(envPath)) {
    return {};
  }

  const parsed = {};
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    parsed[key] = value;
  }
  return parsed;
}

/**
 * Generates a gentle 4-second warm C-major ambient WAV buffer (22050 Hz, 16-bit mono).
 */
function createAmbientDemoWavBuffer() {
  const sampleRate = 22050;
  const durationSeconds = 4;
  const numSamples = sampleRate * durationSeconds;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  const freqs = [261.63, 329.63, 392.0, 523.25];
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const fadeIn = Math.min(1, t / 0.6);
    const fadeOut = Math.min(1, (durationSeconds - t) / 0.8);
    const env = fadeIn * fadeOut * 0.14;
    let sample = 0;
    for (const f of freqs) {
      sample += Math.sin(2 * Math.PI * f * t) / freqs.length;
    }
    const pcm = Math.max(
      -32767,
      Math.min(32767, Math.round(sample * env * 32767)),
    );
    buffer.writeInt16LE(pcm, 44 + i * 2);
  }
  return buffer;
}

function parseArgs(argv) {
  const targetArg = argv.find((arg) => arg.startsWith("--target="));
  const target = targetArg ? targetArg.split("=")[1] : null;
  const confirmCloud = argv.includes("--confirm-cloud-demo-seed");
  return { target, confirmCloud };
}

function isLocalUrl(urlString) {
  try {
    const parsed = new URL(urlString);
    return (
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "localhost" ||
      parsed.hostname === "::1"
    );
  } catch {
    return false;
  }
}

async function seedSingleDemo({ supabase, repoRoot, wavBuffer, spec, themeId }) {
  const audioUuid = makeUuid("d000a000", spec.index, 1);
  const audioPath = `${spec.id}/${audioUuid}.wav`;
  const groomPhotoPath = `${spec.id}/couple/groom-${makeUuid("d000c001", spec.index, 1)}.webp`;
  const bridePhotoPath = `${spec.id}/couple/bride-${makeUuid("d000c002", spec.index, 2)}.webp`;

  // 1. Upload fictional media & audio assets to Supabase Storage (upsert: true)
  const mediaRows = [];
  for (let i = 0; i < SOURCE_GALLERY_FILES.length; i++) {
    const item = SOURCE_GALLERY_FILES[i];
    const mediaUuid = makeUuid("d000b000", spec.index, i + 1);
    const storagePath = `${spec.id}/${mediaUuid}.webp`;
    const absPath = path.join(repoRoot, item.sourceRelPath);
    const bytes = fs.readFileSync(absPath);

    const { error } = await supabase.storage
      .from("invitation-media")
      .upload(storagePath, bytes, {
        contentType: "image/webp",
        upsert: true,
        cacheControl: "3600",
      });
    if (error) {
      throw new Error(
        `[${spec.slug}] Failed uploading ${item.fileName}: ${error.message}`,
      );
    }

    mediaRows.push({
      id: mediaUuid,
      invitation_id: spec.id,
      file_name: item.fileName,
      file_path: storagePath,
      desktop_file_path: null,
      file_type: "image/webp",
      file_size: bytes.length,
    });
  }

  for (const [role, storagePath, sourceRel] of [
    ["groom", groomPhotoPath, SOURCE_COUPLE_PHOTOS.groom],
    ["bride", bridePhotoPath, SOURCE_COUPLE_PHOTOS.bride],
  ]) {
    const bytes = fs.readFileSync(path.join(repoRoot, sourceRel));
    const { error } = await supabase.storage
      .from("invitation-media")
      .upload(storagePath, bytes, {
        contentType: "image/webp",
        upsert: true,
        cacheControl: "3600",
      });
    if (error) {
      throw new Error(
        `[${spec.slug}] Failed uploading ${role} portrait: ${error.message}`,
      );
    }
  }

  const { error: audioErr } = await supabase.storage
    .from("invitation-audio")
    .upload(audioPath, wavBuffer, {
      contentType: "audio/wav",
      upsert: true,
      cacheControl: "3600",
    });
  if (audioErr) {
    throw new Error(`[${spec.slug}] Failed uploading audio: ${audioErr.message}`);
  }

  // 2. Upsert invitation in draft state first (satisfies published-couple trigger)
  const { error: invErr } = await supabase.from("invitations").upsert(
    {
      id: spec.id,
      slug: spec.slug,
      title: spec.title,
      status: "draft",
      theme_id: themeId,
      published_at: null,
    },
    { onConflict: "id" },
  );
  if (invErr) {
    throw new Error(`[${spec.slug}] Failed upserting invitation: ${invErr.message}`);
  }

  // 3. Upsert fictional couple & parent names
  const { error: coupleErr } = await supabase.from("couples").upsert(
    {
      invitation_id: spec.id,
      groom_name: "Sagara",
      bride_name: "Ayudya",
      groom_father_name: "Hendra Pratama",
      groom_mother_name: "Ratna Wijaya",
      bride_father_name: "Darmawan Kusuma",
      bride_mother_name: "Siti Rahmawati",
      groom_description:
        "Architect, morning coffee brewer, and happiest along quiet coastal trails.",
      bride_description:
        "Bookbinder, botanical illustrator, and collector of handwritten letters.",
      groom_photo_path: groomPhotoPath,
      bride_photo_path: bridePhotoPath,
    },
    { onConflict: "invitation_id" },
  );
  if (coupleErr) {
    throw new Error(`[${spec.slug}] Failed upserting couple: ${coupleErr.message}`);
  }

  // 4. Replace demo-scoped events
  await supabase.from("events").delete().eq("invitation_id", spec.id);
  const { error: evErr } = await supabase.from("events").insert([
    {
      id: makeUuid("d000e000", spec.index, 1),
      invitation_id: spec.id,
      title: "Wedding Ceremony",
      event_type: "ceremony",
      start_at: "2027-09-18T02:00:00.000Z",
      end_at: "2027-09-18T04:00:00.000Z",
      venue_name: "Pendopo Taman Asri",
      address: "Jl. Taman Kemang No. 28, Jakarta Selatan",
      maps_url: "https://maps.google.com/?q=Kemang+Jakarta+Selatan",
    },
    {
      id: makeUuid("d000e000", spec.index, 2),
      invitation_id: spec.id,
      title: "Wedding Reception",
      event_type: "reception",
      start_at: "2027-09-18T09:00:00.000Z",
      end_at: "2027-09-18T13:00:00.000Z",
      venue_name: "Glasshouse Pavilion",
      address: "Jl. Taman Kemang No. 28, Jakarta Selatan",
      maps_url: "https://maps.google.com/?q=Kemang+Jakarta+Selatan",
    },
  ]);
  if (evErr) {
    throw new Error(`[${spec.slug}] Failed inserting events: ${evErr.message}`);
  }

  // 5. Upsert invitation settings
  const { error: setErr } = await supabase.from("invitation_settings").upsert(
    {
      invitation_id: spec.id,
      language: "en",
      show_countdown: true,
      show_gallery: true,
      show_rsvp: true,
      show_wishes: true,
      show_gift: true,
      background_music_url: audioPath,
      music_title: "Still Waters",
      music_artist: "Weddinc Chamber Ensemble",
      music_lyric_excerpt: "In quiet light, two journeys become one.",
      configuration: {
        gift: {
          bank_name: "Bank Mandiri",
          account_holder: "Sagara",
          account_number: "1200099887766",
          card_preset: spec.cardPreset,
          note: "Your presence and warm wishes are the greatest gift we could ask for.",
        },
      },
    },
    { onConflict: "invitation_id" },
  );
  if (setErr) {
    throw new Error(`[${spec.slug}] Failed upserting settings: ${setErr.message}`);
  }

  // 6. Replace demo-scoped media rows
  await supabase.from("media").delete().eq("invitation_id", spec.id);
  const { error: medErr } = await supabase.from("media").insert(mediaRows);
  if (medErr) {
    throw new Error(`[${spec.slug}] Failed inserting media: ${medErr.message}`);
  }

  // 7. Upsert fictional demo guest + sample RSVP
  const guestToken = `demo_${spec.themeSlug.replace(/-/g, "_")}_guest_token_0000000000000${spec.index}`;
  const { data: guestRow, error: guestErr } = await supabase
    .from("guests")
    .upsert(
      {
        invitation_id: spec.id,
        name: "Alya Permata",
        guest_token: guestToken,
        category: "Demo Guest",
      },
      { onConflict: "guest_token" },
    )
    .select("id")
    .single();
  if (guestErr || !guestRow) {
    throw new Error(`[${spec.slug}] Failed upserting guest: ${guestErr?.message}`);
  }

  const { error: rsvpErr } = await supabase.from("rsvps").upsert(
    {
      guest_id: guestRow.id,
      attendance_status: "attending",
      guest_count: 2,
    },
    { onConflict: "guest_id" },
  );
  if (rsvpErr) {
    throw new Error(`[${spec.slug}] Failed upserting RSVP: ${rsvpErr.message}`);
  }

  // 8. Replace demo-scoped approved wishes (<= 100 chars)
  await supabase.from("wishes").delete().eq("invitation_id", spec.id);
  const { error: wishErr } = await supabase.from("wishes").insert([
    {
      id: makeUuid("d0009000", spec.index, 1),
      invitation_id: spec.id,
      guest_id: guestRow.id,
      sender_name: "Alya Permata",
      message:
        "Wishing you both a lifetime of gentle mornings, laughter, and steady love.",
      moderation_status: "approved",
    },
    {
      id: makeUuid("d0009000", spec.index, 2),
      invitation_id: spec.id,
      guest_id: null,
      sender_name: "Bagas & Nita",
      message:
        "So happy to celebrate this new chapter with you two. Congratulations!",
      moderation_status: "approved",
    },
    {
      id: makeUuid("d0009000", spec.index, 3),
      invitation_id: spec.id,
      guest_id: null,
      sender_name: "Dian Kartika",
      message:
        "May your home always be filled with warmth, kindness, and peace.",
      moderation_status: "approved",
    },
  ]);
  if (wishErr) {
    throw new Error(`[${spec.slug}] Failed inserting wishes: ${wishErr.message}`);
  }

  // 9. Publish invitation
  const { error: pubErr } = await supabase
    .from("invitations")
    .update({
      status: "published",
      published_at: "2027-01-01T00:00:00.000Z",
    })
    .eq("id", spec.id);
  if (pubErr) {
    throw new Error(`[${spec.slug}] Failed publishing: ${pubErr.message}`);
  }

  console.log(`[demo-seed] PUBLISHED /invitation/${spec.slug} (${spec.themeSlug})`);
}

async function main() {
  const { target, confirmCloud } = parseArgs(process.argv.slice(2));
  if (target !== "local" && target !== "cloud") {
    console.error(
      "Usage: node scripts/seed-demo-invitation.mjs --target=local | --target=cloud --confirm-cloud-demo-seed",
    );
    process.exit(1);
  }

  const repoRoot = process.cwd();
  const dotEnv = target === "local" ? loadDotEnvLocal(repoRoot) : {};

  const supabaseUrl =
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    dotEnv.NEXT_PUBLIC_SUPABASE_URL?.trim();

  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    dotEnv.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "Missing required Supabase URL or SUPABASE_SERVICE_ROLE_KEY environment variable.",
    );
    process.exit(1);
  }

  if (target === "local" && !isLocalUrl(supabaseUrl)) {
    console.error(
      `Refusing to run --target=local against non-local URL (${new URL(supabaseUrl).host}).`,
    );
    process.exit(1);
  }

  if (target === "cloud") {
    if (!confirmCloud) {
      console.error(
        "Refusing to mutate Supabase Cloud without explicit --confirm-cloud-demo-seed flag.",
      );
      process.exit(1);
    }
    if (isLocalUrl(supabaseUrl)) {
      console.error(
        "Refusing to run --target=cloud against a localhost URL. Provide the production SUPABASE_URL.",
      );
      process.exit(1);
    }
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  console.log(
    `[demo-seed] Target: ${target} (${new URL(supabaseUrl).host}) | Seeding ${DEMO_SPECS.length} theme demos...`,
  );

  const { data: themes, error: themesError } = await supabase
    .from("themes")
    .select("id, slug, is_active");
  if (themesError || !themes) {
    throw new Error(`Failed reading themes: ${themesError?.message}`);
  }

  const themeBySlug = new Map(themes.map((row) => [row.slug, row]));
  const wavBuffer = createAmbientDemoWavBuffer();

  for (const spec of DEMO_SPECS) {
    const theme = themeBySlug.get(spec.themeSlug);
    if (!theme || !theme.is_active) {
      console.warn(
        `[demo-seed] SKIP ${spec.slug}: theme "${spec.themeSlug}" is missing or inactive in target DB.`,
      );
      continue;
    }

    await seedSingleDemo({
      supabase,
      repoRoot,
      wavBuffer,
      spec,
      themeId: theme.id,
    });
  }

  console.log("[demo-seed] ALL_DONE");
}

main().catch((err) => {
  console.error("[demo-seed] ERROR:", err.message);
  process.exit(1);
});
