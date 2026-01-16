// src/components/ClubsAndActivities.tsx
import React, { useState, useEffect } from "react";
import { FiX, FiPlus, FiRefreshCw } from "react-icons/fi";
import { useClubsActivities } from "../hooks/useClubsActivities";
import { showSuccessToast, showErrorToast } from "../../../utils/toastConfig";
import { ToastContainer } from "react-toastify";

interface ClubActivity {
  clubName: string;
  position: string;
  duration: string;
  description: string;
}

const ClubsAndActivities = () => {
  const [clubs, setClubs] = useState<ClubActivity[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newClub, setNewClub] = useState<ClubActivity>({
    clubName: "",
    position: "",
    duration: "",
    description: "",
  });

  // ✅ Pull full hook with fetch capability
  const {
    clubsActivities: fetchedClubs,
    updateClubsActivities,
    refetchClubsActivities,
    loading,
    error,
  } = useClubsActivities();

  // ✅ Fetch clubs when component mounts
  useEffect(() => {
    refetchClubsActivities();
  }, []);

  // ✅ Update local state when hook data changes
  useEffect(() => {
    if (fetchedClubs.length > 0) {
      const formatted = fetchedClubs.map((club) => ({
        clubName: club.name,
        position: club.position,
        description: club.description || "",
        duration: club.date ? new Date(club.date).toLocaleDateString() : "",
      }));
      setClubs(formatted);
    } else {
      setClubs([]);
    }
  }, [fetchedClubs]);

  // ✅ Save clubs to backend - MANUALLY CALLED
  const handleSaveClubs = async () => {
    if (clubs.length === 0) return;

    try {
      await updateClubsActivities(
        clubs.map((club) => ({
          name: club.clubName,
          position: club.position,
          description: club.description,
          date: new Date(),
        }))
      );
      showSuccessToast("Clubs and activities saved successfully!");
    } catch (err) {
      console.error("Failed to save clubs:", err);
      showErrorToast("Failed to save clubs and activities.");
    }
  };

  const handleAddClub = async () => {
    if (newClub.clubName && newClub.position) {
      const updatedClubs = [...clubs, newClub];
      setClubs(updatedClubs);

      // ✅ Save immediately after adding
      try {
        await updateClubsActivities(
          updatedClubs.map((club) => ({
            name: club.clubName,
            position: club.position,
            description: club.description,
            date: new Date(),
          }))
        );
        showSuccessToast("Club/activity added successfully!");
      } catch (err) {
        console.error("Failed to add club:", err);
        showErrorToast("Failed to add club/activity.");
        // Rollback on error
        setClubs(clubs);
      }

      setNewClub({ clubName: "", position: "", duration: "", description: "" });
      setShowAddForm(false);
    }
  };

  const handleRemoveClub = async (index: number) => {
    const originalClubs = [...clubs];
    const updatedClubs = clubs.filter((_, i) => i !== index);
    setClubs(updatedClubs);

    try {
      await updateClubsActivities(
        updatedClubs.map((club) => ({
          name: club.clubName,
          position: club.position,
          description: club.description,
          date: new Date(),
        }))
      );
      showSuccessToast("Club/activity removed successfully!");
    } catch (err) {
      console.error("Failed to remove club:", err);
      showErrorToast("Failed to remove club/activity.");
      // Rollback on error
      setClubs(originalClubs);
    }
  };

  const handleRefresh = () => {
    try {
      refetchClubsActivities();
      showSuccessToast("Clubs and activities refreshed successfully!");
    } catch (error) {
      console.error("Failed to refresh clubs and activities:", error);
      showErrorToast("Failed to refresh clubs and activities.");
    }
  };

  return (
    <div className="space-y-6">
      <ToastContainer />
      {/* Header with Add Button */}
      <div className="flex justify-between items-center">
        <h3 className="font-inter font-medium text-lg text-black">
          Clubs & Activities
        </h3>
        <div className="flex gap-2">
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm disabled:opacity-50"
          >
            <FiRefreshCw
              className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#5B7C99] text-white rounded-lg hover:bg-[#4A6B8A] transition-colors text-sm disabled:opacity-50"
          >
            <FiPlus className="w-4 h-4" />
            Add Club/Activity
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Clubs List */}
      <div className="space-y-4">
        {clubs.map((club, index) => (
          <div
            key={index}
            className="border border-gray-200 rounded-lg p-4 relative"
          >
            <button
              onClick={() => handleRemoveClub(index)}
              disabled={loading}
              className="absolute top-3 right-3 p-1 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
            >
              <FiX className="w-4 h-4" />
            </button>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <h4 className="font-inter font-medium text-base text-black">
                  {club.clubName}
                </h4>
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                  {club.position}
                </span>
              </div>

              {club.duration && (
                <p className="font-inter text-sm text-gray-600">
                  <span className="font-medium">Duration:</span> {club.duration}
                </p>
              )}

              {club.description && (
                <p className="font-inter text-sm text-gray-700 mt-2">
                  {club.description}
                </p>
              )}
            </div>
          </div>
        ))}

        {clubs.length === 0 && !showAddForm && !loading && (
          <div className="text-center py-8 text-gray-500">
            <p className="font-inter text-sm">
              No clubs or activities added yet. Click "Add Club/Activity" to get
              started.
            </p>
          </div>
        )}
      </div>

      {/* Add Club Form */}
      {showAddForm && (
        <div className="border border-gray-200 rounded-lg p-4 space-y-4 bg-gray-50">
          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Club/Activity Name *
            </label>
            <input
              type="text"
              value={newClub.clubName}
              onChange={(e) =>
                setNewClub({ ...newClub, clubName: e.target.value })
              }
              placeholder="e.g., Debate Club, Student Council"
              className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
            />
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Position/Role *
            </label>
            <input
              type="text"
              value={newClub.position}
              onChange={(e) =>
                setNewClub({ ...newClub, position: e.target.value })
              }
              placeholder="e.g., President, Secretary, Member"
              className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
            />
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Duration
            </label>
            <input
              type="text"
              value={newClub.duration}
              onChange={(e) =>
                setNewClub({ ...newClub, duration: e.target.value })
              }
              placeholder="e.g., 2022-2023, 2 years"
              className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
            />
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Description (Optional)
            </label>
            <textarea
              value={newClub.description}
              onChange={(e) =>
                setNewClub({ ...newClub, description: e.target.value })
              }
              placeholder="Describe your role and achievements..."
              rows={3}
              className="w-full px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] resize-none"
            />
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={() => {
                setShowAddForm(false);
                setNewClub({
                  clubName: "",
                  position: "",
                  duration: "",
                  description: "",
                });
              }}
              disabled={loading}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleAddClub}
              disabled={loading || !newClub.clubName || !newClub.position}
              className="px-4 py-2 bg-[#5B7C99] text-white rounded-lg text-sm font-medium hover:bg-[#4A6B8A] transition-colors disabled:opacity-50"
            >
              {loading ? "Adding..." : "Add Club/Activity"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClubsAndActivities;
