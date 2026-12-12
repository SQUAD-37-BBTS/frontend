import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Substituta da Calibri em aparelhos sem a fonte (Linux, celulares).
import '@fontsource/carlito/400.css'
import '@fontsource/carlito/700.css'
import './index.css'
import { RouterProvider } from "react-router/dom"
import { Avisos } from "./components/common/Avisos"
import { AuthProvider } from "./contexts/AuthContext"
import { router } from "./router"

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
      <Avisos />
    </AuthProvider>
  </StrictMode>,
)
