import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Gabarito nos títulos e botões; Source Sans 3 no texto e nos dados.
import '@fontsource-variable/gabarito'
import '@fontsource-variable/source-sans-3'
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
