import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-6xl mx-auto px-4 py-3">
            <div className="flex items-center gap-6">
              <Link to="/" className="text-xl font-bold text-orange-600">
                Reddit Clone
              </Link>
              <div className="flex gap-4">
                <Link to="/" className="text-gray-700 hover:text-gray-900">
                  Home
                </Link>
                <Link to="/login" className="text-gray-700 hover:text-gray-900">
                  Login
                </Link>
                <Link to="/register" className="text-gray-700 hover:text-gray-900">
                  Register
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-6xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/topic/:topicId" element={<TopicPage />} />
            <Route path="/post/:postId" element={<PostPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

function HomePage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Topics</h1>
      <p className="text-gray-600">
        Start building your Reddit clone! The backend API is ready at /api/*
      </p>
    </div>
  )
}

function LoginPage() {
  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-3xl font-bold mb-6">Login</h1>
      <p className="text-gray-600">Build your login form here</p>
    </div>
  )
}

function RegisterPage() {
  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-3xl font-bold mb-6">Register</h1>
      <p className="text-gray-600">Build your registration form here</p>
    </div>
  )
}

function TopicPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Topic Details</h1>
      <p className="text-gray-600">Build your topic view here</p>
    </div>
  )
}

function PostPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Post Details</h1>
      <p className="text-gray-600">Build your post view with comments here</p>
    </div>
  )
}

export default App
