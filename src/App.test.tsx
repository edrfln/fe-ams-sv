import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { fakeApi, makeArticle } from './test/fakeApi'
import { renderApp } from './test/renderApp'

const VALID = { title: 'A title that is long enough', content: 'c'.repeat(200), category: 'Tech' }

async function fillForm(user: ReturnType<typeof renderApp>, values = VALID) {
  for (const [label, value] of [
    ['Title', values.title],
    ['Content', values.content],
    ['Category', values.category],
  ]) {
    await user.clear(screen.getByLabelText(label))
    await user.click(screen.getByLabelText(label))
    await user.paste(value)
  }
}

test('each tab lists the articles with its status', async () => {
  fakeApi([makeArticle(1), makeArticle(2, 'draft'), makeArticle(3, 'thrash')])
  const user = renderApp('/posts')
  expect(await screen.findByRole('cell', { name: /^Article number 1 / })).toBeVisible()
  expect(screen.queryByText(/number 2 /)).not.toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'Drafts 1' }))
  expect(await screen.findByRole('cell', { name: /^Article number 2 / })).toBeVisible()
  expect(screen.queryByText(/number 1 /)).not.toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'Trashed 1' }))
  expect(await screen.findByRole('cell', { name: /^Article number 3 / })).toBeVisible()
})

test('the trash icon moves an article and keeps its content', async () => {
  const article = makeArticle(1)
  const api = fakeApi([article])
  const user = renderApp('/posts')
  await user.click(await screen.findByRole('button', { name: /Move .* to trash/ }))

  expect(await screen.findByText('Moved to trash')).toBeVisible()
  expect(await screen.findByText('No published articles yet')).toBeVisible()
  expect(api.articles()).toEqual([{ ...article, status: 'thrash' }])
})

test.each(['publish', 'draft'] as const)('undo returns a trashed article to %s', async (status) => {
  const article = makeArticle(1, status)
  const api = fakeApi([article])
  const user = renderApp(`/posts?tab=${status}`)
  await user.click(await screen.findByRole('button', { name: /Move .* to trash/ }))
  const undo = await screen.findByRole('button', { name: 'Undo' })
  expect(api.articles()[0].status).toBe('thrash')

  await user.click(screen.getByRole('link', { name: 'Preview' }))
  await user.click(undo)
  expect(await screen.findByText(/^Article is (published again|back in drafts)$/)).toBeVisible()
  expect(api.articles()).toEqual([article])
})

test('a trashed article can be restored', async () => {
  const api = fakeApi([makeArticle(1, 'thrash')])
  const user = renderApp('/posts?tab=thrash')
  await user.click(await screen.findByRole('button', { name: /Restore/ }))
  expect(await screen.findByText('Restored to drafts')).toBeVisible()
  expect(api.articles()[0].status).toBe('draft')
})

test('permanent deletion needs confirmation', async () => {
  const api = fakeApi([makeArticle(1, 'thrash')])
  const user = renderApp('/posts?tab=thrash')
  const open = async () => user.click(await screen.findByRole('button', { name: /Delete .* permanently/ }))

  await open()
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(api.articles()).toHaveLength(1)

  await open()
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete permanently' }))
  expect(await screen.findByText('Article deleted')).toBeVisible()
  expect(api.articles()).toHaveLength(0)
})

test('removing the last article on a page goes back one page', async () => {
  fakeApi(Array.from({ length: 11 }, (_, i) => makeArticle(i + 1)))
  const user = renderApp('/posts?page=2')
  await user.click(await screen.findByRole('button', { name: /Move Article number 1 .* to trash/ }))
  expect(await screen.findByText('Page 1 of 1')).toBeVisible()
  expect(screen.getAllByRole('row')).toHaveLength(11)
})

