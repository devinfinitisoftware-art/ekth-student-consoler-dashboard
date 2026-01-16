import React, { useState } from 'react'
import { usePasswordApi } from '../hooks/usePasswordApi'
import { useUserData } from '../hooks/useUserData'
import { ToastContainer } from 'react-toastify'

// Move PasswordInput OUTSIDE the component to prevent recreation on every render
interface PasswordInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  showPassword: boolean
  onToggleVisibility: () => void
  field: keyof { current: boolean; new: boolean; confirm: boolean }
}

const PasswordInput: React.FC<PasswordInputProps> = ({ 
  label, 
  value, 
  onChange, 
  showPassword, 
  onToggleVisibility 
}) => (
  <div>
    <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
      {label}
    </label>
    <div className="relative">
      <input
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] pr-12"
        placeholder="••••••••"
      />
      <button
        type="button"
        onClick={onToggleVisibility}
        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
      >
        {showPassword ? (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.59 6.59m9.02 9.02l3.411 3.411M9.88 9.88l-3.41-3.41m9.02 9.02l3.411 3.411M9.88 9.88l-3.41-3.41" />
          </svg>
        )}
      </button>
    </div>
  </div>
)

const ChangePassword: React.FC = () => {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true)
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })

  const { changePassword, loading: passwordLoading } = usePasswordApi()
  const { userData, loading: userLoading } = useUserData()

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const togglePasswordVisibility = (field: keyof typeof showPasswords) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const result = await changePassword(formData)
    if (result.success) {
      // Reset form on success
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    }
  }

  if (userLoading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div>
      <ToastContainer/>
     
      <form onSubmit={handleSubmit} className="space-y-6">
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

            <PasswordInput
              label="New Password"
              value={formData.newPassword}
              onChange={(value) => handleInputChange('newPassword', value)}
              showPassword={showPasswords.new}
              onToggleVisibility={() => togglePasswordVisibility('new')}
              field="new"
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
            <PasswordInput
              label="Current Password"
              value={formData.currentPassword}
              onChange={(value) => handleInputChange('currentPassword', value)}
              showPassword={showPasswords.current}
              onToggleVisibility={() => togglePasswordVisibility('current')}
              field="current"
            />

            <PasswordInput
              label="Confirm Password"
              value={formData.confirmPassword}
              onChange={(value) => handleInputChange('confirmPassword', value)}
              showPassword={showPasswords.confirm}
              onToggleVisibility={() => togglePasswordVisibility('confirm')}
              field="confirm"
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
              twoFactorEnabled ? 'bg-blue-500' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                twoFactorEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-4">
          <button 
            type="submit"
            disabled={passwordLoading}
            className="w-[143px] h-[43px] px-8 py-3 bg-[#5B7C99] text-white rounded font-inter font-normal text-sm hover:bg-[#4A6B8A] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-[0px_4px_4px_0px_#00000040]"
          >
            {passwordLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </div>
            ) : (
              'Save'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ChangePassword