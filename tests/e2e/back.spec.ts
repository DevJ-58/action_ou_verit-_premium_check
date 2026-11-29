import { expect, test } from './test.js'

test('in a game, the phone’s back button closes the chat, then asks before leaving', async ({
  page,
}) => {
  await page.goto('./compte?next=%2F')
  const age = page.getByRole('button', { name: /J’ai 18 ans ou plus/ })
  const signUpTab = page.getByRole('radio', { name: /Créer un compte/ })
  await expect(age.or(signUpTab)).toBeVisible()
  if (await age.isVisible()) {
    await age.click()
    await page.goto('./compte?next=%2F')
  }
  await signUpTab.check({ force: true })
  await page.getByLabel('Pseudo').fill('Awa')
  await page.getByLabel('E-mail').fill(`awa-${Date.now()}@example.com`)
  await page.getByLabel('Mot de passe').fill('motdepasse')
  await page.getByRole('button', { name: /^Créer mon compte$/ }).click()
  await page.getByRole('button', { name: 'C’est parti !' }).click()
  await page.getByRole('link', { name: /Jouer avec l’IA/ }).click()
  await page.waitForURL(/salon\/[A-Z2-9]{6}$/)
  const room = page.url()
  await page.getByRole('button', { name: /Juste pour rire/ }).click()
  await page.getByRole('button', { name: /Lancer la partie/ }).click()

  await page.getByRole('button', { name: /ouvrir la discussion/i }).click()
  await expect(page.getByRole('dialog', { name: 'Discussion' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog', { name: 'Discussion' })).toBeHidden()
  expect(page.url()).toBe(room)

  await page.goBack()
  await expect(page.getByRole('dialog', { name: /quitter la partie/i })).toBeVisible()
  await page.getByRole('button', { name: /continuer/i }).click()
  await expect(page.getByRole('region', { name: /étape du tour/i })).toBeVisible()
  expect(page.url()).toBe(room)
})
