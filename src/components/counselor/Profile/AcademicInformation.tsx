import React, { useState, useEffect } from 'react'
import { FiX } from 'react-icons/fi'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { CounselorData, useCounselorApi } from '../hooks/useCounselorApi'
import { showErrorToast, showSuccessToast } from '../../../utils/toastConfig'

// Custom hook for academic form
const useAcademicForm = () => {
  const { loading, error, fetchCounselorData, updateCounselorData } = useCounselorApi()
  
  const [formData, setFormData] = useState<CounselorData>({
    bio: "",
    degree: "",
    subjects: [],
    hourlyRate: 0,
    topPlacedColleges: [],
    certificationsAwards: [],
    specializedServices: []
  })
  
  const [collegeInput, setCollegeInput] = useState('')
  const [subjectInput, setSubjectInput] = useState('')
  const [certificationInput, setCertificationInput] = useState('')
  const [serviceInput, setServiceInput] = useState('')
  const [fetching, setFetching] = useState(true)

  // Fetch counselor data on component mount
  useEffect(() => {
    loadInitialData()
  }, [])

  const loadInitialData = async () => {
    setFetching(true)
    const { data, error: fetchError } = await fetchCounselorData()
    if (fetchError) {
      showErrorToast(fetchError)
    }
    
    if (data) {
      // Set all data including bio in the single formData state
      setFormData({
        bio: data.bio || "",
        degree: data.degree || "",
        subjects: data.subjects || [],
        hourlyRate: data.hourlyRate || 0,
        topPlacedColleges: data.topPlacedColleges || [],
        certificationsAwards: data.certificationsAwards || [],
        specializedServices: data.specializedServices || []
      })
    }
    setFetching(false)
  }

  const handleInputChange = (field: keyof CounselorData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Bio handler - update bio within formData
  const handleBioChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      bio: value
    }))
  }

  const handleAddItem = (
    inputValue: string,
    field: keyof CounselorData,
    setInput: (value: string) => void,
    maxItems?: number
  ) => {
    if (inputValue.trim()) {
      const currentArray = formData[field] as string[] || []
      if (maxItems && currentArray.length >= maxItems) {
        showErrorToast(`Maximum ${maxItems} items allowed`)
        return
      }
      
      const newArray = [...currentArray, inputValue.trim()]
      handleInputChange(field, newArray)
      setInput('')
    }
  }

  const handleRemoveItem = (index: number, field: keyof CounselorData) => {
    const currentArray = formData[field] as string[] || []
    const newArray = currentArray.filter((_, i) => i !== index)
    handleInputChange(field, newArray)
  }

  // College handlers
  const handleAddCollege = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddItem(collegeInput, 'topPlacedColleges', setCollegeInput, 5)
    }
  }

  const handleRemoveCollege = (index: number) => {
    handleRemoveItem(index, 'topPlacedColleges')
  }

  // Subject handlers
  const handleAddSubject = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddItem(subjectInput, 'subjects', setSubjectInput)
    }
  }

  const handleRemoveSubject = (index: number) => {
    handleRemoveItem(index, 'subjects')
  }

  // Certification handlers
  const handleAddCertification = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddItem(certificationInput, 'certificationsAwards', setCertificationInput)
    }
  }

  const handleRemoveCertification = (index: number) => {
    handleRemoveItem(index, 'certificationsAwards')
  }

  // Service handlers
  const handleAddService = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddItem(serviceInput, 'specializedServices', setServiceInput)
    }
  }

  const handleRemoveService = (index: number) => {
    handleRemoveItem(index, 'specializedServices')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    console.log('📝 Submitting form data:', formData)

    const { success, error: updateError } = await updateCounselorData(formData)

    if (success) {
      showSuccessToast('Profile updated successfully!')
      // DON'T refetch immediately - let the toast show first
      // The form data is already up to date in local state
    } else if (updateError) {
      console.error('Submission failed:', updateError)
      showErrorToast(updateError)
    }
  }

  return {
    // Form state - everything is now in formData
    formData,
    collegeInput,
    subjectInput,
    certificationInput,
    serviceInput,
    
    // Input handlers
    handleBioChange,
    setCollegeInput,
    setSubjectInput,
    setCertificationInput,
    setServiceInput,
    handleInputChange,
    
    // Array item handlers
    handleAddCollege,
    handleRemoveCollege,
    handleAddSubject,
    handleRemoveSubject,
    handleAddCertification,
    handleRemoveCertification,
    handleAddService,
    handleRemoveService,
    
    // Form submission
    handleSubmit,
    
    // Loading states
    loading,
    fetching,
    error
  }
}

