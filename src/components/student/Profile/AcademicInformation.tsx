// src/components/AcademicInformation.tsx
import React, { useState, useEffect } from 'react'
import { FiChevronDown, FiX } from 'react-icons/fi'
import { useAcademic } from '../hooks/useAcademic';
import { showErrorToast, showSuccessToast } from '../../../utils/toastConfig';
import { ToastContainer } from 'react-toastify';

const AcademicInformation = () => {
  const { updateAcademic, fetchAcademicData, academicData, loading, error } = useAcademic();
  
  // Form state - initialize with empty values
  const [gradeLevel, setGradeLevel] = useState('')
  const [gpa, setGpa] = useState('')
  const [apIbCourses, setApIbCourses] = useState('')
  const [colleges, setColleges] = useState<string[]>([])
  const [currentHighSchool, setCurrentHighSchool] = useState('')
  const [satActScores, setSatActScores] = useState('')
  const [activities, setActivities] = useState<string[]>([])
  const [intendedMajor, setIntendedMajor] = useState('')
  
  const [collegeInput, setCollegeInput] = useState('')
  const [activityInput, setActivityInput] = useState('')

  // Pre-fill form when academicData is available
  useEffect(() => {
    if (academicData) {
      console.log('Pre-filling form with data:', academicData);
      
      setGradeLevel(academicData.gradeLevel || '');
      setGpa(academicData.gpa?.toString() || '');
      
      // Convert array to comma-separated string for AP/IB courses
      if (academicData.apIbCourses && Array.isArray(academicData.apIbCourses)) {
        setApIbCourses(academicData.apIbCourses.join(', '));
      } else {
        setApIbCourses('');
      }
      
      setColleges(academicData.colleges || []);
      setCurrentHighSchool(academicData.currentHighSchool || '');
      setSatActScores(academicData.satActScores || '');
      setActivities(academicData.extracurricularActivities || []);
      setIntendedMajor(academicData.intendedMajor || '');
    }
  }, [academicData]);

  const handleAddCollege = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && collegeInput.trim() && colleges.length < 3) {
      e.preventDefault()
      setColleges([...colleges, collegeInput.trim()])
      setCollegeInput('')
    }
  }

  const handleRemoveCollege = (index: number) => {
    setColleges(colleges.filter((_, i) => i !== index))
  }

  const handleAddActivity = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && activityInput.trim()) {
      e.preventDefault()
      setActivities([...activities, activityInput.trim()])
      setActivityInput('')
    }
  }

  const handleRemoveActivity = (index: number) => {
    setActivities(activities.filter((_, i) => i !== index))
  }

  const handleApIbChange = (value: string) => {
    setApIbCourses(value);
  }

