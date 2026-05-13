import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout/Layout';
import Home from './pages/Home/Home';
import LoginPage from './pages/Login/LoginPage';
import ResourceList from './pages/Resource/ResourceList';
import ResourceView from './pages/Resource/ResourceView';
import ResourceForm from './pages/Resource/ResourceForm';
import UserView from './pages/User/UserView';
import UserForm from './pages/User/UserForm';
import './styles/global.scss';

/**
 * Корневой компонент приложения.
 *
 * Маршруты:
 *   /                     → Home
 *   /login                → (пустая страница, управляется Layout)
 *   /:resource            → ResourceList  (посты, комментарии, альбомы, картинки, задания, пользователи)
 *   /:resource/create     → ResourceForm  (создание, кроме пользователей)
 *   /:resource/:id        → ResourceView  (просмотр, кроме пользователей)
 *   /:resource/:id/edit   → ResourceForm  (редактирование, кроме пользователей)
 *
 *   /users                → ResourceList  (единый компонент списка)
 *   /users/create         → UserForm
 *   /users/:id            → UserView      (специализированный просмотр)
 *   /users/:id/edit       → UserForm      (специализированная форма с Адрес + Компания)
 *
 * Порядок маршрутов важен: специфичные (/users/*) идут перед (:resource/*).
 */
export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />

            {/* Пользователи — специализированные страницы */}
            <Route path="/users" element={<ResourceList resource="users" />} />
            <Route path="/users/create" element={<UserForm mode="create" />} />
            <Route path="/users/:id" element={<UserView />} />
            <Route path="/users/:id/edit" element={<UserForm mode="edit" />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/users" element={<ResourceList resource="users" />} />
          
            <Route path="/:resource" element={<ResourceList />} />
            <Route path="/:resource/create" element={<ResourceForm />} />
            <Route path="/:resource/:id" element={<ResourceView />} />
            <Route path="/:resource/:id/edit" element={<ResourceForm />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
