import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import HomePage from "@/pages/HomePage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import PostFeed from "@/pages/PostFeed";
import PostDetail from "@/pages/PostDetail";
import AddPost from "@/pages/AddPost";
import UpdatePost from "@/pages/UpdatePost";
import UserProfile from "@/pages/UserProfile";
import PublicUserProfile from "@/pages/PublicUserProfile";
import { UploadProfileImage, UploadCoverImage, UpdateProfilePage } from "@/pages/SettingsPages";
import SchedulePost from "@/pages/SchedulePost";
import VerifyAccount from "@/pages/VerifyAccount";

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-background text-foreground">
            <Navbar />
            <main>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

                {/* Protected Routes */}
                <Route path="/posts" element={<ProtectedRoute><PostFeed /></ProtectedRoute>} />
                <Route path="/posts/:postId" element={<ProtectedRoute><PostDetail /></ProtectedRoute>} />
                <Route path="/posts/:postId/update" element={<ProtectedRoute><UpdatePost /></ProtectedRoute>} />
                <Route path="/add-post" element={<ProtectedRoute><AddPost /></ProtectedRoute>} />
                <Route path="/posts/schedule/:postId" element={<ProtectedRoute><SchedulePost /></ProtectedRoute>} />
                <Route path="/user-profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
                <Route path="/user-public-profile/:userId" element={<ProtectedRoute><PublicUserProfile /></ProtectedRoute>} />
                <Route path="/upload-profile-image" element={<ProtectedRoute><UploadProfileImage /></ProtectedRoute>} />
                <Route path="/upload-cover-image" element={<ProtectedRoute><UploadCoverImage /></ProtectedRoute>} />
                <Route path="/update-profile" element={<ProtectedRoute><UpdateProfilePage /></ProtectedRoute>} />
                <Route path="/verify-account/:token" element={<ProtectedRoute><VerifyAccount /></ProtectedRoute>} />
              </Routes>
            </main>
            <Toaster position="bottom-right" />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
