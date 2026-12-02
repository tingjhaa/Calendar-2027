import { createFileRoute } from '@tanstack/react-router'
import fs from 'node:fs'
import path from 'node:path'

export const Route = createFileRoute('/api/star-image')({
  server: {
    handlers: {
      GET: () => {
        const metaPath = path.resolve('public/uploads/star-current.json')
        if (!fs.existsSync(metaPath)) {
          return Response.json({ url: '/assets/facade.jpg' })
        }
        return new Response(fs.readFileSync(metaPath, 'utf-8'), {
          headers: { 'Content-Type': 'application/json' },
        })
      },
      POST: async ({ request }) => {
        const formData = await request.formData()
        const file = formData.get('file')

        if (!file || !(file instanceof File)) {
          return Response.json({ error: 'No image file provided' }, { status: 400 })
        }

        if (!file.type.startsWith('image/')) {
          return Response.json({ error: 'Only image files are allowed' }, { status: 400 })
        }

        const ext = path.extname(file.name) || '.jpg'
        const fileName = `star-${Date.now()}${ext}`
        const uploadDir = path.resolve('public/uploads')
        fs.mkdirSync(uploadDir, { recursive: true })

        const buffer = Buffer.from(await file.arrayBuffer())
        fs.writeFileSync(path.join(uploadDir, fileName), buffer)

        const payload = { url: `/uploads/${fileName}` }
        fs.writeFileSync(
          path.join(uploadDir, 'star-current.json'),
          JSON.stringify(payload),
          'utf-8'
        )

        return Response.json(payload)
      },
    },
  },
})
