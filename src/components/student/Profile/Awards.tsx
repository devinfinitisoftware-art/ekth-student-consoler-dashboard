// src/components/Awards.tsx
import React, { useState, useEffect } from "react";
import { FiX, FiPlus, FiRefreshCw } from "react-icons/fi";
import { useAwards } from "../hooks/useAwards";
import { showSuccessToast, showErrorToast } from "../../../utils/toastConfig";
import { ToastContainer } from "react-toastify";

interface Award {
  title: string;
  year: string;
  description: string;
}

const Awards = () => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAward, setNewAward] = useState<Award>({
    title: "",
    year: "",
    description: "",
  });

  const { awards, updateAwards, loading, error, refetchAwards } = useAwards();

  // Convert stored awards to component format
  const formattedAwards: Award[] = awards.map((award) => ({
    title: award.title,
    year: award.date.getFullYear().toString(),
    description: award.description,
  }));

  const handleSaveAwards = async (awardsToSave: Award[]) => {
    try {
      await updateAwards(
        awardsToSave.map((award) => ({
          title: award.title,
          description: award.description,
          date: new Date(parseInt(award.year), 0, 1), // Convert year to Date
        }))
      );
      showSuccessToast("Awards saved successfully!");
    } catch (err) {
      console.error("Failed to save awards:", err);
      showErrorToast("Failed to save awards.");
    }
  };

  const handleAddAward = () => {
    if (newAward.title && newAward.year) {
      const updatedAwards = [...formattedAwards, newAward];
      handleSaveAwards(updatedAwards);
      setNewAward({ title: "", year: "", description: "" });
      setShowAddForm(false);
    }
  };

  const handleRemoveAward = async (index: number) => {
    const updatedAwards = formattedAwards.filter((_, i) => i !== index);
    await handleSaveAwards(updatedAwards);
  };

  const handleRefresh = async () => {
    try {
      await refetchAwards();
      showSuccessToast("Awards refreshed successfully!");
    } catch (err) {
      console.error("Failed to refresh awards:", err);
      showErrorToast("Failed to refresh awards.");
    }
  };

  return (
    <div className="space-y-6">
      <ToastContainer />

      {/* Header with Add and Refresh Buttons */}
      <div className="flex justify-between items-center">
        <h3 className="font-inter font-medium text-lg text-black">
          Awards & Achievements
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
            Add Award
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading && formattedAwards.length === 0 && (
        <div className="text-center py-8">
          <div className="inline-flex items-center gap-2 text-gray-500">
            <FiRefreshCw className="w-4 h-4 animate-spin" />
            Loading awards...
          </div>
        </div>
      )}

      {/* Awards List */}
      <div className="space-y-4">
        {formattedAwards.map((award, index) => (
          <div
            key={index}
            className="border border-gray-200 rounded-lg p-4 relative"
          >
            <button
              onClick={() => handleRemoveAward(index)}
              disabled={loading}
              className="absolute top-4 right-4 text-gray-400 hover:text-red-600 disabled:opacity-50"
            >
              <FiX className="w-4 h-4" />
            </button>
            <h4 className="font-inter font-medium text-sm text-black mb-1">
              {award.title}
            </h4>
            <p className="font-inter text-xs text-gray-600 mb-2">
              {award.year}
            </p>
            {award.description && (
              <p className="font-inter text-sm text-gray-700">
                {award.description}
              </p>
            )}
          </div>
        ))}

        {formattedAwards.length === 0 && !showAddForm && !loading && (
          <div className="text-center py-8 text-gray-500">
            <p className="font-inter text-sm">
              No awards added yet. Click "Add Award" to get started.
            </p>
          </div>
        )}
      </div>

      {/* Add Award Form */}
      {showAddForm && (
        <div className="border border-gray-200 rounded-lg p-4 space-y-4 bg-gray-50">
          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Award Title *
            </label>
            <input
              type="text"
              value={newAward.title}
              onChange={(e) =>
                setNewAward({ ...newAward, title: e.target.value })
              }
              placeholder="e.g., National Merit Scholar"
              className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
            />
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Year *
            </label>
            <input
              type="number"
              value={newAward.year}
              onChange={(e) =>
                setNewAward({ ...newAward, year: e.target.value })
              }
              placeholder="e.g., 2024"
              min="1900"
              max="2100"
              className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
            />
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Description (Optional)
            </label>
            <textarea
              value={newAward.description}
              onChange={(e) =>
                setNewAward({ ...newAward, description: e.target.value })
              }
              placeholder="Brief description of the award"
              rows={3}
              className="w-full px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] resize-none"
            />
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={() => {
                setShowAddForm(false);
                setNewAward({ title: "", year: "", description: "" });
              }}
              disabled={loading}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleAddAward}
              disabled={loading || !newAward.title || !newAward.year}
              className="px-4 py-2 bg-[#5B7C99] text-white rounded-lg text-sm font-medium hover:bg-[#4A6B8A] transition-colors disabled:opacity-50"
            >
              {loading ? "Adding..." : "Add Award"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Awards;
