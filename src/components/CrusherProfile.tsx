import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { supabase } from "../lib/supabase";

type Profile = {
  crusher_name: string;
  owner_name: string;
  location: string;
};

function CrusherProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data: organization, error: organizationError } =
        await supabase
          .from("profiles")
          .select("organization_id")
          .eq("id", user.id)
          .single();

      if (organizationError || !organization?.organization_id) {
        console.error(
          "Organization Error:",
          organizationError?.message
        );
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("crusher_profiles")
        .select("crusher_name, owner_name, location")
        .eq("organization_id", organization.organization_id)
        .single();

      if (error) {
        console.error("Profile Error:", error.message);
        setLoading(false);
        return;
      }

      setProfile(data);

      const filePath = `${user.id}/crusher-profile.jpg`;

      const { data: publicUrlData } = supabase.storage
        .from("crusher-images")
        .getPublicUrl(filePath);

      setImageUrl(
        `${publicUrlData.publicUrl}?t=${Date.now()}`
      );
    } catch (error) {
      console.error("CRUSHER PROFILE ERROR:", error);
    } finally {
      setLoading(false);
    }
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("దయచేసి image file మాత్రమే select చేయండి.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size 5MB కంటే తక్కువగా ఉండాలి.");
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setMessage("Login కాలేదు.");
        return;
      }

      const filePath = `${user.id}/crusher-profile.jpg`;

      const { error } = await supabase.storage
        .from("crusher-images")
        .upload(filePath, file, {
          upsert: true,
          contentType: file.type,
        });

      if (error) {
        console.error("IMAGE UPLOAD ERROR:", error);
        setMessage(`Image upload కాలేదు: ${error.message}`);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("crusher-images")
        .getPublicUrl(filePath);

      setImageUrl(
        `${publicUrlData.publicUrl}?t=${Date.now()}`
      );

      setMessage("✅ క్రషర్ ఫోటో విజయవంతంగా అప్లోడ్ అయింది.");
    } catch (error: any) {
      console.error("IMAGE UPLOAD ERROR:", error);
      setMessage(
        error?.message || "Image upload కాలేదు."
      );
    } finally {
      setUploading(false);

      event.target.value = "";
    }
  }

  if (loading) {
    return (
      <div className="mt-6 rounded-2xl bg-white p-6 shadow">
        క్రషర్ వివరాలు లోడ్ అవుతున్నాయి...
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className="mt-6 overflow-hidden rounded-3xl bg-white shadow-2xl">

      {/* CORPORATE POSTER HEADER */}

      <div className="relative bg-zinc-950">

        {imageUrl ? (
          <img
            src={imageUrl}
            alt={profile.crusher_name}
            className="w-full h-auto object-contain"
          />
        ) : (
          <div className="flex h-72 items-center justify-center bg-gradient-to-br from-zinc-950 via-zinc-800 to-orange-600">
            <div className="text-center text-white">
              <div className="text-7xl">🏭</div>
              <p className="mt-3 text-lg font-semibold">
                మీ క్రషర్ ఫోటోను అప్లోడ్ చేయండి
              </p>
            </div>
          </div>
        )}

        {/* DARK OVERLAY */}

       

        {/* TOP BRAND */}

        <div className="absolute left-6 top-5">

          <div className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold tracking-wider text-white backdrop-blur-md">
            CRUSHEROS
          </div>

        </div>

        {/* ACTIVE */}

        <div className="absolute right-6 top-5">

          <div className="rounded-full bg-green-500 px-4 py-2 text-sm font-bold text-white shadow-lg">
            🟢 ACTIVE
          </div>

        </div>

        {/* POSTER TITLE */}

        <div className="mt-6 flex flex-col gap-4 rounded-2xl border-2 border-dashed border-orange-300 bg-orange-50 p-5 md:flex-row md:items-center md:justify-between">


          <p className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-orange-500 px-5 py-3 font-bold text-white shadow-lg transition hover:bg-orange-700">
            Crusher Business Profile
          </p>



        </div>

      </div>

      {/* PROFILE DETAILS */}

      <div className="p-6 md:p-8">

        <div className="grid gap-4 md:grid-cols-3">

          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">

            <p className="text-sm font-semibold uppercase tracking-wideest text-zinc-500">
              యజమాని
            </p>

            <p className="mt-2 text-lg font-bold text-zinc-900">
              👤 {profile.owner_name || "-"}
            </p>

          </div>

          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">

            <p className="text-sm font-semibold uppercase tracking-wideest text-zinc-500">
              ప్రాంతం
            </p>

            <p className="text-sm font-semibold uppercase tracking-wideest text-zinc-500">
              📍 {profile.location || "-"}
            </p>

          </div>

          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">

            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              స్టేటస్
            </p>

            <p className="mt-2 text-lg font-bold text-green-600">
              🟢 Active
            </p>

          </div>

        </div>

        {/* UPLOAD */}

        <div className="mt-6 flex flex-col gap-4 rounded-2xl border-2 border-dashed border-orange-200 bg-orange-50 p-5 md:flex-row md:items-center md:justify-between">

          <div>

            <h3 className="font-bold text-zinc-900">
              🖼️ క్రషర్ ఫోటో
            </h3>

            <p className="mt-1 text-sm text-zinc-600">
              మీ క్రషర్ యొక్క premium photoని ఇక్కడ upload చేయండి.
            </p>

            <p className="mt-1 text-xs text-zinc-500">
              JPG, PNG • గరిష్టంగా 5MB
            </p>

          </div>

          <label className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-orange-500 px-5 py-3 font-bold text-white shadow-lg transition hover:bg-orange-700">

            {uploading
              ? "అప్లోడ్ అవుతోంది..."
              : "📷 ఫోటో మార్చండి"}

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              disabled={uploading}
              onChange={uploadImage}
            />

          </label>

        </div>

        {/* MESSAGE */}

        {message && (
          <div
            className={`mt-4 rounded-xl p-4 text-sm font-semibold ${
              message.startsWith("✅")
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        {/* FOOTER */}

        <div className="mt-6 border-t pt-5 text-center">

          <p className="text-xs font-semibold tracking-widest text-zinc-400">
            POWERED BY
          </p>

          <p className="mt-1 font-extrabold text-zinc-800">
            CRUSHEROS
          </p>

        </div>

      </div>

    </div>
  );
}

export default CrusherProfile;
