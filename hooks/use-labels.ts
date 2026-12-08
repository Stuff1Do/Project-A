"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createClient } from "@/lib/supabase/client"

export type Label = { id: string; name: string }

const KEY = ["labels"]

export function useLabels() {
  return useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const { data, error } = await createClient().from("labels").select("id, name").order("name")
      if (error) throw error
      return data as Label[]
    },
  })
}

export function useAddLabel() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (name: string) => {
      const { data, error } = await createClient()
        .from("labels")
        .insert({ name })
        .select("id, name")
        .single()
      if (error) throw error
      return data as Label
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}