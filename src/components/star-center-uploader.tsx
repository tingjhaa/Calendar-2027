import React, { useEffect, useState } from 'react'

interface StarCenterUploaderProps {
  defaultImage?: string
}

export function StarCenterUploader({
  defaultImage = '/assets/facade.jpg',
}: StarCenterUploaderProps) {
  const [starImage, setStarImage] = useState<string>(defaultImage)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    fetch('/api/star-image')
      .then((res) => res.json())
      .then((data) => {
        if (data?.url) setStarImage(data.url)
      })
      .catch(() => {})
  }, [])

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/star-image', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (res.ok && data?.url) {
        setStarImage(data.url)
      }
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex h-64 w-64 sm:h-80 sm:w-80 items-center justify-center">
        <img
          src={starImage}
          alt="Star center"
          className="h-40 w-40 sm:h-48 sm:w-48 rounded-full object-cover shadow-lg"
          style={{
            clipPath:
              'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
          }}
        />
      </div>

      <label className="cursor-pointer rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white hover:opacity-90">
        {uploading ? 'กำลังอัปโหลด...' : 'เปลี่ยนรูปกลางดาว (มือถือ / คอมพิวเตอร์)'}
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>
    </div>
  )
}