test.each([
  ['Publish', 'publish', 'Article published'],
  ['Draft', 'draft', 'Draft saved'],
])('%s creates an article with that status', async (button, status, message) => {
  const api = fakeApi()
  const user = renderApp('/posts/new')
  await fillForm(user)
  await user.click(screen.getByRole('button', { name: button }))
  expect(await screen.findByText(message)).toBeVisible()
  expect(await screen.findByRole('cell', { name: new RegExp(`^${VALID.title}`) })).toBeVisible()
  expect(api.articles()).toEqual([{ id: 1, ...VALID, status }])
})

test('an invalid form shows errors and is not sent', async () => {
  const api = fakeApi()
  const user = renderApp('/posts/new')
  await user.type(screen.getByLabelText('Title'), 'Too short')
  await user.click(screen.getByRole('button', { name: 'Publish' }))

  expect(screen.getByLabelText('Title')).toHaveAccessibleDescription('Please enter at least 20 characters')
  expect(screen.getByLabelText('Title')).toHaveFocus()
  expect(screen.getByLabelText('Content')).toHaveAccessibleDescription('This field is required')
  expect(api.fetchMock).not.toHaveBeenCalled()
})

test.each([
  ['Title', 'Too short', 'Please enter at least 20 characters'],
  ['Content', 'Too short', 'Please enter at least 200 characters'],
  ['Category', 'ab', 'Please enter at least 3 characters'],
])('%s is checked when the cursor leaves it', async (label, value, message) => {
  fakeApi()
  const user = renderApp('/posts/new')
  const input = screen.getByLabelText(label)
  await user.type(input, value)
  expect(input).toBeValid()

  await user.tab()
  expect(input).toBeInvalid()
  expect(input).toHaveAccessibleDescription(message)

  await user.type(input, 'x')
  expect(input).toBeValid()
})

test('every field has a placeholder and category has suggestions', () => {
  fakeApi()
  renderApp('/posts/new')
  for (const label of ['Title', 'Content', 'Category']) {
    expect(screen.getByLabelText(label)).toHaveAttribute('placeholder')
    expect(screen.getByLabelText(label)).toHaveValue('')
  }
  const options = screen.getByLabelText<HTMLInputElement>('Category').list?.options
  expect(Array.from(options ?? [], ({ value }) => value)).toContain('Technology')
})

test('leaving a field does not mark the others', async () => {
  fakeApi()
  const user = renderApp('/posts/new')
  await user.click(screen.getByLabelText('Title'))
  await user.tab()
  expect(screen.getByLabelText('Title')).toHaveAccessibleDescription('This field is required')
  expect(screen.getByLabelText('Content')).toBeValid()
  expect(screen.getByLabelText('Category')).toBeValid()
})

test('switching to another window does not show an error', async () => {
  fakeApi()
  const user = renderApp('/posts/new')
  const input = screen.getByLabelText('Title')
  await user.type(input, 'Too short')
  fireEvent.blur(input)
  expect(input).toHaveFocus()
  expect(input).toBeValid()
})

