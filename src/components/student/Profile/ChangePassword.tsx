import React, { useState, useEffect } from "react";
import { studentApi } from "../hooks/useStudentApi";
import { useChangePassword } from "../hooks/useChangePassword";
import { ToastContainer } from "react-toastify";

interface UserData {
  userId: string;
  backupEmail: string;
}

interface FormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface ShowPasswords {
  currentPassword: boolean;
  newPassword: boolean;
  confirmPassword: boolean;
}

interface PasswordFieldProps {
  label: string;
  name: string;
  value: string;
  showPassword: boolean;
  onToggle: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

// Move PasswordField OUTSIDE the component
const PasswordField: React.FC<PasswordFieldProps> = ({ 
  label, 
  name, 
  value, 
  showPassword, 
  onToggle, 
  onChange 
}) => (
  <div>
    <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
      {label}
    </label>
    <div className="relative">
      <input
        type={showPassword ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        placeholder="••••••••"
        className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] pr-12"
      />
      <button
        type="button"
        onClick={onToggle}
        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
      >
        {showPassword ? (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.59 6.59m9.02 9.02l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
          </svg>
        )}
      </button>
    </div>
  </div>
);

const ChangePassword: React.FC = () => {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState<boolean>(true);
  const [userData, setUserData] = useState<UserData>({
    userId: "",
    backupEmail: ""
  });
  const [formData, setFormData] = useState<FormData>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [showPasswords, setShowPasswords] = useState<ShowPasswords>({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false
  });

  const { changePassword, loading } = useChangePassword();

  // Fetch user data only once on component mount - NO dependencies
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = await studentApi.getMe();
        setUserData({
          userId: user._id || user.id || "admin001",
          backupEmail: user.email || user.backupEmail || ""
        });
      } catch (error) {
        console.error("Failed to fetch user data:", error);
      }
    };
    
    fetchUserData();
  }, []); // Empty dependency array - runs only once

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const togglePasswordVisibility = (field: keyof ShowPasswords) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const success = await changePassword(formData);
    
    if (success) {
      // Reset form on success
      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
    }
  };

  return (
    <div className="space-y-6">
      <ToastContainer/>
      <form onSubmit={handleSubmit}>
        {/* Form Fields */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div>
              <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                User ID
              </label>
              <input
                type="text"
                value={userData.userId}
                disabled
                className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-gray-100 text-gray-600 shadow-[0px_1px_2px_0px_#0A0D120D] cursor-not-allowed"
              />
            </div>

            <PasswordField
              label="New Password"
              name="newPassword"
              value={formData.newPassword}
              showPassword={showPasswords.newPassword}
              onToggle={() => togglePasswordVisibility('newPassword')}
              onChange={handleInputChange}
            />

            <div>
              <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                Backup Email
              </label>
              <input
                type="email"
                value={userData.backupEmail}
                disabled
                className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-gray-100 text-gray-600 shadow-[0px_1px_2px_0px_#0A0D120D] cursor-not-allowed"
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <PasswordField
              label="Current Password"
              name="currentPassword"
              value={formData.currentPassword}
              showPassword={showPasswords.currentPassword}
              onToggle={() => togglePasswordVisibility('currentPassword')}
              onChange={handleInputChange}
            />

            <PasswordField
              label="Confirm Password"
              name="confirmPassword"
              value={formData.confirmPassword}
              showPassword={showPasswords.confirmPassword}
              onToggle={() => togglePasswordVisibility('confirmPassword')}
              onChange={handleInputChange}
            />
          </div>
        </div>

        {/* Two-Factor Authentication Toggle */}
        <div className="flex items-center justify-between pt-4">
          <label className="font-inter font-normal text-sm leading-none text-gray-700">
            Enable Two-factor Authentication
          </label>
          <button
            type="button"
            onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              twoFactorEnabled ? "bg-blue-500" : "bg-gray-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                twoFactorEnabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-4">
          <button 
            type="submit"
            disabled={loading}
            className="w-[143px] h-[43px] px-8 py-3 bg-[#5B7C99] text-white rounded font-inter font-normal text-sm hover:bg-[#4A6B8A] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-[0px_4px_4px_0px_#00000040] flex items-center justify-center"
          >
            {loading ? (
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : null}
            {loading ? "Changing..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChangePassword;