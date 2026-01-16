import Navbar from "../../../components/navbar"
import PaymentHistory from "../../../components/counselor/Billing/PaymentHistory"

const BillingPage = () => {
  return (
    <div className="flex flex-col max-w-7xl">
      <Navbar title="Billing & Payments" />
      <div className="bg-gray-50 min-h-screen">
        {/* Payment History Section */}
        <PaymentHistory />
      </div>
    </div>
  )
}

export default BillingPage