const handleSave = async () => {
  try {
    // Convert AP/IB courses string to array
    const apIbCoursesArray = apIbCourses
      .split(',')
      .map(course => course.trim())
      .filter(course => course.length > 0);

    const gpaValue = gpa && gpa.trim() !== '' ? parseFloat(gpa) : undefined;

    // console.log('All form data being sent:', {
    //   gradeLevel: gradeLevel || undefined,
    //   gpa: gpaValue,
    //   apIbCourses: apIbCoursesArray.length > 0 ? apIbCoursesArray : undefined,
    //   colleges: colleges.length > 0 ? colleges : undefined,
    //   currentHighSchool: currentHighSchool || undefined,
    //   satActScores: satActScores || undefined,
    //   extracurricularActivities: activities.length > 0 ? activities : undefined,
    //   intendedMajor: intendedMajor || undefined
    // });

    await updateAcademic({
      gradeLevel: gradeLevel || undefined,
      gpa: gpaValue,
      apIbCourses: apIbCoursesArray.length > 0 ? apIbCoursesArray : undefined,
      colleges: colleges.length > 0 ? colleges : undefined,
      currentHighSchool: currentHighSchool || undefined,
      satActScores: satActScores || undefined,
      extracurricularActivities: activities.length > 0 ? activities : undefined,
      intendedMajor: intendedMajor || undefined
    });
    showSuccessToast('Academic information updated successfully!');
  } catch (err: any) {
    showErrorToast(err.message || 'Failed to update academic information');
  }
}


  return (
    <div className="space-y-6">
      <ToastContainer />
      
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Academic Information</h2>
     
      </div>

    
      {loading && !academicData && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-blue-700 text-sm">Loading academic information...</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Grade Level
            </label>
            <div className="relative">
              <select 
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm appearance-none bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
              >
                <option value="">Select</option>
                <option value="9">Grade 9</option>
                <option value="10">Grade 10</option>
                <option value="11">Grade 11</option>
                <option value="12">Grade 12</option>
              </select>
              <FiChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              GPA (Unweighted or Weighted)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="5"
              value={gpa}
              onChange={(e) => setGpa(e.target.value)}
              placeholder="e.g., 3.75"
              className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
            />
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              AP/IB Courses Taken
            </label>
            <input
              type="text"
              value={apIbCourses}
              onChange={(e) => handleApIbChange(e.target.value)}
              placeholder="e.g., AP Calculus, IB Physics (comma separated)"
              className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
            />
            <p className="text-xs text-gray-500 mt-1">Enter courses separated by commas</p>
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Top 3 Colleges
            </label>
            <div className="relative min-h-[48px] border border-[#A8A8A8] rounded-lg bg-white shadow-[0px_1px_2px_0px_#0A0D120D] focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
              <div className="flex flex-wrap items-center gap-2 p-2">
                {colleges.map((college, index) => (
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
                  placeholder={colleges.length >= 3 ? "Maximum 3 colleges reached" : colleges.length === 0 ? "Type college name and press Enter" : "Add another college..."}
                  disabled={colleges.length >= 3}
                  className="flex-1 min-w-[120px] px-2 py-1 outline-none font-inter font-normal text-sm disabled:bg-transparent disabled:cursor-not-allowed"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Current High School
            </label>
            <input
              type="text"
              value={currentHighSchool}
              onChange={(e) => setCurrentHighSchool(e.target.value)}
              placeholder="Enter name"
              className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
            />
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              SAT/ACT Scores (if available)
            </label>
            <input
              type="text"
              value={satActScores}
              onChange={(e) => setSatActScores(e.target.value)}
              placeholder="If applicable"
              className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
            />
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Extracurricular Activities
            </label>
            <div className="relative min-h-[48px] border border-[#A8A8A8] rounded-lg bg-white shadow-[0px_1px_2px_0px_#0A0D120D] focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
              <div className="flex flex-wrap items-center gap-2 p-2">
                {activities.map((activity, index) => (
                  <div
                    key={index}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded text-xs"
                  >
                    <span>{activity}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveActivity(index)}
                      className="hover:text-green-900"
                    >
                      <FiX className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <input
                  type="text"
                  value={activityInput}
                  onChange={(e) => setActivityInput(e.target.value)}
                  onKeyDown={handleAddActivity}
                  placeholder={activities.length === 0 ? "Type activity and press Enter" : "Add another activity..."}
                  className="flex-1 min-w-[120px] px-2 py-1 outline-none font-inter font-normal text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block font-inter font-normal text-xs leading-none text-black mb-2">
              Intended Major
            </label>
            <input
              type="text"
              value={intendedMajor}
              onChange={(e) => setIntendedMajor(e.target.value)}
              placeholder="Academic Interests"
              className="w-full h-12 px-4 py-3 border border-[#A8A8A8] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-inter font-normal text-sm bg-white shadow-[0px_1px_2px_0px_#0A0D120D]"
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-4">
        <button 
          onClick={handleSave}
          disabled={loading}
          className={`w-[143px] h-[43px] px-8 py-3 text-white rounded font-inter font-normal text-sm transition-colors shadow-[0px_4px_4px_0px_#00000040] flex items-center justify-center ${
            loading 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-[#5B7C99] hover:bg-[#4A6B8A]'
          }`}
        >
          {loading ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving...
            </>
          ) : (
            'Save'
          )}
        </button>
      </div>
    </div>
  )
}

export default AcademicInformation