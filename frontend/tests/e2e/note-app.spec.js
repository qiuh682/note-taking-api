import { test, expect } from '@playwright/test'

const API_BASE = 'http://localhost:3001/api'

/**
 * Helper: reset backend state and re-seed with known data.
 * Since there is no reset endpoint, we delete all existing notes and folders
 * via the API, then recreate the seed data fresh.
 */
async function seedBackend(request) {
  // 1. Delete all existing notes
  const notesRes = await request.get(`${API_BASE}/notes`)
  const notesBody = await notesRes.json()
  for (const note of notesBody.data) {
    await request.delete(`${API_BASE}/notes/${note.id}`)
  }

  // 2. Delete all existing folders
  const foldersRes = await request.get(`${API_BASE}/folders`)
  const foldersBody = await foldersRes.json()
  for (const folder of foldersBody.data) {
    await request.delete(`${API_BASE}/folders/${folder.id}`)
  }

  // 3. Create seed folders
  const workRes = await request.post(`${API_BASE}/folders`, {
    data: { name: 'Work' },
  })
  const workFolder = (await workRes.json()).data

  const personalRes = await request.post(`${API_BASE}/folders`, {
    data: { name: 'Personal' },
  })
  const personalFolder = (await personalRes.json()).data

  // 4. Create seed notes
  await request.post(`${API_BASE}/notes`, {
    data: {
      title: 'Meeting Notes',
      content: 'Discuss Q1 budget',
      folderId: workFolder.id,
      tags: ['work', 'meeting'],
    },
  })

  await request.post(`${API_BASE}/notes`, {
    data: {
      title: 'Grocery List',
      content: 'Buy milk and eggs',
      folderId: personalFolder.id,
      tags: ['personal'],
    },
  })

  await request.post(`${API_BASE}/notes`, {
    data: {
      title: 'Project Ideas',
      content: 'Build a note-taking app',
      folderId: workFolder.id,
      tags: ['work', 'ideas'],
    },
  })

  return { workFolder, personalFolder }
}


