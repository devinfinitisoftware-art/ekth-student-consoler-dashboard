import React, { useState, useEffect } from 'react'
import { FiUpload, FiX, FiFile, FiCheck, FiLoader, FiExternalLink } from 'react-icons/fi'
import { useVerification } from '../hooks/useVerification'
import { showErrorToast } from '../../../utils/toastConfig';
import { ToastContainer } from 'react-toastify';

// Mock function - in reality, you'll get this URL from your file upload process
// This could be from Cloudinary, AWS S3 upload, or your own file upload service
const getFileUploadUrl = async (file: File): Promise<{ url: string; name: string }> => {
  // This is where you would integrate your actual file upload
  // For now, we'll mock it with a placeholder
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        url: `https://example.com/uploads/${file.name}-${Date.now()}`,
        name: file.name
      });
    }, 1000);
  });
};

const UploadDocuments = () => {
  const [dragActive, setDragActive] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [verificationData, setVerificationData] = useState<any>(null)
  
  const { 
    loading, 
    getMyVerification, 
    addVerificationDoc, 
    removeVerificationDoc, 
    submitVerification 
  } = useVerification()

  // Load verification data on component mount
  useEffect(() => {
    loadVerificationData()
  }, [])

  const loadVerificationData = async () => {
    const data = await getMyVerification()
    if (data) {
      setVerificationData(data)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFiles(e.dataTransfer.files)
    }
  }

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      await handleFiles(e.target.files)
    }
  }

  const handleFiles = async (files: FileList) => {
    setUploading(true)
    
    try {
      for (const file of Array.from(files)) {
        // First upload the file to your storage service (Cloudinary, S3, etc.)
        const uploadResult = await getFileUploadUrl(file)
        
        // Then add the document to verification using the API
        const doc = {
          kind: 'license', // You can determine this based on file type or let user select
          name: uploadResult.name,
          url: uploadResult.url
        }
        
        await addVerificationDoc(doc)
      }
      
      // Refresh verification data to show new documents
      await loadVerificationData()
    } catch (error) {
      showErrorToast('Failed to upload files')
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveDoc = async (url: string) => {
    await removeVerificationDoc(url)
    await loadVerificationData()
  }

  const handleSubmitVerification = async () => {
    const result = await submitVerification()
    if (result) {
      await loadVerificationData()
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const requiredDocuments = [
    { name: 'Counseling License/Certification', required: true, key: 'license' },
  ]

  // Check if required documents are uploaded
  const isDocumentUploaded = (docKey: string) => {
    return verificationData?.verification?.docs?.some((doc: any) => 
      doc.kind === docKey || doc.name.toLowerCase().includes(docKey.toLowerCase())
    )
  }

  const canSubmit = verificationData?.verification?.docs?.length > 0

  return (
    <div className="space-y-6">
      <ToastContainer/>
      {/* Verification Status */}
      {verificationData && (
        <div className={`p-4 rounded-lg ${
          verificationData.verification.status === 'approved' ? 'bg-green-50' :
          verificationData.verification.status === 'rejected' ? 'bg-red-50' :
          verificationData.verification.status === 'pending' ? 'bg-blue-50' :
          'bg-gray-50'
        }`}>
          <h3 className="font-inter font-medium text-lg text-black mb-2">
            Verification Status: <span className="capitalize">{verificationData.verification.status}</span>
          </h3>
          {verificationData.verification.status === 'pending' && (
            <p className="text-sm text-blue-600">
              Your verification is under review. We'll notify you once it's complete.
            </p>
          )}
          {verificationData.verification.status === 'approved' && (
            <p className="text-sm text-green-600">
              Your verification has been approved! You can now start accepting counseling sessions.
            </p>
          )}
          {verificationData.verification.status === 'rejected' && verificationData.verification.reason && (
            <p className="text-sm text-red-600">
              Your verification was rejected. Reason: {verificationData.verification.reason}
            </p>
          )}
        </div>
      )}

      {/* Required Documents List */}
      <div>
        <h3 className="font-inter font-medium text-lg text-black mb-4">
          Verification Documents
        </h3>
        <p className="font-inter text-sm text-gray-600 mb-4">
          Please upload the following documents to verify your credentials as a qualified counselor.
        </p>
        <div className="space-y-3">
          {requiredDocuments.map((doc, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <FiFile className="w-5 h-5 text-gray-600" />
                <span className="font-inter text-sm text-gray-700">{doc.name}</span>
                {doc.required && (
                  <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">
                    Required
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {isDocumentUploaded(doc.key) ? (
                  <div className="flex items-center gap-1 text-green-600">
                    <FiCheck className="w-4 h-4" />
                    <span className="text-xs">Uploaded</span>
                  </div>
                ) : (
                  <span className="text-xs text-gray-500">Not uploaded</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upload Area */}
      <div>
        <h3 className="font-inter font-medium text-lg text-black mb-4">
          Upload Documents
        </h3>
        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive
              ? 'border-blue-400 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          } ${(loading || uploading) ? 'opacity-50 cursor-not-allowed' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            onChange={handleChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={loading || uploading}
          />
          <div className="space-y-4">
            <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
              {(loading || uploading) ? (
                <FiLoader className="w-6 h-6 text-gray-600 animate-spin" />
              ) : (
                <FiUpload className="w-6 h-6 text-gray-600" />
              )}
            </div>
            <div>
              <p className="font-inter font-medium text-gray-900 mb-1">
                {(loading || uploading) ? 'Uploading...' : 'Drop files here or click to browse'}
              </p>
              <p className="font-inter text-sm text-gray-500">
                Supports PDF, DOC, DOCX, JPG, PNG (Max 10MB per file)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Uploaded Documents List from API */}
      {verificationData?.verification?.docs && verificationData.verification.docs.length > 0 && (
        <div>
          <h3 className="font-inter font-medium text-lg text-black mb-4">
            Uploaded Documents ({verificationData.verification.docs.length})
          </h3>
          <div className="space-y-3">
            {verificationData.verification.docs.map((doc: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <FiFile className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-inter text-sm font-medium text-gray-900">{doc.name}</p>
                    <p className="font-inter text-xs text-gray-500 capitalize">{doc.status}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a 
                    href={doc.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
                  >
                    <FiExternalLink className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => handleRemoveDoc(doc.url)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    disabled={loading}
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submit Button */}
      <div className="flex justify-end pt-4">
        <button 
          onClick={handleSubmitVerification}
          disabled={loading || !canSubmit}
          className=" px-8 py-3 bg-[#5B7C99] text-white rounded font-inter font-normal text-sm hover:bg-[#4A6B8A] transition-colors shadow-[0px_4px_4px_0px_#00000040] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Submitting...' : 'Submit for Review'}
        </button>
      </div>
    </div>
  )
}

export default UploadDocuments