// Main Component
const AcademicInformation = () => {
  const {
    formData,
    collegeInput,
    subjectInput,
    certificationInput,
    serviceInput,
    handleBioChange,
    setCollegeInput,
    setSubjectInput,
    setCertificationInput,
    setServiceInput,
    handleInputChange,
    handleAddCollege,
    handleRemoveCollege,
    handleAddSubject,
    handleRemoveSubject,
    handleAddCertification,
    handleRemoveCertification,
    handleAddService,
    handleRemoveService,
    handleSubmit,
    loading,
    fetching
  } = useAcademicForm()

  if (fetching) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-gray-500">Loading profile data...</div>
      </div>
    )
  }

  return (
    <div>
      <ToastContainer />
   
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Bio Field - Full Width */}
        <div>
          <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
            Bio
          </label>
          <textarea
            value={formData.bio || ""}
            onChange={(e) => handleBioChange(e.target.value)}
            placeholder="Enter your bio"
            rows={4}
            className="w-full px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D] resize-vertical"
          />
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div>
              <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                Degree
              </label>
              <input
                type="text"
                value={formData.degree || ''}
                onChange={(e) => handleInputChange('degree', e.target.value)}
                placeholder="Enter your degree"
                className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
              />
            </div>

            <div>
              <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                Topics They Teach
              </label>
              <div className="relative min-h-[48px] border border-[#A8A8A8] rounded-lg bg-white shadow-[0px_1px_2px_0px_#0A0D120D] focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
                <div className="flex flex-wrap items-center gap-2 p-2">
                  {formData.subjects?.map((subject, index) => (
                    <div
                      key={index}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded text-xs"
                    >
                      <span>{subject}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSubject(index)}
                        className="hover:text-green-900"
                      >
                        <FiX className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <input
                    type="text"
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                    onKeyDown={handleAddSubject}
                    placeholder={formData.subjects?.length === 0 ? "Type subject and press Enter" : "Add another subject..."}
                    className="flex-1 min-w-[120px] px-2 py-1 outline-none font-inter font-normal text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                Hourly Rate ($)
              </label>
              <input
                type="number"
                value={formData.hourlyRate || ''}
                onChange={(e) => handleInputChange('hourlyRate', parseFloat(e.target.value) || 0)}
                placeholder="Enter hourly rate"
                className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div>
              <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                Top 5 Colleges Where They Have Placed Students
              </label>
              <div className="relative min-h-[48px] border border-[#A8A8A8] rounded-lg bg-white shadow-[0px_1px_2px_0px_#0A0D120D] focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
                <div className="flex flex-wrap items-center gap-2 p-2">
                  {formData.topPlacedColleges?.map((college, index) => (
                    <div
                      key={index}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs"
                    >
                      <span>{college}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCollege(index)}
                        className="hover:text-blue-900"
                      >
                        <FiX className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <input
                    type="text"
                    value={collegeInput}
                    onChange={(e) => setCollegeInput(e.target.value)}
                    onKeyDown={handleAddCollege}
                    placeholder={formData.topPlacedColleges?.length === 0 ? "Type college name and press Enter" : "Add another college..."}
                    disabled={formData.topPlacedColleges && formData.topPlacedColleges.length >= 5}
                    className="flex-1 min-w-[120px] px-2 py-1 outline-none font-inter font-normal text-sm disabled:opacity-50"
                  />
                  {formData.topPlacedColleges && formData.topPlacedColleges.length >= 5 && (
                    <span className="text-xs text-gray-500 ml-2">Maximum 5 colleges reached</span>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                Certifications and Awards
              </label>
              <div className="relative min-h-[48px] border border-[#A8A8A8] rounded-lg bg-white shadow-[0px_1px_2px_0px_#0A0D120D] focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
                <div className="flex flex-wrap items-center gap-2 p-2">
                  {formData.certificationsAwards?.map((certification, index) => (
                    <div
                      key={index}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs"
                    >
                      <span>{certification}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCertification(index)}
                        className="hover:text-purple-900"
                      >
                        <FiX className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <input
                    type="text"
                    value={certificationInput}
                    onChange={(e) => setCertificationInput(e.target.value)}
                    onKeyDown={handleAddCertification}
                    placeholder={formData.certificationsAwards?.length === 0 ? "Type certification and press Enter" : "Add another certification..."}
                    className="flex-1 min-w-[120px] px-2 py-1 outline-none font-inter font-normal text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
                Specialized Counseling Service
              </label>
              <div className="relative min-h-[48px] border border-[#A8A8A8] rounded-lg bg-white shadow-[0px_1px_2px_0px_#0A0D120D] focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
                <div className="flex flex-wrap items-center gap-2 p-2">
                  {formData.specializedServices?.map((service, index) => (
                    <div
                      key={index}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs"
                    >
                      <span>{service}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveService(index)}
                        className="hover:text-orange-900"
                      >
                        <FiX className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <input
                    type="text"
                    value={serviceInput}
                    onChange={(e) => setServiceInput(e.target.value)}
                    onKeyDown={handleAddService}
                    placeholder={formData.specializedServices?.length === 0 ? "Type service and press Enter" : "Add another service..."}
                    className="flex-1 min-w-[120px] px-2 py-1 outline-none font-inter font-normal text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-4">
          <button 
            type="submit"
            disabled={loading}
            className="w-[143px] h-[43px] px-8 py-3 bg-[#5B7C99] text-white rounded font-inter font-normal text-sm hover:bg-[#4A6B8A] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-[0px_4px_4px_0px_#00000040]"
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default AcademicInformation