test.describe('Note-Taking App E2E', () => {

  test.beforeEach(async ({ request, page }) => {
    await seedBackend(request)
    await page.goto('/')
    // Wait for the sidebar folders AND note cards to render
    await page.locator('.sidebar button', { hasText: 'Work' }).waitFor()
    await page.locator('.note-card').first().waitFor()
  })

  // ---------------------------------------------------------------
  // Journey 1: Page loads and shows folders + notes
  // ---------------------------------------------------------------
  test('page loads and displays folders and notes', async ({ page }) => {
    // Sidebar heading
    await expect(page.locator('.sidebar h2')).toHaveText('Folders')

    // "All Notes" button is present and active by default
    const allNotesBtn = page.locator('.sidebar button', { hasText: 'All Notes' })
    await expect(allNotesBtn).toBeVisible()
    await expect(allNotesBtn).toHaveClass(/active/)

    // Folder buttons visible
    await expect(page.locator('.sidebar button', { hasText: 'Work' })).toBeVisible()
    await expect(page.locator('.sidebar button', { hasText: 'Personal' })).toBeVisible()

    // New folder input
    await expect(page.locator('.new-folder input')).toBeVisible()

    // Toolbar
    await expect(page.locator('.toolbar input[placeholder="Search notes..."]')).toBeVisible()
    await expect(page.locator('.toolbar button', { hasText: '+ New Note' })).toBeVisible()

    // All 3 seeded notes displayed
    const noteCards = page.locator('.note-card')
    await expect(noteCards).toHaveCount(3)

    // Verify note titles
    await expect(page.locator('.note-card h3', { hasText: 'Meeting Notes' })).toBeVisible()
    await expect(page.locator('.note-card h3', { hasText: 'Grocery List' })).toBeVisible()
    await expect(page.locator('.note-card h3', { hasText: 'Project Ideas' })).toBeVisible()

    // Verify tags are rendered
    await expect(page.locator('.tag', { hasText: 'work' }).first()).toBeVisible()
    await expect(page.locator('.tag', { hasText: 'meeting' })).toBeVisible()
    await expect(page.locator('.tag', { hasText: 'personal' })).toBeVisible()
    await expect(page.locator('.tag', { hasText: 'ideas' })).toBeVisible()
  })

  // ---------------------------------------------------------------
  // Journey 2: Create a new folder via the sidebar input
  // ---------------------------------------------------------------
  test('can create a new folder via the sidebar', async ({ page }) => {
    const folderInput = page.locator('.new-folder input')
    const addBtn = page.locator('.new-folder button')

    // Type folder name and click "+"
    await folderInput.fill('Archive')
    await addBtn.click()

    // New folder button appears in sidebar
    const archiveBtn = page.locator('.sidebar button', { hasText: 'Archive' })
    await expect(archiveBtn).toBeVisible()

    // Input is cleared after creation
    await expect(folderInput).toHaveValue('')

    // Verify via API that folder persists
    const response = await page.request.get(`${API_BASE}/folders`)
    const body = await response.json()
    const folderNames = body.data.map(f => f.name)
    expect(folderNames).toContain('Archive')
  })

  test('can create a new folder by pressing Enter', async ({ page }) => {
    const folderInput = page.locator('.new-folder input')

    await folderInput.fill('Research')
    await folderInput.press('Enter')

    await expect(page.locator('.sidebar button', { hasText: 'Research' })).toBeVisible()
    await expect(folderInput).toHaveValue('')
  })

  // ---------------------------------------------------------------
  // Journey 3: Click a folder to filter notes
  // ---------------------------------------------------------------
  test('clicking a folder filters notes to that folder', async ({ page }) => {
    // Click "Work" folder
    await page.locator('.sidebar button', { hasText: 'Work' }).click()

    // Wait for the notes list to update -- should show only Work notes
    await expect(page.locator('.note-card')).toHaveCount(2)
    await expect(page.locator('.note-card h3', { hasText: 'Meeting Notes' })).toBeVisible()
    await expect(page.locator('.note-card h3', { hasText: 'Project Ideas' })).toBeVisible()

    // "Grocery List" (Personal) should NOT be visible
    await expect(page.locator('.note-card h3', { hasText: 'Grocery List' })).toHaveCount(0)

    // Work button should have active class
    await expect(page.locator('.sidebar button', { hasText: 'Work' })).toHaveClass(/active/)
  })

  test('clicking "Personal" folder shows only personal notes', async ({ page }) => {
    await page.locator('.sidebar button', { hasText: 'Personal' }).click()

    await expect(page.locator('.note-card')).toHaveCount(1)
    await expect(page.locator('.note-card h3', { hasText: 'Grocery List' })).toBeVisible()
  })

  test('clicking "All Notes" after filtering shows all notes again', async ({ page }) => {
    // Filter first
    await page.locator('.sidebar button', { hasText: 'Work' }).click()
    await expect(page.locator('.note-card')).toHaveCount(2)

    // Click "All Notes"
    await page.locator('.sidebar button', { hasText: 'All Notes' }).click()
    await expect(page.locator('.note-card')).toHaveCount(3)
  })

  // ---------------------------------------------------------------
  // Journey 4: Search notes via the search input
  // ---------------------------------------------------------------
  test('search filters notes by keyword in title', async ({ page }) => {
    const searchInput = page.locator('.toolbar input[placeholder="Search notes..."]')

    await searchInput.fill('Meeting')

    // Wait for the API call to complete and list to update
    await expect(page.locator('.note-card')).toHaveCount(1)
    await expect(page.locator('.note-card h3', { hasText: 'Meeting Notes' })).toBeVisible()
  })

  test('search filters notes by keyword in content', async ({ page }) => {
    const searchInput = page.locator('.toolbar input[placeholder="Search notes..."]')

    await searchInput.fill('milk')

    await expect(page.locator('.note-card')).toHaveCount(1)
    await expect(page.locator('.note-card h3', { hasText: 'Grocery List' })).toBeVisible()
  })

  test('search with no matches shows empty state', async ({ page }) => {
    const searchInput = page.locator('.toolbar input[placeholder="Search notes..."]')

    await searchInput.fill('xyznonexistent999')

    await expect(page.locator('.empty-state')).toBeVisible()
    await expect(page.locator('.note-card')).toHaveCount(0)
  })

  test('clearing search shows all notes again', async ({ page }) => {
    const searchInput = page.locator('.toolbar input[placeholder="Search notes..."]')

    // Search first
    await searchInput.fill('Meeting')
    await expect(page.locator('.note-card')).toHaveCount(1)

    // Clear
    await searchInput.clear()
    await expect(page.locator('.note-card')).toHaveCount(3)
  })

  // ---------------------------------------------------------------
  // Journey 5: Create a new note via "+ New Note" button and form
  // ---------------------------------------------------------------
  test('can create a new note with all fields', async ({ page }) => {
    // Click "+ New Note"
    await page.locator('.toolbar button', { hasText: '+ New Note' }).click()

    // Form appears with "New Note" heading
    await expect(page.locator('.note-editor h2')).toHaveText('New Note')

    // Fill the form
    await page.locator('.note-editor input[placeholder="Note title"]').fill('E2E Test Note')
    await page.locator('.note-editor textarea').fill('This note was created by Playwright')

    // Select "Work" folder from dropdown
    await page.locator('.note-editor select').selectOption({ label: 'Work' })

    // Enter tags
    await page.locator('.note-editor input[placeholder="work, important, ideas"]').fill('e2e, test, playwright')

    // Click "Create"
    await page.locator('.note-editor button[type="submit"]', { hasText: 'Create' }).click()

    // Form closes and we are back to the note list
    await expect(page.locator('.note-editor')).toHaveCount(0)

    // New note appears in the list
    await expect(page.locator('.note-card h3', { hasText: 'E2E Test Note' })).toBeVisible()

    // Verify content preview
    await expect(page.locator('.note-card', { hasText: 'E2E Test Note' }).locator('p')).toContainText('This note was created by Playwright')

    // Verify tags
    const newCard = page.locator('.note-card', { hasText: 'E2E Test Note' })
    await expect(newCard.locator('.tag', { hasText: 'e2e' })).toBeVisible()
    await expect(newCard.locator('.tag', { hasText: 'test' })).toBeVisible()
    await expect(newCard.locator('.tag', { hasText: 'playwright' })).toBeVisible()

    // Total notes should now be 4
    await expect(page.locator('.note-card')).toHaveCount(4)
  })

  test('cancel on note form returns to note list without creating', async ({ page }) => {
    await page.locator('.toolbar button', { hasText: '+ New Note' }).click()
    await expect(page.locator('.note-editor')).toBeVisible()

    // Fill some data
    await page.locator('.note-editor input[placeholder="Note title"]').fill('Should Not Exist')

    // Click "Cancel"
    await page.locator('.note-editor button', { hasText: 'Cancel' }).click()

    // Form is gone
    await expect(page.locator('.note-editor')).toHaveCount(0)

    // Note was NOT created
    await expect(page.locator('.note-card h3', { hasText: 'Should Not Exist' })).toHaveCount(0)
    await expect(page.locator('.note-card')).toHaveCount(3)
  })

  // ---------------------------------------------------------------
  // Journey 6: Click a note card to edit it
  // ---------------------------------------------------------------
  test('clicking a note card opens the edit form with pre-filled data', async ({ page }) => {
    // Click on "Meeting Notes" card
    await page.locator('.note-card', { hasText: 'Meeting Notes' }).click()

    // Form appears with "Edit Note" heading
    await expect(page.locator('.note-editor h2')).toHaveText('Edit Note')

    // Fields are pre-filled
    await expect(page.locator('.note-editor input[placeholder="Note title"]')).toHaveValue('Meeting Notes')
    await expect(page.locator('.note-editor textarea')).toHaveValue('Discuss Q1 budget')

    // Tags field has existing tags
    await expect(page.locator('.note-editor input[placeholder="work, important, ideas"]')).toHaveValue('work, meeting')

    // Submit button says "Update"
    await expect(page.locator('.note-editor button[type="submit"]')).toHaveText('Update')
  })

  test('can edit a note and save changes', async ({ page }) => {
    // Click on "Grocery List" to edit
    await page.locator('.note-card', { hasText: 'Grocery List' }).click()

    await expect(page.locator('.note-editor h2')).toHaveText('Edit Note')

    // Change the title and content
    const titleInput = page.locator('.note-editor input[placeholder="Note title"]')
    const contentArea = page.locator('.note-editor textarea')

    await titleInput.clear()
    await titleInput.fill('Updated Grocery List')

    await contentArea.clear()
    await contentArea.fill('Buy milk, eggs, and bread')

    // Click "Update"
    await page.locator('.note-editor button[type="submit"]', { hasText: 'Update' }).click()

    // Form closes
    await expect(page.locator('.note-editor')).toHaveCount(0)

    // Updated note appears with new title and content
    await expect(page.locator('.note-card h3', { hasText: 'Updated Grocery List' })).toBeVisible()
    await expect(page.locator('.note-card', { hasText: 'Updated Grocery List' }).locator('p')).toContainText('Buy milk, eggs, and bread')

    // Old title no longer visible
    await expect(page.locator('.note-card h3', { hasText: 'Grocery List' }).filter({ hasNotText: 'Updated' })).toHaveCount(0)
  })

  // ---------------------------------------------------------------
  // Journey 7: Delete a note
  // ---------------------------------------------------------------
  test('can delete a note via the Delete button', async ({ page }) => {
    // Verify 3 notes initially
    await expect(page.locator('.note-card')).toHaveCount(3)

    // Click "Delete" on the "Project Ideas" card
    const targetCard = page.locator('.note-card', { hasText: 'Project Ideas' })
    await targetCard.locator('button', { hasText: 'Delete' }).click()

    // Note is removed from the list
    await expect(page.locator('.note-card')).toHaveCount(2)
    await expect(page.locator('.note-card h3', { hasText: 'Project Ideas' })).toHaveCount(0)

    // Other notes still visible
    await expect(page.locator('.note-card h3', { hasText: 'Meeting Notes' })).toBeVisible()
    await expect(page.locator('.note-card h3', { hasText: 'Grocery List' })).toBeVisible()

    // Verify via API
    const response = await page.request.get(`${API_BASE}/notes`)
    const body = await response.json()
    const titles = body.data.map(n => n.title)
    expect(titles).not.toContain('Project Ideas')
    expect(titles).toHaveLength(2)
  })

  test('deleting all notes shows empty state', async ({ page }) => {
    // Delete all 3 notes one by one
    for (let i = 0; i < 3; i++) {
      await page.locator('.note-card button', { hasText: 'Delete' }).first().click()
      // Brief wait for the list to re-render
      await page.waitForTimeout(300)
    }

    // Empty state is shown
    await expect(page.locator('.empty-state')).toBeVisible()
    await expect(page.locator('.empty-state p')).toContainText('No notes yet')
    await expect(page.locator('.note-card')).toHaveCount(0)
  })

  // ---------------------------------------------------------------
  // Combined journey: create, filter, search, edit, delete
  // ---------------------------------------------------------------
  test('full workflow: create note, filter by folder, search, edit, delete', async ({ page }) => {
    // Step 1: Create a new note in "Personal" folder
    await page.locator('.toolbar button', { hasText: '+ New Note' }).click()
    await page.locator('.note-editor input[placeholder="Note title"]').fill('Workout Plan')
    await page.locator('.note-editor textarea').fill('Run 5k every morning')
    await page.locator('.note-editor select').selectOption({ label: 'Personal' })
    await page.locator('.note-editor input[placeholder="work, important, ideas"]').fill('health, fitness')
    await page.locator('.note-editor button[type="submit"]', { hasText: 'Create' }).click()

    // Back to list with 4 notes
    await expect(page.locator('.note-card')).toHaveCount(4)

    // Step 2: Filter by Personal folder
    await page.locator('.sidebar button', { hasText: 'Personal' }).click()
    await expect(page.locator('.note-card')).toHaveCount(2)
    await expect(page.locator('.note-card h3', { hasText: 'Grocery List' })).toBeVisible()
    await expect(page.locator('.note-card h3', { hasText: 'Workout Plan' })).toBeVisible()

    // Step 3: Go back to All Notes, then search
    await page.locator('.sidebar button', { hasText: 'All Notes' }).click()
    await expect(page.locator('.note-card')).toHaveCount(4)

    await page.locator('.toolbar input[placeholder="Search notes..."]').fill('Workout')
    await expect(page.locator('.note-card')).toHaveCount(1)
    await expect(page.locator('.note-card h3', { hasText: 'Workout Plan' })).toBeVisible()

    // Step 4: Clear search, click on the note to edit it
    await page.locator('.toolbar input[placeholder="Search notes..."]').clear()
    await expect(page.locator('.note-card')).toHaveCount(4)

    await page.locator('.note-card', { hasText: 'Workout Plan' }).click()
    await expect(page.locator('.note-editor h2')).toHaveText('Edit Note')

    // Change the content
    const contentArea = page.locator('.note-editor textarea')
    await contentArea.clear()
    await contentArea.fill('Run 10k every morning')
    await page.locator('.note-editor button[type="submit"]', { hasText: 'Update' }).click()

    // Verify update
    await expect(page.locator('.note-card', { hasText: 'Workout Plan' }).locator('p')).toContainText('Run 10k every morning')

    // Step 5: Delete the note
    await page.locator('.note-card', { hasText: 'Workout Plan' }).locator('button', { hasText: 'Delete' }).click()
    await expect(page.locator('.note-card')).toHaveCount(3)
    await expect(page.locator('.note-card h3', { hasText: 'Workout Plan' })).toHaveCount(0)
  })
})
