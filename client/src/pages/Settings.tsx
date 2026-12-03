
import { useEffect, useState } from "react";
import { getMyProfile, updateMyProfile } from "../services/userService";

const Settings = () => {
  const [isPrivate, setIsPrivate] = useState(false);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const fetchUserSettings = async () => {
      try {
        const response=await getMyProfile();
        console.log("User settings fetched:", response);
        if (response.success) {
          setIsPrivate(response.user.isPrivate);
        }
      } catch (error) {
        console.error("Error fetching user settings:", error);
      }
    };

    fetchUserSettings();
  }, []);
 const handlePrivacyToggle = async () => {
  const newValue = !isPrivate;

  try {
    setLoading(true);

    const formData = new FormData();
    formData.append("isPrivate", String(newValue));

    await updateMyProfile(formData);

    setIsPrivate(newValue);
  } catch (error) {
    console.error("Failed to update privacy:", error);
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="min-h-screen bg-[#111111] text-white p-6">
      <div className="max-w-2xl mx-auto">

        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-gray-400 mt-1">
          Manage your account preferences.
        </p>

        {/* Account Privacy */}
        <div className="mt-8 bg-[#181818] border border-zinc-800 rounded-2xl p-5">

          <h2 className="text-lg font-semibold">
            Account Privacy
          </h2>

          <p className="text-sm text-gray-400 mt-1">
            Control who can see your posts and projects.
          </p>

          <div className="flex items-center justify-between gap-4 mt-6">

            <div>
              <h3 className="font-medium">
                Private Account
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                {isPrivate
                  ? "Only approved followers can see your posts."
                  : "Anyone can see your posts and projects."}
              </p>
            </div>

            <button
              onClick={handlePrivacyToggle}
              disabled={loading}
              className={`w-12 h-6 rounded-full relative transition-colors ${
                isPrivate ? "bg-violet-600" : "bg-zinc-700"
              }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                  isPrivate ? "left-7" : "left-1"
                }`}
              />
            </button>

          </div>

          <div className="mt-4 pt-4 border-t border-zinc-800">
            <span className="text-sm text-gray-400">
              Account status:{" "}
            </span>

            <span className={isPrivate ? "text-amber-400" : "text-emerald-400"}>
              {isPrivate ? "Private" : "Public"}
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Settings;
