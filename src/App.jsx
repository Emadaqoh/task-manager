import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Tasks from "./pages/Tasks";
import Navbar from "./pages/Navbar";
import EditTask from "./pages/EditTask";
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/tasks" element={<Tasks />} /> 
          <Route path="/Navbar" element={<Navbar />} /> 
          <Route path="/tasks/edit/:taskId" element={<EditTask />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
