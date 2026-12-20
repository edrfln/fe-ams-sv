import { Navigate, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { EditArticlePage } from './pages/EditArticlePage'
import { NewArticlePage } from './pages/NewArticlePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PostsPage } from './pages/PostsPage'
import { PreviewPage } from './pages/PreviewPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/posts" replace />} />
        <Route path="posts" element={<PostsPage />} />
        <Route path="posts/new" element={<NewArticlePage />} />
        <Route path="posts/:id/edit" element={<EditArticlePage />} />
        <Route path="preview" element={<PreviewPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
