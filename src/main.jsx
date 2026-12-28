import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createHashRouter, RouterProvider } from 'react-router-dom';
import App from './App';
import Home from './pages/Home';
import Project from './pages/Project';
import NotFound from './pages/NotFound';

import './index.css';
import './opening.css';

const router = createHashRouter([
  {
    element: <App />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/work/:slug', element: <Project /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
