// src/components/PersonalInformation.tsx
import React, { useState, useEffect } from "react";
import { FiEdit } from "react-icons/fi";
import { useUserData } from "../hooks/useUserData";
import { usePersonalInformation } from "../hooks/usePersonalInformation";
import { showSuccessToast, showErrorToast } from "../../../utils/toastConfig";
import { ToastContainer } from "react-toastify";

const PersonalInformation = () => {
  const { userData, loading, error, refetch } = useUserData();
  const { loading: updateLoading, updatePersonalInformation } = usePersonalInformation();
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    backupEmail: "",
    address: {
      line1: "",
      line2: "",
      city: "",
      state: "",
      zip: "",
      country: "",
    },
  });
  const [isEditing, setIsEditing] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Initialize form data when userData is loaded
  useEffect(() => {
    if (userData) {
      // Parse address if it's a string, otherwise use the object
      let addressObj = {
        line1: "",
        line2: "",
        city: "",
        state: "",
        zip: "",
        country: "",
      };

      if (typeof userData.address === 'string') {
        // Simple parsing logic - you might want to enhance this based on your address format
        const addressParts = userData.address.split(',');
        if (addressParts.length >= 3) {
          addressObj.line1 = addressParts[0]?.trim() || "";
          addressObj.city = addressParts[1]?.trim() || "";
          addressObj.state = addressParts[2]?.trim() || "";
          // You might need more sophisticated parsing for ZIP and country
        } else if (userData.address) {
          addressObj.line1 = userData.address;
        }
      } else if (userData.address && typeof userData.address === 'object') {
        addressObj = {
          line1: userData.address.line1 || "",
          line2: userData.address.line2 || "",
          city: userData.address.city || "",
          state: userData.address.state || "",
          zip: userData.address.zip || "",
          country: userData.address.country || "",
        };
      }

      setFormData({
        firstName: userData.firstName || "",
        lastName: userData.lastName || "",
        phone: userData.phone || "",
        backupEmail: userData.backupEmail || "",
        address: addressObj,
      });
    }
  }, [userData]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      address: {
        ...prev.address,
        [name]: value,
      },
    }));
  };

  const handleSave = async () => {
    try {
      setSaveLoading(true);
      setSaveError(null);

      // Prepare data for API
      const personalData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        backupEmail: formData.backupEmail,
        address: formData.address,
        twoFactorEnabled: userData?.twoFactorEnabled || false
      };

      const result = await updatePersonalInformation(personalData);
      
      if (result.success) {
        setIsEditing(false);
        refetch(); // Refresh user data
        showSuccessToast("Personal information updated successfully!");
      } else {
        throw new Error(result.error || "Failed to update personal information");
      }
    } catch (err: any) {
      setSaveError(err.message || "Failed to save personal information");
      console.error("Failed to save personal information:", err);
      showErrorToast(err.message || "Failed to save personal information");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    setSaveError(null);

    // If canceling edit, reset form data to original user data
    if (isEditing && userData) {
      let addressObj = {
        line1: "",
        line2: "",
        city: "",
        state: "",
        zip: "",
        country: "",
      };

      if (typeof userData.address === 'string') {
        const addressParts = userData.address.split(',');
        if (addressParts.length >= 3) {
          addressObj.line1 = addressParts[0]?.trim() || "";
          addressObj.city = addressParts[1]?.trim() || "";
          addressObj.state = addressParts[2]?.trim() || "";
        } else if (userData.address) {
          addressObj.line1 = userData.address;
        }
      } else if (userData.address && typeof userData.address === 'object') {
        addressObj = {
          line1: userData.address.line1 || "",
          line2: userData.address.line2 || "",
          city: userData.address.city || "",
          state: userData.address.state || "",
          zip: userData.address.zip || "",
          country: userData.address.country || "",
        };
      }

      setFormData({
        firstName: userData.firstName || "",
        lastName: userData.lastName || "",
        phone: userData.phone || "",
        backupEmail: userData.backupEmail || "",
        address: addressObj,
      });
    }
  };

  if (loading && !userData) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-2">Loading profile...</span>
      </div>
    );
  }

  if (error && !userData) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        Error loading profile: {error}
        <button
          onClick={() => refetch()}
          className="ml-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ToastContainer />
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="relative">
          <div className="w-24 h-24 sm:w-[132px] sm:h-[130px] bg-orange-400 rounded-lg flex items-center justify-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-md flex items-center justify-center">
              <span className="text-xl sm:text-2xl font-semibold text-orange-400">
                {userData?.firstName?.charAt(0) || "C"}
              </span>
            </div>
          </div>
          <button
            className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 bg-blue-500 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors"
            onClick={handleEditToggle}
          >
            <FiEdit className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" />
          </button>
        </div>

        {/* Form Fields */}
        <div className="flex-1 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              <div>
                <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                  User Id
                </label>
                <input
                  type="text"
                  value={userData?.userId || "Loading..."}
                  disabled
                  className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg font-inter font-normal text-sm bg-gray-100 cursor-not-allowed shadow-[0px_1px_2px_0px_#0A0D120D]"
                />
              </div>

              <div>
                <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={userData?.email || ""}
                  disabled={!isEditing}
                  className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg font-inter font-normal text-sm bg-gray-100 cursor-not-allowed shadow-[0px_1px_2px_0px_#0A0D120D]"
                />
              </div>

              {/* Address Section */}
              <div className="space-y-3">
                <label className="block font-inter font-semibold text-sm text-black">
                  Address
                </label>

                <div>
                  <label className="block font-inter font-normal text-xs leading-none text-gray-600 mb-1">
                    Address Line 1
                  </label>
                  <input
                    type="text"
                    name="line1"
                    value={formData.address.line1}
                    onChange={handleAddressChange}
                    disabled={!isEditing}
                    className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] disabled:bg-gray-100 disabled:cursor-not-allowed"
                    placeholder="Street address"
                  />
                </div>

                <div>
                  <label className="block font-inter font-normal text-xs leading-none text-gray-600 mb-1">
                    Address Line 2
                  </label>
                  <input
                    type="text"
                    name="line2"
                    value={formData.address.line2}
                    onChange={handleAddressChange}
                    disabled={!isEditing}
                    className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] disabled:bg-gray-100 disabled:cursor-not-allowed"
                    placeholder="Apartment, suite, etc. (optional)"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-inter font-normal text-xs leading-none text-gray-600 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={formData.address.city}
                      onChange={handleAddressChange}
                      disabled={!isEditing}
                      className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="City"
                    />
                  </div>

                  <div>
                    <label className="block font-inter font-normal text-xs leading-none text-gray-600 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={formData.address.state}
                      onChange={handleAddressChange}
                      disabled={!isEditing}
                      className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="State"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-inter font-normal text-xs leading-none text-gray-600 mb-1">
                      ZIP Code
                    </label>
                    <input
                      type="text"
                      name="zip"
                      value={formData.address.zip}
                      onChange={handleAddressChange}
                      disabled={!isEditing}
                      className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="ZIP"
                    />
                  </div>

                  <div>
                    <label className="block font-inter font-normal text-xs leading-none text-gray-600 mb-1">
                      Country
                    </label>
                    <input
                      type="text"
                      name="country"
                      value={formData.address.country}
                      onChange={handleAddressChange}
                      disabled={!isEditing}
                      className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="Country"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div>
                <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="Enter first name"
                />
              </div>

              <div>
                <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                  Last Name *
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="Enter last name"
                />
              </div>

              <div>
                <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="Enter phone number"
                />
              </div>

              <div>
                <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                  Backup Email
                </label>
                <input
                  type="email"
                  name="backupEmail"
                  value={formData.backupEmail}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="Enter backup email"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Save/Cancel Button */}
      <div className="flex justify-end pt-4 space-x-4">
        {isEditing && (
          <button
            className="w-[143px] h-[43px] px-8 py-3 bg-gray-500 text-white rounded font-inter font-normal text-sm hover:bg-gray-600 transition-colors shadow-[0px_4px_4px_0px_#00000040]"
            onClick={handleEditToggle}
            disabled={saveLoading}
          >
            Cancel
          </button>
        )}
        <button
          className="px-8 py-3 bg-[#5B7C99] text-white rounded font-inter font-normal text-sm hover:bg-[#4A6B8A] transition-colors shadow-[0px_4px_4px_0px_#00000040] disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={isEditing ? handleSave : handleEditToggle}
          disabled={saveLoading}
        >
          {saveLoading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Saving...
            </div>
          ) : isEditing ? (
            "Save Changes"
          ) : (
            "Edit Profile"
          )}
        </button>
      </div>
    </div>
  );
};

export default PersonalInformation;