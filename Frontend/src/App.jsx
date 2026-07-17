import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider, CssBaseline } from "@mui/material";
import theme from './styles/theme'
import { AuthProvider } from './context/AuthContext'
import { RecordsProvider } from './context/RecordsContext'
import { ProtectedRoute, PublicRoute } from './routes'

import DashboardLayout from './layouts/DashboardLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard/index'
import Records from './pages/Dashboard/Records'
import AddRecord from './pages/AddRecord'
import EditRecord from './pages/EditRecord'
import ViewRecord from './pages/ViewRecord'
import NotFound from './pages/NotFound'

export default function App() {
  return (
  <>

    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <RecordsProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Route */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />

              {/* Protected Routes */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="records" element={<Records />} />
                <Route path="records/add" element={<AddRecord />} />
                <Route path="records/:id" element={<ViewRecord />} />
                <Route path="records/:id/edit" element={<EditRecord />} />
              </Route>

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </RecordsProvider>
      </AuthProvider>
    </ThemeProvider>
    </>
  )
}