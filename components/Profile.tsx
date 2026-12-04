"use client"

import React from 'react'
import { Button } from './ui/button'
import Link from 'next/link'
import useUser from '@/app/hook/useUser'
import { Heading1 } from 'lucide-react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

export default function Profile() {
    const {isFetching, data } = useUser();
    const queryClient  = useQueryClient();
    const router = useRouter();
    if(isFetching){
        return <></>
    }

    const handleLogout = async ()=>{
        const supabase = createClient();
        queryClient.clear();
        await supabase.auth.signOut()
        router.refresh();
    }

  return (
    <div>
        {!data?.id ?  <Link href="/auth">

        <Button variant="outline">Sign in</Button>

        </Link>:
        <> 
            {data?.image_url ? <Image src={data.image_url || ""} alt={data.display_name || ""} 
                width={50}
                height={50}
                className='rounded-full ring-2'
                onClick={handleLogout}
            />: 
                <div className='h-[50px] w-[50px] flex items-center justify-center ring 2'
                    onClick={handleLogout}  
                    cursor-pointer  
                >
                    <h1>{data.email}</h1>
                </div>
            }
             
        </>
       
    
    } 
       
    </div>
  )
}
