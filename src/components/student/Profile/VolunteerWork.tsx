// src/components/VolunteerWork.tsx
import React, { useState, useEffect } from 'react';
import { FiX, FiPlus, FiRefreshCw } from 'react-icons/fi';
import { useVolunteerWork } from '../hooks/useVolunteerWork';
import { showSuccessToast, showErrorToast } from '../../../utils/toastConfig';
import { ToastContainer } from 'react-toastify';

interface VolunteerWork {
  organization: string;
  role: string;
  duration: string;
  description: string;
}

const VolunteerWorkComponent = () => {
  const [volunteerWork, setVolunteerWork] = useState<VolunteerWork[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newWork, setNewWork] = useState<VolunteerWork>({
    organization: '',
    role: '',
    duration: '',
    description: ''
  });

  const { volunteerWork: fetchedWork, updateVolunteerWork, refetchVolunteerWork, loading, error } = useVolunteerWork();

  // ✅ Fetch volunteer work when component mounts
  useEffect(() => {
    refetchVolunteerWork();
  }, []);

  // ✅ Update local state when hook data changes
  useEffect(() => {
    if (fetchedWork.length > 0) {
      const formatted = fetchedWork.map(work => ({
        organization: work.org,
        role: work.role,
        description: work.description || '',
        duration: work.date ? new Date(work.date).toLocaleDateString() : ''
      }));
      setVolunteerWork(formatted);
    } else {
      setVolunteerWork([]);
    }
  }, [fetchedWork]);

  // ✅ Save volunteer work to backend - MANUALLY CALLED
  const handleSaveVolunteerWork = async () => {
    if (volunteerWork.length === 0) return;
    
    try {
      await updateVolunteerWork(
        volunteerWork.map(work => ({
          org: work.organization,
          role: work.role,
          description: work.description,
          date: new Date()
        }))
      );
      showSuccessToast('Volunteer work saved successfully!');
    } catch (err) {
      console.error('Failed to save volunteer work:', err);
      showErrorToast('Failed to save volunteer work.');
    }
  };

  const handleAddWork = async () => {
    if (newWork.organization && newWork.role) {
      const updatedWork = [...volunteerWork, newWork];
      setVolunteerWork(updatedWork);
      
      // ✅ Save immediately after adding
      try {
        await updateVolunteerWork(
          updatedWork.map(work => ({
            org: work.organization,
            role: work.role,
            description: work.description,
            date: new Date()
          }))
        );
        showSuccessToast('Volunteer work added successfully!');
      } catch (err) {
        console.error('Failed to add volunteer work:', err);
        showErrorToast('Failed to add volunteer work.');
        // Rollback on error
        setVolunteerWork(volunteerWork);
      }
      
      setNewWork({ organization: '', role: '', duration: '', description: '' });
      setShowAddForm(false);
    }
  };

  const handleRemoveWork = async (index: number) => {
    const originalWork = [...volunteerWork];
    const updatedWork = volunteerWork.filter((_, i) => i !== index);
    setVolunteerWork(updatedWork);
    
    try {
      await updateVolunteerWork(
        updatedWork.map(work => ({
          org: work.organization,
          role: work.role,
          description: work.description,
          date: new Date()
        }))
      );
      showSuccessToast('Volunteer work removed successfully!');
    } catch (err) {
      console.error('Failed to remove volunteer work:', err);
      showErrorToast('Failed to remove volunteer work.');
      // Rollback on error
      setVolunteerWork(originalWork);
    }
  };

  const handleRefresh = () =>{
    try{
      refetchVolunteerWork();
      showSuccessToast('Volunteer work refreshed successfully!');
    }
    catch(error){
      console.error('Failed to refresh volunteer work:', error);
      showErrorToast('Failed to refresh volunteer work.');
    }
  }
  return (
    <div className="space-y-6">
      <ToastContainer />
      {/* Header with Add Button */}
      <div className="flex justify-between items-center">
        <h3 className="font-inter font-medium text-lg text-black">Volunteer Work</h3>
        <div className="flex gap-2">
         <button
                             onClick={handleRefresh}
                             disabled={loading}
                             className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm disabled:opacity-50"
                           >
                             <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                             Refresh
                           </button>
          <button
            onClick={() => setShowAddForm(true)}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#5B7C99] text-white rounded-lg hover:bg-[#4A6B8A] transition-colors text-sm disabled:opacity-50"
          >
            <FiPlus className="w-4 h-4" />
            Add Volunteer Work
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Volunteer Work List */}
      <div className="space-y-4">
        {volunteerWork.map((work, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 relative">
            <button
              onClick={() => handleRemoveWork(index)}
              disabled={loading}
              className="absolute top-4 right-4 text-gray-400 hover:text-red-600 disabled:opacity-50"
            >
              <FiX className="w-4 h-4" />
            </button>
            <h4 className="font-inter font-medium text-sm text-black mb-1">{work.organization}</h4>
            <p className="font-inter text-xs text-gray-600 mb-1">{work.role}</p>
            <p className="font-inter text-xs text-gray-500 mb-2">{work.duration}</p>
            {work.description && (
              <p className="font-inter text-sm text-gray-700">{work.description}</p>
            )}
          </div>
        ))}

        {volunteerWork.length === 0 && !showAddForm && !loading && (
          <div className="text-center py-8 text-gray-500">
            <p className="font-inter text-sm">
              No volunteer work added yet. Click "Add Volunteer Work" to get started.
            </p>
          </div>
        )}
      </div>

      {/* Add Volunteer Work Form */}
      {showAddForm && (
        <div className="border border-gray-200 rounded-lg p-4 space-y-4 bg-gray-50">
          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Organization *
            </label>
            <input
              type="text"
              value={newWork.organization}
              onChange={(e) => setNewWork({ ...newWork, organization: e.target.value })}
              placeholder="e.g., Red Cross"
              className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
            />
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Role *
            </label>
            <input
              type="text"
              value={newWork.role}
              onChange={(e) => setNewWork({ ...newWork, role: e.target.value })}
              placeholder="e.g., Volunteer Coordinator"
              className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
            />
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Duration
            </label>
            <input
              type="text"
              value={newWork.duration}
              onChange={(e) => setNewWork({ ...newWork, duration: e.target.value })}
              placeholder="e.g., June 2023 - Present"
              className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
            />
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Description
            </label>
            <textarea
              value={newWork.description}
              onChange={(e) => setNewWork({ ...newWork, description: e.target.value })}
              placeholder="Brief description of your responsibilities and impact"
              rows={3}
              className="w-full px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] resize-none"
            />
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={() => {
                setShowAddForm(false);
                setNewWork({ organization: '', role: '', duration: '', description: '' });
              }}
              disabled={loading}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleAddWork}
              disabled={loading || !newWork.organization || !newWork.role}
              className="px-4 py-2 bg-[#5B7C99] text-white rounded-lg text-sm font-medium hover:bg-[#4A6B8A] transition-colors disabled:opacity-50"
            >
              {loading ? 'Adding...' : 'Add Work'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VolunteerWorkComponent;