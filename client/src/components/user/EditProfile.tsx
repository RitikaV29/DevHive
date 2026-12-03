
import { useEffect, useState } from "react";
import { X, Plus, Trash2, Loader2 } from "lucide-react";
import { updateMyProfile } from "../../services/userService";


interface UserProfile {
  name: string;
  bio?: string;
  avatar?: string;
  skills?: string[];
  githubLink?: string;
  username: string;
  email: string;
}

interface EditProfileProps {
  user: UserProfile;
  onClose: () => void;
  onUpdated: (updatedUser: UserProfile) => void;
}

const EditProfile = ({
  user,
  onClose,
  onUpdated,
}: EditProfileProps) => {
  const [name, setName] = useState(user.name || "");
  const [bio, setBio] = useState(user.bio || "");
 const [avatar, setAvatar] = useState<File | null>(null);
const [preview, setPreview] = useState(user.avatar || "");
  const [githubLink, setGithubLink] = useState(user.githubLink || "");
  const [skills, setSkills] = useState<string[]>(user.skills || []);
  const [newSkill, setNewSkill] = useState("");
  const [loading, setLoading] = useState(false);
const [username, setUsername] = useState(user.username || "");
const [email, setEmail] = useState(user.email || "");
const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select a valid image");
    return;
  }

  setAvatar(file);
  setPreview(URL.createObjectURL(file));
};
  const addSkill = () => {
    const skill = newSkill.trim();

    if (!skill || skills.some((item) => item.toLowerCase() === skill.toLowerCase())) {
      return;
    }

    setSkills((prev) => [...prev, skill]);
    setNewSkill("");
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills((prev) => prev.filter((skill) => skill !== skillToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("name", name);
      formData.append("bio", bio);
      if (avatar) {
        formData.append("avatar", avatar);
      }
      formData.append("githubLink", githubLink);
      formData.append("skills", JSON.stringify(skills));
      formData.append("username", username);
      formData.append("email", email);

      const response = await updateMyProfile(formData);

      onUpdated(response.updatedUser);
      onClose();
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-800 bg-[#181818] p-6">

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Edit Profile</h2>

          <button type="button" onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm text-gray-300">Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-xl border border-zinc-700 bg-[#111] px-4 py-3 text-white outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder="Tell other developers about yourself..."
              className="w-full resize-none rounded-xl border border-zinc-700 bg-[#111] px-4 py-3 text-white outline-none focus:border-violet-500"
            />
          </div>
          <div>
  <label className="mb-2 block text-sm text-gray-300">
    Username
  </label>
  <input
    value={username}
    onChange={(e) => setUsername(e.target.value)}
    required
    className="w-full rounded-xl border border-zinc-700 bg-[#111] px-4 py-3 text-white outline-none focus:border-violet-500"
  />
</div>

<div>
  <label className="mb-2 block text-sm text-gray-300">
    Email
  </label>
  <input
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    required
    className="w-full rounded-xl border border-zinc-700 bg-[#111] px-4 py-3 text-white outline-none focus:border-violet-500"
  />
</div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">Avatar</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="w-full rounded-xl border border-zinc-700 bg-[#111] px-4 py-3 text-white outline-none focus:border-violet-500"
            />
            {preview && (
              <img
                src={preview}
                alt="Preview"
                className="mt-2 h-32 w-32 rounded-full object-cover"
              />
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">GitHub Profile</label>
            <input
              value={githubLink}
              onChange={(e) => setGithubLink(e.target.value)}
              placeholder="https://github.com/username"
              className="w-full rounded-xl border border-zinc-700 bg-[#111] px-4 py-3 text-white outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">Technical Skills</label>

            <div className="flex gap-2">
              <input
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="e.g. React"
                className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-[#111] px-4 py-3 text-white outline-none focus:border-violet-500"
              />

              <button
                type="button"
                onClick={addSkill}
                className="rounded-xl bg-violet-600 px-4 text-white hover:bg-violet-700"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-2 rounded-lg border border-violet-500/20 bg-violet-500/10 px-3 py-2 text-sm text-violet-400"
                >
                  {skill}
                  <button type="button" onClick={() => removeSkill(skill)}>
                    <Trash2 size={14} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-zinc-800 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-700 px-5 py-2.5 text-sm text-gray-300 hover:bg-zinc-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              Save Changes
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default EditProfile;