test('errors from the backend appear beside the field', async () => {
  const api = fakeApi()
  const user = renderApp('/posts/new')
  await fillForm(user)
  const body = { code: 'validation_failed', error: 'Some fields need your attention', fields: { category: 'Not allowed' } }
  api.fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body), { status: 422 }))
  await user.click(screen.getByRole('button', { name: 'Publish' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Some fields need your attention')
  expect(screen.getByLabelText('Category')).toHaveAccessibleDescription('Not allowed')
  expect(screen.getByLabelText('Title')).toHaveValue(VALID.title)

  await user.click(screen.getByLabelText('Title'))
  expect(screen.getByLabelText('Category')).toHaveAccessibleDescription('Not allowed')
})

test('editing starts with the saved values and updates the article', async () => {
  const article = makeArticle(1, 'draft')
  const api = fakeApi([article])
  const user = renderApp('/posts/1/edit')
  expect(await screen.findByLabelText('Title')).toHaveValue(article.title)
  expect(screen.getByLabelText('Content')).toHaveValue(article.content)
  expect(screen.getByLabelText('Category')).toHaveValue(article.category)

  await fillForm(user)
  await user.click(screen.getByRole('button', { name: 'Publish' }))
  expect(await screen.findByText('Article published')).toBeVisible()
  expect(api.articles()).toEqual([{ id: 1, ...VALID, status: 'publish' }])
})

test('a published article is updated without unpublishing it', async () => {
  const api = fakeApi([makeArticle(1)])
  const user = renderApp('/posts/1/edit')
  expect(await screen.findByText('Published', { selector: 'form span' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Publish' })).toBeVisible()

  await fillForm(user)
  await user.type(screen.getByLabelText('Title'), '{Enter}')
  expect(await screen.findByText('Article updated')).toBeVisible()
  expect(api.articles()).toEqual([{ id: 1, ...VALID, status: 'publish' }])
})

test('a published article can be switched to draft', async () => {
  const api = fakeApi([makeArticle(1)])
  const user = renderApp('/posts/1/edit')
  await user.click(await screen.findByRole('button', { name: 'Draft' }))
  expect(await screen.findByText('Article switched to draft')).toBeVisible()
  expect(api.articles()[0].status).toBe('draft')
})

test('leaving with unsaved changes needs confirmation', async () => {
  const api = fakeApi([makeArticle(1)])
  const user = renderApp('/posts/1/edit')
  await user.type(await screen.findByLabelText('Title'), ' changed')
  const leave = () => user.click(screen.getByRole('link', { name: 'All Posts' }))

  await leave()
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Keep editing' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByLabelText<HTMLInputElement>('Title').value).toMatch(/ changed$/)

  await leave()
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Discard changes' }))
  expect(await screen.findByRole('heading', { name: 'All Posts' })).toBeVisible()
  expect(api.articles()).toEqual([makeArticle(1)])
})

test('leaving without changes does not ask', async () => {
  fakeApi([makeArticle(1)])
  const user = renderApp('/posts/1/edit')
  await screen.findByLabelText('Title')
  await user.click(screen.getByRole('link', { name: 'All Posts' }))
  expect(await screen.findByRole('heading', { name: 'All Posts' })).toBeVisible()
})

test('closing the tab warns only when there are unsaved changes', async () => {
  fakeApi()
  const user = renderApp('/posts/new')
  const close = () => fireEvent(window, new Event('beforeunload', { cancelable: true }))
  expect(close()).toBe(true)
  await user.type(screen.getByLabelText('Title'), 'x')
  expect(close()).toBe(false)
})

test('editing a missing article shows the not found page', async () => {
  fakeApi()
  renderApp('/posts/99/edit')
  expect(await screen.findByRole('heading', { name: "We couldn't find that page" })).toBeVisible()
})

test('preview shows only published articles, five per page', async () => {
  fakeApi([...Array.from({ length: 6 }, (_, i) => makeArticle(i + 1)), makeArticle(7, 'draft')])
  const user = renderApp('/preview')
  await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(5))
  expect(screen.queryByText(/number 7 /)).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Next' }))
  await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(1))
  expect(screen.getByRole('heading', { name: /number 1 / })).toBeVisible()
})

test('a page number opens that page', async () => {
  fakeApi(Array.from({ length: 25 }, (_, i) => makeArticle(i + 1)))
  const user = renderApp('/posts')
  await user.click(await screen.findByRole('button', { name: 'Page 3' }))
  expect(await screen.findByText('21–25 of 25')).toBeVisible()
  expect(screen.getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('button', { name: 'Page 1' })).not.toHaveAttribute('aria-current')
  expect(await screen.findByRole('cell', { name: /^Article number 5 / })).toBeVisible()
})

test('a failed request can be retried', async () => {
  const api = fakeApi([makeArticle(1)])
  const working = api.fetchMock.getMockImplementation()!
  api.fetchMock.mockImplementation(async () => new Response('{"code":"invalid_limit","error":"Nope"}', { status: 400 }))
  const user = renderApp('/preview')
  expect(await screen.findByRole('alert')).toHaveTextContent('Nope')
  api.fetchMock.mockImplementation(working)
  await user.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByRole('article')).toBeVisible()
})
