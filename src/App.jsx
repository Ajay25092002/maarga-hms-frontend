import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./Pages/Login";
import ForgotPassword from "./Pages/ForgotPassword";
import Dashboard from "./Pages/Dashboard";
import DashboardGate from "./Pages/DashboardGate";

import PatientRegistration from "./Pages/PatientRegistration";
import Patients from "./Pages/Patients";
import EditPatient from "./Pages/EditPatient";
import PatientDetails from "./Pages/PatientDetails";

import OPBills from "./Pages/OPBills";
import CreateOPBill from "./Pages/CreateOPBill";
import OPBillDetails from "./Pages/OPBillDetails";
import EditOPBill from "./Pages/EditOPBill";

import IPBills from "./Pages/IPBills";
import NurseServices from "./Pages/NurseServices";
import NurseBillDetails from "./Pages/NurseBillDetails";
import NurseEditIPBill from "./Pages/NurseEditIPBill";
import CreateIPBill from "./Pages/CreateIPBill";
import IPBillDetails from "./Pages/IPBillDetails";
import EditIPBill from "./Pages/EditIPBill";

import Payments from "./Pages/Payments";
import CreatePayment from "./Pages/CreatePayment";
import ReceiptDetails from "./Pages/ReceiptDetails";

import Roles from "./Pages/Roles";
import CreateRole from "./Pages/CreateRole";
import EditRole from "./Pages/EditRole";
import RoleDetails from "./Pages/RoleDetails";

import Users from "./Pages/Users";
import CreateUser from "./Pages/CreateUser";
import EditUser from "./Pages/EditUser";
import UserDetails from "./Pages/UserDetails";

import PricingManagement from "./Pages/PricingManagement";

import ProtectedRoute from "./Components/Common/ProtectedRoute";
import AccessDenied from "./Pages/AccessDenied";

