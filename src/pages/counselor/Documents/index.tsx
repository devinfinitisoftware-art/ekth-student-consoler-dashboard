import Navbar from "../../../components/navbar"
import DocumentInfoCards from "../../../components/counselor/Documents/DocumentInfoCards"
import CounselorsRequest from "../../../components/counselor/Documents/CounselorsRequest"

const DocumentsPage = () => {
  return (
    <div className="flex flex-col max-w-7xl">
      <Navbar title="Documents" />
      <div className="bg-gray-50 min-h-screen">
        {/* Info Cards Row */}
        <DocumentInfoCards />
        
        {/* Counselors Request Section */}
        <CounselorsRequest />
      </div>
    </div>
  )
}

export default DocumentsPage
