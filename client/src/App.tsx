import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";

import Register from "./auth/Register";
import Login from "./auth/Login";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Home from "./pages/Home";
import UserDashboard from "./pages/UserDashboard";
import CreatePost from "./components/post/CreatePost";
import ProtectedRoute from "./auth/ProtectedRoute";
import UserFeed from "./pages/UserFeed";
import ExploreProjects from "./pages/ExploreProjects";
import FindDevelopers from "./pages/FindDevelopers";
import MyProfile from "./pages/MyProfile";
import Settings from "./pages/Settings";
import Notifications from "./pages/Notifications";
import UserProfile from "./pages/UserProfile";

function App() {
const CreatePostPage = () => {
  const navigate = useNavigate();

  return (
    <CreatePost onClose={() => navigate(-1)} />
  );
};
  return (
    <BrowserRouter>
      <ToastContainer />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route element={<ProtectedRoute/>}>
        <Route path="/userDashboard" element={<UserDashboard />}>
          <Route index element={<Navigate to="feed" replace />} />
    <Route path="feed" element={<UserFeed />} />
          <Route path="createPost" element={<CreatePostPage />} />
          <Route path="exploreProjects" element={<ExploreProjects />} />
          <Route path="findDevelopers" element={<FindDevelopers />} />
          <Route path="myProfile" element={<MyProfile />} />
          <Route path="profile/:userId" element={<UserProfile />} />
          <Route path="settings" element={<Settings />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>
        </Route>
        <Route path="/register" element={<Register />} />

        <Route path="/login" element={<Login />} />
      
      </Routes>
    </BrowserRouter>
  );
}

export default App;