import PaymentRefunds from "./Pages/PaymentRefunds";
import RecordPaymentRefund from "./Pages/RecordPaymentRefund";
import RecordAdvanceRefund from "./Pages/RecordAdvanceRefund";
import AdvanceRefunds from "./Pages/AdvanceRefunds";
import AdvanceRefundDetails from "./Pages/AdvanceRefundDetails";
import RefundDetails from "./Pages/RefundDetails";
import Reports from "./Pages/Reports";
import BillHistory from "./Pages/BillHistory";
import Advances from "./Pages/Advances";
import RecordAdvance from "./Pages/RecordAdvance";
import AdvanceDetails from "./Pages/AdvanceDetails";

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/403" element={<AccessDenied />} />

      {/* Dashboard */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardGate />
          </ProtectedRoute>
        }
      />

      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <DashboardGate />
          </ProtectedRoute>
        }
      />

      {/* Patient management */}
      <Route
        path="/patients"
        element={
          <ProtectedRoute permission="patients.view">
            <Patients />
          </ProtectedRoute>
        }
      />

      <Route
        path="/patients/:patientId"
        element={
          <ProtectedRoute permission="patients.view">
            <PatientDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/patients/new"
        element={
          <ProtectedRoute permission="patients.create">
            <PatientRegistration />
          </ProtectedRoute>
        }
      />

      <Route
        path="/patients/:patientId/edit"
        element={
          <ProtectedRoute permission="patients.edit">
            <EditPatient />
          </ProtectedRoute>
        }
      />

      {/* Bill history and audit trail */}
      <Route
        path="/bill-history"
        element={
          <ProtectedRoute permission="bills.history.view">
            <BillHistory />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bill-history/:billId"
        element={
          <ProtectedRoute permission="bills.history.view">
            <BillHistory />
          </ProtectedRoute>
        }
      />

      {/* OP Billing */}
      <Route
        path="/op-billing"
        element={
          <ProtectedRoute permission="bills.op.view">
            <OPBills />
          </ProtectedRoute>
        }
      />

      <Route
        path="/op-billing/new"
        element={
          <ProtectedRoute permission="bills.op.create">
            <CreateOPBill />
          </ProtectedRoute>
        }
      />

      <Route
        path="/op-billing/:billId"
        element={
          <ProtectedRoute permission="bills.op.view">
            <OPBillDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/op-billing/:billId/edit"
        element={
          <ProtectedRoute permission="bills.op.edit">
            <EditOPBill />
          </ProtectedRoute>
        }
      />

      {/* IP Billing */}
      <Route
        path="/ip-billing"
        element={
          <ProtectedRoute permission="bills.ip.view">
            <IPBills />
          </ProtectedRoute>
        }
      />

      <Route
        path="/ip-billing/new"
        element={
          <ProtectedRoute permission="bills.ip.create">
            <CreateIPBill />
          </ProtectedRoute>
        }
      />

      <Route
        path="/ip-billing/:billId"
        element={
          <ProtectedRoute permission="bills.ip.view">
            <IPBillDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/ip-billing/:billId/edit"
        element={
          <ProtectedRoute permission="bills.ip.edit">
            <EditIPBill />
          </ProtectedRoute>
        }
      />

      {/* Nurse module reuses the IP-billing list pattern with a restricted add-services editor. */}
      <Route
        path="/nurse"
        element={
          <ProtectedRoute permission="nurse.view">
            <NurseServices />
          </ProtectedRoute>
        }
      />
      <Route
        path="/nurse/:billId"
        element={
          <ProtectedRoute permission="nurse.view">
            <NurseBillDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/nurse/:billId/edit"
        element={
          <ProtectedRoute permission="nurse.add_services">
            <NurseEditIPBill />
          </ProtectedRoute>
        }
      />

      {/* Payments and receipts */}
      <Route
        path="/payments"
        element={
          <ProtectedRoute permission="payments.view">
            <Payments />
          </ProtectedRoute>
        }
      />

      <Route
        path="/payments/new"
        element={
          <ProtectedRoute permission="payments.create">
            <CreatePayment />
          </ProtectedRoute>
        }
      />

      <Route
        path="/payments/receipts/:paymentId"
        element={
          <ProtectedRoute permission="payments.view">
            <ReceiptDetails />
          </ProtectedRoute>
        }
      />

      {/* Patient Advances */}
      <Route
        path="/advances"
        element={
          <ProtectedRoute permission="advances.view">
            <Advances />
          </ProtectedRoute>
        }
      />
      <Route
        path="/advances/new"
        element={
          <ProtectedRoute permission="advances.create">
            <RecordAdvance />
          </ProtectedRoute>
        }
      />
      <Route
        path="/advances/:advanceId"
        element={
          <ProtectedRoute permission="advances.view">
            <AdvanceDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/advance-refunds"
        element={
          <ProtectedRoute permission="advances.refunds.view">
            <AdvanceRefunds />
          </ProtectedRoute>
        }
      />
      <Route
        path="/advance-refunds/new"
        element={
          <ProtectedRoute permission="advances.refunds.create">
            <RecordAdvanceRefund />
          </ProtectedRoute>
        }
      />
      <Route
        path="/advance-refunds/:transactionId"
        element={
          <ProtectedRoute permission="advances.refunds.view">
            <AdvanceRefundDetails />
          </ProtectedRoute>
        }
      />

      {/* Pricing Management */}
      <Route
        path="/settings/pricing"
        element={
          <ProtectedRoute permission="pricing.view">
            <PricingManagement />
          </ProtectedRoute>
        }
      />

      {/* Reports */}
      <Route
        path="/reports"
        element={
          <ProtectedRoute permission="reports.view">
            <Reports />
          </ProtectedRoute>
        }
      />

      {/* Payment Refunds */}
      <Route
        path="/payment-refunds"
        element={
          <ProtectedRoute permission="refunds.view">
            <PaymentRefunds />
          </ProtectedRoute>
        }
      />

      <Route
        path="/advance-refunds"
        element={
          <ProtectedRoute permission="advances.refunds.view">
            <AdvanceRefunds />
          </ProtectedRoute>
        }
      />
      <Route
        path="/advance-refunds/new"
        element={
          <ProtectedRoute permission="advances.refunds.create">
            <RecordAdvanceRefund />
          </ProtectedRoute>
        }
      />
      <Route
        path="/advance-refunds/:transactionId"
        element={
          <ProtectedRoute permission="advances.refunds.view">
            <AdvanceRefundDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/payment-refunds/new"
        element={
          <ProtectedRoute permission="refunds.create">
            <RecordPaymentRefund />
          </ProtectedRoute>
        }
      />

      <Route
        path="/payment-refunds/:refundId"
        element={
          <ProtectedRoute permission="refunds.view">
            <RefundDetails />
          </ProtectedRoute>
        }
      />

      {/* Roles */}
      <Route
        path="/settings/roles"
        element={
          <ProtectedRoute permission="roles.view">
            <Roles />
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings/roles/create"
        element={
          <ProtectedRoute permission="roles.create">
            <CreateRole />
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings/roles/:roleId/edit"
        element={
          <ProtectedRoute permission="roles.edit">
            <EditRole />
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings/roles/:roleId"
        element={
          <ProtectedRoute permission="roles.view">
            <RoleDetails />
          </ProtectedRoute>
        }
      />

      {/* Users */}
      <Route
        path="/settings/users"
        element={
          <ProtectedRoute permission="users.view">
            <Users />
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings/users/create"
        element={
          <ProtectedRoute permission="users.create">
            <CreateUser />
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings/users/:userId/edit"
        element={
          <ProtectedRoute permission="users.edit">
            <EditUser />
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings/users/:userId"
        element={
          <ProtectedRoute permission="users.view">
            <UserDetails />
          </ProtectedRoute>
        }
      />

      {/* Unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
