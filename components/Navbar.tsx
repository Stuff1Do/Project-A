import React from 'react'
import Profile from './Profile'
import Link from 'next/link'

export default function Navbar() {
  return (
        <div className='flex w-full justify-between items-center h-20'>
            <Link href="/">
              <h1 className='text-xl font-bold'>Project A</h1>
            </Link>
            <Profile />
        </div>
  )
}
